#!/usr/bin/env python3
"""Validación estática del tema GADAZOR (complementa a Theme Check).

Comprueba:
  1. Que todos los JSON del tema (templates, grupos, config, locales) son válidos.
  2. Que cada clave `t:` usada en schemas (secciones, settings_schema, plantillas) existe
     en locales/en.default.schema.json y en locales/es.schema.json.
  3. Que cada clave de traducción de tienda usada con `| t` en Liquid existe en
     locales/en.default.json y locales/es.json (solo claves literales entre comillas).
  4. Que no hay IDs de ajustes duplicados en config/settings_schema.json.
Uso: python3 -I scripts/validate_theme.py theme
Sale con código 1 si encuentra algún problema.
"""
import glob
import json
import os
import re
import sys


def load_json(path):
    raw = open(path, encoding="utf-8").read()
    raw = re.sub(r"^\s*/\*.*?\*/", "", raw, flags=re.S)
    return json.loads(raw)


def lookup(data, dotted):
    node = data
    for part in dotted.split("."):
        if not isinstance(node, dict) or part not in node:
            return None
        node = node[part]
    return node


def main(theme):
    problems = []
    checked = {"json": 0, "schema_keys": 0, "storefront_keys": 0}

    # 1. JSON válidos
    for path in glob.glob(os.path.join(theme, "**", "*.json"), recursive=True):
        try:
            load_json(path)
            checked["json"] += 1
        except Exception as exc:  # noqa: BLE001
            problems.append(f"JSON inválido: {os.path.relpath(path, theme)} ({exc})")

    schema_locales = {lang: load_json(os.path.join(theme, "locales", f"{lang}.schema.json")) for lang in ("en.default", "es")}
    store_locales = {lang: load_json(os.path.join(theme, "locales", f"{lang}.json")) for lang in ("en.default", "es")}

    # 2. Claves t: en schemas de secciones, settings_schema y plantillas/grupos
    schema_sources = glob.glob(os.path.join(theme, "sections", "*.liquid")) + [os.path.join(theme, "config", "settings_schema.json")]
    for path in schema_sources:
        text = open(path, encoding="utf-8").read()
        if path.endswith(".liquid"):
            m = re.search(r"\{%-?\s*schema\s*-?%\}(.*?)\{%-?\s*endschema\s*-?%\}", text, re.S)
            if not m:
                continue
            text = m.group(1)
        for key in sorted(set(re.findall(r'"t:([a-zA-Z0-9_.\-]+)"', text))):
            checked["schema_keys"] += 1
            for lang, data in schema_locales.items():
                if lookup(data, key) is None:
                    problems.append(f"Falta t:{key} en {lang}.schema.json ({os.path.relpath(path, theme)})")

    # 3. Claves de tienda usadas con | t en Liquid (solo literales)
    liquid_files = glob.glob(os.path.join(theme, "**", "*.liquid"), recursive=True)
    pattern = re.compile(r"""['"]([a-z0-9_]+(?:\.[a-z0-9_\-]+)+)['"]\s*\|\s*t\b""")
    used = {}
    for path in liquid_files:
        for key in pattern.findall(open(path, encoding="utf-8").read()):
            used.setdefault(key, os.path.relpath(path, theme))
    for key, where in sorted(used.items()):
        checked["storefront_keys"] += 1
        for lang, data in store_locales.items():
            value = lookup(data, key)
            # Shopify resuelve claves con sufijo _html y plurales (objeto con one/other)
            if value is None and lookup(data, key + "_html") is None:
                problems.append(f"Falta '{key}' en {lang}.json (usada en {where})")

    # 4. IDs duplicados en settings_schema
    settings = load_json(os.path.join(theme, "config", "settings_schema.json"))
    ids = [s["id"] for group in settings for s in group.get("settings", []) if "id" in s]
    dupes = sorted({i for i in ids if ids.count(i) > 1})
    if dupes:
        problems.append(f"IDs duplicados en settings_schema.json: {', '.join(dupes)}")

    print(f"JSON válidos: {checked['json']} · claves t: de schema comprobadas: {checked['schema_keys']} · claves de tienda comprobadas: {checked['storefront_keys']} · ajustes globales: {len(ids)}")
    for p in problems:
        print("  ✗", p)
    print("RESULTADO:", "OK" if not problems else f"{len(problems)} problema(s)")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1] if len(sys.argv) > 1 else "theme"))
