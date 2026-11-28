import { useEffect, useState, type FocusEvent, type KeyboardEvent, type MouseEvent } from 'react';

/* Blog yazısının solunda, ekrana sabit bölüm menüsü. Kapalıyken her başlık
   kısa bir çizgi (bölüm başlığı uzun, alt başlık kısa; okunan bölüm parlak).
   Üzerine gelince ya da klavyeyle odaklanınca çizgilerin yerinde başlıklar
   açılır: çerçevesiz, kaydırmasız, sayfanın bir parçası gibi; üzerine
   gelinen başlık öne çıkar, sayfanın geri kalanı bulanıklaşır. Telefonda yok. */

export type TocItem = { id: string; text: string; level: 2 | 3 };

const HEADER_OFFSET = 96;

const BlogToc = ({ items }: { items: TocItem[] }) => {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(items[0]?.id ?? '');

    // okunan bölüm: üst kenarı ekranın üst kısmını geçmiş son başlık
    useEffect(() => {
        const onScroll = () => {
            let current = items[0]?.id ?? '';
            for (const it of items) {
                const el = document.getElementById(it.id);
                if (el && el.getBoundingClientRect().top <= HEADER_OFFSET + 48) current = it.id;
                else break;
            }
            setActive(current);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [items]);

    if (items.length < 2) return null;

    const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const el = document.getElementById(id);
        if (!el) return;
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET, behavior: reduce ? 'auto' : 'smooth' });
        history.replaceState(null, '', `#${id}`);
        setOpen(false);
        (e.currentTarget as HTMLElement).blur();
    };

    // odak menünün dışına çıkınca kapanır
    const onBlur = (e: FocusEvent<HTMLElement>) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false);
    };

    const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
        if (e.key === 'Escape') {
            setOpen(false);
            (document.activeElement as HTMLElement | null)?.blur();
        }
    };

    return (
        <>
            <div className={`btoc-scrim${open ? ' is-open' : ''}`} aria-hidden="true" />
            <nav
                className={`btoc${open ? ' is-open' : ''}`}
                aria-label="Yazının bölümleri"
                onMouseEnter={() => setOpen(true)}
                onMouseLeave={() => setOpen(false)}
                onFocus={() => setOpen(true)}
                onBlur={onBlur}
                onKeyDown={onKeyDown}
            >
                <ol className="btoc-rail" aria-hidden="true">
                    {items.map((it) => (
                        <li key={it.id} className={`is-h${it.level}${it.id === active ? ' is-active' : ''}`} />
                    ))}
                </ol>
                <div className="btoc-panel">
                    <ol className="btoc-list">
                        {items.map((it) => (
                            <li key={it.id} className={`is-h${it.level}`}>
                                <a
                                    href={`#${it.id}`}
                                    className={it.id === active ? 'is-active' : undefined}
                                    aria-current={it.id === active ? 'location' : undefined}
                                    onClick={(e) => go(e, it.id)}
                                >
                                    {it.text}
                                </a>
                            </li>
                        ))}
                    </ol>
                </div>
            </nav>
        </>
    );
};

export default BlogToc;
