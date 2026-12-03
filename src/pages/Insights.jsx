import { useRef, useState } from 'react';
import { useReveals, useFitText } from '../lib/motion';
import { PageHero, ContactLetter } from '../components/Blocks';
import { TLink } from '../components/Chrome';
import { LINKS, UI } from '../data';
import { fmt } from '../i18n';
import { ARTICLES, readMinutes, articleUrl } from '../articles';

// 2026-12-03 -> 03.12.26
const shortDate = d => { const [y, m, day] = d.split('-'); return `${day}.${m}.${y.slice(2)}`; };
// card picture shapes, repeating, so the columns end at different heights
const SHAPES = ['1 / 1', '1 / 1', '16 / 9', '16 / 9', '1 / 1', '16 / 9'];
// filter chips: every article's first two tags, in order of first use
const ALL = '*', TOPICS = [ALL, ...new Set(ARTICLES.flatMap(a => a.tags.slice(0, 2)))];

export default function Insights({ need, setNeed }) {
  const ref = useRef(null);
  const [topic, setTopic] = useState(ALL);
  useReveals(ref);
  useFitText(ref);
  const shown = topic === ALL ? ARTICLES : ARTICLES.filter(a => a.tags.includes(topic));
  return (
    <main ref={ref}>
      <div className="page">
        <PageHero label={UI.insights.label} title={UI.insights.title}>{UI.insights.lead}</PageHero>
        <section className="wrap ins" aria-label={UI.insights.aria}>
          <div className="ins__filters fade-up" role="group" aria-label={UI.insights.filter}>
            {TOPICS.map(t => (
              <button key={t} type="button" className="ins__chip" aria-pressed={topic === t} onClick={() => setTopic(t)}>{t === ALL ? UI.insights.all : t}</button>
            ))}
          </div>
          <ul className="ins__grid">
            {shown.map((a, i) => (
              <li key={a.slug}>
                <TLink to={articleUrl(a)} className="ins-card" data-cursor="view">
                  <span className="ins-card__media" style={{ aspectRatio: SHAPES[i % SHAPES.length], background: a.bg }}>
                    <span className="ins-card__art" aria-hidden="true">
                      <span className="ins-card__word" style={{ "--len": a.tags[0].length }}>{a.tags[0]}</span>
                      <span className="ins-card__glyph">{a.glyph}</span>
                    </span>
                    <time className="ins-card__date" dateTime={a.date}>{shortDate(a.date)}</time>
                  </span>
                  <span className="ins-card__by"><img src={LINKS.avatar} alt="" width="32" height="32" loading="lazy" />Pranav T · {fmt(UI.minRead, { n: readMinutes(a) })}</span>
                  <h2 className="ins-card__title">{a.title}</h2>
                  <p className="ins-card__desc">{a.description}</p>
                </TLink>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <ContactLetter need={need} setNeed={setNeed} />
    </main>
  );
}
