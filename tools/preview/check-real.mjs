// GADAZOR — pruebas contra la PREVIEW REAL de Shopify (tema de desarrollo no publicado)
// Solo lectura: navega por la tienda con ?preview_theme_id; no compra ni cambia datos.
// Uso: GZ_THEME_ID=190503485574 node tools/preview/check-real.mjs
//   (añadir al carrito en la preview solo crea un carrito anónimo de prueba)
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const STORE = process.env.GZ_STORE || 'https://gadazor.myshopify.com';
const THEME = process.env.GZ_THEME_ID || '190503485574';
const outDir = path.join(ROOT, 'reports/preview/shopify-real/catalogo');
fs.mkdirSync(outDir, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
};
const url = (p) => `${STORE}${p}${p.includes('?') ? '&' : '?'}preview_theme_id=${THEME}`;
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
// Número real de variantes por producto (datos públicos de la tienda)
const variantsByTitle = Object.fromEntries((await (await fetch(`${STORE}/products.json`)).json()).products.map((p) => [p.title.trim(), p.variants.length]));
const jsErrors = [];

async function open(p, width, height = 900) {
  const context = await browser.newContext({ viewport: { width, height }, ignoreHTTPSErrors: true });
  const page = await context.newPage();
  page.on('pageerror', (e) => jsErrors.push(`[${p} ${width}] ${e.message}`));
  const res = await page.goto(url(p), { waitUntil: 'networkidle', timeout: 60000 });
  await page.evaluate(() => document.fonts.ready);
  // Oculta la barra de preview de Shopify para que no tape las capturas
  await page.addStyleTag({ content: '#PBarNextFrameWrapper, #preview-bar-iframe, [id^="PBar"] { display: none !important; }' });
  return { page, status: res.status(), close: () => context.close() };
}
async function axe(page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const r = await window.axe.run({ exclude: [['[id^="PBar"]'], ['#preview-bar-iframe']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return r.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' ; ')}`);
  });
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const bodyText = (page) => page.evaluate(() => document.querySelector('main')?.innerText || '');

// ---------- Catálogo completo ----------
for (const width of [390, 1440]) {
  const { page, status, close } = await open('/collections/all', width);
  check(`/collections/all ${width}: responde 200`, status === 200, String(status));
  const cards = await page.$$eval('#product-grid .product-card-wrapper', (els) => els.map((e) => ({
    title: e.querySelector('.card__heading')?.innerText.trim(),
    price: e.querySelector('.price')?.innerText.replace(/\s+/g, ' ').trim(),
    sale: Boolean(e.querySelector('.price--on-sale')),
    badges: [...e.querySelectorAll('.badge')].map((b) => b.innerText.trim()).filter(Boolean),
    quick: e.querySelector('.quick-add__submit')?.innerText.trim(),
    img: e.querySelector('img')?.getAttribute('srcset')?.split(',').length || 0,
    lazy: e.querySelector('img')?.getAttribute('loading'),
  })));
  check(`/collections/all ${width}: muestra los productos reales`, cards.length >= 2, cards.map((c) => c.title).join(' | '));
  check(`/collections/all ${width}: precios con formato de moneda de la tienda`, cards.every((c) => /\$\s?[\d,]+\.\d{2}/.test(c.price || '')), cards.map((c) => c.price).join(' | '));
  check(`/collections/all ${width}: imágenes responsivas (srcset)`, cards.every((c) => c.img >= 3), cards.map((c) => `${c.img} anchos, ${c.lazy}`).join(' | '));
  check(`/collections/all ${width}: «Oferta» solo con precio comparativo mayor (datos del Admin)`, cards.every((c) => (c.badges.some((b) => /oferta/i.test(b))) === c.sale), JSON.stringify(cards.map((c) => [c.sale, c.badges])));
  // Con varias variantes → abre el selector; con una sola → la añade directamente (no es arbitraria)
  const quickOk = cards.every((c) => {
    const n = variantsByTitle[c.title] ?? 0;
    return n > 1 ? /(elegir|seleccionar) opciones/i.test(c.quick || '') : /agregar al carrito/i.test(c.quick || '');
  });
  check(`/collections/all ${width}: compra rápida según variantes reales (varias → selector; una → añadir)`, quickOk && cards.some((c) => (variantsByTitle[c.title] ?? 0) === 1), cards.map((c) => `${c.title.slice(0, 22)}… [${variantsByTitle[c.title]} var.] ${c.quick}`).join(' | '));
  const sort = await page.$$eval('select[name="sort_by"] option', (o) => o.map((x) => x.textContent.trim())).catch(() => []);
  check(`/collections/all ${width}: ordenación disponible`, sort.length >= 4, sort.join(', '));
  const filters = await page.$$eval('.facets__summary span, .mobile-facets__summary span', (els) => [...new Set(els.map((e) => e.innerText.trim()).filter(Boolean))]);
  check(`/collections/all ${width}: filtros nativos que ofrece la tienda (informativo)`, true, filters.join(', ') || 'ninguno');
  const ov = await overflow(page);
  check(`/collections/all ${width}: sin scroll horizontal`, ov <= 0, `${ov}px`);
  const v = await axe(page);
  check(`/collections/all ${width}: axe sin violaciones`, v.length === 0, v.join(' | '));
  await page.screenshot({ path: path.join(outDir, `coleccion-${width}.png`), fullPage: true });

  if (width === 1440) {
    // Compra rápida: abre selector de variantes, foco dentro y Escape cierra
    await page.click('#product-grid .quick-add__submit');
    const modal = await page.waitForSelector('quick-add-modal[open]', { timeout: 15000 }).then(() => true).catch(() => false);
    await page.waitForTimeout(1500);
    const picker = await page.evaluate(() => {
      const m = document.querySelector('quick-add-modal[open]');
      return m ? { selector: Boolean(m.querySelector('variant-selects, .product-form__input, select')), add: m.querySelector('.product-form__submit')?.innerText.trim(), focusInside: m.contains(document.activeElement) } : null;
    });
    check('Compra rápida: abre un modal con selector de variantes y botón de añadir', modal && picker?.selector && /agregar|añadir/i.test(picker?.add || ''), JSON.stringify(picker));
    check('Compra rápida: el foco entra en el modal', picker?.focusInside);
    await page.screenshot({ path: path.join(outDir, 'compra-rapida-1440.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    check('Compra rápida: Escape cierra el modal', (await page.$('quick-add-modal[open]')) === null);
  }
  await close();
}

// ---------- Ordenación real ----------
{
  const prices = async (sort) => {
    const { page, close } = await open(`/collections/all?sort_by=${sort}`, 1440);
    const p = await page.$$eval('#product-grid .price-item--last, #product-grid .price-item--sale', (els) => els.map((e) => parseFloat(e.innerText.replace(/[^\d.]/g, ''))).filter((n) => !Number.isNaN(n)));
    await close();
    return p;
  };
  const asc = await prices('price-ascending');
  const desc = await prices('price-descending');
  check('Ordenación por precio ascendente y descendente', asc.length >= 2 && asc[0] <= asc[asc.length - 1] && desc[0] >= desc[desc.length - 1], `asc ${asc.join(' ')} · desc ${desc.join(' ')}`);
}

// ---------- Filtros nativos aplicados ----------
{
  const prices = async (q) => {
    const { page, close } = await open(`/collections/all?${q}`, 1440);
    const r = await page.evaluate(() => ({
      prices: [...document.querySelectorAll('#product-grid .price-item--last, #product-grid .price-item--sale')].map((e) => parseFloat(e.innerText.replace(/[^\d.]/g, ''))).filter((n) => !Number.isNaN(n)),
      active: [...document.querySelectorAll('.active-facets__button, .active-facets a')].map((e) => e.innerText.trim()).filter(Boolean),
    }));
    await close();
    return r;
  };
  const avail = await prices('filter.v.availability=1');
  check('Filtro «Disponibilidad: en existencia» devuelve productos y se muestra como activo', avail.prices.length >= 1 && avail.active.length >= 1, `${avail.prices.length} producto(s) · activos: ${avail.active.join(', ')}`);
  const min = await prices('filter.v.price.gte=500');
  check('Filtro de precio (≥ 500) solo devuelve productos de 500 o más', min.prices.length >= 1 && min.prices.every((p) => p >= 500), `precios: ${min.prices.join(', ')}`);
}

// ---------- Búsqueda ----------
{
  const { page, status, close } = await open('/search?q=botella', 1440);
  const n = await page.$$('#product-grid .grid__item');
  check('/search?q=botella: resultados reales', status === 200 && n.length >= 1, `${n.length} resultado(s)`);
  await close();
}
for (const width of [390, 1440]) {
  const { page, close } = await open('/search?q=zzqxxyyww', width);
  const empty = await page.evaluate(() => {
    const e = document.querySelector('.gz-empty');
    return e ? { title: e.querySelector('.gz-empty__title')?.innerText, href: e.querySelector('a.button')?.getAttribute('href'), role: e.parentElement?.getAttribute('role') } : null;
  });
  check(`/search sin resultados ${width}: estado vacío con salida al catálogo`, empty && /\/collections\/all/.test(empty.href || '') && empty.role === 'status', JSON.stringify(empty));
  const ov = await overflow(page);
  check(`/search sin resultados ${width}: sin scroll horizontal`, ov <= 0, `${ov}px`);
  if (width === 390) {
    const v = await axe(page);
    check('/search sin resultados 390: axe sin violaciones', v.length === 0, v.join(' | '));
  }
  await page.screenshot({ path: path.join(outDir, `busqueda-vacia-${width}.png`), fullPage: true });
  await close();
}

// ---------- Colecciones ----------
{
  const { page, status, close } = await open('/collections', 1440);
  const cards = await page.$$eval('.collection-list .card__heading, .collection-card-wrapper .card__heading', (els) => els.map((e) => e.innerText.trim()));
  const title = await page.$eval('h1', (e) => e.innerText.trim()).catch(() => '');
  check('/collections: lista de colecciones reales con título en español', status === 200 && cards.length >= 1 && /colecciones/i.test(title), `${title} · ${cards.join(' | ')}`);
  await page.screenshot({ path: path.join(outDir, 'colecciones-1440.png'), fullPage: true });
  await close();
}
{
  const { page, status, close } = await open('/collections/frontpage', 390);
  const h1 = await page.$eval('.collection-hero__title', (e) => e.innerText.trim()).catch(() => '');
  check('/collections/frontpage: encabezado de colección', status === 200 && h1.length > 0, h1);
  const t = await bodyText(page);
  check('Sin textos prohibidos en el catálogo (reseñas inventadas, urgencia, envío gratis)', !/últimas unidades|envío gratis|más vendid/i.test(t));
  await page.screenshot({ path: path.join(outDir, 'coleccion-frontpage-390.png'), fullPage: true });
  await close();
}

await browser.close();
check('Sin errores de JavaScript del tema', jsErrors.filter((e) => !/PBar|preview/i.test(e)).length === 0, jsErrors.join(' | '));
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(outDir, 'summary.txt'), results.map((r) => `${r.ok ? '✓' : '✗'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n') + `\n\n${results.length - failed.length}/${results.length} comprobaciones superadas\n`);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones superadas`);
process.exit(failed.length ? 1 : 0);
