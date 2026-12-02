// GADAZOR — pruebas de la ficha de producto contra la PREVIEW REAL de Shopify
// Añadir al carrito crea solo un carrito anónimo de prueba (no hay pedido ni pago).
// Los errores de red y de stock se SIMULAN interceptando /cart/add en el navegador.
// Uso: node tools/preview/check-pdp.mjs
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
const outDir = path.join(ROOT, 'reports/preview/shopify-real/producto');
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

const products = await (await fetch(`${STORE}/products.json`)).json().catch(() => ({ products: [] }));
const handles = products.products.map((p) => p.handle);
// Disponibilidad real por producto: los agotados se prueban como agotados (sin intentar añadir)
const soldOut = Object.fromEntries(products.products.map((p) => [p.handle, p.variants.every((v) => !v.available)]));

async function open(p, width, height = 900) {
  const context = await browser.newContext({ viewport: { width, height }, ignoreHTTPSErrors: true });
  const page = await context.newPage();
  page.on('pageerror', (e) => jsErrors.push(`[${width}] ${e.message}`));
  await page.goto(url(p), { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: '[id^="PBar"], #preview-bar-iframe { display: none !important; }' });
  return { page, context };
}
async function axe(page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const r = await window.axe.run({ exclude: [['[id^="PBar"]'], ['#preview-bar-iframe'], ['shopify-accelerated-checkout'], ['.shopify-payment-button']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return r.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' ; ')}`);
  });
}
const cartCount = (page) => page.evaluate(() => parseInt(document.querySelector('.cart-count-bubble span[aria-hidden]')?.textContent || '0', 10));

for (const handle of handles) {
  const short = handle.slice(0, 24);
  // ---------- Escritorio ----------
  {
    const { page, context } = await open(`/products/${handle}`, 1440);
    const h1 = await page.$$eval('h1', (e) => e.map((x) => x.innerText.trim()));
    check(`${short} 1440: un único H1 (título del producto)`, h1.length === 1, h1.join(' | '));
    check(`${short} 1440: sin la marca encima del título (no sugiere fabricación propia)`, (await page.$('.product__info-container .product__text.caption-with-letter-spacing')) === null);
    const price = await page.$eval('.product__info-container .price', (e) => ({ sale: e.classList.contains('price--on-sale'), text: e.innerText.replace(/\s+/g, ' ').trim() }));
    check(`${short} 1440: precio y comparativo real del Admin`, /\$\s?[\d,.]+/.test(price.text), JSON.stringify(price));
    const atc = await page.$eval('.product-form__submit', (b) => ({ primary: b.classList.contains('button--primary'), bg: getComputedStyle(b).backgroundColor, text: b.innerText.trim() }));
    check(`${short} 1440: «Agregar al carrito» como botón primario Volt`, atc.primary && atc.bg === 'rgb(200, 250, 50)', JSON.stringify(atc));
    check(`${short} 1440: botones de pago dinámico (configurables en el bloque)`, (await page.$('.shopify-payment-button, shopify-accelerated-checkout')) !== null);
    const acc = await page.$$eval('.gz-pinfo details summary', (e) => e.map((x) => x.innerText.trim()));
    const policyLinks = await page.$$eval('.gz-pinfo a', (e) => e.map((a) => a.getAttribute('href')));
    check(`${short} 1440: sin metafields → solo «Envíos y devoluciones» con enlaces a políticas reales`, acc.length === 1 && /env/i.test(acc[0]) && policyLinks.every((h) => /\/policies\//.test(h)), `${acc.join(' | ')} · ${policyLinks.join(' ')}`);

    // Variantes: cambiar a la segunda opción y comprobar URL, ID y medios
    const before = await page.evaluate(() => ({ id: document.querySelector('form[id^="product-form-"] input[name="id"]').value, url: location.search }));
    const radios = await page.$$('.product-form__input input[type="radio"]:not(:checked) + label');
    if (radios.length) {
      await radios[0].click();
      await page.waitForFunction((prev) => document.querySelector('form[id^="product-form-"] input[name="id"]').value !== prev, before.id, { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(800);
      const after = await page.evaluate(() => ({ id: document.querySelector('form[id^="product-form-"] input[name="id"]').value, url: location.search, active: document.querySelector('.product__media-item.is-active img, .product__media-list .is-active img')?.currentSrc?.split('/').pop()?.split('?')[0] }));
      check(`${short}: al cambiar de variante cambian el ID del formulario y la URL`, after.id !== before.id && /variant=/.test(after.url), `${before.id} → ${after.id} · ${after.url}`);
    }
    // Cantidad
    await page.click('quantity-input button[name="plus"]');
    check(`${short}: selector de cantidad (+)`, (await page.$eval('quantity-input input', (i) => i.value)) === '2');
    await page.click('quantity-input button[name="minus"]');

    // Zoom accesible (lightbox)
    const opener = page.locator('.product__media-toggle:visible, .product__modal-opener button:visible').first();
    if (await opener.count()) {
      await opener.click();
      const modal = await page.waitForSelector('product-modal[open]', { timeout: 8000 }).then(() => true).catch(() => false);
      const role = await page.$eval('product-modal .product-media-modal__dialog', (d) => d.getAttribute('role')).catch(() => null);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
      check(`${short}: zoom en lightbox accesible (diálogo, Escape cierra)`, modal && role === 'dialog' && (await page.$('product-modal[open]')) === null, `role=${role}`);
    }

    if (soldOut[handle]) {
      const so = await page.$eval('.product-form__submit', (b) => ({ disabled: b.disabled || b.getAttribute('aria-disabled') === 'true', text: b.innerText.trim() }));
      check(`${short} (AGOTADO real): botón desactivado con «Agotado»`, so.disabled && /agotado/i.test(so.text), JSON.stringify(so));
      const v0 = await axe(page);
      check(`${short} 1440 (agotado): axe sin violaciones`, v0.length === 0, v0.join(' | '));
      await page.screenshot({ path: path.join(outDir, `${short}-agotado-1440.png`), fullPage: true });
      await context.close();
    } else {
    // Error de stock simulado (422 de la Ajax Cart API)
    await page.route('**/cart/add*', (r) => r.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ status: 422, message: 'Cart Error', description: '[PRUEBA] No hay existencias suficientes.' }) }));
    await page.click('.product-form__submit');
    const err422 = await page.waitForSelector('.product-form__error-message-wrapper:not([hidden])', { timeout: 8000 }).then((e) => e.innerText()).catch(() => null);
    check(`${short}: error de stock (422) visible y anunciado (role=alert)`, err422 && /PRUEBA/.test(err422) && (await page.$eval('.product-form__error-message-wrapper', (e) => e.getAttribute('role'))) === 'alert', err422 || 'sin mensaje');
    await page.unroute('**/cart/add*');
    // Fallo de red simulado
    await page.reload({ waitUntil: 'load', timeout: 60000 }); await page.waitForTimeout(1500);
    await page.route('**/cart/add*', (r) => r.abort('internetdisconnected'));
    await page.click('.product-form__submit');
    const errNet = await page.waitForSelector('.product-form__error-message-wrapper:not([hidden])', { timeout: 8000 }).then((e) => e.innerText()).catch(() => null);
    const btnBack = await page.$eval('.product-form__submit', (b) => b.getAttribute('aria-disabled') !== 'true' && !b.classList.contains('loading'));
    check(`${short}: fallo de red → mensaje visible y botón utilizable de nuevo`, errNet && /conexión/i.test(errNet) && btnBack, errNet || 'sin mensaje (Dawn original no mostraba nada)');
    await page.screenshot({ path: path.join(outDir, `${short}-error-red-1440.png`) });
    await page.unroute('**/cart/add*');

    // Añadir real (carrito anónimo de prueba)
    await page.reload({ waitUntil: 'load', timeout: 60000 }); await page.waitForTimeout(1500);
    const c0 = await cartCount(page);
    await page.click('.product-form__submit');
    await page.waitForFunction((c) => parseInt(document.querySelector('.cart-count-bubble span[aria-hidden]')?.textContent || '0', 10) > c, c0, { timeout: 15000 }).catch(() => {});
    const c1 = await cartCount(page);
    check(`${short}: «Agregar al carrito» real actualiza el contador del carrito`, c1 > c0, `${c0} → ${c1}`);
    await page.keyboard.press('Escape');
    await page.reload({ waitUntil: 'load', timeout: 60000 }); await page.waitForTimeout(1500);
    await page.addStyleTag({ content: '[id^="PBar"], #preview-bar-iframe { display: none !important; }' });
    const v = await axe(page);
    check(`${short} 1440: axe sin violaciones`, v.length === 0, v.join(' | '));
    check(`${short} 1440: sin scroll horizontal`, (await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0);
    await page.screenshot({ path: path.join(outDir, `${short}-1440.png`), fullPage: true });
    await context.close();
    }
  }

  // ---------- Móvil: CTA fijo ----------
  {
    const { page, context } = await open(`/products/${handle}`, 390, 844);
    const titleLines = await page.$eval('.product__title h1', (h) => Math.round(h.getBoundingClientRect().height / parseFloat(getComputedStyle(h).lineHeight)));
    check(`${short} 390: título largo contenido (≤ 4 líneas)`, titleLines <= 4, `${titleLines} líneas`);
    check(`${short} 390: CTA fijo oculto mientras el botón principal está a la vista`, await page.$eval('gz-sticky-atc', (e) => e.hidden));
    await page.evaluate(() => document.querySelector('.product-form__submit').scrollIntoView({ block: 'start' }));
    await page.mouse.wheel(0, 900);
    await page.waitForTimeout(700);
    const st = await page.evaluate(() => {
      const s = document.querySelector('gz-sticky-atc');
      const main = document.querySelector('.product-form__submit');
      return { visible: !s.hidden, label: s.querySelector('.gz-sticky-atc__label').textContent.trim(), mainLabel: main.querySelector('span').textContent.trim(), price: s.querySelector('.gz-sticky-atc__price').textContent.trim(), pad: getComputedStyle(document.body).paddingBottom, h: Math.round(s.getBoundingClientRect().height), form: s.querySelector('button').getAttribute('form') };
    });
    check(`${short} 390: CTA fijo visible al pasar el botón, con el mismo texto, precio y formulario real`, st.visible && st.label === st.mainLabel && /\$/.test(st.price) && /^product-form-/.test(st.form), JSON.stringify(st));
    check(`${short} 390: el CTA fijo reserva su espacio (no tapa el final)`, parseInt(st.pad, 10) >= st.h - 1, `${st.pad} vs ${st.h}px`);
    await page.screenshot({ path: path.join(outDir, `${short}-390-cta-fijo.png`) });
    // Estado agotado: real si el producto está agotado; si no, simulado en el botón principal
    if (!soldOut[handle]) await page.evaluate(() => { const b = document.querySelector('.product-form__submit'); b.setAttribute('disabled', ''); b.querySelector('span').textContent = '[PRUEBA] Agotado'; });
    await page.waitForTimeout(300);
    const so = await page.evaluate(() => { const s = document.querySelector('gz-sticky-atc button'); return { disabled: s.disabled, label: s.querySelector('.gz-sticky-atc__label').textContent.trim() }; });
    check(`${short} 390: CTA fijo refleja «agotado» (desactivado y mismo texto)${soldOut[handle] ? ' — AGOTADO real' : ''}`, so.disabled && /Agotado/i.test(so.label), JSON.stringify(so));
    if (!soldOut[handle]) await page.evaluate(() => { const b = document.querySelector('.product-form__submit'); b.removeAttribute('disabled'); });
    // Teclado: al enfocar un campo de texto se oculta
    await page.evaluate(() => document.querySelector('quantity-input input').focus());
    await page.waitForTimeout(200);
    check(`${short} 390: CTA fijo se oculta al escribir (teclado virtual)`, await page.$eval('gz-sticky-atc', (e) => e.hidden));
    await page.evaluate(() => document.activeElement.blur());
    await page.reload({ waitUntil: 'load', timeout: 60000 }); await page.waitForTimeout(1500);
    await page.addStyleTag({ content: '[id^="PBar"], #preview-bar-iframe { display: none !important; }' });
    const v = await axe(page);
    check(`${short} 390: axe sin violaciones`, v.length === 0, v.join(' | '));
    check(`${short} 390: sin scroll horizontal`, (await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0);
    await page.screenshot({ path: path.join(outDir, `${short}-390.png`), fullPage: true });
    await context.close();
  }
}

await browser.close();
// Los rechazos de «[PRUEBA] …» vienen del 422 simulado: Dawn 16.2 rechaza una promesa interna de
// los eventos estándar de Shopify (linesUpdateDeferred) sin capturarla. El cliente sí ve el mensaje.
const themeErrors = jsErrors.filter((e) => !/PBar|preview|internetdisconnected|Failed to fetch|NetworkError|Cart Error|422|\[PRUEBA\]/i.test(e));
check('Sin errores de JavaScript del tema (fuera de los fallos simulados)', themeErrors.length === 0, themeErrors.join(' | '));
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(outDir, 'summary.txt'), results.map((r) => `${r.ok ? '✓' : '✗'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n') + `\n\n${results.length - failed.length}/${results.length} comprobaciones superadas\n`);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones superadas`);
process.exit(failed.length ? 1 : 0);
