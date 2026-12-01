// GADAZOR — pruebas de navegación (fase 03) sobre el renderizado local
// Header, menú de escritorio, menú móvil, búsqueda predictiva, carrito y footer,
// ejecutando el JavaScript real del tema (global.js, predictive-search.js…).
// Uso: node tools/preview/check-nav.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { renderTemplate, ROOT } from './render.mjs';
import { startServer } from './serve.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const outDir = path.join(ROOT, 'reports/preview/navegacion');
fs.mkdirSync(outDir, { recursive: true });

const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok: Boolean(ok), detail });
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`);
};

const SCENARIOS = {
  A: {},
  B: {
    cartCount: 3,
    shop: { privacy_policy: { url: '/policies/privacy-policy', title: 'Aviso de privacidad' } },
    linklists: { footer: { handle: 'footer', title: 'Footer', levels: 0, links: [] } },
  },
};

const browser = await chromium.launch();
const jsErrors = [];

async function open(scenario, width, height = 900) {
  const { html, missing } = await renderTemplate('page.gadazor-guia-estilos', SCENARIOS[scenario]);
  const { server, base } = await startServer(html);
  const context = await browser.newContext({ viewport: { width, height } });
  const page = await context.newPage();
  await page.route('**/*', (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
  page.on('pageerror', (e) => jsErrors.push(`[${scenario} ${width}] ${e.message}`));
  await page.goto(`${base}/pages/guia`, { waitUntil: 'load' });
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

const rgb = (page, sel, prop = 'backgroundColor') => page.evaluate(([s, p]) => { const el = document.querySelector(s); return el ? getComputedStyle(el)[p] : null; }, [sel, prop]);
const active = (page) => page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}#${a.id}.${[...a.classList].join('.')}` : null; });

// ---------------- Escenario A · escritorio ----------------
{
  const { page, missing, close } = await open('A', 1440);
  check('A: sin traducciones faltantes', missing.length === 0, missing.join(', '));
  check('A: barra de anuncios desactivada por defecto', (await page.$('.announcement-bar')) === null);
  check('A: header en Carbon (#101214)', (await rgb(page, '.header-wrapper')) === 'rgb(16, 18, 20)', await rgb(page, '.header-wrapper'));
  const nav = await page.$$eval('.header__inline-menu .list-menu--inline > li', (els) => els.map((e) => e.innerText.trim()));
  check('A: menú de escritorio con 5 elementos del menú asignado', nav.length === 5, nav.join(' | '));
  const navStyle = await page.$eval('.header__inline-menu .header__menu-item', (e) => { const s = getComputedStyle(e); return `${s.fontFamily.split(',')[0]} ${s.textTransform} ${Math.round(e.getBoundingClientRect().height)}px`; });
  check('A: enlaces de menú en Barlow Condensed, mayúsculas y ≥ 44 px de alto', /Barlow/.test(navStyle) && navStyle.includes('uppercase') && parseInt(navStyle.split(' ').pop()) >= 44, navStyle);
  check('A: wordmark visible al no haber logo', await page.$eval('.header__heading-link .gz-wordmark', (e) => e.getBoundingClientRect().width > 0));
  check('A: sin contador de carrito con 0 artículos', (await page.$('.header .cart-count-bubble')) === null);

  // Desplegable «Tienda» con teclado
  const summary = '.header__inline-menu details summary';
  await page.focus(summary);
  await page.keyboard.press('Enter');
  const openState = await page.$eval(summary, (s) => ({ open: s.parentElement.open, expanded: s.getAttribute('aria-expanded'), sub: s.parentElement.querySelectorAll('.header__submenu a').length }));
  check('A: «Tienda» se abre con Intro (aria-expanded=true, 6 subenlaces)', openState.open && openState.expanded === 'true' && openState.sub === 6, JSON.stringify(openState));
  await page.keyboard.press('Escape');
  const closed = await page.$eval(summary, (s) => ({ open: s.parentElement.open, expanded: s.getAttribute('aria-expanded') }));
  check('A: Escape cierra el desplegable y devuelve el foco', !closed.open && closed.expanded === 'false' && (await active(page))?.startsWith('summary'), `${JSON.stringify(closed)} foco=${await active(page)}`);

  // Header fijo «al subir»
  await page.mouse.wheel(0, 1600);
  await page.waitForTimeout(400);
  const hiddenOnDown = await page.$eval('.section-header', (e) => e.classList.contains('shopify-section-header-hidden') || e.getBoundingClientRect().bottom <= 0);
  await page.mouse.wheel(0, -400);
  await page.waitForTimeout(400);
  const visibleOnUp = await page.$eval('.section-header', (e) => { const r = e.getBoundingClientRect(); return r.top >= -1 && r.bottom > 0 && !e.classList.contains('shopify-section-header-hidden'); });
  check('A: header se oculta al bajar y reaparece al subir', hiddenOnDown && visibleOnUp, `oculto=${hiddenOnDown} visible=${visibleOnUp}`);
  const headerH = await page.$eval('.section-header', (e) => Math.round(e.getBoundingClientRect().height));
  check('A: altura del header ≤ 10 % del viewport', headerH <= 90, `${headerH}px de 900px`);

  // Footer
  check('A: footer en Grafito (#30343A)', (await rgb(page, '.footer')) === 'rgb(48, 52, 58)', await rgb(page, '.footer'));
  const cols = await page.$$eval('.footer-block--menu', (els) => els.map((e) => `${e.querySelector('.footer-block__heading')?.innerText} (${e.querySelectorAll('a').length})`));
  check('A: columnas del footer con menús asignados', cols.length === 2, cols.join(' | '));
  check('A: suscripción oculta sin aviso de privacidad', (await page.$('.footer-block__newsletter')) === null && (await page.$('form#ContactFooter')) === null);
  check('A: sin iconos de pago (ninguna pasarela habilitada en la simulación)', (await page.$$('.footer .list-payment li')).length === 0);
  check('A: sin redes sociales inventadas', (await page.$$('.footer .list-social__item')).length === 0);
  const smallFooter = await page.$$eval('.footer a, .footer button', (els) => els.filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 44; }).map((e) => `${e.innerText.trim() || e.className} ${Math.round(e.getBoundingClientRect().height)}px`));
  check('A: enlaces del footer con área táctil ≥ 44 px', smallFooter.length === 0, smallFooter.join(', '));
  const v = await axe(page);
  check('A 1440: axe sin violaciones', v.length === 0, v.join(' | '));
  await page.screenshot({ path: path.join(outDir, 'A-1440-header.png'), clip: { x: 0, y: 0, width: 1440, height: 400 } });
  await close();
}

// ---------------- Escenario A · móvil ----------------
{
  const { page, close } = await open('A', 390, 844);
  const burger = 'header-drawer summary';
  check('A 390: botón de menú con aria-expanded=false', (await page.getAttribute(burger, 'aria-expanded')) === 'false');
  const burgerBox = await page.$eval(burger, (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
  check('A 390: botón de menú ≥ 44×44', burgerBox[0] >= 44 && burgerBox[1] >= 44, burgerBox.join('×'));
  await page.focus(burger);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  const st = await page.evaluate(() => ({
    expanded: document.querySelector('header-drawer summary').getAttribute('aria-expanded'),
    bodyLocked: document.body.classList.contains('overflow-hidden-mobile') || document.body.classList.contains('overflow-hidden-tablet'),
    // Dawn deja el foco en el conmutador (dentro del contenedor del menú) y atrapa el Tab
    focusInDrawer: Boolean(document.activeElement?.closest('#Details-menu-drawer-container')),
    drawerBg: getComputedStyle(document.querySelector('#menu-drawer')).backgroundColor,
  }));
  check('A 390: menú abierto: aria-expanded=true, scroll bloqueado, foco dentro', st.expanded === 'true' && st.bodyLocked && st.focusInDrawer, JSON.stringify(st));
  check('A 390: menú móvil en Carbon', st.drawerBg === 'rgb(16, 18, 20)', st.drawerBg);
  await page.screenshot({ path: path.join(outDir, 'A-390-menu-abierto.png') });
  let escaped = 0;
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('#menu-drawer, header-drawer')));
    if (!inside) escaped++;
  }
  check('A 390: el foco queda atrapado en el menú (25 tabulaciones)', escaped === 0, `salidas=${escaped}`);
  const vOpen = await axe(page);
  check('A 390: axe sin violaciones con el menú abierto', vOpen.length === 0, vOpen.join(' | '));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => ({
    expanded: document.querySelector('header-drawer summary').getAttribute('aria-expanded'),
    bodyLocked: document.body.classList.contains('overflow-hidden-mobile'),
    focus: document.activeElement === document.querySelector('header-drawer summary'),
  }));
  check('A 390: Escape cierra, desbloquea el scroll y devuelve el foco al botón', after.expanded === 'false' && !after.bodyLocked && after.focus, JSON.stringify(after));

  // Búsqueda predictiva con error de red simulado (/search/suggest → 404)
  await page.click('.header__search summary');
  await page.waitForTimeout(300);
  const input = '.search-modal input[type="search"]';
  check('A 390: el formulario de búsqueda envía a routes.search_url', (await page.$eval('.search-modal form', (f) => f.getAttribute('action'))) === '/search');
  check('A 390: al abrir la búsqueda el foco va al campo', (await page.evaluate((s) => document.activeElement === document.querySelector(s), input)));
  await page.type(input, 'guantes', { delay: 30 });
  const err = await page.waitForSelector('.predictive-search__error', { timeout: 4000 }).then(() => page.$eval('.predictive-search__error', (e) => e.innerText)).catch(() => null);
  check('A 390: si fallan las sugerencias se muestra un aviso (no cierre silencioso)', Boolean(err), err || 'sin aviso');
  const live = await page.$eval('.search-modal .predictive-search-status', (e) => e.textContent);
  check('A 390: el aviso se anuncia en la región viva', live.includes('No pudimos'), live);
  await page.screenshot({ path: path.join(outDir, 'A-390-busqueda-error.png') });
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  check('A 390: Escape cierra la búsqueda', !(await page.$eval('.header__search details', (d) => d.open)));
  const vClosed = await axe(page);
  check('A 390: axe sin violaciones (menú cerrado)', vClosed.length === 0, vClosed.join(' | '));
  await close();
}

// ---------------- Escenario B ----------------
{
  const { page, close } = await open('B', 1440);
  const bubble = await page.$eval('.header .cart-count-bubble', (e) => ({ visible: e.querySelector('[aria-hidden]')?.innerText, sr: e.querySelector('.visually-hidden')?.innerText })).catch(() => null);
  check('B: contador del carrito con el número real (3) y texto para lectores', bubble?.visible === '3' && /3/.test(bubble?.sr || ''), JSON.stringify(bubble));
  const bubbleColors = await page.$eval('.header .cart-count-bubble', (e) => `${getComputedStyle(e).backgroundColor} / ${getComputedStyle(e).color}`);
  check('B: contador Volt con texto carbón', bubbleColors === 'rgb(200, 250, 50) / rgb(16, 18, 20)', bubbleColors);
  check('B: suscripción visible cuando existe aviso de privacidad', (await page.$('.footer-block__newsletter form#ContactFooter')) !== null);
  const consent = await page.$eval('#ContactFooter-consent', (e) => ({ text: e.innerText, href: e.querySelector('a')?.getAttribute('href') }));
  check('B: texto de consentimiento con enlace al aviso de privacidad', consent.href === '/policies/privacy-policy' && consent.text.includes('darte de baja'), JSON.stringify(consent));
  const described = await page.$eval('#ContactFooter input[type="email"]', (e) => e.getAttribute('aria-describedby'));
  check('B: el campo de correo referencia el consentimiento (aria-describedby)', described === 'ContactFooter-consent', described);
  const cols = await page.$$eval('.footer-block--menu .footer-block__heading', (els) => els.map((e) => e.innerText));
  check('B: la columna con menú vacío («Ayuda») no se muestra', cols.length === 1, cols.join(' | '));
  const v = await axe(page);
  check('B 1440: axe sin violaciones', v.length === 0, v.join(' | '));
  const footerBox = await page.$eval('.footer', (e) => { const r = e.getBoundingClientRect(); return { y: r.top + window.scrollY, h: r.height }; });
  await page.screenshot({ path: path.join(outDir, 'B-1440-footer.png'), fullPage: true, clip: { x: 0, y: footerBox.y, width: 1440, height: footerBox.h } });
  await close();
}

await browser.close();
check('Sin errores de JavaScript en ninguna página', jsErrors.filter((e) => !/404/.test(e)).length === 0, jsErrors.join(' | '));
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(outDir, 'summary.txt'), results.map((r) => `${r.ok ? '✓' : '✗'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n') + `\n\n${results.length - failed.length}/${results.length} comprobaciones superadas\n`);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones superadas`);
process.exit(failed.length ? 1 : 0);
