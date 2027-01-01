import { useEffect, useRef, useState, type FormEvent, type HTMLAttributes, type SyntheticEvent } from 'react';
import MakapakaFace from '../MakapakaFace';
import ThinkingSteps from '../ThinkingSteps';
import { useAttachments } from '../useAttachments';
import { useChatbot } from '../useChatbot';
import { ACCEPT } from '../../services/attachment';
import { useDemo } from './useDemo';
import './askChat.css';

const Icon = ({ d, size = 18 }: { d: string; size?: number }) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const FILE = 'M6 3h8l4 4v14H6zM14 3v4h4';
const CROSS = 'M6 6l12 12M18 6L6 18';
const EXPAND = 'M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7';

const t = {
    ask: 'Ask anything about Talha', hi: "Hi, I'm makapaka. Ask me about Talha's projects, internships and competitions.",
    log: 'Chat with makapaka', out: 'Open in its own window', big: 'Make bigger', small: 'Make smaller', open: 'Open the chat', ball: 'Shrink to a ball', close: 'Close chat', drag: 'Move the window (arrow keys work too)',
    add: 'Add an image or file (up to 4)', full: 'Up to 4 files', remove: (n: string) => `Remove ${n}`, send: 'Send', stop: 'Stop the answer',
    think: 'Thinking', demoQ: 'What does Talha build?', demoA: 'Data platforms, AI agents and models. Three of them are in use at companies today: a data lakehouse, an AI agent platform and a multilingual OCR system.',
};

// yüzen pencerenin (FloatingChat) eklediği davranış: üst satırdan taşıma, büyütme, topa dönüştürme, kapatma
type FloatProps = { shown: boolean; big: boolean; onSize: () => void; onShrink: (face: DOMRect) => void; onClose: () => void; grip: HTMLAttributes<HTMLElement> };

/* makapaka sohbeti: altta soru çubuğu, üstünde ona ince bir boyunla bağlı
   beyaz pencere. Pencere içeriğinin boyuna yumuşakça uzar. Soru sağda gri
   kutuda, cevap solda düz yazı. İki yerde kullanılır:
     kartta        çubuk tek başına durur, soru sorulunca pencere açılır; yüz
                   çubuktan başlığa çıkar, yerine dosya düğmesi gelir. Yüze basmak
                   da pencereyi büyük açar; açıkken yüze ya da ada basmak topa
                   dönüştürür, çarpı kapatır. Köşedeki düğme sohbeti yüzen
                   pencereye taşır.
     demo verilirse   açılışta örnek bir soru ve cevap oynar (useDemo).
     float verilirse  pencere baştan açıktır, üst satırından tutulup taşınır.
   Sohbetin kendisi ortaktır (ChatbotContext). */
const AskChat = ({ float, demo: withDemo = false }: { float?: FloatProps; demo?: boolean }) => {
    const { messages, isChatOpen, openChat, closeChat, shrinkChat, sendMessage, stop, isTyping } = useChatbot();
    const [question, setQuestion] = useState('');
    const [cardOpen, setOpen] = useState(false);
    const [tall, setTall] = useState(false);   // logodan açıldı: boşken de büyük durur
    const [leaving, setLeaving] = useState(false);   // topa dönüşüyor
    const [height, setHeight] = useState(0);
    const chat = useRef<HTMLDivElement>(null);
    // konuşma başladıysa ya da yüzen pencere açıksa gösteriye gerek yok
    const demo = useDemo(withDemo && !isChatOpen && !messages.some((m) => m.role === 'user'), chat, t.demoQ, t.demoA);
    const showing = demo.on && !isChatOpen;
    const open = float ? true : cardOpen || showing;
    const input = useRef<HTMLInputElement>(null);
    const scroller = useRef<HTMLDivElement>(null);
    const content = useRef<HTMLDivElement>(null);
    const picker = useRef<HTMLInputElement>(null);
    const attach = useAttachments();
    const { files, error } = attach;
    const extra = files.length > 0 || error !== '';

    // ziyaretçinin ilk sorusundan sonrası; hazır karşılama mesajı gösterilmez
    const first = messages.findIndex((m) => m.role === 'user');
    const shown = first < 0 ? [] : messages.slice(first);

    useEffect(() => {
        const el = content.current;
        if (!el) return;
        const ro = new ResizeObserver(() => {
            setHeight(el.offsetHeight);
            scroller.current?.scrollTo({ top: el.offsetHeight });
        });
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    // pencere uzarken çubuk ekranın altında kalmasın: kart yumuşakça ortaya gelir
    const openInCard = () => {
        closeChat();   // ortada top varsa kalkar, ekranda tek makapaka olur
        setOpen(true);
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        chat.current?.parentElement?.scrollIntoView({ block: 'center', behavior: calm ? 'instant' : 'smooth' });
    };

    const submit = (e: FormEvent) => {
        e.preventDefault();
        const q = question.trim();
        if ((!q && !files.length) || isTyping) { input.current?.focus(); return; }
        // yüzen pencere açıksa cevap oradan okunur, kart ikinci bir pencere açmaz
        if (!float && !isChatOpen) openInCard();
        void sendMessage(q, files);
        setQuestion('');
        attach.clear();
    };

    const close = () => {
        if (float) { float.onClose(); return; }   // cevap yazılmaya devam eder, açınca yerinde durur
        stop();
        setOpen(false);
        setTall(false);
        input.current?.focus();
    };

    // yüzen pencere açılınca imleç çubuğa gelir (dokunmatikte klavye kendiliğinden açılmasın)
    const focusNow = float?.shown;
    useEffect(() => {
        if (focusNow && matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true });
    }, [focusNow]);

    const popOut = () => { setOpen(false); setTall(false); openChat(); };

    // logo ya da ad: top, yüzün durduğu yerde belirir. Karttaki pencere önce yüze doğru
    // küçülür (askChat.css, .is-leaving), sonra kapanır; yazılan cevap durmaz
    const shrink = () => {
        const face = chat.current?.querySelector('.lp-ask-mk')?.getBoundingClientRect();
        if (!face || leaving) return;
        if (float) { float.onShrink(face); return; }
        shrinkChat(face);
        setLeaving(true);
        setTimeout(() => {
            demo.finish();
            demo.clear();
            setLeaving(false);
            setOpen(false);
            setTall(false);
        }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 350);
    };

    // gösteri, sohbete dokununca biter; logoya basılırsa o da topa dönüşür, burada bitmez
    const endDemo = (e: SyntheticEvent) => { if (!(e.target as Element).closest('.lp-ask-mk')) demo.finish(); };
    // karttaki logo büyük pencereyi açar, açıkken topa dönüştürür
    const onFace = () => {
        if (open) { shrink(); return; }
        if (isChatOpen) return;
        demo.clear();
        setTall(true);
        openInCard();
        if (matchMedia('(pointer: fine)').matches) input.current?.focus({ preventScroll: true });
    };

    return (
        <div ref={chat} className={`lp-chat${open ? ' is-open' : ''}${leaving ? ' is-leaving' : ''}`} onPointerDownCapture={demo.on ? endDemo : undefined} onFocusCapture={demo.on ? endDemo : undefined} onKeyDown={(e) => { if (e.key === 'Escape' && open) close(); }}>
            <div className="lp-answer" style={{ height: showing ? 'var(--big)' : open ? `max(${tall ? 'var(--big)' : '0px'}, ${height}px + var(--bar)${extra ? ' + var(--files)' : ''})` : 0 }} inert={!open || showing}>
                <div className="lp-answer-bar" {...float?.grip} {...(float && { tabIndex: 0, role: 'group', 'aria-label': t.drag })}>
                    {/* pencerede logo ve ad tek düğme: basınca topa dönüşür */}
                    {float
                        ? <button type="button" className="lp-min" onClick={shrink} aria-label={`makapaka: ${t.ball}`} title={t.ball}>makapaka</button>
                        : <span>makapaka</span>}
                    {float
                        ? <button type="button" className="lp-size" onClick={float.onSize} aria-label={float.big ? t.small : t.big} title={float.big ? t.small : t.big}><Icon d={float.big ? 'M20 10h-6V4M14 10l7-7M4 14h6v6M10 14l-7 7' : EXPAND} size={16} /></button>
                        : <button type="button" onClick={popOut} aria-label={t.out} title={t.out}><Icon d={EXPAND} size={16} /></button>}
                    <button type="button" onClick={close} aria-label={t.close} title={t.close}><Icon d={CROSS} size={16} /></button>
                </div>
                <div className="lp-answer-scroll" ref={scroller} tabIndex={0} role="log" aria-label={t.log}>
                    <div className="lp-answer-in" ref={content}>
                        {!shown.length && <div className="lp-a"><p>{t.hi}</p></div>}
                        {!shown.length && demo.used && (demo.stage === 'think' || demo.stage === 'answer') && (
                            <>
                                <div className="lp-q"><p>{t.demoQ}</p></div>
                                <div className="lp-a">{demo.said ? <p>{demo.said}</p> : <div className="think is-live"><div className="think-head"><span className="think-shimmer">{t.think}</span></div></div>}</div>
                            </>
                        )}
                        {shown.map((m, i) => (m.role === 'user'
                            ? (
                                <div className="lp-q" key={i}>
                                    {m.attachments?.map((a, j) => <span className="lp-file" key={j}>{a.preview ? <img src={a.preview} alt="" /> : <Icon d={FILE} size={16} />}<span>{a.name}</span></span>)}
                                    {m.content && <p>{m.content}</p>}
                                </div>
                            )
                            : (
                                <div className="lp-a" key={i}>
                                    {m.thinking && <ThinkingSteps thinking={m.thinking} />}
                                    {m.content && <p>{m.content}</p>}
                                </div>
                            )))}
                    </div>
                </div>
                {/* gönderilmeyi bekleyen dosyalar ya da neden eklenemediği */}
                {extra && (
                    <div className="lp-files">
                        {error && <p role="status">{error}</p>}
                        {files.map((f, j) => (
                            <span className="lp-file" key={`${f.name}-${j}`}>
                                {f.preview ? <img src={f.preview} alt="" /> : <Icon d={FILE} size={16} />}
                                <span>{f.name}</span>
                                <button type="button" onClick={() => attach.remove(j)} aria-label={t.remove(f.name)}><Icon d={CROSS} size={14} /></button>
                            </span>
                        ))}
                    </div>
                )}
            </div>
            {/* pencereyle çubuğu bağlayan içbükey boyun */}
            <svg className="lp-neck" viewBox="0 0 112 22" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H112A11 11 0 0 0 101 11 11 11 0 0 0 112 22H0A11 11 0 0 0 11 11 11 11 0 0 0 0 0Z" /></svg>
            <form className="lp-ask" onSubmit={submit}>
                <span className="lp-plus" inert={!open || showing}>
                    <input ref={picker} type="file" accept={ACCEPT} multiple hidden onChange={(e) => { void attach.pick(e.target.files); e.target.value = ''; input.current?.focus(); }} />
                    <button type="button" onClick={() => picker.current?.click()} disabled={attach.full} aria-label={t.add} title={attach.full ? t.full : t.add}><Icon d="M12 5v14M5 12h14" size={20} /></button>
                </span>
                <input
                    ref={input}
                    value={showing ? demo.typed : question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder={t.ask}
                    aria-label={`makapaka: ${t.ask}`}
                    maxLength={500}
                    enterKeyHint="send"
                    autoComplete="off"
                />
                {isTyping
                    ? <button type="button" onClick={stop} aria-label={t.stop} title={t.stop}><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" /></svg></button>
                    : <button type="submit" aria-label={t.send} title={t.send}><Icon d="M12 19V5M6 11l6-6 6 6" size={23} /></button>}
            </form>
            {float
                ? <MakapakaFace className="lp-ask-mk" />
                : <button type="button" className="lp-ask-mk" onClick={onFace} aria-expanded={open} aria-label={open ? `makapaka: ${t.ball}` : t.open} title={open ? t.ball : t.open}><MakapakaFace /></button>}
        </div>
    );
};

export default AskChat;
