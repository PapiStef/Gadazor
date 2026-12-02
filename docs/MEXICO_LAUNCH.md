# GADAZOR — Lanzamiento en México: datos a validar

> Fase 08 · 2026-12-02. **La publicación queda bloqueada** mientras los datos comerciales y legales de este documento no estén confirmados por el propietario y, cuando corresponda, por un asesor legal o fiscal.
> Este documento **no es asesoría legal**. Recoge lo que PROFECO publica y lo que el tema ya muestra, para que el propietario lo valide.

## 1. Fuentes consultadas (leídas el 2026-12-02)

| Fuente | Qué contiene |
|---|---|
| [PROFECO · Monitoreo de Tiendas Virtuales](https://www.profeco.gob.mx/tiendasvirtuales/) | Herramienta para que los consumidores revisen si una tienda «cumple con las disposiciones contenidas en la Ley Federal de Protección al Consumidor». Criterios del monitoreo: **medios de contacto, monto total a pagar, precios en moneda nacional, características del bien, formas de pago, aviso de privacidad, cancelación y métodos de envío**. Datos adicionales: razón social, giro, domicilio, teléfono, contenido en español y permiso para recibir publicidad |
| [PROFECO · Código de Ética (requisitos)](https://distintivodigital.profeco.gob.mx/info-codigo-de-etica.php) | Adhesión **voluntaria**. Lista de información que la tienda «deberá poner a disposición de los consumidores» para adherirse (tabla de la sección 2). El Distintivo Digital PROFECO se obtiene **después** de un registro aprobado y del cumplimiento de requisitos adicionales |

Regla del proyecto: **no** se usa el Distintivo Digital PROFECO ni se afirma ninguna acreditación sin un registro aprobado.

## 2. Información al consumidor (Código de Ética PROFECO) frente al estado de la tienda

Estados: ❌ falta · ⚠️ existe en Shopify pero sin validar · ✅ validado (todavía ninguno)

| # | Requisito (según PROFECO) | Dónde se configura | Estado actual |
|---|---|---|---|
| 1 | Nombre comercial, marca, denominación o razón social | Configuración › Información de la tienda; política «Información de contacto»; «Aviso legal» | ⚠️ Existen las políticas «Información de contacto» y «Aviso legal»: revisar su contenido |
| 2 | Domicilio físico en territorio nacional y teléfonos u otros medios de contacto | Política «Información de contacto»; sección «Datos de contacto» del tema (teléfono y WhatsApp vacíos = ocultos) | ❌ Sin confirmar. El correo de atención al cliente del Admin es **personal**: el tema no lo publica (opción desactivada) |
| 3 | RFC | «Aviso legal» / «Información de contacto» | ❌ |
| 4 | Procedimiento de compra en español | Tema en español (`locales/es.json`); checkout de Shopify en `es-MX` (comprobado) | ⚠️ Revisar textos de producto (ver B-13/B-14) |
| 5 | Derecho a revocar el consentimiento de la transacción sin responsabilidad | Política de reembolsos / términos | ⚠️ Revisar contenido |
| 6 | Mecanismos de devolución, reposición o cambio | Política de reembolsos (el tema la enlaza en ficha, FAQ y pie) | ⚠️ Revisar que coincida con lo que acepta el proveedor |
| 7 | Garantías: en qué consisten y cómo hacerlas efectivas | Política de reembolsos o página propia | ❌ Las descripciones dicen «Garantía de 14 días» sin respaldo documentado (B-13) |
| 8 | Mecanismos para reclamaciones o aclaraciones | Página de contacto (formulario nativo) + políticas | ⚠️ El formulario funciona (probado sin envío); falta definir plazo de respuesta real |
| 9 | Restricciones de edad y advertencias para niñas y niños | Términos del servicio; ficha del balón LED (advertencias) | ❌ |
| 10 | Tratamiento de datos personales (aviso de privacidad) | Política de privacidad (el tema la enlaza en suscripción, contacto y FAQ) | ⚠️ Existe: revisar conforme a la LFPDPPP |
| 11 | Términos y condiciones | Términos del servicio | ⚠️ Existen: revisar |
| 12 | Métodos de pago y facturación | Configuración › Pagos (el tema muestra solo los habilitados) | ⚠️ Habilitados: Apple Pay, Google Pay, Maestro, Mastercard, PayPal, Shop Pay, Visa. **Facturación (CFDI): sin definir** |
| 13 | Medidas de seguridad de la transacción | Checkout de Shopify | ⚠️ Describirlas sin exagerar (el tema no hace afirmaciones de seguridad) |
| 14 | Costos totales en MXN, incluidos IVA, impuestos transfronterizos y envío | Precios con impuestos incluidos (texto de Shopify en ficha y carrito); envío en el checkout | ⚠️ El tema muestra «Impuestos incluidos» y «envío calculado en la pantalla de pago». **Impuestos transfronterizos sin evaluar** (envío desde el extranjero) |
| 15 | Comprobante de la transacción | Notificaciones de pedido de Shopify | ⚠️ Revisar plantillas de correo en español |
| 16 | Medios para obtener el comprobante fiscal | Proceso de facturación | ❌ |
| 17 | Forma, costos y plazos de entrega | Política de envíos + Configuración › Envíos | ❌ Plazos a México sin verificar (la plataforma da cifras calculadas para EE. UU.). «Envío gratis» en descripciones sin confirmar (B-13) |

Obligaciones adicionales que PROFECO cita para quienes se adhieren: respetar estrictamente la LFPC, no incitar a menores a comprar, mecanismos para grupos vulnerables y para resolver conflictos (mediación, conciliación, arbitraje o procedimientos de PROFECO).

## 3. Producto y operación (dropshipping)

| Tema | A validar | Estado |
|---|---|---|
| Características del producto | Datos del proveedor por escrito (materiales, medidas, látex, compatibilidad, batería, resistencia). Detalle en `docs/CATALOG.md` y el CSV privado | ❌ |
| Precios y costo total | Coste + envío del proveedor + comisión de la pasarela + IVA + posibles impuestos de importación + costo de devoluciones = margen real. Precio comparativo solo si es un precio anterior real (B-12) | ❌ |
| Impuestos e importación | Quién paga los impuestos al importar, si el envío llega desde fuera de México, y si el precio los incluye | ❌ Consultar con asesor fiscal |
| Envíos y plazos | Paquetería, cobertura nacional (no afirmarla hasta verificarla), plazos reales a México y seguimiento | ❌ |
| Cancelación, cambios y devoluciones | Qué acepta el proveedor, a dónde se devuelve, quién paga el envío de vuelta y plazos de reembolso | ❌ |
| Garantías | Solo las que el proveedor respalde por escrito | ❌ |
| Seguridad y normativa | Advertencias (látex, compresión, electrónica, pilas, juguetes con luz) y etiquetado comercial en español: revisar con un asesor qué Normas Oficiales Mexicanas aplican a cada producto | ❌ |
| Privacidad | Aviso de privacidad (LFPDPPP), consentimiento de marketing (el tema ya lo pide en suscripción y contacto) | ⚠️ |

## 4. Checklist de revisión de muestra (por producto, antes de publicarlo)

- [ ] Pedir **una muestra física** al proveedor, con el envío real a México, y anotar plazo y paquetería.
- [ ] Calidad, medidas y tallas frente a la ficha. Fotografiar la muestra (fotos propias = licencia resuelta).
- [ ] Material declarado (¿látex?), olor, costuras, cierres, batería y carga (electrónica).
- [ ] Etiquetado e instrucciones: ¿en español? ¿Qué falta según la normativa aplicable?
- [ ] **Embalaje**: protección, tamaño y peso real (para calcular el envío), ausencia de marcas o precios de terceros.
- [ ] **Costo total real**: producto + envío + impuestos de importación, si los hay + comisión de pago.
- [ ] **Devoluciones**: simular el proceso con el proveedor (dirección, costos, tiempos).
- [ ] **Trazabilidad**: número de seguimiento que funcione en México y que llegue al cliente por la notificación de envío de Shopify.
- [ ] Registrar el resultado en el CSV privado (columnas `chk_*`).

## 5. Integración opcional con el proveedor (sin instalar nada sin permiso)

La cuenta del curso usa **AutoDS**. Si el propietario lo decide:
1. **Importación**: siempre como borrador (ver `docs/CATALOG.md` §5).
2. **Pedidos**: AutoDS recibe el pedido de Shopify y lo tramita con el proveedor. Revisar a diario los pedidos en error.
3. **Seguimiento**: el número de seguimiento debe volver a Shopify (cumplimiento del pedido), para que el cliente reciba la notificación de envío en español.
4. **Stock y precio**: monitorización activa en AutoDS. Ante falta de stock, dejar de vender; no mostrar escasez inventada.
5. **Atención al cliente**: canal único (formulario de contacto, más correo y WhatsApp de negocio cuando existan), plazo de respuesta que se pueda cumplir y plantilla de respuesta para «¿dónde está mi pedido?».

No se ha seleccionado, instalado ni configurado ningún proveedor ni app desde el tema.

## 6. Localización es-MX (estado del tema)

| Punto | Estado |
|---|---|
| Idioma de la tienda | `es` (el tema usa `locales/es.json`); checkout en `es-mx` (comprobado al llegar al checkout en la fase 07) |
| Moneda | MXN configurada en Shopify; precios con `money` de Shopify («$ 588.95 MXN»). **Ningún precio ni moneda fijos en el código** (búsqueda en assets, secciones, snippets y layout: 0 resultados) |
| Textos revisados | «Provincia» → **«Estado»** (direcciones en México); «Tu carrito **está** vacío» (errata de Dawn); vocabulario es-MX en los textos GADAZOR («celular» no aparece; «cubrecuello» en lugar de «braga») |
| Títulos de páginas en el Admin | ⚠️ La página de contacto se llama «Contact» (inglés): renombrar a «Contacto» |
| Correos de notificación de Shopify | ⚠️ Revisar que estén en español |
| Distintivo PROFECO | No se usa ni se menciona en la tienda |

## 7. Repositorio

El repositorio GitHub es **público**: no se versionan costos ni identificadores del proveedor (están en `private/`, excluido de Git), ni datos personales del propietario.
