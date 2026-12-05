import type { ReactNode } from 'react';
import MakapakaFace from './MakapakaFace';
import { Link } from 'react-router-dom';

/* Projeler ve Yarışmalar sayfalarının ortak parçaları: işin üst satırı
   (Eyebrow), iki buton (RowActions) ve süzgeç grubunun tipi. Düzen
   components/WorkGrid'de. */

/* "makapakaya sor": yuvarlak buton; yazı ve
   sağ uçta makapakanın gri çerçeveli yüzü (buton siyah olduğu için halka
   gri; siyah halka zemine karışıyordu). */
export const AskButton = ({ onClick }: { onClick: () => void }) => (
    <button type="button" className="rs-ask rs-ask-mk" onClick={onClick}>
        <span className="rs-ask-label">makapakaya sor</span>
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
                <span className="rs-ask-label">Daha fazla bilgi al</span>
                <span className="rs-more-dot" aria-hidden="true">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 11 11 5M6 5h5v5" />
                    </svg>
                </span>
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

