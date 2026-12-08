import { absoluteUrl, getAllPages, truncate, type PageMeta } from '../src/seo/meta';
import { readings, type BlogBlock, type Reading } from '../src/data/readings';
import { PROJECTS, type ProjectEntry } from '../src/data/projectIndex';
import { COMP_KINDS, COMPETITIONS } from '../src/data/competitions';
import { AREAS } from '../src/data/areas';
import { MAPS, type MapItem } from '../src/data/maps';
import { archFor } from '../src/data/architecture';
import { HEADLINE, HOME_COMPETITIONS, ROADMAP, SPECIALTIES } from '../src/data/home';
import { portfolioData } from '../src/data/portfolio';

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

const LINKS = portfolioData.links;
const SOCIAL = [
    { label: 'GitHub', url: LINKS.github },
    { label: 'LinkedIn', url: LINKS.linkedin },
    { label: 'Kaggle', url: LINKS.kaggle },
    { label: 'Hugging Face', url: LINKS.huggingface },
];

export const mdPathFor = (pagePath: string) => (pagePath === '/' ? '/index.md' : `${pagePath}.md`);
const mdUrl = (pagePath: string) => absoluteUrl(mdPathFor(pagePath));

// sayfa açıklamalarındaki "Talha Kaya — ..." girişi başlıkla tekrar etmesin
const siteSummary = (d: string) => d.replace(/^Talha Kaya\s*[—–]\s*/, '');
const areaName = (id: string) => AREAS.find((a) => a.id === id)?.name ?? id;
const noDot = (s: string) => s.replace(/[.:]\s*$/, '');

/* ── Blog blokları → Markdown ───────────────────────────────────── */

const bullets = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
const numbered = (items: string[]) => items.map((i, n) => `${n + 1}. ${i}`).join('\n');
const cell = (s: string) => s.replace(/\|/g, '\\|');

const blockToMd = (b: BlogBlock): string => {
    switch (b.type) {
        case 'p': {
            if (!b.link) return b.text;
            const url = absoluteUrl(`/blog/${b.link.blogId}`);
            return b.text.includes(b.link.anchor)
                ? b.text.replace(b.link.anchor, `[${b.link.anchor}](${url})`)
                : `${b.text} ([${b.link.anchor}](${url}))`;
        }
        case 'h2': return `## ${b.text}`;
        case 'h3': return `### ${b.text}`;
        case 'list': return bullets(b.items);
        case 'problems': return bullets(b.items);
        case 'ordered': return numbered(b.items);
        case 'quote': return `> ${b.text}`;
        case 'callout': return `> ${b.label ? `**${noDot(b.label)}:** ` : ''}${b.text}`;
        case 'pre': return '```\n' + b.text + '\n```';
        case 'architecture': return `${bullets(b.pillars)}\n\nSonuç: ${b.result}`;
        case 'formula': return [
            '`' + b.equation + '`',
            b.rows?.length ? bullets(b.rows.map((r) => `${r.label}: ${r.value}`)) : '',
            b.note ?? '',
        ].filter(Boolean).join('\n\n');
        case 'timeline': return `${b.parent}\n\n${bullets(b.items.map((i) => `${i.time}: ${i.text}`))}`;
        case 'scale': return `${b.question}\n\n${bullets(b.examples.map((e) => `${e.item}: ${e.score}`))}`;
        case 'stats': return [
            `| ${b.headers.map(cell).join(' | ')} |`,
            '| --- | --- | --- |',
            ...b.rows.map((r) => `| ${cell(r.label)} | ${cell(r.before)} | ${cell(r.after)} |`),
            ...(b.notes?.length ? ['', bullets(b.notes)] : []),
        ].join('\n');
        case 'transform': return [
            `${b.fromLabel}: ${b.fromItems.join(', ')}`,
            `${b.toLabel}: ${b.toItem}`,
            b.note ?? '',
        ].filter(Boolean).join('\n\n');
        case 'pipeline': return [
            numbered(b.steps.map((s) => (s.sub ? `${s.label} (${s.sub})` : s.label))),
            b.note ?? '',
        ].filter(Boolean).join('\n\n');
        case 'params': return [
            b.trigger ?? '',
            bullets(b.params.map((p) => `${p.symbol}, ${p.name}: ${p.desc}`)),
            b.note ?? '',
        ].filter(Boolean).join('\n\n');
        case 'membar': return bullets(b.steps.map((s) => {
            const bars = s.bars.map((x) => x.text).filter(Boolean).join(', ');
            return `${s.label}: ${bars}${s.note ? ` (${s.note})` : ''}`;
        }));
        case 'flow': return numbered(b.steps.map((s) => (s.kind === 'step'
            ? s.text
            : `${s.question} Evet: ${s.yes}. Hayır: ${s.no}.`)));
        case 'image': return `Görsel: ${b.alt}${b.caption ? `. ${b.caption}` : ''}`;
        case 'treemap': return `${b.root}\n\n${b.children.map((c) => [
            `- ${c.label}${c.detail ? `: ${c.detail}` : ''}`,
            ...(c.sub ?? []).map((s) => `  - ${s.label}${s.detail ? `: ${s.detail}` : ''}`),
        ].join('\n')).join('\n')}`;
        default: return '';
    }
};

const blocksToMd = (blocks: BlogBlock[]) => blocks.map(blockToMd).filter(Boolean).join('\n\n');

/* ── Sayfalar ───────────────────────────────────────────────────── */

type AgentDoc = { path: string; title: string; md: string };

const header = (title: string, pagePath: string, lead?: string) => [
    `# ${title}`,
    '',
    `Sayfa: ${absoluteUrl(pagePath)}`,
    ...(lead ? ['', `> ${lead}`] : []),
].join('\n');

const homeDoc = (meta: PageMeta): AgentDoc => {
    const md = [
        header('Talha Kaya', '/', siteSummary(meta.description)),
        `${HEADLINE} Data Scientist ve Machine Learning Engineer.`,
        `Bağlantılar: ${SOCIAL.map((s) => `[${s.label}](${s.url})`).join(', ')}. Özgeçmiş: [CV (PDF)](${absoluteUrl('/TalhaKayaCV.pdf')}).`,
        '## Deneyimlerim',
        ROADMAP.filter((r) => !r.next).reverse().map((r) => `### ${r.org}\n\n${r.role} (${r.when})\n\n${r.text}`).join('\n\n'),
        ROADMAP.filter((r) => r.next).map((r) => r.text).join('\n\n'),
        '## Katıldığım yarışmalar',
        bullets(HOME_COMPETITIONS.map((c) => `**${c.name}** (${c.rank}): ${c.desc}`)),
        `Ayrıntılar: [Yarışmalarım](${mdUrl('/yarismalarim')}).`,
        '## Tüm projelerim',
        SPECIALTIES.map((s) => `### ${s.name}\n\n${s.desc}\n\n${bullets(s.projects.map((p) => (p.href ? `[${p.label}](${p.href})` : p.label)))}`).join('\n\n'),
        `Proje sayfaları: [Projeler](${mdUrl('/projeler')}).`,
        '## İletişim',
        `Ana sayfadaki iletişim formundan ya da [LinkedIn](${LINKS.linkedin}) üzerinden ulaşılabilir.`,
    ];
    return { path: '/', title: 'Talha Kaya', md: md.join('\n\n') };
};

const projectLine = (p: ProjectEntry) => [p.eyebrow.badge, p.eyebrow.sub].filter(Boolean).join(' · ');

const projectsDoc = (meta: PageMeta): AgentDoc => {
    const items = PROJECTS.map((p) => [
        `## ${p.name}`,
        `${areaName(p.area)}${projectLine(p) ? ` · ${projectLine(p)}` : ''}`,
        p.summary,
        `Ayrıntı: [${p.name}](${mdUrl(`/projeler/${p.id}`)})`,
    ].join('\n\n'));
    return { path: meta.path, title: 'Projelerim', md: [header('Projelerim', meta.path, meta.description), ...items].join('\n\n') };
};

const mapItems = (items: MapItem[]) => items.map((i) => (i.note ? `${i.node.name} (${i.note})` : i.node.name)).join(', ');

const projectDoc = (p: ProjectEntry): AgentDoc => {
    const path = `/projeler/${p.id}`;
    const map = MAPS[p.id];
    const arch = archFor(p.id);
    const parts: string[] = [header(p.name, path), `${areaName(p.area)}${projectLine(p) ? ` · ${projectLine(p)}` : ''}`];
    if (map) {
        parts.push(p.summary, '## Mimari', bullets([
            ...map.columns.map((c) => `**${c.title}:** ${mapItems(c.items)}`),
            `**${map.band.title}:** ${mapItems(map.band.items)}`,
        ]));
        for (const part of map.story.parts) parts.push(`## ${noDot(part.title)}`, part.text);
    } else {
        parts.push(arch?.text ?? p.summary);
        if (arch) {
            parts.push('## Mimari', bullets([
                ...arch.stages.map((s) => `**${s.label}:** ${s.nodes.map((n) => n.name).join(', ')}`),
                ...(arch.band ? [`**${arch.band.label}:** ${arch.band.nodes.map((n) => n.name).join(', ')}`] : []),
            ]));
        }
    }
    const links = p.story?.links ?? [];
    if (links.length) parts.push('## Bağlantılar', bullets(links.map((l) => `[${l.label}](${l.url})`)));
    return { path, title: p.name, md: parts.join('\n\n') };
};

const competitionsDoc = (meta: PageMeta): AgentDoc => {
    const sections = COMP_KINDS.map((k) => {
        const comps = COMPETITIONS.filter((c) => c.kind === k.id);
        if (!comps.length) return '';
        return [
            `## ${k.name}`,
            k.desc,
            ...comps.map((c) => [
                `### ${c.title}: ${c.sub}`,
                `Sonuç: ${c.rank}`,
                c.summary,
                bullets([`Ne yaptık: ${c.what}`, `Neden: ${c.why}`, `Nasıl: ${c.how}`, `Sonuç: ${c.result}`]),
            ].join('\n\n')),
        ].join('\n\n');
    }).filter(Boolean);
    return { path: meta.path, title: 'Yarışmalarım', md: [header('Yarışmalarım', meta.path, meta.description), ...sections].join('\n\n') };
};

const readingLine = (r: Reading) => `Makale: ${r.authors}, ${r.source} (${r.year}). Kaynak: ${r.url}`;

const blogDoc = (meta: PageMeta): AgentDoc => {
    const items = readings.map((r) => [
        `## ${r.title}`,
        readingLine(r),
        r.excerpt,
        `Yazı: [${r.title}](${mdUrl(`/blog/${r.id}`)})`,
    ].join('\n\n'));
    return { path: meta.path, title: 'Blog', md: [header('Blog', meta.path, meta.description), ...items].join('\n\n') };
};

const postDoc = (r: Reading): AgentDoc => {
    const path = `/blog/${r.id}`;
    const parts = [
        header(r.title, path, r.excerpt),
        readingLine(r),
        `Etiketler: ${r.tags.join(', ')}`,
    ];
    if (r.highlights.length) parts.push('## Öne çıkanlar', bullets(r.highlights));
    if (r.content?.length) parts.push(blocksToMd(r.content));
    if (r.comment) parts.push('## Düşüncelerim', r.comment);
    return { path, title: r.title, md: parts.join('\n\n') };
};

/* Her sayfa için Markdown; sıra ve adresler getAllPages() ile aynı */
export const buildAgentDocs = (): AgentDoc[] => getAllPages().map((meta) => {
    if (meta.path === '/') return homeDoc(meta);
    if (meta.path === '/projeler') return projectsDoc(meta);
    if (meta.path === '/yarismalarim') return competitionsDoc(meta);
    if (meta.path === '/blog') return blogDoc(meta);
    const post = readings.find((r) => `/blog/${r.id}` === meta.path);
    if (post) return postDoc(post);
    const project = PROJECTS.find((p) => `/projeler/${p.id}` === meta.path);
    if (project) return projectDoc(project);
    return { path: meta.path, title: meta.title, md: header(meta.title, meta.path, meta.description) };
}).map((d) => ({ ...d, md: `${d.md.trim()}\n` }));

const INTRO = 'Bu dosya yapay zeka ajanları ve dil modelleri için hazırlandı. Site tarayıcıda JavaScript ile çiziliyor; aşağıdaki Markdown dosyaları her sayfanın düz metin halidir ve sayfalarla aynı veriden üretilir. Sitenin dili Türkçe.';

export const buildLlmsTxt = (docs: AgentDoc[]) => {
    const home = getAllPages()[0];
    const link = (path: string, title: string, desc?: string) => `- [${title}](${mdUrl(path)})${desc ? `: ${truncate(desc, 160)}` : ''}`;
    const byPath = (prefix: string) => docs.filter((d) => d.path.startsWith(prefix));
    return [
        '# Talha Kaya',
        '',
        `> ${siteSummary(home.description)}`,
        '',
        INTRO,
        '',
        `Bütün sayfalar tek dosyada: ${absoluteUrl('/llms-full.txt')}`,
        '',
        '## Sayfalar',
        '',
        link('/', 'Ana sayfa', 'Deneyimler, yarışmalar ve projelerin özeti.'),
        link('/projeler', 'Projelerim', 'Bütün projeler, kısa açıklamalarıyla.'),
        link('/yarismalarim', 'Yarışmalarım', 'TEKNOFEST, Data League, GFAST ve diğerleri.'),
        link('/blog', 'Blog', 'Okuduğum yapay zeka makaleleri üzerine Türkçe notlar.'),
        '',
        '## Projeler',
        '',
        ...byPath('/projeler/').map((d) => link(d.path, d.title, PROJECTS.find((p) => `/projeler/${p.id}` === d.path)?.summary)),
        '',
        '## Blog yazıları',
        '',
        ...byPath('/blog/').map((d) => link(d.path, d.title, readings.find((r) => `/blog/${r.id}` === d.path)?.excerpt)),
        '',
        '## Diğer',
        '',
        `- [Özgeçmiş (PDF)](${absoluteUrl('/TalhaKayaCV.pdf')})`,
        ...SOCIAL.map((s) => `- [${s.label}](${s.url})`),
        '',
    ].join('\n');
};

export const buildLlmsFullTxt = (docs: AgentDoc[]) => [
    '# Talha Kaya: sitenin tamamı',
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
