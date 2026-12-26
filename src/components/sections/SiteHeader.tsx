import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useChatbot } from '../useChatbot';
import ThemeToggle from '../ThemeToggle';
import './header.css';

/* Üst menü, bütün sayfalarda aynı ve İngilizce: bağlantılar solda, logo tam ortada,
   sağda tema düğmesi ve Contact. 899 ve altında logo solda, sağda tema düğmesi
   ve iki çizgili menü düğmesi; bağlantılar tam ekran menüde. Stili header.css'te. */

const CV = '/TalhaKayaCV.pdf';

const SiteHeader = () => {
    const { openChat } = useChatbot();
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);

    // menü açıkken arkadaki sayfa kaymasın; Esc ve ekranın genişlemesi menüyü kapatır
    useEffect(() => {
        if (!menuOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const close = () => setMenuOpen(false);
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
        const wide = window.matchMedia('(min-width: 900px)');
        window.addEventListener('keydown', onKey);
        wide.addEventListener('change', close);
        return () => {
            document.body.style.overflow = prev;
            window.removeEventListener('keydown', onKey);
            wide.removeEventListener('change', close);
        };
    }, [menuOpen]);

    // iletişim bölümü bu sayfadaysa oraya kayar, yoksa ana sayfadakine gider
    const toContact = (e: React.MouseEvent) => {
        e.preventDefault();
        setMenuOpen(false);
        const here = document.getElementById('contact');
        if (here) here.scrollIntoView({ behavior: 'smooth' });
        else navigate('/#contact');
    };
    // zaten ana sayfadayken logoya basmak başa döndürür
    const toTop = () => { if (pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' }); };
    const here = (to: string) => (pathname.startsWith(to) ? 'page' as const : undefined);

    return (
        <header className="site-header nv-ref" lang="en">
            <div className="header-inner nv-ref-in">
                <nav className="nv-ref-links" aria-label="Main">
                    <Link to="/projeler" aria-current={here('/projeler')}>Projects</Link>
                    <Link to="/yarismalarim" aria-current={here('/yarismalarim')}>Competitions</Link>
                    <a href={CV} target="_blank" rel="noopener noreferrer">Resume</a>
                    <button type="button" onClick={openChat}>Chatbot</button>
                </nav>
                <Link to="/" className="nv-ref-logo" aria-label="Home" onClick={toTop}><img src="/me.png" alt="Talha Kaya" className="logo-img" /></Link>
                <div className="nv-ref-right">
                    <ThemeToggle />
                    <a href="#contact" onClick={toContact} className="nv-ref-cta">Contact</a>
                    <button type="button" className="nv-ref-burger" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}>
                        <span aria-hidden="true" />
                        <span aria-hidden="true" />
                    </button>
                </div>
            </div>
            {menuOpen && createPortal(
                <MobileMenu
                    path={pathname}
                    onClose={() => setMenuOpen(false)}
                    onChat={() => { setMenuOpen(false); openChat(); }}
                    onContact={toContact}
                />,
                document.body,
            )}
        </header>
    );
};

/* Telefon menüsü: ekranı kaplayan sayfa. Üst satırı menünün kendisiyle aynı yerde
   (logo ve düğme oynamaz), altında büyük bağlantılar, en altta Contact. */
const PAGES = [
    { to: '/', label: 'Home' },
    { to: '/projeler', label: 'Projects' },
    { to: '/yarismalarim', label: 'Competitions' },
];

const MobileMenu = ({ path, onClose, onChat, onContact }: {
    path: string;
    onClose: () => void;
    onChat: () => void;
    onContact: (e: React.MouseEvent) => void;
}) => {
    const root = useRef<HTMLDivElement>(null);
    const closeBtn = useRef<HTMLButtonElement>(null);
    useEffect(() => { closeBtn.current?.focus(); }, []);

    // Tab menünün içinde döner, arkadaki sayfaya geçmez
    const trap = (e: React.KeyboardEvent) => {
        if (e.key !== 'Tab') return;
        const all = [...(root.current?.querySelectorAll<HTMLElement>('a, button') ?? [])];
        const [a, z] = [all[0], all[all.length - 1]];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    const on = (to: string) => (to === '/' ? path === '/' : path.startsWith(to));

    return (
        <div ref={root} className="mm" role="dialog" aria-modal="true" aria-label="Menu" lang="en" onKeyDown={trap}>
            <div className="mm-bar">
                <Link to="/" className="mm-logo" aria-label="Home" onClick={onClose}><img src="/me.png" alt="" className="logo-img" /></Link>
                <button ref={closeBtn} type="button" className="mm-close" onClick={onClose} aria-label="Close menu">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 4l16 16M20 4L4 20" /></svg>
                </button>
            </div>
            <nav className="mm-links" aria-label="Menu">
                {PAGES.map((l) => <Link key={l.to} to={l.to} onClick={onClose} aria-current={on(l.to) ? 'page' : undefined}>{l.label}</Link>)}
                <a href={CV} target="_blank" rel="noopener noreferrer" onClick={onClose}>Resume</a>
                <button type="button" onClick={onChat}>Chatbot</button>
            </nav>
            <a href="#contact" onClick={onContact} className="mm-cta">Contact</a>
        </div>
    );
};

export default SiteHeader;
