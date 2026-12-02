// GADAZOR — auditoría Lighthouse (laboratorio) contra la PREVIEW REAL de Shopify
// Uso: node tools/preview/lighthouse.mjs <etiqueta> [ejecuciones=1]
//   p. ej.: node tools/preview/lighthouse.mjs antes 2
// Notas:
// - Datos de LABORATORIO (Lighthouse 13, móvil, aceleración simulada por defecto). No son datos de campo:
//   INP solo existe con usuarios reales (CrUX / Shopify Web Performance), no se mide aquí.
// - La preview (?preview_theme_id) añade la barra de previsualización de Shopify, que no existe en la tienda publicada.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const STORE = process.env.GZ_STORE || 'https://gadazor.myshopify.com';
const THEME = process.env.GZ_THEME_ID || '190503485574';
const label = process.argv[2] || 'medicion';
const runs = Number(process.argv[3] || 1);
const outDir = path.join(ROOT, 'reports/lighthouse', label);
fs.mkdirSync(outDir, { recursive: true });

const PAGES = {
  portada: '/',
  catalogo: '/collections/all',
  producto: '/products/botella-de-agua-para-muneca-corre-e-hidratate-con-las-manos-libres',
  busqueda: '/search?q=botella',
  contacto: '/pages/contact',
};
const url = (p) => `${STORE}${p}${p.includes('?') ? '&' : '?'}preview_theme_id=${THEME}`;
const chromePath = fs.readdirSync('/opt/pw-browsers').filter((d) => /^chromium-\d+$/.test(d)).map((d) => `/opt/pw-browsers/${d}/chrome-linux64/chrome`).find((p) => fs.existsSync(p));
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
const flags = ['--headless=new', '--no-sandbox', '--ignore-certificate-errors', ...(proxy ? [`--proxy-server=${proxy}`] : [])];

const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const summary = { label, date: new Date().toISOString(), lighthouse: '13.6.0', device: 'móvil (Moto G Power emulado, red 4G lenta y CPU x4 simuladas)', chrome: chromePath, runs, pages: {} };

for (const [name, p] of Object.entries(PAGES)) {
  const all = [];
  for (let i = 0; i < runs; i++) {
    const chrome = await chromeLauncher.launch({ chromePath, chromeFlags: flags });
    try {
      const result = await lighthouse(url(p), { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'] });
      const lhr = result.lhr;
      const a = lhr.audits;
      const failed = (cat) => lhr.categories[cat].auditRefs.filter((r) => r.weight > 0 && a[r.id].score !== null && a[r.id].score < 1).map((r) => `${r.id} (${a[r.id].score})`);
      all.push({
        scores: Object.fromEntries(Object.entries(lhr.categories).map(([k, c]) => [k, Math.round(c.score * 100)])),
        lcp_s: +(a['largest-contentful-paint'].numericValue / 1000).toFixed(2),
        cls: +a['cumulative-layout-shift'].numericValue.toFixed(3),
        tbt_ms: Math.round(a['total-blocking-time'].numericValue),
        fcp_s: +(a['first-contentful-paint'].numericValue / 1000).toFixed(2),
        si_s: +(a['speed-index'].numericValue / 1000).toFixed(2),
        lcp_element: a['largest-contentful-paint-element']?.details?.items?.[0]?.items?.[0]?.node?.snippet?.slice(0, 160) || null,
        bytes_kb: Math.round(a['total-byte-weight'].numericValue / 1024),
        failed_a11y: failed('accessibility'),
        failed_seo: failed('seo'),
        failed_bp: failed('best-practices'),
        opportunities: lhr.categories.performance.auditRefs.filter((r) => a[r.id].details?.type === 'opportunity' && (a[r.id].numericValue || 0) > 50).map((r) => `${r.id}: ${Math.round(a[r.id].numericValue)} ms`),
      });
      if (i === 0) fs.writeFileSync(path.join(outDir, `${name}.lhr.json`), JSON.stringify(lhr));
    } finally {
      await chrome.kill();
    }
  }
  const pick = (k) => median(all.map((r) => r[k]));
  const s = {
    url: url(p),
    scores: Object.fromEntries(Object.keys(all[0].scores).map((k) => [k, median(all.map((r) => r.scores[k]))])),
    lcp_s: pick('lcp_s'), cls: pick('cls'), tbt_ms: pick('tbt_ms'), fcp_s: pick('fcp_s'), si_s: pick('si_s'), bytes_kb: pick('bytes_kb'),
    lcp_element: all[0].lcp_element, failed_a11y: all[0].failed_a11y, failed_seo: all[0].failed_seo, failed_bp: all[0].failed_bp, opportunities: all[0].opportunities,
    runs: all.map((r) => ({ perf: r.scores.performance, lcp: r.lcp_s, cls: r.cls, tbt: r.tbt_ms })),
  };
  summary.pages[name] = s;
  console.log(`${name.padEnd(9)} rend ${s.scores.performance} · acc ${s.scores.accessibility} · bp ${s.scores['best-practices']} · seo ${s.scores.seo} · LCP ${s.lcp_s}s · CLS ${s.cls} · TBT ${s.tbt_ms}ms · ${s.bytes_kb} KB`);
  if (s.failed_a11y.length) console.log(`          a11y: ${s.failed_a11y.join(', ')}`);
  if (s.failed_seo.length) console.log(`          seo: ${s.failed_seo.join(', ')}`);
  if (s.opportunities.length) console.log(`          oportunidades: ${s.opportunities.join(', ')}`);
  console.log(`          LCP: ${s.lcp_element}`);
}
fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2));
