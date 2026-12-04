import { createFlock } from './flock.js';

const root = document.documentElement;
// Preview other palettes with ?palette=ion or ?palette=infrared
const pal = new URLSearchParams(location.search).get('palette');
if (pal && /^(starling|ion|infrared)$/.test(pal)) root.dataset.palette = pal;

const canvas = document.getElementById('flock');
const sky = canvas.parentElement;
const btn = document.getElementById('motion');
const loopEl = document.getElementById('hud-loop'), passEl = document.getElementById('hud-pass');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const narrow = matchMedia('(max-width: 640px)');

let lastHud = 0;
const flock = createFlock(canvas, {
  count: narrow.matches ? 1500 : (navigator.hardwareConcurrency || 4) < 4 ? 2000 : 3000,
  center: narrow.matches ? [0.5, 0.25] : [0.68, 0.42],
  size: narrow.matches ? 0.5 : 0.37,
  hud(frames, phase) {
    const now = performance.now();
    if (now - lastHud < 100) return; lastHud = now;
    loopEl.textContent = phase.toFixed(3);
    passEl.textContent = String(frames).padStart(6, '0');
  }
});

// Motion state: user choice wins, otherwise follow the OS setting.
let userPaused = null;            // null = follow prefers-reduced-motion
let visible = true, pageVisible = !document.hidden;
const fig = document.querySelector('.loop-fig svg');
function wantsMotion() { return (userPaused === null ? !reduce.matches : !userPaused); }
function sync() {
  const on = wantsMotion();
  btn.setAttribute('aria-pressed', String(!on));
  btn.textContent = on ? 'Pause motion' : 'Play motion';
  if (fig) on ? fig.unpauseAnimations() : fig.pauseAnimations();
  if (on && visible && pageVisible) flock.start(); else { flock.stop(); flock.render(flock.t); }
}
btn.addEventListener('click', () => { userPaused = wantsMotion(); sync(); });
reduce.addEventListener('change', sync);
document.addEventListener('visibilitychange', () => { pageVisible = !document.hidden; sync(); });

// Pause when the hero is off-screen: content-visibility state when supported, IntersectionObserver otherwise.
if ('contentVisibility' in document.documentElement.style) {
  sky.addEventListener('contentvisibilityautostatechange', (e) => { visible = !e.skipped; sync(); });
} else {
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { rootMargin: '200px' }).observe(sky);
}
new ResizeObserver(() => flock.resize()).observe(canvas);
sync();
