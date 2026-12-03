import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap, useGSAP, ScrollTrigger, prefersReduced, useReveals, useFitText, onIntroDone, scrollToEl } from '../lib/motion';
import { PageHero, ServicesAcc, Mock, Faq, ContactLetter } from '../components/Blocks';
import { TLink } from '../components/Chrome';
import { SERVICES, STEPS, STEPS_LOOP, STEPS_INTRO } from '../data';

const GLYPH = { craft: '🎨', code: '🧑‍💻', automate: '🤖', shield: '🛡️' };

/* How it works: phases light up one by one as the section scrolls through,
   arrows draw from each phase to the next and a loop arrow sends the last phase back. */
export function Steps({ label }) {
  const ref = useRef(null);
  const [from, to] = STEPS_LOOP;
  useGSAP(() => {
    const grid = ref.current.querySelector('.process__grid');
    const phases = [...grid.querySelectorAll('.phase')];
    const set = n => {
      phases.forEach((ph, i) => { ph.classList.toggle('is-on', i < n); ph.classList.toggle('is-current', i === n - 1); });
      grid.classList.toggle('is-looped', n >= phases.length);
    };
    if (prefersReduced()) { set(phases.length); return; }
    grid.classList.add('is-live');
    let last = -1;
    // desktop row: all phases lit once the row's top reaches 40%; mobile column: lit as it scrolls past
    const desk = matchMedia('(min-width: 1024px)').matches;
    ScrollTrigger.create({ trigger: grid, start: 'top 90%', end: desk ? 'top 40%' : 'bottom 75%',
      onUpdate: st => { const n = Math.min(phases.length, Math.floor(st.progress * phases.length) + 1); if (n !== last) { last = n; set(n); } },
      onLeaveBack: () => { last = 0; set(0); } });
    set(0);
  }, { scope: ref });
  return (
    <section className="process" ref={ref} style={{ '--cols': STEPS.length }}>
      <div className="process__head">
        <p className="process__label fade-up">{label}</p>
        <h2 className="process__intro fade-up">{STEPS_INTRO}</h2>
      </div>
      <div className="process__grid">
        <svg className="process__loop" style={{ gridColumn: to + ' / ' + (from + 1), '--span': from - to + 1 }} viewBox="0 0 556 77" preserveAspectRatio="none" aria-hidden="true">
          <path d="M555 74.5C370 -24 185 -24 1 74.5" vectorEffect="non-scaling-stroke" />
          <path d="M2.5 67.8L.7 74.5l6.5 1.9" vectorEffect="non-scaling-stroke" />
        </svg>
        <ol className="process__list">
          {STEPS.map(([t, d], i) => (
            <li className="phase" key={t}>
              <span className="phase__num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="phase__name">{t}</h3>
              <p className="phase__text">{d}</p>
              {i < STEPS.length - 1 && (
                <svg className="phase__arc" viewBox="0 0 100 74" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M1 1C1 98 99 98 99 3" vectorEffect="non-scaling-stroke" />
                  <path d="M96.5 9 99 2.5l2.5 6.5" vectorEffect="non-scaling-stroke" />
                </svg>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export default function Services({ need, setNeed }) {
  const ref = useRef(null);
  const { hash } = useLocation();
  useReveals(ref);
  useFitText(ref);
  useEffect(() => {
    if (!hash) return;
    let t;
    const off = onIntroDone(() => { t = setTimeout(() => scrollToEl(document.querySelector(hash)), 500); });
    return () => { off(); clearTimeout(t); };
  }, [hash]);
  return (
    <main ref={ref}>
      <div className="page">
        <PageHero label="What I do" title="Services.">
          Design, code, AI and the security to keep it all running. Pick one, or combine them into a single project with one person accountable for all of it.
        </PageHero>
        <ServicesAcc label="Hover to explore" />
        <div className="wrap">
          {SERVICES.map(s => (
            <article className="svc-detail" id={s.slug} key={s.slug}>
              {/* text left, mock right: each service fits one screen */}
              <div className="svc-detail__text">
                <span className="pill fade-up" style={{ background: s.bg }} />
                <h2 className="reveal-text">{s.name}</h2>
                <p className="fade-up">{s.long}</p>
                <ul className="fade-up">{s.items.map(i => <li key={i}>{i}</li>)}</ul>
                <TLink to="/contact" className="btn btn--lime fade-up" onClick={() => setNeed('something custom')}>
                  Start a {s.name.toLowerCase()} project
                </TLink>
              </div>
              <div className="media fade-up">
                <Mock bg={s.mockBg} screen="#f6f4f0" ink={s.mockBg === '#000' ? '#6130eb' : s.mockBg} big={s.name} glyph={GLYPH[s.slug]} />
              </div>
            </article>
          ))}
          <Steps label="How it works" />
        </div>
      </div>
      <Faq />
      <ContactLetter need={need} setNeed={setNeed} />
    </main>
  );
}
