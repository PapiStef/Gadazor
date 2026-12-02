# GADAZOR — Bloqueos de lanzamiento

> No publicar el tema ni abrir la tienda mientras quede algún bloqueo **crítico** abierto.
> Última actualización: fase 10 (2026-12-02) · **Veredicto: publicación bloqueada** hasta cerrar los bloqueos críticos de abajo. El tema está listo para la revisión del propietario (`docs/QA_REPORT.md`).

## Críticos

| # | Bloqueo | Responsable | Estado |
|---|---|---|---|

| B-17 | Plantillas y sensor: **resuelto en la tienda** el 2026-12-02 (opciones en español y tallas ordenadas, 9 imágenes externas eliminadas de la descripción del sensor, 4 redirecciones 301 desde las URL antiguas; IDs de variantes sin cambios). **Pendiente del propietario**: comprobar en AutoDS que las 24 variantes siguen enlazadas tras renombrar las opciones y poner el precio del sensor en **798** también en AutoDS (registra 936). Confirmar el látex con una muestra. Ver `docs/CATALOG.md` §7 › Quinta revisión | Comerciante | Casi resuelto |
| B-03 | Proveedor y condiciones de dropshipping sin confirmar por escrito (tiempos, devoluciones, defectos) | Comerciante | Abierto |
| B-04 | Políticas legales vacías: aviso de privacidad, términos, envíos, devoluciones. Sin aviso de privacidad, la suscripción del footer permanece oculta | Comerciante | Abierto |
| B-05 | Datos de contacto y del responsable comercial sin definir | Comerciante | Abierto |
| B-06 | Precios, inventario y variantes no validados por el comerciante (solo precios sugeridos de la plataforma) | Comerciante | Abierto |
| B-07 | Fotografías de producto y marca sin licencia/autorización confirmada | Comerciante | Abierto |
| B-08 | Pasarela de pago sin verificar en Admin | Comerciante | Abierto |
| B-09 | Envíos México (zonas, tarifas, plazos) sin configurar/verificar; «envío gratis» sin confirmar | Comerciante | Abierto |
| B-12 | Precios comparativos actuales (botella 882.99 frente a 588.95; rodillera 587.99 frente a 391.95) mostrados como «Oferta»: confirmar que son precios anteriores reales o eliminarlos (PROFECO) | Comerciante | Abierto |
| B-13 | «Envío gratis a todo México»: **verificado** el 2026-12-02 que el carrito ofrece la tarifa «Envío gratis» 0.00 MXN a México (CP 06600; todas las variantes están en el perfil «AutoDS Free Shipping»; el «Perfil general» con 150/195 MXN no tiene productos). Probar otros códigos postales en el pedido de prueba. **Pendiente**: «Garantía de 14 días» sin confirmar en la política de reembolsos | Comerciante | Abierto (garantía) |
| B-14 | «La manga de compresión Gadazor» cambiado a «Esta manga de compresión» (2026-12-02, Admin API) | Claude | Resuelto |
| B-15 | Datos del vendedor (razón social, domicilio en México, RFC, teléfono) y facturación sin confirmar: ver `docs/MEXICO_LAUNCH.md` §2 | Comerciante / asesor | Abierto |
| B-16 | Impuestos transfronterizos, plazos reales de entrega a México y proceso de devolución con el proveedor sin evaluar (`docs/MEXICO_LAUNCH.md` §3) | Comerciante / asesor | Abierto |
| B-18 | Sensor de frecuencia cardiaca (publicado, agotado): la descripción afirma ANT+ y Bluetooth simultáneos, resistencia al sudor y a salpicaduras, bajo consumo e indicador luminoso. Verificarlos con el proveedor y añadir batería y apps compatibles (metafield `gadazor.compatibilidad`) antes de venderlo. No hay afirmaciones médicas | Comerciante | Abierto |
| B-10 | Producto oculto con título en inglés en la tienda («Magnetic Water Bottle Holder…»): traducir o retirar antes de mostrarlo | Comerciante | Abierto |


## Importantes (no bloquean una preview, sí el lanzamiento)

| # | Pendiente | Estado |
|---|---|---|
| I-01 | Logotipo definitivo y favicon | Abierto |
| I-02 | Colecciones creadas en Admin con handles confirmados | Abierto |
| I-03 | Materiales (látex), precauciones y guías de tallas por producto | Abierto |
| I-04 | Menús principal y de footer configurados en Admin (pasos en `docs/ADMIN_SETUP.md` §1). El `main-menu` actual es el del tema de un solo producto (Inicio, Botella de muñeca, Cómo se usa, Opiniones, Contacto); el `footer` tiene «Search» en inglés → renombrar a «Buscar» | Abierto |
| I-14 | El menú enlaza a «Opiniones»: verificar que esa página solo contiene opiniones reales y verificables | Abierto |
| I-16 | Crear las 6 colecciones de GADAZOR (hoy solo existe `frontpage` «Home page», con nombre en inglés: renombrar u ocultar) | Abierto |
| I-17 | Completar `private/catalogo-trabajo-NO-IMPORTAR.csv` (12 artículos) antes de importar; nombres es-MX (no «braga»); el artículo 11 no coincide con el candidato | Abierto |
| I-18 | Repositorio GitHub **público**: valorar hacerlo privado (contiene la configuración del tema y la documentación del negocio) | Abierto |
| I-19 | Manga: la opción «Color y talla» combina 9 valores; separarla en «Color» y «Talla» en el Admin mejora la elección en móvil | Abierto |
| I-20 | Crear las definiciones de metafields `gadazor.*` (docs/CATALOG.md §4) y rellenarlas por producto | Abierto |
| I-21 | Pedido de prueba de extremo a extremo (checkout → AutoDS → proveedor): requiere que el comerciante active el modo de prueba de pagos o haga un pedido controlado (no lo hace el desarrollo) | Abierto |
| I-22 | El correo de atención al cliente del Admin es personal: crear un correo de negocio antes de mostrarlo (opción desactivada en el tema) | Abierto |
| I-23 | Crear las páginas «Sobre nosotros» y «Preguntas frecuentes» con sus plantillas (`page.about`, `page.faq`) y renombrar «Contact» → «Contacto» | Abierto |
| I-24 | Revisión de muestra física por producto (checklist en `docs/MEXICO_LAUNCH.md` §4) | Abierto |
| I-15 | Revisar el contenido de las políticas existentes (privacidad, reembolso, términos, envío, contacto, aviso legal) frente a las condiciones reales del proveedor | Abierto |
| I-05 | Revisión de afirmaciones de producto (sin promesas médicas ni de resultados) | Abierto |
| I-06 | QA completo: móvil 360–1440, teclado, lector de pantalla, Lighthouse | Fase 09: verificado en Shopify real salvo lector de pantalla real (no disponible). Ver `docs/AUDIT.md` |
| I-25 | SEO del Admin: meta description de la tienda, colecciones y páginas, e imagen para redes sociales (Tienda online › Preferencias) | Abierto |
| I-26 | Tras publicar: revisar datos de campo (LCP, CLS, INP) en Shopify › Análisis › Rendimiento web | Abierto |

| I-08 | Plantilla `page.gadazor-guia-estilos`: asignarla solo a una página oculta, sin enlazar, o eliminarla antes de lanzar | Abierto |
| I-09 | Wordmark provisional activo mientras no se suba un logo definitivo (ver I-01) | Abierto |
| I-10 | Foto del hero (escritorio y móvil) y del banner editorial con licencia: hasta entonces, fondo gráfico | Abierto |
| I-11 | Validar los textos de «Por qué GADAZOR» (Equipo funcional · Todo en un lugar · Checkout de Shopify) | Abierto |
| I-12 | Asignar colecciones a las categorías y a «Equipo destacado» en Personalizar › Portada (ocultas mientras estén vacías) | Abierto |
| I-13 | Preguntas frecuentes: activar solo con respuestas verificadas (sección desactivada y sin preguntas) | Abierto |

## Informativos

- Theme Check: el baseline de Dawn 16.2.0 tiene **0 errores y 9 advertencias** heredadas (ver `reports/theme-check-baseline.txt`). No bloquean; el criterio es no introducir incidencias nuevas.
- Fase 02: Theme Check sin regresiones (0 errores, 9 advertencias heredadas); axe-core sin violaciones en el renderizado local.
- Corregido un fallo de accesibilidad heredado de Dawn: el foco era invisible en esquemas oscuros.
- CLAUDE.md indica idioma `es-MX`; la cuenta del curso indica `es` (neutro). El tema usa `locales/es.json`, válido para ambos. Confirmar el idioma configurado en Admin.

## Cerrados

| # | Pendiente | Cierre |
|---|---|---|
| I-07 | Textos por defecto de Dawn en inglés en header/footer | Fase 03: anuncio desactivado con texto en español; titular de suscripción en español |
| B-11 | Repositorio sin copia remota | Subido a https://github.com/PapiStef/Gadazor (ramas `main` y `gadazor/desarrollo`) |
| B-01 | Validación en Shopify real | Fase 10: QA completa en la preview real (`docs/QA_REPORT.md`) |
| B-02 | Tema incompleto | Fases 02–09 completadas; QA de la fase 10 sin defectos críticos del tema |
