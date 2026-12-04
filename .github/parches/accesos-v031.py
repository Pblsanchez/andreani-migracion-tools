# T-032 v0.3.1: sube el ?v= de accesos-e3.css en la pagina real y en la prueba (idempotente).
import os
res = []
for p in ("accesos/index.html", "pruebas/accesos/index.html"):
    s = open(p, encoding="utf-8").read()
    if "accesos-e3.css?v=0.3.1" in s:
        res.append("- %s: sin cambios" % p)
        continue
    assert s.count("accesos-e3.css?v=0.3\"") == 1, p
    s = s.replace("accesos-e3.css?v=0.3\"", "accesos-e3.css?v=0.3.1\"")
    open(p, "w", encoding="utf-8", newline="\n").write(s)
    res.append("- %s: ?v=0.3.1" % p)
os.makedirs(".github/parches", exist_ok=True)
open(".github/parches/resultado-accesos-v031.md", "w").write("# accesos-v031\n" + "\n".join(res) + "\n")
print("\n".join(res))
