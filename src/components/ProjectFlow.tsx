import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { TECH_LOGOS, type TechLogo } from '../data/techLogos';
import { PART_ICONS } from '../data/partIcons';
import type { Part, ProjectPage } from '../data/projectPages';
import './projectFlow.css';

/* Projenin bağlantılı diyagramı: her sütun bir katman, içinde o katmanda kullanılanlar;
   parçaları çizgiler bağlar (data/projectPages, links). Alttaki ortak katman sütunlara
   dik çizgiyle bağlanır. Seçili katman koyulaşır, ona gelen çizgiler çizilir;
   ekrandayken kendiliğinden ilerler, tıklayınca durur (Experience gibi).
   999 ve altında katmanlar alt alta. */
const STEP_MS = 5000;

type Line = { key: string; to: number; d: string; x: number; y: number };

const Logo = ({ id }: { id: TechLogo }) => {
    const l = TECH_LOGOS[id];
    if ('src' in l) return <img src={l.src} alt="" data-logo={id} />;
    return <svg viewBox="0 0 24 24" aria-hidden="true" style={{ '--c': l.c, '--cd': 'dark' in l ? l.dark : l.c } as CSSProperties}><path d={l.d} /></svg>;
};

const PartTile = ({ p }: { p: Part }) => (
    <li className="fl-part" data-part={p.name}>
        {p.logo ? <Logo id={p.logo} /> : <svg className="fl-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={PART_ICONS[p.icon]} /></svg>}
        <span>
            <span className="fl-name">{p.name}</span>
            {p.note && <span className="ab-xs fl-note">{p.note}</span>}
        </span>
    </li>
);

const ProjectFlow = ({ page }: { page: ProjectPage }) => {
    const { layers, base, links } = page;
    const all = [...layers, ...(base ? [base] : [])];
    const [step, setStep] = useState(0);
    const [auto, setAuto] = useState(true);
    const [seen, setSeen] = useState(false);
    const [lines, setLines] = useState<Line[]>([]);
    const map = useRef<HTMLDivElement>(null);

    // çizgiler parçaların ekrandaki yerinden hesaplanır; boy değişince yeniden
    useLayoutEffect(() => {
        const root = map.current;
        if (!root) return;
        const measure = () => {
            const o = root.getBoundingClientRect();
            const box = new Map([...root.querySelectorAll<HTMLElement>('[data-part]')].map((el) => {
                const r = el.getBoundingClientRect();
                return [el.dataset.part, { l: r.left - o.left, r: r.right - o.left, t: r.top - o.top, b: r.bottom - o.top, x: (r.left + r.right) / 2 - o.left, y: (r.top + r.bottom) / 2 - o.top }] as const;
            }));
            const at = (name: string) => all.findIndex((l) => l.parts.some((p) => p.name === name));
            const out: Line[] = [];
            const add = (from: string, to: string) => {
                const a = box.get(from), b = box.get(to);
                if (!a || !b) return;
                if (Math.abs(a.x - b.x) < 2) {   // alt alta: dik çizgi
                    const down = a.y < b.y;
                    const y1 = down ? a.b : a.t, y2 = down ? b.t : b.b;
                    out.push({ key: `${from}>${to}`, to: at(to), d: `M${a.x} ${y1}V${y2}`, x: b.x, y: y2 });
                } else {
                    const m = (a.r + b.l) / 2;
                    out.push({ key: `${from}>${to}`, to: at(to), d: `M${a.r} ${a.y}C${m} ${a.y} ${m} ${b.y} ${b.l} ${b.y}`, x: b.l, y: b.y });
                }
            };
            links.forEach((l) => { const [a, b] = l.split(' > '); add(a, b); });
            base?.parts.forEach((p) => { if (!p.loose) add(p.name, layers[p.col].parts[layers[p.col].parts.length - 1].name); });
            // ortak katmanın çizgileri o katman seçilince yanar
            const baseAt = layers.length;
            setLines(out.map((l) => (base?.parts.some((p) => l.key.startsWith(`${p.name}>`)) ? { ...l, to: baseAt } : l)));
        };
        measure();
        const ro = new ResizeObserver(measure);
        ro.observe(root);
        void document.fonts.ready.then(measure);
        return () => ro.disconnect();
        // sayfa proje değişince baştan kurulur (key)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const el = map.current;
        if (!el) return;
        const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: .35 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        if (!auto || !seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const id = window.setTimeout(() => setStep((i) => (i + 1) % all.length), STEP_MS);
        return () => window.clearTimeout(id);
    }, [auto, seen, step, all.length]);

    const pick = (i: number) => { setAuto(false); setStep(i); };
    const head = (i: number) => (
        <button type="button" className="ab-md fl-tab" aria-pressed={i === step} onClick={() => pick(i)}>{all[i].name}</button>
    );

    return (
        <section className="fl" aria-label="How it works">
            <div className="fl-map" ref={map} style={{ '--n': layers.length } as CSSProperties}>
                <svg className="fl-lines" aria-hidden="true">
                    {/* seçili katmana gelenler en üstte çizilsin diye sona alınır */}
                    {[...lines].sort((a, b) => Number(a.to === step) - Number(b.to === step)).map((l) => (
                        <g key={`${l.key}${l.to === step}`} className={l.to === step ? 'is-on' : undefined}>
                            <path d={l.d} pathLength={1} />
                            <circle cx={l.x} cy={l.y} r={3} />
                        </g>
                    ))}
                </svg>
                {layers.map((l, i) => (
                    <div key={l.name} className={`fl-layer${i === step ? ' is-on' : ''}`} style={{ '--col': i + 1 } as CSSProperties}>
                        {head(i)}
                        <ul className="fl-parts" onClick={() => pick(i)}>{l.parts.map((p) => <PartTile key={p.name} p={p} />)}</ul>
                    </div>
                ))}
                {base && (
                    <div className={`fl-layer fl-base${step === layers.length ? ' is-on' : ''}`}>
                        {head(layers.length)}
                        <ul className="fl-parts" onClick={() => pick(layers.length)}>
                            {base.parts.map((p) => <div key={p.name} className="fl-slot" style={{ '--col': p.col + 1 } as CSSProperties}><PartTile p={p} /></div>)}
                        </ul>
                    </div>
                )}
            </div>
        </section>
    );
};

export default ProjectFlow;
