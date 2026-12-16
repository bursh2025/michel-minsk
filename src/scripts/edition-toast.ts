import { createToast, ease } from './toast';

const story = document.querySelector<HTMLElement>('.avocado')!;
const part = (selector: string) => story.querySelector<HTMLElement>(selector)!;
const stage = part('.avocado-stage');
const scene = part('.avocado-scene');
const plate = part('.avocado-plate');
const light = part('.avocado-light');
const ring = part('.avocado-ring');
const title = part('.avocado-title');
const labels = [...story.querySelectorAll<HTMLElement>('.avocado-labels li')];
const moving = () => document.documentElement.classList.contains('motion-home');
const portrait = matchMedia('(max-width: 800px), (max-aspect-ratio: 1/1)');
// If a slow download completes mid-scene, ease into the current separation
// from the intact photograph instead of teleporting the plate and its labels.
let decodedAt = Infinity;
let start = 0;
const toast = createToast(part('.toast-stack'), () => {
  start = progress > .5 ? 1 : 0;
  decodedAt = progress > 0 && progress < 1 ? performance.now() : -Infinity;
  if (nearby && moving() && !frame) frame = requestAnimationFrame(tick);
});

let progress = 0;
let frame = 0;
let lastTime = 0;
let nearby = false;
let width = 0;
let height = 0;
let travel = 0;
let diameter = 0;
let rows: number[] = [];

function render(p: number) {
  if (!moving() || !width || !height || !diameter) return;
  const vertical = portrait.matches;
  // Slow the flight through its apex so the labels can be read on a single swipe.
  const blend = ease(performance.now() - decodedAt, 0, 360);
  const phase = start + (p - start) * blend;
  const t = phase < .36 ? .22 + phase * (.26 / .36) : phase < .64
    ? .48 + (phase - .36) * (.06 / .28) : .54 + (phase - .64) * (.24 / .36);
  const approach = ease(p, -.46, .06);
  const center = ease(p, -.05, .31) - ease(p, .69, 1.05);
  const leave = ease(p, .97, 1.39);
  const reveal = ease(p, .01, .28) - ease(p, .72, .99);
  const drop = toast.drop(t);
  const arc = Math.sin(center * Math.PI);
  const direction = p < .5 ? -1 : 1;
  const opening = 1 - approach;
  const scale = 1 + (vertical ? .29 : .34) * (1 - center) + .09 * arc - .27 * (opening + leave);
  const x = vertical ? 0 : width * (.02 + .14 * (1 - center) + .07 * (opening - leave));
  const y = height * ((vertical ? .327 : .287) * drop + (vertical ? .045 : 0) * (1 - center)
    + .115 * (opening - leave) - .055 * arc);
  const tilt = 12 * (opening - leave) + direction * arc * 5;

  // Keep the light behind the plate until it expands across the full stage.
  const radius = Math.hypot(width * .55, height * .6);
  light.style.transform = `translateX(${x * (1 - reveal)}px) scale(${2 * radius * reveal / width})`;
  const size = diameter * scale / width;
  ring.style.transform = `translate3d(${x}px,${y}px,0) rotate(${-23 + 31 * center + 22 * leave}deg) scale(${size})`;
  ring.style.opacity = String(.58 * (1 - reveal));
  const titleY = vertical ? Math.max(0, height - 525) * .17 * (1 - center) : 0;
  title.style.transform = `translateY(${titleY}px) scale(${1 - center * (vertical ? .1 : .18)})`;
  plate.style.transform = `translate3d(${x}px,${y}px,0) rotate(${tilt}deg) scale(${scale})`;
  toast.draw(t, diameter, scale, height, y, rows);

  labels.forEach((label, i) => {
    const delay = .018 * i;
    const appear = ease(phase, .21 + delay, .34 + delay) - ease(phase, .66 - delay, .79 - delay);
    label.style.opacity = String(appear);
    label.style.setProperty('--hidden-line', String(1 - appear));
    label.style.transform = `translateY(${(1 - appear) * 14}px)`;
  });
}

// Smooth discrete mouse-wheel steps without intercepting scrolling, touch or anchor jumps.
function tick(now: number) {
  frame = 0;
  if (!nearby || !moving() || !travel) return;
  const target = Math.max(-.46, Math.min(1.39, -story.getBoundingClientRect().top / travel));
  const delta = target - progress;
  if (Math.abs(delta) < .00025 || Math.abs(delta) > .62) {
    progress = target;
  } else {
    const ms = lastTime ? Math.min(40, now - lastTime) : 16;
    progress += delta * (1 - Math.exp(-ms / 66));
    frame = requestAnimationFrame(tick);
  }
  if (!frame && Number.isFinite(decodedAt) && now - decodedAt < 360) frame = requestAnimationFrame(tick);
  lastTime = frame ? now : 0;
  render(progress);
}

function layout() {
  if (!moving()) {
    toast.draw(0, 0, 1, 0, 0, []);
    for (const element of [plate, title, ...labels]) element.removeAttribute('style');
    return;
  }
  width = scene.clientWidth;
  height = scene.clientHeight;
  diameter = plate.offsetWidth;
  travel = story.offsetHeight - stage.offsetHeight;
  rows = portrait.matches ? [.307, .425, .55, .676] : [.108, .258, .415, .575];
  labels.forEach((label, i) => label.style.setProperty('--row', rows[i] * 100 + '%'));
  if (!travel) return;
  if (nearby) toast.load();
  progress = Math.max(-.46, Math.min(1.39, -story.getBoundingClientRect().top / travel));
  render(progress);
}

new IntersectionObserver(([entry]) => {
  nearby = entry.isIntersecting;
  if (nearby) layout();
}, { rootMargin: '140% 0px' }).observe(story);
window.addEventListener('scroll', () => {
  if (nearby && moving() && !frame) frame = requestAnimationFrame(tick);
}, { passive: true });
new ResizeObserver(layout).observe(scene);
portrait.addEventListener('change', layout);
layout();
