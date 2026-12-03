import { useRef } from 'react';
import { useReveals, useFitText } from '../lib/motion';
import { Hero, Reel, Intro, ServicesAcc, WorkCases, Faq, Statement, Fan, Lab, ContactLetter } from '../components/Blocks';

export default function Home({ need, setNeed }) {
  const ref = useRef(null);
  useReveals(ref);
  useFitText(ref);
  return (
    <main ref={ref}>
      <div className="home-gradient">
        <Hero />
        <Reel />
        <Intro />
        <ServicesAcc />
        <WorkCases />
      </div>
      <Faq />
      <Statement />
      <Fan />
      <Lab />
      <ContactLetter need={need} setNeed={setNeed} />
    </main>
  );
}
