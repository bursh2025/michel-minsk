import { draggableStrip } from './drag';

const categories = document.querySelector<HTMLElement>('.categories')!;
const filters = [...categories.querySelectorAll<HTMLAnchorElement>('[data-filter]')];
const catalog = document.querySelector<HTMLElement>('.dish-catalog')!;
const search = document.querySelector<HTMLElement>('.menu-search')!;
const input = search.querySelector('input')!;
const openSearch = document.querySelector<HTMLAnchorElement>('.open-search')!;
const closeSearch = search.querySelector<HTMLAnchorElement>('.close-search')!;
const status = catalog.querySelector<HTMLElement>('.search-status')!;
const cards = [...catalog.querySelectorAll<HTMLElement>('.catalog-item')];
const groups = [...catalog.querySelectorAll<HTMLElement>('.text-group')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 850px)');
const viewer = document.querySelector<HTMLDialogElement>('.viewer')!;
const body = viewer.querySelector<HTMLElement>('.viewer-body')!;
const imageBox = viewer.querySelector<HTMLElement>('.viewer-image')!;
const original = viewer.querySelector<HTMLAnchorElement>('.original')!;
const enhanced = typeof viewer.showModal === 'function';
let active = cards;
let index = 0;

const normalize = (value: string) => value.toLocaleLowerCase('ru').replaceAll('ё', 'е');
const plurals = new Intl.PluralRules('ru');
const descriptions = cards.map(card => normalize([
  card.querySelector('.dish-link')!.textContent, card.dataset.label,
  card.querySelector('.catalog-description')?.textContent,
].join(' ')));

function markEdges() {
  const { scrollLeft, scrollWidth, clientWidth } = categories;
  categories.classList.toggle('before', scrollLeft > 2);
  categories.classList.toggle('after', scrollWidth - clientWidth - scrollLeft > 2);
}

function showCategory(link: HTMLAnchorElement) {
  const bar = categories.getBoundingClientRect();
  const item = link.getBoundingClientRect();
  if (item.right > bar.right - 22) categories.scrollLeft += item.right - bar.right + 22;
  else if (item.left < bar.left + 22) categories.scrollLeft -= bar.left - item.left + 22;
  markEdges();
}

function filter(slug: string, value = '') {
  const tokens = normalize(value).split(/[\s-]+/).filter(Boolean);
  cards.forEach((card, i) => {
    const matches = slug === 'all' || card.dataset.category?.split(' ').includes(slug);
    card.hidden = !matches || !tokens.every(token => descriptions[i].includes(token));
  });
  active = cards.filter(card => !card.hidden);
  for (const group of groups) group.hidden = !group.querySelector('article:not([hidden])');
  const form = plurals.select(active.length);
  const noun = form === 'one' ? 'блюдо' : form === 'few' ? 'блюда' : 'блюд';
  status.textContent = !tokens.length ? '' : active.length
    ? `Найдено ${active.length} ${noun}` : 'Блюд не найдено. Попробуйте другое название.';
  for (const link of filters) {
    if (link.dataset.filter === slug) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  if (!categories.hidden) showCategory(categories.querySelector<HTMLAnchorElement>('[aria-current]')!);
}

function searchMode(open: boolean) {
  categories.hidden = openSearch.hidden = open;
  search.hidden = !open;
  if (!open) input.value = '';
  else input.focus({ preventScroll: true });
}

function restore() {
  const target = location.hash.slice(1);
  if (viewer.open) viewer.close();
  if (target === 'booking') return;
  const link = filters.find(entry => entry.dataset.filter === target);
  searchMode(target === 'search');
  filter(link?.dataset.filter ?? 'all', input.value);
  const item = document.getElementById(target)?.closest('article');
  if (item && !link) {
    if (enhanced) show(item);
    else {
      const details = item.querySelector('details');
      if (details) details.open = true;
    }
  }
}

draggableStrip(categories);
categories.addEventListener('scroll', markEdges, { passive: true });
new ResizeObserver(markEdges).observe(categories);
for (const link of filters) {
  link.addEventListener('focus', () => {
    if (link.matches(':focus-visible')) showCategory(link);
  });
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    // Reveal the destination before the browser follows the fragment.
    filter(link.dataset.filter!);
  });
}
input.addEventListener('input', () => filter('all', input.value));
input.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    e.preventDefault();
    closeSearch.click();
  }
});
openSearch.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
  searchMode(true);
  filter('all');
});
closeSearch.addEventListener('click', () => {
  searchMode(false);
  filter('all');
  openSearch.focus({ preventScroll: true });
});

function render() {
  const card = active[index];
  const photo = card.querySelector<HTMLAnchorElement>('.catalog-photo');
  const media = card.querySelector('.dish-photo')?.cloneNode(true) as HTMLElement | undefined;
  const image = media?.querySelector('img');
  if (image && photo) {
    image.loading = 'eager';
    const preview = photo.querySelector('img')!;
    if (preview.complete && preview.naturalWidth) {
      image.removeAttribute('srcset');
      image.src = preview.currentSrc;
      const larger = new Image();
      larger.sizes = '(max-width: 850px) 100vw, 600px';
      larger.srcset = preview.srcset;
      larger.src = preview.src;
      larger.decode().then(() => {
        if (image.isConnected) image.src = larger.currentSrc;
      }).catch(() => { /* The catalog preview remains visible. */ });
    } else image.sizes = '(max-width: 850px) 100vw, 600px';
    image.alt = '';
    original.href = photo.href;
  }
  original.hidden = !photo;
  viewer.classList.toggle('text-only', !photo);
  imageBox.replaceChildren();
  if (media) imageBox.append(media);
  viewer.querySelector('.viewer-category')!.textContent = card.dataset.label!;
  viewer.querySelector('#viewer-name')!.textContent = card.querySelector('.dish-link')!.textContent;
  viewer.querySelector('.viewer-description')!.textContent = card.querySelector('.catalog-description')?.textContent ?? 'Цена и вес по меню доставки. Наличие и цену в зале уточняйте в кафе.';
  viewer.querySelector('.viewer-facts')!.replaceChildren(...Array.from(card.querySelector('.catalog-facts')!.children, child => child.cloneNode(true)));
  body.scrollTop = 0;
}

function show(card: HTMLElement) {
  index = active.indexOf(card);
  render();
  viewer.showModal();
}

function next(direction: number) {
  if (active.length < 2) return;
  index = (index + direction + active.length) % active.length;
  render();
  if (!reduced.matches) {
    body.animate([
      { opacity: .3, transform: `translateX(${direction * 36}px)` },
      { opacity: 1, transform: 'none' },
    ], { duration: 260, easing: 'ease-out' });
  }
}

function dismiss() {
  if (mobile.matches && !reduced.matches) {
    const exit = viewer.animate([{transform: 'translateY(105%)'}], {duration: 210, easing: 'ease-in'});
    exit.onfinish = () => viewer.close();
  } else viewer.close();
}

if (enhanced) {
  catalog.classList.add('interactive');
  for (const card of cards) {
    const photo = card.querySelector<HTMLAnchorElement>('.catalog-photo');
    if (photo) {
      photo.tabIndex = -1;
      photo.setAttribute('aria-hidden', 'true');
    }
    const link = card.querySelector<HTMLAnchorElement>('.dish-link')!;
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      show(card);
    });
  }
  viewer.querySelectorAll('.close, .back-to-menu').forEach(button => button.addEventListener('click', dismiss));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') next(-1);
    if (event.key === 'ArrowRight') next(1);
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
  });
  viewer.addEventListener('close', () => {
    // close is queued and can arrive after another dish has been opened.
    if (viewer.open) return;
    imageBox.replaceChildren();
    viewer.style.removeProperty('transform');
  });

  // Touch has its own vertical dismissal gesture below.
  let mouseX: number | undefined;
  body.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target as Element).closest('a')) return;
    mouseX = e.clientX;
    body.setPointerCapture(e.pointerId);
  });
  body.addEventListener('pointerup', e => {
    if (mouseX !== undefined && Math.abs(mouseX - e.clientX) > 46) next(Math.sign(mouseX - e.clientX));
  });
  body.addEventListener('lostpointercapture', () => { mouseX = undefined; });

  // Let the browser scroll long descriptions. Only take over a downward pull at the top.
  let start: Touch | undefined;
  let axis: 'slide' | 'pull' | 'scroll' | undefined;
  let distance = 0;
  viewer.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : undefined;
    axis = undefined;
    distance = 0;
  }, {passive: true});
  viewer.addEventListener('touchmove', event => {
    if (!start || !event.cancelable) return;
    const dx = event.touches[0].clientX - start.clientX;
    const dy = event.touches[0].clientY - start.clientY;
    if (!axis && Math.max(Math.abs(dx), Math.abs(dy)) < 5) return;
    axis ??= Math.abs(dx) > Math.abs(dy) * 1.25 ? 'slide'
      : mobile.matches && dy > 0 && (body.scrollTop <= 0 || event.target === viewer) ? 'pull' : 'scroll';
    if (axis === 'scroll') return;
    event.preventDefault();
    distance = axis === 'slide' ? dx : Math.max(0, dy);
    if (axis === 'pull' && !reduced.matches) viewer.style.transform = `translateY(${distance}px)`;
  }, {passive: false});
  function finish(event: TouchEvent) {
    if (event.type === 'touchend' && axis === 'slide' && Math.abs(distance) > 46) next(-Math.sign(distance));
    if (event.type === 'touchend' && axis === 'pull' && distance > 75) dismiss();
    else if (viewer.style.transform) {
      const from = viewer.style.transform;
      viewer.style.removeProperty('transform');
      viewer.animate([{transform: from}, {transform: 'none'}], {duration: 180});
    }
    start = undefined;
    axis = undefined;
  }
  viewer.addEventListener('touchend', finish);
  viewer.addEventListener('touchcancel', finish);
}
window.addEventListener('hashchange', restore);
restore();
