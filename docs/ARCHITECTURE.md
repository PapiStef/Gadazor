# GADAZOR — Arquitectura del proyecto

> Última actualización: fase 10 (2026-12-02). Fuente de verdad de las reglas: `CLAUDE.md`.

## 1. Resumen

| Elemento | Decisión |
|---|---|
| Plataforma | Shopify Online Store 2.0 (Liquid + JSON templates + CSS/JS nativos) |
| Base | **Dawn 16.2.0 oficial** — `github.com/Shopify/dawn`, etiqueta `v16.2.0`, commit `5b0862a30e0f4dd4663d685815b02192263d2efe` (2026-11-16) |
| Tema en el repo | `theme/` (es lo único que se sube a Shopify) |
| Herramientas | Shopify CLI 5.1.0 como dependencia **local** (`node_modules/`, no global). Node 22.23, npm 10.9, Git 2.43, Python 3.13 |
| Control de versiones | GitHub `PapiStef/Gadazor`. `main` = Dawn intacto; `gadazor/desarrollo` = trabajo de GADAZOR (se sube al final de cada fase) |
| Tienda | `h7d6-r18mgk-nt.myshopify.com` (dato de la cuenta del curso, no verificado vía CLI). **Sin sesión de Shopify CLI** |
| Idioma / mercado | `es` (español neutro Latinoamérica) / México / MXN — la moneda se configura en Shopify, nunca en el tema |
| Excluido | React/headless, checkout propio, apps, scripts externos, cambios en el tema publicado |

## 2. Árbol real del proyecto

```
gadazor/                          ← raíz del proyecto · repo https://github.com/PapiStef/Gadazor
├── CLAUDE.md                     instrucciones permanentes (no editar sin acuerdo)
├── README.md                     cómo trabajar con el proyecto
├── package.json                  scripts npm + @shopify/cli local
├── package-lock.json
├── .gitignore                    excluye node_modules, .shopify/, .env, tokens
├── prompts/                      kit original: README + fases 01–10
├── scripts/
│   ├── theme_check_compare.py    compara Theme Check actual vs baseline
│   ├── gadazor_locales.py        inserta traducciones gadazor.* sin reformatear Dawn
│   ├── validate_theme.py         JSON, claves de traducción e IDs de ajustes
│   └── locales/gadazor.{es,en}.json  textos de traducción de GADAZOR (fuente)
├── tools/preview/                SOLO desarrollo (no se sube a Shopify)
│   ├── render.mjs                renderiza el tema real con LiquidJS + objetos Shopify simulados
│   ├── check.mjs                 Playwright + axe-core: 5 anchos, foco, táctil, reduced motion
│   ├── test-snippets.mjs         pruebas de casos límite de snippets gadazor-*
│   ├── serve.mjs                 servidor estático local
│   ├── check-nav.mjs             39 pruebas de header, menú móvil, búsqueda y footer
│   ├── check-home.mjs            43 pruebas de portada (sin catálogo, editor, catálogo de prueba)
│   ├── check-real.mjs            34 pruebas contra la PREVIEW REAL de Shopify (catálogo, búsqueda, compra rápida)
│   ├── check-pdp.mjs             43 pruebas de ficha de producto contra la PREVIEW REAL
│   ├── check-cart.mjs            pruebas del carrito contra la PREVIEW REAL (hasta el checkout, sin comprar)
│   ├── check-pages.mjs           29 pruebas de páginas de confianza contra la PREVIEW REAL
│   ├── lighthouse.mjs            auditoría Lighthouse móvil (laboratorio) de 5 URLs
│   ├── check-seo.mjs             títulos, H1, encabezados, alt, canonical, OG y JSON-LD
│   └── check-a11y.mjs            anchos intermedios, zoom 200 %, recorrido con Tab y sin JS
├── private/                      NO versionado: CSV de trabajo con datos de proveedor
├── reports/
│   ├── theme-check-baseline.txt  salida legible del baseline (Dawn 16.2.0)
│   ├── theme-check-baseline.json salida JSON del baseline (rutas relativas)
│   └── preview/<plantilla>/      summary.txt + report.json (capturas .png ignoradas en Git)
├── docs/
│   ├── ARCHITECTURE.md           este documento
│   ├── BUILD_STATUS.md           estado por fase, comandos y resultados
│   ├── LAUNCH_BLOCKERS.md        bloqueos para publicar
│   ├── CONTENT_REQUIREMENTS.md   contenido y datos que debe aportar el comerciante
│   ├── DESIGN_SYSTEM.md          tokens, componentes y reglas (fase 02)
│   ├── ADMIN_SETUP.md            configuración en el Admin: menús, políticas, anuncio (fase 03)
│   ├── CATALOG.md                12 artículos, metafields gadazor.*, importación segura (fase 05)
│   ├── MEXICO_LAUNCH.md          requisitos PROFECO, operación y checklist de muestra (fase 08)
│   ├── AUDIT.md                  auditoría SEO, rendimiento y accesibilidad (fase 09)
│   ├── QA_REPORT.md              matriz de QA de prepublicación (fase 10)
│   └── INSTALLATION.md           instalación, configuración y publicación (fase 10)
└── theme/                        tema Shopify (404 archivos, 5,4 MB)
    ├── assets/      191  CSS (65), JS (36), SVG/iconos — Dawn
    ├── config/        2  settings_schema.json (theme_info = GADAZOR), settings_data.json (preset "Dawn")
    ├── layout/        2  theme.liquid, password.liquid
    ├── locales/      92  46 idiomas × (storefront + schema); usamos es.json / es.schema.json
    ├── sections/     49  47 .liquid + header-group.json + footer-group.json
    ├── snippets/     40
    ├── templates/    13  12 JSON + gift_card.liquid
    ├── LICENSE.md, README.md, release-notes.md   (Dawn, se conservan)
```

Archivos de GADAZOR dentro de `theme/` (fase 02): `assets/gadazor.css`, `snippets/gadazor-{wordmark,tag,message,empty-state}.liquid`, `sections/gadazor-style-guide.liquid`, `templates/page.gadazor-guia-estilos.json`.
Archivos de Dawn modificados (cambios mínimos y comentados): `config/settings_schema.json` (theme_info + grupo GADAZOR), `config/settings_data.json` (preset GADAZOR), `layout/theme.liquid` y `layout/password.liquid` (carga de `gadazor.css` + clases en `<body>`), `sections/header.liquid` y `sections/main-password-header.liquid` (wordmark cuando no hay logo), `locales/{es,en.default}{,.schema}.json` (bloques `gadazor`).

## 3. Dónde vive cada componente (plan)

Regla general: **extender Dawn, no reescribirlo**. Las piezas nuevas llevan prefijo `gadazor-` para distinguirlas de las de Dawn y facilitar futuras actualizaciones de la base.

| Componente | Ubicación | Fase |
|---|---|---|
| Tokens de diseño y componentes (✅ fase 02) | **Un solo archivo** `assets/gadazor.css` (tokens + componentes; una petición menos), cargado en ambos layouts tras `base.css`; colores editables como **esquemas de color** de Dawn en `settings_data.json`. Ver `docs/DESIGN_SYSTEM.md` | 02 |
| Etiquetas, mensajes, estados vacíos (✅) | `snippets/gadazor-tag`, `gadazor-message`, `gadazor-empty-state`; cards y precios reutilizan `card-product`, `card-collection`, `price` de Dawn | 02 |
| Wordmark provisional (✅) | `snippets/gadazor-wordmark.liquid`, renderizado por `header.liquid` y `main-password-header.liquid` solo si `settings.logo` está vacío | 02 |
| Guía de estilos QA (✅) | `sections/gadazor-style-guide.liquid` + `templates/page.gadazor-guia-estilos.json` (solo `page`, asignar a página oculta) | 02 |
| Header, menú móvil, búsqueda, carrito (✅) | Dawn (`header.liquid`, `header-drawer`, `header-search`, `cart-icon-bubble`) configurado en `header-group.json` + estilos en `gadazor.css` §10; aviso de error en `predictive-search.js` | 03 |
| Footer (✅) | `footer.liquid` (columnas vacías ocultas, suscripción con consentimiento y requisito de aviso de privacidad) + `footer-group.json`; menús desde Admin (`docs/ADMIN_SETUP.md`) | 03 |
| Homepage (✅) | `templates/index.json`: `gadazor-hero`, `gadazor-info-strip`, `gadazor-categories`, `featured-collection` (Dawn, protegida), `gadazor-editorial`, `gadazor-benefits`, `collapsible-content` (Dawn). Iconos: `snippets/gadazor-icon` | 04 |
| Colección / búsqueda (✅) | Dawn `main-collection-banner`, `main-collection-product-grid`, `facets`, `main-search`, `main-list-collections`; estados vacíos con `gadazor-empty-state`; estilos en `gadazor.css` §13 | 05 |
| Producto (✅) | Dawn `main-product` + bloque `gz_product_info` (`snippets/gadazor-product-info`) + CTA fijo (`snippets/gadazor-sticky-atc`, `assets/gadazor-sticky-atc.js`); botón primario en `buy-buttons`; error de red en `product-form.js` | 06 |
| Carrito (✅) | Cajón y página de Dawn (`cart-drawer`, `main-cart-items`, `main-cart-footer`) con la Ajax Cart API y la Section Rendering API; `cart.js` con líneas por clave, protección frente a carreras y resincronización con el servidor; estilos en `gadazor.css` §15 | 07 |
| Confianza / políticas / contacto (✅) | `gadazor-main-page`, `gadazor-faq`, `gadazor-contact-info` + `contact-form` (Dawn, con consentimiento); plantillas `page.about`, `page.faq`, `page.contact` | 08 |
| Rendimiento / QA / entrega | `docs/QA_REPORT.md`, ajustes de carga | 09–10 |

## 4. Cómo se editará cada tipo de contenido

### Secciones y bloques
- Cada sección nueva incluye `{% schema %}` con `name`/`label` traducibles (`t:`), `presets` para que aparezca en el editor y `disabled_on` cuando corresponda.
- Enlaces a colecciones y productos mediante settings `collection`, `product`, `url` o `link_list`: **nunca handles ni URLs fijas**.
- Bloques opcionales (mensajes de envío, garantía, etc.) se ocultan si el campo está vacío.
- JS por sección encapsulado en custom elements (patrón Dawn) que escuchan `shopify:section:load`/`unload` para el editor de temas.

### Traducciones
- Textos de tienda: `locales/es.json` (idioma de la tienda) **y** `locales/en.default.json` (archivo por defecto obligatorio; evita claves faltantes). Claves nuevas bajo el espacio `gadazor.*`.
- Textos del editor: `locales/es.schema.json` y `locales/en.default.schema.json`.
- Nada de texto visible fijo en Liquid salvo contenido editable por settings.
- Pendiente de verificar en preview: que la tienda tenga `es` como idioma principal y se sirva `es.json` (la cuenta del curso indica `es`, pero no se ha comprobado en Admin).

### Metafields (namespace `gadazor`; definiciones en `docs/CATALOG.md` §4)
Se definen en el Admin, no en el tema, y **solo con aprobación del comerciante**. El tema los leerá en la ficha de producto (fase 06) con `product.metafields.gadazor.*` y ocultará cada bloque vacío. No se duplican datos nativos (peso, SKU, inventario, proveedor).

### Ajustes globales
- `config/settings_schema.json`: se añadirán grupos GADAZOR solo si los de Dawn no bastan (logo, colores, tipografía, redes ya existen).
- `config/settings_data.json`: valores por defecto del preset. **Cuidado**: Shopify sobrescribe este archivo cuando el comerciante edita en el editor; en desarrollo con tienda conectada, usar `shopify theme pull --only config/settings_data.json` antes de editarlo.

## 5. Colecciones (handles propuestos — no verificados en Admin)

| Handle propuesto | Productos previstos | Candidatos en la cuenta del curso |
|---|---|---|
| `entrenamiento-fitness` | guantes de entrenamiento, cinta para cabello | sí (ambos) |
| `soporte-confort` | manga de compresión de rodilla, plantillas de látex | sí (manga ya está en tienda) |
| `tecnologia-deportiva` | reloj inteligente, sensor cardiaco | sí |
| `hidratacion` | botella de muñeca | sí (ya está en tienda) |
| `ciclismo-outdoor` | guante sin dedos, braga deportiva, braga polar | sí |
| `deportes-recreacion` | pelotas de tenis de entrenamiento, balón flotante LED | sí (base de tenis, balón LED) |

El tema **no depende de estos handles**: las secciones reciben la colección por setting. Las colecciones deben crearse en Admin por el comerciante.

## 6. Flujo de trabajo y comandos

```bash
npm install                     # instala Shopify CLI local
npm run theme:check             # Theme Check legible
npx shopify theme check --path theme --output json > reports/theme-check-actual.json
python3 -I scripts/theme_check_compare.py reports/theme-check-baseline.json reports/theme-check-actual.json
```

Con autenticación autorizada (pendiente):
```bash
npx shopify theme list --store h7d6-r18mgk-nt.myshopify.com
npx shopify theme push --path theme --store h7d6-r18mgk-nt.myshopify.com --unpublished --theme "GADAZOR dev"
npx shopify theme dev --path theme --store h7d6-r18mgk-nt.myshopify.com
```
Prohibido sin permiso explícito: `theme publish`, `push` sin `--unpublished`/`--theme <id no publicado>`, `push --live`, `theme delete`.

## 7. Dependencias

| Dependencia | Versión | Ámbito | Motivo |
|---|---|---|---|
| Dawn | 16.2.0 | código del tema | base OS 2.0 oficial |
| @shopify/cli | 5.1.0 (exacta) | dev, local | Theme Check, preview, push a tema no publicado |
| liquidjs | 10.31.0 (exacta) | dev | renderizado local para pruebas |
| axe-core | 4.14.1 (exacta) | dev | auditoría de accesibilidad |
| @fontsource/barlow-condensed, @fontsource/inter | 5.3.0 (exacta) | dev | fuentes en el renderizado local (en la tienda las sirve Shopify) |
| Playwright | 1.63 (preinstalado en el entorno, no en package.json) | dev | navegador para pruebas |
| Python 3 | 3.13 | dev | script de comparación (sin dependencias externas) |

El tema en sí no tiene dependencias de terceros ni scripts externos.

## 8. Riesgos identificados

1. **settings_data.json** se sobrescribe desde el editor: sincronizar antes de editar.
2. **Actualizaciones de Dawn**: al no ser un tema de la Theme Store, no se actualiza solo; el prefijo `gadazor-` y los commits pequeños permiten fusionar versiones futuras desde `main`.
3. **Contenedor efímero**: el repo vive en un contenedor en la nube sin remoto; si no se sube a un repositorio Git, el trabajo se pierde al reciclarse.
4. **Advertencias heredadas** de Dawn (9) en el baseline; no se corregirán salvo que se toque esos archivos.
6. **Renderizado local ≠ Shopify**: `tools/preview` emula filtros y objetos; sirve para CSS/marcado/accesibilidad, no para validar lógica de Shopify (variantes, carrito, apps).
7. **Cambios en archivos de Dawn**: localizados y documentados arriba; revisar en cada actualización de la base.
5. **Datos de plataforma no verificados** (precios sugeridos, «envío gratis», días de envío) provienen de la cuenta del curso; no se usan en el tema hasta que el comerciante los confirme.
