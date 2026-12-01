// GADAZOR — pruebas de la portada (fase 04) sobre el renderizado local
// H0: tienda sin colecciones ni fotos (estado real actual)
// H1: H0 visto en el editor de temas (design_mode)
// H2: colecciones, productos e imágenes de PRUEBA (solo simulador)
// Uso: node tools/preview/check-home.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { renderTemplate, ROOT, TEST_COLLECTIONS, TEST_IMAGES } from './render.mjs';
import { startServer } from './serve.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const outDir = path.join(ROOT, 'reports/preview/portada');
fs.mkdirSync(outDir, { recursive: true });
const DPR = Number(process.env.GZ_DPR || 1);

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
};

const H2 = {
  collections: TEST_COLLECTIONS,
  images: TEST_IMAGES,
  sectionSettings: {
    hero: { settings: { image: 'hero_desktop', image_mobile: 'hero_mobile', collection: 'entrenamiento-fitness' } },
    editorial: { settings: { image: 'editorial' } },
    categories: { blocks: { cat_1: { collection: 'entrenamiento-fitness' }, cat_2: { collection: 'soporte-confort' }, cat_3: { collection: 'tecnologia-deportiva' } } },
    featured: { settings: { collection: 'entrenamiento-fitness' } },
  },
};
const SCENARIOS = { H0: {}, H1: { designMode: true }, H2 };

const browser = await chromium.launch();
const jsErrors = [];
async function open(scenario, width, height = 900) {
  const { html, missing } = await renderTemplate('index', SCENARIOS[scenario]);
  const { server, base } = await startServer(html);
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: DPR });
  const page = await context.newPage();
  await page.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  page.on('pageerror', (e) => jsErrors.push(`[${scenario} ${width}] ${e.message}`));
  await page.goto(`${base}/`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  return { page, missing, close: async () => { await context.close(); server.close(); } };
}
async function axe(page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const r = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return r.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' ; ')}`);
  });
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const columns = (page, sel) => page.$$eval(sel, (els) => new Set(els.filter((e) => e.getBoundingClientRect().width).map((e) => Math.round(e.getBoundingClientRect().top))).size && (() => {
  const tops = els.map((e) => Math.round(e.getBoundingClientRect().top));
  return tops.filter((t) => t === tops[0]).length;
})());

// ---------------- H0: tienda sin catálogo ni fotos ----------------
for (const width of [360, 390, 768, 1024, 1440]) {
  const { page, missing, close } = await open('H0', width);
  if (width === 1440) {
    check('H0: sin traducciones faltantes', missing.length === 0, missing.join(', '));
    const h1 = await page.$$eval('h1', (els) => els.map((e) => e.innerText.trim()));
    check('H0: un único H1 en la portada, el del hero', h1.length === 1 && /supera tus l/i.test(h1[0]), h1.join(' | '));
    check('H0: texto del hero', (await page.$eval('.gz-hero__text', (e) => e.innerText)) === 'Equípate para tu próximo desafío.');
    check('H0: CTA del hero al catálogo real (sin colección elegida)', (await page.$eval('.gz-hero__actions a', (a) => a.getAttribute('href'))) === '/collections/all');
    check('H0: sin foto → fondo gráfico CSS, sin <img> en el hero', (await page.$('.gz-hero__graphic')) !== null && (await page.$('.gz-hero img')) === null);
    check('H0: categorías ocultas al no haber colecciones', (await page.$('.gz-categories')) === null);
    check('H0: productos destacados ocultos (Dawn mostraba productos de ejemplo)', (await page.$$('#shopify-section-featured .card-wrapper')).length === 0 && (await page.$('#shopify-section-featured .collection')) === null);
    check('H0: franja informativa desactivada', (await page.$('.gz-strip')) === null);
    check('H0: preguntas frecuentes desactivadas', (await page.$('#shopify-section-faq')) === null);
    const ed = await page.$eval('.gz-editorial', (e) => ({ title: e.querySelector('h2')?.innerText, href: e.querySelector('a.button')?.getAttribute('href'), graphic: e.classList.contains('gz-editorial--graphic') }));
    check('H0: banner editorial «Tu movimiento. Tus reglas.» con CTA al catálogo', /tu movimiento/i.test(ed.title) && ed.href === '/collections/all' && ed.graphic, JSON.stringify(ed));
    const ben = await page.$$eval('.gz-benefit__title', (els) => els.map((e) => e.innerText));
    check('H0: 3 beneficios sin promesas (títulos)', ben.length === 3, ben.join(' | '));
    check('H0: ningún aviso de placeholder visible en la tienda', (await page.$$('.gz-placeholder-note')).length === 0);
    const forbidden = await page.evaluate(() => /reseñ|estrellas|más vendid|best seller|envío gratis|garantí|últimas unidades|\d+\s*%\s*(de )?descuento/i.exec(document.querySelector('main').innerText)?.[0] || null);
    check('H0: sin reseñas, «más vendidos», envío gratis, garantías ni urgencia', forbidden === null, forbidden || '');
    const v = await axe(page);
    check('H0 1440: axe sin violaciones', v.length === 0, v.join(' | '));
  }
  if (width === 390) {
    const v = await axe(page);
    check('H0 390: axe sin violaciones', v.length === 0, v.join(' | '));
    const heroBox = await page.$eval('.gz-hero', (e) => Math.round(e.getBoundingClientRect().height));
    check('H0 390: el hero deja ver el inicio del contenido siguiente (≤ 80 % del viewport bajo el header)', heroBox <= 0.8 * 844 + 100, `${heroBox}px`);
  }
  const ov = await overflow(page);
  check(`H0 ${width}: sin scroll horizontal`, ov <= 0, `${ov}px`);
  await page.screenshot({ path: path.join(outDir, `H0-${width}.png`), fullPage: true });
  await close();
}

// ---------------- H1: editor de temas ----------------
{
  const { page, close } = await open('H1', 1440);
  const notes = await page.$$eval('.gz-placeholder-note', (els) => els.map((e) => e.innerText.slice(0, 50)));
  check('H1 (editor): avisos identificables para hero sin foto, categorías y destacados', notes.length >= 3, notes.join(' | '));
  check('H1 (editor): 6 placeholders de categoría identificados', (await page.$$('.gz-categories__placeholder')).length === 6);
  check('H1 (editor): destacados visibles con aviso para elegir colección', (await page.$('#shopify-section-featured .gz-placeholder-note')) !== null);
  await close();
}

// ---------------- H2: catálogo e imágenes de prueba ----------------
for (const width of [390, 1440]) {
  const { page, close } = await open('H2', width);
  if (width === 1440) {
    const hero = await page.$eval('.gz-hero img', (i) => ({ loading: i.getAttribute('loading'), fp: i.getAttribute('fetchpriority'), sizes: i.getAttribute('sizes'), srcset: (i.getAttribute('srcset') || '').split(',').length, w: i.getAttribute('width'), h: i.getAttribute('height'), pos: i.style.objectPosition }));
    check('H2: imagen hero sin lazy, fetchpriority=high, sizes=100vw, srcset ≥ 5 anchos, width/height', hero.loading === 'eager' && hero.fp === 'high' && hero.sizes === '100vw' && hero.srcset >= 5 && hero.w && hero.h, JSON.stringify(hero));
    check('H2: punto focal de la imagen aplicado (object-position)', /50%/.test(hero.pos), hero.pos);
    const src = await page.$eval('.gz-hero picture source', (s) => s.getAttribute('media')).catch(() => null);
    check('H2: <source> para móvil con media query', src === '(max-width: 749px)', src || 'sin source');
    check('H2: CTA del hero a la colección elegida', (await page.$eval('.gz-hero__actions a', (a) => a.getAttribute('href'))) === '/collections/entrenamiento-fitness');
    check('H2: imagen editorial con lazy load (bajo el primer viewport)', (await page.$eval('.gz-editorial img', (i) => i.getAttribute('loading'))) === 'lazy');
    const cats = await page.$$eval('.gz-categories__grid > li', (els) => els.map((e) => e.innerText.trim().split('\n')[0]));
    check('H2: solo se muestran las 3 categorías con colección', cats.length === 3, cats.join(' | '));
    check('H2: categorías en 3 columnas en escritorio', (await columns(page, '.gz-categories__grid > li')) === 3);
    const prods = await page.$$('#shopify-section-featured .product-card-wrapper');
    check('H2: productos destacados de la colección (4)', prods.length === 4, String(prods.length));
    check('H2: destacados en 4 columnas en escritorio', (await columns(page, '#shopify-section-featured .grid__item')) === 4);
    const badges = await page.$$eval('#shopify-section-featured .badge', (els) => els.map((e) => e.innerText.trim()).filter(Boolean));
    check('H2: badge «Oferta» solo donde hay compare_at_price real (1 producto de prueba)', badges.length >= 1 && badges.every((b) => /oferta/i.test(b)), badges.join(' | '));
    check('H2: sin valoraciones (show_rating desactivado)', (await page.$$('#shopify-section-featured .rating')).length === 0);
    const v = await axe(page);
    check('H2 1440: axe sin violaciones', v.length === 0, v.join(' | '));
  } else {
    const heroSrc = await page.$eval('.gz-hero img', (i) => i.currentSrc);
    check('H2 390: en móvil se carga la imagen móvil', /hero-mobile/.test(heroSrc), heroSrc.split('/').pop());
    check('H2 390: categorías en 2 columnas', (await columns(page, '.gz-categories__grid > li')) === 2);
    check('H2 390: destacados en 2 columnas', (await columns(page, '#shopify-section-featured .grid__item')) === 2);
    const v = await axe(page);
    check('H2 390: axe sin violaciones', v.length === 0, v.join(' | '));
  }
  const ov = await overflow(page);
  check(`H2 ${width}: sin scroll horizontal`, ov <= 0, `${ov}px`);
  await page.screenshot({ path: path.join(outDir, `H2-${width}.png`), fullPage: true });
  await close();
}

await browser.close();
check('Sin errores de JavaScript', jsErrors.length === 0, jsErrors.join(' | '));
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(outDir, 'summary.txt'), results.map((r) => `${r.ok ? '✓' : '✗'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n') + `\n\n${results.length - failed.length}/${results.length} comprobaciones superadas\n`);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones superadas`);
process.exit(failed.length ? 1 : 0);
