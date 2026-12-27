import { useEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import { useLocation } from 'react-router-dom';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';
import RiseTitle from '../components/RiseTitle';
import WorkTile from '../components/WorkTile';
import type { Tile } from '../data/tile';
import { usePageFrame } from '../components/usePageFrame';
import './pages.css';

/* Projeler ve Yarışmalar'ın ortak sayfası: iki satırlık başlık, süzgeç ve
   kartlar; iletişim formu yok, menüdeki Contact ana sayfadakine götürür. Adresin sonundaki #id o karta
   kaydırır ve kartı işaretler (/yarismalarim#gfast). */
const WorkPage = ({ title, sub, filterLabel, groups, items }: {
    title: string;
    sub: string;
    filterLabel: string;
    groups: string[];
    items: { groups: string[]; tile: Tile }[];
}) => {
    const { hash } = useLocation();
    const target = decodeURIComponent(hash.slice(1));
    const [group, setGroup] = useState<string | null>(null);   // null: hepsi
    const [touched, setTouched] = useState(false);
    usePageFrame();

    useEffect(() => {
        const el = target ? document.getElementById(target) : null;
        if (el) el.scrollIntoView({ block: 'center', behavior: 'instant' });
        else window.scrollTo({ top: 0, behavior: 'instant' });
    }, [target]);

    const pick = (g: string | null, e: MouseEvent<HTMLButtonElement>) => {
        setTouched(true);
        setGroup(g);
        // telefonda sıra yana kayar: basılan ortaya gelir, yanındakiler de görünür
        const el = e.currentTarget, row = el.parentElement!;
        const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        row.scrollTo({ left: el.offsetLeft - row.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'instant' });
    };

    const shown = group ? items.filter((i) => i.groups.includes(group)) : items;

    return (
        <>
            <SiteHeader />
            <main className="ab">
                <section className="ab-list-head ab-grid">
                    <RiseTitle lines={[title, sub]} />
                    <div className="ab-filter" role="group" aria-label={filterLabel}>
                        {[null, ...groups].map((g) => (
                            <button key={g ?? 'all'} type="button" aria-pressed={group === g} onClick={(e) => pick(g, e)}>{g ?? 'All'}</button>
                        ))}
                    </div>
                </section>
                {/* açılışta kartlar başlıktan sonra tek tek gelir; süzünce ya da #id ile gelince beklemez */}
                <ul className={`ab-cards${touched || target ? ' is-quick' : ''}`}>
                    {shown.map(({ tile }, i) => <li key={tile.id} style={{ '--n': Math.min(i, 7) } as CSSProperties}><WorkTile w={tile} target={tile.id === target} /></li>)}
                </ul>
            </main>
            <SiteFooter />
        </>
    );
};

export default WorkPage;
