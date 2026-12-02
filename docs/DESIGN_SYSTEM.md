# GADAZOR — Sistema de diseño

> Fase 02 · 2026-12-01 · Implementación: `theme/assets/gadazor.css` + snippets `gadazor-*` sobre Dawn 16.2.0.
> Página de revisión: plantilla `page.gadazor-guia-estilos` (asignar solo a una página oculta).

## 1. Principios

1. **Extender Dawn, no reescribirlo.** Los componentes usan las variables de esquema de Dawn (`--color-foreground`, `--color-button`…). Si el comerciante cambia un esquema de color en el editor, todo se adapta.
2. **Ámbito controlado.** Las clases nuevas llevan prefijo `gz-`. Los ajustes sobre clases de Dawn se limitan a `body.gadazor`. Cuando una regla podría chocar con variantes de Dawn, se usa `:where()` (especificidad 0).
3. **Veracidad visual.** No hay badges de urgencia ni de escasez. Las etiquetas (`gz-tag`) son solo informativas, y los badges de oferta/agotado de Dawn aparecen únicamente con datos reales (`compare_at_price`, `available`).
4. **Accesible por defecto.** Contraste AA, foco visible en cualquier esquema, áreas táctiles de 44 px y `prefers-reduced-motion`.

## 2. Color

### Paleta de marca (fija, en `:root` como canales RGB)

| Token | Hex | Uso |
|---|---|---|
| `--gz-carbon` | #101214 | Fondos oscuros, texto principal, texto sobre Volt |
| `--gz-volt` | #C8FA32 | Acento y botón primario. **Nunca como texto sobre fondo claro** (1,22:1) |
| `--gz-white` | #FFFFFF | Fondo principal, texto sobre oscuro |
| `--gz-silver` | #E9ECEF | Fondos secundarios, separadores |
| `--gz-graphite` | #30343A | Footer, superficies oscuras secundarias |
| `--gz-error` | #C4161C | Acento de mensajes de error (6,04:1 sobre blanco) |
| `--gz-success` | #0B7A43 | Acento de éxito (5,41:1) |
| `--gz-warning` | #A15C00 | Acento de aviso (5,19:1) |

Uso en CSS: `rgb(var(--gz-volt))` o `rgba(var(--gz-carbon), 0.1)`.

### Esquemas de color editables (Configuración del tema › Colores)

| Esquema | Fondo | Texto | Botón / etiqueta | Secundario | Uso previsto |
|---|---|---|---|---|---|
| `scheme-1` Claro | Blanco | Carbon | Volt / Carbon | Carbon | Contenido general, cards |
| `scheme-2` Plata | Plata | Carbon | Volt / Carbon | Carbon | Bandas alternas |
| `scheme-3` Carbon | Carbon | Blanco | Volt / Carbon | Blanco | Header, hero, bloques de impacto |
| `scheme-4` Grafito | Grafito | Blanco | Volt / Carbon | Blanco | Footer |
| `scheme-5` Volt | Volt | Carbon | Carbon / Blanco | Carbon | Banda de acento puntual, badge de oferta |

Contraste medido (WCAG 2.x):

| Esquema | Texto | Texto 75 % (cuerpo Dawn) | Etiqueta/botón | Secundario |
|---|---|---|---|---|
| Claro | 18,77 | 8,46 | 15,35 | 18,77 |
| Plata | 15,83 | 7,74 | 15,35 | 15,83 |
| Carbon | 18,77 | 10,74 | 15,35 | 18,77 |
| Grafito | 12,52 | 7,79 | 15,35 | 12,52 |
| Volt | 15,35 | 7,62 | 18,77 | 15,35 |

El relleno Volt contrasta poco con el blanco (1,22:1) y el plata (1,03:1). Por eso **el botón primario lleva siempre un contorno carbón de 2 px**: se ve en fondos claros y es invisible sobre carbón o en el botón carbón del esquema Volt. En la fase 02 era del color del texto del botón, lo que creaba un anillo blanco sobre Volt; se corrigió en la fase 04.

Badges de Dawn: oferta → `scheme-5` (Volt), agotado → `scheme-3` (Carbon).

## 3. Tipografía

| Rol | Fuente (biblioteca de Shopify) | Handle | Notas |
|---|---|---|---|
| Títulos | Barlow Condensed 800 | `barlow_condensed_n8` | Escala de títulos 130 %; interlineado 1,05 (H1/H2) y 1,15 (H3–H5) |
| Cuerpo | Inter 400 (negrita 700 con `font_modify`) | `inter_n4` | 16 px en todos los anchos (Dawn: 15 px en móvil) |
| Fallback | `sans-serif` del sistema | — | Lo da Shopify en `fallback_families` |

Ambas fuentes son gratuitas para tiendas Shopify según shopify.dev (página «Fonts», tabla *Available fonts*) y se cambian en Configuración del tema › Tipografía.

- **Mayúsculas**: H1, H2, `.h0`, `.hxl` y `.hxxl` van en mayúsculas si está activo *GADAZOR › Títulos principales en mayúsculas* (activado por defecto). Los títulos de producto (`.product__title`) conservan su capitalización.
- Botones y etiquetas: Barlow Condensed en mayúsculas, con espaciado de 0,08 em.
- Escala auxiliar: `--gz-text-xs` 12 · `sm` 14 · `md` 16 · `lg` 18 px.
- Antetítulo: `.gz-eyebrow` (Inter negrita, 12 px, espaciado 0,14 em).

## 4. Espaciado, radios, sombras, contenedor

| Token | Valor | | Token | Valor |
|---|---|---|---|---|
| `--gz-space-1` | 4 px | | `--gz-radius-sm` | 4 px (botones, inputs, cards, badges) |
| `--gz-space-2` | 8 px | | `--gz-radius-md` | 6 px (popups, paneles) |
| `--gz-space-3` | 12 px | | `--gz-radius-lg` | 8 px (máximo) |
| `--gz-space-4` | 16 px | | `--gz-shadow-sm` | 0 1px 2px carbon 8 % |
| `--gz-space-5` | 24 px | | `--gz-shadow-md` | 0 4px 16px carbon 10 % |
| `--gz-space-6` | 32 px | | `--gz-shadow-lg` | 0 12px 32px carbon 14 % |
| `--gz-space-7` | 48 px | | `--gz-touch-target` | 44 px |
| `--gz-space-8` | 64 px | | `--gz-gutter` | 16 px móvil · 50 px ≥ 750 px |

- **Contenedor**: ajuste *Ancho de página* = 1500 px (Dawn), con padding lateral de 50 px, lo que deja unos 1400 px de contenido. En móvil el margen lateral es de 16 px. En escritorio se mantienen los 50 px de Dawn para que header y contenido sigan alineados.
- Las sombras solo se usan en capas flotantes. Cards y botones no llevan sombra (ajustes de Dawn al 0 %).
- Radios configurados en el preset: botones, inputs, pills, cards, colecciones, blog, cajas de texto, media y badges a 4 px; popups a 6 px.

## 5. Interacción y movimiento

- **Foco**: contorno opaco de 2 px en el color de texto del esquema, con 3 px de separación.
  - *Fallo de Dawn corregido*: Dawn declara `--focused-base-outline` solo en `:root`, así que el anillo usaba el color del esquema 1 en todo el sitio. Sobre fondos oscuros resultaba invisible. GADAZOR redeclara la variable en `[class*='color-scheme-']`.
  - Verificado con Tab real: en el control con el comportamiento de Dawn, 10 elementos de los esquemas Carbon y Grafito tenían contraste de foco de 1:1 y 1,5:1. Con GADAZOR, los 107 elementos son visibles, con contraste de 12,5:1 o más.
- **Hover del botón**: un velo al 10 % del color del texto del botón (oscurece el Volt y aclara el carbón). Al pulsar, el botón baja 1 px.
- **Cards**: zoom de imagen al 103 % solo con `hover: hover` y sin reduced motion.
- **Reduced motion**: las duraciones `--gz-duration-*` pasan a 0 ms. La aparición al hacer scroll de Dawn (*reveal on scroll*) queda desactivada en el preset.
- Curva `--gz-ease: cubic-bezier(.2,.7,.2,1)`; duraciones de 120 y 200 ms.

## 6. Componentes

| Componente | Implementación | Uso |
|---|---|---|
| Botón primario | `.button` (Dawn) | `<a class="button" href="…">` · `<button class="button">` |
| Botón secundario (contorno) | `.button.button--secondary` | — |
| Botón terciario | `.button.button--tertiary` | Acciones menores; 44 px de alto y 14 px de texto |
| Enlace de acción | `.gz-link-button` | Texto subrayado con área táctil de 44 px |
| Deshabilitado | `disabled` / `aria-disabled="true"` | Opacidad 50 % (Dawn), sin hover |
| Etiqueta informativa | `{% render 'gadazor-tag', text:, style:, icon:, tag: %}` | Estilos `outline`, `subtle`, `inverse` y `accent`. Si el texto está vacío, no se renderiza |
| Lista de etiquetas | `<ul class="gz-tag-list" role="list">` + `tag: 'li'` | — |
| Card de colección | `{% render 'card-collection' %}` (Dawn) | Título condensado en mayúsculas |
| Card de producto | `{% render 'card-product' %}` (Dawn) | Título en Inter 16 px, precio en negrita; precio y badges reales |
| Mensaje | `{% render 'gadazor-message', type:, title:, text:, id:, live: %}` | `error` → `role="alert"`; resto → `role="status"`; `live: false` sin rol. Superficie blanca propia para garantizar contraste en cualquier esquema |
| Estado vacío | `{% render 'gadazor-empty-state', title:, text:, icon:, heading_tag:, primary_url/label, secondary_url/label %}` | Las acciones solo aparecen con URL y texto. Usar rutas nativas (`routes.*`) |
| Wordmark provisional | `{% render 'gadazor-wordmark', class: %}` | Muestra `shop.name` y el acento diagonal Volt (decorativo, `aria-hidden`). Se sustituye subiendo un logo |
| Antetítulo | `.gz-eyebrow` | — |
| Regla de acento | `<span class="gz-accent-rule" aria-hidden="true">` | Barra Volt diagonal bajo un título |
| Borde diagonal | `.gz-edge-diagonal` | Corte inferior de 24 px (12 px en móvil) para bandas de color |
| Nota de placeholder | `.gz-placeholder-note` | Señala contenido provisional; nunca debe llegar a producción |
| Icono | `{% render 'gadazor-icon', name: %}` | Iconos de Dawn (`truck`, `lock`, `return`, `chat`, `lightning`, `check`, `stopwatch`, `box`, `heart`, `map_pin`) con `currentColor` y `aria-hidden` |
| Cabecera de sección | `.gz-section-head` (+ `--center`), `.gz-section-head__title`, `.gz-section-foot` | Antetítulo + H2 y botón final de sección |
| Información de producto | `{% render 'gadazor-product-info', product:, block: %}` (bloque de la sección de producto) | Acordeones `.gz-acc` y tabla `.gz-specs` desde metafields `gadazor.*` |
| Aviso de seguridad | Bloque `gz_safety_notice` → `{% render 'gadazor-product-info', part: 'notice' %}` | Aviso de látex junto al botón de compra (definitivo por metafield o preventivo por título/etiquetas) |
| CTA fijo móvil | `{% render 'gadazor-sticky-atc', product:, section: %}` + `gadazor-sticky-atc.js` | Envía el formulario real; ver BUILD_STATUS fase 06 |
| Tile de colección sin imagen | Automático en `.collection-card-wrapper .card--text` | Bloque Carbon con franja diagonal Volt mientras no haya foto |

Imágenes: la proporción se configura por sección con los ajustes de Dawn (`image_ratio`: adaptar, vertical o cuadrada). No se añaden fotos al tema; sin imagen se muestran los placeholders nativos de Shopify.

## 7. Ajustes del editor

| Dónde | Qué |
|---|---|
| Configuración del tema › Logo | Logo (sustituye al wordmark), ancho, favicon |
| › Colores | Los 5 esquemas descritos arriba |
| › Tipografía | Fuentes de títulos y cuerpo, escalas |
| › **GADAZOR** (nuevo) | `gz_heading_uppercase` (títulos en mayúsculas), `gz_wordmark_accent` (acento del wordmark) |
| › Diseño, Botones, Entradas, Tarjetas, Insignias… | Valores de Dawn con el preset GADAZOR |

IDs de ajustes verificados como únicos (124 en total).

## 8. Reglas de uso

- No poner Volt como color de texto sobre blanco ni sobre plata.
- No usar gradientes decorativos (`background_gradient` vacío en todos los esquemas).
- Usar como máximo una banda en `scheme-5` (Volt) por página.
- No inventar el contenido de las etiquetas: solo datos verificados del producto.
- No usar `.gz-tag--accent` para promociones ni urgencia.
- Al crear secciones nuevas: prefijo `gadazor-`, textos con `t:`, `color_scheme` como ajuste y CSS con tokens `--gz-*`.

## 9. Verificación

Herramientas en `tools/preview/` (solo desarrollo, no se suben a Shopify):

```bash
npm run test:snippets
```

```bash
npm run preview:check
```

```bash
npm run theme:compare
```

`preview:check` renderiza el tema real con LiquidJS y objetos de Shopify **simulados**, y lo prueba con Playwright y axe-core a 360/390/768/1024/1440 px. Resultados en `reports/preview/<plantilla>/summary.txt`.
**Limitación**: no sustituye a `shopify theme dev`, porque los filtros y objetos de Shopify están emulados. La preview real sigue pendiente de autenticación.
