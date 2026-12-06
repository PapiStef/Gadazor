# GADAZOR — Estado de construcción

| Fase | Estado | Fecha |
|---|---|---|
| 01 — Inicialización y arquitectura | ✅ Completada (local, sin conexión a Shopify) | 2026-12-01 |
| 02 — Sistema visual y componentes | ✅ Completada (local; preview real pendiente) | 2026-12-01 |
| 03 — Navegación, header y footer | ✅ Completada en local (preview real: ver «Conexión Shopify») | 2026-12-01 |
| 04 — Homepage | ✅ Completada en local (preview real pendiente) | 2026-12-01 |
| 05 — Catálogo | ✅ Completada y verificada en la preview real de Shopify | 2026-12-01 |
| 06 — Producto | ✅ Completada y verificada en la preview real de Shopify | 2026-12-01 |
| 07 — Carrito | ✅ Completada y verificada en la preview real de Shopify | 2026-12-01 |
| 08 — Confianza | ✅ Completada y verificada en la preview real de Shopify | 2026-12-02 |
| 09 — Rendimiento | ✅ Completada: auditoría medida en Shopify real (laboratorio) | 2026-12-02 |
| 10 — Entrega | ✅ Completada: QA, paquete y documentación de instalación. **Publicación bloqueada** por datos comerciales y legales | 2026-12-02 |

---

## Fase 01 — Inicialización y arquitectura

### Inspección inicial
- Directorio de trabajo: solo contenía el kit (CLAUDE.md, README.md y prompts 01–10). **Sin tema previo, sin Git.**
- Herramientas: Node 22.23.5, npm 10.9.9, Git 2.43.0, Python 3.13, Ruby 3.3. **Shopify CLI no instalada**. Sin configuración de Shopify CLI (`~/.config/shopify` inexistente) ni variables `SHOPIFY_*`.
- Cuenta de Curso Dropshipping Gratis (consulta de solo lectura `ver_mi_cuenta`): tienda `h7d6-r18mgk-nt.myshopify.com`, nombre «Gadazor», país MX, moneda MXN, idioma `es`. Productos en tienda: manga de compresión de rodilla, botella de muñeca y un producto oculto con título en inglés. **Nada se modificó en la tienda ni en la cuenta.**

### Archivos creados / modificados
| Ruta | Tipo | Descripción |
|---|---|---|
| `prompts/` | movido | fases 01–10 y README original del kit |
| `CLAUDE.md` | conservado | instrucciones permanentes en la raíz |
| `README.md` | nuevo | uso del proyecto |
| `package.json`, `package-lock.json` | nuevo | scripts `theme:check`, `theme:check:json`, `theme:dev`, `theme:list`; `@shopify/cli` 5.1.0 exacta |
| `.gitignore` | nuevo | excluye `node_modules/`, `.shopify/`, `.env*`, tokens |
| `theme/` | nuevo | Dawn 16.2.0 oficial (404 archivos) |
| `theme/config/settings_schema.json` | modificado | `theme_info`: nombre «GADAZOR», versión 0.1.0, autor con referencia a Dawn. Único cambio sobre Dawn |
| `scripts/theme_check_compare.py` | nuevo | detecta incidencias nuevas frente al baseline |
| `reports/theme-check-baseline.{txt,json}` | nuevo | baseline de Theme Check |
| `docs/ARCHITECTURE.md`, `BUILD_STATUS.md`, `LAUNCH_BLOCKERS.md`, `CONTENT_REQUIREMENTS.md` | nuevo | documentación |

### Decisiones
1. **Base Dawn 16.2.0** (última etiqueta oficial, 2026-11-16), descargada de `github.com/Shopify/dawn` y verificada por etiqueta y commit `5b0862a`. Se eliminó su `.git` para integrarla en el repo del proyecto.
2. **Shopify CLI local** (dependencia de desarrollo con versión exacta) en lugar de global: no modifica el sistema y queda reproducible. Origen verificado: repositorio `Shopify/cli`, mantenedores con correo `@shopify.com`.
3. **Git**: rama `main` = Dawn intacto (commit de importación); trabajo en `gadazor/desarrollo`. Sin remoto ni push.
4. **Prefijo `gadazor-`** para todo archivo nuevo del tema; extender Dawn en vez de reescribir.
5. **Traducciones** en `es.json` + `en.default.json` (y sus `.schema.json`), claves bajo `gadazor.*`.
6. **Metafields** propuestos en namespace `custom` (ver ARCHITECTURE §4); no se crean sin aprobación.
7. Datos comerciales de la plataforma (precios sugeridos, «envío gratis», días de envío) se registran como **no verificados** y no se usan en el tema.

### Comandos ejecutados y resultados reales
| Comando | Resultado |
|---|---|
| `git ls-remote --tags https://github.com/Shopify/dawn.git` | última etiqueta v16.2.0 |
| `git clone --depth 1 --branch v16.2.0 https://github.com/Shopify/dawn.git theme` | OK, commit `5b0862a…` |
| `npm install` | OK, 49 paquetes; `npx shopify version` → 5.1.0 |
| `npx shopify theme check --path theme` (Dawn intacto) | **198 archivos, 0 errores, 9 advertencias** en 8 archivos |
| `npx shopify theme check --path theme --output json` tras los cambios + `scripts/theme_check_compare.py` | 9 advertencias, 0 nuevas, 0 resueltas → **SIN REGRESIONES** (exit 0) |
| Prueba negativa del comparador (error inyectado) | detecta la regresión, exit 1 ✔ |
| Validación JSON de `theme/**/*.json` | 108 válidos, 0 inválidos |

### Baseline de Theme Check (Dawn 16.2.0, heredado)
| Severidad | Check | Archivo:línea |
|---|---|---|
| warning | OrphanedSnippet | snippets/quick-order-product-row.liquid:1 |
| warning | VariableName (`moduloResult`) | sections/main-list-collections.liquid:20 |
| warning | VariableName (`anchorId`) | sections/main-article.liquid:102 |
| warning | UnusedAssign (`product_settings`) | sections/main-search.liquid:273 |
| warning | LiquidComplexity (136 > 120) | snippets/facets.liquid:864 |
| warning | UnusedAssign (`seo_media`) | sections/main-product.liquid:742 |
| warning | UndefinedObject (`continue`) | sections/main-product.liquid:598 |
| warning | UndefinedObject (`scheme_classes`) | layout/password.liquid:40 |
| warning | UndefinedObject (`scheme_classes`) | layout/theme.liquid:82 |

### No verificable en esta fase
- **Preview real**: requiere autenticación de Shopify CLI y un tema no publicado. No se ha simulado.
- Lista de temas de la tienda, tema publicado e IDs: no consultados (sin autenticación).
- Idioma, mercado y moneda reales en Admin; handles reales de colecciones; menús.
- Render en navegador (Dawn necesita el servidor de Shopify para renderizar Liquid).

### Pendientes para avanzar
1. Autorizar autenticación de Shopify CLI (inicio de sesión oficial por navegador) y la creación de un tema **no publicado** «GADAZOR dev» para previsualizar.
2. Autorizar un repositorio Git remoto (privado) para no perder el trabajo del contenedor efímero.
3. Contenido del comerciante: ver `docs/CONTENT_REQUIREMENTS.md`.

### Siguiente fase
**02 — Sistema visual y componentes** (`prompts/02-diseno.md`). No se inicia hasta que el usuario lo indique.

---

## Fase 02 — Sistema visual y componentes

### Archivos
| Ruta | Tipo | Descripción |
|---|---|---|
| `theme/assets/gadazor.css` | nuevo | tokens (`--gz-*`), base de marca, botones, etiquetas, cards, mensajes, estado vacío, wordmark, utilidades |
| `theme/snippets/gadazor-wordmark.liquid` | nuevo | wordmark provisional (`shop.name` + acento Volt decorativo) |
| `theme/snippets/gadazor-tag.liquid` | nuevo | etiqueta informativa (outline/subtle/inverse/accent) |
| `theme/snippets/gadazor-message.liquid` | nuevo | mensaje de error/éxito/aviso/info con rol ARIA |
| `theme/snippets/gadazor-empty-state.liquid` | nuevo | estado vacío con acciones opcionales |
| `theme/sections/gadazor-style-guide.liquid` | nuevo | guía de estilos de QA (solo plantillas `page`) |
| `theme/templates/page.gadazor-guia-estilos.json` | nuevo | plantilla para la guía de estilos |
| `theme/config/settings_data.json` | modificado | preset «Dawn» → «GADAZOR»: 5 esquemas, Barlow Condensed 800 + Inter 400, escala de títulos 130, página 1500, radios 4/6, borde de botón 2 px, badges Volt/Carbon, sin reveal on scroll |
| `theme/config/settings_schema.json` | modificado | grupo «GADAZOR» tras Tipografía: `gz_heading_uppercase`, `gz_wordmark_accent` |
| `theme/layout/theme.liquid`, `theme/layout/password.liquid` | modificado | carga `gadazor.css` tras `base.css`; clases `gadazor` y `gz-headings-uppercase` en `<body>` |
| `theme/sections/header.liquid` (2 líneas), `theme/sections/main-password-header.liquid` (1 línea) | modificado | wordmark en lugar de `shop.name` cuando no hay logo |
| `theme/locales/es.json`, `en.default.json`, `es.schema.json`, `en.default.schema.json` | modificado | bloques `gadazor` / `gadazor_style_guide` (solo adiciones) |
| `scripts/gadazor_locales.py` | nuevo | inserta traducciones de forma idempotente sin reformatear Dawn |
| `tools/preview/render.mjs`, `check.mjs`, `test-snippets.mjs` | nuevo | renderizado local + pruebas en navegador + pruebas de snippets |
| `docs/DESIGN_SYSTEM.md` | nuevo | tokens, componentes, reglas y verificación |
| `package.json` | modificado | scripts `theme:compare`, `preview:check`, `test:snippets`, `locales:sync`; devDependencies exactas |

### Decisiones
1. **Un solo CSS** (`gadazor.css`) en vez de tokens + componentes separados: una petición menos; secciones futuras con estilos propios usarán `{% stylesheet %}` o un asset por sección.
2. **Botón primario Volt con contorno carbón de 2 px**: el relleno Volt contrasta 1,22:1 con blanco y 1,03:1 con plata. El texto (15,35:1) ya identifica el botón, pero el contorno conserva la forma en fondos claros.
3. **Corrección del foco de Dawn**: `--focused-base-outline` se resolvía en `:root` y era invisible en esquemas oscuros. Se redeclara por esquema y se hace opaco. Verificado con control (ver resultados).
4. **Especificidad mínima** (`:where`) para el margen móvil y la tipografía de botones, de modo que no se pisen las variantes de Dawn (quick add, slider, `page-width--narrow`, `.button--tertiary`, header). Se detectó el riesgo revisando las reglas de Dawn antes de aplicarlas.
5. **Margen lateral**: 16 px en móvil (Dawn: 15 px); en escritorio se mantienen los 50 px de Dawn para que el header siga alineado con el contenido. Cuerpo de texto a 16 px también en móvil.
6. **Badges**: oferta en Volt y agotado en Carbon; solo aparecen con datos reales (lógica de Dawn intacta). Sin badges nuevos de urgencia ni escasez.
7. **Reveal on scroll desactivado** en el preset (animación no esencial); sigue siendo editable.
8. **Fuentes**: `barlow_condensed_n8` e `inter_n4`, confirmadas en la tabla «Available fonts» de shopify.dev (gratuitas en tiendas Shopify).
9. **Guía de estilos** como plantilla de página interna para revisar el sistema en la preview real; sin `presets`, así que no aparece en el selector de secciones de otras páginas.

### Comandos ejecutados y resultados reales
| Comando / prueba | Resultado |
|---|---|
| Cálculo de contraste WCAG de los 5 esquemas (script Python) | texto ≥ 12,52:1; texto al 75 % ≥ 7,62:1; botón ≥ 15,35:1 → AA ✔ |
| `theme check` + `scripts/theme_check_compare.py` (1.ª pasada) | **REGRESIÓN**: 1 advertencia nueva (`UnusedAssign` en la guía de estilos) → corregida |
| `theme check` + comparador (final) | 204 archivos, 0 errores, 9 advertencias (las de Dawn): **SIN REGRESIONES** |
| `node tools/preview/test-snippets.mjs` | **12/12** superadas (vacíos, escape HTML, roles ARIA, valores inválidos, wordmark) |
| `node tools/preview/check.mjs` (360/390/768/1024/1440) | sin scroll horizontal en ningún ancho; 27/27 objetivos táctiles ≥ 44 px; Barlow Condensed e Inter cargadas; H1 52 px (móvil) y 67,6 px (≥750 px) en mayúsculas; cuerpo 16 px |
| axe-core 4.14.1 (WCAG 2.0/2.1/2.2 A y AA) a 390 y 1440 px | **0 violaciones**, 30 reglas superadas |
| Foco con Tab real en los 5 esquemas | GADAZOR: 107/107 visibles, contraste mín. 12,52:1. Control con el comportamiento de Dawn: 10 invisibles (Carbon 1:1, Grafito 1,5:1) |
| `prefers-reduced-motion: reduce` | transiciones de botón e imagen de card a 0 s ✔ |
| Traducciones faltantes en el renderizado | 0 · errores JS de página: 0 |
| Revisión visual de capturas 1440 y 390 px | corregidos: wordmark del header atenuado al 75 % por Dawn → color pleno; botón terciario de 12 px → 14 px |

### Limitaciones
- **No hay preview real de Shopify** (sin autenticación). El renderizado local usa LiquidJS con objetos y filtros **simulados**: valida CSS, marcado y accesibilidad, no la lógica de Shopify. Por ejemplo, la comparación `live != false` con `nil` se ha probado en LiquidJS y debe confirmarse en Shopify.
- Playwright viene preinstalado en este entorno. En otro equipo: `npm i -D playwright` y `npx playwright install chromium`.
- La lógica de los badges de las cards solo se ha visto con placeholders, porque no hay catálogo local.
- Los textos por defecto de los grupos header/footer de Dawn siguen en inglés («Welcome to our store», «Subscribe to our emails»): corresponden a la fase 03.

### Siguiente fase
**03 — Navegación, encabezado y pie de página** (`prompts/03-navegacion.md`). No se inicia hasta que el usuario lo indique.

---

## Fase 03 — Navegación, encabezado y pie de página

### Lo que Dawn ya resolvía (verificado, no reescrito)
Menú móvil con trampa de foco, Escape, `aria-expanded`, bloqueo de scroll y retorno del foco (`MenuDrawer` en `global.js`). Desplegables con teclado (`header-menu`). Búsqueda predictiva nativa con formulario de respaldo a `routes.search_url`. Contador real del carrito (`cart.item_count`). Iconos de pago desde `shop.enabled_payment_types`. Políticas desde `shop.policies`. Redes sociales solo si tienen URL.

### Archivos
| Ruta | Cambio |
|---|---|
| `theme/sections/header-group.json` | Header en Carbon (también desplegables y menú móvil), menú `main-menu`, fijo «al subir», padding 12 px, sin línea separadora. Barra de anuncios **desactivada**, con texto neutro en español |
| `theme/sections/footer-group.json` | Footer en Grafito; columnas «Explora» (`main-menu`) y «Ayuda» (`footer`); titular «Novedades GADAZOR»; consentimiento; requisito de aviso de privacidad |
| `theme/sections/footer.liquid` | (1) Oculta las columnas de menú vacías (aviso en el editor). (2) Suscripción solo si existe aviso de privacidad (ajuste `gz_newsletter_require_privacy`, activado por defecto; aviso en el editor). (3) Texto de consentimiento editable (`gz_newsletter_consent`) + enlace automático al aviso de privacidad. (4) `aria-describedby` del correo apunta al consentimiento |
| `theme/assets/predictive-search.js` | Si falla la petición de sugerencias, muestra un aviso honesto y lo anuncia en la región viva, en lugar de cerrar en silencio. El error se registra con `console.error` en vez de relanzarse |
| `theme/snippets/header-search.liquid`, `theme/sections/main-search.liquid` | Atributo `data-error-text` traducido |
| `theme/assets/gadazor.css` §10–11 | Menú condensado en mayúsculas, subrayado activo Volt solo sobre esquemas oscuros, iconos de 44 px, menú móvil con tipografía de marca, aviso de búsqueda, footer con enlaces de 44 px y estilos del consentimiento |
| `theme/locales/*` | `gadazor.search.*`, `gadazor.footer.*` y `sections.footer.settings.gz_*` (es y en) |
| `scripts/gadazor_locales.py` | Admite claves anidadas en bloques existentes de Dawn |
| `tools/preview/render.mjs`, `serve.mjs`, `check-nav.mjs` | Simulador más fiel (ver abajo) y 39 pruebas de navegación |
| `docs/ADMIN_SETUP.md` | Configuración de menús, políticas, anuncio, header y footer en el Admin |

### Fallos del simulador detectados y corregidos
Hacían que algunas pruebas de la fase 02 fueran menos fieles. Ninguno afectaba al tema, pero los registro con honestidad:
1. `section` no pasaba implícitamente a los snippets. Por eso el menú de escritorio no aparecía en las capturas de la fase 02.
2. `{% javascript %}` se descartaba: el JS de las secciones (p. ej. el header fijo) no se ejecutaba.
3. `cart == empty` no se emulaba: en las capturas de la fase 02 salía un contador «0» que en Shopify no aparece.
4. `{% form %}` no emitía `id`/`class`.

Tras corregirlos se repitieron todas las pruebas de la fase 02: siguen en verde.

### Comandos y resultados reales
| Prueba | Resultado |
|---|---|
| `npm run theme:compare` | 0 errores, 9 advertencias heredadas: **SIN REGRESIONES** |
| `npm run preview:nav` (escenarios A: carrito vacío y sin aviso de privacidad; B: 3 artículos, aviso de privacidad y menú «Ayuda» vacío) | **39/39**. Entre ellas: header Carbon de 72 px que se oculta al bajar y reaparece al subir; 5 enlaces ≥ 44 px; «Tienda» abre con Intro y cierra con Escape devolviendo el foco; menú móvil con aria-expanded, scroll bloqueado y foco atrapado (0 salidas en 25 Tab); Escape cierra y devuelve el foco; búsqueda enviada a `/search`, foco en el campo, aviso ante fallo de sugerencias anunciado en la región viva; contador «3» Volt/carbón con texto para lectores; suscripción oculta sin aviso de privacidad y visible con él; columna vacía oculta; sin iconos de pago ni redes inventadas; axe sin violaciones en 4 estados (escritorio A y B; móvil con menú abierto y cerrado) |
| `npm run preview:check` | 5 anchos sin scroll horizontal, axe 0 violaciones, foco 80/80 visible |
| `npm run test:snippets` | 12/12 |

### Limitaciones
- Los menús de las pruebas son **simulados**. Los reales se configuran en el Admin (`docs/ADMIN_SETUP.md`).
- La búsqueda predictiva **con resultados** solo se puede probar en Shopify (el endpoint `/search/suggest` no existe en local). Se probó el caso de error.
- La página de resultados de búsqueda (`main-search`) se trabajará en la fase 05.

### Siguiente fase
**04 — Homepage** (`prompts/04-homepage.md`). No se inicia hasta que el usuario lo indique.

---

## Fase 04 — Homepage editorial

### Estructura de `templates/index.json`
| Orden | Sección | Tipo | Estado por defecto |
|---|---|---|---|
| 1 | Hero «Supera tus límites.» / «Equípate para tu próximo desafío.» | `gadazor-hero` (nueva) | Activa. Sin foto → fondo gráfico CSS |
| 2 | Franja de información verificable | `gadazor-info-strip` (nueva) | **Desactivada**; 3 bloques sin texto |
| 3 | Categorías (6 bloques con selector de colección) | `gadazor-categories` (nueva) | Activa; oculta en la tienda hasta asignar colecciones |
| 4 | Equipo destacado (8 productos, 4 columnas en escritorio y 2 en móvil, sin slider) | `featured-collection` (Dawn + protección) | Activa; oculta en la tienda hasta asignar una colección con productos |
| 5 | Banner «Tu movimiento. Tus reglas.» + CTA | `gadazor-editorial` (nueva) | Activa; banda Volt con borde diagonal (sin foto) |
| 6 | Beneficios (3) sin promesas | `gadazor-benefits` (nueva) | Activa; textos pendientes de validación del comerciante |
| 7 | Preguntas frecuentes | `collapsible-content` (Dawn) | **Desactivada**, sin preguntas (solo respuestas verificadas) |
| — | Newsletter | footer (fase 03) | Con consentimiento y requisito de aviso de privacidad. No se duplica en la portada |

Todas las secciones nuevas tienen schema con `presets` (se pueden añadir, mover y desactivar desde el editor), `disabled_on` para header y footer, `color_scheme` y espaciado editables, y textos traducibles.

### Archivos
| Ruta | Cambio |
|---|---|
| `theme/sections/gadazor-hero.liquid` | Nueva. `<picture>` con imagen de escritorio + `<source>` móvil; `loading=eager`, `fetchpriority=high`, `sizes=100vw`, 9 anchos y punto focal. Velo configurable (0–90 %). Altura (adaptar, baja, media o alta) con espacio reservado. Posición izquierda o centro. H1 o H2. CTA a la colección elegida o a `routes.all_products_collection_url`. Botón secundario opcional. Sin vídeo |
| `theme/sections/gadazor-categories.liquid` | Nueva. Hasta 6 bloques de colección con la card nativa `card-collection`. Un bloque vacío se oculta en la tienda y se ve como placeholder identificado en el editor. 2 columnas en móvil y 3 o 4 en escritorio |
| `theme/sections/gadazor-editorial.liquid` | Nueva. Con imagen: dos columnas (imagen lazy a la izquierda o derecha). Sin imagen: banda gráfica con diagonal opcional. CTA con URL configurable o, por defecto, el catálogo |
| `theme/sections/gadazor-benefits.liquid`, `gadazor-info-strip.liquid` | Nuevas. Bloques icono + texto; los bloques vacíos se ocultan; la sección se oculta si no queda contenido (aviso en el editor) |
| `theme/snippets/gadazor-icon.liquid` | Nuevo. Iconos de Dawn con `currentColor`, siempre `aria-hidden` |
| `theme/sections/featured-collection.liquid` (Dawn) | Sin colección (o con colección vacía), **ya no muestra productos de ejemplo en la tienda pública**: solo en el editor, con aviso |
| `theme/sections/header.liquid` (Dawn, 4 líneas) | El logo solo es `<h1>` en la portada si se activa `gz_logo_h1_on_home` (desactivado: el hero lleva el H1; antes había dos H1) |
| `theme/config/settings_schema.json` | Ajuste `gz_logo_h1_on_home` en el grupo GADAZOR |
| `theme/assets/gadazor.css` | Contorno del botón primario siempre carbón (antes: anillo blanco en el botón carbón sobre Volt). Tile gráfico para colecciones sin imagen. Títulos de card de colección a 19,5 px en móvil. `.gz-edge-diagonal` superpuesto a la sección siguiente. Cabecera y pie de sección compartidos. Iconos |
| `scripts/locales/gadazor.{es,en}.json` + `scripts/gadazor_locales.py` | Los textos de traducción pasan a archivos JSON de datos; el script los inserta sin reformatear Dawn (refactor verificado: diff nulo) |
| `tools/preview/render.mjs`, `serve.mjs`, `check-home.mjs` | Colecciones, productos e imágenes **de prueba** (SVG «[PRUEBA]»), `page_type`, `design_mode`, `image_tag` con srcset y dimensiones; 43 comprobaciones de portada |

### Decisiones
1. **Un solo H1** por portada (el del hero). El logo deja de ser H1 en la portada, con opción para restaurarlo.
2. **Nada de contenido de ejemplo en la tienda pública**: categorías, destacados, franja y beneficios se ocultan si están vacíos; en el editor muestran avisos identificables.
3. **Sin foto no hay imagen inventada**: el hero y el banner usan un fondo gráfico CSS. Las colecciones sin imagen usan un tile Carbon con franja Volt.
4. **Beneficios con afirmaciones comprobables** («Equipo funcional», «Todo en un lugar», «Checkout de Shopify con los métodos que la tienda tenga habilitados»). Requieren validación del comerciante (ver LAUNCH_BLOCKERS).
5. Destacados con `show_rating` desactivado (no hay reseñas reales) y sin slider automático. El badge «Oferta» solo aparece con un `compare_at_price` real (lógica de Dawn).

### Comandos y resultados reales
| Prueba | Resultado |
|---|---|
| `npm run theme:compare` | 1.ª pasada: **REGRESIÓN** (`MissingRenderSnippetArguments` en el placeholder de categoría) → corregida. Final: **SIN REGRESIONES** |
| `npm run preview:home` (H0 sin catálogo ni fotos, H1 editor, H2 catálogo de prueba) | **43/43**. Entre ellas: un único H1; CTA a `/collections/all` o a la colección elegida; sin `<img>` en el hero sin foto; secciones vacías ocultas; sin avisos de placeholder en la tienda; sin textos de reseñas, «más vendidos», envío gratis, garantías ni urgencia; hero eager + fetchpriority + 9 anchos + width/height + punto focal; `<source>` móvil (en 390 px carga la imagen móvil); editorial lazy; categorías en 2 columnas (móvil) y 3 (escritorio); destacados en 2 y 4; badge de oferta solo con compare_at; sin scroll horizontal en 360/390/768/1024/1440; axe sin violaciones en 4 estados |
| Revisión visual de las capturas | Corregidos: anillo blanco del botón sobre Volt; tile de colección sin imagen (texto flotante y palabra partida «TECNOLOGÍ/A»); cuña blanca bajo el borde diagonal; título del hero más grande en móvil; títulos de card de colección más contenidos en móvil |
| Resto de baterías repetidas | `test:snippets` 12/12 · `preview:check` axe 0 y foco 80/80 · `preview:nav` 39/39 |

### Pendiente / no verificable aquí
- **Foto del hero y del banner editorial** (con licencia): hasta tenerlas se muestra el fondo gráfico.
- Asignar colecciones en Personalizar › Portada (categorías y destacados) cuando existan en el Admin.
- Las capturas en navegador son del **simulador local** (Chromium), no de Shopify. La preview real sigue pendiente del login de Shopify CLI.

### Siguiente fase
**05 — Catálogo** (`prompts/05-catalogo.md`). No se inicia hasta que el usuario lo indique.

---

## Fase 05 — Catálogo, colecciones y datos de dropshipping

### Archivos
| Ruta | Cambio |
|---|---|
| `theme/templates/collection.json` | Encabezado de colección en Carbon. Rejilla: 24 por página, imagen cuadrada, segunda imagen al pasar el ratón, compra rápida estándar, filtros y ordenación nativos, sin valoraciones |
| `theme/templates/search.json`, `list-collections.json` | Imagen cuadrada y sin valoraciones · título «Colecciones» (antes «Collections») |
| `theme/sections/main-collection-product-grid.liquid` (Dawn) | Colección **sin productos** → estado vacío con salida al catálogo. Dawn decía «usa menos filtros» aunque no hubiera filtros. Con filtros sin resultados se mantiene el mensaje de Dawn |
| `theme/sections/main-search.liquid` (Dawn) | Búsqueda sin resultados → `gadazor-empty-state` en `role="status"`, título propio «Sin resultados para «…»» y salida al catálogo |
| `theme/assets/gadazor.css` §13 | Encabezado de colección editorial, etiquetas de filtros y ordenación, botón de compra rápida en una línea |
| `docs/CATALOG.md` | 12 artículos con nombre es-MX y colección, campos a verificar, metafields `gadazor.*` (tipo y comportamiento si está vacío), importación segura y control de pedidos y stock |
| `private/catalogo-trabajo-NO-IMPORTAR.csv` | **No versionado** (repositorio público). 12 filas, columnas de proveedor y checklist; desconocidos vacíos; sin precios inventados; las cifras de la plataforma, como «referencia sin verificar». Entregado al usuario |
| `tools/preview/check-real.mjs` | 34 pruebas contra la preview real (`npm run preview:real`) |

### Decisiones
1. **Todo nativo**: filtros (los que ofrece la tienda: Disponibilidad y Precio), ordenación y paginación de Dawn. Search & Discovery **no** se ha instalado.
2. **Compra rápida estándar de Dawn**: con variantes → «Seleccionar opciones» abre el selector; nunca se añade una variante arbitraria.
3. Nombres es-MX: «cubrecuello» en lugar de «braga» (en México significa ropa interior); «rodillera de compresión».
4. Metafields con namespace `gadazor` (antes se proponía `custom`). No se crean definiciones remotas.

### Comandos y resultados reales
| Prueba | Resultado |
|---|---|
| `npm run theme:compare` | SIN REGRESIONES |
| `npm run theme:push:dev` (solo tema #190503485574) | success |
| `npm run preview:real` (Shopify real) | 1.ª pasada 32/34: los 2 «fallos» eran de mi prueba (Dawn traduce «Seleccionar opciones», no «Elegir opciones»). Además apareció un defecto real: el título de búsqueda vacía repetía «Revisa la ortografía». Corregidos ambos → **34/34**. Entre ellas: productos reales, precio «$ 588.95 MXN», srcset, «Oferta» solo con compare_at mayor, «Seleccionar opciones» en productos con variantes, modal con selector, foco dentro y Escape, ordenación por precio asc/desc verificada, búsqueda real, estado vacío con salida a `/collections/all`, lista «Colecciones», sin scroll horizontal, axe sin violaciones (excluida la barra de preview de Shopify), sin errores JS |
| Revisión visual de capturas reales | Corregido: botón «Seleccionar opciones» partido en dos líneas en móvil → una línea, 49 px |

### Pendiente
- Crear las 6 colecciones y asignar los productos (el tema ya lo soporta).
- Confirmar si los precios comparativos actuales son reales (B-12).
- Completar el CSV privado (fila por fila) antes de importar.
- Ficha de producto y metafields en la tienda: fase 06.

### Siguiente fase
**06 — Producto** (`prompts/06-producto.md`). No se inicia hasta que el usuario lo indique.

---

## Fase 06 — Página de producto (PDP)

### Base reutilizada de Dawn (verificada, no reescrita)
- Galería con zoom en lightbox (diálogo accesible).
- Selector de variantes: sincroniza ID, URL, precio, disponibilidad y medios (solo se muestran los de la variante: `hide_variants`).
- Cantidad, formulario nativo `/cart/add`, botones de pago dinámico configurables y estados «Agotado» / «No disponible».
- Recomendaciones nativas: se ocultan si Shopify no tiene recomendaciones.
- Bloques `@app` (reseñas de apps) admitidos. No se ha añadido el bloque de valoraciones (no hay reseñas reales).

### Archivos
| Ruta | Cambio |
|---|---|
| `theme/snippets/gadazor-product-info.liquid` | Nuevo. Lee los metafields `gadazor.*`: beneficios confirmados, especificaciones («Nombre: valor» → tabla), material, medidas, contenido del paquete, compatibilidad, cuidados, advertencias, guía de tallas (página) y envíos y devoluciones (enlaces a las políticas reales). Acordeones `<details>` que funcionan sin JS. Cada apartado se oculta si está vacío; aviso de látex automático si `contiene_latex` = true |
| `theme/snippets/gadazor-sticky-atc.liquid` + `theme/assets/gadazor-sticky-atc.js` | Nuevos. CTA fijo en móvil que envía el **formulario real** (`form="product-form-…"`) y copia texto, estado y precio del botón principal (MutationObserver). Aparece solo cuando el botón principal se ha pasado de largo; se oculta al escribir (teclado) y con el carrito abierto; reserva su espacio; si hay error, lleva la vista al mensaje. Sin JS no aparece |
| `theme/sections/main-product.liquid` (Dawn) | Bloque `gz_product_info`, ajuste `gz_sticky_atc` y **corrección de accesibilidad**: el campo de cantidad no tenía nombre accesible (el `<label>` de Dawn tiene todo su texto en `aria-hidden`) → `aria-labelledby` al texto oculto que ya genera Dawn |
| `theme/snippets/buy-buttons.liquid` (Dawn) | «Agregar al carrito» siempre primario (Volt), también con pago dinámico; texto de error de red traducido |
| `theme/assets/product-form.js` (Dawn) | Si falla la red al añadir, se muestra un mensaje (Dawn solo lo registraba en consola) |
| `theme/templates/product.json` | Sin la marca encima del título (sugería fabricación propia); bloque de información tras la descripción; «Compartir»; «También te puede interesar»; CTA fijo activado |
| `theme/assets/gadazor.css` §14 | Título contenido (máx. 40 px), precio, variante seleccionada, error del formulario con estilo de marca, acordeones, especificaciones, CTA fijo |
| `tools/preview/check-pdp.mjs` | 43 pruebas contra la preview real (`npm run preview:pdp`) |
| `tools/preview/test-snippets.mjs` | +6 pruebas del bloque de información con fixtures `[PRUEBA]` (18 en total) |

### Comandos y resultados reales
| Prueba | Resultado |
|---|---|
| `npm run theme:compare` | SIN REGRESIONES |
| `npm run test:snippets` | 18/18: sin metafields → solo envíos y devoluciones; sin políticas → nada; todos los metafields → 6 acordeones, beneficios y guía de tallas; «10:30 h» conserva sus «:»; aviso de látex solo con true; HTML escapado |
| `npm run preview:pdp` (Shopify real, 2 productos, 1440 y 390 px) | 1.ª pasada **38/43**: axe detectó el campo de cantidad sin nombre accesible (fallo de Dawn) → corregido. El 422 simulado provoca un rechazo de promesa no capturado **en Dawn** (`linesUpdateDeferred`); no afecta al cliente, que ve el mensaje, y queda documentado. Además, esperas de red frágiles en la prueba (Shopify mantiene conexiones abiertas) → robustecidas. Final **43/43**: un H1; sin la marca encima del título; precio y comparativo reales; botón primario Volt; pago dinámico; solo «Envíos y devoluciones» con enlaces a políticas reales; cambio de variante → ID y `?variant=`; cantidad +; zoom en diálogo con Escape; error 422 visible con role=alert; fallo de red visible y botón reutilizable; añadir real actualiza el contador (carrito anónimo, sin pedido); título ≤ 3 líneas en móvil; CTA fijo oculto/visible según el botón principal, con el mismo texto, precio y formulario; reserva 67 px; refleja «agotado» (estado simulado en el DOM); se oculta al escribir; axe 0; sin scroll horizontal |
| Resto de baterías | snippets 18/18 · navegación 39/39 · portada 43/43 · catálogo real 34/34 |

### No verificado con datos reales
- **Agotado real**, sin imagen, metafields y guía de tallas: ningún producto actual tiene esos datos. Los metafields se probaron con fixtures locales y el «agotado» del CTA simulando el estado del botón.

### Siguiente fase
**07 — Carrito** (`prompts/07-carrito.md`). No se inicia hasta que el usuario lo indique.

---

## Fase 07 — Carrito y conversión

### Base reutilizada de Dawn (verificada)
Cajón de carrito (foco atrapado, Escape, retorno del foco) y página `/cart` con Ajax Cart API (`/cart/add`, `/cart/change`) y Section Rendering API. Además:
- espera a que terminen los guardados antes de ir al checkout;
- doble clic en «Agregar» bloqueado con `aria-disabled`;
- regiones vivas (`role="status"`) y spinner por línea;
- formulario funcional sin JS;
- checkout nativo (`name="checkout"`);
- textos de Shopify: «Total estimado» y «Descuentos y envío calculados en la pantalla de pago».

### Cambios
| Ruta | Cambio |
|---|---|
| `theme/config/settings_data.json` | `cart_type`: notificación → **cajón** |
| `theme/assets/cart.js` (Dawn) | (1) Línea identificada por su **clave** (`id`) cuando existe, como recomienda Shopify; con una clave caducada Shopify responde 400 sin modificar nada (con el índice se podría modificar otra línea sin avisar). (2) **Peticiones solapadas**: una respuesta obsoleta no se pinta; la lista se desbloquea cuando no queda ninguna en vuelo; al terminar se **resincroniza con el servidor** (`?sections=` + `/cart.js`). (3) **Clave caducada (400)**: mensaje comprensible y resincronización para obtener claves nuevas |
| `theme/layout/theme.liquid` (Dawn) | `window.cartStrings.gzStaleLine` traducido |
| `theme/locales/es.json` (Dawn) | Errata: «Tu carrito esta vacío» → «está» |
| `theme/assets/gadazor.css` §15 | Contraste AA del precio tachado (Dawn: opacity 0.7, señalado por axe), títulos y totales con la tipografía de marca, total de línea sin partir el «$» |
| `tools/preview/check-cart.mjs` | 24 pruebas contra Shopify real (`npm run preview:cart`) |
| `tools/preview/stubs/standard-events.js` + `render.mjs`/`serve.mjs`/`check.mjs` | Sustituto local del módulo de eventos estándar del CDN de Shopify (el simulador bloquea recursos externos; con el cajón activo `cart.js` se carga en todas las páginas) |

### Comandos y resultados reales
| Prueba | Resultado |
|---|---|
| `npm run preview:cart` (Shopify real) | 1.ª pasada 19/22: (a) selector de mi prueba (el layout también contiene el título vacío del cajón); (b) **mi protección contra carreras era incorrecta**: descartaba la respuesta «antigua» aunque fuese la última en llegar al servidor → sustituida por resincronización con el servidor; (c) contraste del precio tachado → corregido. Shopify limitó después las peticiones de carrito (HTTP 429) durante unos 20 min; se esperó sin reintentos en bucle. Final **24/24**: vacío (página y cajón); cajón con foco, Escape y retorno del foco; añadir abre el cajón; 2 variantes = 2 líneas; cantidad, contador y subtotal idénticos al servidor; petición por clave; «Total estimado» y envío en el checkout; sin códigos, umbrales, temporizadores ni upsells; eliminar; red lenta (lista bloqueada y spinner); 422 con error en la línea y región viva; fallo de red con mensaje y desbloqueo; **carreras en los dos sentidos** con interfaz, contador y claves = servidor; recarga = servidor; checkout nativo alcanzado sin rellenar nada; móvil sin desbordamiento; sin JS, añadir lleva a `/cart`; axe 0 |
| Clave de línea (Ajax API real) | Estable al cambiar solo la cantidad. Según shopify.dev, «no es un identificador estable» (cambia con descuentos o propiedades) |
| Resto de baterías | Tras el sustituto del CDN: snippets 18/18 · navegación 39/39 · portada 43/43 · guía de estilos sin errores JS, axe 0 |

### Limitaciones
- En la carrera inversa simulada, Shopify rechazó el segundo cambio (400): el tema avisó y mostró el estado real. El cliente debe repetir ese último cambio.
- No se ha hecho ningún pedido: el pedido de prueba de extremo a extremo depende del comerciante (I-21).
- El rechazo de la promesa interna de eventos estándar de Dawn ante errores del servidor queda como aviso en la consola, sin efecto visible.

### Siguiente fase
**08 — Confianza** (`prompts/08-confianza.md`). No se inicia hasta que el usuario lo indique.

---

## Fase 08 — Confianza, contenido y localización mexicana

### Archivos
| Ruta | Cambio |
|---|---|
| `theme/sections/gadazor-main-page.liquid` | Nueva. Encabezado editorial con **un único H1** (título de la página o alternativo) e introducción; cuerpo = contenido de la página en el Admin. Sustituye a `main-page` de Dawn en las plantillas GADAZOR para evitar el doble título |
| `theme/sections/gadazor-faq.liquid` | Nueva. Preguntas con respuesta verificada; una pregunta sin respuesta no se muestra. Cada respuesta puede enlazar a una **política real** (solo si existe) o a una URL. Acordeones `<details>` sin JS |
| `theme/sections/gadazor-contact-info.liquid` | Nueva. Teléfono, WhatsApp y horario solo si se escriben en el editor (vacíos = ocultos). Correo de la tienda opcional y **desactivado por defecto**. Lista dinámica de todas las políticas existentes |
| `theme/sections/contact-form.liquid` (Dawn) | Correo con `required` (validación antes de enviar; antes solo `aria-required`). Texto de consentimiento editable (`gz_consent`) + enlace al aviso de privacidad |
| `theme/templates/page.about.json` | «Sobre nosotros»: introducción; «Cómo trabajamos» (catálogo por actividad, envío directo del proveedor, información antes de comprar); CTA al catálogo |
| `theme/templates/page.faq.json` | 7 preguntas que **remiten a las políticas** en lugar de escribir plazos, costos o condiciones |
| `theme/templates/page.contact.json` | Encabezado + datos de contacto + formulario nativo |
| `theme/locales/es.json` (Dawn) | «Provincia» → «Estado» (direcciones en México) |
| `docs/MEXICO_LAUNCH.md` | Requisitos del Código de Ética de PROFECO frente al estado de la tienda (17 puntos), producto y operación, checklist de muestra (costos, embalaje, devoluciones, trazabilidad), integración opcional con el proveedor y localización es-MX |
| `tools/preview/check-pages.mjs` | 29 pruebas contra la preview real (`npm run preview:pages`) |

### Decisiones
1. **No se crean páginas en el Admin**: las plantillas (`page.about`, `page.faq`) se asignan a páginas que cree el propietario. Se probaron con `?view=` sobre la página de contacto existente.
2. Textos en español de México, en voz activa, sin afirmar fabricación propia, resultados ni sellos. «Envío directo del proveedor» describe el modelo dropshipping con transparencia.
3. **Privacidad**: el correo de atención al cliente del Admin es una dirección **personal**. El tema no la publica por defecto. Se comprobó que no aparece en el repositorio (público).
4. El formulario de contacto **no se envió** en las pruebas (sin mensajes a terceros): se validó que bloquea correos vacíos o inválidos sin hacer ninguna petición.
5. PROFECO: se cita lo que publican sus páginas (leídas el 2026-12-02). El Distintivo Digital no se usa ni se menciona.

### Comandos y resultados reales
| Prueba | Resultado |
|---|---|
| Búsqueda de moneda o precios fijos en el código del tema | 0 resultados |
| `npm run theme:compare` | SIN REGRESIONES |
| `npm run preview:pages` (Shopify real) | 1.ª pasada 28/29: el campo «sin etiqueta» era el área oculta que inyecta la protección anti-spam de Shopify (hCaptcha) al intentar enviar → la prueba ignora campos no visibles. Revisión visual: correo personal visible → oculto por defecto. Final **29/29**: un H1 por página; teléfono y WhatsApp ocultos; correo no publicado; 6 políticas reales enlazadas; consentimiento con enlace al aviso de privacidad; correo vacío o inválido bloqueado sin peticiones POST; campos con etiqueta; «Acerca de» con 3 bloques, CTA al catálogo y sin afirmaciones prohibidas; FAQ con 7 preguntas, apertura con teclado, enlaces a envíos, reembolsos, privacidad y contacto, sin plazos ni promesas escritos a mano; 12 enlaces internos sin error; axe 0 y sin scroll horizontal en 390 y 1440 |

### Pendiente (propietario)
- Crear las páginas «Sobre nosotros» y «Preguntas frecuentes» y asignarles sus plantillas; renombrar «Contact» → «Contacto».
- Correo de negocio, teléfono o WhatsApp reales y horario.
- Completar `docs/MEXICO_LAUNCH.md` con el propietario o un asesor.

### Siguiente fase
**09 — Rendimiento** (`prompts/09-rendimiento.md`). No se inicia hasta que el usuario lo indique.

---

## Fase 09 — SEO, rendimiento y accesibilidad

Resumen y datos completos en **`docs/AUDIT.md`**.

### Archivos
| Ruta | Cambio |
|---|---|
| `theme/snippets/product-media-gallery.liquid`, `product-thumbnail.liquid` (Dawn) | `fetchpriority="high"` solo en la imagen destacada del producto (parámetro `fetch_priority` documentado en `{% doc %}`) |
| `theme/assets/gadazor-favicon.svg` + `layout/theme.liquid`, `layout/password.liquid` | Favicon provisional si no se sube uno (evitaba un 404) |
| `theme/assets/gadazor.css` §16 | Foco opaco del botón de zoom de la galería |
| `tools/preview/lighthouse.mjs` · `check-seo.mjs` · `check-a11y.mjs` | Auditorías reproducibles (`npm run audit:lighthouse`, `audit:seo`, `audit:a11y`); Lighthouse 13.6.0 como devDependency exacta |
| `reports/lighthouse/{antes,despues}/summary.json`, `reports/seo/antes.json` | Resultados (los informes completos `.lhr.json` no se versionan) |
| `docs/AUDIT.md` | Configuración, antes/después, sesgos de la preview, SEO editorial, accesibilidad, defectos restantes y comandos |

### Resultados reales (mediana de 2 ejecuciones, móvil simulado)
- Rendimiento 87–96 · accesibilidad 97 (único fallo: la barra de preview de Shopify) · CLS 0 en todas las páginas.
- LCP del producto 3,73 → 2,76 s; buenas prácticas +4 en 4 páginas.
- SEO: un H1 por página, sin saltos de encabezado, sin imágenes sin `alt`, sin enlaces sin nombre, canonical y JSON-LD válidos sin duplicados. Faltan meta description e imagen social (Admin).
- Accesibilidad: 23/23 (3 anchos × 4 páginas, zoom 200 %, recorrido con Tab, sin JS).

### Incidencias de las herramientas (registradas)
Cuatro falsos positivos de mis detectores (cajones cerrados, anillos en `::after`, Shadow DOM, `addStyleTag` sin JS). Se corrigieron tras verificar cada caso con capturas o sondas. Una ejecución se detuvo por límite de tiempo antes de encontrar la causa.

### Siguiente fase
**10 — Entrega** (`prompts/10-entrega.md`). No se inicia hasta que el usuario lo indique.

---

## Fase 10 — QA, entrega y prepublicación

### Archivos
| Ruta | Cambio |
|---|---|
| `docs/QA_REPORT.md` | Matriz PASS/FAIL/NOT RUN con evidencia, defectos corregidos, contenido que bloquea, comandos |
| `docs/INSTALLATION.md` | Requisitos, instalación sin publicar (CLI o ZIP), configuración del Admin en 15 pasos, verificación y publicación |
| `scripts/validate_theme.py` | Validación de JSON, claves de traducción e IDs (`npm run theme:validate`) |
| `tools/preview/check-real.mjs` | +2 filtros nativos aplicados; compra rápida según las variantes reales |
| `dist/GADAZOR-0.1.0.zip` | Paquete de `shopify theme package` (no versionado; entregado al usuario) |
| `package.json` | Scripts `theme:validate`, `theme:package` |

### Resultados reales
Theme Check sin regresiones · validación OK · snippets 18/18 · navegación 39/39 · portada 43/43 · catálogo real 36/36 · producto real 63/63 (3 productos, incluido uno de una sola variante) · carrito real 24/24 · páginas reales 29/29 · accesibilidad real 23/23 · paquete limpio · `theme info`/`list` correctos · subida final `success` al tema no publicado.

### Hallazgos nuevos del catálogo real
- Producto nuevo publicado: «Plantillas deportivas de látex» (1 variante, 349.00, sin comparativo). Sin aviso de látex ni tallas → B-17.
- NOT RUN: cambio de precio entre variantes y agotado real (no hay datos que lo permitan), envío de formularios (por diseño), editor de temas real (requiere sesión en el Admin), lector de pantalla y datos de campo.

### Estado final
El tema está listo para la revisión del propietario. **La publicación le corresponde al propietario**, después de cerrar los bloqueos críticos de `docs/LAUNCH_BLOCKERS.md` y hacer un pedido de prueba.

---

## Mejora posterior (2026-12-02): aviso de látex y tallas de las plantillas

| Ruta | Cambio |
|---|---|
| `theme/snippets/gadazor-product-info.liquid` | Aviso de látex también **preventivo** («según el proveedor») si el título o las etiquetas mencionan «látex» y el metafield no está en falso; parámetro `part` (`notice` / `details`) |
| `theme/sections/main-product.liquid` | Nuevo bloque **«GADAZOR: aviso de seguridad»** (`gz_safety_notice`); ajuste `latex_from_title`; `gz_part` en el bloque de información |
| `theme/templates/product.json` | Aviso de seguridad **antes del botón de compra**; información sin aviso duplicado |
| `theme/assets/gadazor.css` | Bloque de aviso sin hueco cuando no aplica |
| `docs/CATALOG.md` §7 | Tallas reales del proveedor (EU 35-36 … 45-46), pasos para crearlas en el Admin o en AutoDS, guía de tallas |

Pruebas: `test:snippets` **26/26** (+8: detección por título y etiqueta, metafield verdadero/falso, opción desactivada, partes `notice`/`details`). Shopify real: en las plantillas, 1 aviso, antes del botón y en la primera pantalla a 1440 y 390 px; en la manga, sin aviso ni hueco; axe 0.

**Tallas: no implementables desde el tema.** Son variantes del producto, que se crean en el Admin o en AutoDS. Ni Shopify CLI ni las herramientas disponibles pueden crearlas. Queda en el bloqueo B-17 con los datos exactos del proveedor.

---

## Conexión Shopify y repositorio remoto

| Elemento | Estado (2026-12-01) |
|---|---|
| Autorización del usuario | ✅ Concedida para conectar con Shopify y subir a su repositorio Git |
| Login Shopify CLI | ✅ Sesión iniciada con código de dispositivo (los dos primeros códigos caducaron sin confirmarse). La sesión se guarda en el contenedor, no en el repo |
| Temas de la tienda | `Gadazor · Botella (Claude)` #190486806662 **live**: NO se ha tocado · `GADAZOR dev` #190503485574 **unpublished**: creado por mí |
| Subida | `theme push --unpublished --theme "GADAZOR dev"` → 1.ª subida *partial*: Shopify rechazó `settings_schema.json` porque `theme_author` superaba 25 caracteres (Theme Check no lo detecta) → corregido a «GADAZOR» y resubido con `--theme 190503485574` → **success**, 0 incidencias. Nunca se usó `--publish` ni `--allow-live` |
| Para volver a subir | `npm run theme:push:dev` (solo apunta al tema de desarrollo por ID) |
| Preview | https://h7d6-r18mgk-nt.myshopify.com?preview_theme_id=190503485574 · Editor: https://h7d6-r18mgk-nt.myshopify.com/admin/themes/190503485574/editor |
| Repositorio GitHub | ✅ https://github.com/PapiStef/Gadazor (estaba vacío). Ramas: `main` = Dawn 16.2.0 original (base); `gadazor/desarrollo` = todo el trabajo. Antes de subir se buscaron secretos y datos personales en los archivos versionados (ninguno). Corregido después: se había versionado `scripts/__pycache__` (sin datos sensibles), retirado e ignorado. Carpeta local renombrada de `gadazor-kit` a `gadazor` |

### Verificación en Shopify real (tema GADAZOR dev)
| Prueba | Resultado |
|---|---|
| Portada renderizada por Shopify (390 y 1440 px, Playwright) | 200 · un único H1 «SUPERA TUS LÍMITES.» · Barlow Condensed desde el CDN de Shopify · `lang="es"` · sin scroll horizontal · 0 errores JS · axe: 1 incidencia (`frame-title` en `#PBarNextFrame`, la barra de preview que inyecta Shopify; no es del tema) |
| Barrido de páginas: `/collections/all`, 2 productos, `/cart`, `/search` (con y sin resultados), `/search/suggest` (predictiva real), `/pages/contact`, `/policies/privacy-policy`, `/collections`, 404 | Todas 200 (404 en la inexistente), con `gadazor.css`, **0 «Liquid error», 0 «translation missing»** |
| Datos reales leídos del Admin por el tema | Pagos habilitados: Apple Pay, Google Pay, Maestro, Mastercard, PayPal, Shop Pay, Visa · Políticas existentes: privacidad, reembolso, términos, envío, contacto, aviso legal → la suscripción del footer se muestra con consentimiento · Menú `main-menu` actual: Inicio, Botella de muñeca, Cómo se usa, Opiniones, Contacto · Menú `footer`: «Search» |
| Capturas | `reports/preview/shopify-real/` (ignoradas en Git) |

## Revisión de catálogo n.º 3 (2026-12-02)
- Solicitud: «Ya lo corregí, revísalo de nuevo». Solo lectura (tienda pública, vista previa del tema de desarrollo, AutoDS). Sin cambios en el tema ni en la tienda.
- Corregido: descripciones sin la línea en inglés; sensor con 1 variante.
- Pendiente (B-17): opciones en inglés/desordenadas, opción «Color» del sensor, 9 imágenes externas sin alt, precio del sensor 598 (Shopify) vs 936 (AutoDS), handles y redirecciones.
- Verificación: script Playwright + axe a 390 px → plantillas axe 0, aviso de látex presente; sensor `image-alt (9)`; sin desbordamiento.
- Docs: `CATALOG.md` §7 (tercera revisión), `LAUNCH_BLOCKERS.md` B-17, `QA_REPORT.md`.

## Revisión de catálogo n.º 4 (2026-12-02)
- Solo lectura; sin cambios en tema ni tienda. Corregido: URL cortas en español, «Talla (EU)», sensor sin opción «Color».
- Pendiente (B-17): colores en inglés y tallas desordenadas, 9 imágenes sin alt en el sensor, precio del sensor 798 (Shopify) vs 936 (AutoDS), redirecciones 404.
- Verificación: Playwright + axe 390 px → plantillas axe 0 con aviso de látex; sensor sin selector, `image-alt (9)`.

## Correcciones de catálogo aplicadas (2026-12-02)
- Autorización: «continúa con lo demás». Acceso: `shopify store auth` (read/write_products, read/write_online_store_navigation, read_shipping). Copia de seguridad en `private/` (ignorada por Git). Tema activo y tema de desarrollo sin cambios.
- Mutaciones (Admin GraphQL): `productOptionUpdate` ×2, `productOptionsReorder`, `productUpdate` ×3, `urlRedirectCreate` ×4. Todas sin `userErrors`.
- Verificación: IDs/precios/SKU de las 37 variantes idénticos; mapeo color/talla 0 errores; 4 redirecciones 301; vista previa 390 px + axe: plantillas y sensor 0 violaciones; tarifas de envío a México: «Envío gratis» 0.00 MXN.
- Pendiente: precio del sensor 798 en AutoDS, enlace de variantes en AutoDS, garantía (B-13), afirmaciones del sensor (B-18).

## Completar la tienda (2026-12-02, «continúa hasta que completes toda la página»)
Acceso: `shopify store auth` con permisos de productos, navegación, páginas, publicaciones y lectura de envíos. Tema publicado («Gadazor · Botella (Claude)») y su menú **sin cambios**. Tema GADAZOR sigue **sin publicar**.

| Área | Cambio |
|---|---|
| Colecciones | `soporte-confort`, `tecnologia-deportiva`, `hidratacion` (manuales) y `todo-el-equipo` (automática, precio > 0), con descripción y SEO; publicadas en la Tienda online. IDs en `private/colecciones-creadas.json` |
| Productos | Manga: opción separada en Color/Talla (IDs de variantes conservados). Meta descriptions en los 4 productos |
| Metafields | 10 definiciones `gadazor.*` de producto (acceso Storefront de lectura) |
| Menús | `gadazor-principal`, `gadazor-explora`, `gadazor-ayuda` |
| Páginas | `sobre-nosotros` (page.about), `preguntas-frecuentes` (page.faq), con meta description; «Contact» → «Contacto» |
| Tema dev | `header-group.json`, `footer-group.json` (menús), `index.json` (3 categorías, destacado = `todo-el-equipo`, texto «Todo en un lugar» con las categorías reales), `page.about.json` (texto de categorías) |

Verificación (vista previa real del tema GADAZOR): `preview:real` 36/36 · `preview:pdp` 84/84 · `preview:pages` 29/29 · `audit:a11y` 23/23 · prueba específica de menús, portada, 4 colecciones, 3 páginas y variantes de la manga a 390 y 1440 px: todo OK, axe 0 y sin desbordamiento.

Pendiente del propietario: precio del sensor 798 en AutoDS y enlace de variantes (plantillas y manga); precios comparativos (B-12); garantía (B-13); foto del sensor con marca Magene (B-07); datos legales (B-04, B-15); rellenar metafields (I-20); logo, foto del hero, pedido de prueba; publicación del tema.

## Precios comparativos y garantía (2026-12-02)
- Petición: «Quita los precios tachados, la garantía está en mis políticas». Copia previa: `private/backup-productos-2026-12-02-antes-comparativos.json`.
- `productVariantsBulkUpdate`: `compareAtPrice` = null en botella (3) y manga (9). Verificado: ningún producto con comparativo; sin «Oferta» en la vista previa. Precios de venta sin cambios.
- Garantía: no se modificó el texto. Al revisar las políticas públicas se detectó que están redactadas para España/UE (RGPD, LOPD, LSSI, desistimiento UE, 3 años de garantía, dominio gadazor.com) → B-04 crítico.

## Borrador de políticas para México (2026-12-02)
- Petición: «Sí, prepara el borrador de políticas para México».
- Fuentes leídas en el texto oficial de la Cámara de Diputados: LFPC (última reforma DOF 12-12-2025) y LFPDPPP (DOF 14-11-2025); teléfonos de PROFECO verificados en gob.mx.
- Archivo: `docs/POLITICAS_MEXICO_BORRADOR.md` (aviso de privacidad integral y simplificado, devoluciones/cancelaciones/garantía, envíos, términos, contacto y aviso legal, con marcadores [COMPLETAR]/[DECISIÓN]/[ASESOR]). Sin datos personales (repositorio público).
- Hallazgo: «Garantía de 14 días» en fichas incumple el art. 77 LFPC (mínimo 90 días) → B-13 crítico. Error en la política de envíos actual: «fuera de Estados Unidos».
- No se modificó ninguna política en Shopify (requiere permiso expreso y revisión del asesor).

## Garantía retirada de las fichas (2026-12-02)
- Decisión del propietario: «Sin garantía, pero sí devoluciones». Copia previa: `private/backup-productos-2026-12-02-antes-garantia.json`.
- `productUpdate` en botella y manga: «Envío gratis a todo México · Garantía de 14 días» → «Envío gratis a México · 14 días para devoluciones». Verificado en `products.json`: 0 menciones de «garantía» en los 4 productos.
- Borrador de políticas actualizado: sin garantía voluntaria; se mantienen los derechos legales por defectos (arts. 92 y 92 TER) y la revocación del art. 56 ampliada a 14 días naturales.

## Políticas para México publicadas (2026-12-02)
- Datos del titular entregados por el propietario; se guardan solo en `private/politicas/` (fuera de Git). Generador: `private/politicas/generar.py`.
- Autorización expresa: el propietario aprobó el permiso `write_legal_policies` tras aceptar que se reemplazarían las 6 políticas. Copia previa: `private/politicas/backup-politicas-espana-2026-12-02.json`.
- `shopPolicyUpdate` ×6 (privacidad, reembolso, envío, términos, contacto, aviso legal): sin `userErrors`.
- Verificación: las 6 páginas públicas responden; sin referencias a RGPD, LOPD, LSSI, España, desistimiento, «3 años» ni «garantía»; sin el correo personal; el contacto enlaza a `/pages/contact` (200). Tema GADAZOR (vista previa) a 390 y 1440 px: axe 0, un H1 y sin desbordamiento en las 6 políticas.
- Pendiente: revisión del asesor, teléfono, impuestos de importación, días hábiles/naturales en el plazo de entrega, correo de negocio.

## Contacto en políticas y página de contacto (2026-12-02)
- Teléfono y correo del propietario añadidos a las políticas (privacidad, reembolso, envíos, términos y contacto); plazo de entrega en «días naturales»; plazos por defecto confirmados. `shopPolicyUpdate` ×7 sin errores. Datos personales solo en `private/`.
- Tema GADAZOR: `page.contact.json` `show_email: true` (usa `shop.email`, sin datos personales en el repositorio). Teléfono: en las políticas, no en el tema (evita versionarlo en el repositorio público).
- Verificación: 5 políticas con teléfono y correo (el aviso legal no lleva contacto, por diseño); contacto y políticas con axe 0 a 390 y 1440 px.
- B-16 (impuestos de importación) documentado con la tasa global por paquetería y cómo comprobarlo.

## Decisiones del propietario y preguntas frecuentes (2026-12-02)
- Confirmado por el propietario: precio del sensor ya corregido en AutoDS (la lectura de AutoDS disponible aquí todavía muestra 936; Shopify muestra 798), marca Magene permitida, logo tipográfico y portada gráfica aceptados.
- AutoDS sobre impuestos de importación: sin regla única; depende del proveedor y del envío → B-16 sigue abierto (decisión pendiente).
- Tema GADAZOR: `page.faq.json` con respuestas verificadas (q1 plazo 12–15 días naturales, q2 envío gratis, q4 devoluciones 14 días). Vista previa: axe 0 y un H1 a 390 y 1440 px.

## Impuestos de importación y orden de lanzamiento (2026-12-02)
- Decisión del propietario: asume los impuestos de importación. `shopPolicyUpdate` (envíos y términos) y `page.faq.json` (q2) actualizados; verificado en las páginas públicas.
- Publicación del tema: **después del pedido de prueba** (decisión del propietario). No se ha publicado nada.

## Pedidos de prueba con error en AutoDS (2026-12-03)
- El propietario publicó el tema GADAZOR (ahora `live`) e hizo 2 pedidos: #1002 (manga, Verde / M) y #1003 (producto nuevo «Braga de cuello polar», Snow Camouflage).
- AutoDS (consulta de solo lectura `autods_arreglar_pedidos`): ambos fallan con «This product is out of stock» del proveedor; no es un problema de moneda. Saldo AutoDS: 15 USD. No se recompró nada.
- Shopify: existencias fijas puestas por AutoDS (10/40 por variante), seguimiento activado y política DENY: la tienda vende variantes que el proveedor ya no tiene.
- Producto nuevo (no revisado antes): título «Braga» (en México «bragas» es ropa interior), opciones de color en inglés, URL larga en inglés, 10 imágenes del proveedor en la descripción, precio 243.00 en Shopify vs 120.02 en AutoDS.
- Posible causa adicional en la manga: el cambio de opciones del 2026-12-02 (IDs conservados); comprobar el mapeo de variantes en AutoDS.

## Cuello polar térmico y colección «Ciclismo y outdoor» (2026-12-03)
- Petición: «Ponle Cuello polar térmico, el precio correcto es 243». Copia previa: `private/backup-productos-2026-12-03-antes-cuello.json`.
- Producto: título «Cuello polar térmico», handle `cuello-polar-termico` (redirección 301 desde la URL antigua, verificada), 10 colores en español (IDs, precios y SKU sin cambios; 0 errores de mapeo), descripción sin «braga», en masculino, sin «cubrebocas» (connotación sanitaria), sin 10 imágenes externas ni la nota de conversión de pulgadas; meta description. Precio 243.00 sin cambios.
- Colección `ciclismo-outdoor` creada y publicada; añadida a los menús `gadazor-principal` (Tienda) y `gadazor-explora`.
- Tema: `index.json` (4.ª categoría, 4 columnas, texto «Todo en un lugar») y `page.about.json` preparados en el repositorio, **sin subir**: el tema #190503485574 ahora es el publicado y requiere permiso expreso. `theme pull` previo: sin cambios del editor.
- Pendiente del propietario: precio 243 también en AutoDS (registra 120.02) y reglas de precio de AutoDS.

## Portada con 4 categorías subida al tema publicado (2026-12-03)
- Permiso expreso del propietario: «Sí, súbelo a la tienda».
- `theme pull` previo de `templates/index.json` y `templates/page.about.json` del tema publicado #190503485574: sin cambios del editor (solo normalización: `blocks`/`block_order` vacíos de la sección FAQ desactivada).
- Comando: `npx shopify theme push --path theme --store h7d6-r18mgk-nt.myshopify.com --theme 190503485574 --only templates/index.json --only templates/page.about.json --allow-live`. Sin errores.
- Verificación en vivo (Playwright + axe, sin vista previa): portada y «Sobre nosotros» con estado 200, enlace a `/collections/ciclismo-outdoor`, textos de «Todo en un lugar» y del bloque b1 actualizados, axe 0 y sin desbordamiento a 390 y 1440 px. La portada muestra 4 categorías en una fila en escritorio.
- Observaciones (sin cambios): la foto principal del cuello trae el texto «Army green» del proveedor incrustado; «Equipo destacado» muestra 5 productos en 4 columnas (el quinto queda solo en la segunda fila).
- Siguiente: acciones del propietario en AutoDS (B-19) y pedido de prueba de extremo a extremo (I-21).

## «Equipo destacado» con 4 productos (2026-12-03)
- Petición del propietario: «Déjalo en 4 productos destacados». `theme pull` previo: sin cambios del editor.
- `templates/index.json`: `featured.products_to_show` 8 → 4; subido al tema publicado #190503485574 con `--only templates/index.json --allow-live`.
- Verificación en vivo: 4 tarjetas (cuello, plantillas, sensor, botella) en una fila a 1440 px y en 2×2 a 390 px, botón «Ver todo» → `/collections/todo-el-equipo`, axe 0, sin desbordamiento. La manga queda fuera por el orden de la colección (se cambia en Shopify › Productos › Colecciones › Todo el equipo › Ordenar).

## Diadema en destacados, productos nuevos corregidos y diagnóstico de pedidos (2026-12-03)
- Petición: «Pon la diadema en destacados» y revisar errores y discrepancias por pedidos rechazados.
- Productos importados hoy por AutoDS, con datos sin traducir y ya visibles en la portada en vivo: diadema (título y colores en inglés, URL larga, H1 dentro de la descripción, 6 imágenes sin alt) y gorra (URL larga en inglés, colores en inglés, descripción pegada desde un traductor con atributos basura, 11 imágenes sin alt). Copia previa: `private/backup-productos-2026-12-03-antes-diadema-gorra.json`.
- Corregido (Admin API): «Diadema deportiva unisex» (`diadema-deportiva-unisex`) y «Gorra de béisbol unisex» (`gorra-beisbol-unisex`), con redirecciones 301; colores en español y «Size» → «Talla» (IDs, precios y SKU sin cambios); descripciones limpias con H3 y sin afirmaciones comparativas no verificadas; meta descriptions; texto alternativo en español para 10 + 20 fotos (`productUpdateMedia`).
- `todo-el-equipo`: orden manual (diadema, cuello, plantillas, sensor, botella, manga, gorra), por lo que «Equipo destacado» muestra la diadema en primer lugar. Los productos que se importen después quedan al final.
- Colección `entrenamiento-fitness` creada y publicada (diadema), añadida a `gadazor-principal` (Tienda) y `gadazor-explora`; gorra añadida a `ciclismo-outdoor`.
- Verificación en vivo (Playwright + axe a 390 y 1440 px): portada, diadema, gorra y las dos colecciones con estado 200, un H1, axe 0, sin desbordamiento ni texto en inglés; las URL antiguas redirigen.
- Pedidos: AutoDS (lectura) solo muestra en error el #1002 (manga, agotado); el pedido de la diadema no aparece en error. En Shopify existe el servicio de preparación «AutoDS prod-…» con `fulfillmentOrdersOptIn: true` → el «rechazo» probablemente es una solicitud de preparación enviada desde Shopify y rechazada por AutoDS, independiente del pedido que AutoDS procesa. Pendiente de confirmar con permisos de lectura de pedidos (OAuth solicitado).
- Discrepancias de precio: diadema 170.79–176.71 y gorra 216.16–339.41 con precios distintos por variante (reglas de precio de AutoDS); sensor 798 en Shopify y 936 en AutoDS.

## Diagnóstico de pedidos con permisos de lectura (2026-12-03)
- OAuth ampliado solo con permisos de lectura (pedidos, preparación, ubicaciones e inventario). Consulta sin datos de clientes.
- Los pedidos de prueba recientes se hicieron con un código de descuento del 100 % (total $0, sin cobro). Las órdenes de preparación se asignan a la ubicación de AutoDS.
- Eventos: «Solicitaste la preparación…» (Shopify Web) → «AutoDS ha aceptado…» → «AutoDS ha cancelado…» en 2–3 minutos, repetido en cada clic. Resultado en Shopify: «Solicitud rechazada», y la orden vuelve a estar pendiente. La compra al proveedor va por el flujo propio de AutoDS.
- Detalle por pedido en `private/` (no se versiona).

## Precios, guantes y bandas, y estado de pedidos (2026-12-03)
- Petición: «Pon la diadema en 179 y la gorra en 229, y revisa los nuevos productos añadidos». Copia previa: `private/backup-productos-2026-12-03-antes-guantes-bandas-precios.json`.
- Precios: diadema 179.00 en las 4 variantes; gorra 229.00 en las 5 variantes de 1 pieza (Caqui, Negro, Blanco, Gris, Azul marino). Las 9 variantes de 2 piezas o dos colores conservan su precio (312–339) porque llevan 2 gorras; todas están agotadas.
- Productos nuevos importados por AutoDS y publicados en inglés:
  - Guantes → «Guantes de entrenamiento con muñequera» (`guantes-entrenamiento-munequera`, 301). Opciones «Modelo y color» (Modelo A/B · Negro/Rojo) y «Talla» M, L, XL (antes «Xl», desordenada). Descripción en español con la guía de tallas de las fotos del proveedor (A por muñeca, B por palma), en una tabla accesible; sin las 10 imágenes enlazadas al servidor del proveedor. Precio sin cambios (196.77–220.77, pendiente del propietario).
  - Bandas → «Bandas de resistencia de látex» (`bandas-resistencia-latex`, 301). Opción «Resistencia» (5 colores de extra ligera a extra fuerte + 5 a 40 lb), con aviso de látex en la descripción y `gadazor.contiene_latex = true`. **Retiradas de la Tienda online** (`publishableUnpublish`) porque su precio era de $14–33 MXN, probablemente por debajo del costo; el producto sigue en Shopify y en AutoDS. Discrepancia: la foto de la variante «10 lb» indica 15 lb.
  - Ambos en `entrenamiento-fitness`, con texto alternativo en español en las 26 fotos y meta descriptions.
- Verificación en vivo (Playwright + axe a 390 y 1440 px): guantes, diadema, gorra y colección con estado 200, un H1, axe 0, sin desbordamiento ni texto en inglés; bandas 404 (ocultas); las URL antiguas redirigen. El «$0.00» del precio comparativo que pone AutoDS está oculto.
- AutoDS (lectura): #1004 (diadema, Negro) ahora en error por **falta de existencias**; #1005 (5 bandas, pedido de prueba a $0) falla por un **límite de unidades por producto en un solo envío** del proveedor; #1002 sigue agotado. Saldo 15 USD.
- Riesgo a comprobar: el #1004 pasó de «Processing» a «agotado» después de renombrar las opciones de la diadema; el #1003 (cuello) salió del error después de renombrar las suyas. Hay que comprobar en AutoDS que cada variante sigue enlazada a su variante del proveedor.
- Observación: un pedido de prueba registró el título «Set de Bandas de Resistencia…» y después el producto volvió al título en inglés (actualizado 05:19), lo que indica que algo, posiblemente AutoDS, sobrescribe los títulos.

## Guantes a 199 y set de bandas (2026-12-03)
- Guantes: 199.00 en las 12 variantes (copia previa en `private/`); verificado en vivo (`/products/guantes-entrenamiento-munequera.js`).
- Bandas: el propietario quiere venderlas en **set de 5 a $99**. No se aplica todavía: la ficha actual del proveedor solo tiene bandas sueltas, y AutoDS enlaza cada variante de Shopify con **una** variante del proveedor, así que una variante «Set de 5» compraría una sola banda. Además, el pedido de prueba con las 5 bandas falló por el límite del proveedor de unidades por producto en un mismo envío. Siguen ocultas.
- Camino propuesto: importar desde AutoDS una ficha del proveedor que venda el set de 5 como una sola opción; corregirla, ponerla a $99 y publicarla; y eliminar la ficha de bandas sueltas.

## Último intento: catálogo reducido a 3 productos (2026-12-03)
- Decisión del propietario (AskUserQuestion): dejar a la venta solo **botella, sensor y cuello**, los 3 con costo conocido en la cuenta del curso y margen positivo (aprox. 335, 195 y 55 MXN después del IVA y la comisión).
- Ocultados de la Tienda online (`publishableUnpublish`, reversible): manga, plantillas, diadema, guantes y gorra (las bandas ya lo estaban). Estado previo en `private/publicacion-antes-de-reducir-2026-12-03.json`. Verificado: `/products.json` solo lista los 3; la diadema da 404.
- Menús: se quitaron «Soporte y confort» y «Entrenamiento y fitness» de `gadazor-principal` y `gadazor-explora` (copia en `private/menus-antes-de-reducir-2026-12-03.json`).
- Tema: `index.json` (sin la tarjeta «Soporte y confort», 3 columnas en categorías y destacados, texto «Todo en un lugar») y `page.about.json` (b1) preparados en el repositorio **sin subir**: el push al tema publicado fue bloqueado por falta de permiso explícito. Mientras no se suba, la portada en vivo muestra la tarjeta «Soporte y confort», que lleva a una colección vacía.
- Alerta de costo: el catálogo del curso registra unos 500 MXN (producto y envío) para una ficha de «Plantillas deportivas de látex», frente a los 396 MXN de venta; no está confirmado que sea la ficha importada. Plantillas ocultas.
- Pedido de prueba: el propietario no eligió producto; recomendada la botella (~148 MXN de costo, dentro del saldo de 15 USD).

## Reinicio: tienda de un solo producto, el reloj (2026-12-05)
- Decisión del propietario: concentrar la tienda en un solo producto (el reloj) para lanzar campañas; borrar todo lo demás y empezar de cero. En AskUserQuestion eligió «Todo menos lo legal» y «GADAZOR, diseño nuevo».
- Copias previas (en `private/`, fuera de Git): `backup-completo-productos-2026-12-05.json` (10 productos con textos, variantes, precios, fotos y metacampos), `backup-colecciones-paginas-menus-2026-12-05.json` e `inventario-tienda-2026-12-05.json`.
- Borrado (Admin API, irreversible):
  - 9 productos: manga, botella, sensor, plantillas, cuello, gorra, diadema, bandas y guantes.
  - Las 7 colecciones: frontpage, soporte-confort, tecnologia-deportiva, hidratacion, todo-el-equipo, ciclismo-outdoor y entrenamiento-fitness.
  - Las páginas «Sobre nosotros» y «Preguntas frecuentes».
  - El menú `gadazor-explora` y las 9 redirecciones.
  - `gadazor-principal` queda en Inicio y Contacto; `gadazor-ayuda`, en Contacto y Buscar.
- Conservado: el reloj (`gid://shopify/Product/15543604871302`, importado por AutoDS el 2026-12-05, sin traducir, a 210.88), las 6 políticas para México, la página de contacto, los menús por defecto de Shopify y la configuración de pagos, envíos y mercados. Tema publicado sin cambios.
- Curso Dropshipping Gratis: `quitar_de_tienda` con los 5 productos que tenían ID de catálogo. AutoDS sigue listando los 9 productos borrados (los tiene que borrar el propietario en AutoDS).
- Portada en vivo después del borrado: estado 200, sin productos de ejemplo; las secciones de categorías y destacados quedan vacías y no se muestran.
- Evidencia de que AutoDS sobrescribe precios: el cuello pasó de 243.00 a 240.71 sin intervención (dato del 2026-12-05).
- Reloj (datos del proveedor): marca SYNOKE, digital, 1 color (negro), resistente al agua 5 bar, alarma, 12/24 h, cronómetro, luz, fecha; correa de PU o acero inoxidable de 24 cm; caja de 31.1 mm, 28.2 g; sin caja. Hay 16 imágenes del proveedor en la descripción. El costo no se conoce.
- Siguiente fase propuesta (sin empezar hasta que el propietario lo indique): tema nuevo de un solo producto en un tema aparte sin publicar, ficha del reloj en español y estrategia de precio con el costo real.

## Tienda nueva del reloj (2026-12-05)
- Decisión del propietario: 1 reloj a $372 y 2 a $699 (ahorro real de $45 frente a 2 × $372). Costo informado: 6.09 USD con envío (~122 MXN a 20 MXN/USD). Margen estimado: ~140 MXN (1 reloj) y ~246 MXN (2), después de IVA, comisión e impuesto de importación del peor caso.
- Producto (Admin API): «Reloj digital deportivo resistente al agua», `reloj-digital-deportivo` (301 desde la URL de AutoDS), color «Negro», precio 372.00 sin precio comparativo, descripción en español solo con datos del proveedor (5 bar con sus límites, «se envía sin caja»), 7 textos alternativos y SEO. Se quitaron las 16 imágenes enlazadas al servidor del proveedor.
- Tema: nuevo snippet `gadazor-bundle.liquid` (radios `name="quantity"` asociados con `form` al formulario nativo; funciona sin JS; se oculta si `bundle_price` está vacío o no supone ahorro) y bloque `gz_bundle` en `main-product` y `featured-product`. Opción `gz_heading_tag` (H1/H2) en el bloque de título de `featured-product`. Estilos en `gadazor.css`. Traducciones en `scripts/locales` y sincronizadas.
- Plantillas: `index.json` como portada de un solo producto (producto con selector de paquete, franja de envío, devoluciones y pago, 4 funciones, editorial de la oferta y 7 preguntas frecuentes); `product.json` (selector de paquete en lugar del de cantidad, sin «También te puede interesar»); `page.faq.json` con las preguntas del reloj; el pie usa `gadazor-principal`. Botones de pago acelerado desactivados para que siempre respeten la cantidad elegida.
- Datos: página «Preguntas frecuentes» (`/pages/preguntas-frecuentes`, plantilla `faq`); menús `gadazor-principal` (Inicio, Reloj, Preguntas frecuentes, Contacto) y `gadazor-ayuda` (Preguntas frecuentes, Contacto).
- Validación: `validate_theme.py` OK; Theme Check 0 errores (9 avisos heredados de Dawn).
- Tema nuevo **sin publicar** «GADAZOR reloj» #190631936134 (`theme push --unpublished`). El tema publicado #190503485574 no se tocó; el repositorio ahora corresponde al tema nuevo.
- Vista previa (Playwright + axe, 390 y 1440 px): portada, ficha, preguntas frecuentes y contacto con estado 200, un solo H1, axe 0, 0 errores de JS, sin desbordamiento ni texto en inglés. Flujo: elegir «2 relojes» → carrito con cantidad 2 (744 MXN, porque el descuento todavía no existe).
- Pendiente para publicar: descuento automático «2 relojes por $699» (falta crearlo; sin él, el carrito cobra $744), revisión del propietario, precio 372 en AutoDS y un pedido de prueba de 2 unidades.

## Descuento automático «2 relojes por $699» (2026-12-06)
- OAuth ampliado con `read_discounts` y `write_discounts` a petición del propietario («Créalo tú»).
- Descuentos existentes: 4 automáticos antiguos caducados (packs de otra configuración, sin efecto) y el código de prueba del 100 % con su límite de 3 usos agotado.
- Creado `discountAutomaticBasicCreate`: «2 relojes por $699», monto fijo de 45 MXN **una vez por pedido** (`appliesOnEachItem: false`), mínimo 2 unidades, solo el reloj, combinable únicamente con descuentos de envío. Copia en `private/descuento-2-relojes-2026-12-06.json`.
- Verificado en el carrito del tema sin publicar #190631936134: 1 reloj → 372; 2 → 744 − 45 = **699** (línea «2 relojes por $699» en la página del carrito); 3 → 1071. Selector «1» y «2» desde la ficha, carrito con axe 0 y sin desbordamiento. El descuento también aplica en el tema publicado.
- B-33 resuelto. Siguen pendientes: revisión del propietario, permiso para publicar, ajustes en AutoDS y pedido de prueba de 2 unidades (el código de prueba anterior ya no tiene usos).

## Ajustes del propietario en AutoDS y comprobación (2026-12-06)
- El propietario puso el reloj a 372 en AutoDS, cambió el título a español, desactivó la actualización automática de precio y borró la botella de AutoDS. AutoDS ya muestra un solo producto: «Reloj digital deportivo resistente al agua», 372.
- Panel del curso actualizado (`marcar_en_tienda` y `quitar_de_tienda` con solo el reloj). Antes de los cambios se guardó una copia del reloj en `private/reloj-antes-de-autods-2026-12-06.json`.
- Al guardar, AutoDS cambió el valor de la opción Color de «Negro» a «Black» y el precio tachado a 0.00. Se restauró «Negro» con `productOptionUpdate` y se dejó el precio tachado vacío. La variante mantiene el mismo ID, así que el enlace con AutoDS no cambia. Título, descripción, SEO y las 7 fotos quedaron iguales a la copia.
- Comprobado en la vista previa: H1 correcto, selector «Color Negro», sin «Black», y bloque de 2 relojes a $699. La prueba automática del carrito se detuvo por la verificación anti-robots de Shopify. El descuento sigue activo por Admin API: mínimo 2 unidades, $45 una vez por pedido, solo el reloj.
- Riesgo: si AutoDS vuelve a sincronizar variantes, puede volver a escribir «Black». Se recomendó renombrar también la variante en AutoDS.

## Código de un solo uso para el pedido de prueba de 2 relojes (2026-12-06)
- A petición del propietario (opción A), se creó con `discountCodeBasicCreate` un código del 100 % solo para el reloj: límite total de 1 uso, una vez por cliente, caduca a los 7 días y no se combina con otros descuentos de producto ni de pedido. El nombre del código y su ID están en `private/codigo-prueba-2-relojes-2026-12-06.json`; no se versionan.
- El pedido de prueba sirve para comprobar que AutoDS compra 2 unidades en un mismo pedido. En Shopify no se debe pulsar «Solicitar preparación» (B-22).

## Pedido de prueba #1006 (2026-12-06)
- Pedido de 2 relojes (Negro) con el código de un solo uso: total $0 y descuento de 744. Preparación asignada a la ubicación de AutoDS y sin solicitar (correcto).
- Los pedidos #1002 a #1005 aparecen cancelados y archivados por AutoDS (00:39 UTC).
- Vigilancia de 17 minutos, consultando cada minuto: no hubo ningún evento de AutoDS en el #1006. `autods_arreglar_pedidos` no muestra ningún pedido en error y el saldo sigue en 15 USD, es decir, todavía no se ha comprado al proveedor. Causa probable: pedidos automáticos desactivados o un retraso configurado en AutoDS. Se pidió al propietario que revise el estado del #1006 en AutoDS.
- Nueva revisión (01:20 UTC): AutoDS marcó los 2 artículos del #1006 como **en espera**. `autods_arreglar_pedidos` devuelve el error «The system failed to processed since the order needs custom information». No se cobró nada: saldo de 15 USD.
- Causa: México exige el número fiscal del destinatario (RFC o CURP) en los envíos importados desde 2025. El Admin API muestra que ningún pedido (#1001–#1006) tiene `localizedFields`, es decir, el checkout no lo pide. Shopify añadió el campo «RFC» en «Información adicional» del checkout y del pedido; su ayuda lo describe como acceso anticipado y no obligatorio.
- Acción del propietario: introducir su propia CURP o RFC en el pedido #1006, en AutoDS o en «Información adicional» del pedido en Shopify, y relanzarlo. No debe compartir el dato en el chat ni en el repositorio. Nuevo bloqueador B-35.
- Respuesta del soporte de AutoDS (según el propietario): AutoDS no tiene ningún campo para el RFC o la CURP y no los envía al proveedor. Para estos pedidos hay que pedir el dato al comprador y comprar a mano en la web del proveedor. La ficha de AutoDS confirma que el reloj sale del almacén CN (14 días, envío 0, costo 6.09 USD).
- El propietario no encontró en Shopify el campo «RFC» del checkout. Decisión del propietario: cancelar el #1006. No tengo `write_orders`, así que se le dieron los pasos para cancelarlo en Shopify.

## Impuestos de aduana del reloj (2026-12-06)
- Regla (fuentes secundarias de 2026; falta confirmarla en el DOF/RGCE): tasa global del 33.5 % para paquetería y mensajería desde países sin tratado (China), vigente desde el 15-08-2025, sin monto exento. La plataforma del proveedor la cobra en su checkout al comprar y exige el RFC o la CURP del destinatario.
- Costo real por reloj al comprar: 6.09 × 1.335 = **8.13 USD** (2 relojes: 16.26 USD). El saldo de AutoDS (15 USD) no alcanza para un pedido de 2.
- Con 20 MXN/USD, IVA del 16 % incluido en el precio y comisión estimada de 4 % + $3:
  - 1 reloj a $372: IVA 51.31, comisión 17.88, producto 121.80, impuesto de importación 40.80 → **neto 140.21**.
  - 2 relojes a $699: IVA 96.41, comisión 30.96, producto 243.60, impuesto de importación 81.61 → **neto 246.42**.
  - Coincide con la estimación del peor caso que ya se usó para fijar el precio.

## Búsqueda de un reloj con almacén en México (2026-12-06)
- El propietario lo pidió. AutoDS está conectado (`autods_mis_tiendas`: tienda MXN con 1 producto), pero `autods_buscar_ganadores` devolvió una lista vacía con todas las búsquedas probadas, incluida una sin filtro, así que no se pudo filtrar por almacén con las herramientas.
- Según la ayuda de AutoDS, su Marketplace filtra por «Ships from» y los proveedores privados pueden tener almacén fuera de China. Se pidió al propietario que filtre «Ships from: Mexico» y comparta los enlaces o IDs. Se evaluarán con `autods_ver_producto` (almacén, costo, días) y con el cálculo de margen sin la tasa global del 33.5 %.

## Segundo pedido de prueba: 1 reloj (2026-12-06)
- El propietario canceló el #1006 a las 01:53 UTC. El código de 2 relojes ya está usado (1/1).
- A petición del propietario se creó otro código del 100 % de un solo uso, solo para el reloj, que caduca a los 7 días (detalle en `private/codigo-prueba-1-reloj-2026-12-06.json`).
- Aviso dado al propietario: lo previsible es que AutoDS vuelva a fallar por la falta de RFC o CURP, porque el error no depende de la cantidad. La prueba sirve para confirmarlo con 1 unidad.

## RFC o CURP en el checkout (2026-12-06)
- El propietario marcó en Shopify un campo como obligatorio. Checkout real comprobado con Playwright (1 reloj, sin pedido): el campo obligatorio es **«Empresa»** (`company`, required) de la dirección de entrega. No aparece ningún campo «RFC». Con esa etiqueta el cliente no sabría qué escribir.
- Solución propuesta: cambiar el texto de «Empresa» por «RFC o CURP» en el contenido del tema publicado (Checkout y sistema). Lo hace el propietario, porque el checkout usa las traducciones del tema publicado y no se toca el tema activo sin permiso. Al publicar el tema nuevo hay que llevar esa traducción.
- Tema sin publicar #190631936134: bloque `rfc` («Al pagar te pediremos tu RFC o CURP…») debajo del envío en `index.json` y `product.json`, y pregunta `q_rfc` en `index.json` y `page.faq.json` enlazada al aviso de privacidad. `validate_theme.py` OK; `theme push --only` de las 3 plantillas sin incidencias. Vista previa a 390 px: aviso y pregunta visibles, 1 H1, sin desbordamiento, 0 errores de JS.
- Límite: AutoDS no envía ese dato al proveedor, así que cada pedido se compra a mano con el RFC o la CURP que aparece en la dirección del pedido. El aviso de privacidad debe mencionar este dato; se necesita permiso del propietario para editar la política.

## Aviso de privacidad: RFC o CURP para la aduana (2026-12-06)
- Con permiso explícito del propietario, `shopPolicyUpdate` (PRIVACY_POLICY), con una copia previa en `private/politicas-antes-rfc-2026-12-06.json`.
- Cambios:
  - Sección 2: «Trámite de aduana: tu RFC o tu CURP…».
  - Sección 3: nueva finalidad necesaria, el trámite de importación.
  - Sección 4: el proveedor recibe el RFC o la CURP solo cuando hace falta para la aduana; «Empresas de paquetería y agentes aduanales».
  - Fecha de actualización: 6 de diciembre de 2026.
- El resto del aviso no cambió. `/policies/privacy-policy` responde 200 y muestra los 4 cambios.
- `docs/POLITICAS_MEXICO_BORRADOR.md` sincronizado (finalidades renumeradas 1–7).

## Etiqueta «RFC o CURP» en el checkout (2026-12-06)
- El propietario pidió hacerlo («Hazlo tú») y dio permiso explícito para cambiar el tema publicado. OAuth ampliado con `read_translations`, `write_translations` y `read_themes`.
- Los textos del checkout no están en los archivos del tema: son contenido traducible del recurso `OnlineStoreTheme`, con el inglés como origen y la traducción `es`.
- `translationsRegister` en el locale `es` del tema publicado #190503485574, con solo 4 claves:
  - `shopify.checkout.contact.company_label` → «RFC o CURP»;
  - `optional_company_label` → «RFC o CURP (opcional)»;
  - `field_errors.address_company_blank` → «Escribe tu RFC o CURP: la aduana de México lo exige para entregar tu pedido»;
  - `payment_errors.shipping_company_required_error`.
- Valores anteriores en `private/checkout-etiqueta-rfc-2026-12-06.json`. Las mismas 4 traducciones se registraron en el tema sin publicar #190631936134.
- Verificado en el checkout real a 390 px, sin hacer pedido: el campo `company` muestra «RFC o CURP» como etiqueta y placeholder, y es obligatorio. El mensaje de error solo aparece al enviar el formulario y no se probó, para no crear un pedido.

## Pedido de prueba #1007: 1 reloj con CURP (2026-12-06)
- Pedido #1007 a las 03:33 UTC: 1 reloj, código de un solo uso y total $0. En la dirección de entrega, el campo `company` («RFC o CURP») trae una CURP de 18 caracteres con formato válido (no se muestra ni se guarda). Preparación asignada a AutoDS y sin solicitar.
- Vigilancia de 1 hora, consultando cada 2 minutos hasta las 04:35 UTC: AutoDS no registró ningún evento en Shopify. `autods_arreglar_pedidos` no muestra el #1007 en error (solo el #1006, ya cancelado) y el saldo sigue en 15 USD.
- Se pidió al propietario el estado del #1007 en AutoDS y se le indicó que no pulse «Order» o «Buy» todavía. Lo previsible es la compra manual con la CURP.

## Proveedores con envío desde México en AutoDS (2026-12-06)
- El propietario decidió no comprar a mano el #1007 y buscar proveedores compatibles con AutoDS que envíen desde México. El #1007 queda pendiente de que el propietario lo cancele.
- Ayuda oficial de AutoDS («Supported suppliers for product uploads», leída completa; FBA y Supplier Settings, leídas en parte): ningún proveedor tiene México entre sus regiones de almacén. Las regiones más cercanas son Estados Unidos y Canadá (CJ, AliExpress, Amazon US, Walmart, etc.). Los Private Suppliers del Marketplace son «Worldwide»: su almacén depende de cada proveedor y no hay ninguno en México confirmado. Mercado Libre y Amazon México no son proveedores en AutoDS. La búsqueda del catálogo por herramienta sigue devolviendo vacío.
- Opciones presentadas al propietario: filtrar el Marketplace por «Ships from: Mexico»; un proveedor con almacén en EE. UU. que envíe a México (el requisito de RFC y el impuesto no están verificados para ese origen); o un proveedor mexicano fuera de AutoDS.

## Proveedores mexicanos fuera de AutoDS (2026-12-06, investigación)
- Hay muy pocos proveedores de dropshipping con inventario en México. Una guía de 2026 lo resume así: «there are almost no dropshipping suppliers that ship directly from Mexico».
- **Dropi México** (dropi.co/mx): es la opción principal con inventario local. Según su web oficial, entrega en 24–72 h y es gratis empezar: solo se paga por lo despachado. Su modelo es la contraentrega (la paquetería cobra al cliente y Dropi liquida al vendedor). Datos de fuentes de afiliados, contradictorios: comisión de 0–5 %, flete de 80–200 MXN, RFC activo necesario para cobrar, y conexión con Shopify mediante la app de terceros «Dropify PRO». No está confirmado que acepte pedidos ya pagados con tarjeta ni que tenga relojes.
- Otras opciones: Cubbo (3PL en México, entrega en 1–3 días; requiere comprar inventario y no es dropshipping) y Printful (planta en Tijuana, solo impresión bajo demanda; no sirve para relojes). Syncee, CJ, HyperSKU y AliExpress envían desde fuera de México.
- Implicaciones de la contraentrega para la tienda: método de pago manual en Shopify (cambio de pagos, que requiere permiso), confirmación de pedidos y riesgo de devoluciones. Pendiente: que el propietario se registre en Dropi y busque relojes; después se recalcula el margen.

## Candidato de Dropi: «Edición Limitada Reloj Deportivo» (2026-12-06)
- Datos de la captura del propietario (el enlace de Dropi exige sesión): ID 22431, SKU 39484, producto simple. Precio del proveedor $110 MXN y sugerido $400. Disponible en Tultepec; bodega del vendedor en Naucalpan de Juárez. Stock: 23. Sin descripción. Pestañas «Garantías» y «Recursos adicionales» sin revisar.
- En la foto se ve un reloj analógico-digital negro y dorado con «SPORT WATCH» y «WR 30M», es decir, 3 bar: menos que los 5 bar del reloj actual. No se ve ninguna marca registrada. Es un producto distinto al reloj actual.
- Margen estimado (IVA del 16 % incluido en el precio, comisión de Dropi del 5 % sin confirmar, flete desconocido):
  - $372 por 1 → neto 72 / 42 / −8 con un flete de 120 / 150 / 200.
  - $699 por 2 → neto 228 / 198 / 148.
  - $449 por 1 → neto 135 / 105 / 55.
  - $799 por 2 → neto 309 / 279 / 229.
  - Con la contraentrega hay que añadir el costo de los pedidos no entregados.
- Faltan: el flete real, la comisión, si admite pago anticipado, las especificaciones, la garantía, los recursos (fotos y vídeos con permiso de uso) y la reposición de stock.

## Candidato de Dropi: «Smartwatch Reloj Inteligente Z69 Ultra» (2026-12-06)
- Datos de la captura y del texto del vendedor (CAFAGO): producto con variantes. Negro: 28 en stock; verde: 20; naranja: agotado. Precio del proveedor $100 y sugerido $499. Disponible en Apodaca; bodega en Naucalpan de Juárez. Pantalla de 2.08", IP67, carga inalámbrica y 2 correas (silicona y nailon). Caja con reloj, base de carga y manual.
- Riesgos:
  - Diseño muy parecido a un reloj de marca conocida (caja, correa y botón naranja). No se debe usar ninguna marca ajena ni la comparación «tipo…», y conviene quitar «Ultra» del título.
  - Funciones que no se pueden anunciar: glucosa en sangre (afirmación médica), pagos Alipay/WeChat y Douyin (no aplican en México), y GPS y NFC sin verificar.
  - En la electrónica se esperan más devoluciones (conexión con la app). Falta saber qué app usa y su compatibilidad.
- Margen estimado (IVA del 16 % incluido, comisión del 5 % sin confirmar, flete de 120/150/200):
  - $499 por 1 → 185/155/105.
  - $549 por 1 → 226/196/146.
  - $899 por 2 → 410/380/330.
  - $949 por 2 → 451/421/371.
- Garantías del vendedor del Z69 en Dropi: 10 días para producto incompleto, mal funcionamiento, roto o diferente. No hay recursos adicionales: ni fotos ni vídeos autorizados.
- La política de la tienda ofrece 14 días naturales para devoluciones, y la LFPC (art. 77, reforma publicada en el DOF el 11-01-2018 según fuentes secundarias) fija una garantía mínima de 90 días desde la entrega. Los defectos del día 11 al 90 los asumiría el propietario (unos $250 por reposición: producto y flete). Falta confirmarlo con un asesor y valorar ajustar las políticas, con permiso.
- Recomendación: pedir una muestra en Dropi para comprobar la calidad, la app, el GPS y el NFC, y hacer fotos y vídeos propios; pedir al vendedor permiso para usar sus imágenes.
