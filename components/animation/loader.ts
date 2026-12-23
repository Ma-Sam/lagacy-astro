import gsap from 'gsap';
import { getLenis } from '@/components/animation/lenis-instance';
import { audioLevel, sound } from '@/components/animation/audio';

export default function playLoader(duration: number, done: () => void) {
  const root = document.documentElement;
  const loader = document.querySelector<HTMLElement>('[data-loader]');
  if (!loader) {
    done();
    return;
  }
  const canvas = loader.querySelector<HTMLCanvasElement>('canvas');
  const ctx = canvas?.getContext('2d');
  const logo = loader.querySelector<HTMLImageElement>('[data-opening-logo]');
  const light = loader.querySelector('[data-opening-light]');
  const sweep = loader.querySelector('[data-opening-sweep]');
  const page = document.querySelector<HTMLElement>('[data-page]');
  const state = { gather: 0, glow: 0 };
  const points = Array.from({ length: window.innerWidth < 700 ? 75 : 175 }, () => ({
    x: Math.random(),
    y: Math.random(),
    size: Math.random() * 1.8 + 0.3,
    dx: Math.random() - 0.5,
    dy: Math.random() - 0.5,
  }));
  let artworkBounds: DOMRect | undefined;
  const targets: { x: number; y: number }[] = [];

  function sampleArtwork() {
    if (!logo || !logo.naturalWidth || !loader?.isConnected) return;
    const sample = document.createElement('canvas');
    sample.width = 160;
    sample.height = 83;
    const pixels = sample.getContext('2d', { willReadFrequently: true });
    if (!pixels) return;
    pixels.drawImage(logo, 0, 0, sample.width, sample.height);
    const marks = pixels.getImageData(0, 0, sample.width, sample.height).data;
    for (let y = 0; y < sample.height; y += 2) {
      for (let x = 0; x < sample.width; x += 2) {
        if (marks[(y * sample.width + x) * 4] > 170) targets.push({ x: x / sample.width, y: y / sample.height });
      }
    }
    artworkBounds = logo.getBoundingClientRect();
  }
  if (logo?.complete) sampleArtwork();
  else logo?.addEventListener('load', sampleArtwork, { once: true });

  function render() {
    if (!ctx || !canvas || document.hidden) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      artworkBounds = logo?.getBoundingClientRect();
    }
    ctx.clearRect(0, 0, w, h);
    const level = Math.min(1, audioLevel() * 15);
    ctx.fillStyle = '#f5f5f5';
    for (const [index, p] of points.entries()) {
      const target = targets[Math.floor((index * targets.length) / points.length)];
      const goalX =
        target && artworkBounds ? artworkBounds.left + target.x * artworkBounds.width : w / 2 + p.dx * w * 0.33;
      const goalY =
        target && artworkBounds ? artworkBounds.top + target.y * artworkBounds.height : h / 2 + p.dy * h * 0.11;
      ctx.globalAlpha = state.glow * (0.18 + level + p.y * 0.45);
      const x = p.x * w * (1 - state.gather) + goalX * state.gather;
      const y = p.y * h * (1 - state.gather) + goalY * state.gather;
      ctx.fillRect(x, y, p.size, p.size);
    }
  }

  getLenis()?.stop();
  if (page) page.inert = true;
  const controls = Array.from(document.querySelectorAll<HTMLElement>('.masthead, .final-trace'));
  controls.forEach((element) => {
    element.inert = true;
  });
  let finished = false;
  const timeline = gsap.timeline({ onComplete: finish });
  const timer = window.setTimeout(finish, (duration + 0.65) * 1000);
  function finish() {
    if (finished) return;
    finished = true;
    clearTimeout(timer);
    timeline.kill();
    gsap.ticker.remove(render);
    if (page) page.inert = false;
    controls.forEach((element) => {
      element.inert = false;
    });
    root.classList.remove('is-loading');
    loader?.remove();
    getLenis()?.start();
    done();
  }
  gsap.ticker.add(render);
  timeline
    .fromTo(light, { xPercent: -14, opacity: 0 }, { xPercent: 12, opacity: 0.43, duration: 2.4 }, 0.22)
    .to(state, { glow: 0.65, duration: 1.25 }, 0.52)
    .to(state, { gather: 1, duration: 1.65, ease: 'power3.inOut' }, 1.08)
    .call(() => sound('formation'), [], 1.78)
    .fromTo(
      logo,
      { opacity: 0, clipPath: 'inset(0 100% 32% 0)' },
      { opacity: 1, clipPath: 'inset(0 0 32% 0)', duration: 0.93, ease: 'power3.inOut' },
      1.8,
    )
    .fromTo(
      sweep,
      { xPercent: -68, opacity: 0 },
      { xPercent: 72, opacity: 0.42, duration: 1.18, ease: 'power2.inOut' },
      2.05,
    )
    .to(state, { glow: 0, duration: 0.78 }, 2.55)
    .call(() => sound('signature'), [], 2.95)
    .to(logo, { clipPath: 'inset(0 0 0 0)', duration: 0.56, ease: 'power3.out' }, 2.95)
    .to(sweep, { opacity: 0, duration: 0.22 }, 3.08)
    .call(() => sound('arrive'), [], duration - 0.8)
    .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 0.86, ease: 'power4.inOut' }, duration - 0.86);
  window.addEventListener('pagehide', finish, { once: true });
}
