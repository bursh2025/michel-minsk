const categories = document.querySelector<HTMLElement>('.categories')!;
const filters = [...categories.querySelectorAll<HTMLAnchorElement>('[data-filter]')];
const picker = categories.querySelector('select')!;
const cards = [...document.querySelectorAll<HTMLElement>('.catalog-item')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 850px)');
const viewer = document.querySelector<HTMLDialogElement>('.viewer')!;
const body = viewer.querySelector<HTMLElement>('.viewer-body')!;
const imageBox = viewer.querySelector<HTMLElement>('.viewer-image')!;
const original = viewer.querySelector<HTMLAnchorElement>('.original')!;
const arrows = viewer.querySelectorAll<HTMLButtonElement>('[data-direction]');
const enhanced = typeof viewer.showModal === 'function';
let active = cards;
let index = 0;

function filter(slug: string) {
  picker.value = slug;
  for (const card of cards) card.hidden = slug !== 'all' && card.dataset.category !== slug;
  active = cards.filter(card => !card.hidden);
  for (const link of filters) {
    if (link.dataset.filter === slug) {
      link.setAttribute('aria-current', 'true');
    } else link.removeAttribute('aria-current');
  }
}

function restore() {
  const target = location.hash.slice(1);
  if (viewer.open) viewer.close();
  if (target === 'booking') return;
  const slug = filters.find(link => link.dataset.filter === target)?.dataset.filter;
  filter(slug ?? 'all');
  const item = document.getElementById(target)?.closest('article');
  if (item && !slug) {
    item.scrollIntoView({block: 'start'});
    if (enhanced) show(item);
    else item.querySelector('details')!.open = true;
  }
}

function selectCategory(slug: string) {
  const hash = '#' + slug;
  if (location.hash !== hash) history.pushState(null, '', hash);
  filter(slug);
  const catalog = document.querySelector('.dish-catalog')!;
  if (catalog.getBoundingClientRect().top < 0) catalog.scrollIntoView();
}

picker.addEventListener('change', () => selectCategory(picker.value));
for (const link of filters) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
    event.preventDefault();
    const update = () => selectCategory(link.dataset.filter!);
    if (mobile.matches || reduced.matches || !document.startViewTransition) update();
    else document.startViewTransition(update);
  });
}

function render() {
  const card = active[index];
  const photo = card.querySelector<HTMLAnchorElement>('.catalog-photo');
  const media = card.querySelector('.dish-photo, .without-photo')!.cloneNode(true) as HTMLElement;
  const image = media.querySelector('img');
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
  imageBox.replaceChildren(media);
  viewer.querySelector('#viewer-name')!.textContent = card.querySelector('h2')!.textContent;
  viewer.querySelector('.viewer-description')!.textContent = card.querySelector('.catalog-description')!.textContent;
  viewer.querySelector('.viewer-facts')!.replaceChildren(...Array.from(card.querySelector('.catalog-facts')!.children, child => child.cloneNode(true)));
  viewer.querySelector('.viewer-count')!.textContent = `${index + 1} / ${active.length}`;
  arrows.forEach(button => button.disabled = active.length < 2);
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
  for (const button of arrows) button.addEventListener('click', () => next(Number(button.dataset.direction)));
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
    imageBox.replaceChildren();
    viewer.style.removeProperty('transform');
  });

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
