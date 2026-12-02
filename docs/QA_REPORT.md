# GADAZOR — Informe de QA (prepublicación)

> Fase 10 · 2026-12-02 · Tema **GADAZOR 0.1.0** en «GADAZOR dev» (#190503485574, **no publicado**) · tienda `h7d6-r18mgk-nt.myshopify.com` (dominio `gadazor.myshopify.com`)
> Catálogo real en el momento de la prueba: **4 productos** (botella: 3 variantes; manga: 9 variantes; plantillas de látex: 1 variante; sensor de frecuencia cardiaca: 1 variante, **agotado**) y 1 colección (`frontpage`). Re-ejecución de `preview:pdp` tras la mejora del aviso de látex: **80/80**. Tras la reimportación de las plantillas y el sensor desde AutoDS: **83/85**. Las 2 fallas son de axe (`image-alt`) en el sensor, por 12 imágenes externas sin texto alternativo **dentro de la descripción importada**; es contenido, no tema (B-17). Tercera revisión (vista previa + axe): plantillas axe 0 con aviso de látex; sensor `image-alt (9)`, mismas causas.

## Veredicto

| Ámbito | Resultado |
|---|---|
| **Tema** (código, plantillas, accesibilidad, rendimiento) | ✅ **Listo para revisión del propietario**: sin defectos críticos abiertos dentro del alcance |
| **Publicación en producción** | ⛔ **Bloqueada** por datos comerciales y legales sin confirmar (`docs/LAUNCH_BLOCKERS.md`): proveedor, costos, envíos y plazos a México, políticas, datos del vendedor, fotos con licencia, textos de producto y pedido de prueba |

Leyenda: **PASS** = verificado con evidencia · **PASS (sim.)** = verificado simulando la condición · **FAIL** · **NOT RUN** = no ejecutado (con motivo)
«Real» = vista previa de Shopify con datos reales · «Local» = simulador LiquidJS con datos de prueba marcados `[PRUEBA]`

## 1. Validación estática

| Prueba | Resultado | Evidencia |
|---|---|---|
| Theme Check (`npm run theme:compare`) | PASS | 0 errores; 9 advertencias heredadas de Dawn 16.2.0 (baseline), 0 nuevas |
| JSON, claves de traducción e IDs de ajustes (`npm run theme:validate`) | PASS | 111 JSON válidos; 1683 claves `t:` de schema y 349 claves de tienda presentes en `es` y `en.default`; 125 ajustes sin IDs duplicados. Prueba negativa: detecta 2 claves borradas |
| Schemas aceptados por Shopify | PASS | `theme push` final: `success`, 0 incidencias (la 1.ª subida de la fase 03 detectó `theme_author` > 25 caracteres → corregido) |
| Paquete `shopify theme package` | PASS | `dist/GADAZOR-0.1.0.zip` (1,2 MB, 419 entradas): integridad OK; solo carpetas de tema + `release-notes.md` público de Dawn; **sin** secretos, correos personales, dominios, IDs de tema, CSV ni documentos privados |
| `theme info` / `theme list` antes de subir | PASS | «GADAZOR dev» `unpublished`; tema activo «Gadazor · Botella (Claude)» `live` **sin tocar**; sin duplicados |

## 2. Matriz funcional

| Área | Caso | Resultado | Evidencia |
|---|---|---|---|
| Portada | Un H1, CTA al catálogo, secciones vacías ocultas, sin contenido de ejemplo | PASS (real + local) | `check-seo` (H1 = 1); `preview:home` 43/43 (sin catálogo, editor, catálogo de prueba) |
| Portada | Imágenes del hero: eager, `fetchpriority`, `srcset`, `<source>` móvil | PASS (local) | `preview:home`. En real no hay foto de hero (fondo gráfico) |
| Menús | Desplegable con teclado, menú móvil (foco, Escape, scroll), header fijo | PASS (local) | `preview:nav` 39/39 con menús de prueba. El menú real es del tema anterior (I-04) |
| Menús | Enlaces reales de cabecera, pie y páginas | PASS (real) | `preview:pages`: 12 enlaces internos sin error |
| Búsqueda | Resultados reales, sin resultados (estado vacío), formulario a `/search` | PASS (real) | `preview:real` |
| Búsqueda | Sugerencias predictivas | PASS (real) / PASS (sim.) error | `/search/suggest` 200 en Shopify; el aviso por fallo de red, en `preview:nav` |
| Colecciones | Rejilla, precios MXN, «Oferta» solo con comparativo real, `srcset` | PASS (real) | `preview:real` 36/36 (plantillas sin comparativo → sin «Oferta») |
| Filtros | Disponibilidad y precio (≥ 500) aplicados | PASS (real) | 3 productos en existencia; filtro de precio → solo 588.95 |
| Ordenación | Precio ascendente y descendente | PASS (real) | 391.95 → 588.95 / 588.95 → 391.95 |
| Producto con variantes | Cambio de variante → ID de formulario, `?variant=`, medios | PASS (real) | `preview:pdp`: botella (3) y manga (9) |
| Producto sin variantes | Sin selector; compra rápida añade la única variante | PASS (real) | Plantillas (1 variante): «Agregar al carrito» directo |
| Cambio de precio entre variantes | Precio actualizado al cambiar | **NOT RUN** | Ningún producto real tiene variantes con precios distintos |
| Agotados | Botón desactivado, «Agotado», CTA fijo sincronizado | **PASS (real)** | Sensor de frecuencia cardiaca agotado (0/1): precio con «Agotado», botón desactivado, CTA fijo desactivado con «Agotado», axe 0. El error de stock 422 sigue probado por simulación |
| Compra rápida | Varias variantes → modal con selector, foco y Escape | PASS (real) | `preview:real` |
| Carrito | Añadir, 2 variantes = 2 líneas, cantidad, eliminar, contador y subtotal = servidor | PASS (real) | `preview:cart` 24/24 |
| Carrito | Red lenta, 422, fallo de red, carreras en ambos sentidos, recarga | PASS (sim.) sobre carrito real | `preview:cart` |
| Checkout | Llegar al checkout nativo sin comprar | PASS (real) | `/checkouts/cn/…/es-mx`; no se rellenó nada |
| Formulario de contacto | Validación (vacío o inválido bloqueado), etiquetas, consentimiento y enlace al aviso de privacidad | PASS (real) | `preview:pages` 29/29; 0 peticiones POST |
| Formulario de contacto | Envío real | **NOT RUN** | Por diseño: no se envían mensajes a terceros |
| Suscripción | Oculta sin aviso de privacidad, visible con él, consentimiento | PASS (real + local) | Real: visible con consentimiento (la política existe); local: escenario sin política |
| Suscripción | Envío real | **NOT RUN** | Por diseño |
| Políticas | Enlaces en pie, contacto, FAQ y ficha | PASS (real) | 6 políticas enlazadas, todas responden |
| Páginas | Sobre nosotros, FAQ y contacto (un H1, sin afirmaciones prohibidas) | PASS (real) | `?view=about` / `?view=faq` sobre la página de contacto |
| Falta de datos | Sin metafields, sin colecciones, sin foto de hero, sin teléfono | PASS (real + local) | Bloques ocultos; avisos solo en el editor |
| Errores de red | Añadir al carrito, cambiar cantidad, sugerencias | PASS (sim.) | `preview:pdp`, `preview:cart`, `preview:nav` |
| Sin JavaScript | Portada, catálogo, producto y añadir → `/cart` | PASS (real) | `audit:a11y`, `preview:cart` |
| Editor de temas | Schemas válidos, presets, avisos `design_mode` | PASS (Shopify acepta los schemas + local) | La interfaz del editor no se automatizó: requiere iniciar sesión en el Admin desde el navegador → **NOT RUN** en el editor real |

## 3. Accesibilidad, responsive y rendimiento

| Prueba | Resultado | Evidencia |
|---|---|---|
| axe (WCAG 2.0/2.1/2.2 A-AA) | PASS | 0 violaciones del tema en todas las páginas y estados probados. La barra de preview de Shopify queda excluida |
| 360 · 390 · 768 · 1024 · 1440 px | PASS | Sin scroll horizontal (`audit:a11y` + baterías de cada fase) |
| Zoom 200 % | PASS | 4/4 páginas |
| Teclado (Tab, foco visible, Escape) | PASS | 44 paradas en portada y producto; cajón, menú, desplegables, modales y acordeones |
| Contraste AA | PASS | Paleta medida (fase 02) + axe |
| `prefers-reduced-motion` | PASS | Duraciones a 0 s |
| Lector de pantalla real | **NOT RUN** | No disponible en el entorno. Verificados nombres accesibles, roles, regiones vivas y `aria-expanded` |
| Lighthouse móvil (laboratorio) | PASS con salvedades | Rendimiento 87–96, accesibilidad 97, CLS 0; LCP del producto 2,76 s con ~1 s de redirección de la preview (`docs/AUDIT.md`) |
| Datos de campo (INP, LCP, CLS) | **NOT RUN** | No existen antes de publicar |

## 4. Defectos encontrados durante la QA del proyecto (todos corregidos)

Foco invisible en esquemas oscuros (Dawn) · campo de cantidad sin nombre accesible (Dawn) · contraste del precio tachado (Dawn) · fallo de red al añadir sin mensaje (Dawn) · cierre silencioso de la búsqueda predictiva (Dawn) · productos de ejemplo en la tienda pública (Dawn) · doble H1 en la portada y las páginas · «usa menos filtros» en colecciones vacías (Dawn) · carreras entre respuestas del carrito · clave de línea caducada · `theme_author` demasiado largo · favicon 404 · LCP sin `fetchpriority` · correo personal publicado en contacto · erratas («esta vacío», «Provincia»).

## 5. Contenido de la tienda que bloquea la publicación (no es código)

| Hallazgo | Dónde |
|---|---|
| Plantillas de **látex** sin tallas (1 variante). Aviso de látex: resuelto en el tema | B-17 |
| Sensor de frecuencia cardiaca: verificar con el proveedor ANT+ y Bluetooth simultáneos, resistencia al sudor y a salpicaduras, consumo, batería y apps compatibles antes de afirmarlos | B-18 |
| Descripciones con «Envío gratis a todo México» y «Garantía de 14 días» sin confirmar | B-13 |
| «La manga de compresión Gadazor» (sugiere fabricación propia) | B-14 |
| Precios comparativos (882.99 / 587.99) mostrados como oferta: confirmar que son reales | B-12 |
| Menú del tema anterior, «Contact» y «Search» en inglés, colección «Home page» | I-04, I-16, I-23 |
| Correo de atención al cliente personal | I-22 |
| Meta descriptions e imagen social | I-25 |

## 6. Comandos ejecutados (2026-12-02)

`npm run theme:compare` · `npm run theme:validate` · `npm run test:snippets` (18/18) · `npm run preview:nav` (39/39) · `npm run preview:home` (43/43) · `npm run preview:check` (axe 0, sin errores JS) · `npm run preview:real` (36/36) · `npm run preview:pdp` (63/63) · `npm run preview:cart` (24/24) · `npm run preview:pages` (29/29) · `npm run audit:a11y` (23/23) · `npm run audit:seo` · `node tools/preview/lighthouse.mjs despues 2` · `npx shopify theme package` · `npx shopify theme info` · `npx shopify theme list` · `npm run theme:push:dev` (success)
