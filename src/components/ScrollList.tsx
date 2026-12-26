import { useEffect, useRef, useState, type ReactNode } from 'react';

/* Solda ekranın ortasında sabit duran büyük adlar, sağda kayan kartlar: ekranın
   ortasından geçen kart grubunun adı koyulaşır ve ikonu
   görünür. Ana sayfadaki alanlar. Stili pages.css'te (.ab-exp). */
export type ScrollItem = { name: string; mark: ReactNode; cards: ReactNode };

const ScrollList = ({ id, label, items }: { id?: string; label: string; items: ScrollItem[] }) => {
    const [active, setActive] = useState(0);
    const groups = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        // sırası gelen: üst kenarı ekranın ortasını geçmiş son grup (hızlı atlamada da doğru kalır)
        const io = new IntersectionObserver(() => {
            const mid = window.innerHeight / 2;
            setActive(Math.max(0, groups.current.filter((g) => g && g.getBoundingClientRect().top <= mid).length - 1));
        }, { rootMargin: '100000px 0px -50% 0px' });
        groups.current.forEach((g) => g && io.observe(g));
        return () => io.disconnect();
    }, []);

    return (
        <section className="ab-exp ab-grid" id={id} aria-label={label}>
            <div className="ab-exp-aside">
                {items.map((it, i) => (
                    <div key={it.name} className={`ab-exp-item${i === active ? ' is-on' : ''}`} aria-current={i === active ? 'step' : undefined}>
                        <span className="ab-exp-icon" aria-hidden="true">{it.mark}</span>
                        <span className="ab-xl ab-exp-name">{it.name}</span>
                    </div>
                ))}
            </div>
            <div className="ab-exp-tiles">
                {items.map((it, i) => (
                    <div key={it.name} className="ab-exp-group" role="group" aria-label={it.name} ref={(el) => { groups.current[i] = el; }}>
                        {it.cards}
                    </div>
                ))}
            </div>
        </section>
    );
};

export default ScrollList;
