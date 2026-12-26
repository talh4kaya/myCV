// Gemini artık doğrudan tarayıcıdan çağrılmıyor: API anahtarı ve sistem
// talimatı sunucuda (netlify/functions/chat.mts) duruyor. Burası sadece
// o fonksiyona istek atıp cevabı parça parça okuyor.
//
// Fonksiyon NDJSON döner: her satır ya bir düşünme adımı
// ({"t":"step","text":...,"out":bool}) ya da bir cevap parçası ({"t":"text","v":...}).
const CHAT_ENDPOINT = "/.netlify/functions/chat";
const FIRST_CHUNK_TIMEOUT_MS = 30_000;

const NETWORK_ERROR_MSG =
  "I can't reach the assistant right now. Your connection may be slow, or your network may be blocking this service. You can write to Talha directly with the contact form on the home page or at talh4kaya@gmail.com.";
const GENERIC_ERROR_MSG =
  "The assistant can't answer right now. Try again in a moment, or write to Talha with the contact form on the home page.";
const RATE_LIMIT_MSG =
  "That was a bit fast :) Wait a minute and ask again.";
const BLOCKED_MSG = "I can't answer messages like this one.";

export type StreamHandlers = {
  onStep: (text: string, ruledOut: boolean) => void;
  onText: (chunk: string) => void;
};

type ServerEvent = { t: "step"; text: string; out: boolean } | { t: "text"; v: string };

const parseLine = (line: string): ServerEvent | null => {
  try {
    const event = JSON.parse(line) as ServerEvent;
    if (event.t === "step" && typeof event.text === "string") return event;
    if (event.t === "text" && typeof event.v === "string") return event;
  } catch {
    // bozuk satırı atla
  }
  return null;
};

// önceki soru ve cevap; sunucu devam sorularını bunlarla anlar
export type PastTurn = { q: string; a: string };

export type OutgoingFile = { name: string; mime: string; data: string };

const TOO_LARGE_MSG = "The file you added is too large. Try again with a smaller one.";

export const getGeminiResponseStream = async (
  userMessage: string,
  { onStep, onText }: StreamHandlers,
  files?: OutgoingFile[],
  stopSignal?: AbortSignal,
  history: PastTurn[] = [],
): Promise<void> => {
  // İlk olay için timeout — stream başladıktan sonra zaten hızlı gelir.
  // Ziyaretçi "durdur"a basarsa (stopSignal) istek de iptal edilir.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FIRST_CHUNK_TIMEOUT_MS);
  const onStop = () => controller.abort();
  stopSignal?.addEventListener("abort", onStop);

  try {
    const res = await fetch(CHAT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: userMessage, ...(files?.length && { files }), ...(history.length && { history }) }),
      signal: controller.signal,
    });

    if (res.status === 429) {
      onText(RATE_LIMIT_MSG);
      return;
    }
    if (res.status === 413) {
      onText(TOO_LARGE_MSG);
      return;
    }
    if (res.status === 400) {
      onText(BLOCKED_MSG);
      return;
    }
    if (!res.ok || !res.body) {
      onText(GENERIC_ERROR_MSG);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let receivedText = false;

    const handle = (line: string) => {
      const event = line.trim() ? parseLine(line) : null;
      if (!event) return;
      clearTimeout(timer);
      if (event.t === "step") {
        onStep(event.text, Boolean(event.out));
      } else if (event.v) {
        receivedText = true;
        onText(event.v);
      }
    };

    while (true) {
      if (stopSignal?.aborted) {
        await reader.cancel().catch(() => {});
        return;
      }
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let newline: number;
      while ((newline = buffer.indexOf("\n")) !== -1) {
        handle(buffer.slice(0, newline));
        buffer = buffer.slice(newline + 1);
      }
    }
    handle(buffer);

    if (!receivedText && !stopSignal?.aborted) onText(GENERIC_ERROR_MSG);
  } catch {
    if (!stopSignal?.aborted) onText(NETWORK_ERROR_MSG);
  } finally {
    clearTimeout(timer);
    stopSignal?.removeEventListener("abort", onStop);
  }
};
