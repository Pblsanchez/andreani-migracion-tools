"""Parche T-007 v0.10 parte 1 (portal v2.21): tarjeta del ABM Contratos v0.10, novedad y ?v= de portal.js.
Idempotente: si portal.js ya tiene la marca, no hace nada. Cada reemplazo tiene que aparecer una sola vez."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-portal-v221.md')
MARCA = 'ABM v0.10, tipo de entrega: T-007 (v2.21)'


def informe(ok, txt):
    INFORME.write_text('# Parche portal v2.21\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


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
    ('cortes cada 2 horas y urgentes: T-020 (v2.20). */',
     'cortes cada 2 horas y urgentes: T-020 (v2.20). ' + MARCA + '. */'),
    ('servicio en lenguaje comercial, domicilios una sola vez y vigencia al guardar.",',
     'tipo de entrega (domicilio o punto Andreani) con sus ciclos de vida, copiar la configuración de otro contrato del cliente, servicio en lenguaje comercial, domicilios una sola vez y vigencia al guardar.",'),
    ('    version: "v0.9", actualizado: "2026-11-19",',
     '    version: "v0.10", actualizado: "2026-12-02",'),
    ('var NOVEDADES = [\n',
     'var NOVEDADES = [\n'
     '  { fecha: "2026-12-02", titulo: "ABM Contratos DMS · v0.10", texto: "Vuelve el tipo de entrega: domicilio o retiro en un punto Andreani (sucursal, depósito, planta o punto HOP), en contratos separados porque pueden operar y cobrarse distinto. Cada tipo muestra solo sus ciclos de vida, se puede copiar la configuración de otro contrato del mismo cliente y «Lo que necesitamos» suma la entrega en un punto Andreani a un tercero." },\n'),
])
pi, ti = aplicar('index.html', [
    ('<script src="portal.js?v=2.20"></script>', '<script src="portal.js?v=2.21"></script>'),
])
pj.write_text(tj, encoding='utf-8')
pi.write_text(ti, encoding='utf-8')
informe(True, 'aplicado: portal.js ' + str(len(tj.encode('utf-8'))) + ' B, index.html ' + str(len(ti.encode('utf-8'))) + ' B')
