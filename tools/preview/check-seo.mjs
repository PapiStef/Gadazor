// GADAZOR — auditoría SEO y estructura contra la PREVIEW REAL de Shopify
// Uso: node tools/preview/check-seo.mjs [etiqueta]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const axeSource = fs.readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const STORE = process.env.GZ_STORE || 'https://gadazor.myshopify.com';
const THEME = process.env.GZ_THEME_ID || '190503485574';
const label = process.argv[2] || 'seo';
const outDir = path.join(ROOT, 'reports/seo');
fs.mkdirSync(outDir, { recursive: true });

const PAGES = {
  portada: '/',
  catalogo: '/collections/all',
  coleccion: '/collections/frontpage',
  producto: '/products/manga-de-compresion-para-rodilla-con-correas-ajustables',
  busqueda: '/search?q=botella',
  contacto: '/pages/contact',
  'acerca-de': '/pages/contact?view=about',
  faq: '/pages/contact?view=faq',
};
const url = (p) => `${STORE}${p}${p.includes('?') ? '&' : '?'}preview_theme_id=${THEME}`;
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const browser = await chromium.launch(proxy ? { proxy: { server: proxy } } : {});
const report = { label, date: new Date().toISOString(), pages: {} };
const issues = [];

for (const [name, p] of Object.entries(PAGES)) {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ignoreHTTPSErrors: true });
  const page = await context.newPage();
  await page.goto(url(p), { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const meta = (sel) => document.querySelector(sel)?.getAttribute('content') || null;
    const main = document.querySelector('main') || document.body;
    const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
      .filter((h) => h.getBoundingClientRect().width > 0 || h.closest('.visually-hidden'))
      .filter((h) => !h.closest('[id^="PBar"], cart-drawer:not(.active), .drawer:not(.active), details:not([open]) > :not(summary), [hidden]'))
      .map((h) => ({ level: Number(h.tagName[1]), text: h.innerText.trim().slice(0, 50) }));
    const skips = [];
    for (let i = 1; i < headings.length; i++) if (headings[i].level > headings[i - 1].level + 1) skips.push(`${headings[i - 1].level}→${headings[i].level} («${headings[i].text}»)`);
    const imgsNoAlt = [...main.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).map((i) => i.currentSrc?.split('/').pop()?.slice(0, 40));
    const imgsEmptyAlt = [...main.querySelectorAll('img')].filter((i) => i.getAttribute('alt') === '' && !i.closest('[aria-hidden="true"]')).length;
    const unnamedLinks = [...document.querySelectorAll('a[href]')].filter((a) => a.getBoundingClientRect().width > 0 && !(a.innerText.trim() || a.getAttribute('aria-label') || a.querySelector('img[alt]:not([alt=""])') || a.getAttribute('title') || a.querySelector('.visually-hidden')?.textContent.trim())).map((a) => a.getAttribute('href'));
    const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { return JSON.parse(s.textContent); } catch { return { error: 'JSON inválido' }; } });
    const flat = ld.flatMap((x) => (Array.isArray(x) ? x : x['@graph'] || [x]));
    const types = flat.map((x) => x['@type'] || x.error);
    const product = flat.find((x) => x['@type'] === 'Product' || x['@type'] === 'ProductGroup');
    return {
      title: document.title,
      description: meta('meta[name="description"]'),
      canonical: document.querySelector('link[rel="canonical"]')?.href || null,
      robots: meta('meta[name="robots"]'),
      lang: document.documentElement.lang,
      og: { title: meta('meta[property="og:title"]'), description: meta('meta[property="og:description"]'), image: meta('meta[property="og:image"]'), type: meta('meta[property="og:type"]') },
      h1: headings.filter((h) => h.level === 1).map((h) => h.text),
      skips,
      imgsNoAlt,
      imgsEmptyAlt,
      unnamedLinks,
      ldTypes: types,
      productLd: product ? { name: product.name, hasOffers: Boolean(product.offers || product.hasVariant), rating: Boolean(product.aggregateRating || product.review) } : null,
    };
  });
  // Nombre accesible de enlaces: se usa axe (link-name), que calcula el nombre como un lector de pantalla
  await page.addScriptTag({ content: axeSource });
  r.unnamedLinks = await page.evaluate(async () => {
    const res = await window.axe.run({ exclude: [['[id^="PBar"]'], ['#preview-bar-iframe']] }, { runOnly: { type: 'rule', values: ['link-name'] } });
    return res.violations.flatMap((v) => v.nodes.map((n) => n.target.join(' ')));
  });
  report.pages[name] = { url: url(p), ...r };
  const dupes = r.ldTypes.filter((t, i) => r.ldTypes.indexOf(t) !== i);
  const pageIssues = [];
  if (r.h1.length !== 1) pageIssues.push(`H1: ${r.h1.length} (${r.h1.join(' | ')})`);
  if (r.skips.length) pageIssues.push(`saltos de encabezado: ${r.skips.join(', ')}`);
  if (!r.description) pageIssues.push('sin meta description');
  if (!r.canonical) pageIssues.push('sin canonical');
  if (!r.og.title || !r.og.image) pageIssues.push(`OG incompleto (title ${Boolean(r.og.title)}, image ${Boolean(r.og.image)})`);
  if (r.imgsNoAlt.length) pageIssues.push(`imágenes sin atributo alt: ${r.imgsNoAlt.join(', ')}`);
  if (r.unnamedLinks.length) pageIssues.push(`enlaces sin nombre: ${r.unnamedLinks.join(', ')}`);
  if (dupes.length) pageIssues.push(`JSON-LD duplicado: ${dupes.join(', ')}`);
  if (r.productLd?.rating) pageIssues.push('JSON-LD con valoraciones');
  issues.push(...pageIssues.map((x) => `${name}: ${x}`));
  console.log(`${name.padEnd(10)} título «${r.title.slice(0, 60)}» · desc ${r.description ? 'sí' : 'NO'} · canonical ${r.canonical ? 'sí' : 'NO'} · robots ${r.robots || '-'} · H1 ${r.h1.length} · JSON-LD [${r.ldTypes.join(', ')}]`);
  pageIssues.forEach((x) => console.log(`           ⚠ ${x}`));
  await context.close();
}
await browser.close();
report.issues = issues;
fs.writeFileSync(path.join(outDir, `${label}.json`), JSON.stringify(report, null, 2));
console.log(`\n${issues.length} incidencias`);
