const frame = document.querySelector<HTMLElement>('.map-frame')!;
const terrain = frame.querySelector<HTMLElement>('.terrain')!;
const pin = frame.querySelector<HTMLElement>('.pin')!;
const labels = [...terrain.querySelectorAll<HTMLElement>('.street')];
const tools = frame.querySelector<HTMLElement>('.map-tools')!;
const [minus, plus] = tools.querySelectorAll('button');
const levels = [1, 1.6, 2.5];
let level = 0;
let x = 0;
let y = 0;

function draw() {
  const scale = levels[level];
  const limitX = Math.max(0, (terrain.offsetWidth * scale - frame.clientWidth) / 2);
  const limitY = Math.max(0, (terrain.offsetHeight * scale - frame.clientHeight) / 2);
  x = Math.min(limitX, Math.max(-limitX, x));
  y = Math.min(limitY, Math.max(-limitY, y));
  terrain.style.transform = `translate(-50%, -50%) translate(${x}px,${y}px) scale(${scale})`;
  terrain.style.setProperty('--inverse', String(1 / scale));
  const bounds = frame.getBoundingClientRect();
  const visible = labels.map(label => {
    const r = label.getBoundingClientRect();
    return r.left >= bounds.left + 4 && r.right <= bounds.right - 4 &&
      r.top >= bounds.top + 4 && r.bottom <= bounds.bottom - 4;
  });
  labels.forEach((label, i) => label.style.visibility = visible[i] ? 'visible' : 'hidden');
}

function zoom(step: number) {
  level = Math.max(0, Math.min(levels.length - 1, level + step));
  minus.disabled = level === 0;
  plus.disabled = level === levels.length - 1;
  frame.classList.toggle('zoomed', level > 0);
  x = level ? (terrain.offsetWidth / 2 - pin.offsetLeft) * levels[level] : 0;
  y = level ? (terrain.offsetHeight / 2 - pin.offsetTop) * levels[level] : 0;
  draw();
}

tools.hidden = false;
minus.onclick = () => zoom(-1);
plus.onclick = () => zoom(1);
new ResizeObserver(draw).observe(frame);
document.fonts.ready.then(draw);
let drag: { id: number; left: number; top: number } | undefined;
terrain.addEventListener('pointerdown', event => {
  if (!level || !event.isPrimary || event.button || pin.contains(event.target as Node)) return;
  drag = { id: event.pointerId, left: event.clientX - x, top: event.clientY - y };
  terrain.setPointerCapture(event.pointerId);
});
terrain.addEventListener('pointermove', event => {
  if (!drag || drag.id !== event.pointerId) return;
  x = event.clientX - drag.left;
  y = event.clientY - drag.top;
  draw();
});
terrain.addEventListener('lostpointercapture', () => { drag = undefined; });
frame.addEventListener('keydown', event => {
  if (event.key === '+' || event.key === '=') zoom(1);
  else if (event.key === '-') zoom(-1);
  else if (event.key === 'Home') zoom(-level);
  else if (level && event.key.startsWith('Arrow')) {
    if (event.key === 'ArrowLeft') x += 50;
    if (event.key === 'ArrowRight') x -= 50;
    if (event.key === 'ArrowUp') y += 50;
    if (event.key === 'ArrowDown') y -= 50;
    draw();
  } else return;
  event.preventDefault();
});
