import { useRef } from 'react';
import { useReveals, useFitText } from '../lib/motion';
import { PageHero, WorkCases, Statement, ContactLetter } from '../components/Blocks';
import { PROJECTS, LINKS } from '../data';

export default function Work({ need, setNeed }) {
  const ref = useRef(null);
  useReveals(ref);
  useFitText(ref);
  return (
    <main ref={ref}>
      <div className="page">
        <PageHero label="Selected projects" title="Work.">
          Client websites, an online store, AI search and developer tools. All of them live, and most of the code is public so you can read how I build.
        </PageHero>
        <WorkCases items={PROJECTS} title={null} label="All the results." more={false} />
        <div className="wrap" style={{ paddingBottom: '8rem' }}>
          <a className="btn btn--lime fade-up" href={LINKS.github} target="_blank" rel="noopener">More on GitHub →</a>
        </div>
      </div>
      <Statement />
      <ContactLetter need={need} setNeed={setNeed} />
    </main>
  );
}
