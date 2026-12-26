import { Link } from 'react-router-dom';
import SiteHeader from '../components/sections/SiteHeader';
import SiteFooter from '../components/sections/SiteFooter';
import RiseTitle from '../components/RiseTitle';
import MoreProjects from '../components/MoreProjects';
import { PROJECT_TILES } from '../data/projectTiles';
import { usePageFrame } from '../components/usePageFrame';
import './pages.css';

/* Olmayan adres: proje sayfasının düzeni (solda başlık, sağda yazı), altında akan
   projeler. Netlify bu adreslerde gerçek 404 kodu döner (build/sitePlugin.ts). */
const TILES = PROJECT_TILES.map((p) => p.tile);

const NotFound = () => {
    usePageFrame();
    return (
        <>
            <SiteHeader />
            <main className="ab ab-project">
                <section className="ab-list-head ab-grid">
                    <RiseTitle lines={['Page not found.', 'Error 404.']} />
                    <div className="ab-half ab-lead-in">
                        <p className="ab-md">This page does not exist, or its address has changed. You can go back to the home page or pick a project below.</p>
                        <Link to="/" className="ab-btn">Go to the home page</Link>
                    </div>
                </section>
                <MoreProjects title="Projects" tiles={TILES} />
            </main>
            <SiteFooter />
        </>
    );
};

export default NotFound;
