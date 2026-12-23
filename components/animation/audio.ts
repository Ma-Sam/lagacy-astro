type Cue =
  'opening' | 'formation' | 'signature' | 'arrive' | 'menu' | 'close' | 'navigate' | 'hover' | 'click' | 'gallery';

const score = {
  opening: [44, 1.8, 0.36, 110],
  formation: [77, 1.18, 0.24, 710],
  signature: [57, 0.86, 0.28, 330],
  arrive: [45, 0.7, 0.23, 220],
  menu: [63, 0.56, 0.19, 510],
  close: [51, 0.42, 0.17, 290],
  navigate: [54, 0.71, 0.24, 600],
  hover: [133, 0.11, 0.047, 680],
  click: [90, 0.15, 0.09, 420],
  gallery: [69, 0.29, 0.11, 360],
} as const satisfies Record<Cue, readonly number[]>;

let context: AudioContext | undefined;
let master: GainNode | undefined;
let analyser: AnalyserNode | undefined;
let samples: Float32Array<ArrayBuffer> | undefined;
let texture: AudioBuffer | undefined;
let pending: Cue | undefined;
let resuming: Promise<void> | undefined;
let lastHover = 0;
let muted = false;
let button: HTMLButtonElement | null;

function play(cue: Cue) {
  if (!context || !master || !texture || muted || context.state !== 'running') return;
  const [frequency, duration, volume, tone] = score[cue];
  const now = context.currentTime;
  const voice = context.createOscillator();
  const noise = context.createBufferSource();
  const filter = context.createBiquadFilter();
  const envelope = context.createGain();
  const balance = context.createGain();
  voice.type = 'sine';
  voice.frequency.setValueAtTime(frequency * 1.37, now);
  voice.frequency.exponentialRampToValueAtTime(frequency, now + duration);
  noise.buffer = texture;
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(tone * 0.4, now);
  filter.frequency.exponentialRampToValueAtTime(tone, now + duration * 0.38);
  filter.frequency.exponentialRampToValueAtTime(tone * 0.22, now + duration);
  balance.gain.value = cue === 'hover' ? 0.9 : 0.53;
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.exponentialRampToValueAtTime(volume, now + Math.min(0.13, duration * 0.38));
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  voice.connect(envelope);
  noise.connect(filter).connect(balance).connect(envelope);
  envelope.connect(master);
  voice.start(now);
  noise.start(now, Math.random() * 0.15);
  voice.stop(now + duration);
  noise.stop(now + duration);
  voice.onended = () => {
    voice.disconnect();
    noise.disconnect();
    filter.disconnect();
    balance.disconnect();
    envelope.disconnect();
  };
}

function prepare() {
  if (context) return;
  context = new AudioContext();
  master = context.createGain();
  master.gain.value = muted ? 0 : 0.29;
  analyser = context.createAnalyser();
  analyser.fftSize = 256;
  samples = new Float32Array(analyser.fftSize);
  master.connect(analyser).connect(context.destination);
  texture = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const channel = texture.getChannelData(0);
  let sample = 0;
  for (let i = 0; i < channel.length; i++) {
    sample = (sample + (Math.random() * 2 - 1) * 0.18) * 0.94;
    channel[i] = sample * 2.6;
  }
}

function resume(opening = false) {
  try {
    prepare();
    if (!context || context.state === 'running') {
      if (pending) play(pending);
      else if (opening && document.documentElement.classList.contains('is-loading')) play('opening');
      pending = undefined;
      return;
    }
    // Call resume again during a trusted event even if the autoplay attempt is pending.
    resuming = context
      .resume()
      .then(() => {
        if (pending) play(pending);
        else if (opening && document.documentElement.classList.contains('is-loading')) play('opening');
        pending = undefined;
      })
      .catch(() => {})
      .finally(() => {
        resuming = undefined;
      });
  } catch {}
}

export function sound(cue: Cue) {
  if (muted) return;
  if (cue === 'hover') {
    if (performance.now() - lastHover < 145 || context?.state !== 'running') return;
    lastHover = performance.now();
  }
  if (context?.state === 'running') play(cue);
}

export function audioLevel() {
  if (!analyser || !samples || context?.state !== 'running') return 0;
  analyser.getFloatTimeDomainData(samples);
  let power = 0;
  for (const sample of samples) power += sample * sample;
  return Math.sqrt(power / samples.length);
}

export function initAudio(attemptOpening: boolean) {
  button = document.querySelector('[data-sound]');
  if (!button || typeof AudioContext === 'undefined') return;
  try {
    muted = localStorage.getItem('legacy:muted') === 'true';
  } catch {}
  button.hidden = false;
  const updateMute = () => {
    if (!button) return;
    button.setAttribute('aria-pressed', String(muted));
    button.dataset.cursor = (muted ? button.dataset.soundPlay : button.dataset.soundPause) ?? '';
  };
  updateMute();
  button.addEventListener('click', () => {
    muted = !muted;
    updateMute();
    try {
      localStorage.setItem('legacy:muted', String(muted));
    } catch {}
    if (master && context) master.gain.setTargetAtTime(muted ? 0 : 0.29, context.currentTime, 0.02);
    if (!muted) {
      pending ??= 'click';
      resume();
    } else pending = undefined;
  });
  const unlock = (event: Event) => {
    if (!event.isTrusted || muted || context?.state === 'running') return;
    const target = event.target as Element | null;
    if (target?.closest('[data-sound]')) return;
    pending ??= target?.closest('[data-menu-open]') ? 'menu' : target?.closest('[data-photo]') ? 'gallery' : 'click';
    resume();
  };
  document.addEventListener('pointerdown', unlock, true);
  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Tab') unlock(event);
    },
    true,
  );
  document.addEventListener('pointerover', (event) => {
    const target = (event.target as Element | null)?.closest('a, button');
    if (target && !target.contains(event.relatedTarget as Node | null)) sound('hover');
  });
  document.addEventListener('click', (event) => {
    if (
      (event.target as Element | null)?.closest(
        'a:not([data-photo]), button:not([data-sound], [data-menu-open], [data-menu-close], [data-rail-step], [data-viewer-step])',
      ) &&
      !resuming
    )
      sound('click');
  });
  if (attemptOpening && !muted) {
    resume(true);
  }
  window.addEventListener('pagehide', () => {
    void context?.suspend().catch(() => {});
  });
}
