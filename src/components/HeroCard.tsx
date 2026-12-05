import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import MakapakaFace from './MakapakaFace';
import { useChatbot, type ChatAttachment } from './useChatbot';
import ThinkingSteps from './ThinkingSteps';
import PredictiveInput from './PredictiveInput';
import { useDictation } from './useDictation';
import { useLiquidGlass } from './useLiquidGlass';
import { MAX_MESSAGE_LENGTH } from '../services/chatGuard';
import { ACCEPT, ATTACH_ERROR_TEXT, MAX_FILES, MAX_TOTAL_BYTES, attachmentBytes, readAttachment } from '../services/attachment';
import type { ChatMessage } from './useChatbot';

/* Ana sayfadaki büyük kart (Notion'daki ürün görselinin yerinde): açık mavi
   dalgalı arka plan üstünde sade beyaz bir pencere. İçinde yalnızca karşılama
   ve mesaj kutusu var; Makapaka sohbeti burada gerçekten çalışır, cevaplar
   pencerenin içinde akar. Ziyaretçi yazana kadar örnek bir soru cevap oynar.
   Ölçü birimi --u = kartın genişliğinin 1/1024'ü. */

// makapaka logosu: her temada beyaz yuvarlak, ince gri kenar çizgisi ve
// siyah yüz (iki göz ve L biçiminde burun); beyaz zeminde de seçilir
// eklenen dosya için sade belge ikonu
const FileIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 3h8l4 4v14H6zM14 3v4h4" />
    </svg>
);

const XIcon = () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M7 7l10 10M17 7L7 17" />
    </svg>
);

const MakapakaLogo = ({ className = 'hc2-logo' }: { className?: string }) => <MakapakaFace className={className} />;

const DEMO_Q = 'Talha, dijital dönüşüm kapsamında veriyi iş sonuçlarına nasıl dönüştürüyor?';
const DEMO_A =
    "Talha, şirketlerin dağınık verisini tek bir yerde toplayıp güvenilir hale getiriyor; ardından bu veriyi herkesin kendi yetkisiyle soru sorup grafik alabildiği yapay zekâ çözümlerine dönüştürüyor. Kısacası veriyi toplamaktan iş kararına kadar tüm yolu kuruyor.";
const DEMO_STEPS = [
    "Soru Talha'nın veri ve dijital dönüşüm işini soruyor",
    'Aktif kullanılan projelerine baktım',
    'Veriden yapay zekâya giden yolu özetledim',
];

// Ziyaretçi yazana kadar oynayan örnek sohbet: soru, düşünme adımları, yazılan cevap
const useDemo = (): ChatMessage[] => {
    const [stage, setStage] = useState({ q: false, steps: 0, chars: 0, startedAt: 0, durationMs: undefined as number | undefined });

    useEffect(() => {
        const timers: number[] = [];
        const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
        let typer = 0;
        // ana başlığın animasyonu ve kartın belirmesi bittikten sonra başlar
        const T = 3300;
        at(T, () => setStage((s) => ({ ...s, q: true })));
        at(T + 700, () => setStage((s) => ({ ...s, startedAt: Date.now() })));
        DEMO_STEPS.forEach((_, i) => at(T + 1200 + i * 1100, () => setStage((s) => ({ ...s, steps: i + 1 }))));
        at(T + 1200 + DEMO_STEPS.length * 1100, () => {
            setStage((s) => ({ ...s, durationMs: Date.now() - s.startedAt }));
            typer = window.setInterval(() => {
                setStage((s) => {
                    if (s.chars >= DEMO_A.length) window.clearInterval(typer);
                    return { ...s, chars: Math.min(DEMO_A.length, s.chars + 2) };
                });
            }, 30);
        });
        return () => {
            timers.forEach(window.clearTimeout);
            window.clearInterval(typer);
        };
    }, []);

    const out: ChatMessage[] = [];
    if (stage.q) out.push({ role: 'user', content: DEMO_Q });
    if (stage.startedAt)
        out.push({
            role: 'bot',
            content: DEMO_A.slice(0, stage.chars),
            thinking: {
                steps: DEMO_STEPS.slice(0, stage.steps).map((text) => ({ text, ruledOut: false })),
                startedAt: stage.startedAt,
                durationMs: stage.durationMs,
            },
        });
    return out;
};

/* Sohbet penceresi: başlık (makapaka), mesajlar ve mesaj kutusu. Ana
   sayfadaki kartta ve tam ekran sohbette aynı pencere kullanılır. */
type WindowProps = {
    shown: ChatMessage[];
    full?: boolean;
    onTitle?: () => void;
    onClose?: () => void;
    inputRef?: RefObject<HTMLInputElement | null>;
};

export const MakapakaWindow = ({ shown, full, onTitle, onClose, inputRef }: WindowProps) => {
    const { isTyping, sendMessage, stop } = useChatbot();
    const [text, setText] = useState('');
    const listRef = useRef<HTMLDivElement>(null);
    const ownInputRef = useRef<HTMLInputElement>(null);
    const textRef = inputRef ?? ownInputRef;
    const dictation = useDictation(text, setText);
    // + ile eklenen dosyalar (görsel, PDF, metin; en fazla 4); gönderilene
    // kadar mesaj kutusunun üstünde küçük çipler olarak durur
    const [files, setFiles] = useState<ChatAttachment[]>([]);
    const [fileError, setFileError] = useState('');
    const fileRef = useRef<HTMLInputElement>(null);
    // mesaj kutusu: arkasından geçen yazıyı büken liquid glass
    const composerRef = useRef<HTMLFormElement>(null);
    useLiquidGlass(composerRef);

    const pickFiles = async (list: FileList | null) => {
        if (!list?.length) return;
        const next = [...files];
        let error = '';
        for (const f of Array.from(list)) {
            if (next.length >= MAX_FILES) {
                error = ATTACH_ERROR_TEXT.count;
                break;
            }
            const res = await readAttachment(f);
            if (typeof res === 'string') {
                error = ATTACH_ERROR_TEXT[res];
                continue;
            }
            if (next.reduce((n, x) => n + attachmentBytes(x), 0) + attachmentBytes(res) > MAX_TOTAL_BYTES) {
                error = ATTACH_ERROR_TEXT.total;
                continue;
            }
            next.push(res);
        }
        setFiles(next);
        setFileError(error);
        textRef.current?.focus();
    };

    useEffect(() => {
        const el = listRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [shown]);

    const submit = (e?: FormEvent) => {
        e?.preventDefault();
        const q = text.trim();
        if ((!q && !files.length) || isTyping) return;
        dictation.stop();
        void sendMessage(q, files);
        setText('');
        setFiles([]);
        setFileError('');
        dictation.clearError();
    };

    // kutunun üstünde gösterilecek tek satırlık durum notu
    const note = dictation.error || fileError;

    return (
        <div className="hc2-window">
            <section className="hc2-main">
                <button type="button" className="hc2-title" onClick={onTitle} aria-label={full ? 'makapaka' : 'makapaka sohbetini tam ekran aç'}>
                    <MakapakaLogo className="hc2-title-logo" />makapaka
                </button>
                {onClose && (
                    <button type="button" className="hc2-close" onClick={onClose} aria-label="Kapat (ESC)">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                            <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    </button>
                )}
                <div className="hc2-messages" ref={listRef}>
                    {shown.map((m, i) =>
                        m.role === 'user' ? (
                            <div key={i} className="hc2-msg hc2-msg-user">
                                {m.attachments && m.attachments.length > 0 && (
                                    <div className="hc2-msg-files">
                                        {m.attachments.map((a, j) =>
                                            a.preview ? (
                                                <img key={j} className="hc2-msg-img" src={a.preview} alt={a.name} />
                                            ) : (
                                                <span key={j} className="hc2-msg-file"><FileIcon />{a.name}</span>
                                            ),
                                        )}
                                    </div>
                                )}
                                {m.content && <p>{m.content}</p>}
                            </div>
                        ) : (
                            <div key={i} className="hc2-msg hc2-msg-bot">
                                <MakapakaLogo />
                                <div className="hc2-bot-body">
                                    <p className="hc2-who">makapaka</p>
                                    {m.thinking && <ThinkingSteps thinking={m.thinking} />}
                                    {m.content && <p className="hc2-bubble">{m.content}</p>}
                                </div>
                            </div>
                        ),
                    )}
                </div>

                <form ref={composerRef} className={`hc2-composer${dictation.listening ? ' is-listening' : ''}`} onSubmit={submit}>
                    {/* kutunun hemen üstünde: eklenen dosyalar ve varsa kısa bir not */}
                    {(files.length > 0 || note) && (
                        <div className="hc2-above">
                            {note && (
                                <p className="hc2-note" role="status">
                                    <span>{note}</span>
                                    <button
                                        type="button"
                                        className="hc2-attach-x"
                                        onClick={() => {
                                            setFileError('');
                                            dictation.clearError();
                                        }}
                                        aria-label="Notu kapat"
                                    >
                                        <XIcon />
                                    </button>
                                </p>
                            )}
                            {files.length > 0 && (
                                <div className="hc2-attach-row">
                                    {files.map((f, j) => (
                                        <div className="hc2-attach" key={`${f.name}-${j}`}>
                                            {f.preview ? <img src={f.preview} alt="" /> : <FileIcon />}
                                            <span className="hc2-attach-name">{f.name}</span>
                                            <button
                                                type="button"
                                                className="hc2-attach-x"
                                                onClick={() => setFiles((all) => all.filter((_, k) => k !== j))}
                                                aria-label={`${f.name} dosyasını kaldır`}
                                            >
                                                <XIcon />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                    <input
                        ref={fileRef}
                        type="file"
                        accept={ACCEPT}
                        multiple
                        hidden
                        onChange={(e) => {
                            void pickFiles(e.target.files);
                            e.target.value = '';
                        }}
                    />
                    <button
                        type="button"
                        className="hc2-plus"
                        onClick={() => fileRef.current?.click()}
                        disabled={files.length >= MAX_FILES}
                        aria-label="Görsel veya dosya ekle (en fazla 4)"
                        title={files.length >= MAX_FILES ? 'En fazla 4 dosya' : 'Görsel veya dosya ekle'}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                            <path d="M12 5v14M5 12h14" />
                        </svg>
                    </button>
                    {dictation.listening && (
                        // dinlerken: soldaki ses dalgası konuşmanın alındığını gösterir
                        <span className="hc2-wave" aria-hidden="true">
                            <i /><i /><i /><i />
                        </span>
                    )}
                    <PredictiveInput
                        className="hc2-input"
                        inputRef={textRef}
                        value={text}
                        onChange={setText}
                        onSubmit={() => submit()}
                        maxLength={MAX_MESSAGE_LENGTH}
                        placeholder={dictation.listening ? 'Dinliyorum, konuşabilirsin...' : 'Talha hakkında bir şey sor...'}
                    />
                    {dictation.supported && (
                        <button
                            type="button"
                            className={`hc2-mic${dictation.listening ? ' is-on' : ''}`}
                            // tıklayınca imleç yazı kutusundan çıkmasın
                            onMouseDown={(e) => e.preventDefault()}
                            onClick={() => {
                                dictation.toggle();
                                textRef.current?.focus();
                            }}
                            aria-label={dictation.listening ? 'Sesle yazmayı bitir' : 'Sesle yaz'}
                            aria-pressed={dictation.listening}
                            title={dictation.listening ? 'Bitirmek için tıkla' : 'Sesle yaz'}
                        >
                            {dictation.listening ? (
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
                                </svg>
                            ) : (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <rect x="9" y="2.5" width="6" height="11.5" rx="3" />
                                    <path d="M5.5 10.5a6.5 6.5 0 0 0 13 0M12 17v4.5" />
                                </svg>
                            )}
                        </button>
                    )}
                    {isTyping ? (
                        // cevap yazılırken gönder butonu durdur butonuna döner
                        <button type="button" className="hc2-send is-stop" onClick={stop} aria-label="Cevabı durdur" title="Durdur">
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                                <rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" />
                            </svg>
                        </button>
                    ) : (
                        <button type="submit" className="hc2-send" aria-label="Gönder" disabled={!text.trim() && !files.length}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M12 19V5M6 11l6-6 6 6" />
                            </svg>
                        </button>
                    )}
                </form>
            </section>
        </div>
    );
};

const HeroCard = () => {
    const { messages, openFullscreen } = useChatbot();
    const chatting = messages.some((m) => m.role === 'user');
    const demo = useDemo();
    const shown = chatting ? messages : demo;

    return (
        <div className="hc2" role="region" aria-label="Makapaka sohbet penceresi">
            {/* arka plan: açık mavi, yumuşak lekeli stüdyo zemini (CSS ile çizilir) */}
            <div className="hc2-bg" aria-hidden="true" />
            <MakapakaWindow shown={shown} onTitle={openFullscreen} />
        </div>
    );
};

export default HeroCard;
