import type { CSSProperties } from 'react';
import { TECH_COLORS, TECH_ICONS } from './techIcons';
import type { ArchNode, IconKey } from '../data/architecture';

/* Şemalardaki teknoloji kutusu: logo (ya da sade çizgi ikon) ve ad.
   Ana sayfadaki şema ve proje sayfalarındaki şema ortak kullanır. */

// logosu olmayan teknolojiler için sade çizgi ikonlar
const G: Record<IconKey, string> = {
    db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
    sheet: 'M4 4h16v16H4zM4 10h16M4 15h16M10 4v16',
    doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 16.5h4',
    flow: 'M4 7h10M10 3l4 4-4 4M20 17H10M14 13l-4 4 4 4',
    box: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
    table: 'M4 5h16v14H4zM4 10h16M10 10v9',
    book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
    shield: 'M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z',
    key: 'M15 3a6 6 0 1 1-5.6 8.2L3 17.5V21h3.5v-2h2v-2h2l1.3-1.3A6 6 0 0 1 15 3zM16.5 7.5h.01',
    chat: 'M4 5h16v11H9l-4 3.5V16H4z',
    hub: 'M12 4v4M12 16v4M4 12h4M16 12h4M9 9h6v6H9z',
    plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4',
    link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
    cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
    search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
    eye: 'M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12zM12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
    scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10',
    text: 'M5 6h14M5 10h14M5 14h10M5 18h7',
    globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
    brain: 'M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 3h1V4zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 3h-1V4z',
    check: 'M5 12.5l4.5 4.5L19 7.5',
    tag: 'M3.5 12.5v-8h8l9 9-8 8zM8 8h.01',
};

// logosu olmayan ikonların renkleri
const G_COLORS: Record<IconKey, string> = {
    db: '#3b82f6', sheet: '#21a366', doc: '#e5484d', flow: '#1a8cff', box: '#12a594',
    table: '#4b9fd5', book: '#7c5cff', shield: '#e5734a', key: '#f5b100', chat: '#10a37f',
    hub: '#8b5cf6', plug: '#f59e0b', link: '#06b6d4', cube: '#6366f1', search: '#ec4899',
    eye: '#f97316', scan: '#e5734a', text: '#94a3b8', globe: '#14b8a6', brain: '#a855f7', check: '#22c55e', tag: '#f472b6',
};

const NodeIcon = ({ n }: { n: ArchNode }) =>
    n.img ? (
        <img src={`/icons/tech/${n.img.includes('.') ? n.img : `${n.img}.png`}`} alt="" className="ps-node-img" loading="lazy" />
    ) : n.emoji ? (
        <span className="ps-node-emoji" aria-hidden="true">{n.emoji}</span>
    ) : n.logo ? (
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={TECH_ICONS[n.logo]} /></svg>
    ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={G[n.icon ?? 'box']} />
        </svg>
    );

const nodeColor = (n: ArchNode): CSSProperties => {
    if (n.logo) {
        const c = TECH_COLORS[n.logo];
        return { '--c': c.c, '--cd': c.d ?? c.c } as CSSProperties;
    }
    const c = G_COLORS[n.icon ?? 'box'];
    return { '--c': c, '--cd': c } as CSSProperties;
};

export const Chip = ({ n }: { n: ArchNode }) => (
    <span className="ps-node" style={nodeColor(n)}>
        <NodeIcon n={n} />
        {n.name}
    </span>
);


// yalnızca ikon, teknolojinin renginde (proje sayfasındaki şema)
export const NodeSwatch = ({ n, className }: { n: ArchNode; className?: string }) => (
    <span className={className} style={nodeColor(n)}>
        <NodeIcon n={n} />
    </span>
);
