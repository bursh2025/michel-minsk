import assert from 'node:assert/strict';
import { preview } from 'astro';
import { chromium, firefox, webkit } from 'playwright';

const desktop = [[851, 580], [1024, 600], [1152, 686], [1247, 716], [1280, 720],
  [1366, 768], [1440, 900], [1920, 1080], [2560, 1440]];
const mobile = [[320, 568], [360, 604], [390, 844], [430, 932], [768, 1024], [844, 390]];
const browsers = { chrome: chromium, chromium, firefox, webkit };
const selected = process.argv.slice(2);
const host = '127.0.0.1';
const server = process.env.MICHEL_URL ? null : await preview({ logLevel: 'silent', server: { host, port: 0 } });
const base = (process.env.MICHEL_BASE ?? '/michel-minsk').replace(/\/$/, '');
const url = process.env.MICHEL_URL || `http://${host}:${server.port}${base}/`;

// Run in the browser so layout can be measured before and after the image upgrade.
async function inspectCards() {
  const box = el => el.getBoundingClientRect();
  const dialog = document.querySelector('.viewer');
  const body = dialog.querySelector('.viewer-body');
  const cards = [...document.querySelectorAll('.catalog-item')];
  let gap = Infinity;
  const issues = [];
  if (document.documentElement.scrollWidth > innerWidth + 1) issues.push('page overflow');
  if (cards.length !== 42) issues.push('unexpected dish count ' + cards.length);
  for (const card of cards) {
    const link = card.querySelector('.dish-link');
    const fail = reason => issues.push(card.id + ' ' + reason);
    const photo = card.querySelector('.catalog-photo img');
    if (photo && box(photo).bottom > box(link).top) fail('grid overlap');
    if (card.scrollWidth > card.clientWidth + 1) fail('card overflow');
    link.click();
    if (!dialog.open || dialog.querySelector('h2').textContent !== link.textContent) fail('wrong dialog');
    const img = dialog.querySelector('img');
    if (Boolean(img) !== Boolean(photo)) fail('image missing or stale');
    if (img) {
      const bounds = box(img);
      await img.decode().catch(() => img.decode());
      const rect = box(img);
      const text = box(dialog.querySelector('.viewer-content'));
      const space = innerWidth > 850 ? text.left - rect.right : text.top - rect.bottom;
      gap = Math.min(gap, space);
      if (space < 10 || rect.width < 1 || rect.height < 1) fail('image gap ' + space);
      if (Math.abs(rect.width - bounds.width) > 1 || Math.abs(rect.height - bounds.height) > 1) fail('image resized on decode');
    }
    const close = box(dialog.querySelector('.close'));
    if (close.top < 0 || close.right > innerWidth || close.bottom > innerHeight) fail('close outside viewport');
    if (body.scrollWidth > body.clientWidth + 1 || dialog.scrollWidth > dialog.clientWidth + 1) fail('dialog overflow');
    const content = box(dialog.querySelector('.viewer-content'));
    if (content.top < box(body).top - 1 || content.bottom > box(body).top + body.scrollHeight + 1) fail('inaccessible text');
    dialog.close();
  }
  return { count: cards.length, gap, issues };
}

async function testMenu(page, sizes) {
  await page.goto(url + 'menu/', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.dish-catalog.interactive');
  await page.evaluate(() => document.fonts.ready);
  let count = 0, gap = Infinity;
  const issues = [];
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    const data = await page.evaluate(inspectCards);
    count += data.count;
    gap = Math.min(gap, data.gap);
    if (data.issues.length) issues.push([width, height, data.issues]);
  }
  console.log(count, 'dish checks, minimum dialog gap', gap.toFixed(1), 'px');
  assert.deepEqual(issues, []);
  await page.locator('.open-search').click();
  await page.waitForURL('**/#search');
  const top = () => page.locator('.menu-tools').evaluate(el => el.getBoundingClientRect().top);
  const start = await top();
  const input = page.locator('.menu-search input');
  for (const [query, expected] of [['сырники', 3], ['zzz', 0]]) {
    await input.fill(query);
    assert.equal(await page.locator('article:visible').count(), expected);
    assert.ok(Math.abs(start - await top()) < 1, 'sticky search shifted');
  }
  await input.press('Escape');
  await page.waitForURL('**/#all');
  await page.locator('#dish-8 .dish-link').click();
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press('Escape');
  await page.waitForSelector('.viewer', { state: 'hidden' });
  assert.equal(await page.evaluate(() => scrollY), y, 'lost scroll position on close');
}

async function testHome(page, touch) {
  const width = touch ? 360 : 1366;
  const height = touch ? 604 : 768;
  await page.setViewportSize({ width, height });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(url, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // Compare section coordinates in the document, in both scroll directions.
  const positions = () => [...document.querySelectorAll('main > section, #contacts')]
    .map(node => node.getBoundingClientRect().top + scrollY);
  const baseline = await page.evaluate(positions);
  // Firefox reports fractional positions with small floating-point differences.
  const stable = async reason => {
    const current = await page.evaluate(positions);
    assert.equal(current.length, baseline.length);
    current.forEach((value, i) => assert.ok(Math.abs(value - baseline[i]) < 0.01,
      `${reason} (section ${i} moved from ${baseline[i]} to ${value})`));
  };
  const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  for (let i = 0; i <= 40; i++) {
    await page.evaluate(y => {
      scrollTo({ top: y, behavior: 'instant' });
      return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
    }, max * (1 - Math.abs(i / 20 - 1)));
    await stable('sections moved during scroll');
  }
  await page.evaluate(() => {
    const toast = document.querySelector('#toast');
    scrollTo({ top: toast.offsetTop + (toast.offsetHeight - innerHeight) / 2, behavior: 'instant' });
  });
  await page.waitForSelector('.toast-stack:not([hidden])', { state: 'attached' });
  if (touch) {
    // Simulate an embedded browser showing and hiding its toolbars across 560px.
    for (const delta of [-76, 0, 100, 0]) {
      await page.setViewportSize({ width, height: height + delta });
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));
      await stable('toolbar resized the page');
    }
  }
  await page.locator('.scene').first().click();
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press('Escape');
  await page.waitForSelector('.lightbox', { state: 'hidden' });
  assert.equal(await page.evaluate(() => scrollY), y, 'lost scroll position on gallery close');
  console.log('Home scroll and gallery passed at', width);
}

async function run(name) {
  const browser = await browsers[name].launch(name === 'chrome' ? { channel: 'chrome' } : {});
  console.log(name, browser.version());
  try {
    for (const sizes of [desktop, mobile]) {
      const touch = sizes === mobile;
      const page = await browser.newPage({
        reducedMotion: 'reduce', hasTouch: touch, isMobile: touch && name !== 'firefox',
        viewport: { width: sizes[0][0], height: sizes[0][1] },
      });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status() >= 400) errors.push(r.url() + ' ' + r.status()); });
      await testMenu(page, sizes);
      await testHome(page, touch);
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally { await browser.close(); }
}

try {
  for (const name of selected.length ? selected : ['chromium', 'webkit', 'firefox']) await run(name);
} finally { await server?.stop(); }
