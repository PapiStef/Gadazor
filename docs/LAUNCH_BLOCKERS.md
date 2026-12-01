# GADAZOR — Bloqueos de lanzamiento

> No publicar el tema ni abrir la tienda mientras quede algún bloqueo **crítico** abierto.
> Última actualización: fase 01 (2026-12-01).

## Críticos

| # | Bloqueo | Responsable | Estado |
|---|---|---|---|
| B-01 | Sin autenticación de Shopify CLI ni tema de desarrollo no publicado: no hay preview real ni pruebas en tienda | Comerciante (autorizar) | Abierto |
| B-02 | Tema GADAZOR aún sin diseño ni secciones propias (fase 01 = base Dawn) | Desarrollo (fases 02–08) | Abierto |
| B-03 | Proveedor y condiciones de dropshipping sin confirmar por escrito (tiempos, devoluciones, defectos) | Comerciante | Abierto |
| B-04 | Políticas legales vacías: aviso de privacidad, términos, envíos, devoluciones | Comerciante | Abierto |
| B-05 | Datos de contacto y del responsable comercial sin definir | Comerciante | Abierto |
| B-06 | Precios, inventario y variantes no validados por el comerciante (solo precios sugeridos de la plataforma) | Comerciante | Abierto |
| B-07 | Fotografías de producto y marca sin licencia/autorización confirmada | Comerciante | Abierto |
| B-08 | Pasarela de pago sin verificar en Admin | Comerciante | Abierto |
| B-09 | Envíos México (zonas, tarifas, plazos) sin configurar/verificar; «envío gratis» sin confirmar | Comerciante | Abierto |
| B-10 | Producto oculto con título en inglés en la tienda («Magnetic Water Bottle Holder…»): traducir o retirar antes de mostrarlo | Comerciante | Abierto |
| B-11 | Repositorio sin copia remota: el contenedor de trabajo es efímero | Comerciante (autorizar remoto) | Abierto |

## Importantes (no bloquean una preview, sí el lanzamiento)

| # | Pendiente | Estado |
|---|---|---|
| I-01 | Logotipo definitivo y favicon | Abierto |
| I-02 | Colecciones creadas en Admin con handles confirmados | Abierto |
| I-03 | Materiales (látex), precauciones y guías de tallas por producto | Abierto |
| I-04 | Menús principal y de footer configurados en Admin | Abierto |
| I-05 | Revisión de afirmaciones de producto (sin promesas médicas ni de resultados) | Abierto |
| I-06 | QA completo: móvil 360–1440, teclado, lector de pantalla, Lighthouse | Abierto (fase 09) |

## Informativos

- Theme Check: el baseline de Dawn 16.2.0 tiene **0 errores y 9 advertencias** heredadas (ver `reports/theme-check-baseline.txt`). No bloquean; el criterio es no introducir incidencias nuevas.
- CLAUDE.md indica idioma `es-MX`; la cuenta del curso indica `es` (neutro). El tema usa `locales/es.json`, válido para ambos. Confirmar el idioma configurado en Admin.

## Cerrados

_(ninguno todavía)_
