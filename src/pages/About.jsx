import { useRef } from 'react';
import { gsap, useGSAP, prefersReduced, onIntroDone, useReveals, useFitText } from '../lib/motion';
import { TLink } from '../components/Chrome';
import { ABOUT, ABOUT_PAGE as A, STEP_CARDS, STACK, LINKS } from '../data';

// movie-poster portraits in public/about (600px WebP)
const POSTERS = [
  ['devfather', 'Pranav as The Devfather'],
  ['creative-developer', 'Pranav in mirrored sunglasses: Creative Developer'],
  ['lord-of-code', 'Pranav as Lord of Code'],
  ['loop', 'Pranav the Coder in Loop'],
  ['better-call-pranav', 'Better Call Pranav billboard poster'],
  ['coder', 'Pranav as Coder'],
  ['pranav-the-dev', 'Pranav the Dev'],
  ['developer-club', 'Pranav in Developer Club'],
];

/* About: hero with facts and a photo strip, the face, manifesto, statement, values,
   slanted marquee bands, step-by-step history and a closing call to action. */

function AbHero() {
  const ref = useRef(null);
  useGSAP((ctx, contextSafe) => {
    const line = ref.current.querySelector('.hero-line');
    line.style.visibility = 'visible';
    if (prefersReduced()) return;
    return onIntroDone(contextSafe(() => gsap.from(line, { yPercent: 110, opacity: 0, duration: 1.2, ease: 'power4.out' })));
  }, { scope: ref });
  const shots = POSTERS.map(([f, alt]) => ({ src: '/about/' + f + '.webp', alt }));
  return (
    <>
      <section className="ab-hero wrap" ref={ref}>
        <div className="ab-hero__inner">
          <p className="ab-label fade-up">{A.hero.label}</p>
          <div className="page-hero__clip"><h1 className="ab-hero__title hero-line">{A.hero.title}</h1></div>
          <p className="ab-intro ab-hero__intro fade-up">{A.hero.intro}</p>
          <ul className="ab-hero__facts fade-up">{A.hero.facts.map(f => <li key={f}>{f}</li>)}</ul>
        </div>
      </section>
      <div className="ab-strip" role="group" aria-label="Pranav as movie posters">
        <div className="ab-strip__track">
          {[0, 1].map(k => (
            <div className="ab-strip__set" key={k} aria-hidden={k === 1}>
              {shots.map(s => <img key={s.src} className="ab-strip__photo" src={s.src} alt={k ? '' : s.alt} width="600" height="832" loading="lazy" decoding="async" />)}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

/* laptop sticker: pops in when its line reveals, then the flowers sprout one by one */
function StatementArt() {
  const ref = useRef(null);
  useGSAP(() => {
    if (prefersReduced()) return;
    const el = ref.current;
    gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 92%', once: true } })
      .from(el.querySelector('.ab-art__laptop'), { scale: 0, rotation: -25, duration: .7, ease: 'back.out(2.2)', delay: .15 })
      .from(el.querySelectorAll('.ab-art__bloom'), { scale: 0, y: '40%', duration: .6, ease: 'back.out(3)', stagger: .12 }, '-=.45')
      .from(el.querySelector('.ab-art__spark'), { scale: 0, opacity: 0, duration: .4, ease: 'back.out(3)' }, '-=.2');
  }, { scope: ref });
  return (
    <span className="ab-statement__art" ref={ref} aria-hidden="true">
      <span className="ab-art__laptop">💻</span>
      <span className="ab-art__bloom ab-art__bloom--1">🌸</span>
      <span className="ab-art__bloom ab-art__bloom--2">🌼</span>
      <span className="ab-art__bloom ab-art__bloom--3">🌷</span>
      <span className="ab-art__spark">✨</span>
    </span>
  );
}

const Band = ({ items, kind, mark }) => (
  <div className={'ab-band ab-band--' + kind}>
    <div className="ab-band__track">
      {[0, 1].map(k => (
        <div className="ab-band__set" key={k} aria-hidden={k === 1}>
          {items.map(t => <span key={t} style={{ display: 'contents' }}><span>{t}</span><span className="ab-band__mark" aria-hidden="true">{mark}</span></span>)}
        </div>
      ))}
    </div>
  </div>
);

export default function About() {
  const ref = useRef(null);
  useReveals(ref);
  useFitText(ref);
  return (
    <main ref={ref} className="ab-page">
      <AbHero />

      {/* the face: portrait and bio, sized to fit one screen */}
      <div className="wrap about-grid">
        <div className="portrait fade-up" data-cursor="view"><img src={LINKS.avatar} alt="Pranav T, creative developer" /></div>
        <div className="about-body">
          <p className="lead fade-up">{ABOUT.lead}</p>
          {ABOUT.body.map((b, i) => <p className="fade-up" key={i}>{b}</p>)}
          <div className="stack fade-up">{STACK.map(s => <span key={s}>{s}</span>)}</div>
          <div className="stats fade-up">{ABOUT.stats.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
          <div className="fade-up" style={{ display: 'flex', gap: '.75rem', flexWrap: 'wrap' }}>
            <a className="btn btn--white" href={LINKS.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a>
            <a className="btn btn--outline" href={LINKS.github} target="_blank" rel="noopener">GitHub ↗</a>
          </div>
        </div>
      </div>

      <section className="ab-manifesto wrap">
        <div className="ab-manifesto__inner">
          <p className="ab-label ab-manifesto__label fade-up">{A.manifesto.label}</p>
          <div className="ab-manifesto__body">
            <p className="ab-intro fade-up">{A.manifesto.intro}</p>
            <div className="ab-manifesto__text fade-up">{A.manifesto.body.map(p => <p key={p}>{p}</p>)}</div>
          </div>
        </div>
      </section>

      <section className="ab-statement" aria-label="Creativity, no filler">
        <h2 className="ab-statement__title">
          <span className="ab-statement__line reveal-text">{A.statement[0]}</span>
          <span className="ab-statement__line reveal-text">
            <span>{A.statement[1]}</span>
            <StatementArt />
            <span>{A.statement[2]}</span>
          </span>
        </h2>
      </section>

      <section className="ab-values wrap">
        <div className="ab-values__inner">
          <div className="ab-values__intro">
            <p className="ab-label fade-up">{A.values.label}</p>
            <p className="ab-body-l fade-up">{A.values.intro}</p>
          </div>
          <ol className="ab-values__grid">
            {A.values.items.map(([t, d], i) => (
              <li className="ab-value fade-up" key={t}>
                <span className="ab-value__num">({String(i + 1).padStart(2, '0')})</span>
                <h3 className="ab-value__title">{t}</h3>
                <p className="ab-value__text">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ab-marquee" aria-label="What I don't do, and what I do">
        <Band items={A.bandNo} kind="no" mark="✕" />
        <Band items={A.bandYes} kind="yes" mark="✦" />
      </section>

      {/* how it works: four coloured cards that stack on top of each other as you scroll (CSS sticky, no JS) */}
      <section className="wrap flow" aria-labelledby="flow-h">
        <div className="flow__head">
          <p className="label fade-up">How it works</p>
          <h2 id="flow-h" className="flow__title reveal-text">Four steps. No surprises.</h2>
        </div>
        <ol className="flow__list">
          {STEP_CARDS.map(([t, d, ic, bg, fg], i) => (
            <li className="flow__card" key={t} style={{ '--i': i, background: bg, color: fg }}>
              <span className="flow__num">0{i + 1}</span>
              <div className="flow__txt"><h3>{t}</h3><p>{d}</p></div>
              <span className="flow__ic" aria-hidden="true">{ic}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="ab-cta">
        <div className="ab-cta__inner wrap">
          <div className="ab-cta__avatars fade-up"><img src={LINKS.avatar} alt="" width="72" height="72" /></div>
          <h2 className="ab-display ab-cta__title reveal-text">{A.cta.title.map(l => <span key={l}>{l}</span>)}</h2>
          <p className="ab-cta__text fade-up">{A.cta.text}</p>
          <TLink to="/contact" className="ab-cta__btn fade-up"><span className="ab-cta__dot" aria-hidden="true" /><span className="ab-cta__label">{A.cta.button}</span></TLink>
          <p className="ab-cta__mail fade-up">or message me on <a href={LINKS.linkedin} target="_blank" rel="noopener">LinkedIn</a></p>
        </div>
      </section>
    </main>
  );
}
