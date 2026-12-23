import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { setLenis } from '@/components/animation/lenis-instance';
import { motionEnabled } from '@/utils/dom';

export default function initSmoothScroll() {
  if (!motionEnabled()) return;
  const lenis = new Lenis({ duration: 1.15, autoRaf: false });
  setLenis(lenis);
  lenis.on('scroll', ScrollTrigger.update);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const tick = (time: number) => lenis.raf(time * 1000);
  gsap.ticker.add(tick, false, true);
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    gsap.ticker.remove(tick);
    lenis.destroy();
  });
  gsap.ticker.lagSmoothing(0);
}
