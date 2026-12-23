import { getLenis } from '@/components/animation/lenis-instance';
import { sound } from '@/components/animation/audio';
import { motionEnabled } from '@/utils/dom';

export function initGallery() {
  const viewer = document.querySelector<HTMLDialogElement>('[data-viewer]');
  const image = viewer?.querySelector<HTMLImageElement>('[data-viewer-image]');
  const caption = viewer?.querySelector<HTMLElement>('[data-viewer-caption]');
  let photos: HTMLAnchorElement[] = [];
  let active = 0;
  let opener: HTMLAnchorElement | undefined;
  const rtl = document.documentElement.dir === 'rtl';
  const direction = rtl ? -1 : 1;

  function show(index: number) {
    if (!viewer || !image || !caption || !photos.length) return;
    active = (index + photos.length) % photos.length;
    const source = photos[active];
    image.src = source.href;
    image.alt = source.dataset.alt ?? '';
    caption.textContent = source.dataset.caption ?? image.alt;
    sound('gallery');
  }

  viewer?.querySelector('[data-viewer-close]')?.addEventListener('click', () => viewer.close());
  viewer?.querySelectorAll<HTMLButtonElement>('[data-viewer-step]').forEach((button) => {
    button.addEventListener('click', () => show(active + Number(button.dataset.viewerStep)));
  });
  viewer?.addEventListener('click', (event) => {
    if (event.target === viewer) viewer.close();
  });
  viewer?.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(active + (event.key === 'ArrowRight' ? direction : -direction));
  });
  viewer?.addEventListener('close', () => {
    getLenis()?.start();
    opener?.focus({ preventScroll: true });
    image?.removeAttribute('src');
    sound('close');
  });

  for (const gallery of document.querySelectorAll<HTMLElement>('[data-gallery]')) {
    const links = Array.from(gallery.querySelectorAll<HTMLAnchorElement>('[data-photo]'));
    const rail = gallery.querySelector<HTMLElement>('[data-rail]');
    if (viewer && typeof viewer.showModal === 'function') {
      links.forEach((link, index) =>
        link.addEventListener('click', (event) => {
          if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          photos = links;
          opener = link;
          viewer.showModal();
          getLenis()?.stop();
          show(index);
        }),
      );
    }
    if (!rail) continue;
    const controls = gallery.querySelector<HTMLElement>('[data-gallery-controls]');
    if (controls) controls.hidden = false;
    const slide = () => {
      const first = links[0]?.closest('figure');
      return (
        (first?.getBoundingClientRect().width ?? rail.clientWidth) +
        Number.parseFloat(getComputedStyle(rail).columnGap || '0')
      );
    };
    controls?.querySelectorAll<HTMLButtonElement>('[data-rail-step]').forEach((button) => {
      button.addEventListener('click', () => {
        rail.scrollBy({
          left: slide() * Number(button.dataset.railStep) * direction,
          behavior: motionEnabled() ? 'smooth' : 'auto',
        });
        sound('gallery');
      });
    });
    let pointer: number | undefined;
    let startX = 0;
    let startScroll = 0;
    let dragged = false;
    rail.addEventListener('dragstart', (event) => event.preventDefault());
    rail.addEventListener('pointerdown', (event) => {
      if (event.pointerType !== 'mouse' || event.button !== 0) return;
      pointer = event.pointerId;
      startX = event.clientX;
      startScroll = rail.scrollLeft;
      dragged = false;
    });
    rail.addEventListener('pointermove', (event) => {
      if (event.pointerId !== pointer) return;
      const delta = event.clientX - startX;
      if (!dragged && Math.abs(delta) < 7) return;
      if (!dragged) {
        dragged = true;
        rail.setPointerCapture(event.pointerId);
        rail.dataset.dragging = '';
        sound('gallery');
      }
      rail.scrollLeft = startScroll - delta;
    });
    function settle(event: PointerEvent) {
      if (event.pointerId !== pointer) return;
      pointer = undefined;
      delete rail!.dataset.dragging;
      if (dragged)
        setTimeout(() => {
          dragged = false;
        }, 0);
    }
    window.addEventListener('pointerup', settle);
    window.addEventListener('pointercancel', settle);
    rail.addEventListener(
      'click',
      (event) => {
        if (dragged) {
          event.preventDefault();
          event.stopPropagation();
        }
      },
      true,
    );
  }
}
