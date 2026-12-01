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
