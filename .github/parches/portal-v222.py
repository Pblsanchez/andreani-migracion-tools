"""Parche T-007 v0.11 (portal v2.22): tarjeta del ABM Contratos v0.11, novedad y ?v= de portal.js.
Idempotente: si portal.js ya tiene la marca, no hace nada. Cada reemplazo tiene que aparecer una sola vez."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-portal-v222.md')
MARCA = 'ABM v0.11, modo Propuesta / Producción: T-007 (v2.22)'


def informe(ok, txt):
    INFORME.write_text('# Parche portal v2.22\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


def aplicar(ruta, reps):
    p = pathlib.Path(ruta)
    t = p.read_text(encoding='utf-8')
    for a, c in reps:
        if t.count(a) != 1:
            informe(False, ruta + ': texto no encontrado una sola vez: ' + a[:70])
            sys.exit(1)
        t = t.replace(a, c)
    return p, t


if MARCA in pathlib.Path('portal.js').read_text(encoding='utf-8'):
    informe(True, 'ya aplicado')
    sys.exit(0)

pj, tj = aplicar('portal.js', [
    ('ABM v0.10, tipo de entrega: T-007 (v2.21). */',
     'ABM v0.10, tipo de entrega: T-007 (v2.21). ' + MARCA + '. */'),
    ('    version: "v0.10", actualizado: "2026-12-02",',
     '    version: "v0.11", actualizado: "2026-12-03",'),
    ('var NOVEDADES = [\n',
     'var NOVEDADES = [\n'
     '  { fecha: "2026-12-03", titulo: "ABM Contratos DMS · v0.11", texto: "La demo se puede ver de dos formas: «Propuesta», que marca con borde punteado lo que solo explica la propuesta (por ejemplo, cómo se llama cada dato hoy en DMS), y «Producción», que muestra el ABM como quedaría para quien lo usa." },\n'),
])
pi, ti = aplicar('index.html', [
    ('<script src="portal.js?v=2.21"></script>', '<script src="portal.js?v=2.22"></script>'),
    ('<time datetime="2026-12-02">02/12/2026</time>', '<time datetime="2026-12-03">03/12/2026</time>'),
])
pj.write_text(tj, encoding='utf-8')
pi.write_text(ti, encoding='utf-8')
informe(True, 'aplicado: portal.js ' + str(len(tj.encode('utf-8'))) + ' B, index.html ' + str(len(ti.encode('utf-8'))) + ' B')
