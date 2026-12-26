import { absoluteUrl, getAllPages, truncate, type PageMeta } from '../src/seo/meta';
import { PROJECTS, type Project } from '../src/data/projects';
import { PROJECT_PAGES } from '../src/data/projectPages';
import { COMP_KINDS, COMPETITIONS } from '../src/data/competitions';
import { FIELDS, fieldOf } from '../src/data/fields';
import { INTRO as INTRO_LINE, ROADMAP, TITLE } from '../src/data/home';
import { PROJECT_TILES } from '../src/data/projectTiles';
import { LINKS } from '../src/data/portfolio';

/* Yapay zeka ajanları için sitenin düz metin hali.
   Site tarayıcıda React ile çiziliyor; HTML'i JavaScript çalıştırmadan okuyan
   bir ajan (ChatGPT, Claude, Perplexity'nin sayfa okuyucuları gibi) yalnızca
   boş bir <div id="root"> görüyor. Burada her sayfanın içeriği, sayfanın
   kendisiyle aynı veri dosyalarından Markdown olarak üretiliyor:
     - /llms.txt         site haritası ve kısa özet (llmstxt.org biçimi)
     - /llms-full.txt    bütün sayfalar tek dosyada
     - /<sayfa>.md       her sayfanın kendi Markdown'ı
     - her HTML sayfasının <div id="root"> içinde aynı metin; CSS ile gizli,
       React açılınca yerine sayfanın kendisi çiziliyor (ziyaretçi görmez)
   Kişisel iletişim bilgisi (e-posta, telefon) bu dosyalara yazılmaz. */

const SOCIAL = [
    { label: 'GitHub', url: LINKS.github },
    { label: 'LinkedIn', url: LINKS.linkedin },
    { label: 'Kaggle', url: LINKS.kaggle },
    { label: 'Hugging Face', url: LINKS.huggingface },
];

export const mdPathFor = (pagePath: string) => (pagePath === '/' ? '/index.md' : `${pagePath}.md`);
const mdUrl = (pagePath: string) => absoluteUrl(mdPathFor(pagePath));

const bullets = (items: string[]) => items.map((i) => `- ${i}`).join('\n');

/* ── Sayfalar ───────────────────────────────────────────────────── */

type AgentDoc = { path: string; title: string; md: string };

const header = (title: string, pagePath: string, lead?: string) => [
    `# ${title}`,
    '',
    `Page: ${absoluteUrl(pagePath)}`,
    ...(lead ? ['', `> ${lead}`] : []),
].join('\n');

const homeDoc = (meta: PageMeta): AgentDoc => {
    const md = [
        header('Talha Kaya', '/', meta.description),
        TITLE.join('. '),
        INTRO_LINE,
        `Links: ${SOCIAL.map((s) => `[${s.label}](${s.url})`).join(', ')}. Resume: [CV (PDF)](${absoluteUrl('/TalhaKayaCV.pdf')}).`,
        '## Projects by field',
        FIELDS.map((f) => `### ${f.name}\n\n${bullets(PROJECT_TILES.filter((p) => f.areas.includes(p.area)).map(({ tile }) => `[${tile.name}](${mdUrl(`/projeler/${tile.id}`)}) (${[tile.org, tile.note].filter(Boolean).join(', ')}): ${tile.text}`))}`).join('\n\n'),
        `All projects: [Projects](${mdUrl('/projeler')}). Competitions: [Competitions](${mdUrl('/yarismalarim')}).`,
        '## Experience',
        ROADMAP.filter((r) => !r.next).reverse().map((r) => `### ${r.org}\n\n${r.role} (${r.when})\n\n${r.text}`).join('\n\n'),
        ROADMAP.filter((r) => r.next).map((r) => r.text).join('\n\n'),
        '## Contact',
        `Use the contact form on the home page or [LinkedIn](${LINKS.linkedin}).`,
    ];
    return { path: '/', title: 'Talha Kaya', md: md.join('\n\n') };
};

const projectLine = (p: Project) => `${fieldOf(p.area)}, ${p.org}, ${p.status}`;

const projectsDoc = (meta: PageMeta): AgentDoc => {
    const items = PROJECTS.map((p) => [
        `## ${p.name}`,
        projectLine(p),
        PROJECT_PAGES[p.id].intro,
        `Details: [${p.name}](${mdUrl(`/projeler/${p.id}`)})`,
    ].join('\n\n'));
    return { path: meta.path, title: 'Projects', md: [header('Projects', meta.path, meta.description), ...items].join('\n\n') };
};

const projectDoc = (p: Project): AgentDoc => {
    const path = `/projeler/${p.id}`;
    const page = PROJECT_PAGES[p.id];
    const md = [
        header(p.name, path),
        projectLine(p),
        page.intro,
        ...(page.rules ? [`## ${page.rules.title}`, page.rules.text] : []),
        '## How it works',
        ...[...page.layers, ...(page.base ? [page.base] : [])].flatMap((l) => [
            `### ${l.name}`,
            bullets(l.parts.map((x) => (x.note ? `${x.name}: ${x.note}` : x.name))),
        ]),
        `Connections: ${page.links.map((l) => l.replace(' > ', ' to ')).join(', ')}.`,
        '## Today',
        page.today,
    ];
    return { path, title: p.name, md: md.join('\n\n') };
};

const competitionsDoc = (meta: PageMeta): AgentDoc => {
    const sections = COMP_KINDS.map((k) => [
        `## ${k.name}`,
        ...COMPETITIONS.filter((c) => c.kind === k.id).map((c) => [
            `### ${c.name}`,
            `Result: ${c.result}`,
            c.text,
            c.project ? `Project: [${PROJECTS.find((p) => p.id === c.project)?.name}](${mdUrl(`/projeler/${c.project}`)})` : `Profile: ${c.url}`,
        ].join('\n\n')),
    ].join('\n\n'));
    return { path: meta.path, title: 'Competitions', md: [header('Competitions', meta.path, meta.description), ...sections].join('\n\n') };
};

/* Her sayfa için Markdown; sıra ve adresler getAllPages() ile aynı */
export const buildAgentDocs = (): AgentDoc[] => getAllPages().map((meta) => {
    if (meta.path === '/') return homeDoc(meta);
    if (meta.path === '/projeler') return projectsDoc(meta);
    if (meta.path === '/yarismalarim') return competitionsDoc(meta);
    const project = PROJECTS.find((p) => `/projeler/${p.id}` === meta.path);
    if (project) return projectDoc(project);
    return { path: meta.path, title: meta.title, md: header(meta.title, meta.path, meta.description) };
}).map((d) => ({ ...d, md: `${d.md.trim()}\n` }));

const INTRO = 'This file is for AI agents and language models. The site is drawn in the browser with JavaScript; the Markdown files below hold the plain text of every page and are built from the same data as the pages.';

export const buildLlmsTxt = (docs: AgentDoc[]) => {
    const home = getAllPages()[0];
    const link = (path: string, title: string, desc?: string) => `- [${title}](${mdUrl(path)})${desc ? `: ${truncate(desc, 160)}` : ''}`;
    const byPath = (prefix: string) => docs.filter((d) => d.path.startsWith(prefix));
    return [
        '# Talha Kaya',
        '',
        `> ${home.description}`,
        '',
        INTRO,
        '',
        `All pages in one file: ${absoluteUrl('/llms-full.txt')}`,
        '',
        '## Pages',
        '',
        link('/', 'Home', 'Projects by field, experience and contact.'),
        link('/projeler', 'Projects', 'All projects with short descriptions.'),
        link('/yarismalarim', 'Competitions', 'TEKNOFEST, Data League, GFAST and others.'),
        '',
        '## Projects',
        '',
        ...byPath('/projeler/').map((d) => link(d.path, d.title, PROJECTS.find((p) => `/projeler/${p.id}` === d.path)?.text)),
        '',
        '## More',
        '',
        `- [Resume (PDF)](${absoluteUrl('/TalhaKayaCV.pdf')})`,
        ...SOCIAL.map((s) => `- [${s.label}](${s.url})`),
        '',
    ].join('\n');
};

export const buildLlmsFullTxt = (docs: AgentDoc[]) => [
    '# Talha Kaya: the whole site',
    '',
    INTRO,
    '',
    ...docs.map((d) => `---\n\n${d.md}`),
].join('\n');

/* ── Markdown → sade HTML (sayfanın içindeki gizli kopya için) ─────── */

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const inline = (s: string) => esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>');

export const mdToHtml = (md: string) => {
    const out: string[] = [];
    const lines = md.split('\n');
    let i = 0;
    while (i < lines.length) {
        const line = lines[i];
        if (!line.trim() || line.trim() === '---') { i++; continue; }
        if (line.startsWith('```')) {
            const code: string[] = [];
            i++;
            while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
            i++;
            out.push(`<pre>${esc(code.join('\n'))}</pre>`);
            continue;
        }
        const h = /^(#{1,3}) (.*)$/.exec(line);
        if (h) { out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`); i++; continue; }
        if (line.startsWith('|')) {
            const rows: string[][] = [];
            while (i < lines.length && lines[i].startsWith('|')) {
                const cells = lines[i].slice(1, -1).split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));
                if (!cells.every((c) => /^-+$/.test(c))) rows.push(cells);
                i++;
            }
            const [head, ...body] = rows;
            out.push(`<table><tr>${head.map((c) => `<th>${inline(c)}</th>`).join('')}</tr>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</table>`);
            continue;
        }
        const list = /^(\s*)(- |\d+\. )/.exec(line);
        if (list) {
            const ordered = /\d/.test(list[2]);
            const items: string[] = [];
            while (i < lines.length && /^\s*(- |\d+\. )/.test(lines[i])) {
                items.push(lines[i].replace(/^\s*(- |\d+\. )/, ''));
                i++;
            }
            const tag = ordered ? 'ol' : 'ul';
            out.push(`<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</${tag}>`);
            continue;
        }
        if (line.startsWith('> ')) {
            const quote: string[] = [];
            while (i < lines.length && lines[i].startsWith('> ')) quote.push(lines[i++].slice(2));
            out.push(`<blockquote>${inline(quote.join(' '))}</blockquote>`);
            continue;
        }
        const para: string[] = [];
        while (i < lines.length && lines[i].trim() && !/^(#{1,3} |```|\||> |\s*- |\s*\d+\. )/.test(lines[i])) para.push(lines[i++]);
        out.push(`<p>${inline(para.join(' '))}</p>`);
    }
    return out.join('\n');
};
