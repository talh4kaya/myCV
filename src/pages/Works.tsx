import { useEffect, useMemo } from 'react';
import { PROJECTS } from '../data/projectIndex';
import { AREAS, type AreaId } from '../data/areas';
import type { RailGroup } from '../components/ResearchIndex';
import { AreaIcon } from '../components/areaIcons';
import { WorkLayout, type WorkItem } from '../components/WorkGrid';
import { useChatbot } from '../components/useChatbot';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';

/* Projeler: solda kategoriler ve sayfanın cümlesi, sağda seçili
   kategorinin projeleri kart ızgarasında (düzen components/WorkGrid). Liste
   ve sırası data/projectIndex'ten; her kartın başlığı ve "Daha fazla bilgi
   al" butonu projenin kendi sayfasına (/projeler/:id) gider. */

// kategoriler alanlardan; Data Science ve Machine Learning tek kategori
const MERGED: Record<string, AreaId[]> = {
    'veri-bilimi': ['veri-bilimi', 'makine-ogrenmesi'],
    'makine-ogrenmesi': [],
};
const CATEGORIES = AREAS
    .map((a) => {
        const areas = MERGED[a.id] ?? [a.id];
        const merged = areas.length > 1;
        return {
            id: a.id,
            areas,
            name: merged ? 'Data Science & Machine Learning' : a.name,
            desc: merged ? 'Veri setlerinde örüntü bulma, sınıflandırma ve tahmin modelleri.' : a.desc,
            icon: merged ? 'makine-ogrenmesi' as AreaId : a.id,
            count: PROJECTS.filter((p) => areas.includes(p.area)).length,
        };
    })
    .filter((c) => c.count > 0);

const Works = () => {
    const { openFullscreen, sendMessage, isTyping } = useChatbot();
    useEffect(() => { window.scrollTo(0, 0); }, []);

    const groups: RailGroup[] = useMemo(() => CATEGORIES.map((c) => (
        { id: c.id, name: c.name, desc: c.desc, count: c.count, icon: <AreaIcon area={c.icon} size={28} /> }
    )), []);

    const groupOf = (area: AreaId) => CATEGORIES.find((c) => c.areas.includes(area))?.id ?? '';

    const items: WorkItem[] = PROJECTS.map((p) => {
        return {
            id: p.id,
            group: groupOf(p.area),
            title: p.name,
            summary: p.summary,
            eyebrow: p.eyebrow,
            moreTo: `/projeler/${p.id}`,
            onAsk: () => {
                openFullscreen();
                if (!isTyping) void sendMessage(`${p.name} projesini anlatır mısın?`);
            },
        };
    });

    return (
        <>
            <SiteHeader />
            <WorkLayout
                headline={['Kişisel projelerim', 've yaptığım çalışmalar', 'sonucunda ortaya çıkan işler.']}
                label="Alanlar"
                listLabel="Projeler"
                groups={groups}
                items={items}
            />
            <SiteFooter />
        </>
    );
};

export default Works;
