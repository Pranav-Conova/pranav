import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSeo } from '../lib/seo';
import { useLocation, useNavigate } from 'react-router-dom';
import { ScrollTrigger, prefersReduced, markIntroDone, setTransition, transitionTo, scrollToTop } from '../lib/motion';
import { NAV, LINKS, SOCIALS, CONTACT_EMAIL, MENU, UI } from '../data';
import { lang, lp, LOCALES, CODES } from '../i18n';

/* Link that plays the purple page wipe before navigating. `to` is the English path ('/work');
   the router's basename adds the language prefix, and href shows the full localised URL. */
export function TLink({ to, children, onClick, ...rest }) {
  const navigate = useNavigate();
  const ext = /^(https?:|mailto:)/.test(to);
  if (ext) return <a href={to} target={to.startsWith('http') ? '_blank' : undefined} rel="noopener" {...rest}>{children}</a>;
  return (
    <a href={lp(to)} {...rest} onClick={e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault(); onClick?.(e);
      transitionTo(to, navigate);
    }}>{children}</a>
  );
}

/* Pixel curtain, shown once per browser session on the first page load.
   The wordmark is drawn on black, then rebuilt from purple cells that get coarser and zoom in until the
   screen is solid purple, which then fades away. */
const PURPLE = '#6130eb', BLACK = '#000000';
const STEPS = [
  { cols: 88, min: .5 }, { cols: 44, min: .4 }, { cols: 26, min: .3 }, { cols: 16, min: .12 },
  { cols: 12, min: .02 }, { cols: 12, min: .02, zoom: 1.7 }, { cols: 12, min: .02, zoom: 2.6 },
];
const wait = ms => new Promise(r => setTimeout(r, ms));

function makeCurtain(canvas) {
  const g = canvas.getContext('2d');
  let dpr = 1, vw = 0, vh = 0, box = { x: 0, y: 0, w: 0, h: 0 }, mark = null, grids = [], redraw = () => {};
  const build = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); vw = innerWidth; vh = innerHeight;
    canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
    // size the wordmark like a big centred logo
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = '400 100px "Caveat Brush", cursive';
    const tw = probe.measureText('pranav').width || 300, ratio = 135 / tw;
    const w = Math.round(Math.min(vw * (vw < 768 ? .86 : .733), vh * .662 / ratio)), h = Math.round(w * ratio);
    box = { x: Math.round((vw - w) / 2), y: Math.round((vh - h) / 2), w, h };
    const off = document.createElement('canvas'); off.width = w; off.height = h;
    const o = off.getContext('2d', { willReadFrequently: true });
    o.fillStyle = PURPLE; o.textAlign = 'center'; o.textBaseline = 'middle';
    o.font = `400 ${Math.round(100 * w / tw * .98)}px "Caveat Brush", cursive`;
    o.fillText('pranav', w / 2, h / 2);
    mark = off;
    // summed-area table of the wordmark's alpha, so each cell's coverage costs four lookups
    const px = o.getImageData(0, 0, w, h).data, W = w + 1, sat = new Float32Array(W * (h + 1));
    for (let y = 1; y <= h; y++) {
      let row = 0;
      for (let x = 1; x <= w; x++) { row += px[((y - 1) * w + x - 1) * 4 + 3] / 255; sat[y * W + x] = sat[(y - 1) * W + x] + row; }
    }
    const cover = (x0, y0, x1, y1) => {
      const a0 = Math.max(0, Math.min(w, Math.round(x0))), b0 = Math.max(0, Math.min(h, Math.round(y0)));
      const a1 = Math.max(0, Math.min(w, Math.round(x1))), b1 = Math.max(0, Math.min(h, Math.round(y1)));
      if (a1 <= a0 || b1 <= b0) return 0;
      return (sat[b1 * W + a1] - sat[b0 * W + a1] - sat[b1 * W + a0] + sat[b0 * W + a0]) / ((x1 - x0) * (y1 - y0));
    };
    grids = STEPS.map(({ cols, min }) => {
      const size = w / cols, rows = Math.ceil(h / size), cells = [];
      for (let r = -1; r <= rows; r++) for (let c = -1; c <= cols; c++)
        if (cover(c * size, r * size, (c + 1) * size, (r + 1) * size) > min) cells.push([c, r]);
      return { size, cells };
    });
  };
  const fill = col => { g.fillStyle = col; g.fillRect(0, 0, canvas.width, canvas.height); };
  const logo = () => { redraw = logo; fill(BLACK); mark && g.drawImage(mark, box.x * dpr, box.y * dpr, box.w * dpr, box.h * dpr); };
  const step = i => {
    redraw = () => step(i); fill(BLACK); g.fillStyle = PURPLE;
    const z = STEPS[i].zoom ?? 1, { size, cells } = grids[i], cx = vw / 2, cy = vh / 2;
    const X = c => Math.round((cx + (box.x + c * size - cx) * z) * dpr), Y = r => Math.round((cy + (box.y + r * size - cy) * z) * dpr);
    for (const [c, r] of cells) { const x = X(c), y = Y(r); g.fillRect(x, y, X(c + 1) - x, Y(r + 1) - y); }
  };
  const solid = () => { redraw = solid; fill(PURPLE); };
  const onResize = () => { build(); redraw(); };
  return { build, logo, step, solid, onResize };
}

export function PageTransition() {
  const ref = useRef(null), canvasRef = useRef(null);
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const busy = useRef(true);

  // every page change (nav, links, back/forward) starts at the top of the new page,
  // after it has rendered, so a long old page can't leave you near the bottom
  useLayoutEffect(() => {
    if (hash) return;
    scrollToTop();
    const id = requestAnimationFrame(() => { scrollToTop(); ScrollTrigger.refresh(); });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  // plays the cells, floods purple, then fades the curtain out
  const reveal = async (el, c, onCovered) => {
    for (let i = 0; i < STEPS.length; i++) { c.step(i); await wait(100); }
    c.solid(); await wait(240);
    onCovered?.();
    el.classList.add('is-fading'); await wait(1000);
    el.classList.add('is-done'); el.classList.remove('is-fading');
  };

  // first load
  useEffect(() => {
    const el = ref.current;
    // index.html decides before first paint (html.pt-on), so React re-running this effect can't change it
    const show = document.documentElement.classList.contains('pt-on');
    if (!show || prefersReduced()) { el.classList.add('is-done'); busy.current = false; markIntroDone(); return; }
    const c = makeCurtain(canvasRef.current);
    let alive = true;
    addEventListener('resize', c.onResize);
    const font = document.fonts ? document.fonts.load('400 100px "Caveat Brush"') : Promise.resolve();
    font.catch(() => {}).then(async () => {
      if (!alive) return;
      c.build(); c.logo(); el.classList.add('is-canvas');
      await wait(500);
      await reveal(el, c, markIntroDone);
      busy.current = false;
    });
    return () => { alive = false; removeEventListener('resize', c.onResize); };
  }, []);

  // page changes swap straight to the new page at its top, like a normal page load
  useEffect(() => {
    setTransition(path => {
      const [p] = path.split('#');
      if (lp(p) === location.pathname && !path.includes('#')) { scrollToTop(true); return; }
      navigate(path); // the pathname effect above scrolls the new page to its top
    });
    return () => setTransition(null);
  }, [navigate]);

  useSeo();
  return (
    <div className="pt" ref={ref} aria-hidden="true">
      <canvas className="pt__canvas" ref={canvasRef} />
      <span className="pt__logo">pranav</span>
    </div>
  );
}

export function ScrollProgress() {
  const ref = useRef(null);
  useEffect(() => {
    let max = 1, raf = 0;
    const measure = () => { max = Math.max(1, document.documentElement.scrollHeight - innerHeight); draw(); };
    const draw = () => { raf = 0; if (ref.current) ref.current.style.transform = `scaleX(${Math.min(1, scrollY / max)})`; };
    const on = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const ro = new ResizeObserver(measure); ro.observe(document.body); measure();
    addEventListener('scroll', on, { passive: true });
    return () => { removeEventListener('scroll', on); ro.disconnect(); cancelAnimationFrame(raf); };
  }, []);
  return <div id="scroll-progress" ref={ref} />;
}

export function Cursor() {
  const ref = useRef(null);
  useEffect(() => {
    if (!matchMedia('(pointer: fine) and (min-width: 1024px)').matches || prefersReduced()) return;
    const cur = ref.current, root = document.documentElement;
    root.classList.add('cursor-on');
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, raf = 0;
    // follows the pointer; the loop sleeps once the dot has caught up, so an idle page draws nothing
    const move = e => { x = e.clientX; y = e.clientY; cur.removeAttribute('data-hidden'); if (!raf) raf = requestAnimationFrame(loop); };
    const leave = () => cur.setAttribute('data-hidden', '');
    const over = e => {
      const t = e.target.closest('[data-cursor="view"], a, button, select, input, label');
      cur.dataset.state = !t ? '' : t.closest('[data-cursor="view"]') ? 'view' : 'link';
    };
    const loop = () => {
      cx += (x - cx) * .22; cy += (y - cy) * .22;
      if (Math.abs(x - cx) < .1 && Math.abs(y - cy) < .1) { cx = x; cy = y; raf = 0; } else raf = requestAnimationFrame(loop);
      cur.style.transform = `translate(${cx}px,${cy}px)`;
    };
    addEventListener('pointermove', move); document.addEventListener('pointerleave', leave); document.addEventListener('pointerover', over);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf); root.classList.remove('cursor-on');
      removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); document.removeEventListener('pointerover', over);
    };
  }, []);
  return <div className="cursor" ref={ref} aria-hidden="true"><div className="cursor__dot"><span className="cursor__label">{UI.view}</span></div></div>;
}

const GitHubIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.7 1.6.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" /></svg>
);

const Plus = () => <svg className="nav-plus" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path className="v" d="M6 1v10" stroke="currentColor" strokeWidth="1.4" /><path d="M1 6h10" stroke="currentColor" strokeWidth="1.4" /></svg>;
const Arrow = () => <svg className="nav-card-arrow" width="14" height="10" viewBox="0 0 14 10" aria-hidden="true"><path d="M0 5h12M8 1l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>;

/* Language switcher: plain links (a full page load), so every language version is a real,
   crawlable page. `path` is the current page without its language prefix. */
export function LangLinks({ className = '', names = false }) {
  const { pathname } = useLocation();
  return (
    <ul className={'langs ' + className}>
      {CODES.map(c => (
        <li key={c}>
          <a href={lp(pathname, c)} hrefLang={c} lang={c} aria-current={c === lang ? 'true' : undefined} title={LOCALES[c].name}>
            {names ? LOCALES[c].name : c.toUpperCase()}
          </a>
        </li>
      ))}
    </ul>
  );
}

function LangMenu() {
  const ref = useRef(null);
  const { pathname } = useLocation();
  useEffect(() => { if (ref.current) ref.current.open = false; }, [pathname]);
  useEffect(() => {
    const out = e => { if (ref.current?.open && !ref.current.contains(e.target)) ref.current.open = false; };
    document.addEventListener('pointerdown', out);
    return () => document.removeEventListener('pointerdown', out);
  }, []);
  return (
    <details className="lang-menu" ref={ref}>
      <summary aria-label={UI.language + ': ' + LOCALES[lang].name}>{lang.toUpperCase()}</summary>
      <LangLinks className="lang-menu__list" names />
    </details>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const timer = useRef(0), nav = useRef(null);
  const { pathname } = useLocation();
  const canHover = () => matchMedia('(hover: hover) and (pointer: fine) and (min-width: 64rem)').matches;
  // opens when the pointer reaches "Services", stays while it is over the trigger or the panel,
  // and closes 180ms after it leaves both
  const enter = isTrigger => () => { if (!canHover()) return; clearTimeout(timer.current); if (isTrigger) setMenu(true); };
  const leave = () => { if (!canHover() || !menu) return; timer.current = setTimeout(() => setMenu(false), 180); };
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => { setMenu(false); }, [pathname]);
  useEffect(() => {
    if (!menu) return;
    const key = e => { if (e.key === 'Escape') setMenu(false); };
    const out = e => { if (e.relatedTarget && !nav.current?.contains(e.relatedTarget)) setMenu(false); };
    document.addEventListener('keydown', key); nav.current?.addEventListener('focusout', out);
    const el = nav.current;
    return () => { document.removeEventListener('keydown', key); el?.removeEventListener('focusout', out); };
  }, [menu]);
  // hide on scroll down (6px threshold), show on scroll up or at the very top
  const [hidden, setHidden] = useState(false), [over, setOver] = useState('');
  useEffect(() => {
    const el = nav.current, bar = el.querySelector('.nav-bar');
    let last = scrollY;
    const lum = rgb => { const [r, g, b] = rgb.map(v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
    // the theme of whatever sits under the middle of the bar: an explicit data-nav-theme, or the first opaque background
    const themeUnder = () => {
      const y = bar.offsetHeight / 2;
      let n = document.elementsFromPoint(innerWidth / 2, y).find(x => !el.contains(x));
      for (; n; n = n.parentElement) {
        const t = n.dataset?.navTheme; if (t === 'dark' || t === 'light') return t;
        const m = getComputedStyle(n).backgroundColor.match(/[\d.]+/g)?.map(Number);
        if (m && m.length >= 3 && !((m[3] ?? 1) < .5)) return lum(m.slice(0, 3)) > .4 ? 'light' : 'dark';
      }
      return '';
    };
    let isHidden = scrollY > 0;
    let raf = 0;
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(check); };
    const check = () => {
      raf = 0;
      const y = Math.max(0, scrollY);
      if (y === 0) isHidden = false;
      else if (Math.abs(y - last) >= 6) isHidden = y > last;
      else return update();
      last = y; setHidden(isHidden); if (isHidden) setMenu(false);
      update();
    };
    // colour probe at most every 100ms, with a trailing call so the final position is always checked
    let lastProbe = 0, probeT = 0;
    const update = () => {
      if (scrollY <= 0) return setOver('');
      if (isHidden) return;
      const now = performance.now();
      if (now - lastProbe < 100) { clearTimeout(probeT); probeT = setTimeout(update, 100); return; }
      lastProbe = now; setOver(themeUnder());
    };
    setHidden(isHidden); update();
    const focus = () => { isHidden = false; setHidden(false); update(); };
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', update, { passive: true });
    el.addEventListener('focusin', focus);
    return () => { removeEventListener('scroll', onScroll); removeEventListener('resize', update); el.removeEventListener('focusin', focus); cancelAnimationFrame(raf); clearTimeout(probeT); };
  }, []);
  useEffect(() => { requestAnimationFrame(() => { if (scrollY <= 0) setOver(''); }); }, [pathname]);
  const close = () => setMenu(false);
  return (
    <>
      <header className="site-nav" id="top" ref={nav} data-submenu-open={menu ? '' : undefined} data-hidden={hidden && !open ? '' : undefined} data-over={over || undefined}>
        <div className="nav-scrim" onClick={close} aria-hidden="true" />
        <div className="nav-bar"><div className="wrap nav">
          <TLink to="/" className="logo" aria-label={UI.homeAria}>pranav</TLink>
          <ul className="nav__links">
            {NAV.map(([l, h]) => (
              <li key={h}>
                {h === '/services'
                  ? <TLink to={h} className="nav-trigger" aria-expanded={menu} aria-controls="nav-submenu"
                      onPointerEnter={enter(true)} onPointerLeave={leave}
                      onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === ' ') { e.preventDefault(); setMenu(true); } }}>{l} <Plus /></TLink>
                  : <TLink to={h}>{l}</TLink>}
              </li>
            ))}
            <li><a className="gh" href={LINKS.github} target="_blank" rel="noopener"><GitHubIcon /> GitHub</a></li>
            <li><LangMenu /></li>
          </ul>
          <button className="burger" aria-label={UI.openMenu} onClick={() => setOpen(true)}>{UI.menu}</button>
        </div></div>
        <div id="nav-submenu" className="nav-submenu" inert={!menu} onPointerEnter={enter(false)} onPointerLeave={leave} onClick={e => e.target.closest('a') && close()}>
          <div className="nav-panel">
            <div className="nav-col">
              {MENU.services.map(s => (
                <TLink key={s.slug} to={'/services#' + s.slug} className="nav-dest">
                  <span className="nav-dest__ic">{s.ic}</span>
                  <span className="nav-dest__txt"><b>{s.name}</b><span className="nav-sub">{s.sub}</span></span>
                </TLink>
              ))}
              <div className="nav-chips">
                <p>{UI.exploreBy}</p>
                <ul>{MENU.chips.map(([l, s]) => <li key={l}><TLink to={'/services#' + s} className="nav-chip">{l}</TLink></li>)}</ul>
              </div>
            </div>
            {MENU.cards.map(c => (
              <TLink key={c.to} to={c.to} className="nav-card" style={{ background: c.bg, color: c.fg }}>
                <span className={'nav-float' + (c.late ? ' nav-float--late' : '')} aria-hidden="true">{c.float}</span>
                <span className="nav-card__txt">
                  <b>{c.title}</b>
                  <span className="nav-card__text">{c.text}</span>
                  <span className="nav-card-link">{c.link} <Arrow /></span>
                </span>
              </TLink>
            ))}
          </div>
        </div>
      </header>
      <nav className={'mnav' + (open ? ' open' : '')} aria-label={UI.mobileNav}>
        <button className="close" onClick={() => setOpen(false)}>{UI.close}</button>
        <TLink to="/" onClick={() => setOpen(false)}>{UI.home}</TLink>
        {NAV.map(([l, h]) => <TLink key={h} to={h} onClick={() => setOpen(false)}>{l}</TLink>)}
        <div className="mnav__lang">
          <p className="mnav__lang-label">{UI.language}</p>
          <LangLinks className="mnav__langs" />
        </div>
      </nav>
    </>
  );
}

/* "Let's talk" pill: always visible, hides when the contact letter is on screen. */
export function FloatCta() {
  const [hidden, setHidden] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => {
    setHidden(false);
    const c = document.getElementById('contact-letter');
    if (!c) return;
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), { rootMargin: '0px 0px -10% 0px' });
    io.observe(c);
    return () => io.disconnect();
  }, [pathname]);
  return <TLink to="/contact" className="btn btn--white float-cta" data-hidden={hidden ? '' : undefined}>{UI.letsTalk}</TLink>;
}

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap foot">
        <div className="foot__left">
          <h2 className="foot__h">{UI.footer.title}</h2>
          <p className="foot__intro">{UI.footer.intro}</p>
          <a className="foot__mail" href={'mailto:' + CONTACT_EMAIL}><span>{UI.footer.emailMe}</span><span className="flip">→</span></a>
          <p className="foot__copy">© {new Date().getFullYear()} Pranav T</p>
        </div>
        <div>
          <h2 className="foot__h">{UI.footer.contact}</h2>
          <ul><li><a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a></li><li><TLink to="/contact">{UI.footer.start}</TLink></li></ul>
          <h2 className="foot__h">{UI.footer.socials}</h2>
          <ul>{SOCIALS.map(([name, url]) => <li key={name}><a href={url} target="_blank" rel="me noopener">{name}</a></li>)}</ul>
        </div>
        <div>
          <h2 className="foot__h">{UI.footer.sitemap}</h2>
          <ul><li><TLink to="/">{UI.home}</TLink></li>{NAV.map(([l, h]) => <li key={h}><TLink to={h}>{l}</TLink></li>)}</ul>
          <h2 className="foot__h">{UI.language}</h2>
          <LangLinks className="foot__langs" names />
        </div>
      </div>
    </footer>
  );
}
