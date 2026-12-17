"""Parche T-020 D-215 (17/12): la pagina alta-demanda suma la carga masiva de Cruz del Sur (cds_masivo de
automatizacion.json) a la automatizacion y lo aclara en las metricas y en 'Como contamos'. Idempotente por marca."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-demanda-cds.md')
RUTA = pathlib.Path('alta-demanda/index.html')
MARCA = 'cds_masivo'
CAMBIOS = [
    ('function autoMes(k){var o=AUTO.meses[k]||{};return {ped:v(o,"recibidos"),ok:v(o,"cargados"),rech:v(o,"rechazados"),rep:v(o,"reenvios")};}',
     'function autoMes(k){var o=AUTO.meses[k]||{},c=o.cds_masivo||{};return {ped:v(o,"recibidos")+v(c,"procesados"),ok:v(o,"cargados")+v(c,"cargados"),rech:v(o,"rechazados")+v(c,"errores"),rep:v(o,"reenvios"),cds:v(c,"procesados")};}'),
    ('var t={ped:0,rep:0,a:0,aRep:0,aOk:0,aRech:0};',
     'var t={ped:0,rep:0,a:0,aRep:0,aOk:0,aRech:0,aCds:0};'),
    ('t.aRech+=a.rech;}});',
     't.aRech+=a.rech;t.aCds+=a.cds;}});'),
    ('h+=card("",n(t.a),"pedidos recibidos por el agente","desde el "+fecha(AUTO.inicio));',
     'h+=card("",n(t.a),"pedidos procesados por la automatizaci\u00f3n","desde el "+fecha(AUTO.inicio)+(t.aCds?", con "+n(t.aCds)+" de la carga masiva de Cruz del Sur":""));'),
    ('n(t.ped)+" del proceso anterior + "+n(t.a)+" de la automatizaci\u00f3n":"desde el 16/07/2025"',
     'n(t.ped)+" del proceso anterior + "+n(t.a)+" de la automatizaci\u00f3n"+(t.aCds?" ("+n(t.aCds)+" de la carga masiva de Cruz del Sur)":""):"desde el 16/07/2025"'),
    ('<li><b>No incluye:</b> cargas masivas de la migraci\u00f3n ni la carga masiva de Cruz del Sur con el normalizador. Cruz del Sur enviado uno a uno por el grupo s\u00ed est\u00e1, y se puede sacar con el filtro.</li>',
     '<li><b>No incluye:</b> cargas masivas de la migraci\u00f3n. Cruz del Sur enviado uno a uno por el grupo s\u00ed est\u00e1, y se puede sacar con el filtro.</li>\n      <li><b>Carga masiva de Cruz del Sur:</b> cuenta dentro de la automatizaci\u00f3n desde el 16/11/2026 (primero con la carga masiva del normalizador; desde el 17/12/2026 la hace el agente). En la vista \u00abAutomatizaci\u00f3n\u00bb se informa aparte.</li>'),
]


def informe(ok, txt):
    INFORME.write_text('# Parche alta-demanda CDS masivo (D-215)\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


t = RUTA.read_text(encoding='utf-8')
if MARCA in t:
    informe(True, 'ya aplicado')
    sys.exit(0)
for i, (viejo, nuevo) in enumerate(CAMBIOS, 1):
    if t.count(viejo) != 1:
        informe(False, 'cambio ' + str(i) + ': texto no encontrado una sola vez')
        sys.exit(1)
    t = t.replace(viejo, nuevo)
n = len(t.encode('utf-8'))
if n > 50000:
    informe(False, 'quedaria en ' + str(n) + ' B')
    sys.exit(1)
RUTA.write_text(t, encoding='utf-8')
informe(True, 'alta-demanda/index.html ' + str(n) + ' B, ' + str(len(CAMBIOS)) + ' cambios')
