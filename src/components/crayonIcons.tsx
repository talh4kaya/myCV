import { useId, type ReactNode } from 'react';
import type { AreaId } from '../data/areas';
import type { CompKind } from '../data/competitions';

/* Mum boya ikonları: kalın, elle çizilmiş gibi kontur ve yer yer koyu dolgu;
   bazı nesnelerin küçük bir gülen yüzü var (makapaka'nın dili). Doku SVG'nin
   kendi gürültü filtresinden: kenarlar hafif titrer, içi tanecikli görünür.
   Renk yazı renginden (currentColor). Çizim alanı 64x64. */

// mum boya dokusu: kenarı gürültüyle hafifçe kaydır, sonra ince taneli
// boşluklar aç
const CrayonFilter = ({ id }: { id: string }) => (
    <filter id={id} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="2" seed="4" result="warp" />
        <feDisplacementMap in="SourceGraphic" in2="warp" scale="3" xChannelSelector="R" yChannelSelector="G" result="rough" />
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="11" result="grain" />
        {/* içi çoğunlukla dolu; yalnızca gürültünün en açık yerlerinde küçük boşluklar */}
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -14 10.4" result="holes" />
        <feComposite in="rough" in2="holes" operator="in" />
    </filter>
);

const Crayon = ({ size, className, children }: { size: number; className?: string; children: ReactNode }) => {
    const id = `cr${useId().replace(/:/g, '')}`;
    return (
        <svg viewBox="0 0 64 64" width={size} height={size} className={className} aria-hidden="true" focusable="false">
            <defs><CrayonFilter id={id} /></defs>
            <g filter={`url(#${id})`} fill="none" stroke="currentColor" strokeWidth="4.4" strokeLinecap="round" strokeLinejoin="round">
                {children}
            </g>
        </svg>
    );
};

// içi dolu şekil (kontur yok)
const Fill = ({ d }: { d: string }) => <path d={d} fill="currentColor" stroke="none" />;

// küçük gülen yüz: iki göz ve gülüş
const Smile = ({ cx, cy, s = 1 }: { cx: number; cy: number; s?: number }) => (
    <>
        <ellipse cx={cx - 4.4 * s} cy={cy - 2.6 * s} rx={2.3 * s} ry={2.6 * s} fill="currentColor" stroke="none" />
        <ellipse cx={cx + 4.4 * s} cy={cy - 3 * s} rx={2.3 * s} ry={2.6 * s} fill="currentColor" stroke="none" />
        <path d={`M${cx - 5.4 * s} ${cy + 2.6 * s}c${2.4 * s} ${3.6 * s} ${8.2 * s} ${3.8 * s} ${10.8 * s} -${0.4 * s}`} strokeWidth={3.4 * s} />
    </>
);

const AREA: Record<AreaId, ReactNode> = {
    // Data Science: gülen büyüteç
    'veri-bilimi': (
        <>
            <path d="M25.5 7.5c10-.3 18 7.4 18 17.2 0 9.6-7.8 17.6-17.6 17.4C16 42 8 34.4 8.2 24.6 8.4 15.2 16 7.8 25.5 7.5Z" />
            <Smile cx={25.6} cy={24.6} s={0.95} />
            <path d="M39.5 39.5c4.2 4 9.4 9.2 15 15.2" strokeWidth="9" />
        </>
    ),
    // Machine Learning: biri dolu, birbirine bağlı üç düğüm
    'makine-ogrenmesi': (
        <>
            <path d="M27.5 19.5 17 40M37 19.5 47.5 40M23 47.5h18" strokeWidth="4" />
            <Fill d="M32 6.5c4.8-.1 8.6 3.6 8.5 8.4 0 4.6-3.8 8.4-8.6 8.4-4.6 0-8.4-3.8-8.3-8.6.1-4.6 3.8-8.2 8.4-8.2Z" />
            <path d="M15.5 38.5c4.4 0 7.8 3.4 7.8 7.8s-3.4 7.8-7.8 7.8-7.8-3.6-7.8-7.8c0-4.4 3.4-7.8 7.8-7.8Z" />
            <path d="M48.6 38.6c4.4 0 7.6 3.4 7.6 7.6 0 4.4-3.4 7.8-7.8 7.8-4.2 0-7.6-3.6-7.6-7.8.2-4.4 3.6-7.6 7.8-7.6Z" />
        </>
    ),
    // Computer Vision: badem göz, koyu göz bebeği, üstte üç kirpik
    goru: (
        <>
            <path d="M5.5 35c7.4-9.6 16.2-14.6 26.6-14.6 10.2 0 19.4 5 26.4 14.4-7.2 9.4-16.2 14.4-26.6 14.4S12.8 44.4 5.5 35Z" />
            <Fill d="M32.2 26.6c4.8 0 8.4 3.6 8.4 8.4s-3.6 8.4-8.4 8.4-8.4-3.6-8.4-8.4 3.6-8.4 8.4-8.4Z" />
            <path d="M20 17.5l-2.6-5.4M32 15V8.6M44 17.5l2.6-5.4" strokeWidth="3.6" />
        </>
    ),
    // Data Engineering: üstü koyu, gövdesi bantlı veri silindiri
    'veri-muhendisligi': (
        <>
            <Fill d="M10.5 14.5c0-4.4 9.6-7.6 21.5-7.6s21.5 3.2 21.5 7.6-9.6 7.4-21.5 7.4-21.5-3-21.5-7.4Z" />
            <path d="M10.5 15v34.4c0 4.4 9.6 7.6 21.5 7.6s21.5-3.2 21.5-7.6V15" />
            <path d="M10.5 26.6c0 4.4 9.6 7.4 21.5 7.4s21.5-3 21.5-7.4M10.5 38c0 4.4 9.6 7.4 21.5 7.4S53.5 42.4 53.5 38" strokeWidth="3.6" />
        </>
    ),
    // LLM: gülen konuşma balonu
    llm: (
        <>
            <path d="M32 8c13.8 0 24.4 8.4 24.4 19.6 0 11-10.6 19.6-24.4 19.6-2.6 0-5.2-.3-7.4-.9L12.4 55.5l2.8-12.4C10.4 39.4 7.6 34 7.6 27.6 7.6 16.4 18.2 8 32 8Z" />
            <Smile cx={32} cy={27} s={1.05} />
        </>
    ),
    // Reinforcement Learning: kendine dönen döngü oku
    pekistirmeli: (
        <>
            <path d="M48.5 22.5C45 15 38 10.6 30.6 10.8 19.6 11.2 11 20.4 11.4 31.6c.4 11 9.6 19.6 20.6 19.2 6.6-.2 12.2-3.4 15.6-8.6" />
            <Fill d="M41.5 21.6l13.2 3.6 1.6-13.6Z" />
            <Fill d="M32 26c3.2 0 5.8 2.6 5.8 5.8s-2.6 5.8-5.8 5.8-5.8-2.6-5.8-5.8 2.6-5.8 5.8-5.8Z" />
        </>
    ),
    // Product & Ideation: gülen ampul, koyu duy
    urun: (
        <>
            <path d="M32 6.5c10.4 0 18 7.6 18 17.4 0 6.6-3.6 11-7.2 14.6-2 2-3 4-3 6.6H24.4c0-2.6-1-4.6-3-6.6-3.8-3.6-7.4-8-7.4-14.6C14 14.2 21.6 6.5 32 6.5Z" />
            <Smile cx={32} cy={24} s={0.9} />
            <Fill d="M23.6 48.4h16.8c.6 0 1 .4 1 1v3.8c0 3.4-2.6 5.8-6 5.8h-6.8c-3.4 0-6-2.4-6-5.8v-3.8c0-.6.4-1 1-1Z" />
        </>
    ),
};

const COMP: Record<CompKind, ReactNode> = {
    // Datathon: kupa, koyu kaide
    veri: (
        <>
            <path d="M17.5 8.5h29v13.8c0 8.4-6.4 15.4-14.6 15.4S17.5 30.8 17.5 22.4Z" />
            <path d="M17.5 13.5h-6c0 7.4 3.4 11.4 8.4 12.6M46.5 13.5h6c0 7.4-3.4 11.4-8.4 12.6M32 38v8" strokeWidth="4" />
            <Fill d="M21.5 46.5h21c1.4 0 2.4 1 2.4 2.4v6.2c0 1.4-1 2.4-2.4 2.4h-21c-1.4 0-2.4-1-2.4-2.4v-6.2c0-1.4 1-2.4 2.4-2.4Z" />
        </>
    ),
    // Araştırma: deney şişesi, içi koyu sıvı ve kabarcıklar
    arastirma: (
        <>
            <path d="M25.5 7.5v16L11.4 47.6c-2.8 4.6.4 9.9 5.8 9.9h29.6c5.4 0 8.6-5.3 5.8-9.9L38.5 23.5v-16M22 7.5h20" />
            <Fill d="M16.6 43.2h30.8l3.2 5.6c1.6 2.8-.4 5.8-3.6 5.8H17c-3.2 0-5.2-3-3.6-5.8Z" />
            <path d="M28.6 33.6h.1M36.2 29.4h.1" strokeWidth="5" />
        </>
    ),
    // Ideathon & Hackathon: kronometre, koyu üst düğme
    hackathon: (
        <>
            <path d="M32 15.5c11.6 0 20.6 9.2 20.6 20.8S43.6 57 32 57s-20.6-9.2-20.6-20.7S20.4 15.5 32 15.5Z" />
            <Fill d="M26.4 5.5h11.2c1.2 0 2 .8 2 2v3.4c0 1.2-.8 2-2 2H26.4c-1.2 0-2-.8-2-2V7.5c0-1.2.8-2 2-2Z" />
            <path d="M32 36.4V25.6M32 36.4l7.6 5.2M49 17.5l3.4-3.4" strokeWidth="4" />
        </>
    ),
    // Girişimcilik: roket, koyu kanatlar ve alev
    girisim: (
        <>
            <path d="M32 5.5c8.4 6.4 12.6 15.6 12.6 26.6v12.4H19.4V32.1C19.4 21.1 23.6 11.9 32 5.5Z" />
            <path d="M32 21c2.6 0 4.6 2 4.6 4.6S34.6 30.2 32 30.2s-4.6-2-4.6-4.6S29.4 21 32 21Z" strokeWidth="3.6" />
            <Fill d="M19.4 33.5 10.5 43c-1 1-1.2 2.4-.6 3.6l1.4 2.6c.4.8 1.4 1 2.2.6l5.9-2.8ZM44.6 33.5l8.9 9.5c1 1 1.2 2.4.6 3.6l-1.4 2.6c-.4.8-1.4 1-2.2.6l-5.9-2.8Z" />
            <Fill d="M25.5 47.5h13c0 6-3 10.4-6.5 12.4-3.5-2-6.5-6.4-6.5-12.4Z" />
        </>
    ),
};

export const CrayonAreaIcon = ({ area, size, className }: { area: AreaId; size: number; className?: string }) => (
    <Crayon size={size} className={className}>{AREA[area]}</Crayon>
);

export const CrayonCompIcon = ({ kind, size, className }: { kind: CompKind; size: number; className?: string }) => (
    <Crayon size={size} className={className}>{COMP[kind]}</Crayon>
);
