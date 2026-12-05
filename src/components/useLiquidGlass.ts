import { useEffect, type RefObject } from 'react';

/* Liquid glass: CSS blur yerine gerçek kırılma. Kutunun boyutuna göre bir
   yer değiştirme haritası çizilir (yuvarlak köşeli şeklin işaretli mesafe
   alanından, kenara yaklaştıkça bükülen mercek profili). Bu harita bir SVG
   filtresine verilir, filtre de backdrop-filter ile kutunun arkasındaki
   içeriği büker. Kırmızı, yeşil ve mavi biraz farklı miktarda bükülür, kenarda
   ince bir renk saçılması olur. Kenardaki parlak çizgi imlecin konumuna bakar
   (CSS değişkenleri --lg-x, --lg-y).
   backdrop-filter içinde url() yalnızca Chromium'da çalışıyor; diğer
   tarayıcılarda kutu eski bulanık cam görünümünde kalır. */

type Options = {
    rim?: number; // kenardaki bükülme bandının genişliği, yüksekliğin oranı
    bend?: number; // kenarda en fazla kayma, yarım yüksekliğin oranı
    zoom?: number; // ortadaki hafif büyütme
    dispersion?: number; // renk saçılması
    frost?: number; // bükmeden önceki hafif bulanıklık (px); kutudaki yazı okunur kalsın
};

const supportsGlass = () => typeof navigator !== 'undefined' && /Chrome\/\d+/.test(navigator.userAgent);

// kutunun her noktası için arkadan hangi noktanın görüneceğini hesaplar;
// kayma R (yatay) ve G (dikey) kanallarına, 128 = kayma yok olacak şekilde
// yazılır. Harita yarı çözünürlükte (MAP_SCALE): kayma yumuşak değiştiği için
// fark görünmez, hesap dört kat azalır. SVG onu kutunun boyuna büyütür.
const MAP_SCALE = 0.5;
const buildMap = (w: number, h: number, o: Required<Options>) => {
    const r = h / 2; // hap biçimi: köşe yarıçapı yüksekliğin yarısı
    const rim = Math.max(1, h * o.rim);
    const maxBend = (h / 2) * o.bend;
    const hx = w / 2 - r;
    const hy = h / 2 - r;
    const sdf = (x: number, y: number) => {
        const qx = Math.abs(x - w / 2) - hx;
        const qy = Math.abs(y - h / 2) - hy;
        const ox = Math.max(qx, 0);
        const oy = Math.max(qy, 0);
        return Math.hypot(ox, oy) + Math.min(Math.max(qx, qy), 0) - r;
    };

    const mw = Math.max(1, Math.ceil(w * MAP_SCALE));
    const mh = Math.max(1, Math.ceil(h * MAP_SCALE));
    const dx = new Float32Array(mw * mh);
    const dy = new Float32Array(mw * mh);
    let max = 0.001;
    for (let y = 0; y < mh; y++) {
        for (let x = 0; x < mw; x++) {
            const px = (x + 0.5) / MAP_SCALE;
            const py = (y + 0.5) / MAP_SCALE;
            const d = sdf(px, py);
            let ox = (px - w / 2) * (1 / o.zoom - 1);
            let oy = (py - h / 2) * (1 / o.zoom - 1);
            if (d < 0) {
                const t = Math.min(-d / rim, 1);
                const m = 1 - Math.sqrt(1 - (1 - t) * (1 - t));
                if (m > 0) {
                    // kenarın yönü: mesafe alanının eğimi
                    let nx = sdf(px + 1, py) - sdf(px - 1, py);
                    let ny = sdf(px, py + 1) - sdf(px, py - 1);
                    const len = Math.hypot(nx, ny) || 1;
                    nx /= len;
                    ny /= len;
                    ox -= nx * m * maxBend;
                    oy -= ny * m * maxBend;
                }
            }
            const i = y * mw + x;
            dx[i] = ox;
            dy[i] = oy;
            max = Math.max(max, Math.abs(ox), Math.abs(oy));
        }
    }

    const canvas = document.createElement('canvas');
    canvas.width = mw;
    canvas.height = mh;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const img = ctx.createImageData(mw, mh);
    for (let i = 0; i < mw * mh; i++) {
        img.data[i * 4] = Math.round(128 + (dx[i] / max) * 127);
        img.data[i * 4 + 1] = Math.round(128 + (dy[i] / max) * 127);
        img.data[i * 4 + 2] = 128;
        img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    // feDisplacementMap: kayma = scale * (kanal - 0.5), en büyük kayma = max
    return { url: canvas.toDataURL(), scale: max * 2 };
};

const SVG_NS = 'http://www.w3.org/2000/svg';
let seq = 0;

export const useLiquidGlass = (ref: RefObject<HTMLElement | null>, options: Options = {}) => {
    const { rim = 0.45, bend = 0.5, zoom = 1, dispersion = 0.2, frost = 1 } = options;

    useEffect(() => {
        const el = ref.current;
        if (!el || !supportsGlass()) return;
        const opts = { rim, bend, zoom, dispersion, frost };
        const id = `lg-${++seq}`;

        const svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('width', '0');
        svg.setAttribute('height', '0');
        svg.style.position = 'absolute';
        svg.style.pointerEvents = 'none';
        document.body.appendChild(svg);

        let lastW = 0;
        let lastH = 0;
        const render = () => {
            const w = Math.round(el.offsetWidth);
            const h = Math.round(el.offsetHeight);
            if (!w || !h || (w === lastW && h === lastH)) return;
            lastW = w;
            lastH = h;
            const map = buildMap(w, h, opts);
            if (!map) return;
            const s = map.scale;
            // her renk kanalı ayrı bükülür, sonra üst üste toplanır
            const channel = (name: string, k: number, matrix: string) => `
                <feDisplacementMap in="soft" in2="map" scale="${(s * k).toFixed(2)}" xChannelSelector="R" yChannelSelector="G" result="d${name}" />
                <feColorMatrix in="d${name}" type="matrix" values="${matrix}" result="c${name}" />`;
            svg.innerHTML = `
                <filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="${opts.frost}" edgeMode="duplicate" result="soft" />
                    <feImage href="${map.url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map" />
                    ${channel('r', 1 - opts.dispersion, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0')}
                    ${channel('g', 1, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0')}
                    ${channel('b', 1 + opts.dispersion, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0')}
                    <feBlend in="cr" in2="cg" mode="screen" result="rg" />
                    <feBlend in="rg" in2="cb" mode="screen" />
                </filter>`;
            el.style.backdropFilter = `url(#${id})`;
            el.classList.add('is-glass');
        };

        // harita açılışı bekletmesin: tarayıcı boşa çıkınca hesaplanır
        let idle = 0;
        const schedule = () => {
            if (idle) return;
            const run = () => {
                idle = 0;
                render();
            };
            idle = typeof requestIdleCallback === 'function' ? requestIdleCallback(run, { timeout: 1500 }) : window.setTimeout(run, 200);
        };
        const ro = new ResizeObserver(schedule);
        ro.observe(el);

        // kenardaki parlaklık imlece bakar; imleç yokken sol üstten ışık
        let frame = 0;
        let px = 0;
        let py = 0;
        const place = () => {
            frame = 0;
            const b = el.getBoundingClientRect();
            el.style.setProperty('--lg-x', `${(px - b.left).toFixed(1)}px`);
            el.style.setProperty('--lg-y', `${(py - b.top).toFixed(1)}px`);
        };
        const move = (e: PointerEvent) => {
            px = e.clientX;
            py = e.clientY;
            if (!frame) frame = requestAnimationFrame(place);
        };
        // yalnızca kutu ekrandayken dinle: sayfanın geri kalanında fare
        // hareketi hiçbir iş yaptırmasın
        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) window.addEventListener('pointermove', move, { passive: true });
            else window.removeEventListener('pointermove', move);
        });
        io.observe(el);

        return () => {
            if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle);
            window.clearTimeout(idle);
            ro.disconnect();
            io.disconnect();
            window.removeEventListener('pointermove', move);
            cancelAnimationFrame(frame);
            svg.remove();
            el.style.backdropFilter = '';
            el.style.removeProperty('--lg-x');
            el.style.removeProperty('--lg-y');
            el.classList.remove('is-glass');
        };
    }, [ref, rim, bend, zoom, dispersion, frost]);
};
