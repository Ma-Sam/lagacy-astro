import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onIntro, releaseIntro } from '@/components/animation/intro';
import { playArrive } from '@/components/animation/page-transition';
import initSmoothScroll from '@/components/animation/smooth-scroll';
import initMagnetic from '@/components/animation/init/magnetic';
import initTransition from '@/components/animation/init/transition';
import { initAudio } from '@/components/animation/audio';
import { initMenu } from '@/components/animation/editorial-menu';
import { site } from '@/data/site';

gsap.registerPlugin(ScrollTrigger);
const root = document.documentElement;
const loading = root.classList.contains('is-loading');
initAudio(loading);
initSmoothScroll();
initMagnetic();
initTransition();
initMenu();
if (document.querySelector('[data-gallery]')) void import('./gallery').then(({ initGallery }) => initGallery());
if (root.classList.contains('js')) {
  void import('./editorial-motion').then(({ initEditorialMotion }) => initEditorialMotion());
  if (matchMedia('(hover: hover) and (pointer: fine)').matches)
    void import('./cursor').then(({ initCursor }) => initCursor());
}
if (loading)
  void import('./loader')
    .then(({ default: playLoader }) => {
      if (root.classList.contains('is-loading')) playLoader(site.introDuration, releaseIntro);
      else releaseIntro();
    })
    .catch(releaseIntro);
else if (root.classList.contains('is-arriving')) playArrive(releaseIntro);
else releaseIntro();

onIntro(() => {
  ScrollTrigger.refresh();
  if (!window.location.hash) return;
  try {
    document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView();
  } catch {}
});
