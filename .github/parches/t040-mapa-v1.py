"""Parche T-040 E3 (17/12): Mapa de soluciones v1 publicado en seguimiento/mapa.html.
Portal v2.29: tarjeta del Seguimiento v1.9 (17/12) con el Mapa nuevo, novedad y portal.js?v=2.29.
Guía del Seguimiento: el Mapa se explica con carriles, recorridos paso a paso y «Un día».
Idempotente por marca; cada reemplazo, una sola vez."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-t040-mapa-v1.md')
MARCA = 'Mapa de soluciones v1: T-040 (v2.29)'


def informe(ok, txt):
    INFORME.write_text('# Parche T-040 · Mapa v1 (portal v2.29 y guía)\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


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

NOV = ('  { fecha: "2026-12-17", titulo: "Mapa de soluciones · nuevo diseño", texto: "El mapa ahora se lee como un proceso, de izquierda a derecha: quién pide, por dónde entra, qué lo procesa, dónde queda y qué ves. '
       'Cada recorrido (alta de contratos, carga masiva de Cruz del Sur, Tablero, Tu día y más) se sigue paso a paso con una línea roja y su explicación al costado. '
       'Suma la vista «Un día» con lo que corre a cada hora, filtros por proceso y buscador con Ctrl K." },\n')

pj, tj = aplicar('portal.js', [
    ('CDS masivo por la automatización y normalizador D-213: T-020/T-014 (v2.28). */',
     'CDS masivo por la automatización y normalizador D-213: T-020/T-014 (v2.28). ' + MARCA + '. */'),
    ('version: "v1.8", actualizado: "2026-12-10",', 'version: "v1.9", actualizado: "2026-12-17",'),
    ('Desde ahí también se abren el Mapa de soluciones y el Centro de accesos."',
     'Desde ahí también se abren el Centro de accesos y el Mapa de soluciones, que muestra cómo se mueve cada pedido de quién lo pide a qué ves, con recorridos paso a paso y la vista «Un día»."'),
    ('var NOVEDADES = [\n', 'var NOVEDADES = [\n' + NOV),
])
pi, ti = aplicar('index.html', [
    ('<script src="portal.js?v=2.28"></script>', '<script src="portal.js?v=2.29"></script>'),
])
pg, tg = aplicar('seguimiento/guia.html', [
    ('<strong>Mapa de soluciones</strong> muestra cómo se conectan las herramientas, las automatizaciones y los equipos: pasá el mouse por una pieza o elegí un recorrido.',
     '<strong>Mapa de soluciones</strong> muestra cómo se mueve cada pedido, en cinco columnas de izquierda a derecha: quién pide, por dónde entra, qué lo procesa, dónde queda y qué ves. '
     'Pasá el mouse por una pieza para ver con quién se conecta y tocala para abrir su ficha. '
     'Elegí un recorrido para seguirlo paso a paso: una línea roja une las piezas en orden y al costado se explica cada paso. '
     'La pestaña «Un día» muestra qué corre a cada hora; también hay filtros por proceso y un buscador (Ctrl K). '
     'La marca «A revisar» indica una pieza que no se verificó en los últimos 30 días.'),
])
for p, t in ((pj, tj), (pi, ti), (pg, tg)):
    p.write_text(t, encoding='utf-8')
informe(True, 'aplicado: portal.js ' + str(len(tj.encode('utf-8'))) + ' B, index.html ' + str(len(ti.encode('utf-8'))) + ' B, guia.html ' + str(len(tg.encode('utf-8'))) + ' B')
