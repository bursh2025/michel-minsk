// Frame positions follow native scroll. No timer, wheel handler or video download.
import { createToast, ease } from './toast';

const story = document.querySelector<HTMLElement>('[data-story]')!;
const element = (selector: string) => story.querySelector<HTMLElement>(selector)!;
const stage = element('.stage');
const hero = element('.hero');
const plate = element('.flying-plate');
const orbit = element('.orbit');
const iris = element('.iris');
const headline = element('.headline');
const options = element('.hero-options');
const spotlight = element('.spotlight');
const title = element('.spotlight h2');
const price = element('.focus-link');
const selection = element('.selection');
const selectionTitle = element('.selection-top');
const notes = Array.from(spotlight.querySelectorAll<HTMLElement>('.note'), note => ({
  note,
  path: note.querySelector('path')!,
  label: note.querySelector('span')!,
}));
const words = Array.from(title.children) as HTMLElement[];
const dishes = Array.from(selection.querySelectorAll<HTMLElement>('.serving > .dish-photo'));
const captions = Array.from(selection.querySelectorAll<HTMLElement>('.feature-info'));
const buttons = Array.from(story.querySelectorAll<HTMLButtonElement>('[data-chapter]'));
const advance = element('.advance');
const motion = matchMedia('screen and (prefers-reduced-motion: no-preference) and (min-height: 600px)');
const toast = createToast(element('.toast-stack'), () => { previous = -1; paint(); });
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (t: number) => Math.min(1, Math.max(0, t));

function center(node: HTMLElement) {
  const { x, y, width, height } = node.getBoundingClientRect();
  return { x: x + width / 2, y: y + height / 2, width };
}

function measure() {
  const origin = center(element('.origin'));
  const closeup = center(element('.focus-plate'));
  const target = center(element('.destination'));
  const mid = center(stage);
  const controls = [...story.querySelectorAll<HTMLElement>('.story-nav a, .director > *')].map(node => {
    const { x, y } = center(node);
    return { node, x: x - mid.x, y: y - mid.y };
  });
  const serving = dishes.map(node => center(node.parentElement!));
  const radius = Math.hypot(stage.clientWidth, stage.clientHeight) * .51;
  const start = scrollY + story.getBoundingClientRect().top;
  const travel = story.offsetHeight - stage.offsetHeight;
  const vertical = matchMedia('(max-width: 700px)').matches;
  const portrait = matchMedia('(max-aspect-ratio: 6/5), (max-width: 700px)').matches;
  const rows = portrait ? [.216, .334, .454, .572] : [.092, .232, .378, .525];
  notes.forEach(({note}, i) => { note.style.top = `${rows[i] * 100}%`; });
  return { origin, closeup, target, mid, controls, serving, radius, start, travel, vertical, rows,
    diameter: iris.offsetWidth, height: spotlight.offsetHeight };
}

const mobile = matchMedia('(max-width: 700px)');
let finished = false;
let boxes: ReturnType<typeof measure> | undefined;
let previous = -1;
let chapter = 0;
let frame = 0;

function show(node: HTMLElement, value: number, x = 0, y = 0) {
  node.style.opacity = String(value);
  node.style.transform = `translate3d(${x}px,${y}px,0)`;
}

function paint() {
  frame = 0;
  if (!boxes) return;
  const { origin, closeup, target, mid, controls, serving, radius, start, travel, vertical, diameter } = boxes;
  // Once the three dishes are in place, remove the spent scroll distance on phones.
  // Keep the stage at the exact same viewport offset, including a fast swipe past it.
  if (vertical && !finished && travel > 0 && scrollY >= start + travel - 1) {
    const top = Math.max(start, scrollY - travel);
    finished = true;
    story.classList.add('finished');
    window.scrollTo({top, behavior: 'instant'});
  }
  const position = vertical && finished ? 1 : clamp((scrollY - start) / Math.max(1, travel));
  if (position === previous) return;
  previous = position;
  // Give the centre scene half the scroll distance for the lift, hang and landing.
  const t = position < .25 ? position * 1.704 : position > .76
    ? lerp(.565, 1, (position - .76) / .24)
    : lerp(.426, .565, (position - .25) / .51);
  const enter = ease(t, 0, .426);
  const leave = ease(t, .565, .971);
  const heroExit = ease(t, .015, .212);
  const open = ease(t, .068, .336) - ease(t, .628, .845);
  const onStage = ease(t, .248, .41) - ease(t, .58, .724);
  const arc = Math.sin(enter * Math.PI);
  const depth = Math.sin(leave * Math.PI);
  const point = (a: number, b: number, c: number) => lerp(lerp(a, b, enter), c, leave);

  // The hero, the ingredient close-up and the middle menu item share a single moving photograph.
  const x = point(origin.x, closeup.x, target.x) - origin.x;
  const drop = toast.drop(position);
  const offset = (closeup.y - mid.y) * drop;
  const y = point(origin.y, mid.y + offset, target.y) - origin.y;
  const zoom = point(origin.width, closeup.width, target.width) / origin.width;
  const scale = zoom * (1 + arc * (vertical ? .08 : .26) + depth * .08);
  const roll = -8 * arc + 6 * depth;
  const lift = y - (vertical ? 16 : 43) * (arc + depth);
  plate.style.transform = `translate3d(${x}px,${lift}px,0) rotate(${roll}deg) scale(${scale})`;
  toast.draw(position, origin.width, scale, boxes.height, offset, boxes.rows);
  orbit.style.opacity = String((.78 - .24 * enter - .2 * drop) * (1 - ease(t, .568, .754)));
  orbit.style.transform = `translate(-50%, -50%) translate3d(${x}px,${lift}px,0) rotate(${-18 + enter * 34 + leave * 46 - drop * 16}deg)
    scale(${scale * (1 + enter * .064 - .1 * drop)}) scaleY(${1 - .27 * drop})`;

  // Open the green field from the plate's centre and let it follow the return arc.
  const irisX = (origin.x + x - mid.x) * (1 - open);
  const irisY = (origin.y + lift - mid.y) * (1 - open);
  iris.style.transform = `translate(-50%, -50%) translate3d(${irisX}px,${irisY}px,0) scale(${2 * open * radius / diameter})`;
  for (const control of controls) {
    const distance = Math.hypot(control.x - irisX, control.y - irisY);
    control.node.style.color = distance < radius * open ? 'var(--paper)' : '';
  }
  show(headline, 1 - heroExit, vertical ? 0 : -115 * heroExit, -55 * heroExit);
  show(options, 1 - heroExit, vertical ? 0 : -70 * heroExit, 55 * heroExit);
  const travelX = (1 - onStage) * closeup.width * .33;
  show(words[0], onStage, -travelX);
  show(words[1], onStage, travelX);
  show(price, onStage, 0, 30 * (1 - onStage));

  notes.forEach(({note, path, label}, i) => {
    const delay = i * .017;
    const draw = ease(position, .365 + delay, .435 + delay) - ease(position, .595 - delay, .656 - delay);
    note.style.setProperty('--pin', String(clamp(draw * 4)));
    path.style.strokeDashoffset = String(1 - draw);
    const opacity = clamp((draw - .56) / .44);
    show(label, opacity, 12 * (1 - opacity));
    note.style.visibility = draw > 0 && drop > 0 ? 'visible' : 'hidden';
  });

  // Fan the side plates out from behind the toast, with shorter vertical arcs on phones.
  dishes.forEach((dish, i) => {
    const spread = ease(t, .653 + i * .028, .925 + i * .032);
    const curve = Math.sin(Math.PI * spread);
    const dx = (target.x - serving[i].x) * (1 - spread);
    const dy = (target.y - serving[i].y) * (1 - spread);
    const direction = i ? 1 : -1;
    dish.style.opacity = String(clamp(spread * 4));
    dish.style.transform = `translate3d(${dx + (vertical ? direction * 24 * curve : 0)}px, ${dy - (vertical ? 0 : 90) * curve}px, 0) rotate(${direction * (spread - 1) * 55}deg) scale(${.38 + .62 * spread})`;
  });
  const heading = ease(t, .791, .929);
  selection.style.setProperty('--divider', `rgba(206, 198, 182, ${heading})`);
  show(selectionTitle, heading, 0, (1 - heading) * -35);
  captions.forEach((caption, i) => {
    const reveal = ease(t, .824 + i * .022, .952 + i * .022);
    show(caption, reveal, 0, (1 - reveal) * 37);
  });

  chapter = t < .244 ? 0 : t < .748 ? 1 : 2;
  for (const [i, button] of buttons.entries()) {
    if (i === chapter) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  }
  const action = ['Листайте', 'Дальше', 'Бронирование'][chapter];
  if (advance.lastElementChild!.textContent !== action) advance.lastElementChild!.textContent = action;
  hero.inert = t > .17;
  spotlight.inert = onStage < .62;
  selection.inert = heading < .5;
}

function goTo(index: number) {
  if (!boxes) return;
  if (index >= 3) {
    document.getElementById('booking')!.scrollIntoView({ behavior: 'smooth' });
    return;
  }
  window.scrollTo({ top: boxes.start + boxes.travel * [0, .52, 1][index], behavior: 'smooth' });
}

function resize() {
  const enabled = motion.matches;
  story.classList.toggle('finished', enabled && mobile.matches && finished);
  story.classList.toggle('is-story', enabled);
  if (!enabled) {
    boxes = undefined;
    toast.draw(0, 0, 1, 0, 0, []);
    for (const node of story.querySelectorAll('[inert], [style]:not(.flying-plate, .flying-plate *)')) {
      node.removeAttribute('inert');
      node.removeAttribute('style');
    }
    plate.style.transform = '';
    return;
  }
  if (story.getBoundingClientRect().top < innerHeight * 1.7) toast.load();
  boxes = measure();
  previous = -1;
  paint();
}

buttons.forEach((button, i) => button.addEventListener('click', () => goTo(i)));
advance.addEventListener('click', () => goTo(chapter + 1));
window.addEventListener('scroll', () => {
  if (boxes && !frame) frame = requestAnimationFrame(paint);
}, { passive: true });
new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting && motion.matches) toast.load();
}, {rootMargin:'60% 0px'}).observe(story);
mobile.addEventListener('change', resize);
motion.addEventListener('change', resize);
new ResizeObserver(resize).observe(stage);
window.addEventListener('pageshow', resize);
document.fonts.ready.then(resize);
resize();
if (location.hash === '#menu' && boxes) scrollTo(0, boxes.start + boxes.travel);
