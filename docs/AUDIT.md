# GADAZOR — Auditoría de SEO, rendimiento y accesibilidad

> Fase 09 · 2026-12-02 · Tema «GADAZOR dev» (#190503485574, no publicado) en `gadazor.myshopify.com`, vía `?preview_theme_id`.
> Todo lo de este documento son **datos de laboratorio**. No hay datos de campo: la tienda no está publicada con este tema, así que no existen datos de usuarios reales (CrUX o el informe de rendimiento web de Shopify). **INP no se ha medido** porque solo existe con interacciones reales.

## 1. Configuración de medición

| Parámetro | Valor |
|---|---|
| Herramienta | Lighthouse 13.6.0 (`devDependency` exacta), `tools/preview/lighthouse.mjs` |
| Navegador | Chrome for Testing 158 (`/opt/pw-browsers`), headless, a través del proxy del entorno |
| Dispositivo | Móvil por defecto de Lighthouse: Moto G Power emulado, red 4G lenta y CPU ×4 **simuladas** |
| Ejecuciones | 2 por URL; se informa la **mediana** y el detalle de cada ejecución |
| URL | `https://gadazor.myshopify.com{ruta}?preview_theme_id=190503485574` |
| Resultados | `reports/lighthouse/antes/summary.json`, `reports/lighthouse/despues/summary.json` |

### Sesgos conocidos de la preview (no existen en la tienda publicada)
- **Redirección de ~0,8–1 s**: Shopify redirige la URL con `preview_theme_id` antes de servir la página, y el LCP medido la incluye.
- **Barra de previsualización** (`#PBarNextFrame`): único fallo de accesibilidad de Lighthouse (`frame-title`) y peticiones extra.
- **Variación alta entre ejecuciones**: el mismo código dio 78 y 93 en el producto «antes». Diferencias de ±5 puntos son ruido de laboratorio.

## 2. Lighthouse móvil: antes y después

| Página | Rendimiento | Accesibilidad | Buenas prácticas | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| Portada | 91 → **96** | 97 → 97 | 73 → **77** | 92 → 92 | 1,56 → **1,30 s** | 0 → 0 | 508 → 308 ms |
| Catálogo | 92 → 87 | 97 → 97 | 73 → **77** | 92 → 92 | 2,94 → 2,81 s | 0 → 0 | 384 → 393 ms |
| Producto | 93 → 92 | 97 → 97 | 73 → **77** | 100 → 100 | 3,73 → **2,76 s** | 0 → 0 | 320 → 497 ms |
| Búsqueda | 92 → 88 | 97 → 97 | 73 → **77** | 61 → 61 | 2,55 → 1,93 s | 0 → 0 | 375 → 511 ms |
| Contacto | 91 → 89 | 97 → 97 | 73 → 73 | 92 → 92 | 1,37 → 1,33 s | 0 → 0 | 451 → 430 ms |

Ejecuciones individuales (rendimiento / TBT):

| Página | Antes | Después |
|---|---|---|
| Portada | 85/508, 91/294 | 92/308, 96/168 |
| Catálogo | 81/384, 92/237 | 83/393, 87/330 |
| Producto | 78/320, 93/172 | 92/126, 84/497 |
| Búsqueda | 92/236, 86/375 | 83/511, 88/375 |
| Contacto | 91/293, 87/451 | 88/430, 89/369 |

### Lectura honesta
- **Objetivos orientativos**: rendimiento ≥ 85 se cumple en la mediana de las 5 páginas; accesibilidad ≥ 95 → 97, y el único fallo es la barra de preview; CLS ≤ 0,1 → **0** en todas; LCP ≤ 2,5 s → portada, búsqueda y contacto sí; producto y catálogo superan 2,5 s **con ~1 s de redirección de la preview incluido**.
- **Mejoras atribuibles al tema**: LCP del producto −0,97 s (`fetchpriority="high"` en la imagen destacada) y buenas prácticas +4 (sin 404 de `/favicon.ico`).
- Las bajadas en catálogo, búsqueda y contacto están dentro de la variación medida. En esas páginas no hubo cambios en la fase 09.
- **El coste de JavaScript lo dominan scripts de Shopify**: píxeles (`/cdn/wpm/…`), `shopify-perf-kit`, `account.js` y Shop Pay. Ningún asset del tema aparece entre los mayores consumidores de CPU.

## 3. Correcciones de la fase 09

| Defecto medido | Corrección | Archivo |
|---|---|---|
| Lighthouse: «fetchpriority=high should be applied» en el LCP del producto | `fetch_priority: 'high'` solo para la imagen destacada; el resto `auto` | `snippets/product-media-gallery.liquid`, `snippets/product-thumbnail.liquid` (Dawn) |
| `GET /favicon.ico` → 404 (consola y buenas prácticas) | Favicon provisional SVG si no se ha subido uno | `assets/gadazor-favicon.svg`, `layout/theme.liquid`, `layout/password.liquid` |
| Anillo de foco del botón de zoom de la galería al 50 % de opacidad (inconsistente con el resto) | Anillo opaco con el color del esquema | `assets/gadazor.css` §16 |

Correcciones de accesibilidad de fases anteriores medidas aquí: foco invisible en esquemas oscuros (fase 02), campo de cantidad sin nombre (fase 06) y contraste del precio tachado del carrito (fase 07).

## 4. SEO y estructura (8 páginas reales, `tools/preview/check-seo.mjs`)

| Comprobación | Resultado |
|---|---|
| Un H1 por página | ✅ 8/8 (portada: hero; páginas: título; producto: nombre) |
| Saltos de nivel en encabezados | ✅ 0 |
| Imágenes sin atributo `alt` | ✅ 0 |
| Enlaces sin nombre accesible (axe `link-name`) | ✅ 0 |
| `canonical_url` (nativo de Dawn) | ✅ 8/8 |
| `lang` | ✅ `es` |
| JSON-LD | ✅ `Organization` en todas, `WebSite` en la portada, `ProductGroup` (filtro `structured_data` de Shopify) en el producto. **Sin duplicados ni valoraciones**. No se añade `BreadcrumbList`: el tema no tiene migas de pan visibles y los productos no tienen una colección canónica |
| Búsqueda | No indexable (Shopify la excluye); no se manipula |
| **Meta description** | ⚠️ Falta en 7 de 8 páginas: portada, colecciones y páginas no tienen descripción en el Admin. El producto sí (sale de su descripción) |
| **Imagen Open Graph** | ⚠️ Falta en las páginas sin imagen propia: no hay imagen para redes sociales en Tienda online › Preferencias |

### Recomendaciones de SEO editorial (sin keyword stuffing)
- **Títulos de producto**: nombre natural es-MX + rasgo principal verificable (p. ej. «Rodillera de compresión con correas ajustables»). Sin repetir palabras clave ni usar mayúsculas de reclamo.
- **Descripciones SEO** (Admin › producto › «Publicación en motores de búsqueda»): una por producto y colección, de 120–155 caracteres, únicas y sin promesas.
- **Colecciones**: una descripción breve y real por colección (también aparece en el encabezado de colección).
- **Texto alternativo**: describir la foto («Botella de agua para muñeca en color negro, vista lateral»), no repetir el título.
- **Portada**: título y meta description de la tienda en Tienda online › Preferencias.
- **URLs**: mantener los handles en español (`rodillera-compresion-correas`). Si se cambian, Shopify ofrece crear la redirección.

## 5. Accesibilidad y robustez (`tools/preview/check-a11y.mjs`, Shopify real)

| Prueba | Resultado |
|---|---|
| 360, 768 y 1024 px × portada, catálogo, producto y contacto | ✅ 12/12 sin scroll horizontal, axe 0 (WCAG 2.0/2.1/2.2 A-AA) |
| 390 y 1440 px | ✅ en las fases 03–08 (navegación, portada, catálogo, producto, carrito y páginas) |
| Zoom 200 % (1280 px → 640 px CSS) | ✅ 4/4: sin desbordamiento, contenido sin cortar, menú accesible |
| Recorrido con Tab (44 paradas) en portada y producto | ✅ foco visible en todas. El botón de Shop Pay (`shop-pay-wallet-button`, Shadow DOM cerrado de Shopify) no se puede inspeccionar |
| Sin JavaScript | ✅ portada (contenido, CTA, menú), catálogo (productos y enlaces) y producto (selector y botón; añadir lleva a `/cart`, fase 07) |
| `prefers-reduced-motion` | ✅ transiciones a 0 s (fase 02) |
| Contraste AA | ✅ axe sin violaciones de `color-contrast` |
| Lector de pantalla real | ❌ No disponible en este entorno (no hay NVDA, JAWS ni VoiceOver). Se verificaron nombres accesibles, roles, regiones vivas y `aria-expanded` con axe y Playwright |

### Limitaciones de las herramientas detectadas y corregidas durante la auditoría
- Falsos positivos de mi detector: contenido de cajones cerrados al 200 %; anillos de Dawn dibujados en `::after` de botones de tamaño 0; foco dentro de componentes de Shopify con Shadow DOM.
- Sin JavaScript, `addStyleTag` de Playwright bloquea la página: se omite en ese modo.

## 6. Defectos restantes

| Defecto | Origen | Acción |
|---|---|---|
| Meta description e imagen social ausentes | Admin | Propietario: Preferencias, colecciones y páginas (I-25) |
| LCP del producto/catálogo > 2,5 s en laboratorio | Redirección de la preview (~1 s) + red simulada | Re-medir en la tienda publicada y con datos de campo |
| Cookies de terceros, CSP de `shop.app`, 403/404 de `shop.app/pay/hop` | Shop Pay / «Seguir en Shop» (Shopify) | Fuera del tema. «Seguir en Shop» se puede desactivar en el pie de página si se prefiere |
| JavaScript sin usar (píxeles, Shop Pay) | Shopify | Fuera del tema |
| INP y datos de campo | No disponibles antes de publicar | Revisar en Shopify › Análisis › Rendimiento web tras el lanzamiento |

## 7. Comandos

```bash
npm run theme:compare
```
```bash
node tools/preview/lighthouse.mjs despues 2
```
```bash
node tools/preview/check-seo.mjs
```
```bash
node tools/preview/check-a11y.mjs
```
