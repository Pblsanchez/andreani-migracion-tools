# T-033 v0.4.1: agrega 4 reglas al final de accesos/centro.css y sube su ?v= en la prueba (idempotente).
import os, hashlib
MARCA = "/* v0.4.1:"
BLOQUE = ("/* v0.4.1: en la puerta de ruta el pin va a la derecha (no hay flecha) y no pisa \u00abCopiar ruta\u00bb; en el celular el pin de las tarjetas va a la esquina */\n"
          ".acc-puerta.acc-es-ruta { padding-right: 44px; }\n"
          ".acc-puertas .acc-es-ruta ~ .acc-pin { right: 6px; }\n"
          "@media (max-width: 760px) { .acc-tiles .acc-pin { top: 2px; left: 2px; width: 24px; height: 24px; } .acc-tiles .acc-pin svg { width: 12px; height: 12px; } }\n")
def sha(p):
    b = open(p, "rb").read()
    return hashlib.sha1(b"blob %d\x00" % len(b) + b).hexdigest()[:7]
res = []
p = "accesos/centro.css"
s = open(p, encoding="utf-8").read()
if MARCA in s:
    res.append("- %s: sin cambios" % p)
else:
    open(p, "w", encoding="utf-8", newline="\n").write(s + BLOQUE)
    res.append("- %s: v0.4.1 (%s)" % (p, sha(p)))
p = "pruebas/accesos/index.html"
if os.path.exists(p):
    s = open(p, encoding="utf-8").read()
    if "centro.css?v=0.4.1" in s:
        res.append("- %s: sin cambios" % p)
    else:
        assert s.count("centro.css?v=0.4\"") == 1, p
        open(p, "w", encoding="utf-8", newline="\n").write(s.replace("centro.css?v=0.4\"", "centro.css?v=0.4.1\""))
        res.append("- %s: ?v=0.4.1 (%s)" % (p, sha(p)))
os.makedirs(".github/parches", exist_ok=True)
open(".github/parches/resultado-accesos-v041.md", "w").write("# accesos-v041\n" + "\n".join(res) + "\n")
print("\n".join(res))
