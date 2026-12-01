# GADAZOR — Requisitos de contenido y datos

> Lo que el tema necesita del comerciante para mostrarse con datos **reales y verificados**. Mientras falte, el bloque correspondiente queda oculto o con placeholder identificado (nunca con datos inventados).
>
> Estados: ❌ falta · ⚠️ hay dato sin verificar · ✅ confirmado

## 1. Marca e identidad

| Dato | Estado | Notas |
|---|---|---|
| Nombre comercial «GADAZOR» | ⚠️ | Coincide con el nombre de la tienda en la cuenta del curso («Gadazor»). Confirmar grafía y que no hay conflicto de marca (IMPI) |
| Logotipo definitivo (SVG o PNG ≥ 600 px de ancho, fondo transparente) | ❌ | Mientras tanto: wordmark tipográfico provisional (fase 02) |
| Favicon (cuadrado, ≥ 32 px) | ❌ | |
| Eslóganes «Supera tus límites» / «Equípate. Entrena. Evoluciona» | ⚠️ | Definidos en CLAUDE.md; confirmar uso |
| Licencia de fuentes Barlow Condensed / Inter | ⚠️ | Ambas están en la biblioteca de fuentes de Shopify; confirmar disponibilidad en el selector durante la fase 02 |
| Fotografía de marca (hero, colecciones) | ❌ | Fotos propias o con licencia comercial documentada. No usar imágenes de otras marcas |

## 2. Proveedor y producto

> Detalle por artículo: `docs/CATALOG.md` y el CSV privado `private/catalogo-trabajo-NO-IMPORTAR.csv`.

| Dato | Estado | Notas |
|---|---|---|
| Proveedor y acuerdo de dropshipping | ⚠️ | La cuenta del curso usa AutoDS; falta confirmar condiciones (tiempos, devoluciones, defectos) |
| Fotos de producto con autorización de uso | ❌ | Fotos del proveedor, verificando permiso |
| Títulos y descripciones en español | ⚠️ | 2 productos en tienda con título en español; 1 oculto con título en inglés («Magnetic Water Bottle Holder…») que hay que traducir o retirar |
| Precios de venta MXN | ⚠️ | La cuenta del curso muestra precios **sugeridos**; el precio lo fija el comerciante en Admin. El tema solo lee `product.price` |
| Precio comparado (`compare_at_price`) | ❌ | Solo si existe un precio anterior real; si no, vacío (sin descuentos falsos) |
| Inventario / política de existencias | ❌ | Definir en Admin si se vende sin stock local (dropshipping) |
| Variantes (tallas, colores) y guías de tallas reales | ❌ | Manga de compresión, guantes, plantillas requieren tabla de tallas del proveedor |
| Materiales (confirmar **látex** en plantillas) | ❌ | Aviso de látex obligatorio si se confirma |
| Precauciones de uso (compresión, electrónica, baterías) | ❌ | Sin afirmaciones médicas ni de prevención de lesiones |
| Especificaciones de wearables (reloj, sensor cardiaco) | ❌ | Solo características verificadas del proveedor; sin precisión médica |
| Contenido del paquete | ❌ | |
| Garantía del producto | ❌ | No mostrar ninguna garantía hasta que exista por escrito |
| Peso y dimensiones (para envío) | ❌ | |

## 3. Colecciones

| Dato | Estado |
|---|---|
| Crear las 6 colecciones en Admin y confirmar handles (`entrenamiento-fitness`, `soporte-confort`, `tecnologia-deportiva`, `hidratacion`, `ciclismo-outdoor`, `deportes-recreacion`) | ❌ |
| Imagen y descripción breve de cada colección | ❌ |
| Asignación de productos a colecciones | ❌ |

## 4. Envíos

| Dato | Estado | Notas |
|---|---|---|
| Zonas y tarifas de envío en México | ❌ | Configurar en Admin › Envío |
| «Envío gratis» | ⚠️ | La cuenta del curso indica que el envío va incluido en el precio. **No se mostrará** en el tema hasta que el comerciante lo confirme y esté configurado en Admin |
| Tiempos de entrega | ⚠️ | La cuenta muestra estimaciones del proveedor de 10–15 días (cifras de Estados Unidos, no de México). No publicar plazos hasta validarlos para México |
| Seguimiento de pedidos | ❌ | |

## 5. Pagos

| Dato | Estado | Notas |
|---|---|---|
| Pasarela(s) activas en Admin | ⚠️ | Según el tema en Shopify: Apple Pay, Google Pay, Maestro, Mastercard, PayPal, Shop Pay, Visa. Los iconos del footer se generan con `shop.enabled_payment_types` (dato real). Confirmar que es lo deseado |
| Meses sin intereses, OXXO, etc. | ❌ | No mencionarlos salvo que estén habilitados |

## 6. Contacto y atención

| Dato | Estado |
|---|---|
| Correo de atención al cliente | ❌ |
| Teléfono / WhatsApp | ❌ (no inventar) |
| Horario de atención | ❌ |
| Redes sociales (URLs reales) | ❌ |
| Dirección o domicilio fiscal (si se publica) | ❌ |

## 7. Legal y políticas (México)

| Documento | Estado | Notas |
|---|---|---|
| Aviso de privacidad (LFPDPPP) | ⚠️ | Existe en Admin (detectado por el tema); revisar contenido |
| Términos y condiciones | ❌ | |
| Política de envíos | ❌ | |
| Política de devoluciones y reembolsos | ❌ | Revisar lineamientos de PROFECO para tiendas virtuales |
| Razón social / RFC / datos del proveedor del servicio | ❌ | Requisitos de información al consumidor |
| Facturación (CFDI) si aplica | ❌ | |
| Consentimiento para newsletter | ❌ | Texto de consentimiento claro en el formulario |

## 8. Configuración de Shopify (Admin, la hace el comerciante)

| Dato | Estado |
|---|---|
| Idioma principal `es` (o `es-MX`) publicado | ⚠️ La cuenta del curso indica `es`; verificar |
| Mercado México y moneda MXN | ⚠️ La cuenta indica MX/MXN; verificar en Admin › Mercados |
| Menús: principal (Inicio, Tienda, Fitness, Tecnología, Outdoor) y footer | ❌ (fase 03 documentará la configuración exacta) |
| Páginas: contacto, sobre nosotros, preguntas frecuentes | ❌ |
| Dominio propio | ❌ |
| Correo del remitente | ❌ |
