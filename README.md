# GADAZOR — Tema Shopify

Tienda de accesorios deportivos y tecnología para personas activas (México, es, MXN). Tema Online Store 2.0 basado en **Dawn 16.2.0 oficial**.

- Instrucciones permanentes: [`CLAUDE.md`](CLAUDE.md)
- Fases del kit: [`prompts/`](prompts/)
- Estado actual: [`docs/BUILD_STATUS.md`](docs/BUILD_STATUS.md)
- Arquitectura: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- Bloqueos: [`docs/LAUNCH_BLOCKERS.md`](docs/LAUNCH_BLOCKERS.md)
- Contenido pendiente: [`docs/CONTENT_REQUIREMENTS.md`](docs/CONTENT_REQUIREMENTS.md)

## Uso

```bash
npm install
```

```bash
npm run theme:check
```

```bash
npx shopify theme check --path theme --output json > reports/theme-check-actual.json && python3 -I scripts/theme_check_compare.py reports/theme-check-baseline.json reports/theme-check-actual.json
```

Solo la carpeta `theme/` se sube a Shopify, y siempre a un tema **no publicado**. Nunca usar `theme publish` ni `--live` sin autorización expresa.

## Sesión nueva de Claude Code

«Lee CLAUDE.md y docs/BUILD_STATUS.md antes de seguir.»
