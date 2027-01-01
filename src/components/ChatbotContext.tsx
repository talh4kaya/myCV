import { useState, useCallback, useRef, type ReactNode } from 'react';
import { ChatbotContext, type ChatAttachment, type ChatMessage, type Point, type ThinkingStep } from './useChatbot';
import { getGeminiResponseStream, type PastTurn } from '../services/gemini';
import { sanitizeInput } from '../services/chatGuard';
import { savePromptToFirebase } from '../services/firebase';

// Gemini adımları milisaniyeler içinde ürettiği için her adım en az bu kadar
// ekranda kalır; cevap metni de adımlar gösterilip bitince akmaya başlar.
const STEP_REVEAL_MS = 450;

// her soruyla birlikte sunucuya giden önceki soru ve cevap sayısı
const PAST_TURNS = 3;
const PAST_ANSWER_MAX = 1500;

const BALL = 60;   // topun eni (floatingChat.css)

const INITIAL_MESSAGE: ChatMessage = {
    role: 'bot',
    content:
        "Hi, I'm makapaka, Talha's AI assistant. Ask me about his projects, internships and skills.",
};

export const ChatbotProvider = ({ children }: { children: ReactNode }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
    const [isTyping, setIsTyping] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);
    const [ball, setBall] = useState<(Point & { id: number }) | null>(null);
    const inFlight = useRef(false);
    const past = useRef<PastTurn[]>([]);
    const abortRef = useRef<AbortController | null>(null);

    const stop = useCallback(() => abortRef.current?.abort(), []);

    const sendMessage = useCallback(async (text: string, attachments?: ChatAttachment[]) => {
        const files = attachments?.length ? attachments : undefined;
        // dosya tek başına gönderildiyse modele ne yapacağını söyleyen kısa bir soru eklenir
        const trimmed = text.trim() || (files ? 'Can you take a look at the files I added?' : '');
        if (!trimmed || inFlight.current) return;
        inFlight.current = true;
        const ac = new AbortController();
        abortRef.current = ac;

        const shown = files?.map(({ name, mime, preview }) => ({ name, mime, preview }));
        setMessages(prev => [...prev, { role: 'user', content: text.trim(), attachments: shown }]);
        setIsTyping(true);

        // ── GÜVENLİK KATMANI: Input kontrolü ──
        const check = sanitizeInput(trimmed);
        if (!check.safe) {
            const blockMsg = check.reason === 'too_long'
                ? 'Your message is too long. Please ask a shorter question.'
                : 'I can’t answer messages like this one.';
            setMessages(prev => [...prev, { role: 'bot', content: blockMsg }]);
            setIsTyping(false);
            inFlight.current = false;
            return;
        }

        savePromptToFirebase(trimmed);

        // Önce boş bir bot mesajı ekle; düşünme adımları ve cevap geldikçe güncellenir
        setMessages(prev => [...prev, { role: 'bot', content: '', thinking: { steps: [], startedAt: Date.now() } }]);

        const updateLast = (fn: (msg: ChatMessage) => ChatMessage) =>
            setMessages(prev => {
                const last = prev[prev.length - 1];
                if (last?.role !== 'bot') return prev;
                return [...prev.slice(0, -1), fn(last)];
            });

        const appendText = (chunk: string) =>
            updateLast(msg => ({
                ...msg,
                content: msg.content + chunk,
                // İlk cevap parçasıyla düşünme süresi sabitlenir
                thinking: msg.thinking && msg.thinking.durationMs === undefined
                    ? { ...msg.thinking, durationMs: Date.now() - msg.thinking.startedAt }
                    : msg.thinking,
            }));

        // Adımları sırayla göster, bu sırada gelen cevap metnini biriktir
        const queue: ThinkingStep[] = [];
        let revealing = false;
        let pendingText = '';
        let cancelled = false;
        let resolveDrained = () => {};
        const drained = new Promise<void>(resolve => { resolveDrained = resolve; });
        let streamDone = false;
        let thought = false;   // adım geldiyse cevap gerçekten makapakadan; hata notları geçmişe girmez
        let answer = '';

        const flushText = () => {
            if (cancelled || !pendingText) return;
            appendText(pendingText);
            pendingText = '';
        };
        const revealNext = () => {
            if (cancelled) return;
            const step = queue.shift();
            if (!step) {
                revealing = false;
                flushText();
                if (streamDone) resolveDrained();
                return;
            }
            revealing = true;
            updateLast(msg => msg.thinking
                ? { ...msg, thinking: { ...msg.thinking, steps: [...msg.thinking.steps, step] } }
                : msg);
            setTimeout(revealNext, STEP_REVEAL_MS);
        };

        try {
            await getGeminiResponseStream(trimmed, {
                onStep: (stepText, ruledOut) => {
                    thought = true;
                    queue.push({ text: stepText, ruledOut });
                    if (!revealing) revealNext();
                },
                onText: (chunk) => {
                    pendingText += chunk;
                    answer += chunk;
                    if (!revealing) flushText();
                },
            }, files?.map(({ name, mime, data }) => ({ name, mime, data })), ac.signal, past.current);
            if (thought && answer) past.current = [...past.current, { q: trimmed, a: answer.slice(0, PAST_ANSWER_MAX) }].slice(-PAST_TURNS);
            streamDone = true;
            if (!revealing) {
                flushText();
                resolveDrained();
            }
            const stopped = new Promise<void>(resolve => {
                if (ac.signal.aborted) resolve();
                else ac.signal.addEventListener('abort', () => resolve());
            });
            await Promise.race([drained, stopped]);
            if (ac.signal.aborted) {
                // durduruldu: o ana kadar gelen yazı kalır, hiç yazı yoksa not düşülür
                cancelled = true;
                updateLast(msg => ({
                    ...msg,
                    content: (msg.content + pendingText) || 'Answer stopped.',
                    thinking: msg.thinking
                        ? { ...msg.thinking, durationMs: msg.thinking.durationMs ?? Date.now() - msg.thinking.startedAt }
                        : msg.thinking,
                }));
            }
        } catch {
            cancelled = true;
            updateLast(() => ({ role: 'bot', content: 'The connection was lost. Please try again.' }));
        } finally {
            setIsTyping(false);
            inFlight.current = false;
            if (abortRef.current === ac) abortRef.current = null;
        }
    }, []);

    const openChat = useCallback(() => setIsChatOpen(true), []);
    const closeChat = useCallback(() => { setBall(null); setIsChatOpen(false); }, []);
    // topun ortası yüzün ortasına denk gelir
    const shrinkChat = useCallback((face: DOMRect) => {
        setBall({ id: Date.now(), left: face.left + (face.width - BALL) / 2, top: face.top + (face.height - BALL) / 2 });
        setIsChatOpen(false);
    }, []);

    return (
        <ChatbotContext.Provider
            value={{ messages, isTyping, sendMessage, stop, isChatOpen, openChat, closeChat, ball, shrinkChat }}
        >
            {children}
        </ChatbotContext.Provider>
    );
};
