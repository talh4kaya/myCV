import { Fragment, type CSSProperties } from 'react';
import type { MapColumn, MapItem, ProjectMap } from '../data/maps';
import { NodeSwatch } from './archChips';

/* Proje sayfasının mimari şeması (siyah, beyaz, gri; renk yalnızca logolarda).
   Soldan sağa başlıklı gruplar, aralarında üstünde ne aktığı yazan düz oklar.
   Platformun kendisi daha geniş ve katmanlı: en üstte veri katmanları
   (Bronze → Silver → Gold), altta modelleme, tablo biçimi ve depolama.
   Denetim kenarda değil altta bir şerit; bağlı olduğu gruplara kesik
   çizgiyle iner. En altta küçük bir lejant. Dar ekranda gruplar alt alta. */

const Item = ({ item }: { item: MapItem }) => (
    <div className="am-item">
        <NodeSwatch n={item.node} className="am-icon" />
        <span className="am-text">
            <span className="am-name">{item.node.name}</span>
            {item.note && <span className="am-note">{item.note}</span>}
        </span>
    </div>
);

const Arrow = ({ label }: { label: string }) => (
    <div className="am-edge" aria-hidden="true">
        <span className="am-edge-label">{label}</span>
        <svg viewBox="0 0 48 10" preserveAspectRatio="none" className="am-edge-line">
            <path d="M0 5H46" stroke="currentColor" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
            <path d="M41 1.5 46.5 5 41 8.5" stroke="currentColor" strokeWidth="1.4" fill="none" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
    </div>
);

// grup kendi içeriği kadar uzun; denetime bağlı grubun altından şeride kadar
// kesik çizgi iner (boşluğu dolduran ince bir çizgi, kutuyu uzatmaz)
const Column = ({ col }: { col: MapColumn }) => (
    <div className={`am-slot${col.wide ? ' is-wide' : ''}`}>
        <section className="am-col">
            <h3 className="am-title">{col.title}</h3>
            {col.tiers && (
                <ol className="am-tiers" aria-label="Veri katmanları">
                    {col.tiers.map((t, i) => (
                        <Fragment key={t}>
                            {i > 0 && <li className="am-tier-arrow" aria-hidden="true">→</li>}
                            <li className={`am-tier is-${t.toLowerCase()}`}>{t}</li>
                        </Fragment>
                    ))}
                </ol>
            )}
            <div className="am-items">
                {col.items.map((it) => <Item key={it.node.name} item={it} />)}
            </div>
        </section>
        {col.guarded && <span className="am-drop" aria-hidden="true" />}
    </div>
);

export const ProjectMapView = ({ map, title }: { map: ProjectMap; title: string }) => (
    <figure className="am" aria-label={`${title} mimari şeması`}>
        <div className="am-flow">
            {map.columns.map((col, i) => (
                <Fragment key={col.title}>
                    {i > 0 && <Arrow label={map.edges[i - 1] ?? ''} />}
                    <Column col={col} />
                </Fragment>
            ))}
        </div>
        <section className="am-band">
            <h3 className="am-title">{map.band.title}</h3>
            <div className="am-band-items">
                {map.band.items.map((it) => <Item key={it.node.name} item={it} />)}
            </div>
        </section>
        <figcaption className="am-legend">
            <span><i className="am-key is-solid" aria-hidden="true" /> veri akışı</span>
            {map.columns.some((c) => c.guarded) && (
                <span><i className="am-key is-dashed" aria-hidden="true" /> denetim</span>
            )}
        </figcaption>
    </figure>
);

// asıl açıklama: şemanın üstünde, ortada; Projeler sayfasındaki özetin aynısı
export const ProjectMapIntro = ({ text }: { text: string }) => (
    <p className="pd-intro">{text}</p>
);

// şemanın altındaki başlıklı parçalar; en fazla dört sütun, sayfanın ortasında.
// Son parça kendi satırında tek kalıyorsa bütün satırı kaplar ve yatay durur
// (başlık solda, yazı sağda), ör. Lakehouse'ta dört bölüm yan yana, "Bugün" altta.
export const ProjectMapParts = ({ map }: { map: ProjectMap }) => {
    const parts = map.story.parts;
    const cols = Math.min(4, parts.length);
    const lastAlone = parts.length > cols && parts.length % cols === 1;
    return (
        <div className="am-parts" style={{ '--n': cols } as CSSProperties} aria-label="Proje nasıl çalışıyor">
            {parts.map((p, i) => (
                <article className={`am-part${lastAlone && i === parts.length - 1 ? ' is-row' : ''}`} key={p.title}>
                    <h2 className="am-part-title">{p.title}</h2>
                    <p className="am-part-text">{p.text}</p>
                </article>
            ))}
        </div>
    );
};
