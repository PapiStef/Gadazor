# GADAZOR — Catálogo y datos de dropshipping

> Fase 05 · 2026-12-01. Documento de trabajo: **ningún dato de aquí está verificado ni publicado**.
> Los costes e identificadores del proveedor están solo en el CSV privado `private/catalogo-trabajo-NO-IMPORTAR.csv`, que **no se sube al repositorio** (el repositorio es público).

## 1. Estado real de la tienda (leído hoy)

| Dato | Valor |
|---|---|
| Productos publicados en la tienda online | 2: botella de agua para muñeca (3 variantes de color) y manga de compresión para rodilla (9 variantes de «Color y talla») |
| Producto oculto | 1, con título en inglés («Magnetic Water Bottle Holder…»). No forma parte de los 12; traducir o retirar (bloqueo B-10) |
| Colecciones | Solo `frontpage` («Home page»). Las 6 colecciones de GADAZOR **no existen** todavía |
| Precio comparativo | Ambos productos tienen `compare_at_price` (882.99 frente a 588.95; 587.99 frente a 391.95). El tema los muestra como «Oferta». **Confirmar que son precios anteriores reales** (PROFECO: precio de referencia ficticio = publicidad engañosa) |
| Filtros nativos disponibles | Disponibilidad y Precio (los que Shopify ofrece sin configurar nada). No se ha instalado Search & Discovery |
| Proveedor | Plataforma AutoDS (según la cuenta del curso). Condiciones sin confirmar por escrito |

## 2. Los 12 artículos

Nombres comerciales propuestos en **es-MX**: descriptivos y sin afirmaciones no verificadas. No llevan «GADAZOR» en el nombre para no sugerir fabricación propia.

| # | Artículo (brief) | Nombre comercial propuesto (es-MX) | Colección (handle propuesto) | ¿En la tienda? | Atención especial |
|---|---|---|---|---|---|
| 1 | Guantes de entrenamiento | Guantes de entrenamiento para gimnasio | `entrenamiento-fitness` | No | Verificar si incluyen muñequera antes de mencionarlo |
| 2 | Cinta para cabello | Banda deportiva para el cabello | `entrenamiento-fitness` | No | Material y absorción: solo datos del proveedor |
| 3 | Manga de compresión de rodilla | Rodillera de compresión con correas ajustables | `soporte-confort` | **Sí** («Manga de compresión para rodilla con correas ajustables») | Compresión: **sin** promesas de curación, prevención de lesiones ni tratamiento. Guía de tallas real obligatoria |
| 4 | Plantillas deportivas de látex | Plantillas deportivas de látex | `soporte-confort` | No | **Aviso de látex** (alergias) si se confirma el material. Sin promesas terapéuticas. Tallas |
| 5 | Reloj inteligente | Reloj inteligente deportivo | `tecnologia-deportiva` | No | **Sin precisión médica.** Pantalla, sensores, batería y compatibilidad solo si están verificados |
| 6 | Sensor cardiaco | Sensor de frecuencia cardiaca | `tecnologia-deportiva` | No | Tipo (banda de pecho o brazo), protocolos (Bluetooth/ANT+) y apps compatibles: verificar. Sin uso médico |
| 7 | Botella de muñeca | Botella de agua para muñeca | `hidratacion` | **Sí** («Botella de agua para muñeca: corre e hidrátate con las manos libres») | Capacidad y material (¿libre de BPA?) solo si está certificado |
| 8 | Guante sin dedos | Guantes de ciclismo de medio dedo | `ciclismo-outdoor` | No | En la plataforma el enfoque sugerido es «gimnasio»; decidir el uso y describirlo con coherencia |
| 9 | Braga deportiva | Cubrecuello deportivo | `ciclismo-outdoor` | No | ⚠️ **En México «braga» significa ropa interior**: usar «cubrecuello» o «bandana tubular» |
| 10 | Braga polar | Cubrecuello de forro polar | `ciclismo-outdoor` | No | Igual que el 9. «Térmico» solo si el proveedor lo acredita |
| 11 | Pelotas de tenis de entrenamiento | Pelotas de tenis para entrenamiento | `deportes-recreacion` | No | ⚠️ El candidato de la plataforma es una **base de entrenamiento de tenis** (con pelota de rebote), no un paquete de pelotas: confirmar qué producto es |
| 12 | Balón flotante LED | Balón flotante con luz LED | `deportes-recreacion` | No | Pilas o batería, edad recomendada, superficies y advertencias de seguridad para niños |

## 3. Campos que verificar por artículo

Cada fila del CSV privado tiene estas columnas vacías hasta tener el dato confirmado por escrito:

| Grupo | Campos |
|---|---|
| Proveedor | SKU del proveedor, ID en la plataforma, coste unitario, **moneda del coste**, coste y país de origen del envío, stock del proveedor |
| Producto | Fotos y **licencia de uso**, dimensiones, peso (g), material (¿látex?), tallas y tabla de medidas, variantes (color/talla), compatibilidad, funciones verificadas, contenido de la caja, cuidados, advertencias |
| Venta (México) | Precio de venta MXN (**lo decide el comerciante**), precio comparativo (solo si existe un precio anterior real), tiempo y costo de entrega **a México**, devoluciones, garantía |
| Checklist | Proveedor verificado · fotos con licencia · textos sin promesas · precio decidido · metafields completos · pedido de prueba revisado |

Las cifras de coste, envío y días que da la plataforma están **calculadas para Estados Unidos** y con moneda sin confirmar. En el CSV figuran como «referencia» y **no** sirven para fijar precios ni plazos en México.

## 4. Metafields propuestos (namespace `gadazor`)

**No se han creado definiciones en Shopify** (requiere autorización). Se crean en Admin › Configuración › Datos personalizados › Productos, con **exactamente** este namespace y estas claves. La ficha de producto ya los lee (bloque «GADAZOR: información del producto», fase 06) y oculta cada apartado vacío.

| Clave | Tipo de Shopify | Contenido | Si está vacío |
|---|---|---|---|
| `gadazor.beneficios` | `list.single_line_text_field` | Características **confirmadas** del producto (no promesas), una por entrada | Se oculta la lista |
| `gadazor.especificaciones` | `multi_line_text_field` | Una especificación por línea, «Nombre: valor» (p. ej. «Capacidad: 300 ml») | Se oculta la tabla de especificaciones |
| `gadazor.material` | `single_line_text_field` | Composición declarada por el proveedor | Se oculta |
| `gadazor.contiene_latex` | `boolean` | `true` solo si se confirma | `false`/vacío: sin aviso. ⚠️ No publicar plantillas sin haber decidido este campo |
| `gadazor.guia_tallas` | `page_reference` | Página con la tabla de tallas real | Sin enlace a guía de tallas |
| `gadazor.contenido_caja` | `list.single_line_text_field` | Un elemento por entrada | Se oculta |
| `gadazor.cuidados` | `multi_line_text_field` | Lavado y uso | Se oculta |
| `gadazor.compatibilidad` | `multi_line_text_field` | Wearables: sistemas, apps, protocolos | Se oculta |
| `gadazor.advertencias` | `multi_line_text_field` | Precauciones (compresión, electrónica, piezas pequeñas…) | Se oculta, salvo el aviso de látex automático si `contiene_latex` = true |
| `gadazor.dimensiones` | `single_line_text_field` | «L × A × H cm» | Se oculta |

Lo que ya existe de forma nativa en Shopify **no se duplica**: peso de la variante, SKU, código de barras, inventario, proveedor (`vendor`) y tipo de producto.

## 5. Proceso manual de importación segura

1. **Completar la fila del CSV privado** con datos confirmados por escrito (proveedor, fotos con licencia, medidas, material, tiempos y costos de envío a México, devoluciones y garantía). Mientras haya un campo crítico vacío, el producto no se importa.
2. **Importar desde AutoDS como borrador** (estado *Draft*, sin publicar en el canal Tienda online).
3. **Editar en el Admin** de Shopify:
   - título con el nombre comercial es-MX;
   - descripción sin promesas (ver CLAUDE.md › Veracidad);
   - imágenes con texto alternativo;
   - variantes y opciones en español;
   - SKU y peso;
   - metafields `gadazor.*`.
4. **Precio**: lo fija el comerciante. Deja el precio comparativo **vacío** salvo que exista un precio anterior real y documentado.
5. **Asignar la colección** que le corresponda (sección 2).
6. **Revisar en la preview** del tema de desarrollo: ficha, colección, búsqueda, carrito, móvil y escritorio.
7. **Publicar** en el canal Tienda online solo con el checklist completo.
8. En la cuenta del curso, registrar los cambios de la tienda (nombre, precio, visible u oculto) con sus herramientas.

### Comprobación de pedidos y stock del proveedor (antes y después del lanzamiento)
- En AutoDS: monitorización de **stock** y de **precio** activa en cada producto. Decidir qué hacer si el proveedor se queda sin stock (p. ej. dejar de vender) y con qué margen.
- **Pedido de prueba** de extremo a extremo antes del lanzamiento: el comerciante activa el modo de prueba de pagos (cambio en Pagos, solo con su autorización) o hace un pedido real controlado. Comprueba que AutoDS lo recibe, que se puede hacer con el proveedor, que el seguimiento llega al cliente y que la moneda es correcta (MXN).
- **Revisión semanal**: pedidos en error en AutoDS, tiempos reales de entrega a México y devoluciones.
- **Nunca** se simula la sincronización ni se modifica el catálogo de producción desde el tema.

## 6. Comportamiento del tema en el catálogo (verificado en la preview real)

- Colección y catálogo completo: rejilla de 2 columnas (móvil) y 4 (escritorio), imágenes cuadradas con `srcset`, 24 productos por página con paginación de Dawn.
- Precio con el formato de moneda de la tienda («$ 588.95 MXN»). El precio comparativo y el badge «Oferta» solo aparecen cuando `compare_at_price` es mayor que el precio (lógica de Dawn). Badge «Agotado» si no hay disponibilidad.
- Compra rápida: los productos con variantes muestran «Seleccionar opciones», que abre el selector; **nunca se añade una variante arbitraria**. Los productos de una sola variante la añaden directamente, y el botón se desactiva si está agotada.
- Filtros: los nativos que ofrezca la tienda (hoy Disponibilidad y Precio). Ordenación nativa.
- Estados vacíos: colección sin productos y búsqueda sin resultados, con salida al catálogo completo; con filtros, mensaje de Dawn para quitarlos.

## 7. Plantillas deportivas de látex: tallas y aviso (2026-12-02)

Producto publicado en la tienda con **una sola variante** («Default Title», 349.00 MXN): hoy el cliente **no puede elegir talla**.

### Datos del proveedor (AutoDS, consulta de solo lectura)
| Opción | Valores que ofrece el proveedor |
|---|---|
| **Talla de zapato** | EU 35-36 · EU 37-38 · EU 39-40 · EU 41-42 · EU 43-44 · EU 45-46 |
| Presentación y color | 1, 2, 4 u 8 pares · negro, gris, verde o naranja (no todas las combinaciones existen) |
| Material | El título del proveedor dice «látex»; algunas reseñas y un anuncio mencionan «espuma viscoelástica» y «PU» → **confirmar con una muestra** |
| Envío | Desde China; la plataforma estima 10 días (reseñas desde México indican ~20 días) → no publicar plazos sin verificar |

### Cómo añadir las tallas (lo hace el propietario; el tema no puede crear variantes)
**Opción A — Admin de Shopify** (Productos › Plantillas deportivas de látex › Variantes):
1. «Agregar opciones como tamaño o color» → nombre de la opción: **Talla** → valores: `EU 35-36`, `EU 37-38`, `EU 39-40`, `EU 41-42`, `EU 43-44`, `EU 45-46`.
2. (Opcional) Segunda opción **Color** con los colores que vayas a vender, solo los que el proveedor tenga en **1 par**.
3. Precio de cada variante: lo decides tú (el coste del proveedor no varía por talla, pero sí por número de pares).
4. **SKU / vínculo con AutoDS**: cada variante de Shopify debe enlazarse con la variante del proveedor de la misma talla (y color). Si no, AutoDS podría pedir la talla equivocada.

**Opción B — AutoDS**: editar el producto importado y activar las variantes de «Talla de zapato» (y color) que quieras vender; AutoDS las sincroniza con Shopify ya enlazadas. **Recomendada**, porque evita errores de enlace.

Después de añadirlas, el tema mostrará automáticamente el selector de talla, y la compra rápida del catálogo abrirá el selector en lugar de añadir directamente. No hace falta tocar el tema.

### Guía de tallas (recomendado)
Crear una página «Guía de tallas — plantillas» con la tabla EU del proveedor y, si se confirma, la longitud en cm de cada talla. Enlazarla con el metafield `gadazor.guia_tallas` (el tema muestra el enlace junto a la ficha). Mientras no haya medidas en cm verificadas, **no publicar equivalencias a talla mexicana** (varían por fabricante).

### Aviso de látex (ya implementado en el tema)
- El bloque «GADAZOR: aviso de seguridad» muestra **«Contiene látex, según el proveedor»** antes del botón de compra en cualquier producto cuyo título o etiquetas mencionen «látex».
- Si confirmas el material: crea el metafield `gadazor.contiene_latex` = verdadero → el aviso pasa a «Contiene látex».
- Si la muestra demuestra que **no** es látex: pon el metafield en falso (el aviso desaparece) y cambia el título del producto.

### Revisión tras añadir las tallas (2026-12-02, 11:50 hora de la tienda)
| Comprobación | Resultado |
|---|---|
| Opción en Shopify | «Talla de zapato compatible»: 35, 36, 37, 38, 39, 40, 41, 42, 43, 44 (10 variantes, 349.00 cada una) |
| Disponibilidad | ⛔ **0 de 10 variantes disponibles**: el producto aparece como **agotado** y no se puede comprar |
| AutoDS | ⚠️ La lista de productos a la vista según AutoDS solo incluye la botella y la manga: **las plantillas no aparecen** (tampoco el sensor). Si no están enlazadas, AutoDS no sincroniza su stock ni tramita sus pedidos |
| Correspondencia con el proveedor | ⚠️ El proveedor vende **rangos** (EU 35-36, 37-38, 39-40, 41-42, 43-44, 45-46); la tienda tiene tallas sueltas. 35 y 36 deben enlazarse ambas con «EU35-36», y así sucesivamente. La 45-46 no se ofrece |
| Etiqueta | ⚠️ «35…44» sin «EU»: en México la talla de calzado se expresa en centímetros (22–31) y puede confundirse |
| Tema | ✅ Selector, variantes no disponibles tachadas, «Agotado», botón desactivado, aviso de látex, sin desbordamiento, axe 0 (1440 y 390 px); en el catálogo, compra rápida → «Seleccionar opciones» |

Recomendación: usar en Shopify **los mismos rangos del proveedor** («Talla (EU)»: EU 35-36 … EU 43-44 o EU 45-46). Es lo que realmente se envía, evita errores de enlace y reduce de 10 a 5–6 variantes. Después: comprobar en AutoDS que el producto está enlazado a esta ficha de Shopify y que el stock se sincroniza (o desactivar el seguimiento de inventario en Shopify si AutoDS gestiona la disponibilidad), y añadir una guía de tallas con medidas en cm verificadas.

### Segunda revisión: productos reimportados desde AutoDS (2026-12-02)
Las fichas `plantillas-deportivas-de-latex` y `sensor-de-frecuencia-cardiaca-ant-y-bluetooth` **ya no existen (404)**. Se sustituyeron por dos productos reimportados:

| Comprobación | Plantillas (`latex-sport-insoles-…`) | Sensor (`h303-heart-rate-sensor-…`) |
|---|---|---|
| Enlace con AutoDS | ✅ Aparece en AutoDS | ✅ Aparece en AutoDS |
| Variantes y disponibilidad | ✅ 24 (4 colores × 6 tallas EU 35-36 … 45-46), **todas disponibles** | ✅ 2 (modelos H64 y H303), disponibles |
| Precio | 396.00 (antes 349.00) · sin comparativo | 936.00 / 993.00 · sin comparativo |
| Opciones | ⚠️ En inglés: «Color: Grey, Orange, Green, Black», «Shoe Size: Eu35-36…» y **tallas desordenadas** | ⚠️ La opción se llama «Color», pero sus valores son **modelos** («H64 Hr Monitor», «H303 Hr Monitor») |
| Descripción | ⚠️ Empieza con el título del proveedor en inglés («…Orthotic…»: tono médico) | ⚠️ Igual (título en inglés) y **12 imágenes cargadas desde el servidor del proveedor, sin texto alternativo** (falla de accesibilidad, carga externa, licencia sin verificar) |
| Fotos | ⚠️ La 1.ª lleva texto publicitario del proveedor en inglés | Revisar |
| URL | ⚠️ Handle en inglés y muy largo; la URL antigua da 404 | Igual |
| Tema | ✅ Dos selectores, botón activo, aviso de látex antes del botón, sin desbordamiento, axe 0; catálogo con «Seleccionar opciones» | ✅ Funciona; axe falla solo por las imágenes de la descripción |

Pasos para el propietario:
1. **Opciones en español**: «Color»: Gris, Naranja, Verde, Negro. «Talla (EU)»: EU 35-36, EU 37-38, EU 39-40, EU 41-42, EU 43-44, EU 45-46, **en este orden**. Sensor: renombrar la opción a «Modelo» (H64 / H303) y explicar en la descripción en qué se diferencian, con datos del proveedor.
2. **Descripciones**: quitar la primera línea en inglés. En el sensor, eliminar las imágenes incrustadas o subirlas a Shopify con texto alternativo y licencia.
3. **URL**: cambiar el handle a uno corto en español (p. ej. `plantillas-deportivas-latex`, `sensor-frecuencia-cardiaca`). Crear **redirecciones** (Tienda online › Navegación › Redirecciones de URL) desde las URL antiguas, que dan 404.
4. **AutoDS**: revisar que, tras traducir las opciones, cada variante sigue enlazada con la del proveedor (talla y color; 1 par). Comprobar también la moneda y el precio de venta: AutoDS registra para estos dos productos precios distintos de los de la tienda.
5. **Fotos**: preferir imágenes sin texto en inglés; idealmente, fotos propias de una muestra.

### Tercera revisión (2026-12-02, tras «Ya lo corregí»)
Lectura pública de la tienda (`products.json`), vista previa del tema de desarrollo (390 px + axe) y consulta de solo lectura en AutoDS. No se modificó nada en la tienda ni en AutoDS.

| Comprobación | Plantillas | Sensor |
|---|---|---|
| Línea en inglés al inicio de la descripción | ✅ Eliminada | ✅ Eliminada |
| Variantes | ✅ 24, todas disponibles · 396.00 · sin comparativo | ✅ Ahora 1 variante (H303), disponible |
| Opciones | ⚠️ Siguen en inglés y desordenadas: «Color: Grey, Orange, Green, Black» · «Shoe Size: Eu35-36, Eu43-44, Eu45-46, Eu39-40, Eu41-42, Eu37-38» | ⚠️ «Color: H303 Hr Monitor». Con una sola variante conviene **eliminar la opción** (o llamarla «Modelo») |
| Imágenes en la descripción | ✅ Ninguna | ⚠️ **9** imágenes del servidor del proveedor sin texto alternativo (antes 12): axe `image-alt (9)` |
| Precio Shopify vs AutoDS | ✅ 396 / 396 | ⚠️ **598.00 en Shopify, 936 en AutoDS**: confirmar cuál es el correcto antes de vender (riesgo de vender por debajo del costo o de que AutoDS reescriba el precio) |
| URL | ⚠️ Handle largo en inglés; URL antigua en 404 sin redirección | ⚠️ Igual |
| Tema | ✅ Aviso de látex antes del botón, axe 0, sin desbordamiento | ✅ Funciona; axe solo falla por las imágenes de la descripción |

Los 4 productos tienen la misma hora de actualización, lo que sugiere una sincronización masiva de AutoDS: si las opciones y el handle se cambiaron en AutoDS, puede que no se hayan enviado a Shopify. Recomendación: cambiar opciones, handle y redirecciones **directamente en el Admin de Shopify** (Productos › editar opción / Buscadores › Identificador de URL, marcando «Crear redirección de URL») y luego comprobar en AutoDS que cada variante sigue enlazada.

### Cuarta revisión (2026-12-02, 13:08 hora de la tienda)
Solo lectura (tienda pública, vista previa del tema de desarrollo a 390 px + axe, AutoDS).

| Comprobación | Plantillas | Sensor |
|---|---|---|
| URL | ✅ `plantillas-deportivas-latex` (200) | ✅ `sensor-frecuencia-cardiaca` (200) |
| Redirección desde las URL antiguas | ⚠️ Las 3 anteriores (incluida la larga en inglés) dan 404 | ⚠️ Igual |
| Opciones | ⚠️ «Talla (EU)» ya en español, pero valores «Eu35-36…» desordenados; «Color» sigue en inglés (Grey, Orange, Green, Black) | ✅ Sin opciones (variante única): la ficha no muestra selector |
| Descripción | ✅ En español, sin afirmaciones médicas ni imágenes. La lista «Tallas disponibles» está desordenada | ⚠️ 9 imágenes del servidor del proveedor sin texto alternativo (axe `image-alt (9)`). Afirma ANT+ y Bluetooth simultáneos, resistencia al sudor y bajo consumo: confirmar con el proveedor (B-18) |
| Precio Shopify / AutoDS | ✅ 396 / 396 | ⚠️ **798.00 / 936**: siguen sin coincidir |
| Tema | ✅ Aviso de látex antes del botón, axe 0, sin desbordamiento | ✅ Sin selector, botón activo, sin desbordamiento |

### Quinta revisión: cambios aplicados en la tienda (2026-12-02)
Con autorización del propietario («continúa con lo demás») y acceso Admin API mediante `shopify store auth` (permisos: productos, navegación y lectura de envíos). Copia previa: `private/backup-productos-2026-12-02.json` (fuera de Git).

| Cambio | Resultado verificado |
|---|---|
| Plantillas: colores Grey/Orange/Green/Black → Gris/Naranja/Verde/Negro | ✅ 24 variantes con los mismos IDs, precios y SKU; correspondencia color/talla correcta (0 errores) |
| Plantillas: tallas Eu35-36… → EU 35-36 … EU 45-46, en orden (selector y línea «Tallas disponibles») | ✅ Selector ordenado en la vista previa; axe 0; aviso de látex presente |
| Sensor: 9 imágenes del servidor del proveedor eliminadas de la descripción | ✅ axe 0 (antes `image-alt (9)`) |
| Manga: «La manga de compresión Gadazor» → «Esta manga de compresión» | ✅ (B-14) |
| Redirecciones 301: 2 URL antiguas de las plantillas y 2 del sensor | ✅ Todas responden 301 a la URL nueva |
| Envío gratis (B-13) | ✅ Tarifa «Envío gratis» 0.00 MXN a México en el carrito (solo lectura de tarifas; carrito vaciado) |

Sin cambios: precios (el propietario confirmó **798** para el sensor), títulos, visibilidad, «Garantía de 14 días» y las afirmaciones técnicas del sensor (B-18). Pendiente en AutoDS: precio 798 del sensor y revisión del enlace de variantes de las plantillas.
