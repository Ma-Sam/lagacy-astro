import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { onIntro } from '@/components/animation/intro';
import { audioLevel } from '@/components/animation/audio';

export function initEditorialMotion() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const media = gsap.matchMedia();
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  const depth = hero?.querySelector<HTMLElement>('[data-depth]');
  const soundMeter = document.querySelector<HTMLElement>('[data-sound]');
  onIntro(() => {
    if (reduced.matches) return;
    const enter = gsap.utils.toArray<HTMLElement>('[data-hero-enter]');
    if (enter.length)
      gsap.from(enter, {
        yPercent: 23,
        opacity: 0,
        duration: 0.95,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    media.add('(prefers-reduced-motion: no-preference)', () => {
      for (const element of gsap.utils.toArray<HTMLElement>('[data-reveal], [data-media-reveal]')) {
        if (element.getBoundingClientRect().top < innerHeight * 0.95) continue;
        gsap.from(element, {
          ...(element.hasAttribute('data-media-reveal')
            ? { clipPath: 'inset(12% 0% 12% 0%)' }
            : { y: 30, opacity: 0.24 }),
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: { trigger: element, start: 'top 92%', once: true },
        });
      }
      gsap.utils.toArray<HTMLElement>('[data-manifesto-line]').forEach((line) => {
        gsap.fromTo(
          line,
          { opacity: 0.33, yPercent: 14 },
          {
            opacity: 1,
            yPercent: 0,
            ease: 'none',
            scrollTrigger: { trigger: line, start: 'top 93%', end: 'top 57%', scrub: 0.6 },
          },
        );
      });
      const footer = document.querySelector('[data-footer-mark]');
      if (footer)
        gsap.from(footer, {
          yPercent: 13,
          opacity: 0.38,
          scrollTrigger: { trigger: footer, start: 'top 100%', end: 'center 75%', scrub: true },
        });
    });
    media.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      if (hero && depth)
        gsap.to(depth, {
          yPercent: 17,
          scale: 1.07,
          ease: 'none',
          scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
        });
      for (const mask of gsap.utils.toArray<HTMLElement>('.chapter-grid .photo-mask')) {
        const image = mask.querySelector('img');
        if (image)
          gsap.fromTo(
            image,
            { yPercent: -3, scale: 1.1 },
            { yPercent: 3, scale: 1.1, ease: 'none', scrollTrigger: { trigger: mask, scrub: true } },
          );
      }
      const manifesto = document.querySelector<HTMLElement>('.manifesto');
      const heading = manifesto?.querySelector<HTMLElement>('h2');
      if (manifesto && heading && manifesto.offsetHeight > 420) {
        ScrollTrigger.create({
          trigger: manifesto,
          start: 'top 12%',
          end: 'bottom 52%',
          pin: heading,
          pinSpacing: false,
        });
      }
    });
    ScrollTrigger.refresh();
  });
  let cancelDepth: (() => void) | undefined;
  if (hero && depth && fine) {
    const controller = new AbortController();
    const x = gsap.quickTo(depth, 'x', { duration: 0.96, ease: 'power3.out' });
    const rotate = gsap.quickTo(depth, 'rotation', { duration: 0.96, ease: 'power3.out' });
    hero.addEventListener(
      'pointermove',
      (event) => {
        const ratio = event.clientX / innerWidth - 0.5;
        x(ratio * 22);
        rotate(ratio * 0.9);
        hero.style.setProperty('--beam-x', event.clientX + 'px');
      },
      { signal: controller.signal },
    );
    hero.addEventListener(
      'pointerleave',
      () => {
        x(0);
        rotate(0);
        hero.style.removeProperty('--beam-x');
      },
      { signal: controller.signal },
    );
    cancelDepth = () => {
      controller.abort();
      gsap.killTweensOf(depth);
    };
  }
  const images = new AbortController();
  if (fine) {
    for (const mask of gsap.utils.toArray<HTMLElement>('[data-rail] [data-photo-depth]')) {
      const image = mask.querySelector('img');
      if (!image) continue;
      const steer = gsap.quickTo(image, 'xPercent', { duration: 0.8, ease: 'power3.out' });
      mask.addEventListener(
        'pointermove',
        (event) => {
          if (reduced.matches || event.buttons) return;
          const bounds = mask.getBoundingClientRect();
          steer(((event.clientX - bounds.left) / bounds.width - 0.5) * 2.8);
        },
        { signal: images.signal },
      );
      mask.addEventListener('pointerleave', () => steer(0), { signal: images.signal });
    }
  }
  let level = 0;
  function light() {
    if (document.hidden || !soundMeter) return;
    const next = audioLevel();
    level += (next - level) * 0.2;
    soundMeter.style.setProperty('--sound-level', String(0.56 + Math.min(level * 14, 0.8)));
  }
  gsap.ticker.add(light);
  window.addEventListener(
    'pagehide',
    (event) => {
      if (event.persisted) return;
      cancelDepth?.();
      images.abort();
      media.revert();
      gsap.ticker.remove(light);
    },
    { once: true },
  );
}
