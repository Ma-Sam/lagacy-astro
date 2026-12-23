import { scrollToTarget } from '@/components/animation/lenis-instance';
import { leavePage, resetTransition } from '@/components/animation/page-transition';
import { site } from '@/data/site';
import { sound } from '@/components/animation/audio';
import { motionEnabled } from '@/utils/dom';

export default function init() {
  document.addEventListener('click', (event) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[href]');
    if (!link || link.target || link.hasAttribute('download') || link.hasAttribute('data-no-transition')) return;
    const url = new URL(link.href);
    if (url.origin !== location.origin || !/^https?:$/.test(url.protocol)) return;
    document.dispatchEvent(new CustomEvent('legacy:navigate'));
    if (!motionEnabled()) return;
    if (url.pathname === location.pathname && url.search === location.search) {
      const target = !url.hash ? document.body : document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      if (url.hash !== location.hash) history.pushState(null, '', url.href);
      if (target !== document.body) {
        if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
      scrollToTarget(target === document.body ? 0 : target);
      return;
    }
    event.preventDefault();
    sound('navigate');
    leavePage(url, link.dataset.label ?? site.name, event.clientX > innerWidth / 2);
  });
  addEventListener('pageshow', (event) => {
    if (event.persisted) resetTransition();
  });
}
