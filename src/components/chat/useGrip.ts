import { useEffect, useRef, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';

const STEP = 24;       // ok tuşuyla bir adım
const SLOP = 5;        // bu kadar oynamadan basış sayılır, sürükleme değil

export type Point = { left: number; top: number };

/* Bir kutuyu tutup taşımak: at() şu anki yerini verir, to() yeni yere koyar
   (ekran sınırını to() bilir). Az oynayan basış tıklama kalır; sürükledikten
   sonra parmağın altındaki düğme çalışmaz. */
export const useGrip = (at: () => Point, to: (p: Point) => void, skip?: string) => {
    const moved = useRef(false);
    const stop = useRef<(() => void) | null>(null);
    useEffect(() => () => stop.current?.(), []);

    return {
        onPointerDown: (e: PointerEvent<HTMLElement>) => {
            if (e.button !== 0 || (skip && (e.target as HTMLElement).closest(skip))) return;
            const from = at();
            const [x, y, id] = [e.clientX, e.clientY, e.pointerId];
            moved.current = false;
            const move = (m: globalThis.PointerEvent) => {
                if (m.pointerId !== id) return;
                const [dx, dy] = [m.clientX - x, m.clientY - y];
                if (!moved.current && Math.hypot(dx, dy) < SLOP) return;
                moved.current = true;
                to({ left: from.left + dx, top: from.top + dy });
            };
            // alttaki bağlantı ya da görsel tarayıcının kendi sürüklemesini başlatmasın
            const still = (d: Event) => d.preventDefault();
            const end = (m: globalThis.PointerEvent) => { if (m.pointerId === id) stop.current?.(); };
            stop.current?.();
            stop.current = () => {
                window.removeEventListener('pointermove', move);
                window.removeEventListener('pointerup', end);
                window.removeEventListener('pointercancel', end);
                window.removeEventListener('dragstart', still);
                stop.current = null;
            };
            window.addEventListener('dragstart', still);
            window.addEventListener('pointermove', move);
            window.addEventListener('pointerup', end);
            window.addEventListener('pointercancel', end);
        },
        onClickCapture: (e: MouseEvent<HTMLElement>) => {
            if (!moved.current) return;
            moved.current = false;
            e.preventDefault();
            e.stopPropagation();
        },
        onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
            const by = { ArrowLeft: [-STEP, 0], ArrowRight: [STEP, 0], ArrowUp: [0, -STEP], ArrowDown: [0, STEP] }[e.key];
            if (!by || e.target !== e.currentTarget) return;
            e.preventDefault();
            const p = at();
            to({ left: p.left + by[0], top: p.top + by[1] });
        },
    };
};
