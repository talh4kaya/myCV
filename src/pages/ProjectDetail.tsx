import { lazy, Suspense, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { PROJECTS, projectById, type Project } from '../data/projects';
import { PROJECT_PAGES, type Block } from '../data/projectPages';
import { PROJECT_TILES } from '../data/projectTiles';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';
import RiseTitle from '../components/RiseTitle';
import ProjectFlow from '../components/ProjectFlow';
import NotFound from './NotFound';
import MoreProjects from '../components/MoreProjects';
import { usePageFrame } from '../components/usePageFrame';
import './pages.css';

/* Projenin kendi sayfası (/projeler/:id), içeriği data/projectPages'ten: solda ad,
   sağda giriş; katmanların bağlantılı diyagramı (ProjectFlow); tek paragraf (Today);
   öteki bütün projelerin akan vitrini. Mangala'da girişin altında oyun ve kuralları durur. */

// oyun (ve yapay zeka kütüphanesi) yalnızca Mangala sayfası açılınca indirilir
const MangalaGame = lazy(() => import('../components/MangalaGame'));

const Note = ({ b }: { b: Block }) => (
    <section className="ab-note ab-grid">
        <h2 className="ab-xl ab-road-title">{b.title}</h2>
        <p className="ab-md ab-half">{b.text}</p>
    </section>
);

const ProjectPage = ({ project }: { project: Project }) => {
    const page = PROJECT_PAGES[project.id];
    const at = PROJECTS.indexOf(project);
    const rest = [...PROJECT_TILES.slice(at + 1), ...PROJECT_TILES.slice(0, at)].map((t) => t.tile);

    return (
        <main className="ab ab-project">
            <section className="ab-list-head ab-grid">
                <RiseTitle lines={[project.name, page.sub]} />
                <p className="ab-md ab-half ab-lead-in">{page.intro}</p>
            </section>
            {project.id === 'mangala-botu' && (
                <Suspense fallback={<div className="mg is-loading" />}><MangalaGame /></Suspense>
            )}
            {page.rules && <Note b={page.rules} />}
            <ProjectFlow page={page} />
            <Note b={{ title: 'Today', text: page.today }} />
            <MoreProjects tiles={rest} />
        </main>
    );
};

const ProjectDetail = () => {
    const { id } = useParams<{ id: string }>();
    const project = projectById(id);
    usePageFrame();
    useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [id]);

    if (!project) return <NotFound />;
    return (
        <>
            <SiteHeader />
            <ProjectPage key={project.id} project={project} />
            <SiteFooter />
        </>
    );
};

export default ProjectDetail;
