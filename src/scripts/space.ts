const track = document.querySelector<HTMLElement>('.scenes')!;
const gallery = track.closest('section')!;
const views = [...track.querySelectorAll('a')];
const popup = gallery.querySelector('dialog')!;
const big = popup.querySelector<HTMLElement>('.big-view')!;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
const wrap = (i: number) => (i + views.length) % views.length;
const count = (i: number) => String(i).padStart(2, '0');
function indicate() {
  const offset = track.getBoundingClientRect().left;
  const item = views.reduce((best, view) => Math.abs(view.getBoundingClientRect().left - offset)
    < Math.abs(best.getBoundingClientRect().left - offset) ? view : best);
  current = views.indexOf(item);
  const el = gallery.querySelector('.space-count')!;
  const caption = count(current + 1) + ' / ' + count(views.length);
  if (el.textContent !== caption) el.textContent = caption;
}
function move(i: number, immediate = false) {
  current = wrap(i);
  const left = views[current].offsetLeft - views[0].offsetLeft;
  track.scrollTo({left, behavior: immediate || motion.matches ? 'instant' : 'smooth'});
}
function present(i: number) {
  current = wrap(i);
  const item = views[current];
  const photo = new Image();
  photo.alt = item.querySelector('img')!.alt;
  photo.src = item.href;
  big.replaceChildren(photo);
  popup.querySelector('#view-title')!.textContent = count(current + 1) + '  ·  ' + item.querySelector('figcaption')!.lastChild!.textContent;
}
function step(n: number) {
  if (popup.open) present(current + n);
  else move(current + n);
}
gallery.querySelector<HTMLElement>('.space-nav')!.hidden = false;
for (const el of gallery.querySelectorAll<HTMLButtonElement>('[data-step]')) {
  el.addEventListener('click', () => step(Number(el.dataset.step)));
}
let timer: number;
track.addEventListener('scroll', () => {
  clearTimeout(timer);
  timer = window.setTimeout(() => { if (!popup.open) indicate(); }, 105);
}, {passive: true});
gallery.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    step(e.key === 'ArrowRight' ? 1 : -1);
  }
});
if (typeof popup.showModal === 'function') {
  views.forEach((v, i) => v.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    present(i);
    popup.showModal();
  }));
  popup.querySelector('.dismiss')!.addEventListener('click', () => popup.close());
  popup.addEventListener('click', e => { if (e.target === popup) popup.close(); });
  popup.addEventListener('close', () => {
    big.replaceChildren();
    move(current, true);
    views[current].focus({preventScroll:true});
    indicate();
  });
  let startX = 0;
  let startY = 0;
  big.addEventListener('touchstart', e => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  }, {passive:true});
  big.addEventListener('touchend', e => {
    const delta = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(delta) > Math.max(50, Math.abs(dy)) && !e.touches.length) step(delta < 0 ? 1 : -1);
  }, {passive:true});
}
indicate();
export {};
