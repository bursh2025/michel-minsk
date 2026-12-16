// Play the silent interior film only while its section is visible.
const film = document.querySelector<HTMLVideoElement>('video[data-wide]')!;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const portrait = matchMedia('(max-aspect-ratio: 4/5)');
const connection = (navigator as Navigator & {connection?: {saveData?: boolean; effectiveType?: string}}).connection;
const conserve = connection?.saveData || /2g/.test(connection?.effectiveType || '');
let inView = false;
film.muted = true;

function playback() {
  if (!inView || document.hidden || reduced.matches || conserve) {
    film.pause();
    film.classList.remove('ready');
    return;
  }
  const src = (portrait.matches ? film.dataset.tall : film.dataset.wide)!;
  if (film.getAttribute('src') !== src) {
    film.classList.remove('ready');
    film.src = src;
  }
  film.play().catch(() => film.classList.remove('ready'));
}
film.addEventListener('playing', () => film.classList.add('ready'));
film.addEventListener('error', () => film.classList.remove('ready'));
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  playback();
}).observe(film);
document.addEventListener('visibilitychange', playback);
reduced.addEventListener('change', playback);
portrait.addEventListener('change', playback);
export {};
