import { useCallback, useEffect, useState, type RefObject } from 'react';

/* Karttaki sohbetin açılış gösterisi: pencere açık gelir, örnek soru çubukta
   yazılır, gönderilir, cevabı akar, sonra pencere küçük çubuğa kapanır. Metin
   hazırdır, yapay zekaya istek gitmez. Ziyaretçi sohbete dokunduğu an biter.
   Sayfa her yüklendiğinde bir kez oynar; hareket istemeyene hiç oynamaz. */

export type DemoStage = 'hi' | 'type' | 'think' | 'answer';

const START = 3400;    // kart ve pencere yerine oturana kadar (about.css'teki sıra)
const LETTER = 55;
const SEND = 300;      // soru yazıldıktan gönderilene kadar
const THINK = 600;
const WORD = 32;
const READ = 1300;     // cevap bittikten kapanana kadar

let played = false;

export const useDemo = (enabled: boolean, chat: RefObject<HTMLElement | null>, question: string, answer: string) => {
    const [on, setOn] = useState(() => enabled && !played && !matchMedia('(prefers-reduced-motion: reduce)').matches);
    const [used] = useState(on);   // kapanırken yazılar pencerede kalsın
    const [stage, setStage] = useState<DemoStage>('hi');
    const [n, setN] = useState(0);

    const finish = useCallback(() => { played = true; setOn(false); }, []);

    const clear = useCallback(() => setStage('hi'), []);   // örnek konuşmayı siler

    useEffect(() => {
        const el = chat.current;
        if (!on || !el) return;
        let timer = 0;
        let live = true;
        const born = performance.now();
        const wait = (ms: number) => new Promise<void>((ok) => { timer = window.setTimeout(ok, ms); });
        const words = answer.split(' ').length;

        const play = async () => {
            await wait(Math.max(500, START - (performance.now() - born)));
            setStage('type');
            for (let i = 1; i <= question.length; i++) { setN(i); await wait(LETTER); }
            await wait(SEND);
            setStage('think');
            await wait(THINK);
            setStage('answer');
            for (let i = 1; i <= words; i++) { setN(i); await wait(WORD); }
            await wait(READ);
            if (live) finish();
        };
        // yarısı ekranda görünene kadar bekler: ziyaretçi görmeden oynayıp bitmesin
        const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); void play(); } }, { threshold: .5 });
        io.observe(el);
        return () => { live = false; io.disconnect(); clearTimeout(timer); };
    }, [on, chat, question, answer, finish]);

    return {
        on,
        used,
        stage,
        typed: stage === 'type' ? question.slice(0, n) : '',
        said: stage === 'answer' ? answer.split(' ').slice(0, n).join(' ') : '',
        finish,
        clear,
    };
};
