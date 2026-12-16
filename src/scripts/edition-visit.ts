const map = document.querySelector<HTMLElement>('.district')!;
const atlas = map.querySelector<HTMLElement>('.district-atlas')!;
const locate = document.querySelector<HTMLButtonElement>('.locate-cafe')!;
let left = 0;
let top = 0;

function moved() {
  locate.hidden = Math.hypot(map.scrollLeft - left, map.scrollTop - top) < 32;
}

function centerMap() {
  left = (atlas.offsetWidth - map.clientWidth) / 2;
  top = Math.max(0, .44 * atlas.offsetHeight - map.clientHeight / 2);
  map.scrollTo(left, top);
  moved();
}

new ResizeObserver(centerMap).observe(map);
const streets = new IntersectionObserver(entries => {
  for (const entry of entries) {
    (entry.target as HTMLElement).style.opacity = entry.intersectionRatio >= .99 ? '1' : '0';
  }
}, { root: map, threshold: .99 });
map.querySelectorAll('.district-street').forEach(label => streets.observe(label));
map.addEventListener('scroll', moved, { passive: true });
locate.addEventListener('click', () => {
  map.focus({ preventScroll: true });
  map.scrollTo({ left, top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
});

// Keep native touch, trackpad and keyboard scrolling. Mouse drag adds the same movement.
let drag: { id: number; x: number; y: number } | undefined;
map.addEventListener('pointerdown', e => {
  if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target as Element).closest('a')) return;
  drag = { id: e.pointerId, x: map.scrollLeft + e.clientX, y: map.scrollTop + e.clientY };
  map.setPointerCapture(e.pointerId);
});
map.addEventListener('pointermove', e => {
  if (drag?.id === e.pointerId) map.scrollTo(drag.x - e.clientX, drag.y - e.clientY);
});
map.addEventListener('lostpointercapture', () => { drag = undefined; });

export {};
