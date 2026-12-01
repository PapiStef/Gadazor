// GADAZOR — renderizador local de previsualización (solo desarrollo)
// ------------------------------------------------------------------
// Renderiza el código REAL del tema (layout/theme.liquid, grupos de secciones
// y plantillas JSON) con LiquidJS para poder probar CSS y marcado en un
// navegador sin conexión a Shopify.
//
// LIMITACIONES (no sustituye a `shopify theme dev`):
// - Los objetos de Shopify (shop, routes, cart, linklists…) son SIMULADOS y
//   mínimos; los datos de prueba están marcados como [DATOS DE PRUEBA].
// - Los filtros de Shopify están emulados (image_url, money, font_face…).
// - No hay JS de Shopify (content_for_header), apps ni checkout.
// Nada de este directorio se sube a Shopify (solo theme/ se sube).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Liquid, Drop } from 'liquidjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '../..');
export const THEME = path.join(ROOT, 'theme');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\s*\/\*[\s\S]*?\*\//, ''));

// ---------- Preprocesado: sintaxis de Shopify que LiquidJS no admite ----------
const preprocess = (src) => src.replace(/\.system\?/g, '.system_q');

const themeFs = {
  readFileSync: (f) => preprocess(fs.readFileSync(f, 'utf8')),
  readFile: async (f) => preprocess(fs.readFileSync(f, 'utf8')),
  existsSync: (f) => fs.existsSync(f),
  exists: async (f) => fs.existsSync(f),
  contains: () => true,
  resolve: (root, file, ext) => path.resolve(root, path.extname(file) ? file : file + ext),
  sep: path.sep,
  dirname: path.dirname,
};

// ---------- Datos simulados ----------
const color = (hex) => {
  const h = String(hex || '#000000').replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return { red: r, green: g, blue: b, rgb: `${r} ${g} ${b}`, alpha: 1, hex: `#${h}`, toString: () => `#${h}` };
};
const toHex = (c) => (typeof c === 'string' ? c : c?.hex || String(c));

const FONTS = {
  barlow_condensed: { family: 'Barlow Condensed', file: 'barlow-condensed/files/barlow-condensed-latin' },
  inter: { family: 'Inter', file: 'inter/files/inter-latin' },
  assistant: { family: 'Assistant', file: null },
};
const fontObj = (handle) => {
  const m = /^(.*)_([ni])(\d)$/.exec(handle || '');
  const key = m ? m[1] : 'sans_serif';
  const def = FONTS[key] || { family: 'sans-serif', file: null };
  const weight = m ? Number(m[3]) * 100 : 400;
  const style = m && m[2] === 'i' ? 'italic' : 'normal';
  return { handle, key, family: `"${def.family}"`, fallback_families: 'sans-serif', weight, style, system_q: false, toString: () => handle };
};

function buildSettings() {
  const schema = readJson(path.join(THEME, 'config/settings_schema.json'));
  const data = readJson(path.join(THEME, 'config/settings_data.json'));
  const preset = data.presets[data.current] || {};
  const s = {};
  for (const group of schema) for (const st of group.settings || []) if (st.id && 'default' in st) s[st.id] = st.default;
  Object.assign(s, preset);
  s.color_schemes = Object.entries(preset.color_schemes || {}).map(([id, v]) => {
    const settings = {};
    for (const [k, val] of Object.entries(v.settings)) settings[k] = k === 'background_gradient' ? val : color(val);
    return { id, settings, toString: () => id };
  });
  s.type_header_font = fontObj(s.type_header_font);
  s.type_body_font = fontObj(s.type_body_font);
  return s;
}

// En Shopify, `cart == empty` es verdadero cuando no hay artículos.
class CartDrop extends Drop {
  constructor(data) {
    super();
    Object.assign(this, data);
  }
  valueOf() {
    return this.item_count > 0 ? { item_count: this.item_count } : {};
  }
}
const makeCart = (count = 0) =>
  new CartDrop({ item_count: count, items: [], total_price: 0, original_total_price: 0, items_subtotal_price: 0, cart_level_discount_applications: [], note: '' });

const mockLink = (title, url = '#', links = []) => ({ title, url, links, active: false, current: false, child_active: false, child_current: false, levels: links.length ? 1 : 0, handle: title.toLowerCase(), type: 'http_link' });
const BASE_LINKLISTS = {
  'main-menu': {
    handle: 'main-menu',
    title: '[DATOS DE PRUEBA] Menú principal',
    levels: 0,
    links: [
      mockLink('Inicio', '/'),
      mockLink('Tienda', '/collections/all', [
        'Entrenamiento y fitness',
        'Soporte y confort',
        'Tecnología deportiva',
        'Hidratación',
        'Ciclismo y outdoor',
        'Deportes y recreación',
      ].map((t) => mockLink(t))),
      mockLink('Fitness'),
      mockLink('Tecnología'),
      mockLink('Outdoor'),
    ],
  },
  footer: { handle: 'footer', title: 'Footer', levels: 0, links: [mockLink('Buscar', '/search')] },
};

let LINKLISTS = BASE_LINKLISTS;

// ---------- Imágenes, productos y colecciones de PRUEBA (solo simulador) ----------
export const FIXTURES = path.join(here, 'fixtures');
function fixtureSvg(name, w, h, label) {
  fs.mkdirSync(FIXTURES, { recursive: true });
  const file = path.join(FIXTURES, `${name}.svg`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><pattern id="p" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M0 48 48 0" stroke="#4a4f57" stroke-width="2"/></pattern></defs><rect width="100%" height="100%" fill="#5b6068"/><rect width="100%" height="100%" fill="url(#p)"/><text x="50%" y="50%" text-anchor="middle" font-family="sans-serif" font-size="${Math.round(Math.min(w, h) / 14)}" fill="#e9ecef">[PRUEBA] ${label}</text></svg>`;
  fs.writeFileSync(file, svg);
  return { src: `/fixtures/${name}.svg`, width: w, height: h, aspect_ratio: w / h, alt: `[PRUEBA] ${label}`, presentation: { focal_point: '50% 40%' }, toString: () => `/fixtures/${name}.svg` };
}
export const TEST_IMAGES = {
  hero_desktop: () => fixtureSvg('hero-desktop', 2400, 1200, 'Foto hero escritorio'),
  hero_mobile: () => fixtureSvg('hero-mobile', 1100, 1400, 'Foto hero móvil'),
  editorial: () => fixtureSvg('editorial', 1600, 1200, 'Foto editorial'),
  collection: () => fixtureSvg('collection', 800, 800, 'Colección'),
  product: () => fixtureSvg('product', 800, 800, 'Producto'),
};
const mockProduct = (i, opts = {}) => {
  const img = opts.image ? TEST_IMAGES.product() : null;
  const price = 100000 + i * 100; // precios ficticios solo para el simulador
  const variant = { id: 9000 + i, price, compare_at_price: opts.compareAt || null, available: true, title: 'Default Title', unit_price_measurement: null };
  return {
    id: 8000 + i, title: `[PRUEBA] Producto ${i}`, handle: `prueba-${i}`, url: `/products/prueba-${i}`, available: true,
    price, price_min: price, price_max: price, price_varies: false, compare_at_price: opts.compareAt || null, compare_at_price_varies: false,
    featured_media: img ? { preview_image: img, alt: img.alt, media_type: 'image', aspect_ratio: 1, ...img } : null,
    media: img ? [{ preview_image: img, alt: img.alt, media_type: 'image', ...img }] : [],
    selected_or_first_available_variant: variant, variants: [variant], has_only_default_variant: true,
    metafields: {}, vendor: 'GADAZOR', options: [], quantity_price_breaks_configured: false,
  };
};
const mockCollection = (handle, title, { image = false, products = 0, firstImage = true } = {}) => {
  const list = Array.from({ length: products }, (_, i) => mockProduct(i + 1, { image: firstImage || i > 0, compareAt: i === 1 ? 150000 : null }));
  return { id: handle, handle, title: `[PRUEBA] ${title}`, url: `/collections/${handle}`, description: '', featured_image: image ? TEST_IMAGES.collection() : null,
    products: list, products_count: products, all_products_count: products, toString: () => handle };
};
export const TEST_COLLECTIONS = {
  'entrenamiento-fitness': () => mockCollection('entrenamiento-fitness', 'Entrenamiento y fitness', { image: true, products: 4 }),
  'soporte-confort': () => mockCollection('soporte-confort', 'Soporte y confort', { image: true, products: 2 }),
  'tecnologia-deportiva': () => mockCollection('tecnologia-deportiva', 'Tecnología deportiva', { image: false, products: 1 }),
};
let COLLECTIONS = {};
let IMAGES = {};

function globals(settings, extra = {}) {
  return {
    settings,
    shop: {
      name: 'Gadazor',
      url: 'http://localhost',
      customer_accounts_enabled: false,
      enabled_payment_types: [],
      policies: [],
      locale: 'es',
      currency: 'MXN',
      brand: {},
      ...(extra.shop || {}),
    },
    routes: {
      root_url: '/',
      account_url: '/account',
      account_login_url: '/account/login',
      cart_url: '/cart',
      cart_add_url: '/cart/add',
      cart_change_url: '/cart/change',
      cart_update_url: '/cart/update',
      search_url: '/search',
      predictive_search_url: '/search/suggest',
      all_products_collection_url: '/collections/all',
      collections_url: '/collections',
    },
    request: { locale: { iso_code: 'es', primary: true }, design_mode: false, visual_preview_mode: false, page_type: 'page', path: '/pages/guia', host: 'localhost' },
    localization: { available_countries: [], available_languages: [], country: { iso_code: 'MX' }, language: { iso_code: 'es' } },
    cart: makeCart(extra.cartCount || 0),
    linklists: LINKLISTS,
    page_title: 'Sistema de diseño',
    page_description: '',
    canonical_url: 'http://localhost/',
    template: { name: 'page', suffix: 'gadazor-guia-estilos', directory: null, toString: () => 'page.gadazor-guia-estilos' },
    content_for_header:
      '<script>window.Shopify={designMode:false,routes:{root:"/"},locale:"es",currency:{active:"MXN",rate:"1.0"},country:"MX"};</script>',
    powered_by_link: '',
    current_page: 1,
    ...(extra.globals || {}),
  };
}

// ---------- Traducciones ----------
const missingTranslations = new Set();
const locale = readJson(path.join(THEME, 'locales/es.json'));
function translate(key, args) {
  let v = key.split('.').reduce((o, k) => (o && typeof o === 'object' ? o[k] : undefined), locale);
  const params = Object.fromEntries(args);
  if (v && typeof v === 'object' && 'count' in params) v = params.count === 1 ? v.one : v.other;
  if (typeof v !== 'string') {
    missingTranslations.add(key);
    return `translation missing: es.${key}`;
  }
  return v.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => (k in params ? params[k] : ''));
}

// ---------- Motor ----------
export function createEngine() {
  const engine = new Liquid({
    root: [path.join(THEME, 'sections'), path.join(THEME, 'layout')],
    partials: [path.join(THEME, 'snippets')],
    extname: '.liquid',
    fs: themeFs,
    strictFilters: false,
    strictVariables: false,
    lenientIf: true,
    ownPropertyOnly: false,
    cache: false,
  });

  const hash = (args) => Object.fromEntries(args.filter(Array.isArray));
  const plain = (args) => args.filter((a) => !Array.isArray(a));

  // Filtros de Shopify emulados
  engine.registerFilter('t', (key, ...args) => translate(String(key), args.filter(Array.isArray)));
  engine.registerFilter('asset_url', (f) => `/assets/${f}`);
  engine.registerFilter('stylesheet_tag', (url) => `<link href="${url}" rel="stylesheet" type="text/css" media="all" />`);
  engine.registerFilter('script_tag', (url) => `<script src="${url}" type="text/javascript"></script>`);
  engine.registerFilter('inline_asset_content', (f) => {
    const p = path.join(THEME, 'assets', String(f));
    return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : '';
  });
  engine.registerFilter('placeholder_svg_tag', (name, ...args) => {
    const cls = plain(args)[0] || '';
    return `<svg class="${cls}" viewBox="0 0 525 525" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Placeholder ${name}"><rect width="525" height="525" fill="#E9ECEF"/><path d="M0 525 525 0" stroke="#C9CDD2" stroke-width="2"/><text x="50%" y="52%" text-anchor="middle" font-family="sans-serif" font-size="28" fill="#30343A">PLACEHOLDER</text></svg>`;
  });
  engine.registerFilter('image_url', (img) => {
    const src = img?.src || (typeof img === 'string' && img.startsWith('/') ? img : '/assets/square.svg');
    return { src, img: typeof img === 'object' ? img : null, toString: () => src };
  });
  // Emula image_tag: width/height de la imagen original, srcset desde `widths`, atributos extra
  engine.registerFilter('image_tag', (url, ...args) => {
    const h = hash(args);
    const img = url?.img;
    const src = String(url);
    const attrs = { src, alt: h.alt ?? img?.alt ?? '', width: h.width ?? img?.width ?? '', height: h.height ?? img?.height ?? '' };
    if (h.widths) attrs.srcset = String(h.widths).split(',').map((w) => `${src}?width=${w.trim()} ${w.trim()}w`).join(', ');
    for (const k of ['sizes', 'class', 'loading', 'fetchpriority', 'style', 'id']) if (h[k] != null) attrs[k] = h[k];
    const esc = (v) => String(v).replace(/"/g, '&quot;');
    return `<img ${Object.entries(attrs).map(([k, v]) => `${k}="${esc(v)}"`).join(' ')}>`;
  });
  const money = (cents) => {
    const n = Number(cents || 0) / 100;
    return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };
  engine.registerFilter('money', money);
  engine.registerFilter('money_with_currency', (c) => `${money(c)} MXN`);
  engine.registerFilter('money_without_trailing_zeros', money);
  engine.registerFilter('font_modify', (font, prop, val) => {
    const f = { ...font };
    if (prop === 'weight') f.weight = val === 'bold' ? 700 : Number(val) || f.weight;
    if (prop === 'style') f.style = val;
    f.toString = () => `${f.handle}-${f.weight}-${f.style}`;
    return f;
  });
  engine.registerFilter('font_url', (font) => {
    const def = FONTS[font?.key];
    return def?.file ? `/fonts/${def.file}-${font.weight}-${font.style}.woff2` : '';
  });
  engine.registerFilter('font_face', (font) => {
    const def = FONTS[font?.key];
    if (!def?.file) return '';
    const file = path.join(ROOT, 'node_modules/@fontsource', `${def.file}-${font.weight}-${font.style}.woff2`);
    if (!fs.existsSync(file)) return '';
    return `@font-face{font-family:"${def.family}";font-weight:${font.weight};font-style:${font.style};font-display:swap;src:url("/fonts/${def.file}-${font.weight}-${font.style}.woff2") format("woff2");}`;
  });
  const rgbOf = (c) => {
    const h = toHex(c).replace('#', '');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  };
  const hsl = ([r, g, b]) => {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0; const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  };
  const fromHsl = ([h, s, l]) => {
    const f = (n) => {
      const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l);
      return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
    return color('#' + [f(0), f(8), f(4)].map((x) => x.toString(16).padStart(2, '0')).join(''));
  };
  engine.registerFilter('color_brightness', (c) => { const [r, g, b] = rgbOf(c); return (r * 299 + g * 587 + b * 114) / 1000; });
  engine.registerFilter('color_lighten', (c, p) => { const x = hsl(rgbOf(c)); x[2] = Math.min(1, x[2] + p / 100); return fromHsl(x); });
  engine.registerFilter('color_darken', (c, p) => { const x = hsl(rgbOf(c)); x[2] = Math.max(0, x[2] - p / 100); return fromHsl(x); });
  engine.registerFilter('color_to_rgb', (c) => { const [r, g, b] = rgbOf(c); return `rgb(${r}, ${g}, ${b})`; });
  engine.registerFilter('link_to', (text, url) => `<a href="${url}">${text}</a>`);
  engine.registerFilter('handleize', (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
  engine.registerFilter('within', (url) => url);
  engine.registerFilter('json', (v) => JSON.stringify(v ?? null));

  // Etiquetas de Shopify
  const silentBlock = (name) => ({
    parse(token, remain) {
      let t;
      while ((t = remain.shift())) if (t.name === `end${name}`) return;
      throw new Error(`{% ${name} %} sin cerrar`);
    },
    render: () => '',
  });
  engine.registerTag('schema', silentBlock('schema'));
  // Shopify sirve el contenido de {% javascript %} empaquetado con la sección; aquí, en línea
  engine.registerTag('javascript', {
    parse(token, remain) {
      this.raw = '';
      let t;
      while ((t = remain.shift())) {
        if (t.name === 'endjavascript') return;
        this.raw += t.getText();
      }
    },
    render() { return `<script data-javascript-tag>${this.raw}</script>`; },
  });
  engine.registerTag('doc', silentBlock('doc'));
  engine.registerTag('stylesheet', {
    parse(token, remain) {
      this.raw = '';
      let t;
      while ((t = remain.shift())) {
        if (t.name === 'endstylesheet') return;
        this.raw += t.getText();
      }
    },
    render() { return `<style data-stylesheet-tag>${this.raw}</style>`; },
  });
  const wrapBlock = (name, open, close) => ({
    parse(token, remain) {
      this.tpls = [];
      this.args = token.args;
      const stream = this.liquid.parser
        .parseStream(remain)
        .on(`tag:end${name}`, () => stream.stop())
        .on('template', (tpl) => this.tpls.push(tpl))
        .on('end', () => { throw new Error(`{% ${name} %} sin cerrar`); });
      stream.start();
    },
    *render(ctx, emitter) {
      emitter.write(typeof open === 'function' ? open(this.args) : open);
      yield this.liquid.renderer.renderTemplates(this.tpls, ctx, emitter);
      emitter.write(close);
    },
  });
  engine.registerTag('style', wrapBlock('style', '<style data-shopify>', '</style>'));
  // {% form 'tipo', id: '…', class: '…' %} → <form id class> (como hace Shopify)
  const formOpen = (args) => {
    const a = String(args);
    const id = /id:\s*'([^']*)'/.exec(a)?.[1];
    const cls = /class:\s*'([^']*)'/.exec(a)?.[1];
    const type = /^\s*'([^']*)'/.exec(a)?.[1] || '';
    const action = { customer: '/contact#ContactFooter', contact: '/contact', product: '/cart/add' }[type] || '#';
    return `<form method="post" action="${action}"${id ? ` id="${id}"` : ''}${cls ? ` class="${cls}"` : ''} accept-charset="UTF-8">`;
  };
  engine.registerTag('form', wrapBlock('form', formOpen, '</form>'));
  engine.registerTag('paginate', wrapBlock('paginate', '', ''));
  engine.registerTag('section', { parse() {}, render: () => '' });
  engine.registerTag('sections', {
    parse(token) { this.group = token.args.replace(/['"]/g, '').trim(); },
    *render(ctx, emitter) {
      const html = yield renderGroup(this.liquid, ctx, this.group);
      emitter.write(html);
    },
  });
  return engine;
}

// ---------- Secciones ----------
function sectionSchema(type) {
  const src = fs.readFileSync(path.join(THEME, 'sections', `${type}.liquid`), 'utf8');
  const m = /\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/.exec(src);
  return m ? JSON.parse(m[1]) : {};
}

function resolveSetting(def, value, ctxSettings) {
  if (def?.type === 'link_list') return value ? LINKLISTS[value] || null : null;
  if (def?.type === 'collection') return (value && COLLECTIONS[value]) || null;
  if (def?.type === 'image_picker') return (value && IMAGES[value]) || null;
  if (['product', 'video'].includes(def?.type)) return null; // sin catálogo local
  return value;
}

function buildSection(id, conf) {
  const schema = sectionSchema(conf.type);
  const settings = {};
  const defs = Object.fromEntries((schema.settings || []).filter((s) => s.id).map((s) => [s.id, s]));
  for (const [k, d] of Object.entries(defs)) settings[k] = resolveSetting(d, 'default' in d ? d.default : null);
  for (const [k, v] of Object.entries(conf.settings || {})) settings[k] = resolveSetting(defs[k], v);
  const blockDefs = Object.fromEntries((schema.blocks || []).map((b) => [b.type, b]));
  const blocks = (conf.block_order || Object.keys(conf.blocks || {})).map((bid) => {
    const b = conf.blocks[bid];
    const bdefs = Object.fromEntries((blockDefs[b.type]?.settings || []).filter((s) => s.id).map((s) => [s.id, s]));
    const bs = {};
    for (const [k, d] of Object.entries(bdefs)) bs[k] = resolveSetting(d, 'default' in d ? d.default : null);
    for (const [k, v] of Object.entries(b.settings || {})) bs[k] = resolveSetting(bdefs[k], v);
    return { id: bid, type: b.type, settings: bs, shopify_attributes: '' };
  });
  return { section: { id, settings, blocks, index: 1, location: 'template' }, className: schema.class || '' };
}

async function renderSection(engine, ctxScope, id, conf, groupName) {
  if (conf.disabled) return '';
  const { section, className } = buildSection(id, conf);
  const tpl = engine.parse(fs.readFileSync(path.join(THEME, 'sections', `${conf.type}.liquid`), 'utf8').replace(/\.system\?/g, '.system_q'));
  // Los objetos de Shopify son globales (visibles dentro de {% render %}), como en Shopify
  // `section` también es implícito dentro de {% render %} cuando se llama desde una sección
  const inner = await engine.render(tpl, { section }, { globals: { ...ctxScope, section } });
  const groupClass = groupName ? ` shopify-section-group-${groupName}` : '';
  return `<div id="shopify-section-${id}" class="shopify-section${groupClass}${className ? ' ' + className : ''}">${inner}</div>`;
}

async function renderGroup(engine, ctx, group) {
  const file = path.join(THEME, 'sections', `${group}.json`);
  if (!fs.existsSync(file)) return '';
  const data = readJson(file);
  const scope = ctx.globals;
  let html = '';
  for (const id of data.order) html += await renderSection(engine, scope, id, data.sections[id], group);
  return html;
}

export async function renderTemplate(templateName, overrides = {}) {
  missingTranslations.clear();
  const engine = createEngine();
  const settings = buildSettings();
  Object.assign(settings, overrides.settings || {});
  LINKLISTS = { ...BASE_LINKLISTS, ...(overrides.linklists || {}) };
  COLLECTIONS = Object.fromEntries(Object.entries(overrides.collections || {}).map(([k, f]) => [k, typeof f === 'function' ? f() : f]));
  IMAGES = Object.fromEntries(Object.entries(overrides.images || {}).map(([k, f]) => [k, typeof f === 'function' ? f() : f]));
  const scope = globals(settings, overrides);
  scope.request = { ...scope.request, page_type: templateName.split('.')[0], design_mode: Boolean(overrides.designMode) };
  const tpl = readJson(path.join(THEME, 'templates', `${templateName}.json`));
  let content = '';
  for (const id of tpl.order) {
    const conf = structuredClone(tpl.sections[id]);
    const ov = overrides.sectionSettings?.[id];
    if (ov) {
      Object.assign(conf.settings ||= {}, ov.settings || {});
      for (const [bid, bs] of Object.entries(ov.blocks || {})) Object.assign(conf.blocks[bid].settings ||= {}, bs);
      if ('disabled' in ov) conf.disabled = ov.disabled;
    }
    content += await renderSection(engine, scope, id, conf);
  }
  const layout = engine.parse(themeFs.readFileSync(path.join(THEME, 'layout/theme.liquid')));
  const html = await engine.render(layout, { content_for_layout: content }, { globals: scope });
  // El módulo de eventos estándar de Shopify vive en su CDN (bloqueado en el simulador): se usa un sustituto local
  const htmlLocal = html.replaceAll('https://cdn.shopify.com/storefront/standard-events.js', '/__stubs/standard-events.js');
  return { html: htmlLocal, missing: [...missingTranslations] };
}
