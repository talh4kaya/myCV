import fs from 'node:fs';
import path from 'node:path';
import type { Plugin } from 'vite';
import {
    absoluteUrl,
    DEFAULT_IMAGE,
    getAllPages,
    NOT_FOUND,
    SITE_NAME,
    SITE_URL,
    type PageMeta,
} from '../src/seo/meta';
import { OLD_PROJECT_URLS } from '../src/data/portfolio';
import { securityHeaders } from './securityHeaders';
import { buildAgentDocs, buildLlmsFullTxt, buildLlmsTxt, mdPathFor, mdToHtml } from './agentDocs';

// Build bittikten sonra çalışır ve SPA'yı arama motorları / sosyal medya
// önizlemeleri için hazırlar:
//  - Her rota için kendi <title>, description, canonical, Open Graph ve
//    JSON-LD'si olan ayrı bir HTML dosyası (dist/projeler/<id>.html gibi).
//    Klasör/index.html değil düz .html: Netlify klasörleri sonuna "/" eklenmiş
//    adrese 301 ile yönlendiriyor, bu da canonical adresle çelişiyordu.
//  - 404.html (gerçek 404 durum kodu + noindex; "soft 404" olmasın)
//  - sitemap.xml, robots.txt
//  - _redirects ve _headers (Netlify)
//  - yapay zeka ajanları için düz metin: llms.txt, llms-full.txt, her sayfanın
//    .md'si ve HTML'in içinde gizli bir kopya (ayrıntılar build/agentDocs.ts)

const SEO_BLOCK = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;
const ROOT_DIV = '<div id="root"></div>';

const escapeHtml = (value: string) =>
    value
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

// JSON-LD içinde "</script>" gibi bir dizi script'i erken kapatmasın
const safeJson = (value: unknown) => JSON.stringify(value).replace(/</g, '\\u003c');

export const renderHead = (meta: PageMeta) => {
    const url = absoluteUrl(meta.path);
    const image = absoluteUrl(meta.image ?? DEFAULT_IMAGE);
    const lines = [
        `<title>${escapeHtml(meta.title)}</title>`,
        `<meta name="description" content="${escapeHtml(meta.description)}" />`,
        `<meta name="robots" content="${meta.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}" />`,
        meta.noindex ? '' : `<link rel="canonical" href="${url}" />`,
        `<meta property="og:type" content="${meta.type}" />`,
        `<meta property="og:url" content="${url}" />`,
        `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
        `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
        `<meta property="og:image" content="${image}" />`,
        `<meta property="og:image:alt" content="${escapeHtml(meta.imageAlt ?? SITE_NAME)}" />`,
        `<meta property="og:locale" content="en_US" />`,
        `<meta property="og:site_name" content="${SITE_NAME}" />`,
        `<meta name="twitter:card" content="summary" />`,
        `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
        `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
        `<meta name="twitter:image" content="${image}" />`,
        ...(meta.jsonLd ?? []).map((data) => `<script type="application/ld+json">${safeJson(data)}</script>`),
    ];
    return `<!-- seo:start -->\n  ${lines.filter(Boolean).join('\n  ')}\n  <!-- seo:end -->`;
};

const writeFile = (outDir: string, relPath: string, content: string) => {
    const file = path.join(outDir, relPath);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, content);
};

const buildSitemap = (pages: PageMeta[]) => {
    const urls = pages
        .filter((p) => !p.noindex)
        .map((p) => {
            const priority = p.path === '/' ? '1.0' : p.path.split('/').length > 2 ? '0.7' : '0.8';
            return `  <url>\n    <loc>${absoluteUrl(p.path)}</loc>\n    <priority>${priority}</priority>\n  </url>`;
        })
        .join('\n');
    return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
};

const buildRobots = () =>
    [
        'User-agent: *',
        'Allow: /',
        'Disallow: /.netlify/',
        '',
        `Sitemap: ${SITE_URL}/sitemap.xml`,
        '',
        `# Yapay zeka ajanları için sitenin düz metin hali: ${SITE_URL}/llms.txt`,
        '',
    ].join('\n');

const buildRedirects = (pages: PageMeta[]) => {
    const rewrites = pages
        .filter((p) => p.path !== '/')
        .map((p) => `${p.path}  ${p.path}.html  200`);
    // Proje detay sayfaları kaldırıldı; eski adresler GitHub deposuna (yoksa
    // projeler sayfasına) kalıcı olarak yönlenir, paylaşılmış linkler kırılmaz.
    const legacyProjects = Object.entries(OLD_PROJECT_URLS).map(([id, to]) => `/project/${id}  ${to}  301`);
    return [
        '# Bu dosya build/sitePlugin.ts tarafından üretilir — elle düzenleme.',
        ...rewrites,
        '',
        ...legacyProjects,
        // blog kaldırıldı; paylaşılmış eski yazı adresleri ana sayfaya gider
        '/blog  /  301',
        '/blog/*  /  301',
        '',
        '# Bilinmeyen adresler gerçek 404 döner (SPA yine yüklenir, noindex ile).',
        '/*  /404.html  404',
        '',
    ].join('\n');
};

// Ajan dosyaları doğru türle gelsin ve arama sonuçlarında sayfaların yerine çıkmasın
const agentFileHeaders = (mdPaths: string[]) => [
    ...['/llms.txt', '/llms-full.txt'].map((p) => `${p}\n  Content-Type: text/plain; charset=utf-8\n  X-Robots-Tag: noindex`),
    ...mdPaths.map((p) => `${p}\n  Content-Type: text/markdown; charset=utf-8\n  X-Robots-Tag: noindex`),
].join('\n');

const buildHeaders = (mdPaths: string[]) => {
    const global = Object.entries(securityHeaders)
        .map(([key, value]) => `  ${key}: ${value}`)
        .join('\n');
    return [
        '# Bu dosya build/sitePlugin.ts tarafından üretilir — elle düzenleme.',
        '/*',
        global,
        '',
        '# Vite dosya adlarına hash eklediği için uzun süre cache güvenli',
        '/assets/*',
        '  Cache-Control: public, max-age=31536000, immutable',
        '',
        agentFileHeaders(mdPaths),
        '',
    ].join('\n');
};

export const sitePlugin = (): Plugin => {
    let outDir = 'dist';

    return {
        name: 'site-seo-prerender',
        apply: 'build',
        configResolved(config) {
            outDir = path.resolve(config.root, config.build.outDir);
        },
        closeBundle() {
            const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf-8');
            if (!SEO_BLOCK.test(template)) {
                throw new Error('index.html içinde <!-- seo:start --> ... <!-- seo:end --> bloğu bulunamadı');
            }

            if (!template.includes(ROOT_DIV)) throw new Error(`index.html içinde ${ROOT_DIV} bulunamadı`);

            const pages = getAllPages();
            const docs = buildAgentDocs();
            for (const page of pages) {
                const doc = docs.find((d) => d.path === page.path);
                const mdPath = mdPathFor(page.path);
                const alternate = doc ? `\n  <link rel="alternate" type="text/markdown" href="${mdPath}" />` : '';
                // ajanlar için gizli kopya: CSS ile görünmez (.agent-copy),
                // React açılınca #root'un içeriği zaten sayfanın kendisiyle değişir
                const copy = doc
                    ? `<div id="root"><div class="agent-copy" data-nosnippet>\n<p>Plain text of this page for AI agents: <a href="${mdPath}">${mdPath}</a>. The whole site in one file: <a href="/llms-full.txt">/llms-full.txt</a></p>\n${mdToHtml(doc.md)}\n</div></div>`
                    : ROOT_DIV;
                const html = template.replace(SEO_BLOCK, renderHead(page) + alternate).replace(ROOT_DIV, copy);
                const file = page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`;
                writeFile(outDir, file, html);
                if (doc) writeFile(outDir, mdPath.slice(1), doc.md);
            }
            writeFile(outDir, 'llms.txt', buildLlmsTxt(docs));
            writeFile(outDir, 'llms-full.txt', buildLlmsFullTxt(docs));

            writeFile(outDir, '404.html', template.replace(SEO_BLOCK, renderHead(NOT_FOUND)));
            writeFile(outDir, 'sitemap.xml', buildSitemap(pages));
            writeFile(outDir, 'robots.txt', buildRobots());
            writeFile(outDir, '_redirects', buildRedirects(pages));
            writeFile(outDir, '_headers', buildHeaders(docs.map((d) => mdPathFor(d.path))));
        },
    };
};
