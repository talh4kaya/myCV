import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';
import ContactForm from '../components/sections/ContactForm';
import HeroCard from '../components/HeroCard';
import SocialDock from '../components/SocialDock';
import FileBoxIllustration from '../components/FileBoxIllustration';
import ProjectStory from '../components/ProjectStory';
import { Pyramid } from '../components/Pyramid';
import HandsIllustration from '../components/HandsIllustration';
import IdeaIllustration from '../components/IdeaIllustration';
import CursorTrail from '../components/CursorTrail';
import { useChatbot } from '../components/useChatbot';
import { HEADLINE, HOME_COMPETITIONS as COMPETITIONS, ROADMAP, SPECIALTIES } from '../data/home';

// bölünmez boşluk: iki kelimeyi aynı satırda tutar (Pyramid bunlardan bölmez)
const NBSP = String.fromCharCode(0xa0);

const ROADMAP_STEP_MS = 5000;

const Home = () => {
    const location = useLocation();
    // Yol haritasında seçili durak; açılışta bugünkü iş
    // deneyimler İhlas Holding'den (şu anki iş) başlar, sonra sırayla ilerler
    const [stepIndex, setStepIndex] = useState(() => Math.max(0, ROADMAP.findIndex((r) => r.current)));
    // Deneyimler kendi kendine sırayla ilerler (bölüm ekrandayken, 5 sn'de bir);
    // ziyaretçi bir durağa tıkladığı anda otomatik ilerleme tamamen durur.
    const [autoPlay, setAutoPlay] = useState(true);
    const [roadmapVisible, setRoadmapVisible] = useState(false);
    const roadmapRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const el = roadmapRef.current;
        if (!el) return;
        const io = new IntersectionObserver(([e]) => setRoadmapVisible(e.isIntersecting), { threshold: 0.35 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        if (!autoPlay || !roadmapVisible) return;
        const id = window.setTimeout(() => setStepIndex((i) => (i + 1) % ROADMAP.length), ROADMAP_STEP_MS);
        return () => window.clearTimeout(id);
    }, [autoPlay, roadmapVisible, stepIndex]);
    const { openFullscreen, sendMessage } = useChatbot();
    const heroRef = useRef<HTMLElement>(null);


    // Bu projelerin herkese açık bir sayfası yok; "Daha fazla bilgi al"
    // Makapaka'yı açıp projeyi detaylı anlatmasını ister.
    const askAbout = (title: string) => {
        openFullscreen();
        sendMessage(`"${title}" projesini biraz daha detaylı anlatır mısın?`);
    };

    // Başka sayfadan /#section ile geldiyse ilgili bölüme kaydır
    useEffect(() => {
        if (!location.hash) return;
        const id = location.hash.replace('#', '');
        const tryScroll = () => {
            const el = document.getElementById(id);
            if (el) el.scrollIntoView({ behavior: 'smooth' });
            else setTimeout(tryScroll, 100);
        };
        setTimeout(tryScroll, 100);
    }, [location.hash]);

    return (
        <>
            <SiteHeader />

            {/* main'deki büyütmenin (zoom) dışında: imleç koordinatları birebir eşleşsin */}
            <CursorTrail targetRef={heroRef} />

            <main className="home-main">
                <section className="hero" ref={heroRef}>
                    <div className="hero-title-wrap">
                        {/* Notion'daki gibi: ortalı, büyük, iki satır; sayfa açılınca kelimeler
                            alttan sırayla belirir. */}
                        <h1 aria-label={HEADLINE}>
                            <Pyramid
                                text={HEADLINE}
                                minLines={2}
                                hidden
                                renderWord={(word, i) => (
                                    <span className="h1-word" style={{ '--i': i } as CSSProperties}>
                                        <span>{word}</span>
                                    </span>
                                )}
                            />
                        </h1>
                    </div>

                    {/* telefonda iki satır: isim üstte, unvan altta (unvan tek parça kalsın) */}
                    <p className="hero-sub">
                        <span className="hero-sub-name">Hi, I'm Talha Kaya.</span>{' '}
                        <span className="hero-sub-role">Data Scientist &amp; Machine Learning Engineer.</span>
                    </p>

                    {/* Notion'daki gibi: ortada yan yana iki yuvarlak buton, solda dolu ana buton */}
                    <div className="hero-buttons">
                        <a
                            href="#all-projects"
                            className="btn btn-primary"
                            onClick={(e) => {
                                e.preventDefault();
                                document.getElementById('all-projects')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                        >
                            Projelerimi Keşfet
                        </a>
                        <a
                            href="#contact"
                            className="btn btn-soft"
                            onClick={(e) => {
                                e.preventDefault();
                                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                            }}
                        >
                            İletişime Geç
                        </a>
                    </div>

                    {/* Notion'daki ürün görselinin yerinde: Makapaka sohbet penceresi */}
                    <div className="hero-card">
                        <HeroCard />
                    </div>
                </section>



                {/* Katıldığım yarışmalar: ince çerçeveli kutucuklardan ızgara. Üzerine gelince
                    logo renklenir ve orada ne yaptığımız küçük bir kutuda yazar. */}
                <section className="comp-grid-wrap" id="competitions" aria-label="Katıldığım Yarışmalar">
                    <p className="comp-grid-eyebrow">Katıldığım Yarışmalar</p>
                    <ul className="comp-grid">
                        {COMPETITIONS.map((c) => (
                            <li key={c.name}>
                                <Link to="/yarismalarim" className="comp-tile" aria-describedby={`comp-tip-${c.name.replace(/\W+/g, '')}`}>
                                    <span className="comp-tile-plus" aria-hidden="true">+</span>
                                    <span className="comp-tile-icon" aria-hidden="true">
                                        <img src={c.logo} alt="" className="comp-tile-logo" />
                                    </span>
                                    <span className="comp-tile-text">
                                        <span className="comp-tile-name">{c.name}</span>
                                        <small className={`comp-tile-rank${c.medal ? ` tier tier-${c.medal}` : ''}`}>{c.rank}</small>
                                    </span>
                                    <span className="comp-tip" role="tooltip" id={`comp-tip-${c.name.replace(/\W+/g, '')}`}>
                                        <b className={c.medal ? `tier tier-${c.medal}` : undefined}>{c.rank}</b>
                                        {c.desc}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="work" id="all-projects">
                    <div className="work-head">
                        <div>
                            <h2 className="work-title">Aktif kullanılan projelerim.</h2>
                            <p className="work-sub">
                                Şirketlerin dijital dönüşüm sürecinde geliştirdiğim ve halen aktif kullanılan projeler.
                            </p>
                        </div>
                        <FileBoxIllustration className="work-illustration" />
                    </div>

                    <ProjectStory onAsk={askAbout} />
                </section>

                {/* Tüm projeler (jaeyi.studio'daki "Specialties" bölümü gibi): küçük üst başlık,
                    büyük cümle, alanlarına göre kümelenmiş dört sütun */}
                <section className="specialties" id="projects">
                    <div className="specialties-top">
                        <div>
                            <p className="specialties-eyebrow">Tüm projelerim</p>
                            <h2 className="specialties-statement">
                                <Pyramid text={'Veriyle başlayan her problemi, şirketlerin her' + NBSP + 'gün kullandığı yapay zekâ çözümlerine dönüştürüyorum.'} lines={2} minSize={20} />
                            </h2>
                        </div>
                        <IdeaIllustration className="specialties-illustration" />
                    </div>
                    <ul className="specialties-grid">
                        {SPECIALTIES.map((sp) => (
                            <li className="specialty" key={sp.name}>
                                <h3 className="specialty-name">{sp.name}</h3>
                                <p className="specialty-desc">{sp.desc}</p>
                                <ul className="specialty-tags">
                                    {sp.projects.map((p) => (
                                        <li key={p.label}>
                                            {p.href ? (
                                                <a href={p.href} target="_blank" rel="noopener noreferrer">{p.label}</a>
                                            ) : (
                                                p.label
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Deneyimlerim: yol haritası gibi. Üstte başlık ve altında kısa özet (aynı
                    hizada); altta soldan sağa tıklanabilir duraklar. */}
                <section className="roadmap" id="experience" ref={roadmapRef}>
                    <div className="roadmap-top">
                        <div className="roadmap-head">
                            <h2 className="roadmap-title">Deneyimlerim.</h2>
                            <p className="roadmap-summary">
                                Görüntü işlemeyle başlayan yolum, belge işleme ve RAG üzerinden bugün bir holdingin uçtan uca
                                veri ve yapay zekâ platformuna uzandı. Her durakta bir öncekinin üstüne koyarak ilerliyorum.
                            </p>
                        </div>
                        <HandsIllustration className="roadmap-illustration" />
                    </div>

                    {/* duraklara tıklanır; seçilen durakta ne yaptığım altta anlatılır */}
                    <ol className="roadmap-line" role="tablist" aria-label="Deneyimler">
                        {ROADMAP.map((step, i) => (
                            <li
                                key={step.label}
                                className={`roadmap-step${i === stepIndex ? ' is-selected' : ''}${step.next ? ' is-next' : ''}${i === stepIndex && autoPlay && roadmapVisible ? ' is-auto' : ''}`}
                                style={{ '--step-ms': `${ROADMAP_STEP_MS}ms` } as CSSProperties}
                            >
                                <button
                                    type="button"
                                    role="tab"
                                    id={`roadmap-tab-${i}`}
                                    aria-selected={i === stepIndex}
                                    aria-controls="roadmap-detail"
                                    className="roadmap-hit"
                                    onClick={() => {
                                        setAutoPlay(false);
                                        setStepIndex(i);
                                    }}
                                >
                                    <span className="roadmap-pill">{step.label}</span>
                                    <span className="roadmap-dot" aria-hidden="true" />
                                    <span className="roadmap-role">{step.role}</span>
                                    <span className="roadmap-when">{step.when}</span>
                                </button>
                            </li>
                        ))}
                    </ol>

                    <div className="roadmap-detail" id="roadmap-detail" role="tabpanel" aria-labelledby={`roadmap-tab-${stepIndex}`} key={stepIndex}>
                        <div className="roadmap-detail-meta">
                            <p className="roadmap-detail-org">{ROADMAP[stepIndex].org}</p>
                            <p className="roadmap-detail-role">{ROADMAP[stepIndex].role} · {ROADMAP[stepIndex].when}</p>
                        </div>
                        <div>
                            <p className="roadmap-detail-text">{ROADMAP[stepIndex].text}</p>
                        </div>
                    </div>
                </section>

                <section className="about" id="contact">
                    <div className="about-text">
                        <p>
                            Merhaba, ben <strong>Talha Kaya</strong>. Sakarya Üniversitesi'nde Bilgisayar Mühendisliği
                            okuyorum ve <strong>Data Scientist &amp; Machine Learning Engineer</strong> olarak çalışıyorum. Ham
                            veriyi toplayıp düzenliyor; ondan içgörü, tahmin ve gerçekten kullanılan yapay zekâ çözümleri
                            üretiyorum. Veri hatlarından makine öğrenmesi modellerine, görüntü işlemeden LLM ve agent tabanlı
                            sistemlere kadar işin her aşamasında çalışıyorum. Odağım hep aynı: karmaşık problemleri anlaşılır,
                            güvenilir ve sürdürülebilir çözümlere dönüştürmek.
                        </p>

                        <SocialDock />
                    </div>

                    <ContactForm />
                </section>
            </main>

            <SiteFooter />
        </>
    );
};

export default Home;
