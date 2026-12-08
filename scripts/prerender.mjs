// Runs after `vite build`. For every language and every route it writes dist/[<lang>/]<route>/index.html
// with that page's <title>, description, canonical, hreflang alternates, Open Graph / Twitter tags
// (what WhatsApp, LinkedIn and X show in link previews) and JSON-LD, plus a text snapshot of the page
// inside #root so crawlers that don't run JavaScript still see the content. React replaces the
// snapshot when it mounts. English lives at the root, other languages under /<code>/ (src/i18n.js).
// Also writes one page per article, sitemap.xml (with language alternates), robots.txt, llms.txt,
// llms-full.txt, an RSS feed per language and 404.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const I = await import(pathToFileURL(path.join(root, 'src/i18n.js')).href);
const D = await import(pathToFileURL(path.join(root, 'src/data.js')).href);
const { ARTICLES, readMinutes, articleUrl, articleImage, articleOg } = await import(pathToFileURL(path.join(root, 'src/articles.js')).href);
if (I.ROOT.UI !== D.UI) throw new Error('prerender: i18n.js and data.js were loaded twice');
const { SITE, PAGES, LINKS, SERVICES, PROJECTS, FAQ, ABOUT, STACK, COPY, UI, projectLink } = D;
const { LOCALES, DEFAULT, lp, fmt, applyLocale } = I;

// Link previews (WhatsApp, LinkedIn, X) need absolute URLs on the real domain. Set SITE_URL at build
// time, or let Netlify (URL) / Vercel (VERCEL_PROJECT_PRODUCTION_URL) supply it; else SITE.url is used.
const envUrl = process.env.SITE_URL || process.env.URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL);
if (envUrl) SITE.url = envUrl.replace(/\/+$/, '');
if (/example|your-domain/.test(SITE.url)) console.warn('\n[prerender] SITE.url in src/data.js is still a placeholder. Set your real domain or SITE_URL, or link previews will have no image.\n');

// languages with a translation file (English always)
const DICT = {};
for (const c of I.CODES) {
  const f = path.join(root, 'src/locales', c + '.json');
  if (c === DEFAULT) DICT[c] = {};
  else if (fs.existsSync(f)) DICT[c] = JSON.parse(fs.readFileSync(f, 'utf8'));
  else console.warn(`[prerender] no src/locales/${c}.json, skipping ${LOCALES[c].name}`);
}
const LANGS = Object.keys(DICT);

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');
const absIn = (p, l) => SITE.url + lp(p, l);
const FONTS = {
  hi: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;800&display=swap',
  ar: 'https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;500;600;800&family=Noto+Sans+Arabic:wght@400;500;600&display=swap',
};
const ROUTES = [...Object.keys(PAGES), ...ARTICLES.map(articleUrl)];
const inlineText = t => t.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '$1');
const blockText = ([type, a, c]) => ({
  h2: () => '## ' + a, p: () => inlineText(a), note: () => '> ' + inlineText(a),
  ul: () => a.map(t => '- ' + inlineText(t)).join('\n'), ol: () => a.map((t, i) => `${i + 1}. ${inlineText(t)}`).join('\n'),
  code: () => '```' + (c || '') + '\n' + a + '\n```',
  table: () => ['| ' + a.join(' | ') + ' |', '|' + a.map(() => ' --- |').join(''), ...c.map(r => '| ' + r.join(' | ') + ' |')].join('\n'),
}[type] || (() => ''))();

/* Everything below reads the content after applyLocale(l), so it comes out in that language. */
function build(l) {
  applyLocale(l, DICT[l]);
  const abs = p => absIn(p, l), href = p => lp(p, l);
  const A = UI.article, minRead = a => fmt(UI.minRead, { n: readMinutes(a) });

  const served = ['United Kingdom', 'United States', 'United Arab Emirates', 'India'].map(name => ({ '@type': 'Country', name }));
  const contact = { '@type': 'ContactPoint', contactType: 'sales', email: D.CONTACT_EMAIL, telephone: D.CONTACT_PHONE, url: LINKS.whatsapp,
    areaServed: served, availableLanguage: ['English', 'Malayalam', 'Hindi'] };
  const person = {
    '@type': 'Person', '@id': absIn('/#person', DEFAULT), name: SITE.name, jobTitle: 'Software Engineer', url: abs('/'), image: LINKS.avatar,
    description: 'Software engineer and AI engineer (full stack, AI agents, RAG, automation). Freelancing for clients in the UK, US and UAE, and open to full-time Software Engineer, AI Engineer and Full Stack Developer roles; available to join immediately.',
    hasOccupation: ['Software Engineer', 'AI Engineer', 'Full Stack Developer'].map(name => ({ '@type': 'Occupation', name, occupationalCategory: '15-1252.00' })),
    sameAs: D.SOCIALS.filter(([n]) => n !== 'WhatsApp').map(([, u]) => u), knowsAbout: STACK, email: 'mailto:' + D.CONTACT_EMAIL, telephone: D.CONTACT_PHONE,
    contactPoint: contact,
    address: { '@type': 'PostalAddress', addressLocality: 'Kozhikode', addressRegion: 'Kerala', addressCountry: 'IN' },
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'KMCT College of Engineering' },
  };
  const personRef = { '@id': absIn('/#person', DEFAULT) };
  const business = {
    '@type': 'ProfessionalService', '@id': absIn('/#business', DEFAULT), name: `${SITE.name}, ${SITE.role}`, url: abs('/'),
    image: absIn(SITE.image, DEFAULT), founder: personRef, areaServed: served, priceRange: '$',
    email: D.CONTACT_EMAIL, telephone: D.CONTACT_PHONE, contactPoint: contact, sameAs: D.SOCIALS.map(([, u]) => u),
    address: { '@type': 'PostalAddress', addressLocality: 'Kozhikode', addressRegion: 'Kerala', addressCountry: 'IN' },
    description: PAGES['/'].description, availableLanguage: LANGS,
    hasOfferCatalog: { '@type': 'OfferCatalog', name: UI.seo.offers, itemListElement: SERVICES.map(s => ({
      '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.text, serviceType: s.items.join(', '), url: abs('/services#' + s.slug) } })) },
  };
  const website = { '@type': 'WebSite', '@id': abs('/#website'), url: abs('/'), name: `${SITE.name} — ${SITE.role}`, publisher: personRef, inLanguage: l,
    ...(l !== DEFAULT ? { translationOfWork: { '@id': absIn('/#website', DEFAULT) } } : {}) };
  const projectsLd = {
    '@type': 'ItemList', name: UI.seo.selectedWork, itemListElement: PROJECTS.map((p, i) => ({
      '@type': 'ListItem', position: i + 1, item: { '@type': 'CreativeWork', name: p.title, description: p.text, url: projectLink(p), inLanguage: l,
        image: absIn(p.img, DEFAULT), keywords: p.tags.join(', '), creator: personRef } })),
  };
  const faqLd = { '@type': 'FAQPage', inLanguage: l, mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  const crumbs = (route, name) => ({ '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: UI.home, item: abs('/') }, { '@type': 'ListItem', position: 2, name, item: abs(route) }] });
  const navName = r => (D.NAV.find(([, h]) => h === r) || [UI.home])[0];

  // plain-HTML snapshot of each page (the same text the app renders)
  const projList = list => '<ul>' + list.map(p => `<li><h3>${esc(p.title)}</h3><p>${esc(p.kind)}</p><p>${esc(p.text)}</p><img src="${esc(p.cover || p.img)}" alt="${esc(p.cover ? p.coverAlt : p.alt)}" width="1200" height="690" loading="lazy"><a href="${esc(projectLink(p))}">${esc(p.title)}</a></li>`).join('') + '</ul>';
  const servList = '<ul>' + SERVICES.map(s => `<li id="${s.slug}"><h3>${esc(s.name)}</h3><p>${esc(s.long)}</p><ul>${s.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></li>`).join('') + '</ul>';
  const faqList = `<h2>${esc(UI.faq.title.replace('|', ' '))}</h2><dl>` + FAQ.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('') + '</dl>';
  const nav = `<nav><a href="${href('/')}">${esc(UI.home)}</a> ` + D.NAV.map(([n, h]) => `<a href="${href(h)}">${esc(n)}</a>`).join(' ') + '</nav>';
  const langNav = route => `<nav aria-label="${esc(UI.seo.translations)}"><ul>${LANGS.map(c => `<li><a href="${lp(route, c)}" hreflang="${c}" lang="${c}">${esc(LOCALES[c].name)}</a></li>`).join('')}</ul></nav>`;

  const inlineHtml = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, x, u) => `<a href="${/^https?:/.test(u) ? u : href(u)}">${x}</a>`);
  const blockHtml = ([type, a, c]) => ({
    h2: () => `<h2>${esc(a)}</h2>`, p: () => `<p>${inlineHtml(a)}</p>`, note: () => `<aside>${inlineHtml(a)}</aside>`,
    ul: () => '<ul>' + a.map(t => `<li>${inlineHtml(t)}</li>`).join('') + '</ul>',
    ol: () => '<ol>' + a.map(t => `<li>${inlineHtml(t)}</li>`).join('') + '</ol>',
    code: () => `<pre><code>${esc(a)}</code></pre>`,
    table: () => '<table><thead><tr>' + a.map(h => `<th>${esc(h)}</th>`).join('') + '</tr></thead><tbody>' + c.map(r => '<tr>' + r.map(x => `<td>${esc(x)}</td>`).join('') + '</tr>').join('') + '</tbody></table>',
  }[type] || (() => ''))();
  const articleHtml = a => `<article><nav aria-label="${esc(A.crumbs)}"><a href="${href('/')}">${esc(UI.home)}</a> / <a href="${href('/insights')}">${esc(UI.insights.label)}</a></nav><h1>${esc(a.title)}</h1>` +
    `<p>${esc(A.by)} <a href="${href('/about')}" rel="author">Pranav T</a> · <time datetime="${a.date}">${a.date}</time> · ${esc(minRead(a))}</p>` +
    `<section><h2>${esc(A.short)}</h2><p>${inlineHtml(a.answer)}</p></section>${a.body.map(blockHtml).join('')}` +
    `<section><h2>${esc(A.faq)}</h2><dl>${a.faq.map(([q, x]) => `<dt>${esc(q)}</dt><dd>${esc(x)}</dd>`).join('')}</dl></section>` +
    (a.repo ? `<p><a href="${LINKS.github}/${a.repo}">${esc(A.code)}</a></p>` : '') +
    `<h2>${esc(A.more)}</h2><ul>${ARTICLES.filter(o => o !== a).map(o => `<li><a href="${href(articleUrl(o))}">${esc(o.title)}</a></li>`).join('')}</ul></article>`;
  const articleText = a => [`# ${a.title}`, '', `URL: ${abs(articleUrl(a))}`, `Author: Pranav T · Published ${a.date} · Updated ${a.updated} · Language: ${LOCALES[l].name}`, '',
    '## ' + A.short, inlineText(a.answer), '', ...a.body.map(b => blockText(b) + '\n'), '## ' + A.faqShort, ...a.faq.map(([q, x]) => `**${q}**\n${x}\n`)].join('\n');
  const articleLd = a => {
    const url = abs(articleUrl(a));
    return [
      { '@type': 'BlogPosting', '@id': url + '#article', mainEntityOfPage: url, url, headline: a.title, description: a.description,
        abstract: a.answer, datePublished: a.date, dateModified: a.updated, inLanguage: l, keywords: a.tags.join(', '), wordCount: articleText(a).split(/\s+/).length,
        timeRequired: `PT${readMinutes(a)}M`, image: [absIn(articleOg(a), DEFAULT), absIn(articleImage(a), DEFAULT)], author: person, publisher: personRef,
        isPartOf: { '@type': 'Blog', '@id': abs('/insights#blog'), name: UI.insights.label, url: abs('/insights') },
        ...(l !== DEFAULT ? { translationOfWork: { '@id': absIn(articleUrl(a), DEFAULT) + '#article' } } : {}),
        ...(a.repo ? { isBasedOn: `${LINKS.github}/${a.repo}` } : {}) },
      { '@type': 'FAQPage', inLanguage: l, mainEntity: a.faq.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: UI.home, item: abs('/') },
        { '@type': 'ListItem', position: 2, name: UI.insights.label, item: abs('/insights') },
        { '@type': 'ListItem', position: 3, name: a.title, item: url }] },
    ];
  };
  const articleListHtml = `<h2>${esc(UI.insights.label)}</h2><ul>` + ARTICLES.map(a => `<li><h3><a href="${href(articleUrl(a))}">${esc(a.title)}</a></h3><p>${esc(a.description)}</p><time datetime="${a.date}">${a.date}</time></li>`).join('') + '</ul>';

  const BODY = {
    '/': `<h1>${esc(UI.heroH1)}</h1><p>${esc(COPY.intro)}</p><h2>${esc(UI.seo.services)}</h2>${servList}<h2>${esc(UI.seo.selectedWork)}</h2>${projList(PROJECTS.slice(0, 3))}${faqList}${articleListHtml}`,
    '/work': `<h1>${esc(UI.work.title)}</h1><p>${esc(UI.work.lead)}</p>${projList(PROJECTS)}`,
    '/services': `<h1>${esc(UI.services.title)}</h1><p>${esc(UI.services.lead)}</p>${servList}${faqList}`,
    '/about': `<h1>${esc(D.ABOUT_PAGE.hero.title)}</h1><p>${esc(ABOUT.lead)}</p>${ABOUT.body.map(b => `<p>${esc(b)}</p>`).join('')}<h2>${esc(UI.seo.stack)}</h2><ul>${STACK.map(s => `<li>${esc(s)}</li>`).join('')}</ul><h2>${esc(UI.about.how)}</h2><ol>${D.STEP_CARDS.map(([t, d]) => `<li>${esc(t)}: ${esc(d)}</li>`).join('')}</ol>`,
    '/insights': `<h1>${esc(UI.insights.title)}</h1><p>${esc(UI.insights.lead)}</p>${articleListHtml}`,
    '/contact': `<h1>${esc(UI.contact.title)}</h1><p>${esc(PAGES['/contact'].description)}</p><p>${esc(UI.contact.email)}: <a href="mailto:${D.CONTACT_EMAIL}">${D.CONTACT_EMAIL}</a> · ${esc(UI.seo.phoneWa)}: <a href="tel:${D.CONTACT_PHONE.replace(/\s/g, '')}">${D.CONTACT_PHONE}</a> · ${esc(UI.contact.based)}: ${esc(UI.contact.basedValue)}</p><ul>${D.SOCIALS.map(([n, u]) => `<li><a href="${u}" rel="me">${n}</a></li>`).join('')}</ul>${faqList}`,
  };
  const LD = {
    '/': [person, business, website, faqLd],
    '/work': [person, projectsLd, crumbs('/work', navName('/work'))],
    '/services': [business, faqLd, crumbs('/services', navName('/services'))],
    '/about': [{ ...person, description: PAGES['/about'].description }, { '@type': 'AboutPage', url: abs('/about'), inLanguage: l, mainEntity: personRef }, crumbs('/about', navName('/about'))],
    '/insights': [{ '@type': 'Blog', '@id': abs('/insights#blog'), url: abs('/insights'), name: UI.insights.label, inLanguage: l, author: personRef,
      blogPost: ARTICLES.map(a => ({ '@type': 'BlogPosting', headline: a.title, description: a.description, url: abs(articleUrl(a)), inLanguage: l, datePublished: a.date, dateModified: a.updated, author: personRef })) }, crumbs('/insights', navName('/insights'))],
    '/contact': [{ '@type': 'ContactPage', url: abs('/contact'), inLanguage: l, mainEntity: { '@id': absIn('/#business', DEFAULT) } }, business, faqLd, crumbs('/contact', navName('/contact'))],
  };
  const META = { ...PAGES };
  for (const a of ARTICLES) {
    const r = articleUrl(a);
    BODY[r] = articleHtml(a); LD[r] = articleLd(a);
    META[r] = { title: a.seoTitle, description: a.description, article: a };
  }
  // copied, because the next language overwrites the shared content objects
  return {
    l, BODY, LD, langNav, META: JSON.parse(JSON.stringify(META)), feed: ARTICLES.map(a => ({ ...a, tags: [...a.tags] })),
    insights: { title: UI.insights.label, desc: PAGES['/insights'].description }, notFound: UI.notFound, role: SITE.role, home: PAGES['/'],
    llms: l === DEFAULT ? null : ARTICLES.map(a => `- [${a.title}](${abs(articleUrl(a))}): ${a.description}`),
    fullText: ARTICLES.map(articleText).join('\n\n---\n\n'),
  };
}

const tpl = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const page = (B, route, meta, robots = 'index, follow') => {
  const { l } = B, url = absIn(route, l), img = absIn(meta.article ? articleOg(meta.article) : SITE.image, DEFAULT);
  const head = [
    `<link rel="canonical" href="${url}" />`,
    // the same page in every language, so search engines show each visitor their own
    ...LANGS.map(c => `<link rel="alternate" hreflang="${c}" href="${absIn(route, c)}" />`),
    `<link rel="alternate" hreflang="x-default" href="${absIn(route, DEFAULT)}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<meta property="og:type" content="${meta.article ? 'article' : 'website'}" />`,
    ...(meta.article ? [`<meta property="article:published_time" content="${meta.article.date}" />`, `<meta property="article:modified_time" content="${meta.article.updated}" />`,
      `<meta property="article:author" content="${absIn('/about', l)}" />`, ...meta.article.tags.map(t => `<meta property="article:tag" content="${esc(t)}" />`), `<meta name="author" content="Pranav T" />`] : []),
    `<link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)} — ${esc(B.insights.title)}" href="${absIn('/rss.xml', l)}" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)} — ${esc(B.role)}" />`,
    `<meta property="og:locale" content="${LOCALES[l].og}" />`,
    ...LANGS.filter(c => c !== l).map(c => `<meta property="og:locale:alternate" content="${LOCALES[c].og}" />`),
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:secure_url" content="${img}" />`, `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`, `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${meta.article ? esc(meta.article.title) : `${esc(SITE.name)}, ${esc(B.role)}`}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:site" content="${D.X_HANDLE}" />`, `<meta name="twitter:creator" content="${D.X_HANDLE}" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    ...(FONTS[l] ? [`<link rel="stylesheet" href="${FONTS[l]}" data-font="${l}" />`] : []),
    B.LD[route] ? `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': B.LD[route] })}</script>` : '',
  ].join('\n  ');
  let html = tpl
    .replace(/<html lang="en"/, `<html lang="${l}"${LOCALES[l].dir ? ` dir="${LOCALES[l].dir}"` : ''}`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(meta.description)}" />`)
    .replace('</head>', `  ${head}\n</head>`);
  if (B.BODY[route]) html = html.replace('<div id="root"></div>', `<div id="root"><div class="seo-snapshot"><main>${B.BODY[route]}</main>${B.langNav(route)}</div></div>`);
  return html;
};
const out = (l, file) => path.join(dist, l === DEFAULT ? '' : l, file);

const BUILT = {};
for (const l of LANGS) {
  const B = BUILT[l] = build(l);
  for (const route of ROUTES) {
    const file = out(l, route === '/' ? 'index.html' : route.slice(1) + '/index.html');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, page(B, route, B.META[route]));
  }
  // RSS feed of the articles, one per language
  const rfc822 = d => new Date(d + 'T09:00:00Z').toUTCString();
  fs.writeFileSync(out(l, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(SITE.name)} — ${esc(B.insights.title)}</title>
  <link>${absIn('/insights', l)}</link>
  <atom:link href="${absIn('/rss.xml', l)}" rel="self" type="application/rss+xml" />
  <description>${esc(B.insights.desc)}</description>
  <language>${l}</language>
${B.feed.map(a => `  <item>
    <title>${esc(a.title)}</title>
    <link>${absIn(articleUrl(a), l)}</link>
    <guid isPermaLink="true">${absIn(articleUrl(a), l)}</guid>
    <pubDate>${rfc822(a.date)}</pubDate>
    <description>${esc(a.description)}</description>
${a.tags.map(t => `    <category>${esc(t)}</category>`).join('\n')}
  </item>`).join('\n')}
</channel>
</rss>
`);
}
applyLocale(DEFAULT);
const EN = BUILT[DEFAULT];
fs.writeFileSync(path.join(dist, '404.html'), page(EN, '/', { title: UI.notFound + ' — ' + SITE.name, description: PAGES['/'].description }, 'noindex, follow').replace(/<div id="root">[\s\S]*?<\/div><\/div>/, '<div id="root"></div>'));

// sitemap: every page in every language, each listing its translations
const today = new Date().toISOString().slice(0, 10);
const alts = route => LANGS.map(c => `<xhtml:link rel="alternate" hreflang="${c}" href="${absIn(route, c)}"/>`).join('') + `<xhtml:link rel="alternate" hreflang="x-default" href="${absIn(route, DEFAULT)}"/>`;
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${LANGS.flatMap(l => ROUTES.map(r => {
  const a = ARTICLES.find(x => articleUrl(x) === r);
  const pri = r === '/' ? '1.0' : a ? '0.7' : '0.8';
  const imgs = r === '/work' ? PROJECTS.map(p => `<image:image><image:loc>${absIn(p.cover || p.img, DEFAULT)}</image:loc></image:image>`).join('')
    : a ? `<image:image><image:loc>${absIn(articleImage(a), DEFAULT)}</image:loc></image:image>` : '';
  return `  <url><loc>${absIn(r, l)}</loc><lastmod>${a ? a.updated : today}</lastmod><priority>${pri}</priority>${alts(r)}${imgs}</url>`;
})).join('\n')}
</urlset>
`);
// robots.txt: everyone welcome, AI search and answer crawlers named explicitly
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot'];
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\n# AI search and answer engines are welcome\n${AI_BOTS.map(b => `User-agent: ${b}\nAllow: /`).join('\n\n')}\n\nSitemap: ${absIn('/sitemap.xml', DEFAULT)}\n`);

// llms.txt (llmstxt.org): a short map of the site for AI tools; llms-full.txt has the articles in full.
// Each language also gets /<code>/llms-full.txt with its translated articles.
const llms = [
  `# ${SITE.name}`, '',
  `> ${PAGES['/'].description}`, '',
  `Pranav T is a freelance software engineer based in ${D.LOCATION}, working remotely with clients in the United Kingdom, the United States, the United Arab Emirates and India. He does website design and development, online stores, web apps, REST APIs, AI agents and AI automation (RAG, n8n, LLM tools, MCP), from first sketch to deployment. He is also open to full-time Software Engineer, AI Engineer and Full Stack Developer roles (remote or on-site) and can join immediately; he was previously a Software Engineer at Nucore Software Solutions (2025–2026). Contact: ${D.CONTACT_EMAIL}, phone and WhatsApp ${D.CONTACT_PHONE}. CV (PDF): ${SITE.url}${D.CV_URL}. The site is available in ${LANGS.map(c => LOCALES[c].name).join(', ')}.`, '',
  '## Pages',
  ...Object.entries(PAGES).map(([r, m]) => `- [${m.title}](${absIn(r, DEFAULT)}): ${m.description}`), '',
  '## Articles',
  ...ARTICLES.map(a => `- [${a.title}](${absIn(articleUrl(a), DEFAULT)}): ${a.description}`), '',
  '## Services',
  ...SERVICES.map(x => `- ${x.name}: ${x.text}`), '',
  '## Projects',
  ...PROJECTS.map(p => `- [${p.title}](${projectLink(p)}): ${p.text}`), '',
  '## Profiles',
  ...D.SOCIALS.map(([n, u]) => `- [${n}](${u})`), '',
  '## Other languages',
  ...LANGS.filter(c => c !== DEFAULT).flatMap(c => [`### ${LOCALES[c].name} (${c})`, `- [${BUILT[c].home.title}](${absIn('/', c)}): ${BUILT[c].home.description}`, ...BUILT[c].llms, `- [${LOCALES[c].name}: full text of all articles](${absIn('/llms-full.txt', c)})`, '']),
  '## Optional',
  `- [Full text of all articles](${absIn('/llms-full.txt', DEFAULT)})`, '',
].join('\n');
fs.writeFileSync(path.join(dist, 'llms.txt'), llms);
for (const l of LANGS) fs.writeFileSync(out(l, 'llms-full.txt'), `# ${SITE.name}: ${l === DEFAULT ? 'articles in full' : LOCALES[l].name}\n\n> ${BUILT[l].home.description}\n\n` + BUILT[l].fullText + '\n');

console.log(`[prerender] ${LANGS.length} languages (${LANGS.join(', ')}) × ${Object.keys(PAGES).length} pages + ${ARTICLES.length} articles, 404.html, sitemap.xml, robots.txt, llms.txt, llms-full.txt, rss.xml → dist/`);
