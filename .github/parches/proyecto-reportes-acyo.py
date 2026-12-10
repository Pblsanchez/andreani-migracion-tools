"""Parche T-036: el frente «Reportes de FC» pasa a «Reportes de ACyO + Cobranzas» con su resumen nuevo (Pablo, 10/12).
Solo toca proyecto-migracion/datos.json. Idempotente: si ya tiene el nombre nuevo, no hace nada."""
import json, pathlib, sys

RUTA = pathlib.Path('proyecto-migracion/datos.json')
INFORME = pathlib.Path('.github/parches/resultado-proyecto-reportes-acyo.md')
NOMBRE = 'Reportes de ACyO + Cobranzas'
REPS = [
    ('"nombre": "Reportes de FC",', '"nombre": "' + NOMBRE + '",'),
    ('"resumen": "Se identificaron los reportes que se usan para facturar. Se informó la migración de Crystal a Power BI para los soportes de FC.",',
     '"resumen": "Se identificaron los reportes que se usan para tareas de facturación y cobranzas. Se informó la migración de Crystal a Power BI para los soportes de FC.",'),
]


def informe(ok, txt):
    INFORME.write_text('# Parche proyecto: Reportes de ACyO + Cobranzas\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


t = RUTA.read_text(encoding='utf-8')
if '"nombre": "' + NOMBRE + '"' in t:
    informe(True, 'ya aplicado')
    sys.exit(0)
for a, c in REPS:
    if t.count(a) != 1:
        informe(False, 'texto no encontrado una sola vez: ' + a[:70])
        sys.exit(1)
    t = t.replace(a, c)
json.loads(t)
RUTA.write_text(t, encoding='utf-8')
informe(True, 'aplicado: datos.json ' + str(len(t.encode('utf-8'))) + ' B')
