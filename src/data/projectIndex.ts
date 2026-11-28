import { projectStories, type ProjectStory } from './projectStories';
import { COMPETITIONS, type Competition } from './competitions';
import type { AreaId } from './areas';

/* Bütün projeler tek listede: hikâyesi olan projeler (projectStories) ve
   yarışmalarda yaptığımız işler (competitions). Projeler sayfası listeyi,
   /projeler/:id sayfası tek bir projeyi buradan alır. */

export type ProjectEyebrow = {
    logo?: string;
    logoText?: string;
    badge?: string;
    tier?: 'gold' | 'silver';
    sub?: string;
};

export type ProjectEntry = {
    id: string;                 // sayfa adresi: /projeler/<id>
    name: string;
    summary: string;
    area: AreaId;
    eyebrow: ProjectEyebrow;    // başlığın üstündeki satır: logo, durum, kurum
    story?: ProjectStory;       // uzun hikâyesi varsa sayfanın altında okunur
};

const fromStories: ProjectEntry[] = projectStories.map((p) => ({
    id: p.id,
    name: p.name,
    summary: p.summary,
    area: p.area,
    // durumu yazılmamış projede (Mangala Bot) yılı gösterilir
    eyebrow: { logo: p.logo, badge: p.status ?? String(p.year), sub: p.org },
    story: p.content?.length ? p : undefined,
}));

// yarışmalardaki işler; hikâyesi zaten olanlar (TEKNOFEST) iki kez yazılmaz
const fromCompetitions: ProjectEntry[] = COMPETITIONS.flatMap((c) => (c.project
    ? [{
        id: c.slug,
        name: c.project.name,
        summary: c.summary,
        area: c.project.area,
        eyebrow: { logo: c.logo, logoText: c.logoText, badge: c.rank, tier: c.tier, sub: c.sub },
    }]
    : []));

const ALL: ProjectEntry[] = [...fromStories, ...fromCompetitions];

// sıralama: en üstte öne çıkanlar bu sırayla (Kurumsal Data Lakehouse,
// Mangala Bot, Çok Dilli Belge OCR, Teknofest); ardından Data Science,
// Machine Learning, Computer Vision, en sonda kalanlar (kendi sıralarıyla).
// Projeler sayfasının listesi ve proje sayfasındaki önceki/sonraki bu sırada.
const PINNED = ['kurumsal-data-lakehouse', 'mangala-botu', 'cok-dilli-belge-ocr', 'teknofest-saglikta-yapay-zeka'];
const rank = (p: ProjectEntry) => {
    const pin = PINNED.indexOf(p.id);
    if (pin !== -1) return pin;
    const base = PINNED.length;
    return p.area === 'veri-bilimi' ? base
        : p.area === 'makine-ogrenmesi' ? base + 1
            : p.area === 'goru' ? base + 2
                : base + 3;
};

export const PROJECTS: ProjectEntry[] = ALL
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i)
    .map(({ p }) => p);

export const projectById = (id: string | undefined) => PROJECTS.find((p) => p.id === id);

// Yarışmalarım'daki bir yarışmanın proje sayfası (TEKNOFEST hikâyeye gider; Kaggle'ın yok)
const COMP_TO_STORY: Record<string, string> = { teknofest: 'teknofest-saglikta-yapay-zeka' };
export const projectIdForCompetition = (c: Competition): string | undefined =>
    c.project ? c.slug : COMP_TO_STORY[c.slug];
