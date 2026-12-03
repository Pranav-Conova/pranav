// Runs after `vite build`. For every route it writes dist/<route>/index.html with that page's
// <title>, description, canonical, Open Graph / Twitter tags and JSON-LD, plus a text snapshot
// of the page inside #root so crawlers that don't run JavaScript still see the content.
// React replaces the snapshot when it mounts. Also writes one page per article (src/articles.js),
// sitemap.xml, robots.txt, llms.txt, llms-full.txt, rss.xml and 404.html.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const D = await import(pathToFileURL(path.join(root, 'src/data.js')).href);
const { SITE, PAGES, LINKS, SERVICES, PROJECTS, FAQ, ABOUT, STACK, INTRO, projectLink } = D;
const { ARTICLES, readMinutes, articleUrl } = await import(pathToFileURL(path.join(root, 'src/articles.js')).href);

// Link previews (WhatsApp, LinkedIn, X) need absolute URLs on the real domain. Set SITE_URL at build
// time, or let Netlify (URL) / Vercel (VERCEL_PROJECT_PRODUCTION_URL) supply it; else SITE.url is used.
const envUrl = process.env.SITE_URL || process.env.URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL);
if (envUrl) SITE.url = envUrl.replace(/\/+$/, '');
if (/example|your-domain/.test(SITE.url)) console.warn('\n[prerender] SITE.url in src/data.js is still a placeholder. Set your real domain or SITE_URL, or link previews will have no image.\n');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const abs = p => SITE.url + p;
const json = o => JSON.stringify(o).replace(/</g, '\\u003c');

const contact = { '@type': 'ContactPoint', contactType: 'sales', email: D.CONTACT_EMAIL, telephone: D.CONTACT_PHONE, url: LINKS.whatsapp,
  areaServed: 'Worldwide', availableLanguage: ['English', 'Malayalam', 'Hindi'] };
const person = {
  '@type': 'Person', '@id': abs('/#person'), name: SITE.name, jobTitle: SITE.role, url: abs('/'), image: LINKS.avatar,
  sameAs: D.SOCIALS.filter(([n]) => n !== 'WhatsApp').map(([, u]) => u), knowsAbout: STACK, email: 'mailto:' + D.CONTACT_EMAIL, telephone: D.CONTACT_PHONE,
  contactPoint: contact,
  address: { '@type': 'PostalAddress', addressLocality: 'Kozhikode', addressRegion: 'Kerala', addressCountry: 'IN' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'KMCT College of Engineering' },
};
const business = {
  '@type': 'ProfessionalService', '@id': abs('/#business'), name: `${SITE.name}, ${SITE.role}`, url: abs('/'),
  image: abs(SITE.image), founder: { '@id': abs('/#person') }, areaServed: 'Worldwide', priceRange: '$',
  email: D.CONTACT_EMAIL, telephone: D.CONTACT_PHONE, contactPoint: contact, sameAs: D.SOCIALS.map(([, u]) => u),
  address: { '@type': 'PostalAddress', addressLocality: 'Kozhikode', addressRegion: 'Kerala', addressCountry: 'IN' },
  description: PAGES['/'].description,
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Freelance services', itemListElement: SERVICES.map(s => ({
    '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.text, serviceType: s.items.join(', '), url: abs('/services#' + s.slug) } })) },
};
const website = { '@type': 'WebSite', '@id': abs('/#website'), url: abs('/'), name: `${SITE.name} — ${SITE.role}`, publisher: { '@id': abs('/#person') }, inLanguage: 'en' };
const projectsLd = {
  '@type': 'ItemList', name: 'Selected work', itemListElement: PROJECTS.map((p, i) => ({
    '@type': 'ListItem', position: i + 1, item: { '@type': 'CreativeWork', name: p.title, description: p.text, url: projectLink(p),
      image: abs(p.img), keywords: p.tags.join(', '), creator: { '@id': abs('/#person') } } })),
};
const faqLd = { '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
const crumbs = (route, name) => ({ '@type': 'BreadcrumbList', itemListElement: [
  { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') }, { '@type': 'ListItem', position: 2, name, item: abs(route) }] });

// plain-HTML snapshot of each page (same text the app renders)
const projList = list => '<ul>' + list.map(p => `<li><h3>${esc(p.title)}</h3><p>${esc(p.kind)}</p><p>${esc(p.text)}</p><img src="${esc(p.img)}" alt="${esc(p.alt)}" width="1200" height="690" loading="lazy"><a href="${esc(projectLink(p))}">${esc(p.title)}</a></li>`).join('') + '</ul>';
const servList = '<ul>' + SERVICES.map(s => `<li id="${s.slug}"><h3>${esc(s.name)}</h3><p>${esc(s.long)}</p><ul>${s.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></li>`).join('') + '</ul>';
const faqList = '<h2>Common questions</h2><dl>' + FAQ.map(([q, a]) => `<dt>${esc(q)}</dt><dd>${esc(a)}</dd>`).join('') + '</dl>';
const nav = '<nav><a href="/">Home</a> <a href="/work">Work</a> <a href="/services">Services</a> <a href="/about">About</a> <a href="/insights">Insights</a> <a href="/contact">Contact</a></nav>';
// ---- articles: HTML snapshot, plain text for llms-full.txt, structured data ----
const inlineHtml = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
const inlineText = t => t.replace(/\*\*([^*]+)\*\*/g, '$1');
const blockHtml = ([type, a, c]) => ({
  h2: () => `<h2>${esc(a)}</h2>`, p: () => `<p>${inlineHtml(a)}</p>`, note: () => `<aside>${inlineHtml(a)}</aside>`,
  ul: () => '<ul>' + a.map(t => `<li>${inlineHtml(t)}</li>`).join('') + '</ul>',
  ol: () => '<ol>' + a.map(t => `<li>${inlineHtml(t)}</li>`).join('') + '</ol>',
  code: () => `<pre><code>${esc(a)}</code></pre>`,
  table: () => '<table><thead><tr>' + a.map(h => `<th>${esc(h)}</th>`).join('') + '</tr></thead><tbody>' + c.map(r => '<tr>' + r.map(x => `<td>${esc(x)}</td>`).join('') + '</tr>').join('') + '</tbody></table>',
}[type] || (() => ''))();
const blockText = ([type, a, c]) => ({
  h2: () => '## ' + a, p: () => inlineText(a), note: () => '> ' + inlineText(a),
  ul: () => a.map(t => '- ' + inlineText(t)).join('\n'), ol: () => a.map((t, i) => `${i + 1}. ${inlineText(t)}`).join('\n'),
  code: () => '```' + (c || '') + '\n' + a + '\n```',
  table: () => ['| ' + a.join(' | ') + ' |', '|' + a.map(() => ' --- |').join(''), ...c.map(r => '| ' + r.join(' | ') + ' |')].join('\n'),
}[type] || (() => ''))();
const articleHtml = a => `<article><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/insights">Insights</a></nav><h1>${esc(a.title)}</h1>` +
  `<p>By <a href="/about" rel="author">Pranav T</a> · <time datetime="${a.date}">${a.date}</time> · ${readMinutes(a)} min read</p>` +
  `<section><h2>Short answer</h2><p>${inlineHtml(a.answer)}</p></section>${a.body.map(blockHtml).join('')}` +
  `<section><h2>Frequently asked questions</h2><dl>${a.faq.map(([q, x]) => `<dt>${esc(q)}</dt><dd>${esc(x)}</dd>`).join('')}</dl></section>` +
  (a.repo ? `<p><a href="${LINKS.github}/${a.repo}">Read the code on GitHub</a></p>` : '') +
  `<h2>More articles</h2><ul>${ARTICLES.filter(o => o !== a).map(o => `<li><a href="${articleUrl(o)}">${esc(o.title)}</a></li>`).join('')}</ul></article>`;
const articleText = a => [`# ${a.title}`, '', `URL: ${abs(articleUrl(a))}`, `Author: Pranav T · Published ${a.date} · Updated ${a.updated}`, '',
  '## Short answer', inlineText(a.answer), '', ...a.body.map(b => blockText(b) + '\n'), '## FAQ', ...a.faq.map(([q, x]) => `**${q}**\n${x}\n`)].join('\n');
const articleLd = a => {
  const url = abs(articleUrl(a));
  const words = articleText(a).split(/\s+/).length;
  return [
    { '@type': 'BlogPosting', '@id': url + '#article', mainEntityOfPage: url, url, headline: a.title, description: a.description,
      abstract: a.answer, datePublished: a.date, dateModified: a.updated, inLanguage: 'en', keywords: a.tags.join(', '), wordCount: words,
      timeRequired: `PT${readMinutes(a)}M`, image: abs(SITE.image), author: person, publisher: { '@id': abs('/#person') },
      isPartOf: { '@type': 'Blog', '@id': abs('/insights#blog'), name: 'Insights', url: abs('/insights') },
      ...(a.repo ? { isBasedOn: `${LINKS.github}/${a.repo}` } : {}) },
    { '@type': 'FAQPage', mainEntity: a.faq.map(([q, x]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: x } })) },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: abs('/') },
      { '@type': 'ListItem', position: 2, name: 'Insights', item: abs('/insights') },
      { '@type': 'ListItem', position: 3, name: a.title, item: url }] },
  ];
};
const articleListHtml = '<h2>Insights</h2><ul>' + ARTICLES.map(a => `<li><h3><a href="${articleUrl(a)}">${esc(a.title)}</a></h3><p>${esc(a.description)}</p><time datetime="${a.date}">${a.date}</time></li>`).join('') + '</ul>';

const BODY = {
  '/': `<h1>${esc(SITE.name)}, ${esc(SITE.role.toLowerCase())}: design, code and security. One developer.</h1><p>${esc(INTRO)}</p><h2>Services</h2>${servList}<h2>Selected work</h2>${projList(PROJECTS.slice(0, 3))}${faqList}${articleListHtml}`,
  '/work': `<h1>Work</h1><p>${esc(PAGES['/work'].description)}</p>${projList(PROJECTS)}`,
  '/services': `<h1>Services</h1><p>${esc(PAGES['/services'].description)}</p>${servList}${faqList}`,
  '/about': `<h1>About</h1><p>${esc(ABOUT.lead ?? PAGES['/about'].description)}</p><h2>Stack</h2><ul>${STACK.map(s => `<li>${esc(s)}</li>`).join('')}</ul><h2>How it works</h2><ol>${D.STEP_CARDS.map(([t, d]) => `<li>${esc(t)}: ${esc(d)}</li>`).join('')}</ol>`,
  '/insights': `<h1>Insights</h1>${articleListHtml}`,
  '/contact': `<h1>Contact</h1><p>${esc(PAGES['/contact'].description)}</p><p>Email: <a href="mailto:${D.CONTACT_EMAIL}">${D.CONTACT_EMAIL}</a> · Phone and WhatsApp: <a href="tel:${D.CONTACT_PHONE.replace(/\s/g, '')}">${D.CONTACT_PHONE}</a> · Based in ${D.LOCATION}</p><ul>${D.SOCIALS.map(([n, u]) => `<li><a href="${u}" rel="me">${n}</a></li>`).join('')}</ul>${faqList}`,
};
const LD = {
  '/': [person, business, website, faqLd],
  '/work': [person, projectsLd, crumbs('/work', 'Work')],
  '/services': [business, faqLd, crumbs('/services', 'Services')],
  '/about': [{ ...person, description: PAGES['/about'].description }, { '@type': 'AboutPage', url: abs('/about'), mainEntity: { '@id': abs('/#person') } }, crumbs('/about', 'About')],
  '/insights': [{ '@type': 'Blog', '@id': abs('/insights#blog'), url: abs('/insights'), name: 'Insights', author: { '@id': abs('/#person') },
    blogPost: ARTICLES.map(a => ({ '@type': 'BlogPosting', headline: a.title, description: a.description, url: abs(articleUrl(a)), datePublished: a.date, dateModified: a.updated, author: { '@id': abs('/#person') } })) }, crumbs('/insights', 'Insights')],
  '/contact': [{ '@type': 'ContactPage', url: abs('/contact'), mainEntity: { '@id': abs('/#business') } }, business, faqLd, crumbs('/contact', 'Contact')],
};

const ARTICLE_META = {};
for (const a of ARTICLES) {
  const r = articleUrl(a);
  BODY[r] = articleHtml(a);
  LD[r] = articleLd(a);
  ARTICLE_META[r] = { title: a.seoTitle, description: a.description, article: a };
}

const tpl = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const page = (route, meta, robots = 'index, follow') => {
  const url = abs(route), img = abs(SITE.image);
  const head = [
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<meta property="og:type" content="${meta.article ? 'article' : 'website'}" />`,
    ...(meta.article ? [`<meta property="article:published_time" content="${meta.article.date}" />`, `<meta property="article:modified_time" content="${meta.article.updated}" />`,
      `<meta property="article:author" content="${abs('/about')}" />`, ...meta.article.tags.map(t => `<meta property="article:tag" content="${esc(t)}" />`), `<meta name="author" content="Pranav T" />`] : []),
    `<link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)} — Insights" href="${abs('/rss.xml')}" />`,
    `<meta property="og:site_name" content="${esc(SITE.name)} — ${esc(SITE.role)}" />`,
    `<meta property="og:locale" content="${SITE.locale}" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:secure_url" content="${img}" />`, `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`, `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(SITE.name)}, ${esc(SITE.role)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:site" content="${D.X_HANDLE}" />`, `<meta name="twitter:creator" content="${D.X_HANDLE}" />`,
    `<meta name="twitter:title" content="${esc(meta.title)}" />`,
    `<meta name="twitter:description" content="${esc(meta.description)}" />`,
    `<meta name="twitter:image" content="${img}" />`,
    LD[route] ? `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': LD[route] })}</script>` : '',
  ].join('\n  ');
  let html = tpl
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${esc(meta.description)}" />`)
    .replace('</head>', `  ${head}\n</head>`);
  if (BODY[route]) html = html.replace('<div id="root"></div>', `<div id="root"><div class="seo-snapshot">${nav}<main>${BODY[route]}</main></div></div>`);
  return html;
};

for (const [route, meta] of Object.entries({ ...PAGES, ...ARTICLE_META })) {
  const dir = route === '/' ? dist : path.join(dist, route.slice(1));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(route, meta));
}
fs.writeFileSync(path.join(dist, '404.html'), page('/', { title: 'Page not found — ' + SITE.name, description: PAGES['/'].description }, 'noindex, follow').replace(/<div id="root">[\s\S]*?<\/div><\/div>/, '<div id="root"></div>'));

const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${ARTICLES.map(a => `  <url><loc>${abs(articleUrl(a))}</loc><lastmod>${a.updated}</lastmod><priority>0.7</priority></url>`).join('\n')}
${Object.keys(PAGES).map(r => `  <url><loc>${abs(r)}</loc><lastmod>${today}</lastmod><priority>${r === '/' ? '1.0' : '0.8'}</priority>${r === '/work' ? PROJECTS.map(p => `<image:image><image:loc>${abs(p.img)}</image:loc></image:image>`).join('') : ''}</url>`).join('\n')}
</urlset>
`);
// robots.txt: everyone welcome, AI search and answer crawlers named explicitly
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot'];
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\n# AI search and answer engines are welcome\n${AI_BOTS.map(b => `User-agent: ${b}\nAllow: /`).join('\n\n')}\n\nSitemap: ${abs('/sitemap.xml')}\n`);

// llms.txt (llmstxt.org): a short map of the site for AI tools; llms-full.txt has the articles in full
const llms = [
  `# ${SITE.name}`, '',
  `> ${PAGES['/'].description}`, '',
  `Pranav T is a freelance software engineer based in ${D.LOCATION}, working remotely worldwide. He designs and builds websites, online stores, web apps, REST APIs and AI tools (RAG, LLM automation, MCP), from first sketch to deployment. Contact: ${D.CONTACT_EMAIL}, phone and WhatsApp ${D.CONTACT_PHONE}.`, '',
  '## Pages',
  ...Object.entries(PAGES).map(([r, m]) => `- [${m.title}](${abs(r)}): ${m.description}`), '',
  '## Articles',
  ...ARTICLES.map(a => `- [${a.title}](${abs(articleUrl(a))}): ${a.description}`), '',
  '## Services',
  ...SERVICES.map(x => `- ${x.name}: ${x.text}`), '',
  '## Projects',
  ...PROJECTS.map(p => `- [${p.title}](${projectLink(p)}): ${p.text}`), '',
  '## Profiles',
  ...D.SOCIALS.map(([n, u]) => `- [${n}](${u})`), '',
  '## Optional',
  `- [Full text of all articles](${abs('/llms-full.txt')})`, '',
].join('\n');
fs.writeFileSync(path.join(dist, 'llms.txt'), llms);
fs.writeFileSync(path.join(dist, 'llms-full.txt'), `# ${SITE.name}: articles in full\n\n> ${PAGES['/'].description}\n\n` + ARTICLES.map(articleText).join('\n\n---\n\n') + '\n');

// RSS feed of the articles
const rfc822 = d => new Date(d + 'T09:00:00Z').toUTCString();
fs.writeFileSync(path.join(dist, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>${esc(SITE.name)} — Insights</title>
  <link>${abs('/insights')}</link>
  <atom:link href="${abs('/rss.xml')}" rel="self" type="application/rss+xml" />
  <description>${esc(PAGES['/insights'].description)}</description>
  <language>en</language>
${ARTICLES.map(a => `  <item>
    <title>${esc(a.title)}</title>
    <link>${abs(articleUrl(a))}</link>
    <guid isPermaLink="true">${abs(articleUrl(a))}</guid>
    <pubDate>${rfc822(a.date)}</pubDate>
    <description>${esc(a.description)}</description>
${a.tags.map(t => `    <category>${esc(t)}</category>`).join('\n')}
  </item>`).join('\n')}
</channel>
</rss>
`);
console.log(`[prerender] ${Object.keys(PAGES).length} pages + ${ARTICLES.length} articles, 404.html, sitemap.xml, robots.txt, llms.txt, llms-full.txt, rss.xml → dist/`);
