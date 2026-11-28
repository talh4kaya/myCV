/* makapaka'nın yüzü: beyaz yuvarlak, gri çerçeve; içinde iki yuvarlak göz
   ve aralarında L biçimli ağız. Ana sayfadaki sohbet kartı ve "makapakaya
   sor" butonu bu tek çizimi kullanır. */

type Props = { className?: string; ring?: string };

const MakapakaFace = ({ className, ring = '#c9cbd0' }: Props) => (
    <svg viewBox="0 0 1080 1080" className={className} aria-hidden="true" focusable="false">
        <circle className="mk-bg" cx="540" cy="540" r="505" fill="#ffffff" stroke={ring} strokeWidth="70" />
        <g className="mk-fg" fill="#111113" transform="translate(540 540) scale(0.78) translate(-1000 -520)">
            <circle cx="686" cy="524" r="82" />
            <circle cx="1314" cy="524" r="82" />
            <path d="M852 330h84v296h190v84H852z" />
        </g>
    </svg>
);

export default MakapakaFace;
