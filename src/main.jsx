import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { localeOf, applyLocale, dir, DEFAULT } from './i18n';
import './styles.css';

// The language comes from the URL (/es/..., /ar/...). Its text is applied before the first render;
// components read content at render time, so they all come up translated. English downloads nothing.
const files = import.meta.glob(['./locales/*.json', '!./locales/en.json']);
const FONTS = {
  hi: 'https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;800&display=swap',
  ar: 'https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;500;600;800&family=Noto+Sans+Arabic:wght@400;500;600&display=swap',
};

const code = localeOf(location.pathname);
const html = document.documentElement;
html.lang = code; html.dir = dir(code);
if (FONTS[code] && !document.querySelector(`link[data-font="${code}"]`)) {
  const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FONTS[code]; l.dataset.font = code; document.head.append(l);
}

const load = files[`./locales/${code}.json`];
(code === DEFAULT || !load ? Promise.resolve({}) : load().then(m => m.default)).then(dict => {
  applyLocale(code, dict);
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App basename={code === DEFAULT ? undefined : '/' + code} />
    </StrictMode>
  );
});
