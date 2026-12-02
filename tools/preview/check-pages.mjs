// GADAZOR — páginas de confianza (fase 08) contra la PREVIEW REAL de Shopify
// - Plantillas nuevas vistas con ?view= sobre la página de contacto existente (no se asigna nada en el Admin).
// - El formulario de contacto NO se envía: se comprueba la validación y que no salga ninguna petición.
// - Comprobador de enlaces internos de cabecera, pie y páginas.
// Uso: node tools/preview/check-pages.mjs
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
const outDir = path.join(ROOT, 'reports/preview/shopify-real/paginas');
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
const links = new Set();

async function open(p, width, height = 900) {
  const context = await browser.newContext({ viewport: { width, height }, ignoreHTTPSErrors: true });
  const page = await context.newPage();
  page.on('pageerror', (e) => jsErrors.push(`[${p} ${width}] ${e.message}`));
  await page.goto(url(p), { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1500);
  await page.addStyleTag({ content: '[id^="PBar"], #preview-bar-iframe { display: none !important; }' });
  const hrefs = await page.$$eval('a[href]', (as) => as.map((a) => a.getAttribute('href')));
  hrefs.filter((h) => h.startsWith('/') && !h.startsWith('//')).forEach((h) => links.add(h.split('#')[0]));
  return { page, context };
}
async function axe(page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    const r = await window.axe.run({ exclude: [['[id^="PBar"]'], ['#preview-bar-iframe']] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
    return r.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' ; ')}`);
  });
}
const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const policiesCount = async (page) => page.evaluate(async () => {
  const r = await fetch('/policies/privacy-policy', { method: 'HEAD' }).catch(() => null);
  return r ? r.status : 0;
});

// ---------- Contacto ----------
for (const width of [390, 1440]) {
  const { page, context } = await open('/pages/contact', width);
  const h1 = await page.$$eval('h1', (e) => e.map((x) => x.innerText.trim()));
  check(`Contacto ${width}: un único H1 (título de la página)`, h1.length === 1, h1.join(' | '));
  if (width === 1440) {
    const info = await page.evaluate(() => ({
      email: document.querySelector('.gz-contact__list a[href^="mailto:"]')?.getAttribute('href') || null,
      phone: Boolean(document.querySelector('.gz-contact__list a[href^="tel:"]')),
      wa: Boolean(document.querySelector('.gz-contact__list a[href*="wa.me"]')),
      policies: [...document.querySelectorAll('.gz-contact__policies a')].map((a) => a.textContent.trim()),
    }));
    check('Contacto: teléfono y WhatsApp ocultos (no configurados; no se inventan)', !info.phone && !info.wa);
    check('Contacto: el correo de la tienda no se publica por defecto (opción desactivada)', !info.email, info.email ? 'correo visible' : 'oculto');
    check('Contacto: enlaces a las políticas reales de la tienda', info.policies.length >= 1, info.policies.join(' · '));
    const consent = await page.$eval('#ContactForm-consent', (p) => ({ text: p.innerText.trim(), href: p.querySelector('a')?.getAttribute('href') })).catch(() => null);
    check('Formulario: consentimiento con enlace al aviso de privacidad', consent && /privacidad/i.test(consent.text) && /policies\/privacy/.test(consent.href || ''), JSON.stringify(consent));

    // Validación sin enviar nada
    const posts = [];
    page.on('request', (r) => { if (r.method() === 'POST' && /\/contact/.test(r.url())) posts.push(r.url()); });
    await page.click('#ContactForm button[type="submit"]');
    await page.waitForTimeout(800);
    const emptyInvalid = await page.$eval('#ContactForm-email', (i) => !i.checkValidity());
    await page.fill('#ContactForm-name', '[PRUEBA] Nombre ficticio');
    await page.fill('#ContactForm-email', 'prueba@');
    await page.click('#ContactForm button[type="submit"]');
    await page.waitForTimeout(800);
    const badInvalid = await page.$eval('#ContactForm-email', (i) => !i.checkValidity());
    check('Formulario: correo vacío o inválido bloqueado antes de enviar (sin peticiones)', emptyInvalid && badInvalid && posts.length === 0, `peticiones POST: ${posts.length}`);
    // Se ignoran campos no visibles y los que inyecta la protección anti-spam de Shopify (hCaptcha) al intentar enviar
    const labels = await page.$$eval('#ContactForm input:not([type="hidden"]), #ContactForm textarea', (els) => els
      .filter((e) => e.getBoundingClientRect().width > 0 && getComputedStyle(e).display !== 'none' && !/captcha/i.test(e.name || ''))
      .map((e) => Boolean(e.labels?.length || e.getAttribute('aria-label') || e.getAttribute('aria-labelledby'))));
    check('Formulario: todos los campos tienen etiqueta', labels.every(Boolean), `${labels.length} campos`);
  }
  const v = await axe(page);
  check(`Contacto ${width}: axe sin violaciones`, v.length === 0, v.join(' | '));
  check(`Contacto ${width}: sin scroll horizontal`, (await overflow(page)) <= 0);
  await page.screenshot({ path: path.join(outDir, `contacto-${width}.png`), fullPage: true });
  await context.close();
}

// ---------- Acerca de (?view=about) ----------
for (const width of [390, 1440]) {
  const { page, context } = await open('/pages/contact?view=about', width);
  const d = await page.evaluate(() => ({
    h1: [...document.querySelectorAll('h1')].length,
    intro: document.querySelector('.gz-page-head__intro')?.innerText,
    benefits: [...document.querySelectorAll('.gz-benefit__title')].map((e) => e.innerText),
    cta: document.querySelector('.gz-editorial a.button')?.getAttribute('href'),
    text: document.querySelector('main').innerText,
  }));
  if (width === 1440) {
    check('Acerca de: un H1, introducción y 3 bloques «Cómo trabajamos»', d.h1 === 1 && Boolean(d.intro) && d.benefits.length === 3, d.benefits.join(' | '));
    check('Acerca de: CTA al catálogo real', d.cta === '/collections/all', d.cta);
    check('Acerca de: sin fabricación propia, garantías de resultados ni sellos', !/fabricamos|fabricaci[oó]n propia|garantizad|certificad|distintivo|sello profeco|n[uú]mero 1|los mejores/i.test(d.text));
  }
  const v = await axe(page);
  check(`Acerca de ${width}: axe sin violaciones`, v.length === 0, v.join(' | '));
  check(`Acerca de ${width}: sin scroll horizontal`, (await overflow(page)) <= 0);
  await page.screenshot({ path: path.join(outDir, `acerca-de-${width}.png`), fullPage: true });
  await context.close();
}

// ---------- Preguntas frecuentes (?view=faq) ----------
for (const width of [390, 1440]) {
  const { page, context } = await open('/pages/contact?view=faq', width);
  if (width === 1440) {
    const qs = await page.$$eval('.gz-faq details summary', (e) => e.map((x) => x.innerText.trim()));
    check('FAQ: 7 preguntas con respuesta', qs.length === 7, qs.length + ' preguntas');
    await page.focus('.gz-faq details summary');
    await page.keyboard.press('Enter');
    check('FAQ: se abre con teclado (Intro)', await page.$eval('.gz-faq details', (d) => d.open));
    const faqLinks = await page.$$eval('.gz-faq .gz-acc__content a', (as) => as.map((a) => a.getAttribute('href')));
    check('FAQ: las respuestas enlazan a políticas reales y a contacto', faqLinks.some((h) => /policies\/shipping/.test(h)) && faqLinks.some((h) => /policies\/refund/.test(h)) && faqLinks.some((h) => /policies\/privacy/.test(h)) && faqLinks.includes('/pages/contact'), faqLinks.join(' '));
    const t = await page.$eval('main', (m) => m.innerText);
    check('FAQ: sin plazos, costos ni promesas escritos a mano', !/\d+\s*(d[ií]as|horas)|env[ií]o gratis|garant[ií]a de \d+/i.test(t));
  }
  const v = await axe(page);
  check(`FAQ ${width}: axe sin violaciones`, v.length === 0, v.join(' | '));
  check(`FAQ ${width}: sin scroll horizontal`, (await overflow(page)) <= 0);
  await page.screenshot({ path: path.join(outDir, `faq-${width}.png`), fullPage: true });
  await context.close();
}

// ---------- Portada (para recoger enlaces de cabecera y pie) ----------
{
  const { context } = await open('/', 1440);
  await context.close();
}

// ---------- Comprobador de enlaces internos ----------
{
  const { page, context } = await open('/', 1440);
  const list = [...links].filter((h) => !/^\/(cart|account|checkout)/.test(h) || h === '/cart');
  const statuses = await page.evaluate(async (hrefs) => {
    const out = [];
    for (const h of hrefs) {
      const r = await fetch(h, { method: 'GET', redirect: 'follow' }).catch(() => null);
      out.push([h, r ? r.status : 0]);
    }
    return out;
  }, list);
  const bad = statuses.filter(([, s]) => s >= 400 || s === 0);
  check(`Enlaces internos (${statuses.length}) responden sin error`, bad.length === 0, bad.map(([h, s]) => `${h} → ${s}`).join(' | ') || statuses.map(([h]) => h).slice(0, 12).join(' '));
  await context.close();
}

await browser.close();
const themeErrors = jsErrors.filter((e) => !/PBar|preview/i.test(e));
check('Sin errores de JavaScript del tema', themeErrors.length === 0, themeErrors.join(' | '));
const failed = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(outDir, 'summary.txt'), results.map((r) => `${r.ok ? '✓' : '✗'} ${r.name}${r.detail ? ` — ${r.detail}` : ''}`).join('\n') + `\n\n${results.length - failed.length}/${results.length} comprobaciones superadas\n`);
console.log(`\n${results.length - failed.length}/${results.length} comprobaciones superadas`);
process.exit(failed.length ? 1 : 0);
