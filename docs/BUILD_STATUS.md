# GADAZOR — Estado de construcción

| Fase | Estado | Fecha |
|---|---|---|
| 01 — Inicialización y arquitectura | ✅ Completada (local, sin conexión a Shopify) | 2026-12-01 |
| 02 — Sistema visual y componentes | ⏸ Pendiente de autorización del usuario | — |
| 03 — Navegación, header y footer | Pendiente | — |
| 04 — Homepage | Pendiente | — |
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
