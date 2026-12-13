const categories = document.querySelector<HTMLElement>('.categories')!;
const filters = [...categories.querySelectorAll<HTMLAnchorElement>('[data-filter]')];
const cards = [...document.querySelectorAll<HTMLElement>('.catalog-item')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function filter(slug: string) {
  for (const card of cards) card.hidden = slug !== 'all' && card.dataset.category !== slug;
  for (const link of filters) {
    if (link.dataset.filter === slug) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}

function restore() {
  const target = location.hash.slice(1);
  if (target === 'booking') return;
  const slug = filters.find(link => link.dataset.filter === target)?.dataset.filter;
  filter(slug ?? 'all');
  const item = document.getElementById(target)?.closest('article');
  if (item) {
    item.querySelector('details')!.open = true;
    item.scrollIntoView({block: 'start'});
  }
}

for (const link of filters) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    const update = () => {
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      filter(link.dataset.filter!);
      if (categories.getBoundingClientRect().top <= 1) {
        document.querySelector('.dish-catalog')!.scrollIntoView();
      }
    };
    if (reduced.matches || !document.startViewTransition) update();
    else document.startViewTransition(update);
  });
}
window.addEventListener('hashchange', restore);
restore();

const viewer = document.querySelector<HTMLDialogElement>('.viewer')!;
const links = [...document.querySelectorAll<HTMLAnchorElement>('.catalog-photo')];
let current: HTMLAnchorElement;
function render(link: HTMLAnchorElement) {
  current = link;
  const card = link.closest('article')!;
  const photo = link.querySelector('.dish-photo')!.cloneNode(true) as HTMLElement;
  const image = photo.querySelector('img')!;
  image.loading = 'eager';
  image.sizes = '(max-width: 850px) 90vw, 600px';
  viewer.querySelector('.viewer-image')!.replaceChildren(photo);
  viewer.querySelector('#viewer-name')!.textContent = card.querySelector('h2')!.textContent;
  viewer.querySelector('.viewer-description')!.textContent = card.querySelector('.catalog-description')!.textContent;
  viewer.querySelector('.viewer-facts')!.replaceChildren(...Array.from(card.querySelector('.catalog-facts')!.children, child => child.cloneNode(true)));
  viewer.querySelector('a')!.href = link.href;
  for (const button of viewer.querySelectorAll<HTMLButtonElement>('[data-direction]')) {
    button.hidden = links.filter(a => !a.closest('article')!.hidden).length < 2;
  }
}
function next(direction: number) {
  const active = links.filter(a => !a.closest('article')!.hidden);
  render(active[(active.indexOf(current) + direction + active.length) % active.length]);
  if (!reduced.matches) {
    viewer.querySelector('.viewer-image')!.animate([
      { opacity: 0, transform: `translateX(${direction * 20}px) rotate(${direction * 4}deg)` },
      { opacity: 1, transform: 'none' },
    ], { duration: 360, easing: 'ease-out' });
  }
}
if (typeof viewer.showModal === 'function') {
  for (const link of links) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      render(link);
      viewer.showModal();
    });
  }
  viewer.querySelector('.close')!.addEventListener('click', () => viewer.close());
  for (const button of viewer.querySelectorAll<HTMLButtonElement>('[data-direction]')) {
    button.addEventListener('click', () => next(Number(button.dataset.direction)));
  }
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') next(-1);
    if (event.key === 'ArrowRight') next(1);
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
  });
  viewer.addEventListener('close', () => viewer.querySelector('.viewer-image')!.replaceChildren());
}
