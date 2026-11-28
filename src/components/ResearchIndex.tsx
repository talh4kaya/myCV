import type { CSSProperties, ReactNode } from 'react';
import MakapakaFace from './MakapakaFace';
import { Link } from 'react-router-dom';

/* Projeler ve Yarışmalar sayfalarının ortak üst kısmı: köşeli tırnaklı büyük
   başlık, altında süzgeç kartları (maskot ikon, ad, sayı, kısa açıklama).
   Kartlar birden çok seçilebilir; seçim sayfayı kaydırmaz, yalnızca alttaki
   listeyi süzer. Hangi kartların olacağını sayfa verir: Projeler'de alanlar
   (Machine Learning, LLM...), Yarışmalar'da yarışma türleri. */

/* Köşeli tırnak: yazı fontundan ayrı, keskin köşeli iki blok. Font değil
   çizim; ek dosya yüklemez. Açılış tırnağı kapanışın 180° döndürülmüşü. */
const QuoteMark = ({ open }: { open?: boolean }) => (
    <svg
        className={`rs-quote${open ? ' is-open' : ''}`}
        viewBox="0 0 22 16"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
    >
        <path d="M0 0h8v8.5L4.6 15H1.2l3-6.5H0zM12 0h8v8.5L16.6 15h-3.4l3-6.5H12z" />
    </svg>
);

/* "makapakaya sor": yuvarlak buton; yazı ve
   sağ uçta makapakanın gri çerçeveli yüzü (buton siyah olduğu için halka
   gri; siyah halka zemine karışıyordu). */
export const AskButton = ({ onClick }: { onClick: () => void }) => (
    <button type="button" className="rs-ask rs-ask-mk" onClick={onClick}>
        makapakaya sor
        <MakapakaFace className="rs-ask-avatar" ring="#8e8e93" />
    </button>
);

/* her işin başlığının üstündeki satır: logo, derece ya da durum (kalın) ve
   kurum ya da yarışmanın alt adı (soluk). Projeler ve Yarışmalarım ortak. */
export type EyebrowProps = {
    logo?: string;
    logoText?: string;            // logo dosyası kötüyse resim yerine yazı
    badge?: string;
    tier?: 'gold' | 'silver';
    sub?: string;
};

export const Eyebrow = ({ logo, logoText, badge, tier, sub }: EyebrowProps) => (
    <p className="cp-eyebrow">
        {logoText
            ? <span className="cp-logo-text" aria-hidden="true">{logoText}</span>
            : logo && <img src={logo} alt="" className="cp-logo" />}
        {badge && <span className={tier ? `cp-rank tier tier-${tier}` : 'cp-rank'}>{badge}</span>}
        {sub && <span className="cp-sub">{sub}</span>}
    </p>
);

/* her işin sağ altındaki iki buton: "Daha fazla bilgi al" (işin kendi
   sayfasına gider; sayfası olmayan işte görünmez) ve "makapakaya sor". */
export const RowActions = ({ onAsk, moreTo }: { onAsk: () => void; moreTo?: string }) => (
    <div className="rs-actions">
        {moreTo && (
            <Link to={moreTo} className="rs-ask rs-more">
                Daha fazla bilgi al
                <svg className="rs-more-arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 8h9.5M8.5 4l4 4-4 4" />
                </svg>
            </Link>
        )}
        <AskButton onClick={onAsk} />
    </div>
);

export type RailGroup = {
    id: string;
    name: string;
    desc: string;
    count: number;
    icon: ReactNode;
};

type RailProps = {
    headline: string;
    quoted?: boolean;
    label: string;                // ekran okuyucu için kartların adı
    groups: RailGroup[];
    unit: string;                 // "proje", "yarışma"
    active: string[];             // birden çok kart aynı anda seçilebilir
    onToggle: (id: string) => void;
};

export const AreaRail = ({ headline, quoted, label, groups, unit, active, onToggle }: RailProps) => (
    <section className="rs-rail" aria-label={label}>
        <h1 className="rs-headline">
            {quoted && <QuoteMark open />}
            {headline}
            {quoted && <QuoteMark />}
        </h1>
        <div className="rs-track" style={{ '--cols': groups.length } as CSSProperties}>
            {groups.map((g) => {
                const on = active.includes(g.id);
                return (
                    <button
                        key={g.id}
                        type="button"
                        className={`rs-area${on ? ' is-on' : ''}`}
                        aria-pressed={on}
                        onClick={() => onToggle(g.id)}
                    >
                        <span className="rs-area-head">
                            <span className="rs-area-icon">{g.icon}</span>
                            <span>
                                <span className="rs-area-name">{g.name}</span>
                                <span className="rs-caption">{g.count} {unit}</span>
                            </span>
                        </span>
                        <span className="rs-area-desc">{g.desc}</span>
                    </button>
                );
            })}
        </div>
    </section>
);
