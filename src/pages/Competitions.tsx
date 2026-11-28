import { useEffect, useMemo, useState } from 'react';
import { COMPETITIONS, COMP_KINDS, type CompKind, type Competition } from '../data/competitions';
import { AreaRail, Eyebrow, RowActions } from '../components/ResearchIndex';
import { projectIdForCompetition } from '../data/projectIndex';
import { CompIcon } from '../components/areaIcons';
import { useChatbot } from '../components/useChatbot';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';

/* Yarışmalarım: Projeler sayfasıyla aynı düzen. Köşeli tırnaklı başlık,
   yarışma türüne göre süzgeç kartları (Datathon, Araştırma, Ideathon &
   Hackathon, Girişimcilik), altında bütün yarışmalar tek bir iki
   sütunlu listede; bölüm yok, ayırmayı süzgeç yapıyor. Her yarışmada logo,
   derece ve alt başlık, sonra eşit uzunlukta bir açıklama ve sağ altta
   "Daha fazla bilgi al" ile "makapakaya sor". */

// tek liste: önce Datathon, sonra Girişimcilik, Ideathon & Hackathon,
// Araştırma; tür içinde önce derece alınanlar (verideki sıra)
const kindIndex = (c: Competition) => COMP_KINDS.findIndex((k) => k.id === c.kind);
const ORDERED = COMPETITIONS
    .map((c, i) => ({ c, i }))
    .sort((a, b) => kindIndex(a.c) - kindIndex(b.c) || a.i - b.i)
    .map(({ c }) => c);

const CompetitionRow = ({ c }: { c: Competition }) => {
    const { openFullscreen, sendMessage, isTyping } = useChatbot();
    const pid = projectIdForCompetition(c);
    const eyebrow = { logo: c.logo, logoText: c.logoText, badge: c.rank, tier: c.tier, sub: c.sub };
    const ask = () => {
        openFullscreen();
        if (!isTyping) void sendMessage(`${c.title} yarışmasını anlatır mısın?`);
    };

    return (
        <article className="eb-item cp-row" id={c.slug}>
            <Eyebrow {...eyebrow} />
            <h2 className="eb-title">{c.title}</h2>
            <p className="eb-desc">{c.summary}</p>

            <RowActions onAsk={ask} moreTo={pid ? `/projeler/${pid}` : undefined} />
        </article>
    );
};

const Competitions = () => {
    const [active, setActive] = useState<CompKind[]>([]);
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // süzgeç kartları: en az bir yarışması olan türler
    const groups = useMemo(() => COMP_KINDS
        .map((k) => ({ ...k, count: COMPETITIONS.filter((c) => c.kind === k.id).length, icon: <CompIcon kind={k.id} size={36} /> }))
        .filter((g) => g.count > 0), []);

    // seçim sayfayı kaydırmaz; aynı karta tekrar basınca seçim kalkar
    const toggle = (id: string) =>
        setActive((cur) => (cur.includes(id as CompKind) ? cur.filter((x) => x !== id) : [...cur, id as CompKind]));

    const list = active.length ? ORDERED.filter((c) => active.includes(c.kind)) : ORDERED;

    return (
        <>
            <SiteHeader />
            <main className="rs-page">
                <AreaRail
                    headline="Katıldığım yarışmalar, aldığım dereceler ve her birinde öğrendiklerim."
                    label="Yarışma türleri"
                    groups={groups}
                    unit="yarışma"
                    active={active}
                    onToggle={toggle}
                />
                <section className="rs-list" aria-label="Bütün yarışmalar">
                    <ol className="eb-list rs-rows rs-cards">
                        {list.map((c) => (
                            <li key={c.slug}><CompetitionRow c={c} /></li>
                        ))}
                    </ol>
                </section>
            </main>
            <SiteFooter />
        </>
    );
};

export default Competitions;
