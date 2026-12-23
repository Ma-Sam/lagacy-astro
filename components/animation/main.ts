import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { onIntro, releaseIntro } from '@/components/animation/intro';
import { playArrive } from '@/components/animation/page-transition';
import initSmoothScroll from '@/components/animation/smooth-scroll';
import initHero from '@/components/animation/init/hero';
import initMoments from '@/components/animation/init/hero-moments';
import initSignalField from '@/components/animation/init/signal-field';
import initButtons from '@/components/animation/init/buttons';
import initManifesto from '@/components/animation/init/manifesto';
import initSignalLine from '@/components/animation/init/signal-line';
import initReveal from '@/components/animation/init/reveal';
import initNumberFlow from '@/components/animation/init/number-flow';
import initStack from '@/components/animation/init/stack';
import initPan from '@/components/animation/init/pan';
import initNav from '@/components/animation/init/navbar';
import initCampaignReveal from '@/components/animation/init/campaign-reveal';
import initMagnetic from '@/components/animation/init/magnetic';
import initTransition from '@/components/animation/init/transition';
import { initAudio } from '@/components/animation/audio';
import { initMenu } from '@/components/animation/editorial-menu';
import { site } from '@/data/site';

gsap.registerPlugin(ScrollTrigger, SplitText);
const root = document.documentElement;
const loading = root.classList.contains('is-loading');
initAudio(loading);
initSmoothScroll();
initMagnetic();
initButtons();
initNumberFlow();
initPan();
initStack();
initNav();
initCampaignReveal();
initSignalField();
initHero();
initManifesto();
initSignalLine();
initReveal();
initMoments();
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
