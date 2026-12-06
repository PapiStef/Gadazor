# GADAZOR — Bloqueos de lanzamiento

> No publicar el tema ni abrir la tienda mientras quede algún bloqueo **crítico** abierto.
> Última actualización: fase 10 (2026-12-02) · **Veredicto: publicación bloqueada** hasta cerrar los bloqueos críticos de abajo. El tema está listo para la revisión del propietario (`docs/QA_REPORT.md`).

## Críticos

| # | Bloqueo | Responsable | Estado |
|---|---|---|---|

| B-19 | Pedidos #1002 (manga) y #1003 (cuello polar) en error en AutoDS: **agotado en el proveedor**. Existencias de Shopify fijas (10/40) puestas por AutoDS. Acciones del propietario: cambiar de proveedor o cancelar y reembolsar; activar el monitoreo de existencias de AutoDS (agotado → 0); revisar el mapeo de variantes de la manga. Producto «Braga» corregido el 2026-12-03 → «Cuello polar térmico» (ver BUILD_STATUS) | Comerciante | Abierto (crítico) |
| B-20 | Productos importados por AutoDS entran en la tienda en vivo sin traducir (títulos, colores, URL, descripciones con imágenes sin alt). Corregidos la diadema y la gorra (2026-12-03). **Proceso**: revisar cada importación antes de dejarla visible (o importar como borrador) | Abierto (proceso) |
| B-21 | Precios con centavos distintos por variante (diadema 170.79–176.71, gorra 216.16–339.41) y sensor 936 en AutoDS frente a 798 en Shopify: fijar precios redondos y revisar las reglas de precio de AutoDS para que no los sobrescriba | Abierto (propietario) |
| B-22 | Diagnóstico (2026-12-03): los pedidos de prueba se hicieron con un código de descuento del 100 % (total $0). Cada «Solicitar preparación» pulsado en Shopify lo acepta y cancela AutoDS a los 2–3 minutos → Shopify muestra «Solicitud rechazada», aunque AutoDS procesa la compra por su cuenta. No pulsar «Solicitar preparación»; comprobar en AutoDS que no hay compras duplicadas; esperar el número de rastreo | Abierto (seguimiento) |
| B-23 | Desactivar o limitar el código de descuento del 100 % usado para las pruebas (uso único, solo el propietario o con fecha de fin); detalles en `private/`. No versionar nombres de códigos | Abierto (urgente, propietario) |
| B-24 | Bandas de resistencia ocultas. Decisión del propietario: set de 5 a $99. Bloqueo: la ficha actual solo vende bandas sueltas (AutoDS enlaza 1 variante con 1 variante del proveedor) y el proveedor limita las unidades por envío. Falta importar una ficha que venda el set como una sola opción y confirmar el costo y el margen del set | Abierto (propietario) |
| B-25 | Pedidos fallidos por falta de existencias del proveedor en variantes que Shopify muestra con stock (#1002, #1004): activar el monitoreo de existencias de AutoDS y comprobar el enlace de cada variante con el proveedor tras renombrar opciones. Pedido de prueba de las bandas: límite del proveedor de unidades por producto en un mismo envío | Abierto (urgente, propietario) |
| B-26 | Posible sobrescritura de títulos por AutoDS (el de las bandas volvió al inglés después de un pedido). Revisar en AutoDS la actualización automática de detalles del producto | Abierto (propietario) |
| B-27 | Portada en vivo con la tarjeta «Soporte y confort», que lleva a una colección vacía tras ocultar la manga y las plantillas. Cambio preparado en el repositorio (3 categorías); falta el permiso explícito para subirlo al tema publicado | Abierto (permiso) |
| B-28 | Plantillas: posible costo (~500 MXN) mayor que el precio (396 MXN). Confirmar en AutoDS el costo real de la ficha importada antes de volver a mostrarlas | Abierto (propietario) |
| B-29 | **Reinicio 2026-12-05**: la tienda pasa a un solo producto (reloj). B-19 a B-28 de productos borrados quedan obsoletos, salvo los aprendizajes de AutoDS (monitoreo de existencias, enlace de variantes y sobrescritura de precios y títulos) | Informativo |
| B-30 | Reloj: costo del proveedor desconocido y precio de 210.88 MXN fijado por AutoDS. Confirmar el costo con envío y definir un precio que aguante el costo por venta de los anuncios antes de lanzar campañas | Abierto (propietario) |
| B-31 | Tienda nueva del reloj lista en el tema sin publicar #190631936134, con el descuento ya activo. Para publicarla faltan la revisión y el permiso explícito del propietario | Abierto (propietario) |
| B-32 | Borrar en AutoDS los 9 productos eliminados de Shopify y configurar que AutoDS no actualice el título ni el precio del reloj | Abierto (propietario) |
| B-33 | Descuento automático «2 relojes por $699» creado y verificado en el carrito (1 → 372, 2 → 699, 3 → 1071), el 2026-12-06 | Resuelto |
| B-34 | Pedido de prueba de **2 relojes** en un mismo pedido, antes de invertir en anuncios (el proveedor rechazó 5 unidades de las bandas por un límite de unidades por envío). Código de un solo uso creado el 2026-12-06 (caduca en 7 días; detalle en `private/`). Falta que el propietario haga el pedido y confirme en AutoDS que se compra sin error | Abierto (propietario) |
| B-17 | Plantillas y sensor: **resuelto en la tienda** el 2026-12-02 (opciones en español y tallas ordenadas, 9 imágenes externas eliminadas de la descripción del sensor, 4 redirecciones 301 desde las URL antiguas; IDs de variantes sin cambios). **Pendiente del propietario**: comprobar en AutoDS que las 24 variantes siguen enlazadas tras renombrar las opciones y poner el precio del sensor en **798** también en AutoDS (registra 936). Confirmar el látex con una muestra. Ver `docs/CATALOG.md` §7 › Quinta revisión | Comerciante | Casi resuelto |
| B-03 | Proveedor y condiciones de dropshipping sin confirmar por escrito (tiempos, devoluciones, defectos) | Comerciante | Abierto |
| B-04 | **Políticas para México publicadas** el 2026-12-02 con titular, RFC, domicilio, teléfono y correo (datos en `private/politicas/`, fuera de Git). Plazo de entrega: 12 a 15 días naturales. Plazos de respuesta (2 días hábiles) y reembolso (10 días hábiles) confirmados por el propietario. **Pendiente**: impuestos de importación (B-16) y revisión de un asesor | Comerciante / asesor | Casi resuelto |
| B-05 | Titular, RFC, domicilio, teléfono y correo publicados en las políticas; correo visible en la página de contacto del tema GADAZOR (`show_email`). El correo es el personal del propietario, por decisión suya | Comerciante | Resuelto |
| B-06 | Precios, inventario y variantes no validados por el comerciante (solo precios sugeridos de la plataforma) | Comerciante | Abierto |
| B-07 | Fotos de producto del proveedor y foto del sensor con la marca **Magene**: el propietario confirma (2026-12-02) que puede usarlas y vender la marca | Comerciante | Resuelto (decisión del propietario) |
| B-08 | Pasarela de pago sin verificar en Admin | Comerciante | Abierto |
| B-09 | Envíos a México: tarifa «Envío gratis» verificada en el checkout; plazo de 12 a 15 días naturales confirmado por el propietario y publicado en la política de envíos y las preguntas frecuentes | Comerciante | Resuelto |
| B-12 | Precios comparativos **eliminados** a petición del propietario (2026-12-02): botella (3 variantes, 882.99) y manga (9, 587.99). Ningún producto muestra «Oferta». Si AutoDS vuelve a enviar comparativos, desactivarlo en sus reglas de precio | Claude | Resuelto |
| B-13 | Resuelto el 2026-12-02: decisión del propietario «sin garantía, pero sí devoluciones». Botella y manga dicen ahora «Envío gratis a México · 14 días para devoluciones» (se quitó «Garantía de 14 días», que incumplía el art. 77 LFPC). Envío gratis verificado en el checkout. Las políticas definitivas siguen en B-04 | Claude | Resuelto |
| B-14 | «La manga de compresión Gadazor» cambiado a «Esta manga de compresión» (2026-12-02, Admin API) | Claude | Resuelto |
| B-15 | Datos del vendedor (titular, RFC, domicilio en Ensenada, B. C., teléfono, correo) y domicilio de facturación entregados y publicados en las políticas | Comerciante | Resuelto |
| B-16 | Impuestos de importación: **el propietario los asume** (2026-12-02). Política de envíos, términos y FAQ: «No pagas nada extra al recibir… si la paquetería te cobra impuestos de importación, te reembolsamos ese importe». **Pendiente**: comprobar en el pedido de prueba y calcular el impacto en el margen (tasa global por paquetería, 33.5 % según la prensa) | Comerciante | Resuelto (vigilar margen) |
| B-18 | Sensor de frecuencia cardiaca (publicado, agotado): la descripción afirma ANT+ y Bluetooth simultáneos, resistencia al sudor y a salpicaduras, bajo consumo e indicador luminoso. Verificarlos con el proveedor y añadir batería y apps compatibles (metafield `gadazor.compatibilidad`) antes de venderlo. No hay afirmaciones médicas | Comerciante | Abierto |
| B-10 | El producto oculto «Magnetic Water Bottle Holder…» ya no existe en la tienda (comprobado por Admin API el 2026-12-02: 4 productos en total) | Comerciante | Resuelto |


## Importantes (no bloquean una preview, sí el lanzamiento)

| # | Pendiente | Estado |
|---|---|---|
| I-01 | Logotipo: el propietario acepta el wordmark tipográfico GADAZOR y el favicon actuales (2026-12-02) | Resuelto (decisión del propietario) |
| I-02 | Colecciones creadas y publicadas en la Tienda online: `soporte-confort` (manga, plantillas), `tecnologia-deportiva` (sensor), `hidratacion` (botella), `ciclismo-outdoor` (cuello polar, 2026-12-03) y `todo-el-equipo` (automática: precio > 0). Portada en vivo con las 4 categorías (2026-12-03). `entrenamiento-fitness` y `deportes-recreacion` se crearán cuando tengan productos | Resuelto |
| I-03 | Materiales (látex), precauciones y guías de tallas por producto | Abierto |
| I-04 | Menús nuevos `gadazor-principal`, `gadazor-explora` y `gadazor-ayuda` asignados al tema GADAZOR (cabecera y pie). El `main-menu` y el `footer` del tema publicado **no se tocaron**; al publicar GADAZOR dejan de usarse | Resuelto |
| I-14 | El menú enlaza a «Opiniones»: verificar que esa página solo contiene opiniones reales y verificables | Abierto |
| I-16 | Colecciones de GADAZOR creadas (ver I-02). `frontpage` «Home page» se conserva sin cambios (la usa el tema publicado); no aparece en el tema GADAZOR | Resuelto |
| I-17 | Completar `private/catalogo-trabajo-NO-IMPORTAR.csv` (12 artículos) antes de importar; nombres es-MX (no «braga»); el artículo 11 no coincide con el candidato | Abierto |
| I-18 | Repositorio GitHub **público**: valorar hacerlo privado (contiene la configuración del tema y la documentación del negocio) | Abierto |
| I-19 | Manga: «Color y talla» separada en «Color» (Naranja, Negro, Verde) y «Talla» (S, M, L); 9 variantes con los mismos IDs, precios y SKU. **Comprobar en AutoDS** que siguen enlazadas | Resuelto (verificar AutoDS) |
| I-20 | Definiciones `gadazor.*` (10) creadas en Shopify. **Pendiente**: rellenarlas por producto con datos confirmados por el proveedor (material, contenido de la caja, cuidados, compatibilidad del sensor, `contiene_latex` de las plantillas) | Abierto (datos) |
| I-21 | **Siguiente paso acordado: el propietario publicará el tema después de este pedido.** Pedido de prueba de extremo a extremo (checkout → AutoDS → proveedor): requiere que el comerciante active el modo de prueba de pagos o haga un pedido controlado (no lo hace el desarrollo) | Abierto |
| I-22 | El propietario decidió usar su correo actual como correo de atención (publicado en políticas y contacto). Recomendado a futuro: un correo de negocio con el dominio de la tienda | Resuelto (decisión del propietario) |
| I-23 | Páginas creadas y publicadas: «Sobre nosotros» (`/pages/sobre-nosotros`, plantilla `page.about`) y «Preguntas frecuentes» (`/pages/preguntas-frecuentes`, `page.faq`); «Contact» → «Contacto» | Resuelto |
| I-24 | Revisión de muestra física por producto (checklist en `docs/MEXICO_LAUNCH.md` §4) | Abierto |
| I-15 | Políticas reescritas para México y plazos confirmados por el propietario (ver B-04) | Resuelto (falta asesor) |
| I-05 | Revisión de afirmaciones de producto (sin promesas médicas ni de resultados) | Abierto |
| I-06 | QA completo: móvil 360–1440, teclado, lector de pantalla, Lighthouse | Fase 09: verificado en Shopify real salvo lector de pantalla real (no disponible). Ver `docs/AUDIT.md` |
| I-25 | Meta descriptions creadas para los 4 productos, las 4 colecciones y las 2 páginas nuevas. **Pendiente**: meta description de la tienda e imagen para redes (Tienda online › Preferencias) | Abierto (parcial) |
| I-26 | Tras publicar: revisar datos de campo (LCP, CLS, INP) en Shopify › Análisis › Rendimiento web | Abierto |

| I-08 | Plantilla `page.gadazor-guia-estilos`: asignarla solo a una página oculta, sin enlazar, o eliminarla antes de lanzar | Abierto |
| I-09 | Wordmark tipográfico aceptado como logo (ver I-01). Se puede sustituir por un logo en imagen desde Personalizar › Encabezado | Resuelto |
| I-10 | Portada: el propietario acepta el fondo gráfico actual (sin foto) | Resuelto (decisión del propietario) |
| I-11 | Validar los textos de «Por qué GADAZOR» (Equipo funcional · Todo en un lugar · Checkout de Shopify) | Abierto |
| I-12 | Portada del tema GADAZOR: categorías = 3 colecciones; «Equipo destacado» = `todo-el-equipo` | Resuelto |
| I-13 | Página «Preguntas frecuentes» con respuestas verificadas: envío gratis, 12 a 15 días naturales, 14 días para devoluciones, pagos, tallas, contacto y privacidad. La sección FAQ de la portada sigue desactivada | Resuelto |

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
| B-35 | **Crítico:** AutoDS no envía al proveedor el RFC o la CURP que exige la aduana de México («order needs custom information»). Se recoge en el checkout a través del campo «Empresa» obligatorio, con la etiqueta pendiente de cambiar a «RFC o CURP» por el propietario. Cada pedido se compra a mano en la web del proveedor, o se cambia a un proveedor con almacén en México. Falta actualizar el aviso de privacidad, con permiso del propietario | Abierto (crítico) |
