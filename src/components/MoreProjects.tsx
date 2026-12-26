import type { CSSProperties } from 'react';
import WorkTile from './WorkTile';
import type { Tile } from '../data/tile';

/* Proje sayfasının sonundaki ve 404'teki akan vitrin: kartlar durmadan sola kayar. Liste arka arkaya
   iki kez durur, biri bitince öteki onun yerindedir, dikiş görünmez. Kopyası ekran
   okuyucuya ve klavyeye kapalı, ama tıklanır. Üstüne gelince durur; klavyeyle gezince ya da
   hareket azaltılmışsa elle kayan düz listeye döner. Stili pages/pages.css'te (.ab-flow). */
const MoreProjects = ({ tiles, title = 'More projects' }: { tiles: Tile[]; title?: string }) => (
    <section className="ab-more" aria-labelledby="ab-more-title">
        <h2 className="ab-xl ab-road-title" id="ab-more-title">{title}</h2>
        <div className="ab-flow" style={{ '--count': tiles.length } as CSSProperties}>
            {[false, true].map((copy) => (
                <ul key={String(copy)} aria-hidden={copy || undefined}>
                    {tiles.map((w) => <li key={w.id}><WorkTile w={w} copy={copy} /></li>)}
                </ul>
            ))}
        </div>
    </section>
);

export default MoreProjects;
