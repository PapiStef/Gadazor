# GADAZOR — Configuración en el Admin de Shopify

> Lo que el tema **no** puede configurar por sí mismo. Se hace en el Admin de Shopify; el tema lo muestra automáticamente.
> Última actualización: fase 08 (2026-12-02).

## 1. Menús (Tienda online › Navegación)

El header y el footer leen menús de Shopify; el tema no tiene enlaces fijos.

### Menú principal (identificador `main-menu`, ya existe en toda tienda)

Primero hay que crear las colecciones (ver `docs/CONTENT_REQUIREMENTS.md` §3).

| Elemento | Enlazar a | Submenú (arrastrar bajo «Tienda») |
|---|---|---|
| Inicio | Página de inicio | — |
| Tienda | Colecciones › Todos los productos | Entrenamiento y fitness · Soporte y confort · Tecnología deportiva · Hidratación · Ciclismo y outdoor · Deportes y recreación |
| Fitness | Colección `entrenamiento-fitness` | — |
| Tecnología | Colección `tecnologia-deportiva` | — |
| Outdoor | Colección `ciclismo-outdoor` | — |

- En escritorio, «Tienda» se abre como desplegable (teclado: Intro abre, Escape cierra). En móvil, como submenú del menú lateral.
- No enlaces colecciones vacías ni páginas que no existen.
- Para usar otro menú: Personalizar › Encabezado › Menú.

### Menú del footer (identificador `footer`, ya existe)

| Elemento | Enlazar a | Cuándo añadirlo |
|---|---|---|
| Contacto | Páginas › Contacto (plantilla `page.contact`) | Cuando la página exista con datos reales |
| Preguntas frecuentes | Páginas › Preguntas frecuentes | Solo con respuestas verificadas |
| Buscar | Buscar | Ya viene por defecto |

- Las **políticas no van en este menú**: el footer muestra automáticamente las que existan en Configuración › Políticas (aviso de privacidad, reembolsos, envíos, términos), con la opción «Mostrar enlaces a políticas» activada.
- Una columna del footer cuyo menú esté vacío **no se muestra** en la tienda. En el editor aparece con un aviso para que se pueda configurar.

## 2. Políticas (Configuración › Políticas)

Requisito previo para el lanzamiento (bloqueo B-04). Además:
- **La suscripción del footer no se muestra hasta que exista el aviso de privacidad.** La suscripción recoge datos personales (LFPDPPP). Se puede desactivar este requisito en Personalizar › Pie de página › «Mostrar la suscripción solo si existe aviso de privacidad», pero no se recomienda.
- El enlace «Aviso de privacidad» bajo el campo de correo se añade solo cuando la política existe.

## 3. Barra de anuncios (Personalizar › Encabezado › Barra de anuncios)

- **Desactivada por defecto.** Tiene un texto neutro preparado («Equípate. Entrena. Evoluciona.»).
- Actívala solo con mensajes **verificados**. Ejemplos:
  - ✅ «Pagos procesados por Shopify», solo si es cierto para las pasarelas configuradas.
  - ✅ Una promoción con condiciones reales y fecha de fin.
  - ❌ «Envío gratis», salvo que esté configurado en Envíos para todo México.
  - ❌ Plazos de entrega no confirmados.
  - ❌ Urgencia falsa («¡Últimas unidades!»).

## 4. Header

| Ajuste | Valor por defecto | Dónde |
|---|---|---|
| Esquema de color | Carbon (`scheme-3`) | Personalizar › Encabezado |
| Esquema del menú (desplegables y menú móvil) | Carbon | Personalizar › Encabezado |
| Header fijo | «Al desplazar hacia arriba»: se oculta al bajar y reaparece al subir (72 px en escritorio) | Personalizar › Encabezado › Encabezado fijo |
| Logo | Vacío → wordmark provisional | Configuración del tema › Logo |
| Búsqueda predictiva | Activada (nativa de Shopify) | Configuración del tema › Entrada de búsqueda |

Si fallan las sugerencias de búsqueda, se muestra un aviso y el formulario sigue llevando a la página de resultados (`/search`).

## 5. Footer

| Elemento | Origen del dato |
|---|---|
| Columnas «Explora» y «Ayuda» | Menús `main-menu` y `footer` (editable por bloque) |
| Suscripción | Formulario nativo de clientes (`{% form 'customer' %}`), con etiqueta `newsletter`. Los suscriptores aparecen en Clientes con consentimiento de marketing |
| Iconos de pago | Automáticos: solo las pasarelas **habilitadas** en Configuración › Pagos |
| Redes sociales | Configuración del tema › Redes sociales. Solo aparecen las que tengan URL; no hay ninguna por defecto |
| Selector de país/idioma | Solo aparece si hay más de un mercado o idioma activo |
| Políticas | Automáticas (ver §2) |

## 6. Idioma y moneda

- El tema usa `locales/es.json`. Comprueba en Configuración › Idiomas que el español es el idioma principal publicado.
- La moneda (MXN) se configura en Configuración › Mercados. El tema nunca fija la moneda.

## 7. Portada (Tienda online › Personalizar › Página de inicio)

| Sección | Qué configurar | Si se deja vacía |
|---|---|---|
| GADAZOR: hero | Imagen de escritorio (≥ 2400 × 1200 px) y móvil (≥ 1100 × 1400 px) con licencia, velo, colección del botón | Fondo gráfico Carbon; el botón lleva al catálogo completo |
| GADAZOR: franja informativa | Solo datos verificados (p. ej. pagos realmente habilitados) | Desactivada / oculta |
| GADAZOR: categorías | Una colección por bloque (hasta 6) | Oculta en la tienda; placeholders solo en el editor |
| Equipo destacado | Colección con productos, número de productos y columnas | Oculta en la tienda; aviso solo en el editor |
| GADAZOR: banner editorial | Imagen opcional, texto y enlace del botón | Banda Volt gráfica; el botón lleva al catálogo |
| GADAZOR: beneficios | Revisar los 3 textos (deben ser comprobables) | Los bloques sin título se ocultan |
| Preguntas frecuentes | Activar y añadir filas solo con respuestas reales | Desactivada |

Las secciones se pueden reordenar, ocultar o añadir desde el editor (todas tienen preset).

## 8. Páginas de confianza (Tienda online › Páginas)

| Página | Plantilla | Qué escribir en el Admin |
|---|---|---|
| Sobre nosotros | `page.about` | Título «Sobre nosotros». El cuerpo es opcional: la plantilla ya incluye la introducción, «Cómo trabajamos» y el CTA, editables en Personalizar |
| Preguntas frecuentes | `page.faq` | Título «Preguntas frecuentes». Las preguntas se editan en Personalizar; cada respuesta puede enlazar a una política |
| Contacto | `page.contact` (ya asignada) | Renombrar el título «Contact» → «Contacto». Teléfono, WhatsApp y horario se añaden en Personalizar › Datos de contacto, solo si son reales |

Después, añadir «Sobre nosotros» y «Preguntas frecuentes» al menú `footer` (columna «Ayuda»).

## 9. SEO (Tienda online › Preferencias y cada producto, colección y página)

- **Título y meta description** de la tienda (Preferencias).
- **Imagen para redes sociales** (Preferencias): se usa en Open Graph cuando la página no tiene imagen propia.
- Por producto, colección y página: «Publicación en motores de búsqueda» → título y descripción únicos de 120–155 caracteres, sin promesas ni repetición de palabras clave.
- Texto alternativo de cada imagen de producto: describir la foto.
- Guía completa en `docs/AUDIT.md` §4.
