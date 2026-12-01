#!/usr/bin/env python3
"""Compara la salida JSON actual de Theme Check con el baseline de Dawn.

Uso (desde la raíz del proyecto):
    npx shopify theme check --path theme --output json > reports/theme-check-actual.json
    python3 -I scripts/theme_check_compare.py reports/theme-check-baseline.json reports/theme-check-actual.json

Sale con código 1 si aparece cualquier incidencia nueva de severidad "error"
o si aumenta el número de advertencias respecto al baseline.
Las incidencias se comparan por (archivo, check, mensaje), sin número de línea,
para que mover código no las cuente como nuevas.
"""
import json
import sys
from collections import Counter


def load(path):
    with open(path, encoding="utf-8") as fh:
        data = json.load(fh)
    issues = data.get("issues", []) if isinstance(data, dict) else []
    keys = Counter()
    sev = Counter()
    for i in issues:
        rel = i["filePath"].split("theme/", 1)[-1]
        keys[(i["severity"], rel, i["check"], i["message"])] += 1
        sev[i["severity"]] += 1
    return keys, sev


def main():
    if len(sys.argv) != 3:
        print(__doc__)
        return 2
    base_keys, base_sev = load(sys.argv[1])
    cur_keys, cur_sev = load(sys.argv[2])
    new = cur_keys - base_keys
    fixed = base_keys - cur_keys
    print(f"Baseline: {dict(base_sev)} | Actual: {dict(cur_sev)}")
    print(f"Incidencias nuevas: {sum(new.values())} | Resueltas: {sum(fixed.values())}")
    for (s, f, c, m), n in sorted(new.items()):
        print(f"  NUEVA [{s}] {f} · {c} · {m}" + (f" (x{n})" if n > 1 else ""))
    for (s, f, c, m), n in sorted(fixed.items()):
        print(f"  RESUELTA [{s}] {f} · {c}")
    regress = any(k[0] == "error" for k in new) or cur_sev["warning"] > base_sev["warning"]
    print("RESULTADO:", "REGRESIÓN" if regress else "SIN REGRESIONES")
    return 1 if regress else 0


if __name__ == "__main__":
    sys.exit(main())
