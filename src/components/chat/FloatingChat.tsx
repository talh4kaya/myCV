import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import AskChat from './AskChat';
import MakapakaFace from '../MakapakaFace';
import { useChatbot } from '../useChatbot';
import { useGrip, type Point } from './useGrip';
import './floatingChat.css';

/* Yüzen sohbet: menüdeki Chatbot'a basınca sağ altta açılır, üst satırından
   tutulup ekranın her yerine taşınır. Üst satırdaki makapaka logosuna ya da
   adına basınca olduğu yerde topa dönüşür; top da taşınır, basınca pencere geri
   gelir. Çarpı ikisini de kapatır. Rotaların dışında durduğu için sayfa
   değişince kapanmaz, yeri ve konuşma kalır. */

const edge = () => (window.innerWidth < 600 ? 12 : 16);   // ekran kenarına en az uzaklık
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));
// topun köşesi ile pencerenin köşesi arası: topun ortası logonun ortasına denk gelir
const LOGO = { left: -1, top: -6 };

const Ball = ({ start, onMove, onOpen }: { start: Point; onMove: (p: Point) => void; onOpen: () => void }) => {
    const el = useRef<HTMLButtonElement>(null);
    const at = useRef(start);

    const to = useCallback((p: Point) => {
        const b = el.current;
        if (!b) return;
        const m = edge();
        at.current = {
            left: clamp(p.left, m, document.documentElement.clientWidth - b.offsetWidth - m),
            top: clamp(p.top, m, window.innerHeight - b.offsetHeight - m),
        };
        b.style.left = `${at.current.left}px`;
        b.style.top = `${at.current.top}px`;
        onMove(at.current);
    }, [onMove]);

    useLayoutEffect(() => {
        const fit = () => to(at.current);
        fit();
        window.addEventListener('resize', fit);
        return () => window.removeEventListener('resize', fit);
    }, [to]);

    const grip = useGrip(() => at.current, to);
    return (
        <button ref={el} type="button" className="fc-ball" onClick={onOpen} aria-label="Open makapaka (drag to move)" title="Open makapaka (drag to move)" {...grip}>
            <span className="fc-ball-in"><MakapakaFace /></span>
        </button>
    );
};

const FloatingChat = () => {
    const { isChatOpen, openChat, closeChat } = useChatbot();
    const root = useRef<HTMLDivElement>(null);
    // istenen yer: sağ ve alt kenara uzaklık. Alttan ölçülür ki cevap geldikçe pencere yukarı uzasın
    const want = useRef({ right: 24, bottom: 24 });
    const ballAt = useRef<Point | null>(null);
    const [ball, setBall] = useState<Point | null>(null);   // topa dönüştüğü yer; çarpıyla kapanınca null
    const [big, setBig] = useState(false);
    // içi ilk açılışa kadar kurulmaz; sonra yerinde kalır (yazılan taslak kaybolmaz)
    const [mounted, setMounted] = useState(false);
    if (isChatOpen && !mounted) setMounted(true);

    // pencereyi istenen yere koyar, hiçbir kenarı ekranın dışına çıkamaz
    const place = useCallback(() => {
        const el = root.current;
        if (!el) return want.current;
        const m = edge();
        const vv = window.visualViewport;
        // telefonda klavye açılınca alttan kapanan pay
        const keys = vv ? Math.max(0, window.innerHeight - vv.height - vv.offsetTop) : 0;
        const right = clamp(want.current.right, m, document.documentElement.clientWidth - el.offsetWidth - m);
        const bottom = clamp(want.current.bottom, keys + m, window.innerHeight - el.offsetHeight - m);
        el.style.right = `${right}px`;
        el.style.bottom = `${bottom}px`;
        return { right, bottom };
    }, []);

    // sol üst köşeden verilen yer (sürükleme ve top böyle konuşur)
    const at = useCallback((): Point => {
        const el = root.current;
        const p = place();
        return { left: document.documentElement.clientWidth - p.right - (el?.offsetWidth ?? 0), top: window.innerHeight - p.bottom - (el?.offsetHeight ?? 0) };
    }, [place]);
    const to = useCallback((p: Point) => {
        const el = root.current;
        if (!el) return;
        want.current = { right: document.documentElement.clientWidth - p.left - el.offsetWidth, bottom: window.innerHeight - p.top - el.offsetHeight };
        want.current = place();
    }, [place]);

    useLayoutEffect(() => {
        const el = root.current;
        if (!mounted || !el) return;
        place();
        const ro = new ResizeObserver(place);
        ro.observe(el);
        window.addEventListener('resize', place);
        window.visualViewport?.addEventListener('resize', place);
        window.visualViewport?.addEventListener('scroll', place);
        return () => {
            ro.disconnect();
            window.removeEventListener('resize', place);
            window.visualViewport?.removeEventListener('resize', place);
            window.visualViewport?.removeEventListener('scroll', place);
        };
    }, [mounted, place]);

    // toptan açılınca pencere topun durduğu yerde belirir. Kapanınca imleç topa, top yoksa açan
    // düğmeye döner (layout: tarayıcı kapanan pencereden odağı almadan önce bakılır)
    useLayoutEffect(() => {
        if (!isChatOpen) return;
        if (ballAt.current) { to({ left: ballAt.current.left - LOGO.left, top: ballAt.current.top - LOGO.top }); ballAt.current = null; }
        const el = root.current;
        const back = document.activeElement as HTMLElement | null;
        return () => {
            if (!el?.contains(document.activeElement)) return;
            requestAnimationFrame(() => (document.querySelector<HTMLElement>('.fc-ball') ?? (back?.isConnected ? back : null))?.focus({ preventScroll: true }));
        };
    }, [isChatOpen, to]);

    const shrink = () => {
        const p = at();
        setBall({ left: p.left + LOGO.left, top: p.top + LOGO.top });
        closeChat();
    };
    const close = () => { setBall(null); closeChat(); };
    const keep = useCallback((p: Point) => { ballAt.current = p; }, []);
    const grip = useGrip(at, to, 'button:not(.lp-min)');

    return (
        <>
            {ball && !isChatOpen && <Ball start={ball} onMove={keep} onOpen={openChat} />}
            <div ref={root} className={`lp fc${isChatOpen ? ' is-shown' : ''}${ball ? ' is-ball' : ''}${big ? ' is-big' : ''}`} role="dialog" aria-label="makapaka" inert={!isChatOpen}>
                {mounted && <AskChat float={{ shown: isChatOpen, big, onSize: () => setBig((v) => !v), onShrink: shrink, onClose: close, grip }} />}
            </div>
        </>
    );
};

export default FloatingChat;
