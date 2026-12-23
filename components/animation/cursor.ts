import gsap from 'gsap';

export function initCursor() {
  const cursor = document.querySelector<HTMLElement>('[data-view-chip]');
  const ring = cursor?.querySelector<HTMLElement>('[data-cursor-ring]');
  const label = cursor?.querySelector<HTMLElement>('[data-cursor-label]');
  const canvas = document.querySelector<HTMLCanvasElement>('[data-cursor-trace]');
  const ctx = canvas?.getContext('2d');
  if (!cursor || !ring || !label || !canvas || !ctx) return;
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  const path: { x: number; y: number; age: number }[] = [];
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0;
  let visible = false;
  let ticking = false;
  let pressed = false;
  let labelled = false;
  function frame() {
    if (!ctx || !canvas || !ring || document.hidden) return;
    const dx = tx - x;
    const dy = ty - y;
    x += dx * 0.22;
    y += dy * 0.22;
    const speed = Math.min(Math.hypot(dx, dy), 45);
    gsap.set(cursor, { x, y });
    const stretch = pressed ? 0.67 : (labelled ? 1.5 : 1) + speed / 90;
    gsap.set(ring, { rotate: (Math.atan2(dy, dx) * 180) / Math.PI, scaleX: stretch, scaleY: pressed ? 0.67 : 1 });
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (visible && speed > 1.2) path.push({ x, y, age: 0 });
    for (const point of path) {
      point.age += 1;
      ctx.fillStyle = 'rgba(255,255,255,' + Math.max(0, 0.28 - point.age * 0.018) + ')';
      ctx.fillRect(point.x, point.y, 1.7, 1.7);
    }
    while (path[0]?.age > 16) path.shift();
    if (speed < 0.15 && !path.length) {
      ticking = false;
      gsap.ticker.remove(frame);
    }
  }
  function update() {
    if (!ticking) {
      ticking = true;
      gsap.ticker.add(frame);
    }
  }
  function resize() {
    if (!canvas) return;
    canvas.width = innerWidth;
    canvas.height = innerHeight;
  }
  function hide() {
    visible = false;
    if (cursor) cursor.style.visibility = 'hidden';
    update();
  }
  resize();
  canvas.style.visibility = 'visible';
  window.addEventListener('resize', resize, options);
  document.addEventListener(
    'pointermove',
    (event) => {
      const target = event.target as Element | null;
      if (
        event.pointerType !== 'mouse' ||
        target?.closest('input,textarea,[contenteditable],p,h1,h2') ||
        !getSelection()?.isCollapsed
      ) {
        hide();
        return;
      }
      const action = target?.closest<HTMLElement>('[data-cursor], [data-dragging]');
      const dialog = target?.closest('dialog[open]');
      if (dialog && !action) {
        hide();
        return;
      }
      const parent = dialog ?? document.body;
      if (cursor.parentElement !== parent) parent.append(cursor, canvas);
      const value = action?.dataset.cursor ?? action?.dataset.dragLabel ?? '';
      tx = event.clientX;
      ty = event.clientY;
      if (!visible) {
        x = tx;
        y = ty;
      }
      visible = true;
      cursor.style.visibility = 'visible';
      labelled = !!value;
      label.textContent = value;
      update();
    },
    options,
  );
  document.addEventListener(
    'pointerdown',
    () => {
      pressed = true;
      update();
    },
    options,
  );
  window.addEventListener(
    'pointerup',
    () => {
      pressed = false;
      update();
    },
    options,
  );
  document.documentElement.addEventListener('pointerleave', hide, options);
  document.addEventListener('keydown', hide, options);
  window.addEventListener(
    'pagehide',
    (event) => {
      if (event.persisted) {
        hide();
        return;
      }
      listeners.abort();
      gsap.ticker.remove(frame);
      canvas.width = 0;
      canvas.height = 0;
    },
    options,
  );
}
