import { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { Eyebrow, RowActions, type EyebrowProps, type RailGroup } from './ResearchIndex';
import { Pyramid } from './Pyramid';

/* Projeler ve Yarışmalarım'ın ortak düzeni (geniş ekranda iki sütun):
   solda kategori listesi ve altında sayfanın cümlesi; sağda seçili
   kategorinin işleri, alt alta bir liste. Geniş ekranda her an tek
   kategori seçili (açılışta ilki); "hepsi" yok. Dar ekranda (1200px
   altı) sayfa aşağı doğru akan bir liste: orada birden fazla kategori
   aynı anda seçilebilir, açıklamalar kesilmeden tam görünür.

   Düzen ilk ekranı tam doldurur; footer kaydırınca görünür ve kategori
   değişince yeri oynamaz. Listenin ilk çizgisi "Alanlar"ın altındaki
   ilk çizgide, son çizgisi cümlenin son satırının çizgisinde.

   Geniş ekranda liste açılır kapanır: her an bir iş açık (açılışta ilki),
   kalanlar yalnızca künye ve başlık kadar, başlıkları soluk. Fare hangi
   işin üstüne gelirse o açılır: açık iş aradaki yüksekliğin kalanını alır,
   başlığı tam renge döner, açıklaması ve butonları ("Daha fazla bilgi al",
   "makapakaya sor") belirir. Toplam
   yükseklik değişmez, hiza bozulmaz. Fareden çekince son açılan açık
   kalır. Açıklama açık işte kalan yere tam sığan kadar satır gösterir
   (sonu üç nokta, tamamı işin sayfasında). Dar ekranda bütün işler açık,
   alt alta. Ölçüler index.css'te. */

export type WorkDetail = { label: string; text: string };

export type WorkItem = {
    id: string;
    group: string;             // kategorisi (RailGroup id)
    title: string;
    summary: string;
    eyebrow: EyebrowProps;
    details?: WorkDetail[];    // kategoride tek iş kaldığında: ne, neden, nasıl, sonuç
    moreTo?: string;           // işin kendi sayfası
    onAsk: () => void;
};

// sayfanın cümlesi elle bölünmüş satırlarla, alta doğru uzayan bir
// piramit. Yazı boyu index.css'teki boydan başlar; en uzun satır sütuna
// sığmazsa sığana kadar küçülür. Çok dar ekranda (26px altı) satırlar
// serbest kırılır
const HEADLINE_MIN = 26;
const useFitHeadline = () => {
    const ref = useRef<HTMLHeadingElement>(null);
    useLayoutEffect(() => {
        const h = ref.current;
        if (!h) return;
        const fit = () => {
            h.style.fontSize = '';
            h.classList.remove('is-wrap');
            const widest = () => Math.max(...[...h.children].map((l) => l.getBoundingClientRect().width));
            // yazı boyu küçülünce genişlik tam orantılı küçülmüyor: birkaç turda oturur
            for (let i = 0; i < 4; i++) {
                const base = parseFloat(getComputedStyle(h).fontSize);
                const w = widest();
                if (!base || !w || w <= h.clientWidth) return;
                const size = Math.floor(base * (h.clientWidth / w) * 10) / 10 - (i > 0 ? 0.1 : 0);
                if (size < HEADLINE_MIN) {
                    h.style.fontSize = '';
                    h.classList.add('is-wrap');
                    return;
                }
                h.style.fontSize = `${size}px`;
            }
        };
        fit();
        void document.fonts.ready.then(fit);
        const ro = new ResizeObserver(fit);
        ro.observe(h);
        return () => ro.disconnect();
    }, []);
    return ref;
};

// satır yazılarının taban boyu (açıklama; başlık ve künye index.css'te
// bundan oranla türer). Her sekmede bir kez seçilir, sekmedeki bütün işler
// aynı boyda: her işin açıklaması kendi açık hâlinde tam sığacak en büyük
// boy (S_READ ile S_MAX arası). O aralıkta sığmıyorsa okunur boyda (S_READ)
// kalır ve açıklamalar sığan satırda kesilir; kısa ekranda her açıklamaya en
// az iki satır kalana kadar S_MIN'e iner.
// Yükseklikler buradan verilir: kapalı iş künye ve başlığı kadar, açık iş
// listenin kalanı. Dar ekranda (aşağı akan liste) ölçüm yok
const S_MAX = 21;
const S_READ = 15;
const S_MIN = 13;
type Geo = { closed: number[]; open: number[] };

const px = (v: string) => parseFloat(v) || 0;

// her iş için: kapalı yüksekliği, açık yüksekliği ve açıkken açıklamaya
// kalan yer
const measureList = (ul: HTMLElement) => {
    const rows = [...ul.children] as HTMLElement[];
    const H = ul.clientHeight;
    const parts = rows.map((li) => ({
        li,
        head: li.querySelector<HTMLElement>('.wk-row-head'),
        body: li.querySelector<HTMLElement>('.wk-row-body'),
        box: li.querySelector<HTMLElement>('.wk-desc-box'),
        p: li.querySelector<HTMLElement>('.wk-desc'),
        rest: [...li.querySelectorAll<HTMLElement>('.wk-details, .rs-actions')],
    }));
    const closed = parts.map(({ li, head }) => {
        const cs = getComputedStyle(li);
        return px(cs.paddingTop) + px(cs.paddingBottom) + (head?.offsetHeight ?? 0);
    });
    const sum = closed.reduce((x, y) => x + y, 0);
    const open = closed.map((c) => H - (sum - c));
    const room = parts.map(({ body, box, rest }, i) => {
        // açık işte gövdeye kalan: açık yükseklik eksi kapalı yükseklik;
        // ondan gövdenin üst boşluğu, açıklamanın alt boşluğu, ayrıntılar ve
        // butonlar düşülür
        let fixed = body ? px(getComputedStyle(body).paddingTop) : 0;
        if (box) fixed += px(getComputedStyle(box).marginBottom);
        rest.forEach((el) => { fixed += el.offsetHeight + px(getComputedStyle(el).marginTop); });
        return open[i] - closed[i] - fixed;
    });
    const texts = parts.flatMap(({ p }, i) => (p ? [{ p, room: room[i] }] : []));
    return { rows, closed, open, texts };
};

const useWorkList = (open: number, off: boolean) => {
    const ref = useRef<HTMLUListElement>(null);
    const geo = useRef<Geo | null>(null);
    const openRef = useRef(open);

    // yükseklikleri ver: açık iş listenin kalanı, diğerleri kapalı boyda
    const place = () => {
        const ul = ref.current;
        const g = geo.current;
        if (!ul || !g) return;
        ([...ul.children] as HTMLElement[]).forEach((li, i) => {
            li.style.height = `${i === openRef.current ? g.open[i] : g.closed[i]}px`;
        });
    };

    useLayoutEffect(() => {
        const ul = ref.current;
        const list = ul?.parentElement;
        if (!ul || !list) return;
        const fit = () => {
            const rows = [...ul.children] as HTMLElement[];
            const descs = rows.flatMap((li) => {
                const p = li.querySelector<HTMLElement>('.wk-desc');
                return p ? [p] : [];
            });
            if (off) {
                geo.current = null;
                list.style.removeProperty('--wk-s');
                rows.forEach((li) => { li.style.height = ''; });
                descs.forEach((p) => { p.style.webkitLineClamp = ''; p.style.visibility = ''; });
                return;
            }
            // ölçerken açıklamalar kesilmez: tam yükseklikleri görünür
            descs.forEach((p) => { p.style.webkitLineClamp = 'unset'; p.style.visibility = ''; });
            const setS = (v: number) => list.style.setProperty('--wk-s', `${v}px`);
            const lineH = (p: HTMLElement) => parseFloat(getComputedStyle(p).lineHeight);
            let m = measureList(ul);
            const fitsAll = () => m.texts.every(({ p, room }) => p.offsetHeight <= room + 1);
            const fewestLines = () => Math.min(...m.texts.map(({ p, room }) => Math.floor((room + 1) / lineH(p))));
            let v = S_MAX;
            while (v >= S_READ) { setS(v); m = measureList(ul); if (fitsAll()) break; v -= 0.5; }
            if (v < S_READ) {
                v = S_READ;
                while (v > S_MIN) { setS(v); m = measureList(ul); if (fewestLines() >= 2) break; v -= 0.5; }
                setS(v);
                m = measureList(ul);
            }
            // her açıklama kendi açık hâlinde kalan yere tam sığan satırla
            // kesilir; bir satır bile sığmazsa hiç görünmez
            m.texts.forEach(({ p, room }) => {
                const n = Math.floor((room + 1) / lineH(p));
                p.style.visibility = n < 1 ? 'hidden' : '';
                p.style.webkitLineClamp = String(Math.max(1, n));
            });
            geo.current = { closed: m.closed, open: m.open };
            place();
        };
        fit();
        void document.fonts.ready.then(fit);
        // yalnızca listenin boyu değişince (satır yükseklikleri listeyi büyütmez)
        let w = 0;
        let h = 0;
        const ro = new ResizeObserver(([e]) => {
            const { width, height } = e.contentRect;
            if (width === w && height === h) return;
            w = width;
            h = height;
            fit();
        });
        ro.observe(ul);
        return () => ro.disconnect();
    }, [off]);

    // açık iş değişince yalnızca yükseklikler değişir (index.css'te geçişli)
    useLayoutEffect(() => {
        openRef.current = open;
        place();
    }, [open]);

    // listenin tepesinden y kadar aşağıdaki iş, yüksekliklerin oturmuş
    // hâline göre (geçiş sürerken satırların o anki yerine değil). Açık işin
    // butonları açık işin içinde sayılır; başka bir işe geçilince imleç yeni
    // açılan işin içinde kalır, zincirleme açılma olmaz
    const rowAt = (y: number) => {
        const g = geo.current;
        if (!g) return -1;
        let top = 0;
        for (let i = 0; i < g.closed.length; i++) {
            top += i === openRef.current ? g.open[i] : g.closed[i];
            if (y < top) return i;
        }
        return g.closed.length - 1;
    };
    return { ref, rowAt };
};

// bir iş, bir satır: üstte künye ve başlık (hep görünür), altta açıklama,
// tek iş kaldıysa ne, neden, nasıl, sonuç ve butonlar (açıkken görünür)
type RowProps = { item: WorkItem; solo: boolean; open: boolean; onOpen: () => void };
const WorkRow = ({ item, solo, open, onOpen }: RowProps) => (
    <li className={`wk-row${solo ? ' is-solo' : ''}${open ? ' is-open' : ''}`} id={item.id} onFocus={onOpen}>
        <div className="wk-row-head">
            <Eyebrow {...item.eyebrow} />
            <h2 className="wk-title">
                {item.moreTo
                    ? <Link to={item.moreTo} className="wk-link"><Pyramid text={item.title} /></Link>
                    : <Pyramid text={item.title} />}
            </h2>
        </div>
        <div className="wk-row-body">
            <div className="wk-desc-box">
                <p className="wk-desc">{item.summary}</p>
            </div>
            {solo && item.details && (
                <dl className="wk-details">
                    {item.details.map((d) => (
                        <div key={d.label}>
                            <dt>{d.label}</dt>
                            <dd>{d.text}</dd>
                        </div>
                    ))}
                </dl>
            )}
            <RowActions onAsk={item.onAsk} moreTo={item.moreTo} />
        </div>
    </li>
);

// seçili kategorinin işleri. Fare hangi işin üstündeyse o iş açılır (yerler
// useWorkList'in rowAt'ından, geçişten etkilenmez). Sayfa açılınca işler sırayla, yukarıdan aşağı AUTO_MS arayla kendiliğinden
// açılır; fare listeye gelince ya da klavyeyle bir işe geçilince bu döngü biter
const AUTO_MS = 3000;
const WorkList = ({ items, label, off }: { items: WorkItem[]; label: string; off: boolean }) => {
    const [open, setOpen] = useState(0);
    const [auto, setAuto] = useState(true);
    const { ref, rowAt } = useWorkList(open, off);
    const n = items.length;
    useEffect(() => {
        if (off || !auto || n < 2) return;
        const t = setTimeout(() => setOpen((o) => (o + 1) % n), AUTO_MS);
        return () => clearTimeout(t);
    }, [open, auto, off, n]);
    const onMove = (e: PointerEvent<HTMLUListElement>) => {
        if (off || e.pointerType === 'touch' || items.length < 2) return;
        if (auto) setAuto(false);
        const ul = e.currentTarget;
        const i = rowAt(e.clientY - ul.getBoundingClientRect().top - ul.clientTop);
        if (i >= 0 && i !== open) setOpen(i);
    };
    return (
        <section className="wk-list" aria-label={label}>
            <ul ref={ref} onPointerMove={onMove}>
                {items.map((it, i) => (
                    <WorkRow item={it} solo={items.length === 1} open={off || i === open} onOpen={() => { setAuto(false); setOpen(i); }} key={it.id} />
                ))}
            </ul>
        </section>
    );
};

type Props = {
    headline: string[];        // satır satır, kısadan uzuna
    label: string;             // süzgecin adı ("Alanlar")
    listLabel: string;         // ekran okuyucu için ızgaranın adı
    groups: RailGroup[];
    items: WorkItem[];         // bütün işler; seçili kategorilerinkiler görünür
};

// 1200px altı: tek sütun, aşağı akan liste (index.css'teki kırılımla aynı)
const LIST_QUERY = '(max-width: 1199px)';
const subscribeList = (cb: () => void) => {
    const mq = window.matchMedia(LIST_QUERY);
    mq.addEventListener('change', cb);
    return () => mq.removeEventListener('change', cb);
};
const useListMode = () => useSyncExternalStore(subscribeList, () => window.matchMedia(LIST_QUERY).matches, () => false);

export const WorkLayout = ({ headline, label, listLabel, groups, items }: Props) => {
    const isList = useListMode();
    const headRef = useFitHeadline();
    // dar ekranda başta bütün kategoriler seçili (her iş görünür), geniş
    // ekranda yalnızca ilki
    const [picked, setPicked] = useState<string[]>(() => (
        window.matchMedia(LIST_QUERY).matches ? groups.map((g) => g.id) : groups.slice(0, 1).map((g) => g.id)
    ));
    // geniş ekrana dönülürse seçilenlerden yalnızca ilki (liste sırasıyla)
    const ordered = groups.filter((g) => picked.includes(g.id)).map((g) => g.id);
    const active = isList ? ordered : ordered.slice(0, 1);
    const toggle = (id: string) => {
        if (!isList) { setPicked([id]); return; }
        // listede aç kapa; en az bir kategori hep seçili kalır
        setPicked((cur) => (cur.includes(id) ? (cur.length > 1 ? cur.filter((x) => x !== id) : cur) : [...cur, id]));
    };
    const shown = active.flatMap((gid) => items.filter((it) => it.group === gid));
    return (
        <main className="rs-page wk-page">
            <aside className="wk-side">
                <nav className="wk-filter" aria-label={label}>
                    <p className="wk-filter-label">{label}</p>
                    <ul>
                        {groups.map((g) => {
                            const on = active.includes(g.id);
                            return (
                                <li key={g.id}>
                                    <button type="button" className={`wk-f${on ? ' is-on' : ''}`} aria-pressed={on} onClick={() => toggle(g.id)}>
                                        <span className="wk-f-icon">{g.icon}</span>
                                        <span className="wk-f-name">{g.name}</span>
                                        <span className="wk-f-count">{g.count}</span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
                <h1 className="rs-headline wk-headline" ref={headRef}>
                    {headline.map((line, i) => (
                        <Fragment key={line}>{i > 0 && ' '}<span className="wk-hl-line">{line}</span></Fragment>
                    ))}
                </h1>
            </aside>
            {/* kategori değişince liste yeniden kurulur: ilk iş açık, yeniden ölçülür */}
            <WorkList items={shown} label={listLabel} off={isList} key={active.join()} />
        </main>
    );
};
