// Languages. English is the source (src/data.js, src/articles.js) and lives at the site root;
// every other language lives under /<code>/ and is a flat key -> text file in src/locales/<code>.json.
// Plain JS (no JSX) so the prerender script can use it too.
import * as D from './data.js';
import { ARTICLES } from './articles.js';

export const LOCALES = {
  en: { name: 'English', og: 'en_IN', intl: 'en-GB' },
  es: { name: 'Español', og: 'es_ES', intl: 'es-ES' },
  fr: { name: 'Français', og: 'fr_FR', intl: 'fr-FR' },
  de: { name: 'Deutsch', og: 'de_DE', intl: 'de-DE' },
  mi: { name: 'Te Reo Māori', og: 'mi_NZ', intl: 'mi-NZ' },
  hi: { name: 'हिन्दी', og: 'hi_IN', intl: 'hi-IN', words: true },
  ar: { name: 'العربية', og: 'ar_AR', intl: 'ar-u-nu-latn', dir: 'rtl', words: true },
};
export const CODES = Object.keys(LOCALES);
export const DEFAULT = 'en';
const PREFIX = new RegExp(`^/(${CODES.filter(c => c !== DEFAULT).join('|')})(?=/|$)`);

export let lang = DEFAULT;
export const localeOf = pathname => pathname.match(PREFIX)?.[1] ?? DEFAULT;
export const stripLocale = pathname => pathname.replace(PREFIX, '') || '/';
// path in a language: lp('/work', 'es') -> '/es/work', lp('/', 'es') -> '/es'
export const lp = (path, l = lang) => {
  if (l === DEFAULT || !path.startsWith('/')) return path;
  return '/' + l + (path === '/' ? '' : path.startsWith('/#') ? path.slice(1) : path);
};
export const dir = (l = lang) => LOCALES[l].dir ?? 'ltr';

// '{n} min read' + { n: 4 } -> '4 min read'
export const fmt = (s, vars = {}) => s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
// split a template into text and placeholder names: 'a {x} b' -> ['a ', { key: 'x' }, ' b']
export const tokens = s => s.split(/(\{\w+\})/).filter(Boolean).map(p => (/^\{\w+\}$/.test(p) ? { key: p.slice(1, -1) } : p));

/* ---------- content walker ----------
   Every translatable string in the content gets a dotted key, e.g. SERVICES.craft.text or
   ARTICLES.<slug>.body.5.1 (list items with a slug are keyed by it, so adding or reordering
   articles and projects doesn't shift the keys). Keys and paths below are skipped: ids, colours, files, brand names,
   article tags (they double as filters), code blocks and the block type names. */
export const ROOT = {
  UI: D.UI, NAV: D.NAV, MENU: D.MENU, HERO_PHRASES: D.HERO_PHRASES, COPY: D.COPY, SERVICES: D.SERVICES, PROJECTS: D.PROJECTS,
  PROMISES: D.PROMISES, STEPS: D.STEPS, STEP_CARDS: D.STEP_CARDS, NEEDS: D.NEEDS, FAQ: D.FAQ, ABOUT: D.ABOUT, SITE: D.SITE,
  PAGES: D.PAGES, ABOUT_PAGE: D.ABOUT_PAGE, EXPERIENCE: D.EXPERIENCE, NEXT_STEPS: D.NEXT_STEPS, REEL_SCENES: D.REEL_SCENES,
  POSTERS: D.POSTERS, ARTICLES,
};
const SKIP_KEY = /\.(slug|bg|fg|ink|glyph|mockBg|gif|gifFit|ic|float|to|url|repo|img|cover|preview|video|previewStill|late|light|year|icon|tilt|spot|width|date|updated|image|locale|name|tags)$/;
const SKIP_PATH = [
  /^NAV\.\d+\.1$/, /^MENU\.chips\.\d+\.1$/, /^STEP_CARDS\.\d+\.[234]$/, /^POSTERS\.\d+\.0$/,
  /^ARTICLES\.[^.]+\.body\.\d+\.0$/, /^ARTICLES\.[^.]+\.tags\./,
];
const wanted = (path, v) => typeof v === 'string' && /\p{L}/u.test(v) && !/^(\/|#|https?:|mailto:)/.test(v)
  && !SKIP_KEY.test('.' + path) && !SKIP_PATH.some(r => r.test(path));

// visit every translatable string: fn(path, value, parent, key)
export function walk(node = ROOT, fn, path = '') {
  if (Array.isArray(node) && node[0] === 'code' && /\.body\.\d+$/.test(path)) return; // code blocks stay as written
  for (const k of Object.keys(node)) {
    const v = node[k], seg = Array.isArray(node) && v?.slug ? v.slug : k, p = path ? path + '.' + seg : seg;
    if (v && typeof v === 'object') walk(v, fn, p);
    else if (wanted(p, v)) fn(p, v, node, k);
  }
}
export const collect = () => { const out = {}; walk(ROOT, (p, v) => { out[p] = v; }); return out; };

// the English text, taken before any language is applied, so switching back restores it exactly
const EN = collect();
export function applyLocale(l, dict = {}) {
  lang = l;
  walk(ROOT, (p, v, parent, k) => { parent[k] = l !== DEFAULT && typeof dict[p] === 'string' ? dict[p] : EN[p]; });
}
