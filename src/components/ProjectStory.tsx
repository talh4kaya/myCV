import type { CSSProperties, ReactNode } from 'react';
import { ARCH, type Arch } from '../data/architecture';
import { Chip } from './archChips';
import { RowActions } from './ResearchIndex';
import { Pyramid } from './Pyramid';

/* "Aktif kullanılan projelerim": her proje bir satır. Bir yanda yazı, öbür
   yanda projenin mimari şeması; şemadaki kutularda kullanılan teknolojilerin
   logoları var. Satırlar sırayla yazı solda, sağda, solda olacak şekilde
   dizilir; şemanın köşesinde proje numarası durur. */

type Project = { id: string; org: string; title: string; ask: string };
// ana sayfadaki üç aktif proje; şema ve açıklama data/architecture'dan
const PROJECTS: Project[] = [
    { id: 'kurumsal-data-lakehouse', org: 'İhlas Holding, 2026', title: 'Kurumsal Data Lakehouse', ask: 'Kurumsal Data Lakehouse' },
    { id: 'kurumsal-ai-agent-platformu', org: 'İhlas Holding, 2026', title: 'Kurumsal AI Agent Platformu', ask: 'Kurumsal AI Agent Platformu' },
    { id: 'cok-dilli-belge-ocr', org: 'Arvasis, 2025', title: 'Çok Dilli Belge OCR', ask: 'Çok Dilli Belge OCR ve Dil Tespiti' },
];

// yol çizgisindeki noktaların sırayla yandığı renkler
const DOT_COLORS = ['#7c5cff', '#1f63f0', '#12a594', '#f5b100', '#e5734a', '#ec4899'];

// şema: aşamalar soldan sağa, logolu kutular; ana sayfa ve proje sayfası ortak
export const Diagram = ({ title, a }: { title: string; a: Arch }) => (
    <figure className="ps-diagram" aria-label={`${title} mimari şeması`}>
        <div className="ps-flow" style={{ '--n': a.stages.length } as CSSProperties}>
            {/* çizgi boyunca sırayla akan renkli ışık */}
            <span className="ps-pulse" aria-hidden="true" />
            {a.stages.map((st, i) => (
                <div className="ps-col-wrap" key={st.label} style={{ '--i': i, '--dc': DOT_COLORS[i % DOT_COLORS.length] } as CSSProperties}>
                    <div className="ps-col">
                        <p className="ps-col-label">{st.label}</p>
                        <div className="ps-col-nodes">
                            {st.nodes.map((n) => <Chip n={n} key={n.name} />)}
                        </div>
                        {st.layers && (
                            <p className="ps-layers">
                                <span className="ps-l-bronze">Bronze</span>
                                <span className="ps-l-silver">Silver</span>
                                <span className="ps-l-gold">Gold</span>
                            </p>
                        )}
                    </div>
                </div>
            ))}
        </div>
        {a.band && (
            <div className="ps-band">
                <p className="ps-col-label">{a.band.label}</p>
                {a.band.nodes.map((n) => <Chip n={n} key={n.name} />)}
            </div>
        )}
    </figure>
);

// Projeler alt alta; her proje bir satır, yazı sırayla solda, sağda, solda.
// Yazının arkasında büyük numara, öbür yanda yukarıdan aşağı akan şema.
// ps-stage: ana sayfadaki satırlar; geniş ekranda her biri bir sayfa boyu ve
// aynı hiza ölçeğiyle dizilir (index.css, "bölüm ölçeği").
const ProjectStory = ({ onAsk }: { onAsk: (title: string) => void }) => (
    <div className="ps-rows ps-stage">
        {PROJECTS.map((p, i) => (
            <article className={`ps-row${i % 2 === 1 ? ' is-flip' : ''}`} key={p.title}>
                <div className="ps-copy">
                    {/* büyük, aşağı doğru saydamlaşan proje numarası */}
                    <span className="ps-bignum" aria-hidden="true">{i + 1}</span>
                    <p className="ps-step">{p.org}</p>
                    <h3 className="ps-title"><Pyramid text={p.title} /></h3>
                    <p className="ps-text">{ARCH[p.id].text}</p>
                    <RowActions onAsk={() => onAsk(p.ask)} moreTo={`/projeler/${p.id}`} />
                </div>
                <Diagram title={p.title} a={ARCH[p.id]} />
            </article>
        ))}
    </div>
);

/* proje sayfasında tek bir satır, ana sayfadakiyle aynı: şema üstte, altında
   üst satır, başlık (sayfanın h1'i), açıklama ve "makapakaya sor" */
type ShowcaseProps = { title: string; text: string; arch?: Arch; top: ReactNode; onAsk: () => void };
export const ProjectShowcase = ({ title, text, arch, top, onAsk }: ShowcaseProps) => (
    <div className="ps-rows pd-showcase">
        <article className="ps-row">
            <div className="ps-copy">
                <div className="ps-step pd-step">{top}</div>
                <h1 className="ps-title"><Pyramid text={title} /></h1>
                <p className="ps-text">{text}</p>
                <button type="button" className="ps-ask" onClick={onAsk}>
                    <span className="ps-ask-text">makapakaya sor</span>
                    <span className="btn-icon" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M8.75 6.75h8.5v8.5M17.25 6.75 7 17" />
                        </svg>
                    </span>
                </button>
            </div>
            {arch && <Diagram title={title} a={arch} />}
        </article>
    </div>
);

export default ProjectStory;
