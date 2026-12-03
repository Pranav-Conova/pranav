import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export { gsap, ScrollTrigger, useGSAP };

export const prefersReduced = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- smooth wheel scrolling (Lenis), driven by GSAP's ticker so ScrollTrigger stays in sync.
   Touch keeps native scrolling; reduced-motion users get plain scrolling. ---- */
// SCROLL FEEL: edit these to tune it
//   enabled         false = plain browser scrolling, no smoothing at all
//   lerp            how quickly the page catches up with the wheel each frame (0 to 1).
//                   lower = smoother and floatier (.05), higher = snappier (.15); 1 = no smoothing
//   wheelMultiplier distance per wheel notch: 1 = normal, .8 = shorter, 1.3 = further
export const SMOOTH_SCROLL = { enabled: true, lerp: .17, wheelMultiplier: 1 };

let lenis = null;
export function installSmoothScroll() {
  if (lenis || !SMOOTH_SCROLL.enabled || typeof window === 'undefined' || prefersReduced()) return;
  lenis = new Lenis({ lerp: SMOOTH_SCROLL.lerp, wheelMultiplier: SMOOTH_SCROLL.wheelMultiplier, smoothWheel: true, autoRaf: false, anchors: { offset: -96 } });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
// scroll helpers that work with or without Lenis
export function scrollToTop(smooth = false) {
  if (lenis) lenis.scrollTo(0, { immediate: !smooth, force: true });
  else window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'instant' });
}
export function scrollToEl(el) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.2 });
  else el.scrollIntoView({ behavior: 'smooth' });
}

/* ---- intro: the loader announces when it has finished, so hero motion can start ---- */
let done = false;
const waiting = new Set();
export const markIntroDone = () => {
  done = true;
  // run outside the loader timeline callback, so these animations are not owned by the loader
  setTimeout(() => { waiting.forEach(cb => cb()); waiting.clear(); }, 0);
};
export const onIntroDone = cb => {
  if (done) { cb(); return () => {}; }
  waiting.add(cb);
  return () => waiting.delete(cb);
};

/* ---- page transitions: PageTransition registers the real implementation ---- */
let transitionImpl = null;
export const setTransition = fn => { transitionImpl = fn; };
export const transitionTo = (path, navigate) => (transitionImpl ? transitionImpl(path) : navigate(path));

/* ---- site-wide reveals: headings rise 60px, blocks rise 30px with sibling stagger.
   They start as soon as an element enters (92%) and finish quickly, so everything is
   in place well before it reaches 40% of the screen. ---- */
export function useReveals(scope) {
  useGSAP(() => {
    gsap.utils.toArray('.reveal-text', scope.current).forEach(el => {
      el.style.visibility = 'visible';
      gsap.from(el, { y: 60, opacity: 0, duration: .7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    gsap.utils.toArray('.fade-up', scope.current).forEach(el => {
      el.style.visibility = 'visible';
      const sibs = [...el.parentElement.children].filter(c => c.classList.contains('fade-up'));
      gsap.from(el, { y: 30, opacity: 0, duration: .6, ease: 'power2.out', delay: sibs.length > 1 ? sibs.indexOf(el) * .07 : 0,
        scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, { scope });
}

/* ---- scale .fit-title text so it spans its container exactly ---- */
export function useFitText(scope) {
  useEffect(() => {
    const fit = () => scope.current?.querySelectorAll('.fit-title').forEach(el => {
      const p = el.parentElement, cs = getComputedStyle(p);
      const box = p.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      el.style.fontSize = '100px';
      el.style.width = 'max-content';
      const w = el.getBoundingClientRect().width || 1;
      el.style.width = '';
      el.style.fontSize = (100 * box / w * .99) + 'px';
    });
    fit();
    document.fonts?.ready.then(() => { fit(); ScrollTrigger.refresh(); });
    addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [scope]);
}
