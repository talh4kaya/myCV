import { lazy, Suspense, useEffect } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { projectById } from '../data/projectIndex';
import { archFor } from '../data/architecture';
import { ProjectShowcase } from '../components/ProjectStory';
import { ProjectMapIntro, ProjectMapParts, ProjectMapView } from '../components/ProjectMapView';
import { MAPS } from '../data/maps';
import { Eyebrow } from '../components/ResearchIndex';
import { useChatbot } from '../components/useChatbot';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';
import { Pyramid } from '../components/Pyramid';

/* Her projenin kendi sayfası (/projeler/:id), Projeler sayfasıyla aynı dilde:
   üstte geri bağlantısı; sonra ana sayfadaki "Aktif kullanılan projelerim"
   satırının aynısı: şema üstte, altında üst satır, başlık, açıklama ve
   "makapakaya sor". Uzun hikâyesi olan
   projede (Teknofest) hikâye ve künye en altta okunur. Sonda önceki ve
   sonraki proje. */

// Mangala oyunu (ve yapay zeka kütüphanesi) yalnızca Mangala sayfası açılınca indirilir
const MangalaGame = lazy(() => import('../components/MangalaGame'));

const ProjectDetail = () => {
    const { id } = useParams<{ id: string }>();
    return <ProjectPage key={id} id={id} />;
};

const ProjectPage = ({ id }: { id: string | undefined }) => {
    const project = projectById(id);
    const { openFullscreen, sendMessage, isTyping } = useChatbot();

    useEffect(() => { window.scrollTo(0, 0); }, [id]);

    if (!project) return <Navigate to="/projeler" replace />;

    const arch = archFor(project.id);
    const map = MAPS[project.id];
    const ask = () => {
        openFullscreen();
        if (!isTyping) void sendMessage(`${project.name} projesini anlatır mısın?`);
    };

    return (
        <>
            <SiteHeader />
            <main className="rs-page pd-page">
                {map ? (
                    <>
                        
                        <div className="pd-map">
                            <h1 className="pd-title"><Pyramid text={project.name} /></h1>
                            <ProjectMapIntro text={project.summary} />
                            {project.id === 'mangala-botu' && (
                                <Suspense fallback={null}>
                                    <MangalaGame />
                                </Suspense>
                            )}
                            <ProjectMapView map={map} title={project.name} />
                            <ProjectMapParts map={map} />
                        </div>
                    </>
                ) : (
                    <ProjectShowcase
                        title={project.name}
                        text={arch?.text ?? project.summary}
                        arch={arch}
                        top={<Eyebrow {...project.eyebrow} />}
                        onAsk={ask}
                    />
                )}

            </main>
            <SiteFooter />
        </>
    );
};

export default ProjectDetail;
