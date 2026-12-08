import { useRef } from 'react';
import { useReveals, useFitText } from '../lib/motion';
import { PageHero, ContactLetter, Faq } from '../components/Blocks';
import { LINKS, SOCIALS, CONTACT_EMAIL, CONTACT_PHONE, NEXT_STEPS, UI, CV_URL } from '../data';
import { tokens } from '../i18n';

export default function Contact({ need, setNeed }) {
  const ref = useRef(null);
  useReveals(ref);
  useFitText(ref);
  const C = UI.contact;
  const data = [
    [C.email, <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>],
    [C.phone, <a href={'tel:' + CONTACT_PHONE.replace(/\s/g, '')}>{CONTACT_PHONE}</a>],
    ...SOCIALS.map(([name, url, label]) => [name, <a href={url} target="_blank" rel="me noopener">{label}</a>]),
    [C.cvLabel, <a href={CV_URL} download>{UI.cv}</a>],
    [C.replies, C.instantly],
    [C.based, C.basedValue],
  ];
  const links = {
    whatsapp: <a href={LINKS.whatsapp} target="_blank" rel="noopener">WhatsApp</a>,
    linkedin: <a href={LINKS.linkedin} target="_blank" rel="noopener">LinkedIn</a>,
    email: <a href={'mailto:' + CONTACT_EMAIL}>{CONTACT_EMAIL}</a>,
  };
  return (
    <main ref={ref}>
      {/* one gradient behind the heading, the letter and the contact details */}
      <div className="cp-top">
        <PageHero label={C.label} title={C.title}>
          {tokens(C.lead).map((t, i) => (typeof t === 'string' ? t : <span key={i} style={{ display: 'contents' }}>{links[t.key]}</span>))}
        </PageHero>
        <ContactLetter need={need} setNeed={setNeed} bare />
        <section className="cp-data wrap" aria-label={C.details}>
          <dl className="cp-data__list">
            {data.map(([k, v]) => <div className="cp-data__item fade-up" key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </section>
      </div>
      <section className="cp-next wrap">
        <div className="cp-next__inner">
          <div className="cp-next__head">
            <p className="cp-next__label fade-up">{C.next}</p>
            <h2 className="cp-next__title reveal-text">{C.nextTitle}</h2>
          </div>
          <ol className="cp-next__steps">
            {NEXT_STEPS.map(([t, d], i) => (
              <li className="cp-step fade-up" key={t}>
                <span className="cp-step__num">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="cp-step__title">{t}</h3>
                <p className="cp-step__text">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <Faq />
    </main>
  );
}
