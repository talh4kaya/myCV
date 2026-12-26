import { GoogleGenAI } from "@google/genai";
import { SYSTEM_PROMPT } from "../lib/chatPrompt";
import { languageNote } from "../lib/language";
import { ThinkingParser, type ChatEvent } from "../lib/thinkingParser";
import { sanitizeInput } from "../../src/services/chatGuard";

// Gemini anahtarı SADECE burada, sunucu tarafında okunur.
// Netlify > Site configuration > Environment variables altında GEMINI_API_KEY
// olarak tanımlanmalı (VITE_ öneki OLMADAN — VITE_ önekli değişkenler
// tarayıcı bundle'ına gömülür ve herkes tarafından okunabilir).
const API_KEY = process.env.GEMINI_API_KEY;
const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

// Sırayla denenir. Hızlı olan önde: güçlü Flash modelleri yoğun saatte hata veriyor ya da
// 15 saniyeyi aşıyor. Eskiden yazan gemini-2.5-flash da artık Google tarafında buna
// yönleniyor. Dakikalık kullanım sınırı model başına: ilki dolunca (429) ikincisi çalışır.
// Son çare, Google'ın her zaman güncel tuttuğu büyük modelin adı.
// Netlify'da GEMINI_MODEL ortam değişkeniyle ilk model değiştirilebilir.
const MODELS = [process.env.GEMINI_MODEL || "gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-flash-latest"];
// tarayıcı ilk parçayı 30 saniye bekler (services/gemini.ts); denemeler buna sığmalı
const FIRST_TEXT_MS = 12_000;
// bu sürede cevap yoksa sıradaki modele de sorulur; yoğun saatte bekleme böyle kısalır
const NEXT_MODEL_MS = 2_500;
// cevap bu kadar elde tutulur; hızlı model bu sürede bitirir ve yarım kaldıysa görülür
const HOLD_MS = 2_500;

type InlineFile = { mime: string; data: string };
type Turn = { role: "user" | "model"; text: string };

type Answer = { ready: ChatEvent[]; rest: () => AsyncGenerator<ChatEvent[]> };

/* Bir modelden cevabı alır. Model bazen hata verir, bazen de boş kalır ya da cümlenin
   ortasında bozuk biter; o zaman hata fırlatır ve ziyaretçiye hiçbir şey gitmeden sıradaki
   modele geçilir. Cevap HOLD_MS'den uzun sürerse eldeki gönderilir, kalanı akar. */
const tryModel = async (model: string, message: string, files: InlineFile[], history: Turn[], controller: AbortController): Promise<Answer> => {
  const parts = [
    ...files.map((f) => ({ inlineData: { mimeType: f.mime, data: f.data } })),
    { text: message },
    { text: languageNote(message) },
  ];
  const timer = setTimeout(() => controller.abort(), FIRST_TEXT_MS);
  try {
    const stream = await ai!.models.generateContentStream({
      model,
      contents: [...history.map((t) => ({ role: t.role, parts: [{ text: t.text }] })), { role: "user", parts }],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        maxOutputTokens: 2000,
        temperature: 0.3,   // bilgi sorusu: yaratıcılık değil doğruluk
        abortSignal: controller.signal,
      },
    });
    const parser = new ThinkingParser();
    const chunks = stream[Symbol.asyncIterator]();
    const ready: ChatEvent[] = [];
    const hasText = () => ready.some((e) => e.t === "text" && e.v.trim());
    let firstText = 0;
    let finish: string | undefined;
    while (!firstText || Date.now() - firstText < HOLD_MS) {
      const { done, value } = await chunks.next();
      if (done) {
        ready.push(...parser.flush());
        if (!hasText() || (finish !== "STOP" && finish !== "MAX_TOKENS")) throw new Error("broken_answer");
        break;
      }
      finish = value.candidates?.[0]?.finishReason ?? finish;
      if (value.text) ready.push(...parser.push(value.text));
      if (!firstText && hasText()) {
        firstText = Date.now();
        clearTimeout(timer);
      }
    }
    return {
      ready,
      async *rest() {
        for (let next = await chunks.next(); !next.done; next = await chunks.next()) {
          if (next.value.text) yield parser.push(next.value.text);
        }
        yield parser.flush();
      },
    };
  } finally {
    clearTimeout(timer);
  }
};

/* Modelleri sırayla başlatır: biri hata verince ya da NEXT_MODEL_MS geçince sıradaki de
   başlar. İlk düzgün cevap kazanır, ötekiler iptal edilir. */
const startAnswer = (message: string, files: InlineFile[], history: Turn[]) => new Promise<Answer>((resolve, reject) => {
  const controllers: AbortController[] = [];
  // dosya okumak uzun sürer, ikinci model erken devreye girmesin
  const wait = files.length ? NEXT_MODEL_MS * 3 : NEXT_MODEL_MS;
  let running = 0;
  let settled = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const launch = () => {
    clearTimeout(timer);
    const model = MODELS[controllers.length];
    if (settled || !model) return;
    const controller = new AbortController();
    controllers.push(controller);
    running += 1;
    tryModel(model, message, files, history, controller).then(
      (answer) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        for (const other of controllers) if (other !== controller) other.abort();
        resolve(answer);
      },
      (error) => {
        running -= 1;
        if (settled) return;
        if (controllers.length < MODELS.length) launch();
        else if (!running) reject(error);
      },
    );
    if (controllers.length < MODELS.length) timer = setTimeout(launch, wait);
  };
  launch();
});

// Dosyasız mesajlar küçük kalır; dosya eklenince sınır genişler: en fazla 4
// dosya, tek dosya en fazla 3 MB, hepsi birlikte en fazla 4 MB (base64 ile
// ~5.4 MB). Netlify fonksiyon gövde sınırı 6 MB.
const MAX_BODY_BYTES = 12_000;
const MAX_BODY_WITH_FILE = 5_700_000;
const MAX_FILES = 4;
const MAX_FILE_BYTES = 3 * 1024 * 1024;
const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
const ALLOWED_MIME = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf", "text/plain", "text/csv"]);
// Önceki soru ve cevaplar: "peki bunda ne kullandı?" gibi devam soruları anlaşılsın diye
// tarayıcı son birkaçını da gönderir. Ziyaretçinin soruları yine süzgeçten geçer.
const MAX_PAIRS = 3;
const MAX_ANSWER_LENGTH = 1_500;

const parseHistory = (value: unknown): Turn[] => {
  if (!Array.isArray(value)) return [];
  const turns: Turn[] = [];
  for (const pair of value.slice(-MAX_PAIRS) as ({ q?: unknown; a?: unknown } | null)[]) {
    const { q, a } = pair ?? {};
    if (typeof q !== "string" || typeof a !== "string" || !a.trim() || !sanitizeInput(q).safe) continue;
    turns.push({ role: "user", text: q }, { role: "model", text: a.slice(0, MAX_ANSWER_LENGTH) });
  }
  return turns;
};

const BASE64 = /^[A-Za-z0-9+/]+={0,2}$/;

const parseFile = (value: unknown): InlineFile | null | "bad" => {
  if (value === undefined || value === null) return null;
  if (typeof value !== "object") return "bad";
  const { mime, data } = value as { mime?: unknown; data?: unknown };
  if (typeof mime !== "string" || !ALLOWED_MIME.has(mime)) return "bad";
  if (typeof data !== "string" || !data || !BASE64.test(data)) return "bad";
  if (data.length * 0.75 > MAX_FILE_BYTES) return "bad";
  return { mime, data };
};

// Basit, en iyi çaba (best-effort) IP bazlı hız sınırı. Fonksiyon örneği
// sıcak kaldığı sürece geçerlidir; asıl maliyet tavanı için Google Cloud
// Console'da anahtara günlük kota da konulmalı.
const RATE_LIMIT = 10;
const RATE_WINDOW_MS = 60_000;
const hits = new Map<string, number[]>();

const isRateLimited = (ip: string): boolean => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5_000) hits.clear();
  return recent.length > RATE_LIMIT;
};

// "null" veya bozuk bir Origin başlığı URL ayrıştırmasını patlatmasın
const isSameOrigin = (req: Request): boolean => {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host === new URL(req.url).host;
  } catch {
    return false;
  }
};

const json = (status: number, body: Record<string, string>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

export default async (req: Request, context: { ip?: string }) => {
  if (req.method !== "POST") {
    return json(405, { error: "method_not_allowed" });
  }

  // Sadece kendi sitemizden gelen tarayıcı isteklerini kabul et
  // (başka sitelerin bu uç noktayı kendi sayfalarında kullanmasını engeller).
  if (!isSameOrigin(req)) {
    return json(403, { error: "forbidden" });
  }

  const ip = context.ip ?? req.headers.get("x-nf-client-connection-ip") ?? "unknown";
  if (isRateLimited(ip)) {
    return json(429, { error: "rate_limited" });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY_WITH_FILE) {
    return json(413, { error: "too_large" });
  }

  let message: unknown;
  let filesField: unknown;
  let history: Turn[] = [];
  try {
    const body = JSON.parse(raw) as { message?: unknown; files?: unknown; history?: unknown };
    message = body.message;
    filesField = body.files;
    history = parseHistory(body.history);
  } catch {
    return json(400, { error: "bad_request" });
  }
  if (filesField !== undefined && (!Array.isArray(filesField) || filesField.length > MAX_FILES)) {
    return json(400, { error: "bad_file" });
  }
  const files: InlineFile[] = [];
  for (const item of (filesField as unknown[] | undefined) ?? []) {
    const f = parseFile(item);
    if (!f || f === "bad") return json(400, { error: "bad_file" });
    files.push(f);
  }
  if (files.reduce((n, f) => n + f.data.length * 0.75, 0) > MAX_TOTAL_BYTES) {
    return json(413, { error: "too_large" });
  }
  if (!files.length && raw.length > MAX_BODY_BYTES) {
    return json(413, { error: "too_large" });
  }
  if (typeof message !== "string") {
    return json(400, { error: "bad_request" });
  }

  const check = sanitizeInput(message);
  if (!check.safe) {
    return json(400, { error: check.reason ?? "bad_request" });
  }

  if (!ai) {
    return json(503, { error: "not_configured" });
  }

  try {
    const answer = await startAnswer(message.trim(), files, history);

    // Yanıt NDJSON: her satır bir olay — {"t":"step",...} düşünme adımı,
    // {"t":"text",...} cevap parçası. İstemci adımları zaman çizelgesinde gösterir.
    const encoder = new TextEncoder();
    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const send = (events: ChatEvent[]) => {
          for (const event of events) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        };
        try {
          send(answer.ready);
          for await (const events of answer.rest()) send(events);
        } catch {
          // stream ortasında koparsa elimizdekiyle bitir
        } finally {
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    // Hata ayrıntısını (anahtar, kota bilgisi vb.) istemciye sızdırma
    return json(502, { error: "upstream_error" });
  }
};
