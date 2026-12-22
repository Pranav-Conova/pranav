import { Fragment, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useReveals } from '../lib/motion';
import { TLink } from '../components/Chrome';
import { ContactLetter } from '../components/Blocks';
import { ARTICLES, readMinutes, articleUrl, formatDate } from '../articles';
import { LINKS, UI } from '../data';
import { fmt, tokens, lang, LOCALES } from '../i18n';

/* One article: breadcrumb, title, short answer first (what search and AI tools quote),
   the body, an FAQ, an author box and the other articles. */

// inline `code`, **bold** and [links](/path)
const inline = text => text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) =>
  part.startsWith('`') ? <code key={i}>{part.slice(1, -1)}</code>
    : part.startsWith('**') ? <strong key={i}>{part.slice(2, -2)}</strong>
    : part.startsWith('[') ? (([, t, to]) => /^https?:/.test(to) ? <a key={i} href={to} target="_blank" rel="noreferrer">{t}</a> : <TLink key={i} to={to}>{t}</TLink>)(part.match(/^\[([^\]]+)\]\(([^)]+)\)$/))
      : <Fragment key={i}>{part}</Fragment>);

// works for any script: letters and digits of every language stay, the rest become dashes
export const headingId = text => text.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu, '-').replace(/^-|-$/g, '');

function Block({ b }) {
  const [type, a, c] = b;
  if (type === 'h2') return <h2 id={headingId(a)}>{a}</h2>;
  if (type === 'p') return <p>{inline(a)}</p>;
  if (type === 'ul') return <ul>{a.map(t => <li key={t}>{inline(t)}</li>)}</ul>;
  if (type === 'ol') return <ol>{a.map(t => <li key={t}>{inline(t)}</li>)}</ol>;
  if (type === 'note') return <aside className="art-note">{inline(a)}</aside>;
  if (type === 'code') return <pre className="art-code" data-lang={c}><code>{a}</code></pre>;
  if (type === 'table') return (
    <div className="art-table"><table>
      <thead><tr>{a.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
      <tbody>{c.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>)}</tr>)}</tbody>
    </table></div>
  );
  return null;
}

export default function Article({ need, setNeed }) {
  const { slug } = useParams();
  const ref = useRef(null);
  useReveals(ref);
  const a = ARTICLES.find(x => x.slug === slug);

  if (!a) return (
    <main ref={ref}>
      <div className="page"><section className="wrap art-missing">
        <h1>{UI.article.notFound}</h1>
        <p>{UI.article.moved} <TLink to="/insights">{UI.article.seeAll}</TLink></p>
      </section></div>
    </main>
  );

  const others = ARTICLES.filter(x => x.slug !== a.slug);
  const toc = a.body.filter(b => b[0] === 'h2').map(b => b[1]);
  const T = UI.article, date = d => formatDate(d, LOCALES[lang].intl), mins = n => fmt(UI.minRead, { n });
  return (
    <main ref={ref}>
      <div className="page">
        <article className="art wrap">
          <nav className="art-crumbs" aria-label={T.crumbs}>
            <ol><li><TLink to="/">{UI.home}</TLink></li><li><TLink to="/insights">{UI.insights.label}</TLink></li><li aria-current="page">{a.tags[0]}</li></ol>
          </nav>
          <header className="art-head">
            <p className="label fade-up">{a.tags.slice(0, 3).join(' · ')}</p>
            <h1 className="art-title fade-up">{a.title}</h1>
            <p className="art-meta fade-up">
              {T.by} <TLink to="/about" rel="author">Pranav T</TLink> · <time dateTime={a.date}>{date(a.date)}</time>
              {a.updated !== a.date && <> · {T.updated} <time dateTime={a.updated}>{date(a.updated)}</time></>} · {mins(readMinutes(a))}
            </p>
          </header>

          <div className="art-layout">
            <div className="art-body">
              <section className="art-answer fade-up" aria-label={T.short}>
                <h2>{T.short}</h2>
                <p>{inline(a.answer)}</p>
              </section>
              {a.body.map((b, i) => <Block b={b} key={i} />)}

              <section className="art-faq" aria-labelledby="faq">
                <h2 id="faq">{T.faq}</h2>
                <dl>{a.faq.map(([q, ans]) => <div key={q}><dt>{q}</dt><dd>{ans}</dd></div>)}</dl>
              </section>

              {a.repo && <p className="art-repo"><a className="btn btn--lime" href={`${LINKS.github}/${a.repo}`} target="_blank" rel="noopener">{T.code}</a></p>}

              <aside className="art-author" aria-label={T.author}>
                <img src={LINKS.avatar} alt="Pranav T" width="64" height="64" loading="lazy" />
                <div>
                  <p className="art-author__name">Pranav T</p>
                  <p>{tokens(T.bio).map((t, i) => typeof t === 'string' ? t : t.key === 'work'
                    ? <TLink key={i} to="/contact">{T.work}</TLink>
                    : <a key={i} href={LINKS.linkedin} target="_blank" rel="noopener">LinkedIn</a>)}</p>
                </div>
              </aside>
            </div>

            <aside className="art-side" aria-label={T.toc}>
              <p className="art-side__h">{T.toc}</p>
              <ol>{toc.map(h => <li key={h}><a href={'#' + headingId(h)}>{h}</a></li>)}<li><a href="#faq">{T.faqShort}</a></li></ol>
            </aside>
          </div>
        </article>

        <section className="wrap art-more" aria-labelledby="more">
          <h2 id="more" className="label">{T.more}</h2>
          <ul>{others.map(o => (
            <li key={o.slug}><TLink to={articleUrl(o)} className="art-card">
              <span className="art-card__tags">{o.tags.slice(0, 2).join(' · ')} · {fmt(UI.min, { n: readMinutes(o) })}</span>
              <span className="art-card__title">{o.title}</span>
            </TLink></li>
          ))}</ul>
        </section>
      </div>
      <ContactLetter need={need} setNeed={setNeed} />
    </main>
  );
}
