# Pranav T — portfolio

React 19 + Vite + GSAP (ScrollTrigger, `@gsap/react`) + react-router.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/ (then prerenders every page for SEO)
```

## Pages

| Route | File | Contents |
| --- | --- | --- |
| `/` | `src/pages/Home.jsx` | Hero, reel, intro, services, 4 projects, FAQ, statement, promises, notes, contact |
| `/work` | `src/pages/Work.jsx` | Every project |
| `/services` | `src/pages/Services.jsx` | Services accordion, one section per service (`/services#craft`, `#code`, `#automate`, `#shield`), process, FAQ |
| `/about` | `src/pages/About.jsx` | Portrait, bio, stack, stats, process, promises |
| `/insights` | `src/pages/Insights.jsx` | Write-ups that link to the GitHub repos |
| `/contact` | `src/pages/Contact.jsx` | Contact letter, FAQ |

Routes are declared in `src/App.jsx`. Internal links use `TLink` (in `Chrome.jsx`). The pixel intro plays once per browser session.

After a minute without input (desktop only) a screensaver starts: a pixel "pranav" bounces around a black screen. Typing "pranav" or long-pressing the footer copyright also starts it; any input closes it (`src/lib/screensaver.js`).

## Edit content

Everything you'd change lives in `src/data.js`:

- `SITE.url`: your real domain. It is a placeholder now, and the build warns until you change it. Used for canonical links, social tags and `sitemap.xml`.
- `PAGES`: each page's title and meta description.
- `CONTACT_EMAIL`: where the contact letter is sent. It is currently a placeholder.
- `FAQ`: the "Where are you based?" answer.
- `PROJECTS`: each project's screenshot (`img`) and hover preview (`preview`) live in `public/work/`.
- `SERVICES`, `INSIGHTS`, `PROMISES`, `ABOUT`, `STACK`, `HERO_PHRASES`, `NAV`.

## Where the motion lives

| Effect | File |
| --- | --- |
| Pixel intro, Services hover menu, cursor, nav, scroll bar, favicon cycle, floating CTA, footer | `src/components/Chrome.jsx` |
| Hero letter rotator and icon pop, pinned reel, services accordion, work rows, FAQ, statement, promise fan, contact letter | `src/components/Blocks.jsx` |
| `.reveal-text` / `.fade-up` scroll reveals, `.fit-title` full-width titles, intro and transition hooks | `src/lib/motion.js` |

## SEO

`npm run build` runs `scripts/prerender.mjs` after Vite. For every route it writes `dist/<route>/index.html` with its own title, description, canonical link, Open Graph and Twitter tags, JSON-LD (Person, ProfessionalService, FAQ, projects, breadcrumbs) and a plain-text snapshot of the page for crawlers. It also writes `sitemap.xml`, `robots.txt` and `404.html`. The share image is `public/og-image.jpg` (1200×630). In the browser, `src/lib/seo.js` keeps the head tags in step with the route.

## Deploy

`npm run build`, then upload `dist/` to any static host.

The site uses real URLs (`/work`, `/about` and so on), so the host must serve `index.html` for every path:

- Netlify uses `public/_redirects`.
- Vercel uses `vercel.json`.
- Cloudflare Pages handles this automatically.
- GitHub Pages needs a copy of `index.html` saved as `404.html`.
