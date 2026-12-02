// Pruebas de los snippets GADAZOR con el motor local (casos límite y accesibilidad)
// Uso: node tools/preview/test-snippets.mjs
import assert from 'node:assert/strict';
import { createEngine } from './render.mjs';

const engine = createEngine();
const globals = { settings: { gz_wordmark_accent: true }, shop: { name: 'Gadazor' } };
const r = (src, scope = {}, g = globals) => engine.parseAndRender(src, scope, { globals: g });
const tests = [];
const test = (name, fn) => tests.push([name, fn]);

test('tag: texto vacío no renderiza nada', async () => {
  assert.equal((await r("{% render 'gadazor-tag', text: '' %}")).trim(), '');
});
test('tag: escapa HTML y aplica variante', async () => {
  const out = await r("{% render 'gadazor-tag', text: '<b>Látex</b>', style: 'accent' %}");
  assert.match(out, /class="gz-tag gz-tag--accent"/);
  assert.match(out, /&lt;b&gt;Látex&lt;\/b&gt;/);
});
test('tag: estilo desconocido cae a outline; tag li', async () => {
  const out = await r("{% render 'gadazor-tag', text: 'X', style: 'urgente', tag: 'li' %}");
  assert.match(out, /^<li class="gz-tag">X<\/li>$/m);
});
test('message: vacío no renderiza nada', async () => {
  assert.equal((await r("{% render 'gadazor-message', type: 'error' %}")).trim(), '');
});
test('message: error usa role=alert e id', async () => {
  const out = await r("{% render 'gadazor-message', type: 'error', text: 'Fallo', id: 'E1' %}");
  assert.match(out, /role="alert"/);
  assert.match(out, /id="E1"/);
  assert.match(out, /gz-message--error/);
});
test('message: tipo inválido cae a info con role=status', async () => {
  const out = await r("{% render 'gadazor-message', type: 'oferta', text: 'Hola' %}");
  assert.match(out, /gz-message--info/);
  assert.match(out, /role="status"/);
});
test('message: live false omite el rol', async () => {
  const out = await r("{% render 'gadazor-message', text: 'Hola', live: false %}");
  assert.doesNotMatch(out, /role=/);
});
test('empty-state: sin URLs no muestra acciones', async () => {
  const out = await r("{% render 'gadazor-empty-state', title: 'Nada', primary_label: 'Ir' %}");
  assert.doesNotMatch(out, /gz-empty__actions/);
  assert.match(out, /<h2 class="gz-empty__title h2">Nada<\/h2>/);
});
test('empty-state: solo secundaria → un único botón secundario', async () => {
  const out = await r("{% render 'gadazor-empty-state', title: 'Nada', secondary_url: '/search', secondary_label: 'Buscar' %}");
  assert.match(out, /gz-empty__actions/);
  assert.equal((out.match(/class="button/g) || []).length, 1);
  assert.match(out, /button--secondary/);
});
test('empty-state: heading_tag inválido cae a h2', async () => {
  const out = await r("{% render 'gadazor-empty-state', title: 'T', heading_tag: 'script' %}");
  assert.match(out, /<h2 /);
  assert.doesNotMatch(out, /<script/);
});
test('wordmark: usa shop.name y acento según ajuste', async () => {
  const on = await r("{% render 'gadazor-wordmark' %}");
  assert.match(on, /gz-wordmark--accent/);
  assert.match(on, />Gadazor</);
  const off = await r("{% render 'gadazor-wordmark' %}", {}, { ...globals, settings: { gz_wordmark_accent: false } });
  assert.doesNotMatch(off, /gz-wordmark--accent/);
});
test('wordmark: marca decorativa oculta a lectores de pantalla', async () => {
  assert.match(await r("{% render 'gadazor-wordmark' %}"), /gz-wordmark__mark" aria-hidden="true"/);
});

// ---------- gadazor-product-info (fixtures locales [PRUEBA]) ----------
const mf = (value) => ({ value });
const shopWithPolicies = { name: 'Gadazor', shipping_policy: { url: '/policies/shipping-policy', title: 'Política de envío' }, refund_policy: { url: '/policies/refund-policy', title: 'Política de reembolso' } };
const pinfo = (gadazor, extra = {}) =>
  r("{% render 'gadazor-product-info', product: product, block: block %}",
    { product: { metafields: { gadazor } }, block: { settings: { show_policies: true, open_first: false, ...extra }, shopify_attributes: '' } },
    { ...globals, shop: shopWithPolicies, request: { design_mode: false } });

test('product-info: sin metafields solo muestra envíos y devoluciones (políticas reales)', async () => {
  const out = await pinfo({});
  assert.equal((out.match(/<details/g) || []).length, 1);
  assert.match(out, /gadazor.product.shipping_returns|Envíos y devoluciones/);
  assert.match(out, /href="\/policies\/shipping-policy"/);
  assert.doesNotMatch(out, /gz-message--warning/);
});
test('product-info: sin metafields ni políticas no renderiza acordeones', async () => {
  const out = await pinfo({}, { show_policies: false });
  assert.equal((out.match(/<details/g) || []).length, 0);
});
test('product-info: todos los metafields → 6 acordeones, beneficios y guía de tallas', async () => {
  const out = await pinfo({
    especificaciones: mf('[PRUEBA] Capacidad: 300 ml\n[PRUEBA] Tiempo: 10:30 h\nLínea sin clave'),
    material: mf('[PRUEBA] Nailon'), dimensiones: mf('[PRUEBA] 9 × 11 cm'),
    contenido_caja: mf(['[PRUEBA] 1 botella', '[PRUEBA] 1 correa']), cuidados: mf('[PRUEBA] Lavar a mano'),
    compatibilidad: mf('[PRUEBA] Bluetooth'), advertencias: mf('[PRUEBA] No apto para niños'),
    beneficios: mf(['[PRUEBA] Correa ajustable']), guia_tallas: mf({ url: '/pages/tallas', title: 'Tallas' }),
  });
  assert.equal((out.match(/<details/g) || []).length, 6);
  assert.match(out, /<dt>\[PRUEBA\] Tiempo<\/dt>\s*<dd>10:30 h<\/dd>/);
  assert.match(out, /gz-specs__row--full/);
  assert.match(out, /href="\/pages\/tallas"/);
  assert.match(out, /gz-pinfo__benefits/);
});
test('product-info: contiene_latex=true muestra aviso fuera del acordeón (sin role vivo)', async () => {
  const out = await pinfo({ contiene_latex: mf(true) });
  assert.match(out, /gz-message--warning/);
  assert.doesNotMatch(out.split('gz-message--warning')[1].split('</div>')[0], /role=/);
});
test('product-info: contiene_latex=false no muestra aviso', async () => {
  assert.doesNotMatch(await pinfo({ contiene_latex: mf(false) }), /gz-message--warning/);
});
test('product-info: escapa HTML de los metafields', async () => {
  const out = await pinfo({ cuidados: mf('<script>alert(1)</script>') });
  assert.doesNotMatch(out, /<script>alert/);
  assert.match(out, /&lt;script&gt;/);
});

// ---------- Aviso de látex por título o etiquetas ----------
const pinfoP = (product, extra = {}) =>
  r("{% render 'gadazor-product-info', product: product, block: block %}",
    { product: { metafields: { gadazor: product.mf || {} }, title: product.title || '', tags: product.tags || [] }, block: { settings: { show_policies: false, open_first: false, latex_from_title: true, ...extra }, shopify_attributes: '' } },
    { ...globals, shop: { name: 'Gadazor' }, request: { design_mode: false } });
test('látex: título con «látex» → aviso preventivo atribuido al proveedor', async () => {
  const out = await pinfoP({ title: '[PRUEBA] Plantillas deportivas de látex' });
  assert.match(out, /gz-message--warning/);
  assert.match(out, /proveedor|latex_title_supplier/);
});
test('látex: etiqueta «latex» → aviso preventivo', async () => {
  assert.match(await pinfoP({ title: '[PRUEBA] Plantillas', tags: ['Latex'] }), /gz-message--warning/);
});
test('látex: metafield en falso anula la detección por título', async () => {
  assert.doesNotMatch(await pinfoP({ title: '[PRUEBA] Plantillas de látex', mf: { contiene_latex: mf(false) } }), /gz-message--warning/);
});
test('látex: metafield verdadero → aviso definitivo (sin «proveedor»)', async () => {
  const out = await pinfoP({ title: '[PRUEBA] Plantillas', mf: { contiene_latex: mf(true) } });
  assert.match(out, /gz-message--warning/);
  assert.doesNotMatch(out, /proveedor|latex_title_supplier/);
});
test('látex: opción del bloque desactivada → sin aviso por título', async () => {
  assert.doesNotMatch(await pinfoP({ title: '[PRUEBA] Plantillas de látex' }, { latex_from_title: false }), /gz-message--warning/);
});
test('látex: título sin látex → sin aviso', async () => {
  assert.doesNotMatch(await pinfoP({ title: '[PRUEBA] Botella de agua' }), /gz-message--warning/);
});

test('látex: part=notice muestra solo el aviso (sin acordeones)', async () => {
  const out = await r("{% render 'gadazor-product-info', product: product, block: block, part: 'notice' %}",
    { product: { metafields: { gadazor: { cuidados: mf('[PRUEBA] Lavar') } }, title: '[PRUEBA] Plantillas de látex', tags: [] }, block: { settings: { latex_from_title: true }, shopify_attributes: '' } },
    { ...globals, shop: { name: 'Gadazor' }, request: { design_mode: false } });
  assert.match(out, /gz-message--warning/);
  assert.doesNotMatch(out, /<details/);
});
test('látex: part=details muestra acordeones pero no el aviso', async () => {
  const out = await r("{% render 'gadazor-product-info', product: product, block: block, part: 'details' %}",
    { product: { metafields: { gadazor: { cuidados: mf('[PRUEBA] Lavar') } }, title: '[PRUEBA] Plantillas de látex', tags: [] }, block: { settings: { latex_from_title: true, show_policies: false }, shopify_attributes: '' } },
    { ...globals, shop: { name: 'Gadazor' }, request: { design_mode: false } });
  assert.doesNotMatch(out, /gz-message--warning/);
  assert.match(out, /<details/);
});

let failed = 0;
for (const [name, fn] of tests) {
  try {
    await fn();
    console.log(`✓ ${name}`);
  } catch (e) {
    failed++;
    console.log(`✗ ${name}\n  ${e.message.split('\n').join('\n  ')}`);
  }
}
console.log(`\n${tests.length - failed}/${tests.length} pruebas superadas`);
process.exit(failed ? 1 : 0);
