import type { ReactNode } from 'react';
import type { AreaId } from '../data/areas';
import type { CompKind } from '../data/competitions';

/* Alan ikonları, sitenin maskotunun dilinde (IdeaIllustration): gövdesi
   elle çizilmiş gibi hafif oynak bir dikdörtgen, üstünde gülen bir yüz,
   etrafında yuvarlak uçlu serbest çizgiler. Her ikonda maskot o alanın işini
   yapıyor: konuşuyor, gözlükle bakıyor, büyüteçle grafiğe bakıyor...
   Renksiz: yalnızca çizgi, yazı renginde (koyu temada beyaz). */

export type { AreaId };

// gövde: köşeleri hafif oynak, elle çizilmiş bir dikdörtgen
const body = (x: number, y: number, w: number, h: number) =>
    `M${x} ${y + 0.6}C${x + w * 0.35} ${y - 0.4} ${x + w * 0.7} ${y - 0.3} ${x + w} ${y + 0.3}L${x + w - 0.3} ${y + h - 0.4}C${x + w * 0.65} ${y + h + 0.3} ${x + w * 0.3} ${y + h + 0.3} ${x + 0.3} ${y + h}Z`;

// gülen yüz: iki nokta göz, kısa burun, gülüş
const Face = ({ cx, cy, glasses = false }: { cx: number; cy: number; glasses?: boolean }) => (
    <>
        {!glasses && (
            <>
                <path d={`M${cx - 4.6} ${cy - 2.4}h.01M${cx + 4.4} ${cy - 2.6}h.01`} strokeWidth="3.4" />
                <path d={`M${cx + 0.6} ${cy - 3.6}c.5 1.6.9 3 .3 3.6-.5.5-1.2.5-1.6.2`} strokeWidth="1.8" />
            </>
        )}
        <path d={`M${cx - 4.8} ${cy + 2.6}c.2 2.2 2.4 3.6 5 3.6`} />
    </>
);

const ICONS: Record<AreaId, ReactNode> = {
    // Data Science: maskot büyüteçle bir grafiğe bakıyor
    'veri-bilimi': (
        <>
            <path d={body(6, 32, 28, 20)} />
            <Face cx={19} cy={42} />
            <circle cx="44" cy="20" r="10.5" />
            <path d="M36.6 27.4 31 33" strokeWidth="3.4" />
            <path d="M39.5 25v-3.5M44 25v-8M48.5 25v-5.5" />
        </>
    ),
    // Machine Learning: maskotun başının üstünde küçük bir sinir ağı;
    // üç girişten gelen bağlar iki düğümde toplanıp maskota iniyor
    'makine-ogrenmesi': (
        <>
            <path d={body(14, 34, 36, 22)} />
            <Face cx={32} cy={45} />
            <path d="M11 8.5 22 19M32 8.5 22 19M32 8.5 42 19M53 8.5 42 19" />
            <path d="M22 23.5V34M42 23.5V34" />
            <circle cx="11" cy="7.5" r="3.4" />
            <circle cx="32" cy="7.5" r="3.4" />
            <circle cx="53" cy="7.5" r="3.4" />
            <circle cx="22" cy="20.5" r="3.4" />
            <circle cx="42" cy="20.5" r="3.4" />
        </>
    ),
    // Computer Vision: yuvarlak gözlüklü maskot, etrafında vizör köşeleri
    goru: (
        <>
            <path d={body(14, 20, 36, 24)} />
            <circle cx="25.5" cy="29" r="5" />
            <circle cx="38.5" cy="29" r="5" />
            <path d="M30.5 28.6c1-.7 2-.7 3 0M20.5 28 15 26.5M43.5 28l5.5-1.5" />
            <path d="M25.5 29.5h.01M38.5 29.5h.01" strokeWidth="3.4" />
            <Face cx={32} cy={36} glasses />
            <path d="M5 13V6h7M52 6h7v7M59 51v7h-7M12 58H5v-7" />
        </>
    ),
    // Data Engineering: maskot bir depo; soldan veri giriyor, sağdan çıkıyor
    'veri-muhendisligi': (
        <>
            <path d={body(19, 20, 26, 26)} />
            <Face cx={32} cy={32} />
            <path d="M3 27h16M3 35h16" />
            <path d="M8.5 31h.01M14 31h.01" strokeWidth="3.2" />
            <path d="M45 31h14" />
            <path d="m54 26 5 5-5 5" />
            <path d="M27 20v-6.5h10V20" />
            <path d="M24 46v8M40 46v8" />
        </>
    ),
    // LLM: maskot bir konuşma balonu
    llm: (
        <>
            <path d={body(9, 12, 46, 30)} />
            <Face cx={32} cy={26} />
            <path d="M18 41.5 13 54l13-12" />
        </>
    ),
    // Reinforcement Learning: maskotun etrafında tam tur dönen ok; kendi
    // kendine deneyip yeniden başlıyor
    pekistirmeli: (
        <>
            <path d={body(18, 25, 28, 20)} />
            <Face cx={32} cy={35} />
            <path d="M44.5 12.4A25 25 0 1 1 27.7 9.4" />
            <path d="m23.6 6.5 4.1 2.9-2.9 4.1" />
        </>
    ),
    // Product & Ideation: maskotun başının üstünde yanan ampul
    urun: (
        <>
            <path d={body(17, 34, 30, 20)} />
            <Face cx={32} cy={44} />
            <path d="M27.5 25c-4.5-3-5-9.5-1.6-13.3C29.3 8 34.7 8 38 11.7c3.4 3.8 2.9 10.3-1.6 13.3l-.4 3.5h-8z" />
            <path d="M28.5 31.5h7" />
            <path d="M16.5 13 20 15M47.5 13 44 15M32 1.5V4" />
        </>
    ),
};

const Mascot = ({ size, className, children }: { size: number; className?: string; children: ReactNode }) => (
    <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
        aria-hidden="true"
        focusable="false"
    >
        {children}
    </svg>
);

/* size: piksel. Çizgi kalınlığı 64'lük çizim alanında 2.4; 48px'te yaklaşık
   1.8px, maskotun çizgisiyle aynı oranda. */
/* Filtre ikonları: piksel tarzında, elle çizilmiş küçük kare ızgaralar
   (9x9). Her "#" bir kare; kareler arasında ince boşluk var, ikon yazı
   renginde. Maskot çizimlerine dönmek için ICON_STYLE'ı 'mascot' yap. */
const ICON_STYLE: 'pixel' | 'mascot' = 'pixel';

const PIXEL_AREA: Record<AreaId, string[]> = {
    // Data Science: büyütecin içinde veri noktaları
    'veri-bilimi': [
        '.####....',
        '#....#...',
        '#.#..#...',
        '#..#.#...',
        '#....#...',
        '.####.#..',
        '......##.',
        '.......##',
        '.........',
    ],
    // Machine Learning: dört yandan gelen bağlar ortadaki düğümde buluşuyor
    'makine-ogrenmesi': [
        '##.....##',
        '##.....##',
        '..#...#..',
        '...###...',
        '...###...',
        '..#...#..',
        '##.....##',
        '##.....##',
        '.........',
    ],
    // Computer Vision: göz
    goru: [
        '..#####..',
        '.#.....#.',
        '#...#...#',
        '#..###..#',
        '#..###..#',
        '#...#...#',
        '.#.....#.',
        '..#####..',
        '.........',
    ],
    // Data Engineering: katmanlı veri deposu
    'veri-muhendisligi': [
        '.#######.',
        '#.......#',
        '.#######.',
        '#.......#',
        '.#######.',
        '#.......#',
        '#.......#',
        '.#######.',
        '.........',
    ],
    // LLM: konuşma balonu
    llm: [
        '#########',
        '#.......#',
        '#.#.#.#.#',
        '#.......#',
        '#########',
        '.##......',
        '.#.......',
        '#........',
        '.........',
    ],
    // Reinforcement Learning: kendine dönen döngü
    pekistirmeli: [
        '..#####..',
        '.#.....#.',
        '#.......#',
        '#.....###',
        '#......#.',
        '#........',
        '.#.......',
        '..####...',
        '.........',
    ],
    // Product & Ideation: ampul
    urun: [
        '..#####..',
        '.#.....#.',
        '.#.....#.',
        '.#.....#.',
        '..#...#..',
        '...###...',
        '...###...',
        '....#....',
        '.........',
    ],
};

const PIXEL_COMP: Record<CompKind, string[]> = {
    // Datathon: sıralama çubukları, en yüksek ortada
    veri: [
        '....##...',
        '....##...',
        '.##.##...',
        '.##.##.##',
        '.##.##.##',
        '.##.##.##',
        '.##.##.##',
        '#########',
        '.........',
    ],
    // Araştırma: deney şişesi
    arastirma: [
        '..#####..',
        '...#.#...',
        '...#.#...',
        '...#.#...',
        '..#...#..',
        '.#.###.#.',
        '#.#####.#',
        '#########',
        '.........',
    ],
    // Ideathon & Hackathon: kronometre
    hackathon: [
        '...###...',
        '....#....',
        '..#####..',
        '.#.....#.',
        '#...#...#',
        '#...##..#',
        '.#.....#.',
        '..#####..',
        '.........',
    ],
    // Girişimcilik: yükselen çizgi
    girisim: [
        '.....####',
        '.......##',
        '......#.#',
        '.....#...',
        '....#....',
        '.#.#.....',
        '#.#......',
        '#........',
        '.........',
    ],
};

/* bütün piksel ikonlar 8 sıra yüksekliğinde (9. sıra boş). Her kare hücrenin
   3/4'ü, aralarda 1/4 boşluk; 4px hücrede tam 3px kare ve 1px boşluk. Kare
   tam sayı boyda olunca ikon sayfada kesirli bir konuma düşse de her kare
   aynı boyda çizilir (3.36px kareler kimi yerde 3, kimi yerde 4px oluyor,
   kareler birbirine yapışıyordu). Çizim alanı dolu karelerin kenarına
   kırpılı; size: görünen yükseklik */
const Pixel = ({ rows, size, className }: { rows: string[]; size: number; className?: string }) => (
    <svg viewBox="0 0 8.75 7.75" width={(size * 8.75) / 7.75} height={size} fill="currentColor" className={className} aria-hidden="true" focusable="false" shapeRendering="crispEdges">
        {rows.flatMap((row, y) => [...row].map((ch, x) => (ch === '#'
            ? <rect key={`${x}-${y}`} x={x} y={y} width={0.75} height={0.75} />
            : null)))}
    </svg>
);

export const AreaIcon = ({ area, size = 48, className }: { area: AreaId; size?: number; className?: string }) => (
    ICON_STYLE === 'pixel'
        ? <Pixel rows={PIXEL_AREA[area]} size={size} className={className} />
        : <Mascot size={size} className={className}>{ICONS[area]}</Mascot>
);

/* Yarışma türlerinin ikonları, aynı maskot dilinde */
const COMP_ICONS: Record<CompKind, ReactNode> = {
    // Datathon: sıralama tablosu kürsüsü; maskot en yüksek basamakta
    veri: (
        <>
            <path d={body(23, 20, 18, 38)} />
            <Face cx={32} cy={31} />
            <path d="M8 58V38h15M41 44h15v14M5 58h54" />
            <path d="M12.5 30h.01M18 26h.01M46.5 36h.01M52 32h.01" strokeWidth="3.2" />
        </>
    ),
    // Hackathon ve ideathon: kısa sürede; maskotun yanında kronometre
    hackathon: (
        <>
            <path d={body(5, 32, 26, 20)} />
            <Face cx={18} cy={42} />
            <circle cx="46" cy="30" r="12" />
            <path d="M42 13h8M46 13v5M55 19.5l2.5-2.5" />
            <path d="M46 30v-6.5M46 30l4.5 3" />
        </>
    ),
    // Girişimcilik: maskot yükselen grafiği gösteren bir sunum panosunun önünde
    girisim: (
        <>
            <path d="M25 8h33v26H25z" />
            <path d="m30 28 7.5-7.5 5 4.5 9.5-10M47.5 15H52v4.5" />
            <path d="M33 34l-4 16M50 34l4 16M41.5 34v7" />
            <path d={body(4, 38, 22, 18)} />
            <Face cx={15} cy={47} />
        </>
    ),
    // Araştırma projeleri: maskotun yanında içi dolu bir deney şişesi
    arastirma: (
        <>
            <path d={body(4, 34, 24, 20)} />
            <Face cx={16} cy={44} />
            <path d="M39 7h12M41.5 7v14L33.5 37.5a4 4 0 0 0 3.6 5.8h15.8a4 4 0 0 0 3.6-5.8L48.5 21V7" />
            <path d="M36.6 31.5h16.8" />
            <path d="M42 37h.01M47.5 35h.01M45 25.5h.01" strokeWidth="3" />
        </>
    ),
};

export const CompIcon = ({ kind, size = 48, className }: { kind: CompKind; size?: number; className?: string }) => (
    ICON_STYLE === 'pixel'
        ? <Pixel rows={PIXEL_COMP[kind]} size={size} className={className} />
        : <Mascot size={size} className={className}>{COMP_ICONS[kind]}</Mascot>
);
