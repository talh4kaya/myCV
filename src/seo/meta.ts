import { PROJECTS as PROJECT_LIST, type Project } from '../data/projects';
import { PROJECT_PAGES } from '../data/projectPages';
import { fieldOf } from '../data/fields';

// Sitedeki her sayfanın başlık/açıklama/canonical bilgisi tek yerde.
// Hem build sırasında (build/sitePlugin.ts her rota için ayrı HTML üretir,
// sitemap.xml'i yazar) hem de tarayıcıda (RouteMeta, sayfa değişince <head>'i
// günceller) kullanılır. Yeni bir sayfa/rota eklersen buraya da ekle.

export const SITE_URL = 'https://talhakaya.net';
export const SITE_NAME = 'Talha Kaya';
export const DEFAULT_IMAGE = '/me.png';

export type PageMeta = {
    path: string;
    title: string;
    description: string;
    image?: string;
    imageAlt?: string;
    type: 'website' | 'article' | 'profile';
    noindex?: boolean;
    jsonLd?: Record<string, unknown>[];
};

export const absoluteUrl = (path: string) => new URL(path, SITE_URL).toString();

// Arama sonuçlarında kesilmesin diye ~155 karakter, kelime ortasında bölmeden
export const truncate = (text: string, max = 155) => {
    const clean = text.replace(/\s+/g, ' ').trim();
    if (clean.length <= max) return clean;
    const cut = clean.slice(0, max - 1);
    return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
};

const PERSON_ID = `${SITE_URL}/#person`;

const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Talha Kaya',
    alternateName: 'talh4kaya',
    jobTitle: 'Data Scientist & Machine Learning Engineer',
    description:
        'Computer Engineering student at Sakarya University, TEKNOFEST finalist, 2nd in Türkiye at Data League. Works on computer vision, LLMs, RAG and tabular data.',
    url: SITE_URL,
    image: absoluteUrl(DEFAULT_IMAGE),
    sameAs: [
        'https://www.linkedin.com/in/talha-kaya-aa5255340',
        'https://github.com/talh4kaya',
        'https://www.kaggle.com/talh4kaya',
        'https://huggingface.co/talh4kaya',
    ],
    email: 'mailto:talh4kaya@gmail.com',
    knowsAbout: ['Machine Learning', 'Data Science', 'Computer Vision', 'Large Language Models', 'RAG', 'Python', 'PyTorch'],
    alumniOf: {
        '@type': 'CollegeOrUniversity',
        name: 'Sakarya Üniversitesi',
    },
};

const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: 'Talha Kaya',
    url: SITE_URL,
    inLanguage: 'en',
    author: { '@id': PERSON_ID },
};

const breadcrumb = (items: { name: string; path: string }[]) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        item: absoluteUrl(item.path),
    })),
});

const HOME: PageMeta = {
    path: '/',
    title: 'Talha Kaya',
    description:
        'Data scientist and machine learning engineer. Projects, experience at Arvasis, Dijital Varlıklar and İhlas Holding, and contact.',
    type: 'profile',
    imageAlt: 'Talha Kaya',
    jsonLd: [personJsonLd, websiteJsonLd],
};

const COMPETITIONS: PageMeta = {
    path: '/yarismalarim',
    title: 'Competitions: TEKNOFEST, Data League, GFAST | Talha Kaya',
    description:
        'Talha Kaya in AI and data competitions: 2nd in Türkiye at Data League, 2nd at HSD Ideathon, finalist at TEKNOFEST and GFAST.',
    type: 'website',
    jsonLd: [breadcrumb([{ name: 'Home', path: '/' }, { name: 'Competitions', path: '/yarismalarim' }])],
};

const PROJECTS: PageMeta = {
    path: '/projeler',
    title: 'Projects | Talha Kaya',
    description:
        'Projects by Talha Kaya: an enterprise data lakehouse, an AI agent platform, gene mutation prediction, multilingual OCR and more.',
    type: 'website',
    jsonLd: [breadcrumb([{ name: 'Home', path: '/' }, { name: 'Projects', path: '/projeler' }])],
};

const projectMeta = (p: Project): PageMeta => {
    const path = `/projeler/${p.id}`;
    const description = truncate(PROJECT_PAGES[p.id].intro);
    return {
        path,
        title: `${p.name} | Talha Kaya`,
        description,
        imageAlt: p.name,
        type: 'article',
        jsonLd: [
            {
                '@context': 'https://schema.org',
                '@type': 'Article',
                headline: p.name,
                description,
                url: absoluteUrl(path),
                mainEntityOfPage: absoluteUrl(path),
                inLanguage: 'en',
                image: absoluteUrl(DEFAULT_IMAGE),
                keywords: [fieldOf(p.area), ...PROJECT_PAGES[p.id].layers.flatMap((l) => l.parts.map((x) => x.name))].join(', '),
                author: { '@type': 'Person', '@id': PERSON_ID, name: 'Talha Kaya', url: SITE_URL },
            },
            breadcrumb([
                { name: 'Home', path: '/' },
                { name: 'Projects', path: '/projeler' },
                { name: p.name, path },
            ]),
        ],
    };
};

export const NOT_FOUND: PageMeta = {
    path: '/404',
    title: 'Page not found | Talha Kaya',
    description: 'This page does not exist.',
    type: 'website',
    noindex: true,
};

export const getAllPages = (): PageMeta[] => [
    HOME,
    COMPETITIONS,
    PROJECTS,
    ...PROJECT_LIST.map(projectMeta),
];

export const getPageMeta = (pathname: string): PageMeta => {
    const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    return getAllPages().find((p) => p.path === normalized) ?? NOT_FOUND;
};
