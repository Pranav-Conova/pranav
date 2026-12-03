import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { SITE, PAGES, UI } from '../data';
import { ARTICLES, articleUrl, articleOg } from '../articles';
import { lang, lp, LOCALES } from '../i18n';

// keep <title>, description, canonical and social tags in step with the current route
// (the prerendered HTML already has them, plus hreflang alternates; this covers in-app navigation)
const setMeta = (attr, key, value) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.append(el); }
  el.setAttribute('content', value);
};

export function useSeo() {
  const { pathname } = useLocation(); // without the language prefix
  useEffect(() => {
    // articles carry their own title and description
    const art = ARTICLES.find(a => articleUrl(a) === pathname);
    const page = PAGES[pathname] ?? (art && { title: art.seoTitle, description: art.description });
    const meta = page ?? PAGES['/'];
    // the client bundle keeps the placeholder from data.js; on the live site use its own origin
    const origin = /example|your-domain/.test(SITE.url) ? location.origin : SITE.url;
    const url = origin + lp(page ? pathname : '/');
    document.title = page ? meta.title : UI.notFound + ' — ' + SITE.name;
    setMeta('name', 'description', meta.description);
    setMeta('name', 'robots', page ? 'index, follow' : 'noindex, follow');
    setMeta('property', 'og:type', art ? 'article' : 'website');
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:locale', LOCALES[lang].og);
    const img = origin + (art ? articleOg(art) : SITE.image);
    setMeta('property', 'og:image', img);
    setMeta('name', 'twitter:image', img);
    setMeta('name', 'twitter:title', meta.title);
    setMeta('name', 'twitter:description', meta.description);
    let link = document.head.querySelector('link[rel="canonical"]');
    if (!link) { link = document.createElement('link'); link.rel = 'canonical'; document.head.append(link); }
    link.href = url;
  }, [pathname]);
}
