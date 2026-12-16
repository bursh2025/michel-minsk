import { draggableStrip } from './drag';
const one = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const all = <T extends HTMLElement = HTMLElement>(selector: string) => [...document.querySelectorAll<T>(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const cover = one('.cover');
const pair = one('.pair');
const dishes = one('.dishes');
const strips = all('.strip').map(track => ({
  track,
  items: [...track.querySelectorAll('a')],
}));
draggableStrip(dishes);

function depth(items: HTMLElement[]) {
  if (reduced.matches) return;
  for (const item of items) {
    const { left, width } = item.getBoundingClientRect();
    const ratio = (innerWidth - 2 * left - width) / (innerWidth + width);
    item.style.setProperty('--depth', String(Math.max(-1, Math.min(1, ratio))));
  }
}
function layout() {
  for (const { items } of strips) depth(items);
  paint();
}
let pending = false;
function paint() {
  pending = false;
  if (reduced.matches) return;
  const screen = cover.offsetHeight;
  if (scrollY <= screen + 50) cover.style.setProperty('--scroll', String(Math.max(0, Math.min(1, scrollY / screen))));
  const position = pair.getBoundingClientRect();
  const drift = (innerHeight - position.top) / (innerHeight + position.height);
  if (drift >= 0 && drift <= 1) pair.style.setProperty('--drift', -9 * drift + '%');
}
window.addEventListener('scroll', () => {
  if (!pending) {
    pending = true;
    requestAnimationFrame(paint);
  }
}, { passive:true });
for (const { track, items } of strips) {
  track.addEventListener('scroll', () => depth(items), { passive: true });
}
reduced.addEventListener('change', layout);
new ResizeObserver(layout).observe(cover);
window.addEventListener('pageshow', layout);
layout();
