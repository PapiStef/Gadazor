#!/usr/bin/env python3
"""Inserta/actualiza las traducciones de GADAZOR en los locales del tema.

Inserta texto (sin reformatear el resto del archivo de Dawn) y valida el JSON.
Idempotente: si el bloque ya existe, lo sustituye.
Uso: python3 -I scripts/gadazor_locales.py theme
"""
import json
import re
import sys

STOREFRONT = {
    "es": {
        "brand": {
            "tagline": "Supera tus límites",
            "tagline_secondary": "Equípate. Entrena. Evoluciona.",
        },
        "style_guide": {
            "eyebrow": "Uso interno · QA",
            "title": "Sistema de diseño",
            "lead": "Tokens y componentes de GADAZOR aplicados sobre el tema. Revisa cada esquema de color, estado e interacción antes de lanzar.",
            "internal_note": "Página interna: no enlazar en menús ni mostrar a clientes",
            "palette": "Paleta",
            "swatch_carbon": "Fondos oscuros y texto principal",
            "swatch_volt": "Acento y botón primario. Nunca como texto sobre fondo claro",
            "swatch_white": "Fondo principal y texto sobre oscuro",
            "swatch_silver": "Fondos secundarios y separadores",
            "swatch_graphite": "Footer y superficies oscuras secundarias",
            "typography": "Tipografía",
            "eyebrow_sample": "Antetítulo",
            "heading_sample": "Título de sección",
            "body_sample": "Texto de ejemplo para revisar la legibilidad del cuerpo de texto: longitud de línea, interlineado y contraste sobre cada fondo.",
            "body_sample_short": "Texto de ejemplo sobre este esquema de color.",
            "caption_sample": "Texto auxiliar de ejemplo",
            "schemes": "Componentes por esquema de color",
            "scheme_label": "Esquema {{ number }}",
            "button_primary": "Primario",
            "button_secondary": "Secundario",
            "button_disabled": "Deshabilitado",
            "button_tertiary": "Terciario",
            "button_link": "Enlace",
            "tag_outline": "Etiqueta",
            "tag_subtle": "Suave",
            "tag_inverse": "Inversa",
            "tag_accent": "Acento",
            "messages": "Mensajes",
            "message_title": "No se pudo completar la acción",
            "message_error": "Mensaje de error de ejemplo. Explica qué ocurrió y cómo resolverlo.",
            "message_success": "Mensaje de confirmación de ejemplo.",
            "message_warning": "Mensaje de aviso de ejemplo.",
            "message_info": "Mensaje informativo de ejemplo.",
            "empty_states": "Estado vacío",
            "empty_title": "No hay resultados",
            "empty_text": "Ejemplo de estado vacío: indica qué pasó y ofrece una salida.",
            "empty_secondary": "Buscar",
            "cards": "Cards de colección y producto",
            "cards_placeholder_note": "Placeholders de Dawn: elige una colección en el editor para ver productos reales",
        },
        "search": {
            "predictive_error": "No pudimos cargar las sugerencias. Pulsa Intro o el botón de búsqueda para ver todos los resultados.",
        },
        "footer": {
            "privacy_link": "Aviso de privacidad",
            "empty_menu_editor": "Menú sin enlaces: asigna o completa un menú en Tienda online › Navegación. Esta columna no se muestra en la tienda.",
            "newsletter_hidden_editor": "Suscripción oculta: falta el aviso de privacidad (Configuración › Políticas). Puedes desactivar este requisito en los ajustes del footer.",
        },
    },
    "en": {
        "brand": {
            "tagline": "Push your limits",
            "tagline_secondary": "Gear up. Train. Evolve.",
        },
        "style_guide": {
            "eyebrow": "Internal use · QA",
            "title": "Design system",
            "lead": "GADAZOR tokens and components applied to the theme. Review every color scheme, state and interaction before launch.",
            "internal_note": "Internal page: do not link in menus or show to customers",
            "palette": "Palette",
            "swatch_carbon": "Dark backgrounds and primary text",
            "swatch_volt": "Accent and primary button. Never as text on light backgrounds",
            "swatch_white": "Main background and text on dark",
            "swatch_silver": "Secondary backgrounds and dividers",
            "swatch_graphite": "Footer and secondary dark surfaces",
            "typography": "Typography",
            "eyebrow_sample": "Eyebrow",
            "heading_sample": "Section heading",
            "body_sample": "Sample text to review body copy legibility: line length, line height and contrast on every background.",
            "body_sample_short": "Sample text on this color scheme.",
            "caption_sample": "Sample helper text",
            "schemes": "Components by color scheme",
            "scheme_label": "Scheme {{ number }}",
            "button_primary": "Primary",
            "button_secondary": "Secondary",
            "button_disabled": "Disabled",
            "button_tertiary": "Tertiary",
            "button_link": "Link",
            "tag_outline": "Label",
            "tag_subtle": "Subtle",
            "tag_inverse": "Inverse",
            "tag_accent": "Accent",
            "messages": "Messages",
            "message_title": "The action could not be completed",
            "message_error": "Sample error message. Explain what happened and how to fix it.",
            "message_success": "Sample confirmation message.",
            "message_warning": "Sample warning message.",
            "message_info": "Sample informational message.",
            "empty_states": "Empty state",
            "empty_title": "No results",
            "empty_text": "Sample empty state: say what happened and offer a way forward.",
            "empty_secondary": "Search",
            "cards": "Collection and product cards",
            "cards_placeholder_note": "Dawn placeholders: pick a collection in the editor to see real products",
        },
        "search": {
            "predictive_error": "We couldn't load suggestions. Press Enter or the search button to see all results.",
        },
        "footer": {
            "privacy_link": "Privacy policy",
            "empty_menu_editor": "Menu without links: assign or complete a menu in Online Store › Navigation. This column is hidden on the storefront.",
            "newsletter_hidden_editor": "Newsletter hidden: the privacy policy is missing (Settings › Policies). You can turn off this requirement in the footer settings.",
        },
    },
}

SCHEMA_SETTINGS = {
    "es": {
        "name": "GADAZOR",
        "settings": {
            "header_typography": {"content": "Tipografía de marca"},
            "gz_heading_uppercase": {
                "label": "Títulos principales en mayúsculas",
                "info": "Afecta a los títulos H1 y H2. Los títulos de producto conservan su capitalización.",
            },
            "header_wordmark": {"content": "Wordmark provisional"},
            "wordmark_paragraph": {
                "content": "Si no hay logotipo en Logo, el header muestra el nombre de la tienda como wordmark tipográfico. Al subir un logo, este lo sustituye automáticamente."
            },
            "gz_wordmark_accent": {"label": "Mostrar acento diagonal Volt en el wordmark"},
        },
    },
    "en": {
        "name": "GADAZOR",
        "settings": {
            "header_typography": {"content": "Brand typography"},
            "gz_heading_uppercase": {
                "label": "Uppercase main headings",
                "info": "Applies to H1 and H2 headings. Product titles keep their original casing.",
            },
            "header_wordmark": {"content": "Provisional wordmark"},
            "wordmark_paragraph": {
                "content": "When no logo is set under Logo, the header shows the store name as a typographic wordmark. Uploading a logo replaces it automatically."
            },
            "gz_wordmark_accent": {"label": "Show Volt diagonal accent in the wordmark"},
        },
    },
}

SCHEMA_SECTIONS = {
    "es": {
        "name": "GADAZOR: guía de estilos (QA)",
        "settings": {
            "paragraph": {
                "content": "Sección interna para revisar el sistema de diseño. Asigna esta plantilla solo a una página oculta y no la enlaces en menús."
            },
            "collection": {
                "label": "Colección para las cards",
                "info": "Muestra productos reales. Sin colección se ven los placeholders de Dawn.",
            },
            "image_ratio": {
                "label": "Proporción de imagen",
                "options__1": {"label": "Adaptar a la imagen"},
                "options__2": {"label": "Vertical"},
                "options__3": {"label": "Cuadrada"},
            },
        },
    },
    "en": {
        "name": "GADAZOR: style guide (QA)",
        "settings": {
            "paragraph": {
                "content": "Internal section to review the design system. Assign this template only to a hidden page and do not link it in menus."
            },
            "collection": {
                "label": "Collection for cards",
                "info": "Shows real products. Without a collection, Dawn placeholders are shown.",
            },
            "image_ratio": {
                "label": "Image ratio",
                "options__1": {"label": "Adapt to image"},
                "options__2": {"label": "Portrait"},
                "options__3": {"label": "Square"},
            },
        },
    },
}


FOOTER_SETTINGS = {
    "es": {
        "gz_newsletter_consent": {
            "label": "Texto de consentimiento",
            "info": "Se muestra bajo el campo de correo. Si existe aviso de privacidad, se añade un enlace automáticamente.",
            "default": "Al suscribirte aceptas recibir correos con novedades de la tienda. Puedes darte de baja en cualquier momento desde el enlace incluido en cada correo.",
        },
        "gz_newsletter_require_privacy": {
            "label": "Mostrar la suscripción solo si existe aviso de privacidad",
            "info": "Recomendado: la suscripción recoge datos personales (LFPDPPP).",
        },
    },
    "en": {
        "gz_newsletter_consent": {
            "label": "Consent text",
            "info": "Shown below the email field. A privacy policy link is added automatically when one exists.",
            "default": "By subscribing you agree to receive emails with store news. You can unsubscribe at any time using the link in every email.",
        },
        "gz_newsletter_require_privacy": {
            "label": "Show signup only when a privacy policy exists",
            "info": "Recommended: the signup collects personal data.",
        },
    },
}


def block(key, value, indent):
    """Devuelve '"key": {...}' con la sangría pedida."""
    body = json.dumps(value, indent=2, ensure_ascii=False)
    pad = " " * indent
    lines = body.splitlines()
    return pad + json.dumps(key) + ": " + lines[0] + "\n" + "\n".join(pad + l for l in lines[1:])


def upsert_under(raw, parent_pattern, key, value, indent):
    """Inserta o sustituye `key` como primer hijo del objeto que abre `parent_pattern`."""
    data = json.loads(raw)
    # Si ya existe, eliminarlo textualmente localizando su bloque por sangría.
    existing = re.compile(r"\n" + " " * indent + re.escape(json.dumps(key)) + r": \{.*?\n" + " " * indent + r"\},?", re.S)
    raw = existing.sub("", raw, count=1)
    m = re.search(parent_pattern, raw)
    assert m, parent_pattern
    insert = "\n" + block(key, value, indent) + ","
    raw = raw[: m.end()] + insert + raw[m.end():]
    json.loads(raw)  # valida
    del data
    return raw


def main(theme):
    targets = [
        (f"{theme}/locales/es.json", [(r"^\{", "gadazor", STOREFRONT["es"], 2)]),
        (f"{theme}/locales/en.default.json", [(r"^\{", "gadazor", STOREFRONT["en"], 2)]),
        (
            f"{theme}/locales/es.schema.json",
            [
                (r'\n  "settings_schema": \{', "gadazor", SCHEMA_SETTINGS["es"], 4),
                (r'\n  "sections": \{', "gadazor_style_guide", SCHEMA_SECTIONS["es"], 4),
            ],
        ),
        (
            f"{theme}/locales/en.default.schema.json",
            [
                (r'\n  "settings_schema": \{', "gadazor", SCHEMA_SETTINGS["en"], 4),
                (r'\n  "sections": \{', "gadazor_style_guide", SCHEMA_SECTIONS["en"], 4),
            ],
        ),
    ]
    # Claves anidadas en bloques existentes de Dawn: sections.footer.settings
    footer_pattern = r'\n  "sections": \{[\s\S]*?\n    "footer": \{[\s\S]*?\n      "settings": \{'
    for lang, fname in (("es", "es.schema.json"), ("en", "en.default.schema.json")):
        for target in targets:
            if target[0].endswith("/" + fname):
                for key, value in FOOTER_SETTINGS[lang].items():
                    target[1].append((footer_pattern, key, value, 8))

    for path, ops in targets:
        raw = open(path, encoding="utf-8").read()
        for pattern, key, value, indent in ops:
            raw = upsert_under(raw, pattern, key, value, indent)
        open(path, "w", encoding="utf-8").write(raw)
        print("actualizado", path)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "theme")
