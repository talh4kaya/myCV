import RiseTitle from './RiseTitle';
import { usePageFrame } from './usePageFrame';
import './sections/header.css';
import '../pages/pages.css';

/* Site çökünce görünen sayfa (ErrorBoundary). Düzeni 404 ile aynı, ama menü, alt bilgi
   ve kartlar yok: çöken onlardan biri olabilir. Bağlantılar da düz <a>, yönlendirici yok. */
const ErrorPage = ({ onReload }: { onReload: () => void }) => {
    usePageFrame();
    return (
        <>
            <header className="site-header nv-ref">
                <div className="header-inner nv-ref-in">
                    <span className="nv-ref-links" />{/* bağlantıların boş yeri: logo öteki sayfalardaki gibi ortada durur */}
                    <a href="/" className="nv-ref-logo" aria-label="Home"><img src="/me.png" alt="Talha Kaya" className="logo-img" /></a>
                </div>
            </header>
            <main className="ab ab-project" role="alert">
                <section className="ab-list-head ab-grid">
                    <RiseTitle lines={['Something went wrong.', 'It is not you, it is the page.']} />
                    <div className="ab-half ab-lead-in">
                        <p className="ab-md">The page ran into an unexpected error while loading. Refreshing it will most likely fix it. If it keeps happening, <a className="ab-link" href="mailto:talh4kaya@gmail.com">write to me</a>.</p>
                        <button type="button" className="ab-btn" onClick={onReload}>Refresh the page</button>
                    </div>
                </section>
            </main>
        </>
    );
};

export default ErrorPage;
