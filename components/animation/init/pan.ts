import gsap from 'gsap';
import { $, $$, motionEnabled } from '@/utils/dom';

export default function init() {
  if (!motionEnabled()) return;
  $$('[data-pan]').forEach((section) => {
    const track = $('[data-pan-track]', section);
    const progress = $('[data-pan-progress]', section);
    if (!track) return;

    gsap.matchMedia().add('(min-width: 1024px)', () => {
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
      if (!distance()) return;
      const rtl = getComputedStyle(track).direction === 'rtl';
      const pan = gsap.to(track, {
        x: () => (rtl ? 1 : -1) * distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      if (progress) {
        gsap.to(progress, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: section, start: 'top top', end: () => `+=${distance()}`, scrub: 1 },
        });
      }

      $$('[data-pan-parallax]', track).forEach((image) => {
        gsap.fromTo(
          image,
          { xPercent: -7, scale: 1.18 },
          {
            xPercent: 7,
            scale: 1.18,
            ease: 'none',
            scrollTrigger: {
              trigger: image.parentElement,
              containerAnimation: pan,
              start: rtl ? 'right left' : 'left right',
              end: rtl ? 'left right' : 'right left',
              scrub: true,
            },
          },
        );
      });
    });
  });
}
