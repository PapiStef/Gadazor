# GADAZOR — Instalación y configuración

> Versión del tema: **GADAZOR 0.1.0** (base Dawn 16.2.0) · 2026-12-02
> Repositorio: https://github.com/PapiStef/Gadazor (rama `gadazor/desarrollo`; `main` = Dawn original)
> **La publicación del tema le corresponde al propietario**, solo después de aprobar la QA, el proveedor, los costos, las políticas, las fotos (con licencia) y un pedido de prueba (ver `docs/LAUNCH_BLOCKERS.md`).

## 1. Requisitos

| Herramienta | Versión usada | Para qué |
|---|---|---|
| Node.js | 22 | Shopify CLI y herramientas de prueba |
| npm | 10 | Dependencias de desarrollo (`package.json`, versiones exactas) |
| Shopify CLI | 5.1.0 (local, `npx shopify`) | Theme Check, subida a tema no publicado, empaquetado |
| Python | 3.13 | Scripts de validación y traducciones (sin dependencias) |
| Playwright + Chromium | 1.63 (preinstalado en el entorno de desarrollo) | Pruebas en navegador. En otro equipo: `npm i -D playwright`, y después `npx playwright install chromium` |
| Lighthouse | 13.6.0 (devDependency) | Auditoría de laboratorio |

```bash
git clone https://github.com/PapiStef/Gadazor.git
```
```bash
cd Gadazor && git switch gadazor/desarrollo && npm install
```

## 2. Instalar el tema en la tienda (sin publicarlo)

### Opción A — Shopify CLI (recomendada)
```bash
npx shopify theme list --store TU-TIENDA.myshopify.com
```
```bash
npx shopify theme push --path theme --store TU-TIENDA.myshopify.com --unpublished --theme "GADAZOR"
```
- La primera vez, la CLI pide iniciar sesión con un código de dispositivo (cuenta propietaria o con permisos de temas).
- `--unpublished` crea un tema **nuevo sin publicar**. Para actualizarlo después: `--theme <ID>` con el ID que devuelve `theme list`.
- **Nunca** usar `--live`, `--allow-live`, `--publish` ni `shopify theme publish` hasta que el propietario lo decida.
- **Desde el 2026-12-03 el tema `GADAZOR dev` (#190503485574) es el tema PUBLICADO** (lo publicó el propietario). `npm run theme:push:dev` ahora sube cambios a la tienda en vivo: hacerlo solo con permiso expreso y después de `theme pull` para no pisar cambios del editor (Shopify CLI pide confirmación al subir a un tema publicado). Para trabajar sin riesgo, duplicar el tema en el Admin y usar la copia como tema de desarrollo.

### Opción B — ZIP
1. Generar el paquete: `cd theme && npx shopify theme package` (crea `GADAZOR-0.1.0.zip`; moverlo fuera de `theme/`).
2. Admin › Tienda online › Temas › Agregar tema › Cargar archivo ZIP. Se añade **sin publicar**.

## 3. Configuración en el Admin (orden recomendado)

| # | Área | Qué hacer | Detalle |
|---|---|---|---|
| 1 | Mercado y moneda | México / **MXN** en Configuración › Mercados. El tema no fija la moneda en ningún sitio | `docs/MEXICO_LAUNCH.md` §6 |
| 2 | Idioma | Español publicado como idioma principal (el tema usa `locales/es.json`) | — |
| 3 | Impuestos | Precios con IVA incluido (como muestra hoy el tema: «Impuestos incluidos»). Evaluar impuestos de importación con un asesor | `MEXICO_LAUNCH.md` §3 |
| 4 | Pagos | Pasarelas en Configuración › Pagos (el tema muestra solo los iconos de las habilitadas). Facturación (CFDI) por definir | — |
| 5 | Envíos | Zonas, tarifas y plazos reales a México. Quitar «envío gratis» de las descripciones si no está configurado | B-09, B-13 |
| 6 | Políticas | Privacidad, reembolsos, envíos, términos, información de contacto y aviso legal: revisar el contenido (ya existen) | B-04, `MEXICO_LAUNCH.md` §2 |
| 7 | Proveedor | AutoDS u otro: importación como borrador, seguimiento y stock | `docs/CATALOG.md` §5 |
| 8 | Catálogo | Crear las 6 colecciones, títulos y descripciones es-MX, precios decididos, precio comparativo solo si es real, tallas | `CATALOG.md` §2–3 |
| 9 | Metafields | Crear las definiciones `gadazor.*` (beneficios, especificaciones, material, contiene_latex, guía de tallas, contenido de la caja, cuidados, compatibilidad, advertencias, dimensiones) | `CATALOG.md` §4 |
| 10 | Menús | `main-menu` (Inicio · Tienda › 6 colecciones · Fitness · Tecnología · Outdoor) y `footer` (Contacto, Preguntas frecuentes, Buscar → «Buscar») | `docs/ADMIN_SETUP.md` §1 |
| 11 | Páginas | «Sobre nosotros» (`page.about`), «Preguntas frecuentes» (`page.faq`); renombrar «Contact» → «Contacto» | `ADMIN_SETUP.md` §8 |
| 12 | Imágenes y marca | Logo (sustituye al wordmark), favicon (sustituye al provisional), foto del hero (escritorio ≥ 2400 × 1200 y móvil ≥ 1100 × 1400) y foto del banner editorial: **con licencia** | `ADMIN_SETUP.md` §4, §7 |
| 13 | Portada | En Personalizar: asignar colecciones a «Categorías» y «Equipo destacado» (ocultas mientras estén vacías) | `ADMIN_SETUP.md` §7 |
| 14 | SEO | Título, meta description e imagen para redes sociales (Preferencias); descripción SEO por producto y colección | `docs/AUDIT.md` §4 |
| 15 | Contacto | Correo de **negocio** (el actual es personal; el tema no lo muestra), teléfono, WhatsApp y horario solo si son reales | I-22 |

## 4. Verificación antes de publicar

```bash
npm run theme:compare
```
```bash
python3 -I scripts/validate_theme.py theme
```
```bash
npm run test:snippets && npm run preview:nav && npm run preview:home
```
```bash
npm run preview:real && npm run preview:pdp && npm run preview:pages
```
```bash
npm run preview:cart
```
```bash
npm run audit:a11y && npm run audit:seo && node tools/preview/lighthouse.mjs verificacion 2
```
Las pruebas `preview:*` reales usan `GZ_STORE` y `GZ_THEME_ID` (por defecto, la tienda y el tema de desarrollo actuales). `preview:cart` hace muchas peticiones de carrito: si Shopify responde 429, esperar unos 15–20 minutos.

Después, el **pedido de prueba** de extremo a extremo (pagos en modo de prueba o pedido real controlado → AutoDS → proveedor → seguimiento). Lo hace el propietario.

## 5. Publicación (solo el propietario)

1. Revisar que `docs/LAUNCH_BLOCKERS.md` no tenga bloqueos críticos abiertos.
2. Admin › Tienda online › Temas › «GADAZOR» › Publicar.
3. Tras publicar: revisar datos de campo (LCP, CLS, INP) en Análisis › Rendimiento web y la indexación en Google Search Console.

## 6. Estructura del repositorio

Ver `docs/ARCHITECTURE.md`. Solo `theme/` se sube a Shopify. `private/` (CSV de trabajo con datos del proveedor) **no** está en Git porque el repositorio es público.
