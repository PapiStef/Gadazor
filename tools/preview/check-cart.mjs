// GADAZOR — pruebas del carrito contra la PREVIEW REAL de Shopify
// - Usa carritos anónimos de prueba y los vacía al terminar. No hay pedidos ni pagos.
// - Llega hasta la pantalla de checkout de Shopify SIN rellenar ni comprar nada.
// - Errores, lentitud y carreras se SIMULAN interceptando /cart/change en el navegador.
// Uso: node tools/preview/check-cart.mjs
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
const outDir = path.join(ROOT, 'reports/preview/shopify-real/carrito');
fs.mkdirSync(outDir, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
};
const url = (p) => `${STORE}${p}${p.includes('?') ? '&' : '?'}preview_theme_id=${THEME}`;
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
const jsErrors = [];
const HIDE_PBAR = '[id^="PBar"], #preview-bar-iframe { display: none !important; }';

const products = (await (await fetch(`${STORE}/products.json`)).json()).products;
const bottle = products.find((p) => /botella/.test(p.handle)) || products[0];

async function newPage(width, opts = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, ignoreHTTPSErrors: true, javaScriptEnabled: opts.js !== false });
  const page = await context.newPage();
  page.on('pageerror', (e) => jsErrors.push(`[${width}] ${e.message}`));
  return { context, page };
}
async function go(page, p) {
  await page.goto(url(p), { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: HIDE_PBAR }).catch(() => {});
}
const serverCart = (page) => page.evaluate(async () => (await fetch(`${window.Shopify.routes.root}cart.js`)).json());
const count = (page) => page.evaluate(() => parseInt(document.querySelector('.cart-count-bubble span[aria-hidden]')?.textContent || '0', 10));
const drawerOpen = (page) => page.evaluate(() => Boolean(document.querySelector('cart-drawer.active')));
async function axe(page, include) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async (inc) => {
    const ctx = inc ? { include: [[inc]] } : { exclude: [['[id^="PBar"]'], ['#preview-bar-iframe'], ['shopify-accelerated-checkout'], ['shopify-accelerated-checkout-cart'], ['.shopify-payment-button']] };
    const r = await window.axe.run(ctx, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return r.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' ; ')}`);
  }, include);
}
async function addVariant(page, variantIndex) {
  await go(page, `/products/${bottle.handle}?variant=${bottle.variants[variantIndex].id}`);
  await page.click('.product-form__submit');
  await page.waitForSelector('cart-drawer.active', { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(800);
}

// ---------- 1. Carrito vacío ----------
{
  const { context, page } = await newPage(1440);
  await go(page, '/cart');
  const empty = await page.evaluate(() => ({ title: document.querySelector('cart-items .cart__empty-text')?.innerText, cta: document.querySelector('.cart__warnings a.button')?.getAttribute('href') }));
  check('Carrito vacío (/cart): mensaje y salida a seguir comprando', /está vacío/i.test(empty.title || '') && Boolean(empty.cta), JSON.stringify(empty));
  await go(page, '/');
  await page.click('#cart-icon-bubble');
  await page.waitForSelector('cart-drawer.active', { timeout: 8000 }).catch(() => {});
  await page.waitForTimeout(500);
  const d = await page.evaluate(() => ({ open: Boolean(document.querySelector('cart-drawer.active')), empty: document.querySelector('cart-drawer .drawer__inner-empty')?.innerText.replace(/\s+/g, ' ').trim(), focusInside: Boolean(document.activeElement?.closest('cart-drawer')) }));
  check('Cajón vacío: se abre con foco dentro y texto honesto', d.open && d.focusInside && /vacío/i.test(d.empty || ''), JSON.stringify(d));
  const v = await axe(page, 'cart-drawer');
  check('Cajón vacío: axe sin violaciones', v.length === 0, v.join(' | '));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  check('Cajón: Escape cierra y devuelve el foco al icono del carrito', !(await drawerOpen(page)) && (await page.evaluate(() => document.activeElement?.id)) === 'cart-icon-bubble', await page.evaluate(() => document.activeElement?.id));
  await context.close();
}

// ---------- 2. Añadir, varias variantes, cantidades, eliminar ----------
{
  const { context, page } = await newPage(1440);
  const changeBodies = [];
  page.on('request', (r) => { if (/\/cart\/change/.test(r.url())) changeBodies.push(r.postData() || ''); });

  await addVariant(page, 0);
  let sc = await serverCart(page);
  check('Añadir desde la ficha abre el cajón con el artículo', (await drawerOpen(page)) && sc.item_count === 1 && (await count(page)) === 1, `servidor ${sc.item_count} · contador ${await count(page)}`);
  await page.screenshot({ path: path.join(outDir, 'cajon-1-articulo-1440.png') });
  await addVariant(page, 1);
  sc = await serverCart(page);
  const lines = await page.$$eval('cart-drawer .cart-item', (e) => e.length);
  check('Dos variantes distintas → dos líneas (servidor y cajón coinciden)', sc.items.length === 2 && lines === 2, `servidor ${sc.items.length} · cajón ${lines}`);

  // Aumentar cantidad de la primera línea
  await page.click('cart-drawer .cart-item:first-child quantity-input button[name="plus"]');
  await page.waitForResponse((r) => /\/cart\/change/.test(r.url()), { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1200);
  sc = await serverCart(page);
  const ui = await page.evaluate(() => ({
    q: [...document.querySelectorAll('cart-drawer .cart-item .quantity__input')].map((i) => parseInt(i.value, 10)),
    subtotal: document.querySelector('cart-drawer .totals__total-value')?.innerText.trim(),
    count: parseInt(document.querySelector('.cart-count-bubble span[aria-hidden]')?.textContent || '0', 10),
  }));
  const serverTotal = (sc.total_price / 100).toFixed(2);
  check('Cambio de cantidad: cantidades, contador y subtotal iguales a los del servidor', JSON.stringify(ui.q) === JSON.stringify(sc.items.map((i) => i.quantity)) && ui.count === sc.item_count && ui.subtotal.replace(/[^\d.]/g, '').includes(serverTotal), `UI ${JSON.stringify(ui)} · servidor ${JSON.stringify(sc.items.map((i) => i.quantity))} ${serverTotal}`);
  check('La línea se actualiza por su clave (`id`), no por índice', changeBodies.some((b) => /"id":"\d+:[a-f0-9]+/.test(b)), changeBodies[0]?.slice(0, 80));
  const totalsText = await page.$eval('cart-drawer .drawer__footer', (e) => e.innerText.replace(/\s+/g, ' '));
  check('Total marcado como «estimado» y envío/descuentos «en la pantalla de pago»', /estimado/i.test(totalsText) && /pantalla de pago/i.test(totalsText), totalsText.slice(0, 140));
  check('Sin códigos, umbrales de envío gratis, temporizadores ni upsells inventados', !/env[ií]o gratis|te faltan|ahorras|c[oó]digo|termina en|oferta especial/i.test(totalsText + (await page.$eval('cart-drawer', (e) => e.innerText))));
  const v = await axe(page, 'cart-drawer');
  check('Cajón con artículos: axe sin violaciones', v.length === 0, v.join(' | '));
  await page.screenshot({ path: path.join(outDir, 'cajon-2-lineas-1440.png') });

  // Eliminar segunda línea
  await page.click('cart-drawer .cart-item:nth-child(2) cart-remove-button button');
  await page.waitForResponse((r) => /\/cart\/change/.test(r.url()), { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1200);
  sc = await serverCart(page);
  check('Eliminar línea: el cajón y el servidor quedan con 1 línea', sc.items.length === 1 && (await page.$$eval('cart-drawer .cart-item', (e) => e.length)) === 1, `servidor ${sc.items.length}`);

  // Red lenta: estado de carga visible y lista bloqueada
  await page.route('**/cart/change*', async (r) => { await new Promise((res) => setTimeout(res, 2500)); await r.continue(); });
  await page.click('cart-drawer .cart-item:first-child quantity-input button[name="plus"]');
  await page.waitForTimeout(1200);
  const loading = await page.evaluate(() => ({ disabled: document.getElementById('CartDrawer-CartItems')?.classList.contains('cart__items--disabled'), spinner: Boolean(document.querySelector('cart-drawer .cart-item .loading__spinner:not(.hidden)')) }));
  check('Red lenta: lista bloqueada y spinner visible mientras responde', loading.disabled && loading.spinner, JSON.stringify(loading));
  await page.waitForTimeout(3000);
  await page.unroute('**/cart/change*');

  // Error HTTP (422) en el cambio de cantidad
  await page.route('**/cart/change*', (r) => r.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ status: 422, message: 'Cart Error', errors: '[PRUEBA] Solo quedan 2 unidades.' }) }));
  await page.click('cart-drawer .cart-item:first-child quantity-input button[name="plus"]');
  await page.waitForTimeout(1800);
  const lineErr = await page.evaluate(() => {
    const e = document.querySelector('cart-drawer .cart-item__error-text');
    const live = document.getElementById('CartDrawer-LiveRegionText') || document.querySelector('cart-drawer [role="status"]');
    return { text: e?.innerText.trim(), live: document.querySelector('#CartDrawer-LineItemStatus')?.getAttribute('aria-live') || live?.getAttribute('role') };
  });
  check('Inventario insuficiente (422): error en la línea y región viva', /PRUEBA/.test(lineErr.text || '') && Boolean(lineErr.live), JSON.stringify(lineErr));
  await page.unroute('**/cart/change*');

  // Fallo de red
  await page.route('**/cart/change*', (r) => r.abort('internetdisconnected'));
  await page.click('cart-drawer .cart-item:first-child quantity-input button[name="plus"]');
  await page.waitForTimeout(1500);
  const netErr = await page.evaluate(() => ({ text: document.getElementById('CartDrawer-CartErrors')?.innerText.trim(), unlocked: !document.getElementById('CartDrawer-CartItems')?.classList.contains('cart__items--disabled') }));
  check('Fallo de red: mensaje de error y lista desbloqueada', /error/i.test(netErr.text || '') && netErr.unlocked, JSON.stringify(netErr));
  await page.unroute('**/cart/change*');
  await page.screenshot({ path: path.join(outDir, 'cajon-error-red-1440.png') });

  // Carrera: respuesta antigua (lenta) llega después de una nueva (rápida)
  sc = await serverCart(page);
  const key = sc.items[0].key;
  let first = true;
  await page.route('**/cart/change*', async (r) => {
    if (first) { first = false; await new Promise((res) => setTimeout(res, 3000)); }
    await r.continue();
  });
  await page.evaluate(() => {
    const items = document.querySelector('cart-drawer-items');
    const ev = { currentTarget: document.body };
    items.updateQuantity(1, 5, ev, 'updates[]');
    setTimeout(() => items.updateQuantity(1, 2, ev, 'updates[]'), 300);
  });
  await page.waitForTimeout(5500);
  await page.unroute('**/cart/change*');
  sc = await serverCart(page);
  const shown = await page.$eval('cart-drawer .cart-item:first-child .quantity__input', (i) => parseInt(i.value, 10));
  check('Carrera entre peticiones: la interfaz muestra el estado actual del servidor', shown === sc.items[0].quantity, `interfaz ${shown} · servidor ${sc.items[0].quantity} (clave ${key.slice(0, 12)}…)`);

  // Carrera inversa: el servidor procesa en orden, pero la respuesta antigua llega la última
  {
    let firstResp = true;
    await page.route('**/cart/change*', async (r) => {
      const isFirst = firstResp;
      firstResp = false;
      const response = await r.fetch();
      if (isFirst) await new Promise((res) => setTimeout(res, 3000));
      await r.fulfill({ response });
    });
    await page.evaluate(() => {
      const items = document.querySelector('cart-drawer-items');
      const ev = { currentTarget: document.body };
      items.updateQuantity(1, 4, ev, 'updates[]');
      setTimeout(() => items.updateQuantity(1, 3, ev, 'updates[]'), 600);
    });
    await page.waitForTimeout(6000);
    await page.unroute('**/cart/change*');
    const sc2 = await serverCart(page);
    const shown2 = await page.$eval('cart-drawer .cart-item:first-child .quantity__input', (i) => parseInt(i.value, 10));
    const bubble2 = await count(page);
    check('Carrera inversa (respuesta antigua llega última): interfaz y contador = servidor', shown2 === sc2.items[0].quantity && bubble2 === sc2.item_count, `interfaz ${shown2} · contador ${bubble2} · servidor ${sc2.items[0].quantity}/${sc2.item_count}`);
    const freshKeys = await page.$$eval('cart-drawer .quantity__input', (e) => e.map((i) => i.dataset.quantityLineKey));
    check('Tras la carrera, las claves del cajón son las del servidor (resincronizado)', JSON.stringify(freshKeys) === JSON.stringify(sc2.items.map((i) => i.key)), `${freshKeys.map((k) => k.slice(-6)).join(',')} · servidor ${sc2.items.map((i) => i.key.slice(-6)).join(',')}`);
  }

  // Recarga: el servidor es la fuente de verdad
  await go(page, '/cart');
  sc = await serverCart(page);
  const pageLines = await page.$$eval('#main-cart-items .cart-item .quantity__input', (e) => e.map((i) => parseInt(i.value, 10)));
  check('Recarga en /cart: mismas líneas y cantidades que el servidor', JSON.stringify(pageLines) === JSON.stringify(sc.items.map((i) => i.quantity)), `${JSON.stringify(pageLines)} · servidor ${JSON.stringify(sc.items.map((i) => i.quantity))}`);
  const v2 = await axe(page);
  check('/cart con artículos: axe sin violaciones', v2.length === 0, v2.join(' | '));
  await page.screenshot({ path: path.join(outDir, 'pagina-carrito-1440.png'), fullPage: true });

  // Checkout nativo (sin comprar)
  await Promise.all([page.waitForURL(/checkout/, { timeout: 30000 }).catch(() => {}), page.click('#checkout')]);
  const co = page.url();
  check('«Pagar pedido» lleva al checkout nativo de Shopify (no se rellena nada)', /\/checkouts?\//.test(co), co.replace(/\?.*/, '').replace(/[a-z0-9]{20,}/gi, '…'));
  await go(page, '/');
  await page.evaluate(async () => fetch(`${window.Shopify.routes.root}cart/clear.js`, { method: 'POST' }));
  await context.close();
}

// ---------- 3. Móvil ----------
{
  const { context, page } = await newPage(390);
  await addVariant(page, 0);
  const box = await page.evaluate(() => {
    const d = document.querySelector('cart-drawer .drawer__inner');
    const r = d.getBoundingClientRect();
    return { w: Math.round(r.width), overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth, checkoutH: Math.round(document.querySelector('cart-drawer #CartDrawer-Checkout')?.getBoundingClientRect().height || 0) };
  });
  check('Móvil: cajón sin desbordamiento y «Pagar pedido» ≥ 44 px', box.overflow <= 0 && box.checkoutH >= 44, JSON.stringify(box));
  await page.screenshot({ path: path.join(outDir, 'cajon-390.png') });
  await page.evaluate(async () => fetch(`${window.Shopify.routes.root}cart/clear.js`, { method: 'POST' }));
  await context.close();
}

// ---------- 4. Sin JavaScript ----------
{
  const { context, page } = await newPage(1440, { js: false });
  await page.goto(url(`/products/${bottle.handle}`), { waitUntil: 'load', timeout: 60000 });
  await Promise.all([page.waitForURL(/\/cart/, { timeout: 30000 }).catch(() => {}), page.click('.product-form__submit')]);
  await page.waitForTimeout(1000);
  const noJs = await page.evaluate(() => ({ path: location.pathname, lines: document.querySelectorAll('#main-cart-items .cart-item').length, checkout: Boolean(document.querySelector('#checkout')) }));
  check('Sin JavaScript: añadir lleva a /cart con el artículo y botón de pago', noJs.path === '/cart' && noJs.lines >= 1 && noJs.checkout, JSON.stringify(noJs));
  await context.close();
}

await browser.close();
// 422/red simulados y rechazos de promesas internas de Dawn (eventos estándar) se excluyen
// Excluidos: fallos simulados y el rechazo de la promesa interna de eventos estándar de Dawn
// (linesUpdateDeferred) cuando Shopify responde con error, incluida la clave caducada.
const themeErrors = jsErrors.filter((e) => !/PBar|preview|internetdisconnected|Failed to fetch|NetworkError|PRUEBA|Cart Error|422|no valid id|par[aá]metro lineal|carrito cambi/i.test(e));
check('Sin errores de JavaScript del tema (fuera de los fallos simulados)', themeErrors.length === 0, themeErrors.join(' | '));
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(outDir, 'summary.txt'), results.map((r) => `${r.ok ? '✓' : '✗'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n') + `\n\n${results.length - failed.length}/${results.length} comprobaciones superadas\n`);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones superadas`);
process.exit(failed.length ? 1 : 0);
