import { useEffect, useMemo } from 'react';
import { COMPETITIONS, COMP_KINDS, type Competition } from '../data/competitions';
import { projectIdForCompetition } from '../data/projectIndex';
import { CompIcon } from '../components/areaIcons';
import { WorkLayout, type WorkItem } from '../components/WorkGrid';
import { useChatbot } from '../components/useChatbot';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';

/* Yarışmalarım: Projeler sayfasıyla aynı düzen (components/WorkGrid).
   Solda yarışma türüne göre süzgeç (Datathon, Araştırma, Ideathon &
   Hackathon, Girişimcilik) ve sayfanın cümlesi, sağda seçili türün
   yarışmaları kart ızgarasında. Her kartta logo, derece ve alt başlık, açıklama,
   "Daha fazla bilgi al" (proje sayfası varsa) ve "makapakaya sor". */

// tek liste: önce Datathon, sonra Girişimcilik, Ideathon & Hackathon,
// Araştırma; tür içinde önce derece alınanlar (verideki sıra)
const kindIndex = (c: Competition) => COMP_KINDS.findIndex((k) => k.id === c.kind);
const ORDERED = COMPETITIONS
    .map((c, i) => ({ c, i }))
    .sort((a, b) => kindIndex(a.c) - kindIndex(b.c) || a.i - b.i)
    .map(({ c }) => c);

const Competitions = () => {
    const { openFullscreen, sendMessage, isTyping } = useChatbot();
    useEffect(() => { window.scrollTo(0, 0); }, []);

    // süzgeç: en az bir yarışması olan türler
    const groups = useMemo(() => COMP_KINDS
        .map((k) => ({ ...k, count: COMPETITIONS.filter((c) => c.kind === k.id).length, icon: <CompIcon kind={k.id} size={28} /> }))
        .filter((g) => g.count > 0), []);

    const items: WorkItem[] = ORDERED.map((c) => {
        const pid = projectIdForCompetition(c);
        return {
            id: c.slug,
            group: c.kind,
            title: c.title,
            summary: c.summary,
            eyebrow: { logo: c.logo, logoText: c.logoText, badge: c.rank, tier: c.tier, sub: c.sub },
            details: [
                { label: 'Ne yaptık', text: c.what },
                { label: 'Neden', text: c.why },
                { label: 'Nasıl', text: c.how },
                { label: 'Sonuç', text: c.result },
            ],
            moreTo: pid ? `/projeler/${pid}` : undefined,
            onAsk: () => {
                openFullscreen();
                if (!isTyping) void sendMessage(`${c.title} yarışmasını anlatır mısın?`);
            },
        };
    });

    return (
        <>
            <SiteHeader />
            <WorkLayout
                headline={['Yarışmalarım,', 'aldığım dereceler ve', 'her birinde öğrendiklerim.']}
                label="Yarışma türleri"
                listLabel="Yarışmalar"
                groups={groups}
                items={items}
            />
            <SiteFooter />
        </>
    );
};

export default Competitions;
