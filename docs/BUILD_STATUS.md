# GADAZOR — Estado de construcción

| Fase | Estado | Fecha |
|---|---|---|
| 01 — Inicialización y arquitectura | ✅ Completada (local, sin conexión a Shopify) | 2026-12-01 |
| 02 — Sistema visual y componentes | ✅ Completada (local; preview real pendiente) | 2026-12-01 |
| 03 — Navegación, header y footer | ✅ Completada en local (preview real: ver «Conexión Shopify») | 2026-12-01 |
| 04 — Homepage | ⏸ Pendiente de autorización del usuario | — |
| 05 — Catálogo | Pendiente | — |
| 06 — Producto | Pendiente | — |
| 07 — Carrito | Pendiente | — |
| 08 — Confianza | Pendiente | — |
| 09 — Rendimiento | Pendiente | — |
| 10 — Entrega | Pendiente | — |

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

## Conexión Shopify y repositorio remoto

| Elemento | Estado (2026-12-01) |
|---|---|
| Autorización del usuario | ✅ Concedida para conectar con Shopify y subir a su repositorio Git |
| Login Shopify CLI (código de dispositivo) | ⏳ Esperando confirmación del usuario en accounts.shopify.com. No hay sesión guardada |
| Tema de desarrollo | Pendiente. Plan: `shopify theme push --unpublished --theme "GADAZOR dev"` (crea un tema NUEVO no publicado; el tema activo no se toca) |
| Repositorio GitHub | ⛔ Bloqueado: la sesión no tiene cuenta de GitHub conectada (token no válido) y falta el nombre `usuario/repositorio`. El trabajo solo está en Git local (rama `gadazor/desarrollo`) |
