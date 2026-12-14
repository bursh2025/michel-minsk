const gallery = document.querySelector<HTMLElement>('.space')!;
const photos = [...gallery.querySelectorAll<HTMLAnchorElement>('.scene')];
const popup = gallery.querySelector('dialog')!;
const big = popup.querySelector<HTMLElement>('.big-view')!;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let opened = 0;
let revision = 0;
const ease = 'cubic-bezier(.22,.72,.24,1)';

async function present(index: number) {
  const request = ++revision;
  const direction = Math.sign(index - opened);
  opened = (index + photos.length) % photos.length;
  const item = photos[opened];
  const photo = new Image();
  if (item.dataset.grade) photo.dataset.grade = item.dataset.grade;
  const preview = item.querySelector('img')!;
  photo.alt = preview.alt;
  photo.draggable = false;
  // Start with the decoded slide. Upgrade only if the viewer needs more pixels.
  photo.src = preview.currentSrc || item.href;
  async function upgrade() {
    if (photo.src === item.href) return;
    try {
      await photo.decode();
      if (request !== revision || !popup.open) return;
      const displayWidth = Math.min(big.clientWidth, big.clientHeight * photo.naturalWidth / photo.naturalHeight);
      if (photo.naturalWidth >= displayWidth * devicePixelRatio) return;
      const full = new Image();
      full.src = item.href;
      await full.decode();
      if (request === revision && popup.open) photo.src = full.src;
    } catch { /* Keep the responsive preview when the original is unavailable. */ }
  }
  if (!big.childElementCount || motion.matches) {
    big.replaceChildren(photo);
    void upgrade();
    return;
  }
  // A slow connection must not leave the viewer blank between frames.
  await photo.decode().catch(() => { photo.src = item.href; });
  if (request !== revision || !popup.open) return;
  const previous = big.lastElementChild!;
  big.append(photo);
  void upgrade();
  const shift = direction * Math.min(95, big.clientWidth * .1);
  const timing = {duration: 620, easing: ease};
  previous.animate([
    {opacity: getComputedStyle(previous).opacity, transform: getComputedStyle(previous).transform},
    {opacity: 0, transform: `translateX(${-shift}px)`},
  ], timing).onfinish = () => previous.remove();
  photo.animate([
    {opacity: 0, transform: `translateX(${shift}px)`},
    {opacity: 1, transform: 'none'},
  ], timing);
}

function arrow(event: KeyboardEvent) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return 0;
  event.preventDefault();
  return event.key === 'ArrowRight' ? 1 : -1;
}

for (const track of gallery.querySelectorAll<HTMLElement>('.scenes')) {
  const slides = [...track.querySelectorAll<HTMLAnchorElement>('.scene')];
  const offset = (i: number) => slides[i].offsetLeft - slides[0].offsetLeft;
  const nearest = () => slides.reduce((best, _, i) =>
    Math.abs(offset(i) - track.scrollLeft) < Math.abs(offset(best) - track.scrollLeft) ? i : best, 0);
  let frame = 0;
  function stop() {
    cancelAnimationFrame(frame);
    track.classList.remove('settling');
  }
  track.addEventListener('wheel', stop, {passive: true});
  function move(i: number) {
    const target = Math.max(0, Math.min(slides.length - 1, i));
    cancelAnimationFrame(frame);
    track.classList.add('settling');
    const from = track.scrollLeft;
    const distance = offset(target) - from;
    const duration = 420 + 340 * Math.min(1, Math.abs(distance) / track.clientWidth);
    const start = performance.now();
    function tick(now: number) {
      const t = motion.matches ? 1 : Math.max(0, Math.min(1, (now - start) / duration));
      // Start from the release position and ease into the next snap point.
      track.scrollLeft = from + distance * (1 - (1 - t) ** 3 * (1 + 1.6 * t));
      if (t < 1) frame = requestAnimationFrame(tick);
      else stop();
    }
    frame = requestAnimationFrame(tick);
    return slides[target];
  }

  // The browser keeps vertical scrolling and pinch zoom.
  let drag: {id: number; start: number; y: number; left: number; index: number} | null = null;
  let dragged = false;
  track.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    dragged = false;
    drag = { id: e.pointerId, start: e.clientX, y: e.clientY, left: track.scrollLeft, index: nearest() };
  });
  track.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId || (e.pointerType === 'mouse' && !(e.buttons & 1))) return;
    const dx = drag.start - e.clientX;
    if (!dragged && Math.abs(dx) < Math.max(6, Math.abs(e.clientY - drag.y))) return;
    if (!dragged) {
      drag.left = track.scrollLeft;
      drag.index = nearest();
      track.setPointerCapture(e.pointerId);
      track.classList.add('dragging');
      stop();
      dragged = true;
    }
    track.scrollLeft = drag.left + dx;
  });
  function release(e: PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    if (dragged) {
      const dx = drag.start - e.clientX;
      const i = nearest();
      const step = e.type === 'pointerup' && Math.abs(dx) > 46 && i === drag.index ? Math.sign(dx) : 0;
      move(i + step);
      track.classList.remove('dragging');
    }
    drag = null;
  }
  track.addEventListener('pointerup', release);
  track.addEventListener('pointercancel', release);
  track.addEventListener('keydown', e => {
    const step = arrow(e);
    if (step) move(nearest() + step).focus({preventScroll: true});
  });
  track.addEventListener('click', e => {
    if (e.detail && dragged) {
      e.preventDefault();
      dragged = false;
      return;
    }
    const item = (e.target as Element).closest<HTMLAnchorElement>('.scene');
    if (!item || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !popup.showModal) return;
    e.preventDefault();
    present(photos.indexOf(item));
    popup.showModal();
  });
}

popup.querySelector('.dismiss')!.addEventListener('click', () => popup.close());
popup.addEventListener('click', e => { if (e.target === popup) popup.close(); });
popup.addEventListener('close', () => {
  revision++;
  big.replaceChildren();
});
popup.addEventListener('keydown', e => {
  const step = arrow(e);
  if (step) present(opened + step);
});

let startX = 0;
big.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0) return;
  startX = e.clientX;
  big.setPointerCapture(e.pointerId);
});
big.addEventListener('pointermove', e => {
  if (!big.hasPointerCapture(e.pointerId) || motion.matches) return;
  big.style.translate = `${(e.clientX - startX) * .25}px`;
});
big.addEventListener('pointerup', e => {
  if (!big.hasPointerCapture(e.pointerId)) return;
  const dx = startX - e.clientX;
  if (Math.abs(dx) > 45) {
    present(opened + Math.sign(dx));
  }
});
big.addEventListener('lostpointercapture', () => {
  const from = big.style.translate;
  big.style.removeProperty('translate');
  if (from && !motion.matches) big.animate([{translate: from}, {translate: '0px'}], {duration: 480, easing: ease});
});
let lastWheel = -Infinity;
popup.addEventListener('wheel', e => {
  if (e.ctrlKey) return;
  e.preventDefault();
  const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (delta && e.timeStamp - lastWheel > 230) present(opened + Math.sign(delta));
  lastWheel = e.timeStamp;
}, {passive: false});

export {};
