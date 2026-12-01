// GADAZOR — comprobaciones en navegador sobre el renderizado local
// Uso: node tools/preview/check.mjs [plantilla] [carpeta-salida]
//   plantilla por defecto: page.gadazor-guia-estilos
//   salida por defecto:    reports/preview/<plantilla>
// Requiere Playwright (preinstalado en el entorno) y axe-core (devDependency).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { renderTemplate, ROOT, THEME } from './render.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const template = process.argv[2] || 'page.gadazor-guia-estilos';
const outDir = path.resolve(ROOT, process.argv[3] || `reports/preview/${template}`);
const WIDTHS = [360, 390, 768, 1024, 1440];
const SCREENSHOT_DPR = Number(process.env.GZ_DPR || 1);

fs.mkdirSync(outDir, { recursive: true });
const { html, missing } = await renderTemplate(template);

const MIME = { '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  let file = null;
  if (url.startsWith('/assets/')) file = path.join(THEME, 'assets', path.basename(url));
  else if (url.startsWith('/__stubs/')) file = path.join(ROOT, 'tools/preview/stubs', path.basename(url));
  else if (url.startsWith('/fonts/')) file = path.join(ROOT, 'node_modules/@fontsource', url.slice('/fonts/'.length));
  if (file && !path.resolve(file).startsWith(ROOT)) file = null;
  if (file && fs.existsSync(file)) {
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
    return fs.createReadStream(file).pipe(res);
  }
  if (url === '/' || url.startsWith('/pages/')) {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(html);
  }
  res.writeHead(404).end();
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;

const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const browser = await chromium.launch();
const report = { template, date: new Date().toISOString(), missingTranslations: missing, viewports: {}, consoleErrors: [] };

async function openPage(width, opts = {}) {
  const context = await browser.newContext({ viewport: { width, height: 900 }, deviceScaleFactor: SCREENSHOT_DPR, reducedMotion: opts.reducedMotion || 'no-preference' });
  const page = await context.newPage();
  // Entorno hermético: solo el servidor local
  await page.route('**/*', (route) => (route.request().url().startsWith(base) ? route.continue() : route.abort()));
  page.on('pageerror', (e) => report.consoleErrors.push(`[${width}] ${e.message}`));
  await page.goto(`${base}/pages/guia`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  return { context, page };
}

for (const width of WIDTHS) {
  const { context, page } = await openPage(width);
  const r = {};

  r.overflow = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const offenders = [];
    for (const el of document.querySelectorAll('body *')) {
      const rect = el.getBoundingClientRect();
      const st = getComputedStyle(el);
      if (rect.width && rect.right > vw + 1 && st.position !== 'fixed' && st.visibility !== 'hidden') {
        if (el.closest('.visually-hidden, [hidden], .skip-to-content-link')) continue;
        // Contenido de <details> cerrados (p. ej. modal de búsqueda de Dawn): no se pinta
        const closed = el.closest('details:not([open])');
        if (closed && !el.closest('summary')) continue;
        offenders.push(`${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join('.')} → ${Math.round(rect.right)}px`);
      }
    }
    return { scrollWidth: document.documentElement.scrollWidth, viewport: vw, hasHorizontalScroll: document.documentElement.scrollWidth > vw, offenders: offenders.slice(0, 8) };
  });

  r.typography = await page.evaluate(() => {
    const cs = (sel) => { const el = document.querySelector(sel); if (!el) return null; const s = getComputedStyle(el); return { font: s.fontFamily, weight: s.fontWeight, size: s.fontSize, transform: s.textTransform, lineHeight: s.lineHeight }; };
    return {
      barlowLoaded: document.fonts.check('800 16px "Barlow Condensed"'),
      interLoaded: document.fonts.check('400 16px "Inter"'),
      h1: cs('.gz-sg__intro h1'),
      body: cs('.gz-sg__type > p:not([class])'),
      button: cs('.gz-sg__scheme .button'),
      productTitle: cs('.product-card-wrapper .card__heading'),
    };
  });

  r.touchTargets = await page.evaluate(() => {
    const small = [];
    for (const el of document.querySelectorAll('main a.button, main button, main .gz-link-button')) {
      const rect = el.getBoundingClientRect();
      if (!rect.width) continue;
      if (rect.height < 44 || rect.width < 44) small.push(`${el.className || el.tagName} (${Math.round(rect.width)}×${Math.round(rect.height)})`);
    }
    return { checked: document.querySelectorAll('main a.button, main button, main .gz-link-button').length, belowMinimum: small };
  });

  if (width === 390 || width === 1440) {
    await page.addScriptTag({ content: axeSource });
    r.axe = await page.evaluate(async () => {
      const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } });
      return {
        passes: res.passes.length,
        violations: res.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, targets: v.nodes.slice(0, 4).map((n) => n.target.join(' ')) })),
        incomplete: res.incomplete.map((v) => ({ id: v.id, nodes: v.nodes.length })),
      };
    });
  }

  await page.screenshot({ path: path.join(outDir, `${width}.png`), fullPage: true });
  report.viewports[width] = r;
  await context.close();
}

// Foco por teclado en cada esquema de color (Tab real, :focus-visible)
async function focusAudit(control) {
  const { context, page } = await openPage(1440);
  if (control) {
    // Control: reproduce el comportamiento de Dawn (variable de foco solo en :root)
    await page.addStyleTag({ content: "[class*='color-scheme-']{--focused-base-outline:unset;--focused-base-box-shadow:unset}" });
  }
  await page.mouse.click(5, 5);
  const results = [];
  for (let i = 0; i < 160; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement;
      const panel = el?.closest('.gz-sg__scheme');
      if (!panel) return null;
      const s = getComputedStyle(el);
      const bg = getComputedStyle(panel).backgroundColor;
      return { scheme: [...panel.classList].find((c) => c.startsWith('color-scheme-')), el: el.className || el.tagName, outlineColor: s.outlineColor, outlineWidth: s.outlineWidth, outlineStyle: s.outlineStyle, panelBg: bg };
    });
    if (info) results.push(info);
  }
  await context.close();
  const parse = (c) => (c.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(parse(a)), lum(parse(b))].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
  return results.map((r) => ({ ...r, contrast: Number(ratio(r.outlineColor, r.panelBg).toFixed(2)), visible: r.outlineStyle !== 'none' && parseFloat(r.outlineWidth) >= 2 && ratio(r.outlineColor, r.panelBg) >= 3 }));
}
report.focus = await focusAudit(false);
report.focusControlDawn = await focusAudit(true);

// prefers-reduced-motion
{
  const { context, page } = await openPage(1024, { reducedMotion: 'reduce' });
  report.reducedMotion = await page.evaluate(() => ({
    buttonTransition: getComputedStyle(document.querySelector('.gz-sg__scheme .button')).transitionDuration,
    cardImageTransform: (() => { const img = document.querySelector('.card__media img, .card__media svg'); return img ? getComputedStyle(img).transitionDuration : 'sin imagen'; })(),
  }));
  await context.close();
}

await browser.close();
server.close();
fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));

// Resumen legible
const lines = [`Plantilla: ${template}`, `Traducciones faltantes: ${missing.length ? missing.join(', ') : 'ninguna'}`, `Errores JS de página: ${report.consoleErrors.length}`];
for (const [w, r] of Object.entries(report.viewports)) {
  lines.push(`\n[${w}px] scroll horizontal: ${r.overflow.hasHorizontalScroll ? 'SÍ ✗' : 'no ✓'} (scrollWidth ${r.overflow.scrollWidth})` + (r.overflow.offenders.length ? `\n   desbordan: ${r.overflow.offenders.join(' | ')}` : ''));
  lines.push(`   fuentes: Barlow ${r.typography.barlowLoaded ? '✓' : '✗'} Inter ${r.typography.interLoaded ? '✓' : '✗'} · h1 ${r.typography.h1?.size} ${r.typography.h1?.transform} · cuerpo ${r.typography.body?.size}`);
  lines.push(`   áreas táctiles < 44px: ${r.touchTargets.belowMinimum.length}/${r.touchTargets.checked}` + (r.touchTargets.belowMinimum.length ? ` → ${r.touchTargets.belowMinimum.join(', ')}` : ''));
  if (r.axe) lines.push(`   axe: ${r.axe.violations.length} violaciones, ${r.axe.passes} reglas superadas` + r.axe.violations.map((v) => `\n     - ${v.id} (${v.impact}, ${v.nodes} nodos): ${v.targets.join(' ; ')}`).join(''));
}
const summarize = (list) => {
  const by = {};
  for (const f of list) { by[f.scheme] ??= { total: 0, visibles: 0, minContrast: Infinity }; by[f.scheme].total++; if (f.visible) by[f.scheme].visibles++; by[f.scheme].minContrast = Math.min(by[f.scheme].minContrast, f.contrast); }
  return Object.entries(by).map(([k, v]) => `${k}: ${v.visibles}/${v.total} visibles, contraste mín. ${v.minContrast}`).join(' · ');
};
lines.push(`\nFoco (GADAZOR): ${summarize(report.focus)}`);
lines.push(`Foco (control Dawn): ${summarize(report.focusControlDawn)}`);
lines.push(`Reduced motion: botón ${report.reducedMotion.buttonTransition}, imagen card ${report.reducedMotion.cardImageTransform}`);
fs.writeFileSync(path.join(outDir, 'summary.txt'), lines.join('\n') + '\n');
console.log(lines.join('\n'));
