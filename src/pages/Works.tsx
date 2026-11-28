import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS, type ProjectEntry } from '../data/projectIndex';
import { AREAS, type AreaId } from '../data/areas';
import { AreaIcon } from '../components/areaIcons';
import { AreaRail, Eyebrow, RowActions } from '../components/ResearchIndex';
import { useChatbot } from '../components/useChatbot';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';

/* Projeler: üstte başlık ve alan şeridi, altında bütün projeler tek bir
   iki sütunlu listede (bölüm yok; ayırmayı süzgeç yapıyor). Liste ve sırası
   data/projectIndex'ten; her projenin başlığı ve "Daha fazla bilgi al"
   butonu projenin kendi sayfasına (/projeler/:id) gider. */

// her projenin altında "Daha fazla bilgi al" ve "makapakaya sor"
const ProjectRow = ({ p }: { p: ProjectEntry }) => {
    const { openFullscreen, sendMessage, isTyping } = useChatbot();
    const ask = () => {
        openFullscreen();
        if (!isTyping) void sendMessage(`${p.name} projesini anlatır mısın?`);
    };
    return (
        <div className="eb-item cp-row" id={p.id}>
            <Eyebrow {...p.eyebrow} />
            <h2 className="eb-title">
                <Link to={`/projeler/${p.id}`}>{p.name}</Link>
            </h2>
            <p className="eb-desc">{p.summary}</p>
            <RowActions onAsk={ask} moreTo={`/projeler/${p.id}`} />
        </div>
    );
};

const Works = () => {
    const [active, setActive] = useState<AreaId[]>([]);
    useEffect(() => { window.scrollTo(0, 0); }, []);

    // süzgeç kartları: en az bir projesi olan alanlar
    const groups = useMemo(() => AREAS
        .map((a) => ({ ...a, count: PROJECTS.filter((p) => p.area === a.id).length, icon: <AreaIcon area={a.id} size={36} /> }))
        .filter((g) => g.count > 0), []);

    // hiçbir alan seçili değilse hepsi; seçiliyse yalnızca o alanlar
    const list = active.length ? PROJECTS.filter((p) => active.includes(p.area)) : PROJECTS;

    // seçim sayfayı kaydırmaz; aynı alana tekrar basınca seçim kalkar
    const toggle = (id: string) =>
        setActive((cur) => (cur.includes(id as AreaId) ? cur.filter((x) => x !== id) : [...cur, id as AreaId]));

    return (
        <>
            <SiteHeader />
            <main className="rs-page">
                <AreaRail
                    headline="Kişisel projelerim ve yaptığım çalışmalar sonucunda ortaya çıkan işler."
                    label="Alanlar"
                    groups={groups}
                    unit="proje"
                    active={active}
                    onToggle={toggle}
                />
                <section className="rs-list" id="liste" aria-label="Bütün projeler">
                    <ol className="eb-list rs-rows rs-cards">
                        {list.map((p) => (
                            <li key={p.id}><ProjectRow p={p} /></li>
                        ))}
                    </ol>
                </section>
            </main>
            <SiteFooter />
        </>
    );
};

export default Works;
