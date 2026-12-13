const root = document.querySelector<HTMLElement>('.welcome')!;
const film = root.querySelector('video')!;
const toggle = root.querySelector<HTMLButtonElement>('.film-toggle')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const portrait = matchMedia('(max-aspect-ratio: 4/5)');
const connection = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection;
const conserve = connection?.saveData || /2g/.test(connection?.effectiveType || '');
let wanted = !reduced.matches && !conserve;
let inView = false;
let blocked = false;
film.muted = true;

function update() {
  const running = !film.paused;
  toggle.classList.toggle('running', running);
  toggle.setAttribute('aria-label', running ? 'Приостановить видео' : 'Включить видео');
}
function playback() {
  if (!wanted || !inView || document.hidden || blocked) {
    film.pause();
    return;
  }
  if (!film.src) film.src = (portrait.matches ? film.dataset.tall : film.dataset.wide)!;
  film.play().catch(error => {
    if (error.name !== 'AbortError') wanted = false;
    update();
  });
}
film.addEventListener('playing', () => { film.classList.add('ready'); update(); });
film.addEventListener('pause', update);
film.addEventListener('error', () => {
  blocked = true;
  toggle.hidden = true;
  film.classList.remove('ready');
});
toggle.hidden = false;
toggle.addEventListener('click', () => {
  wanted = film.paused;
  inView = true;
  playback();
});
new IntersectionObserver(([entry]) => {
  inView = entry.intersectionRatio >= .02;
  playback();
}, {threshold: .02}).observe(root);
document.addEventListener('visibilitychange', playback);
reduced.addEventListener('change', () => {
  wanted = !reduced.matches && !conserve;
  playback();
});
root.querySelector<HTMLAnchorElement>('.descend')!.addEventListener('click', (event) => {
  if (event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  document.getElementById('toast')!.scrollIntoView({behavior: reduced.matches ? 'instant' : 'smooth'});
});
export {};
