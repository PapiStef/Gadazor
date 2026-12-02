#!/usr/bin/env python3
"""Inserta/actualiza las traducciones de GADAZOR en los locales del tema.

Fuente de los textos: scripts/locales/gadazor.es.json y gadazor.en.json
  - storefront       → locales/{es,en.default}.json, clave "gadazor"
  - settings_schema  → locales/*.schema.json › settings_schema.gadazor
  - sections         → locales/*.schema.json › sections.<clave> (una por sección GADAZOR)
  - footer_settings  → locales/*.schema.json › sections.footer.settings.<clave> (ajustes añadidos a Dawn)
  - header_settings  → locales/*.schema.json › sections.header.settings.<clave>
  - main_product_settings / main_product_blocks → sections.main-product.settings / .blocks

Inserta texto (sin reformatear el resto del archivo de Dawn) y valida el JSON.
Idempotente: si un bloque ya existe, lo sustituye.
Uso: python3 -I scripts/gadazor_locales.py theme
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))


def block(key, value, indent):
    body = json.dumps(value, indent=2, ensure_ascii=False)
    pad = " " * indent
    lines = body.splitlines()
    return pad + json.dumps(key) + ": " + lines[0] + "\n" + "\n".join(pad + l for l in lines[1:])


def upsert_under(raw, parent_pattern, key, value, indent):
    """Inserta o sustituye `key` como primer hijo del objeto que abre `parent_pattern`."""
    json.loads(raw)
    pad = " " * indent
    k = re.escape(json.dumps(key))
    # bloque objeto o valor simple ya existente
    existing_obj = re.compile(r"\n" + pad + k + r": \{.*?\n" + pad + r"\},?", re.S)
    existing_val = re.compile(r"\n" + pad + k + r": (?!\{)[^\n]*")
    m = re.search(parent_pattern, raw)
    assert m, parent_pattern
    # limitar la búsqueda del bloque existente a partir del padre
    head, tail = raw[: m.end()], raw[m.end():]
    tail, n = existing_obj.subn("", tail, count=1)
    if not n:
        tail = existing_val.sub("", tail, count=1)
    insert = "\n" + block(key, value, indent) + ","
    raw = head + insert + tail
    raw = re.sub(r",(\s*\n\s*\})", r"\1", raw)  # coma colgante si el padre quedó con un solo hijo
    json.loads(raw)
    return raw


SECTION_CHILD = r'\n  "sections": \{[\s\S]*?\n    "%s": \{[\s\S]*?\n      "settings": \{'


def main(theme):
    for lang, default in (("es", "es"), ("en", "en.default")):
        data = json.load(open(os.path.join(HERE, "locales", f"gadazor.{lang}.json"), encoding="utf-8"))
        # Storefront
        path = f"{theme}/locales/{default}.json"
        raw = open(path, encoding="utf-8").read()
        raw = upsert_under(raw, r"^\{", "gadazor", data["storefront"], 2)
        open(path, "w", encoding="utf-8").write(raw)
        # Schema
        path = f"{theme}/locales/{default}.schema.json"
        raw = open(path, encoding="utf-8").read()
        raw = upsert_under(raw, r'\n  "settings_schema": \{', "gadazor", data["settings_schema"], 4)
        for key, value in data.get("sections", {}).items():
            raw = upsert_under(raw, r'\n  "sections": \{', key, value, 4)
        for parent, data_key in (("footer", "footer_settings"), ("header", "header_settings"), ("contact-form", "contact_form_settings")):
            for key, value in data.get(data_key, {}).items():
                raw = upsert_under(raw, SECTION_CHILD % parent, key, value, 8)
        # Sección de producto de Dawn: ajustes y bloques añadidos por GADAZOR
        for key, value in data.get("main_product_settings", {}).items():
            raw = upsert_under(raw, SECTION_CHILD % "main-product", key, value, 8)
        for key, value in data.get("main_product_blocks", {}).items():
            raw = upsert_under(raw, r'\n  "sections": \{[\s\S]*?\n    "main-product": \{[\s\S]*?\n      "blocks": \{', key, value, 8)
        open(path, "w", encoding="utf-8").write(raw)
        print("actualizado", lang)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "theme")
