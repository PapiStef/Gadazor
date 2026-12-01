// Servidor estático mínimo para el HTML renderizado + assets del tema + fuentes locales
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { ROOT, THEME } from './render.mjs';

const MIME = { '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };

export async function startServer(html) {
  const server = http.createServer((req, res) => {
    const url = decodeURIComponent(req.url.split('?')[0]);
    let file = null;
    if (url.startsWith('/assets/')) file = path.join(THEME, 'assets', path.basename(url));
    else if (url.startsWith('/__stubs/')) file = path.join(ROOT, 'tools/preview/stubs', path.basename(url));
    else if (url.startsWith('/fonts/')) file = path.join(ROOT, 'node_modules/@fontsource', url.slice('/fonts/'.length));
    else if (url.startsWith('/fixtures/')) file = path.join(ROOT, 'tools/preview/fixtures', path.basename(url));
    if (file && !path.resolve(file).startsWith(ROOT)) file = null;
    if (file && fs.existsSync(file)) {
      res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream' });
      return fs.createReadStream(file).pipe(res);
    }
    if (url === '/' || url.startsWith('/pages/') || url === '/index') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      return res.end(html);
    }
    // /search/suggest y cualquier otra ruta de Shopify: 404 (sirve para probar errores)
    res.writeHead(404).end();
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { server, base: `http://127.0.0.1:${server.address().port}` };
}
