import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useChatbot } from '../useChatbot';
import ThemeToggle from '../ThemeToggle';

/* Üst menü (Notion'un menüsü gibi): logo tam ortada; solda Projeler, Yarışmalar,
   Blog, Chatbot; sağda Hakkımda, Özgeçmiş, tema düğmesi ve yuvarlak
   "İletişime Geç" butonu. Dar ekranda logo sola geçer, sağda buton ve
   hamburger kalır; linkler hamburgerle açılan panelde. */
const SiteHeader = () => {
    const { openFullscreen } = useChatbot();
    const location = useLocation();
    const navigate = useNavigate();
    const isHome = location.pathname === '/';
    const [menuOpen, setMenuOpen] = useState(false);
    // sayfa biraz kayınca "İletişime Geç" siyaha döner
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // menü açıkken arkadaki sayfa kaymasın
    useEffect(() => {
        if (!menuOpen) return;
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = prev;
        };
    }, [menuOpen]);

    useEffect(() => {
        if (!menuOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setMenuOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [menuOpen]);

    const goToSection = (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        setMenuOpen(false);
        if (isHome) {
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        } else {
            navigate(`/#${id}`);
        }
    };

    const leftLinks = (
        <>
            <Link to="/projeler" onClick={() => setMenuOpen(false)}>Projeler</Link>
            <Link to="/yarismalarim" onClick={() => setMenuOpen(false)}>Yarışmalar</Link>
            <Link to="/blog" onClick={() => setMenuOpen(false)}>Blog</Link>
            <button
                type="button"
                onClick={() => {
                    setMenuOpen(false);
                    openFullscreen();
                }}
            >
                Chatbot
            </button>
        </>
    );

    const rightLinks = (
        <>
            <a href="#contact" onClick={(e) => goToSection(e, 'contact')}>Hakkımda</a>
            <a href="/TalhaKayaCV.pdf" target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)}>
                Özgeçmiş
            </a>
        </>
    );

    return (
        <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
            <div className="header-inner nv">
                <nav className="nv-links nv-left" aria-label="Ana menü">{leftLinks}</nav>

                <Link to="/" className="logo nv-logo" aria-label="Ana sayfa">
                    <img src="/me.png" alt="Talha Kaya" className="logo-img" />
                </Link>

                <div className="nv-right">
                    <nav className="nv-links nv-right-links" aria-label="Diğer">{rightLinks}</nav>
                    <ThemeToggle />
                    <a href="#contact" onClick={(e) => goToSection(e, 'contact')} className="nv-cta">
                        İletişime Geç
                    </a>
                    <button
                        type="button"
                        className={`nv-burger${menuOpen ? ' open' : ''}`}
                        onClick={() => setMenuOpen((v) => !v)}
                        aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
                        aria-expanded={menuOpen}
                    >
                        <span aria-hidden="true" />
                        <span aria-hidden="true" />
                    </button>
                </div>

            </div>
            {menuOpen && createPortal(
                <MobileMenu
                    path={location.pathname}
                    onClose={() => setMenuOpen(false)}
                    onChat={() => { setMenuOpen(false); openFullscreen(); }}
                    onContact={(e) => goToSection(e, 'contact')}
                />,
                document.body,
            )}
        </header>
    );
};

/* Dar ekran menüsü: ekranı kaplayan bir sayfa, sitenin kendi renkleriyle
   (açık temada beyaz, koyu temada koyu). Üstte logo ve kapatma düğmesi,
   altında büyük bağlantılar (açık olan sayfa tam renk, diğerleri soluk),
   en altta tam genişlik "İletişime Geç" butonu. */
const MobileMenu = ({ path, onClose, onChat, onContact }: {
    path: string;
    onClose: () => void;
    onChat: () => void;
    onContact: (e: React.MouseEvent) => void;
}) => {
    const closeBtn = useRef<HTMLButtonElement>(null);
    useEffect(() => { closeBtn.current?.focus(); }, []);

    const here = (to: string) => (to === '/' ? path === '/' : path.startsWith(to));
    const links = [
        { to: '/', label: 'Ana sayfa' },
        { to: '/projeler', label: 'Projeler' },
        { to: '/yarismalarim', label: 'Yarışmalar' },
    ];
    const link = (l: { to: string; label: string }) => (
        <Link key={l.to} to={l.to} onClick={onClose} className={here(l.to) ? 'is-here' : ''} aria-current={here(l.to) ? 'page' : undefined}>
            {l.label}
        </Link>
    );

    return (
        <div className="mm" role="dialog" aria-modal="true" aria-label="Menü">
            <div className="mm-bar">
                <Link to="/" className="mm-logo" aria-label="Ana sayfa" onClick={onClose}>
                    <img src="/me.png" alt="" className="logo-img" />
                </Link>
                <button ref={closeBtn} type="button" className="mm-close" onClick={onClose} aria-label="Menüyü kapat">
                    <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M4.5 4.5l11 11M15.5 4.5l-11 11" /></svg>
                </button>
            </div>
            <nav className="mm-links" aria-label="Menü">
                {links.map(link)}
                <button type="button" onClick={onChat}>Chatbot</button>
                {link({ to: '/blog', label: 'Blog' })}
                <a href="#contact" onClick={onContact}>Hakkımda</a>
                <a href="/TalhaKayaCV.pdf" target="_blank" rel="noopener noreferrer" onClick={onClose}>Özgeçmiş</a>
            </nav>
            <div className="mm-actions">
                <a href="#contact" onClick={onContact} className="mm-cta">İletişime Geç</a>
            </div>
        </div>
    );
};

export default SiteHeader;
