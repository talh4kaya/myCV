import { Link } from 'react-router-dom';
import type { Tile } from '../data/tile';

/* Proje ve yarışma kartı: üstte logo ve kısa not, altta yazılar, sağ altta ok; tamamı
   bağlantı. Stili pages/pages.css'te (.ab-tile). */

const ARROW = 'M4 12h16M13.5 5.5 20 12l-6.5 6.5';
const OUT = 'M6 18 18 6M8.5 6H18v9.5';

// copy: akan vitrindeki ikinci kopya; adı ve sekme durağı tekrarlanmaz
const WorkTile = ({ w, target, copy }: { w: Tile; target?: boolean; copy?: boolean }) => {
    const out = w.to.startsWith('http');
    const inside = (
        <>
            <span className="ab-tile-top">
                {w.logo && <img src={w.logo} alt="" loading="lazy" />}
                <span className="ab-xs ab-tile-status">{w.note}</span>
            </span>
            {w.lead && <span className="ab-tile-lead">{w.lead}</span>}
            {w.org && <span className="ab-md ab-tile-org">{w.org}</span>}
            <span className="ab-md ab-tile-name">{w.name}</span>
            <span className="ab-md ab-tile-text">{w.text}</span>
            <svg className="ab-tile-go" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={out ? OUT : ARROW} /></svg>
        </>
    );
    const cls = `ab-tile${target ? ' is-target' : ''}`;
    const own = copy ? { tabIndex: -1 } : { id: w.id };
    return out
        ? <a {...own} href={w.to} target="_blank" rel="noopener noreferrer" className={cls}>{inside}</a>
        : <Link {...own} to={w.to} className={cls}>{inside}</Link>;
};

export default WorkTile;
