import { useRef } from 'react';
import { useReveals, useFitText } from '../lib/motion';
import { PageHero, WorkCases, Statement, ContactLetter } from '../components/Blocks';
import { PROJECTS, LINKS, UI } from '../data';

export default function Work({ need, setNeed }) {
  const ref = useRef(null);
  useReveals(ref);
  useFitText(ref);
  return (
    <main ref={ref}>
      <div className="page">
        <PageHero label={UI.work.label} title={UI.work.title}>{UI.work.lead}</PageHero>
        <WorkCases items={PROJECTS} title={null} label={UI.work.all} more={false} />
        <div className="wrap work-end">
          <a className="btn btn--lime fade-up" href={LINKS.github} target="_blank" rel="noopener">{UI.work.more}</a>
        </div>
      </div>
      <Statement />
      <ContactLetter need={need} setNeed={setNeed} />
    </main>
  );
}
