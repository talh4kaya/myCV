import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useLocation } from 'react-router-dom';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';
import { ICON } from '../components/fieldIcons';
import ContactSection from '../components/sections/ContactSection';
import RiseTitle from '../components/RiseTitle';
import ScrollList from '../components/ScrollList';
import WorkTile from '../components/WorkTile';
import { usePageFrame } from '../components/usePageFrame';
import AskChat from '../components/chat/AskChat';
import { INTRO, ROADMAP, TITLE } from '../data/home';
import { FIELDS } from '../data/fields';
import { PROJECT_TILES } from '../data/projectTiles';
import './pages.css';

/* Ana sayfa: alexandre-araujo.com/about'tan esinlenildi, ölçüleri oradan.
   24 sütunlu ızgara, 16 sütun arası. Başlıklar 4. sütundan, sağ blok son 6 sütun.
   Bölümler: kapak, alanlar (solda sabit liste, sağda kayan kutular), sonra
   deneyimler ve iletişim. Metinleri data/home.ts'te. */

// dört alan; her birinin kartları o alandaki projeler (Projeler sayfasındaki sırayla).
// ikonlar Material Icons'tan: analiz grafiği, işlemci, düşünen baş, veritabanı
const FIELD_ITEMS = FIELDS.map((f) => ({
    name: f.name,
    mark: <svg viewBox="0 0 24 24"><path d={ICON[f.icon]} /></svg>,
    cards: PROJECT_TILES.filter((p) => f.areas.includes(p.area)).map((p) => <WorkTile key={p.tile.id} w={p.tile} />),
}));

const STEP_MS = 5000;   // duraklar kendiliğinden 5 saniyede bir ilerler

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Home = () => {
    // deneyimler: açılışta bugünkü iş; bölüm ekrandayken kendiliğinden ilerler, tıklayınca durur
    const [step, setStep] = useState(() => Math.max(0, ROADMAP.findIndex((r) => r.current)));
    const [auto, setAuto] = useState(true);
    const [seen, setSeen] = useState(false);
    const road = useRef<HTMLElement>(null);

    usePageFrame();

    // başka sayfadaki Contact düğmesi buraya /#contact ile gelir; bağlantıyla gelen sayfa baştan açılır
    const { hash } = useLocation();
    useEffect(() => {
        const el = hash ? document.getElementById(hash.slice(1)) : null;
        if (el) el.scrollIntoView({ behavior: 'instant' });
        else window.scrollTo({ top: 0, behavior: 'instant' });
    }, [hash]);

    useEffect(() => {
        const el = road.current;
        if (!el) return;
        const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: .35 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        if (!auto || !seen || reduced()) return;
        const id = window.setTimeout(() => setStep((i) => (i + 1) % ROADMAP.length), STEP_MS);
        return () => window.clearTimeout(id);
    }, [auto, seen, step]);

    return (
        <>
            <SiteHeader />
            <main className="ab">
                {/* kapak: sırayla başlık, alt satır, kart, karttaki sohbet (örnek soruyla), açıklama gelir */}
                <section className="ab-head ab-grid">
                    <RiseTitle lines={TITLE} />
                    {/* fotoğraf yeri: Talha'nın geniş bir fotoğrafı gelecek (public/images/); ortasında makapaka */}
                    <div className="ab-cover"><AskChat demo /></div>
                    <p className="ab-md ab-intro">{INTRO}</p>
                </section>

                {/* alanlar: solda sabit liste, sağda kayan proje kartları (referansla birebir) */}
                <ScrollList id="projects" label="Projects by field" items={FIELD_ITEMS} />

                {/* deneyimler: yol haritası, sola yaslı. Solda başlık (kapak başlığının
                    hizası), sağ yarıda seçilen durağın anlatımı; altta duraklar, sayfanın ortasında. */}
                <section className="ab-road" id="experience" ref={road} aria-labelledby="ab-road-title">
                    <div className="ab-grid ab-road-top">
                        <h2 className="ab-xl ab-road-title" id="ab-road-title">Experience</h2>
                        <div className="ab-road-stack" id="ab-road-detail" role="tabpanel" aria-labelledby={`ab-stop-${step}`}>
                            {ROADMAP.map((s, i) => (
                                <div key={s.name} className={`ab-road-detail${i === step ? '' : ' is-off'}`} aria-hidden={i !== step || undefined}>
                                    <p className="ab-md">{s.org}</p>
                                    <p className="ab-md ab-road-dim">{s.role}, {s.when}</p>
                                    <p className="ab-md ab-road-text">{s.text}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                    <ol className="ab-grid ab-road-line" role="tablist" aria-label="Experience">
                        {ROADMAP.map((s, i) => (
                            <li
                                key={s.name}
                                className={`ab-stop${i === step ? ' is-on' : ''}${s.next ? ' is-next' : ''}${i === step && auto && seen ? ' is-auto' : ''}`}
                                style={{ '--step-ms': `${STEP_MS}ms` } as CSSProperties}
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    id={`ab-stop-${i}`}
                                    aria-selected={i === step}
                                    aria-controls="ab-road-detail"
                                    onClick={() => { setAuto(false); setStep(i); }}
                                >
                                    <span className="ab-md ab-stop-name">{s.name}</span>
                                    <span className="ab-stop-dot" aria-hidden="true" />
                                    <span className="ab-md ab-stop-role">{s.role}</span>
                                    <span className="ab-xs ab-stop-when">{s.when}</span>
                                </button>
                            </li>
                        ))}
                    </ol>
                </section>

                <ContactSection />
            </main>
            <SiteFooter />
        </>
    );
};

export default Home;
