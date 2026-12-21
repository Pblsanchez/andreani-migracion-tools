"""Parche T-041 E5 (portal v2.30): tarjeta «Torre de control» en «En uso» (Transversal, después de «Tu día»),
ícono nuevo, novedad, nota de datos y pie/versión de index.html; botón «Torre de control» en el hero del Seguimiento.
Idempotente: si portal.js ya tiene la marca, no hace nada. Cada reemplazo tiene que aparecer una sola vez."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-portal-v230.md')
MARCA = 'Torre de control en el catálogo: T-041 (v2.30)'


def informe(ok, txt):
    INFORME.write_text('# Parche portal v2.30\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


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

TARJETA = (
    '  {\n'
    '    id: "torre", tipo: "uso", estado: "beta", icono: "torre", proceso: "transversal",\n'
    '    nombre: "Torre de control · automatizaciones",\n'
    '    descripcion: "¿Está funcionando hoy? Un semáforo por automatización (revisión de pedidos, cortes, salud del día, lectura de Excel, Tablero y resumen diario) con su última corrida, lo esperado y las fallas del día y de los últimos 30 días; los casos trabados del más viejo al más nuevo; la productividad del día hábil anterior, del mes y del histórico (con la carga masiva de Cruz del Sur), y el historial de 30 días como mapa de calor. Filtros por proceso y estado.",\n'
    '    para: "Saber en un vistazo si todo corrió bien sin abrir cada herramienta ni esperar un aviso. Se actualiza sola cada 2 horas en horario hábil y con la salud de las 8:30; si algo falla o no corre, además llega un aviso por Teams. Es privada: se entra con la clave de GitHub del Seguimiento; sin clave no muestra nada.",\n'
    '    version: "v0.2", actualizado: "2026-12-21",\n'
    '    acciones: [\n'
    '      { texto: "Abrir", href: "./torre/", estilo: "primary" }\n'
    '    ]\n'
    '  },\n'
)

NOVS = (
    '  { fecha: "2026-12-21", titulo: "Torre de control · automatizaciones", texto: "Nuevo en el catálogo: una sola pantalla para saber si todo funciona hoy. Muestra el estado de cada automatización con un semáforo, los casos trabados, la productividad con Cruz del Sur incluido y 30 días de historial. Se actualiza cada 2 horas y avisa por Teams solo si algo falló o no corrió." },\n'
)

ICONO = "  torre: '<path fill=\"currentColor\" d=\"M9 2h6v2h-1v3h3l-1 3h-1l1 10h2v2H6v-2h2l1-10H8L7 7h3V4H9V2Zm2.1 8-.9 10h3.6l-.9-10h-1.8ZM12 12.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM3.5 5.6l1.4-1.4A7 7 0 0 0 3 9h2a5 5 0 0 1-1.5-3.4Zm17 0A5 5 0 0 1 19 9h2a7 7 0 0 0-1.9-4.8l1.4 1.4Z\"/>',\n"

pj, tj = aplicar('portal.js', [
    ('Mapa de soluciones v1: T-040 (v2.29). */',
     'Mapa de soluciones v1: T-040 (v2.29). ' + MARCA + '. */'),
    ('  {\n    id: "configurador",', TARJETA + '  {\n    id: "configurador",'),
    ("  externo: '<path", ICONO + "  externo: '<path"),
    ('var NOVEDADES = [\n', 'var NOVEDADES = [\n' + NOVS),
    ('Desde ahí también se abren el Centro de accesos y el Mapa de soluciones,',
     'Desde ahí también se abren el Centro de accesos, la Torre de control y el Mapa de soluciones,'),
])
pi, ti = aplicar('index.html', [
    ('<script src="portal.js?v=2.29"></script>', '<script src="portal.js?v=2.30"></script>'),
    ('<time datetime="2026-12-17">17/12/2026</time>', '<time datetime="2026-12-21">21/12/2026</time>'),
    ('El <strong>Seguimiento de actividades</strong>, el <strong>Mapa de soluciones</strong> y el <strong>Centro de accesos</strong> leen',
     'El <strong>Seguimiento de actividades</strong>, el <strong>Mapa de soluciones</strong>, el <strong>Centro de accesos</strong> y la <strong>Torre de control</strong> leen'),
])
ps, ts = aplicar('seguimiento/index.html', [
    ('<a class="btn btn-ghost btn-claro" href="../accesos/">Centro de accesos</a></div>',
     '<a class="btn btn-ghost btn-claro" href="../accesos/">Centro de accesos</a><a class="btn btn-ghost btn-claro" href="../torre/">Torre de control</a></div>'),
])
for p, t in ((pj, tj), (pi, ti), (ps, ts)):
    p.write_text(t, encoding='utf-8')
informe(True, 'aplicado: portal.js ' + str(len(tj.encode('utf-8'))) + ' B, index.html ' + str(len(ti.encode('utf-8'))) + ' B, seguimiento/index.html ' + str(len(ts.encode('utf-8'))) + ' B')
