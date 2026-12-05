import { Fragment, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/* Birden fazla satıra kırılan başlıklar piramit gibi: her satır bir
   üstündekinden uzun, alta doğru genişler. Satır sayısı yazının normal
   kırılımdaki kadar; o sayıda piramit olmuyorsa bir satır fazlası.
   Kelimeler, her satır altındakinin yaklaşık 3/4'ü olacak şekilde
   dağıtılır. Tek satıra sığan başlık olduğu gibi kalır. Genişlik değişince yeniden
   ölçülür. Fontu ve boyu başlıktan alır, kendi stili yok.

   lines verilirse satır sayısı sabittir: kelimeler o kadar satıra piramit
   gibi dağıtılır, en uzun satır sütuna sığmıyorsa yazı sığana kadar
   küçülür. minSize'ın altına inmek gerekirse (dar ekran) normal piramide
   döner. */

const RATIO = 0.77;      // bir satırın altındakine oranı (Projeler cümlesindeki gibi)
const MAX_LINES = 4;     // daha uzun metin paragraftır, dokunulmaz

type Props = {
    text: string;
    minLines?: number;                               // geniş ekranda da en az bu kadar satır
    lines?: number;                                  // tam bu kadar satır; sığmazsa yazı küçülür
    minSize?: number;                                // lines için en küçük yazı boyu (px)
    renderWord?: (word: string, index: number) => ReactNode;
    hidden?: boolean;                                // ekran okuyucu metni başlığın aria-label'ından okur
};

// kelimeleri satırlara böl: satır başlarının kelime sırası; null ise normal akış.
// Önce aynı satır sayısında piramit aranır; yoksa bir satır fazlasında; o da
// yoksa piramide en yakın bölme (alt satırlar olabildiğince dolu) seçilir
const plan = (widths: number[], space: number, avail: number, minLines: number): number[] | null => {
    const n = widths.length;
    const pre = [0];
    widths.forEach((w) => pre.push(pre[pre.length - 1] + w));
    const lineW = (a: number, b: number) => pre[b] - pre[a] + space * (b - a - 1);

    // normal kırılımla satır sayısı
    let lines = 1;
    let start = 0;
    for (let i = 1; i < n; i++) {
        if (lineW(start, i + 1) > avail) { lines++; start = i; }
    }
    lines = Math.max(lines, minLines);
    if (lines < 2 || lines > MAX_LINES || n < lines) return null;

    // strict: her satır üstündekinden uzun; değilse kısalan satır cezalı
    const search = (count: number, strict: boolean) => {
        let best: number[] | null = null;
        let bestScore = Infinity;
        const cuts: number[] = [0];
        const step = (prevW: number, w: number) => (!prevW ? 0
            : w >= prevW ? (prevW / w - RATIO) ** 2
                : 10 * ((prevW - w) / avail) ** 2 + (1 - RATIO) ** 2);
        const walk = (from: number, left: number, prevW: number, score: number) => {
            if (score >= bestScore) return;
            if (left === 1) {
                const w = lineW(from, n);
                if (w > avail || (strict && w < prevW)) return;
                const total = score + step(prevW, w);
                if (total < bestScore) { bestScore = total; best = [...cuts]; }
                return;
            }
            for (let end = from + 1; end <= n - left + 1; end++) {
                const w = lineW(from, end);
                if (w > avail) break;
                if (strict && w < prevW) continue;
                cuts.push(end);
                walk(end, left - 1, w, score + step(prevW, w));
                cuts.pop();
            }
        };
        walk(0, count, 0, 0);
        return best as number[] | null;
    };
    return search(lines, true)
        ?? (lines < MAX_LINES && n > lines ? search(lines + 1, true) : null)
        ?? search(lines, false);
};

export const Pyramid = ({ text, minLines = 1, lines, minSize = 18, renderWord, hidden }: Props) => {
    // bölünmez boşlukla (NBSP) bağlı kelimeler aynı satırda kalır
    const words = text.trim().split(/[ \t\r\n]+/);
    const root = useRef<HTMLSpanElement>(null);
    const [starts, setStarts] = useState<number[] | null>(null);

    useLayoutEffect(() => {
        const el = root.current;
        if (!el) return;
        const fit = () => {
            // genişlik, satırlar normal kırılırken ölçülür: kutusu yazısına
            // göre daralan başlıklarda da sütunun gerçek genişliği
            el.style.fontSize = '';
            el.classList.add('is-measure');
            const avail = el.clientWidth;
            el.classList.remove('is-measure');
            const probe = document.createElement('span');
            probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre;left:0;top:0';
            el.appendChild(probe);
            const measure = (s: string) => { probe.textContent = s; return probe.getBoundingClientRect().width; };
            let widths = words.map(measure);
            let space = measure('x x') - 2 * measure('x');
            let next: number[] | null = null;
            if (lines && words.length >= lines) {
                // satır sayısı sabit: önce genişlik sınırı olmadan böl, sonra
                // en uzun satır sütuna sığacak kadar küçült
                const cuts = plan(widths, space, Infinity, lines);
                if (cuts) {
                    const widest = () => Math.max(...cuts.map((a, i) => {
                        const b = cuts[i + 1] ?? words.length;
                        return widths.slice(a, b).reduce((x, y) => x + y, 0) + space * (b - a - 1);
                    }));
                    const base = parseFloat(getComputedStyle(el).fontSize);
                    let size = base;
                    // yazı küçülünce harfler orantıdan biraz geniş kalır (optik
                    // boy): yeni boyda yeniden ölçüp birkaç turda oturt
                    for (let i = 0; i < 4 && widest() > avail && size >= minSize; i++) {
                        size = Math.floor(size * (avail / widest()) * 10) / 10 - 0.1;
                        el.style.fontSize = `${size}px`;
                        widths = words.map(measure);
                        space = measure('x x') - 2 * measure('x');
                    }
                    if (size >= minSize && widest() <= avail) next = cuts;
                    else el.style.fontSize = '';
                }
            }
            if (!next) {
                widths = words.map(measure);
                space = measure('x x') - 2 * measure('x');
                next = plan(widths, space, avail, minLines);
            }
            probe.remove();
            setStarts((cur) => (cur?.join() === next?.join() ? cur : next));
        };
        fit();
        void document.fonts.ready.then(fit);
        const ro = new ResizeObserver(fit);
        ro.observe(el);
        return () => ro.disconnect();
        // metin değişince yeniden ölçülür
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [text, minLines, lines, minSize]);

    const word = (w: string, i: number) => (renderWord ? renderWord(w, i) : w);
    const run = (from: number, to: number) => words.slice(from, to).map((w, k) => (
        <Fragment key={from + k}>{k > 0 && ' '}{word(w, from + k)}</Fragment>
    ));

    return (
        <span className="pyr" ref={root} aria-hidden={hidden || undefined}>
            {starts
                ? starts.map((s, li) => (
                    <Fragment key={s}>
                        {li > 0 && ' '}
                        <span className="pyr-line">{run(s, starts[li + 1] ?? words.length)}</span>
                    </Fragment>
                ))
                : run(0, words.length)}
        </span>
    );
};
