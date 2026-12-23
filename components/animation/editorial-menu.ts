import gsap from 'gsap';
import { getLenis } from '@/components/animation/lenis-instance';
import { sound } from '@/components/animation/audio';
import { motionEnabled } from '@/utils/dom';

export function initMenu() {
  const menu = document.querySelector<HTMLDialogElement>('[data-menu]');
  const trigger = document.querySelector<HTMLButtonElement>('[data-menu-open]');
  const closer = menu?.querySelector<HTMLButtonElement>('[data-menu-close]');
  if (!menu || !trigger || !closer || typeof menu.showModal !== 'function') return;
  trigger.hidden = false;
  const links = Array.from(menu.querySelectorAll<HTMLAnchorElement>('nav a'));
  const picture = menu.querySelector('.menu-picture');
  const previews = picture?.querySelectorAll<HTMLImageElement>('[data-menu-image]');
  function preview(key: string | undefined) {
    if (!key || !picture?.querySelector('[data-menu-image="' + key + '"]')) return;
    previews?.forEach((image) => image.classList.toggle('is-preview', image.dataset.menuImage === key));
  }
  for (const link of links) {
    const activate = () => preview(link.dataset.menuPreview);
    link.addEventListener('pointerenter', activate);
    link.addEventListener('focus', activate);
  }
  menu
    .querySelector('nav')
    ?.addEventListener('pointerleave', () =>
      preview(menu.querySelector<HTMLElement>('[aria-current="page"]')?.dataset.menuPreview),
    );
  let animation: gsap.core.Timeline | undefined;
  let navigating = false;
  let closing = false;

  function close(animate = true) {
    if (!menu?.open || closing) return;
    closing = true;
    animation?.kill();
    sound('close');
    if (!animate || !motionEnabled()) {
      menu.close();
      return;
    }
    animation = gsap
      .timeline({ onComplete: () => menu.close() })
      .to(links, { y: -16, opacity: 0, duration: 0.22, stagger: 0.026 })
      .to(menu, { clipPath: 'inset(0 0 100% 0)', duration: 0.36, ease: 'power3.inOut' }, '-=.12');
  }
  trigger.addEventListener('click', () => {
    navigating = false;
    closing = false;
    menu.showModal();
    trigger.setAttribute('aria-expanded', 'true');
    getLenis()?.stop();
    sound('menu');
    if (!motionEnabled()) return;
    animation?.kill();
    animation = gsap
      .timeline()
      .fromTo(
        menu,
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0 0)', duration: 0.58, ease: 'power4.inOut' },
      )
      .fromTo(
        links,
        { y: 29, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.42, stagger: 0.07, clearProps: 'opacity,y', ease: 'power3.out' },
        0.3,
      );
    if (picture)
      animation.fromTo(
        picture,
        { clipPath: 'inset(100% 0 0 0)' },
        { clipPath: 'inset(0 0 0 0)', duration: 0.67 },
        0.28,
      );
  });
  closer.addEventListener('click', () => close());
  menu.addEventListener('cancel', (event) => {
    event.preventDefault();
    close();
  });
  menu.addEventListener('close', () => {
    if (menu.open) return;
    trigger.setAttribute('aria-expanded', 'false');
    if (!navigating) {
      getLenis()?.start();
      trigger.focus();
    }
  });
  document.addEventListener('legacy:navigate', () => {
    if (!menu.open) return;
    navigating = true;
    getLenis()?.start();
    close(false);
  });
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted || !menu.open) return;
    animation?.kill();
    menu.close();
    trigger.setAttribute('aria-expanded', 'false');
    getLenis()?.start();
  });
}
