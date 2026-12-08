import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, ScrollTrigger, prefersReduced, onIntroDone } from '../lib/motion';
import { TLink } from './Chrome';
import { ARTICLES, articleUrl, articleImage, readMinutes } from '../articles';
import {
  HERO_PHRASES, COPY, SERVICES, PROJECTS, FAQ, PROMISES, NEEDS, LINKS, CONTACT_EMAIL, projectLink, UI, REEL_SCENES,
} from '../data';
import { lang, LOCALES, fmt, tokens } from '../i18n';

// a line of text with | line breaks
const lines = (s, br = <br />) => s.split('|').flatMap((l, i) => (i ? [<span key={'b' + i}>{br}</span>, l] : [l]));

const rnd = (i, n, k) => { const s = Math.sin((i * 3.7 + n * .31 + k * 17.3) * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- Mock: my own drawn "screen" for a project (no stock photos) ---------- */
export function Mock({ bg, screen, ink, big, glyph, phone }) {
  return (
    <div className={'mock' + (phone ? ' mock--phone' : '')} style={{ background: bg }}>
      <div className="mock__window">
        <div className="mock__bar"><i /><i /><i /></div>
        <div className="mock__screen" style={{ background: screen, color: ink }}>
          <div className="mock__lines"><i style={{ width: '5rem' }} /><i style={{ width: '3.2rem' }} /><i style={{ width: '4.1rem' }} /></div>
          {big && <span className="mock__big">{big}</span>}
          <span className="mock__glyph">{glyph}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- HERO: centred rotating headline, letters rise, sticker pops and nearby letters dip ---------- */
export function Hero() {
  const root = useRef(null), rotator = useRef(null), box = useRef(null);
  useGSAP((ctx, contextSafe) => {
    const el = rotator.current, ic = box.current;
    let chars = [], alive = true, idx = 0, side = 1, nearest = 0;
    // the sticker box is placed by CSS from --icon-x/--icon-y (px at 1440 wide, from the headline's bottom centre)
    const show = p => {
      ic.style.setProperty('--icon-x', p.spot.x); ic.style.setProperty('--icon-y', p.spot.y);
      ic.querySelectorAll('.hero-icon').forEach(i => i.toggleAttribute('data-active', i.dataset.icon === p.icon));
      el.style.setProperty('--line-w', p.width);
    };
    if (prefersReduced()) { el.textContent = HERO_PHRASES[0].text; show(HERO_PHRASES[0]); gsap.set(ic, { opacity: 1 }); return; }

    const split = text => {
      el.textContent = ''; const out = [];
      const whole = LOCALES[lang].words; // Arabic letters join and Hindi carries marks: animate whole words there
      text.split(' ').forEach((word, wi, arr) => {
        const w = document.createElement('span'); w.style.cssText = 'display:inline-block;white-space:nowrap';
        for (const ch of whole ? [word] : word) {
          const clip = document.createElement('span');
          clip.style.cssText = 'display:inline-block;clip-path:inset(-0.15em -0.5em -0.37em);vertical-align:top;padding-bottom:.16em;margin-bottom:-.16em';
          const c = document.createElement('span');
          c.style.cssText = 'display:inline-block;transform-origin:50% 100%;will-change:transform';
          c.textContent = ch; clip.appendChild(c); w.appendChild(clip); out.push(c);
        }
        el.appendChild(w); if (wi < arr.length - 1) el.appendChild(document.createTextNode(' '));
      });
      return out;
    };
    const inEase = 'cubic-bezier(.17,1,.32,1)', outEase = 'cubic-bezier(.55,0,.95,.38)';
    const IN_STEP = .034, IN_JIT = .128, OUT_STEP = .014, OUT_JIT = .052, HOLD = 2.4, GAP = .18;
    const delaysFor = (n, step, jit, k) => Array.from({ length: n }, (_, i) => i * step + rnd(i, n, k) * jit);
    // sticker pops in next to the letter closest to it: it rises from below (or drops from above) and those letters dip
    const pop = delays => {
      gsap.killTweensOf(ic); gsap.set(ic, { clearProps: 'transform' });
      const r = ic.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, reach = r.width * 1.3;
      let best = Infinity;
      const weights = chars.map((c, i) => {
        const b = c.parentElement.getBoundingClientRect(), d = Math.hypot(b.left + b.width / 2 - cx, b.top + b.height / 2 - cy);
        if (d < best) { best = d; nearest = i; }
        return Math.max(0, 1 - d / reach);
      });
      const hr = el.getBoundingClientRect(); side = cy > hr.top + hr.height / 2 ? 1 : -1;
      const at = (delays[nearest] ?? 0) + .12;
      gsap.fromTo(ic, { yPercent: side * 70, rotation: side * 14, scale: .7 }, { yPercent: 0, rotation: 0, scale: 1, duration: .7, ease: 'back.out(2.2)', delay: at });
      gsap.fromTo(ic, { opacity: 0 }, { opacity: 1, duration: .18, ease: 'none', delay: at });
      gsap.to(ic, { rotation: 1.6, duration: 1.1, ease: 'sine.inOut', delay: at + .7,
        onComplete: () => gsap.fromTo(ic, { rotation: 1.6 }, { rotation: -1.6, duration: 2.2, ease: 'sine.inOut', repeat: -1, yoyo: true }) });
      const fs = parseFloat(getComputedStyle(el).fontSize) || 0, dipAt = at + .2;
      chars.forEach((c, i) => {
        const dip = weights[i] * .12 * fs; if (dip < .5) return;
        gsap.to(c, { y: dip, duration: .1, ease: 'power2.out', delay: dipAt });
        gsap.to(c, { y: 0, duration: .9, ease: 'elastic.out(1, 0.35)', delay: dipAt + .1 });
      });
    };
    const letters = p => LOCALES[lang].words ? p.text.split(' ').length * 3 : p.text.replace(/\s/g, '').length;
    const enter = p => {
      show(p);
      chars = split(p.text);
      const n = chars.length, delays = delaysFor(n, IN_STEP, IN_JIT, 1);
      chars.forEach((c, i) => gsap.fromTo(c, { yPercent: 190, rotation: (rnd(i, n, 2) * 2 - 1) * 2.4 },
        { yPercent: 0, rotation: 0, duration: .75 + .55 * rnd(i, n, 3), ease: inEase, delay: delays[i] }));
      pop(delays);
      return letters(p) * IN_STEP + IN_JIT + .9 + HOLD;
    };
    const leave = p => {
      const n = chars.length, delays = delaysFor(n, OUT_STEP, OUT_JIT, 4);
      gsap.to(ic, { yPercent: side * 70 * .6, rotation: -side * 14 * .5, scale: .7, opacity: 0, duration: .32, ease: outEase, delay: delays[nearest] ?? 0, overwrite: true });
      chars.forEach((c, i) => gsap.to(c, { yPercent: 190, duration: .22 + .18 * rnd(i, n, 4), ease: outEase, delay: delays[i], overwrite: true }));
      return letters(p) * OUT_STEP + OUT_JIT + .4 + GAP;
    };
    // off screen: no new phrase starts and the sticker's idle wobble pauses; both pick up again on return
    let visible = true, waiting = false;
    const io = new IntersectionObserver(contextSafe(([e]) => {
      visible = e.isIntersecting;
      gsap.getTweensOf(ic).forEach(t => visible ? t.resume() : t.pause());
      if (visible && waiting) { waiting = false; cycle(); }
    }));
    io.observe(root.current);
    const cycle = () => {
      if (!alive) return;
      if (!visible) { waiting = true; return; }
      const p = HERO_PHRASES[idx], hold = enter(p);
      gsap.delayedCall(hold, () => { if (!alive) return; const out = leave(p); idx = (idx + 1) % HERO_PHRASES.length; gsap.delayedCall(out, cycle); });
    };
    el.textContent = '';
    const off = onIntroDone(contextSafe(() => gsap.delayedCall(.15, cycle)));
    return () => { alive = false; off(); io.disconnect(); };
  }, { scope: root });

  const first = HERO_PHRASES[0];
  return (
    <section className="hero wrap" ref={root}>
      <h1 className="sr-only">{UI.heroH1}</h1>
      <div className="hero-heading" aria-hidden="true">
        <span id="hero-rotator" ref={rotator} style={{ '--line-w': first.width }}>{first.text}</span>
        <div className="hero-icons" ref={box} style={{ '--icon-x': first.spot.x, '--icon-y': first.spot.y }}>
          {HERO_PHRASES.map(p => (
            <span key={p.icon} className="hero-icon" data-icon={p.icon} data-active={p === first ? '' : undefined} style={{ rotate: (p.tilt ?? 0) + 'deg' }}>{p.icon}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- REEL: grows while entering, pins and fills the viewport, then plays a cut-edited showreel ---------- */
export function Reel() {
  const section = useRef(null);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(false);
  useGSAP(() => {
    const s = section.current.querySelector('.reel-stage'), box = s.querySelector('[data-reel]');
    const veil = box.querySelector('.reel-veil'), cue = box.querySelector('.reel-cue'), inner = box.querySelector('.reel__inner');
    let started = false;
    const start = () => {
      if (started) return; started = true; setPlaying(true);
      if (prefersReduced()) { box.classList.add('is-started'); return; }
      gsap.timeline({ onComplete: () => box.classList.add('is-started') })
        .to(cue, { scale: .4, opacity: 0, duration: .45, ease: 'back.in(2)' }, 0)
        .to(veil, { opacity: 0, duration: .7, ease: 'power2.out' }, .1)
        .fromTo(inner, { scale: 1.12 }, { scale: 1, duration: 1.4, ease: 'power3.out' }, .1);
    };
    box.addEventListener('click', start);
    // plays once at least 30% of it is on screen
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && e.intersectionRatio >= .3) start(); }, { threshold: [0, .3] });
    io.observe(box);
    // grows from a smaller frame to the content width as it scrolls in (never full screen);
    // full size once its top reaches 40% down the viewport.
    // The box scales up while .reel__frame scales by the inverse, so the content keeps its real size
    // and the edges reveal it. Transforms only: the compositor does it, no paint or layout per frame.
    if (!prefersReduced()) {
      const frame = box.querySelector('.reel__frame');
      const mm = gsap.matchMedia();
      mm.add({ desk: '(min-width: 1024px)', mob: '(max-width: 1023.98px)' }, ({ conditions }) => {
        const p = { s: conditions.desk ? .55 : .7 }; // starting size
        const draw = () => { box.style.transform = `scale(${p.s})`; frame.style.transform = `scale(${1 / p.s})`; };
        draw();
        gsap.to(p, { s: 1, ease: 'none', onUpdate: draw,
          scrollTrigger: { trigger: s, start: 'top bottom', end: 'top 40%', scrub: .3 } });
        return () => { box.style.transform = frame.style.transform = ''; };
      });
    }
    return () => { box.removeEventListener('click', start); io.disconnect(); };
  }, { scope: section });

  // the showreel itself: hard cuts between project scenes, like an edited video
  useEffect(() => {
    if (!playing || prefersReduced()) return;
    const id = setInterval(() => setScene(i => (i + 1) % REEL_SCENES.length), 1100);
    return () => clearInterval(id);
  }, [playing]);

  return (
    <section className="reel-section wrap" ref={section}>
      <div className="reel-stage">
        <div className="reel" data-reel data-cursor="view">
          <div className="reel__frame">
          <div className="reel__inner">
            {REEL_SCENES.map((p, i) => (
              <div className={'reel__scene' + (i === scene ? ' is-on' : '')} key={p.title} style={{ background: p.bg, color: p.ink }} aria-hidden={i !== scene}>
                <span className="reel__word">{p.big}</span>
                <span className="reel__glyph">{p.glyph}</span>
                <span className="reel__cap">{p.title}</span>
              </div>
            ))}
          </div>
          <div className="reel-veil" />
          <span className="reel-cue" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3.5v17l15-8.5z" /></svg></span>
          </div>
        </div>
      </div>
    </section>
  );
}


/* ---------- INTRO: statement left, sticker composition right ---------- */
export function Intro() {
  const art = useRef(null), text = useRef(null);
  // words light up one after another as the paragraph scrolls through the viewport
  useGSAP(() => {
    gsap.fromTo(text.current.querySelectorAll('.word'), { opacity: .15 }, { opacity: 1, ease: 'none', stagger: 1,
      scrollTrigger: { trigger: text.current, start: 'top 90%', end: 'top 40%', scrub: .3 } });
  }, { scope: text });
  useGSAP(() => {
    gsap.utils.toArray('span', art.current).forEach((s, i) => gsap.to(s, {
      y: () => gsap.utils.random(-14, 14), rotation: () => gsap.utils.random(-8, 8), duration: gsap.utils.random(3, 5), ease: 'sine.inOut', repeat: -1, yoyo: true, delay: i * .3 }));
  }, { scope: art });
  return (
    <section className="intro wrap" ref={text}>
      <div className="intro__grid">
        <p className="intro__text word-reveal">{COPY.intro.split(' ').map((w, i) => <span className="word" key={i}>{w}&nbsp;</span>)}</p>
        <div className="intro__art fade-up" ref={art} aria-hidden="true">
          <span style={{ fontSize: '9rem', left: '14%', top: '30%' }}>💻</span>
          <span style={{ fontSize: '4.5rem', left: '8%', top: '8%' }}>🌸</span>
          <span style={{ fontSize: '4rem', left: '58%', top: '4%' }}>🌼</span>
          <span style={{ fontSize: '3.4rem', left: '70%', top: '36%' }}>⚡</span>
          <span style={{ fontSize: '3rem', left: '0%', top: '52%' }}>✨</span>
        </div>
      </div>
    </section>
  );
}

/* ---------- SERVICES: hover-expanding pill accordion ---------- */
export function ServicesAcc({ label = UI.whatIDo, start = 1 }) {
  const acc = useRef(null);
  useGSAP(() => {
    const el = acc.current;
    const items = [...el.querySelectorAll(':scope > .acc-item')].map(item => ({
      item, trigger: item.querySelector('.acc-trigger'), panel: item.querySelector('.acc-panel'),
      body: item.querySelector('.acc-body'), tab: item.querySelector('.acc-tab'), bits: item.querySelectorAll('.acc-reveal') }));
    const C = { collapsed: 95, collapsedH: 400, height: 480, gap: 10, radius: 20, bp: 1024, dur: .75, ease: 'power3.inOut', stagger: .05 };
    const reduced = prefersReduced();
    let mode = '', open = start, openW = 0, rem = 1;
    const measure = () => {
      rem = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
      openW = el.clientWidth - (items.length - 1) * (C.collapsed + C.gap) * rem;
      el.style.gap = C.gap * rem + 'px'; el.style.height = C.height * rem + 'px';
      items.forEach(({ body }) => body.style.width = openW + 'px');
    };
    const go = (idx, instant) => {
      open = idx; const d = instant || reduced ? 0 : C.dur;
      items.forEach(({ item, trigger, panel, tab, bits }, i) => {
        const on = i === open;
        trigger.setAttribute('aria-expanded', on); item.toggleAttribute('data-open', on); panel.inert = !on;
        if (mode === 'row') {
          gsap.to(item, { width: on ? openW : C.collapsed * rem, height: (on ? C.height : C.collapsedH) * rem,
            borderRadius: (on ? C.radius : C.collapsed / 2) * rem, duration: d, ease: C.ease, overwrite: true });
          gsap.to(tab, { opacity: on ? 0 : 1, duration: d * .5, delay: on ? 0 : d * .4, ease: 'power2.out', overwrite: true });
        } else gsap.to(panel, { height: on ? 'auto' : 0, duration: d * .8, ease: 'power3.inOut', overwrite: true });
        gsap.to(bits, { autoAlpha: on ? 1 : 0, y: on ? 0 : 14, duration: d * .8, delay: on ? d * .35 : 0, stagger: on ? C.stagger : 0, ease: 'power2.out', overwrite: true });
      });
      clips();
    };
    // only the open panel's meme clip plays, and only while the section is on screen
    const clips = () => items.forEach(({ item }, i) => { const v = item.querySelector('video'); if (v) { if (i === open && seen) v.play().catch(() => {}); else v.pause(); } });
    let seen = false;
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; clips(); }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(el);
    const setup = () => {
      items.forEach(({ item, panel, body, tab, bits }) => {
        gsap.killTweensOf([item, panel, tab, ...bits]);
        gsap.set(item, { clearProps: 'width,height,borderRadius' }); gsap.set(panel, { clearProps: 'height' }); gsap.set(body, { clearProps: 'width' });
      });
      mode = innerWidth >= C.bp ? 'row' : 'stack'; el.dataset.mode = mode;
      if (mode === 'row') measure(); else { el.style.removeProperty('gap'); el.style.removeProperty('height'); if (open < 0) open = start; }
      go(open, true);
    };
    const offs = [], on = (t, ev, fn) => { t.addEventListener(ev, fn); offs.push(() => t.removeEventListener(ev, fn)); };
    items.forEach(({ item, trigger }, i) => {
      on(trigger, 'click', () => mode === 'stack' ? go(i === open ? -1 : i) : i !== open && go(i));
      on(item, 'pointerenter', e => { if (mode === 'row' && e.pointerType === 'mouse' && i !== open) go(i); });
      on(trigger, 'focus', () => { if (mode === 'row' && i !== open) go(i); });
    });
    let lastW = innerWidth;
    on(window, 'resize', () => {
      if (innerWidth === lastW) return; lastW = innerWidth;
      const m = innerWidth >= C.bp ? 'row' : 'stack';
      if (m !== mode) setup(); else if (mode === 'row') { measure(); go(open, true); }
    });
    setup();
    return () => { offs.forEach(f => f()); io.disconnect(); };
  }, { scope: acc });

  return (
    <section className="services wrap" id="services">
      <h2 className="label fade-up">{label}</h2>
      <div className="acc" ref={acc}>
        {SERVICES.map(s => (
          <div className="acc-item" style={{ '--acc-bg': s.bg, '--acc-border': s.bg === '#ffffff' ? '#d9d9d9' : 'transparent' }} key={s.name}>
            <h3 className="acc-heading">
              <button className="acc-trigger" id={'acc-t-' + s.slug} aria-expanded="false" aria-controls={'acc-p-' + s.slug}>
                <span className="acc-tab">{s.name}</span><span className="acc-sign" aria-hidden="true" />
              </button>
            </h3>
            <div className="acc-panel" id={'acc-p-' + s.slug} role="region" aria-labelledby={'acc-t-' + s.slug}>
              <div className="acc-body">
                <p className="acc-title acc-reveal" aria-hidden="true">{s.name}</p>
                <p className="acc-text acc-reveal">{s.text}</p>
                <TLink to={'/services#' + s.slug} className="btn btn--black acc-cta acc-reveal">{fmt(UI.seeService, { name: s.name })}</TLink>
                {/* a looping meme clip (like a GIF) when the service has one; otherwise the two-panel emoji meme */}
                {s.gif ? (
                  <div className="acc-media acc-gif acc-reveal">
                    <video src={s.gif} poster={s.gif.replace(/\.mp4$/, '.webp')} style={s.gifFit ? { objectFit: s.gifFit } : undefined} muted loop playsInline preload="none" aria-label={s.gifAlt} />
                  </div>
                ) : <figure className="acc-media meme acc-reveal" style={{ '--meme-bg': s.mockBg }}>
                  {s.meme.map(([ic, cap], i) => (
                    <div className={'meme__row' + (i ? ' meme__row--yes' : '')} key={cap}>
                      <span className="meme__ic" aria-hidden="true"><span>{ic}</span></span>
                      <p className="meme__cap"><span className="sr-only">{i ? UI.yes : UI.no}</span>{cap}</p>
                    </div>
                  ))}
                </figure>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- WORK: fitted giant title, sticky label, image + info rows ---------- */
export function WorkCases({ items = PROJECTS.slice(0, 3), label = UI.results, title = UI.goodWork, more = true }) {
  // the popup's video plays while the row is hovered, and pauses once the popup has faded out
  const timers = useRef(new Map());
  const hover = on => e => {
    const v = e.currentTarget.querySelector('.case__reel video'); if (!v) return;
    clearTimeout(timers.current.get(v));
    if (on) v.play().catch(() => {});
    else timers.current.set(v, setTimeout(() => { v.pause(); v.currentTime = 0; }, 700));
  };
  return (
    <section className="work wrap" id="work">
      {title && <h2 className="fit-title reveal-text">{title}</h2>}
      <div className="work-list">
        {title ? <p className="label case__label">{label}</p> : <h2 className="label case__label">{label}</h2>}
        <div>
          {items.map((p, i) => (
            <article className="case fade-up" key={p.slug} id={p.slug} onPointerEnter={hover(true)} onPointerLeave={hover(false)} onFocus={hover(true)} onBlur={hover(false)}>
              <div className="case__media">
                <img className="case__shot" src={p.cover || p.img} alt={p.cover ? p.coverAlt : p.alt} width="1200" height="690" loading="lazy" decoding="async" />
                <span className="case__veil" aria-hidden="true" />
                {(p.video || p.preview) && (
                  <span className={'case__reel' + (p.video ? ' case__reel--video' : p.previewStill ? ' case__reel--still' : '')} aria-hidden="true">
                    {p.video
                      ? <video src={p.video} poster={p.img} muted loop playsInline preload="metadata" />
                      : <img src={p.preview} alt={p.previewAlt} loading="lazy" decoding="async" />}
                  </span>
                )}
              </div>
              <div className="case__info">
                <p className="case__num"><span className="sr-only">{UI.project}</span>{i + 1}/{items.length}</p>
                <div className="case__text">
                  <h3><a className="case__link" href={projectLink(p)} target="_blank" rel="noopener" data-cursor="view">{p.title}</a></h3>
                  <p className="case__desc">{p.text}</p>
                  <ul className="case__tags">{p.tags.map(t => <li key={t}>{t}</li>)}</ul>
                </div>
                {p.metric && <div className="metric"><b>{p.metric[0]}</b><span>{p.metric[1]}</span></div>}
              </div>
            </article>
          ))}
          {more && <TLink to="/work" className="btn btn--lime fade-up">{UI.seeAll}</TLink>}
        </div>
      </div>
    </section>
  );
}

/* ---------- FAQ ---------- */
export function Faq() {
  const [open, setOpen] = useState(-1);
  useEffect(() => { const t = setTimeout(() => ScrollTrigger.refresh(), 520); return () => clearTimeout(t); }, [open]);
  return (
    <section className="faq wrap" id="faq">
      <div className="faq__aside">
        <div className="faq__media fade-up"><Mock bg="#1c2f5b" screen="#eef1f7" ink="#6130eb" glyph="📊" /></div>
        <p className="fade-up">{UI.faq.aside}</p>
        <TLink to="/contact" className="btn btn--lime fade-up">{UI.faq.button}</TLink>
      </div>
      <div>
        <h2 className="faq__title reveal-text">{lines(UI.faq.title)}</h2>
        <div className="fade-up">
          {FAQ.map(([q, a], i) => (
            <div className={'faq__item' + (open === i ? ' is-open' : '')} key={q}>
              <button className="faq__trigger" aria-expanded={open === i} aria-controls={'faq-' + i} onClick={() => setOpen(open === i ? -1 : i)}>{q}<span className="pm" /></button>
              <div className="faq__panel" id={'faq-' + i} role="region"><div><p>{a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- STATEMENT ---------- */
export function Statement() {
  return (
    <section className="statement wrap">
      <div className="statement__inner">
        <h2 className="statement__title">
          <span className="statement__line reveal-text">{UI.statement.line1}</span>
          <span className="statement__line statement__line--fire reveal-text">
            <span>{UI.statement.just}</span><span className="statement__fire" aria-hidden="true">🔥</span><span>{UI.statement.shipped}</span>
          </span>
        </h2>
        <p className="statement__text fade-up">{UI.statement.text}</p>
      </div>
    </section>
  );
}

/* ---------- FAN: overlapping cards; the one under the pointer opens and its neighbours make room ---------- */
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export function Fan() {
  const list = useRef(null);
  useEffect(() => {
    const ul = list.current, cards = [...ul.children], n = cards.length, mq = matchMedia('(min-width: 1024px)');
    let w = 22.1, gap = 1.8, min = 1.6, over = 4, step = 0, open = -1;
    const measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, k = Math.min(1, 82 * rem / (ul.clientWidth || 1));
      w = 22.1 * k; gap = 1.8 * k; min = 1.6 * k; over = 4 * k; step = (100 - w) / (n - 1);
    };
    const home = i => i * step;
    const layout = e => {
      open = e;
      const leftEnd = home(e) - gap - w, leftStep = e > 1 ? clamp(leftEnd / (e - 1), min, step) : 0;
      const rightStart = home(e) + w + gap, rest = n - 1 - e, rightStep = rest > 1 ? clamp((100 - w - rightStart) / (rest - 1), min, step) : 0;
      cards.forEach((c, i) => {
        let x = home(i);
        if (e >= 0 && i < e) x = Math.max(-over, leftEnd - (e - 1 - i) * leftStep);
        if (e >= 0 && i > e) x = Math.min(100 - w + over, rightStart + (i - e - 1) * rightStep);
        c.style.setProperty('--x', x.toFixed(3));
        c.classList.toggle('is-open', i === e);
      });
    };
    const pick = ev => {
      if (!mq.matches) return;
      const r = ul.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * 100;
      if (open >= 0 && px >= home(open) && px <= home(open) + w) return;
      const i = clamp(Math.floor(px / step), 0, n - 1);
      if (i !== open) layout(i);
    };
    const leave = ev => { if (ev.pointerType !== 'touch') layout(-1); };
    const reset = () => layout(-1);
    ul.dataset.fan = ''; measure(); layout(-1);
    const ro = new ResizeObserver(() => { measure(); layout(open); }); ro.observe(ul);
    ul.addEventListener('pointermove', pick); ul.addEventListener('pointerdown', pick); ul.addEventListener('pointerleave', leave);
    mq.addEventListener('change', reset);
    return () => { ro.disconnect(); ul.removeEventListener('pointermove', pick); ul.removeEventListener('pointerdown', pick); ul.removeEventListener('pointerleave', leave); mq.removeEventListener('change', reset); };
  }, []);
  return (
    <section className="fan">
      <div className="wrap">
        <header className="fan__head">
          <div className="fan__titles">
            <p className="fan__eyebrow fade-up">{UI.fan.eyebrow}</p>
            <h2 className="fan__title reveal-text">{UI.fan.title}</h2>
          </div>
          <a className="btn btn--lime fade-up" href={LINKS.linkedin} target="_blank" rel="noopener">LinkedIn</a>
        </header>
      </div>
      <div className="fan__wrap">
        <ul className="fan__list" ref={list} aria-label={UI.fan.eyebrow}>
          {PROMISES.map((p, i) => (
            <li className="fan-card fade-up" key={i} tabIndex={0} style={{ '--bg': p.bg, '--fg': p.light ? '#fff' : '#000' }}>
              <figure className="fan-card__inner">
                <blockquote><p>“{p.q}”</p></blockquote>
                <figcaption><span className="ic">{p.ic}</span><span className="meta"><b>{p.who}</b><span>{p.sub}</span></span></figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- LAB: horizontal row of article cards (latest articles) ---------- */
// true for colours where white text reads better than black
const isDark = hex => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 140; };
const LAB_SIZE = [[540, 368], [276, 272], [293, 386], [276, 272], [293, 330], [276, 272]];
export function Lab({ items = ARTICLES }) {
  return (
    <section className="lab">
      <div className="wrap lab__head">
        <div><p className="label fade-up">{UI.lab.label}</p><h2 className="title-xl reveal-text">{UI.lab.title}</h2></div>
        <TLink to="/insights" className="lab__more fade-up">{UI.lab.all} <span className="flip">→</span></TLink>
      </div>
      <div className="lab__row">
        {items.map((a, i) => {
          const [w, h] = LAB_SIZE[i % LAB_SIZE.length];
          return (
            <TLink className="lab-card fade-up" key={a.slug} to={articleUrl(a)} style={{ width: w }} data-cursor="view">
              <div className="media lab-card__media" style={{ height: h, background: a.bg }}><img src={articleImage(a)} alt={a.imageAlt} width="1200" height="1200" loading="lazy" decoding="async" /></div>
              {/* mobile only: a compact tile with the same illustration */}
              <span className="lab-card__tile" style={{ background: `${a.bg} url(${articleImage(a)}) center / contain no-repeat`, color: isDark(a.bg) ? '#fff' : '#000' }} aria-hidden="true"><b>{String(i + 1).padStart(2, '0')}</b></span>
              <div className="lab-card__txt"><h3>{a.title}</h3><small>{a.tags.slice(0, 2).join(' · ')} · {fmt(UI.minRead, { n: readMinutes(a) })}</small></div>
              <span className="lab-card__go flip" aria-hidden="true">→</span>
            </TLink>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- CONTACT LETTER: a letter with blanks. Phones: lime underlined blanks in the sentence's own size.
   Wide screens: lime brackets with a small placeholder; typed text grows to the sentence size. ---------- */
// mirror: an invisible copy of the value (or placeholder) that sizes the blank to its content
// tail: punctuation kept on the same line as its blank
const Blank = ({ children, mirror, tail }) => {
  const b = <span className="blank">{mirror !== undefined && <span className="blank__mirror" aria-hidden="true">{mirror}</span>}{children}</span>;
  return tail ? <span className="blank-keep">{b}{tail}</span> : b;
};
/* "I need ..." picker: a lime button inside the blank that opens a dark list of options.
   Listbox pattern: arrows move, Enter/Space picks, Escape or a click outside closes. */
function NeedPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(value);
  const box = useRef(null), btn = useRef(null), list = useRef(null);
  useEffect(() => {
    if (!open) return;
    setHi(value);
    const out = e => { if (!box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('pointerdown', out);
    requestAnimationFrame(() => list.current?.focus());
    return () => document.removeEventListener('pointerdown', out);
  }, [open, value]);
  const pick = i => { onChange(i); setOpen(false); btn.current?.focus(); };
  const key = e => {
    const n = NEEDS.length;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHi(h => (h + 1) % n); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHi(h => (h - 1 + n) % n); }
    else if (e.key === 'Home') { e.preventDefault(); setHi(0); }
    else if (e.key === 'End') { e.preventDefault(); setHi(n - 1); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(hi); }
    else if (e.key === 'Escape' || e.key === 'Tab') { setOpen(false); if (e.key === 'Escape') btn.current?.focus(); }
  };
  return (
    <span className={'picker' + (open ? ' is-open' : '')} ref={box}>
      <button type="button" className="picker__btn" ref={btn} aria-haspopup="listbox" aria-expanded={open} aria-controls="need-list"
        onClick={() => setOpen(o => !o)} onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); setOpen(true); } }}>
        <span className="picker__value">{NEEDS[value] ?? NEEDS[0]}</span>
        <svg className="picker__caret" viewBox="0 0 12 8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg>
      </button>
      {/* spans, not ul/li: the picker sits inside the letter's <p> */}
      <span className="picker__list" id="need-list" role="listbox" ref={list} tabIndex={-1} hidden={!open}
        aria-activedescendant={'need-' + hi} onKeyDown={key}>
        {NEEDS.map((n, i) => (
          <span key={i} id={'need-' + i} role="option" aria-selected={i === value} className={i === hi ? 'is-hi' : undefined}
            onPointerEnter={() => setHi(i)} onClick={() => pick(i)}>{n}</span>
        ))}
      </span>
    </span>
  );
}

export function ContactLetter({ need, setNeed, bare = false }) {
  const L = UI.letter;
  const [f, setF] = useState({ name: '', nick: '', company: '', role: '', goal: '', phone: '', email: '', website: '', ok: false });
  const [sent, setSent] = useState(false);
  const set = k => e => setF(s => ({ ...s, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  const submit = e => {
    e.preventDefault();
    if (f.website) return; // honeypot
    const v = { ...f, need: NEEDS[need] ?? NEEDS[0] };
    const hi = [fmt(f.company ? L.mailHiCo : L.mailHi, v), f.role && fmt(L.mailRole, v), f.nick && fmt(L.mailNick, v)].filter(Boolean).join(' ');
    const body = [hi, fmt(f.goal ? L.mailNeedWhy : L.mailNeed, v), fmt(f.phone ? L.mailReachPhone : L.mailReach, v)].join('\n\n');
    location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(fmt(L.subject, v))}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  const field = (k, ph, extra = {}) => [<input className="blank__input" size={1} name={k} placeholder={ph} value={f[k]} onChange={set(k)} {...extra} />, f[k] || ph];
  // the sentence is a template, so each language can put the blanks where its grammar needs them
  const blanks = {
    name: field('name', L.yourName, { required: true, autoComplete: 'name' }),
    nick: field('nick', L.yourNick, { autoComplete: 'nickname' }),
    company: field('company', L.yourCompany, { autoComplete: 'organization' }),
    role: field('role', L.yourRole, { autoComplete: 'organization-title' }),
    need: [<NeedPicker value={need} onChange={setNeed} />],
    goal: field('goal', L.yourGoal),
    phone: field('phone', L.yourPhone, { type: 'tel', autoComplete: 'tel' }),
    email: field('email', L.yourEmail, { type: 'email', required: true, autoComplete: 'email' }),
  };
  // | is a line break on wide screens, || a paragraph gap
  const toks = tokens(L.text.replace(/\|\|/g, ' {para}')), sentence = [];
  toks.forEach((t, i) => {
    if (typeof t === 'string') { sentence.push(...lines(t, <br className="br-lg" />).map((p, k) => (typeof p === 'string' ? p : <span key={i + '-' + k} style={{ display: 'contents' }}>{p}</span>))); return; }
    if (t.key === 'para') { sentence.push(<span key={'para' + i} className="br-para" />); return; }
    if (!blanks[t.key]) return;
    // punctuation right after a blank stays on the blank's line
    const next = toks[i + 1], tail = typeof next === 'string' ? next.match(/^[.,;:!?]+/)?.[0] : undefined;
    if (tail) toks[i + 1] = next.slice(tail.length);
    const [el, mirror] = blanks[t.key];
    sentence.push(<Blank key={t.key} mirror={mirror} tail={tail}>{el}</Blank>);
  });
  return (
    <section className={'contact' + (bare ? ' contact--bare' : '')} id="contact-letter">
      <form className="wrap" onSubmit={submit}>
        <p className="letter fade-up">{sentence}</p>
        <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.website} onChange={set('website')} />
        <div className="letter__foot fade-up">
          <button className="btn btn--lime" type="submit">{L.send}</button>
          <label className="consent"><input type="checkbox" required checked={f.ok} onChange={set('ok')} /><span>{L.consent}</span></label>
          {sent && <p className="sent">{L.sent}</p>}
        </div>
        <p className="letter__note fade-up">{L.note}</p>
      </form>
    </section>
  );
}

/* ---------- PAGE HERO for inner pages ---------- */
export function PageHero({ label, title, children }) {
  const ref = useRef(null);
  useGSAP((ctx, contextSafe) => {
    const line = ref.current.querySelector('.hero-line');
    line.style.visibility = 'visible';
    if (prefersReduced()) return;
    const run = () => gsap.from(line, { yPercent: 110, opacity: 0, duration: 1.2, ease: 'power4.out' });
    return onIntroDone(contextSafe(run));
  }, { scope: ref });
  return (
    <section className="page-hero wrap" ref={ref}>
      <p className="label fade-up">{label}</p>
      <div className="page-hero__clip"><h1 className="fit-title hero-line">{title}</h1></div>
      {children && <p className="page-hero__lead fade-up">{children}</p>}
    </section>
  );
}
