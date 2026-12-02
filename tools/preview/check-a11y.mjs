// GADAZOR — accesibilidad y robustez contra la PREVIEW REAL de Shopify (fase 09)
// Anchos 360/768/1024 · zoom 200 % · recorrido con Tab (foco visible) · sin JavaScript
// Uso: node tools/preview/check-a11y.mjs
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
const outDir = path.join(ROOT, 'reports/preview/shopify-real/accesibilidad');
fs.mkdirSync(outDir, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
};
const url = (p) => `${STORE}${p}${p.includes('?') ? '&' : '?'}preview_theme_id=${THEME}`;
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
const PAGES = { portada: '/', catalogo: '/collections/all', producto: '/products/botella-de-agua-para-muneca-corre-e-hidratate-con-las-manos-libres', contacto: '/pages/contact' };

async function open(p, opts) {
  const context = await browser.newContext({ ignoreHTTPSErrors: true, ...opts });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  // Sin JS el evento «load» puede no llegar nunca: se espera a domcontentloaded
  await page.goto(url(p), { waitUntil: opts.javaScriptEnabled === false ? 'domcontentloaded' : 'load', timeout: 60000 });
  await page.waitForTimeout(1500);
  // Sin JS, addStyleTag espera un evento de carga que nunca llega: solo se oculta la barra con JS activo
  if (opts.javaScriptEnabled !== false) await page.addStyleTag({ content: '[id^="PBar"], #preview-bar-iframe { display: none !important; }' }).catch(() => {});
  return { page, context };
}
async function axe(page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const r = await window.axe.run({ exclude: [['[id^="PBar"]'], ['#preview-bar-iframe'], ['shopify-accelerated-checkout'], ['.shopify-payment-button']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return r.violations.map((v) => `${v.id} (${v.nodes.length})`);
  });
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// 1. Anchos intermedios
for (const width of [360, 768, 1024]) {
  for (const [name, p] of Object.entries(PAGES)) {
    const { page, context } = await open(p, { viewport: { width, height: 900 } });
    const ov = await overflow(page);
    const v = await axe(page);
    check(`${name} ${width}px: sin scroll horizontal y axe sin violaciones`, ov <= 0 && v.length === 0, `${ov}px · ${v.join(', ') || 'axe 0'}`);
    await context.close();
  }
}

// 2. Zoom 200 % (ventana de 1280 px a 200 % = 640 px CSS)
for (const [name, p] of Object.entries(PAGES)) {
  const { page, context } = await open(p, { viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });
  const d = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    burger: Boolean(document.querySelector('header-drawer summary')?.getBoundingClientRect().width),
    // Se excluye el contenido de cajones cerrados (p. ej. filtros móviles de Dawn, fuera de pantalla a propósito)
    clipped: [...document.querySelectorAll('main h1, main h2, main p, main a.button, main button')]
      .filter((e) => !e.closest('details:not([open]), .mobile-facets__wrapper details:not([open])'))
      .filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > document.documentElement.clientWidth + 1 || r.left < -1); }).length,
  }));
  check(`${name} al 200 %: sin desbordamiento, contenido sin cortar y menú accesible`, d.overflow <= 0 && d.clipped === 0 && d.burger, JSON.stringify(d));
  if (name === 'producto') await page.screenshot({ path: path.join(outDir, 'producto-zoom-200.png') });
  await context.close();
}

// 3. Recorrido con teclado: foco visible en cada paso
for (const name of ['portada', 'producto']) {
  const { page, context } = await open(PAGES[name], { viewport: { width: 1440, height: 900 } });
  await page.mouse.click(5, 300);
  const steps = [];
  for (let i = 0; i < 45; i++) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(() => {
      let el = document.activeElement;
      if (!el || el === document.body || el.closest('[id^="PBar"]') || el.tagName === 'IFRAME') return null;
      const host = el;
      // Componentes de Shopify con Shadow DOM abierto: el foco real está dentro
      while (el.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
      const closedComponent = el === host && host.tagName.includes('-') && !host.shadowRoot && /^(SHOP-|SHOPIFY-)/.test(host.tagName);
      const ring = (node, pseudo) => { const cs = getComputedStyle(node, pseudo); return (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 1) || (cs.boxShadow && cs.boxShadow !== 'none'); };
      // Dawn dibuja algunos anillos en ::after (p. ej. botón de zoom de la galería)
      const visible = ring(el) || ring(el, '::after') || ring(el, '::before');
      // Dawn usa botones de tamaño 0 cuyo anillo se dibuja en un ::after que cubre la imagen
      const after = getComputedStyle(el, '::after');
      const afterSized = after.position === 'absolute' && parseFloat(after.width) > 0 && parseFloat(after.height) > 0;
      const r = host.getBoundingClientRect();
      return { el: `${host.tagName.toLowerCase()}.${[...host.classList].slice(0, 2).join('.')}`, visible, closedComponent, inViewport: r.bottom > 0 && r.top < innerHeight, size: (r.width > 0 && r.height > 0) || afterSized };
    });
    if (s) steps.push(s);
  }
  const closed = [...new Set(steps.filter((s) => s.closedComponent).map((s) => s.el))];
  const hidden = steps.filter((s) => !s.closedComponent && (!s.visible || !s.size));
  check(`${name}: foco visible en todo el recorrido con Tab (${steps.length} paradas)`, hidden.length === 0, hidden.map((h) => h.el).slice(0, 6).join(', ') + (closed.length ? ` · no inspeccionables (Shadow DOM cerrado de Shopify): ${closed.join(', ')}` : ''));
  check(`${name}: el elemento enfocado se desplaza a la vista`, steps.every((s) => s.inViewport), steps.filter((s) => !s.inViewport).map((s) => s.el).slice(0, 4).join(', '));
  await context.close();
}

// 4. Sin JavaScript
{
  const noJs = { viewport: { width: 390, height: 844 }, javaScriptEnabled: false };
  let { page, context } = await open(PAGES.portada, noJs);
  const home = await page.evaluate(() => ({ h1: document.querySelector('h1')?.innerText, cta: document.querySelector('.gz-hero__actions a')?.getAttribute('href'), menu: Boolean(document.querySelector('header-drawer summary, .header__inline-menu')) }));
  check('Sin JS · portada: contenido, CTA y menú presentes', Boolean(home.h1) && Boolean(home.cta) && home.menu, JSON.stringify(home));
  await context.close();
  ({ page, context } = await open(PAGES.catalogo, noJs));
  const cat = await page.$$eval('#product-grid .card__heading a', (a) => a.length);
  check('Sin JS · catálogo: productos y enlaces a las fichas', cat >= 2, `${cat} productos`);
  await context.close();
  ({ page, context } = await open(PAGES.producto, noJs));
  const pdp = await page.evaluate(() => ({ variants: document.querySelectorAll('.product-form__input input[type="radio"], select[name="id"], .product-form__input select').length, submit: Boolean(document.querySelector('form[action*="/cart/add"] [type="submit"]')) }));
  check('Sin JS · producto: selector de variantes y botón de añadir', pdp.variants > 0 && pdp.submit, JSON.stringify(pdp));
  await context.close();
}

await browser.close();
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(outDir, 'summary.txt'), results.map((r) => `${r.ok ? '✓' : '✗'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n') + `\n\n${results.length - failed.length}/${results.length} comprobaciones superadas\n`);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones superadas`);
process.exit(failed.length ? 1 : 0);
