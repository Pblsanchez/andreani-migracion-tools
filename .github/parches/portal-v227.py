"""Parche T-039 E5 (portal v2.27): tarjeta «Tu día · resumen diario» en el grupo «En uso»
(proceso Transversal, después del Centro de accesos), ícono nuevo, novedad, nota de datos y pie/versión de index.html.
Idempotente: si portal.js ya tiene la marca, no hace nada. Cada reemplazo tiene que aparecer una sola vez."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-portal-v227.md')
MARCA = 'Tu día en el catálogo: T-039 (v2.27)'


def informe(ok, txt):
    INFORME.write_text('# Parche portal v2.27\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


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
    '    id: "tu-dia", tipo: "uso", estado: "beta", icono: "dia", proceso: "transversal",\n'
    '    nombre: "Tu día · resumen diario",\n'
    '    descripcion: "El detalle del resumen que llega todos los días hábiles a las 9 por Teams: los temas a revisar y con quién, la agenda de hoy y del próximo día hábil, los mails directos y los chats de Teams sin responder, los compromisos propios y los que te deben, y cómo vienen las tareas. Cada ítem se marca como resuelto o desestimado (y se puede deshacer); lo marcado no vuelve en la tarjeta del día siguiente. Guarda los últimos 30 días, con filtros por persona, tipo y estado.",\n'
    '    para: "Arrancar el día sabiendo qué mirar primero y no perder lo que quedó pendiente. Es personal: se entra con la clave de GitHub del Seguimiento (con permiso de escritura para marcar); sin clave no muestra nada. También se abre desde el botón «Ver detalle» de la tarjeta de Teams.",\n'
    '    version: "v1.1", actualizado: "2026-12-17",\n'
    '    acciones: [\n'
    '      { texto: "Abrir", href: "./resumen-diario/", estilo: "primary" }\n'
    '    ]\n'
    '  },\n'
)

NOVS = (
    '  { fecha: "2026-12-17", titulo: "Tu día · resumen diario", texto: "Nuevo en el catálogo: el detalle del resumen diario que llega a las 9 por Teams, con los temas a revisar y con quién, la agenda, los mails y chats sin responder, los compromisos y las tareas. Lo que marcás como resuelto o desestimado no vuelve al día siguiente." },\n'
)

ICONO = "  dia: '<path fill=\"currentColor\" d=\"M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm-1-6h2v3h-2V1Zm0 19h2v3h-2v-3ZM1 11h3v2H1v-2Zm19 0h3v2h-3v-2ZM4.2 2.8l2.1 2.1-1.4 1.4-2.1-2.1 1.4-1.4Zm13.5 13.5 2.1 2.1-1.4 1.4-2.1-2.1 1.4-1.4ZM2.8 19.8l2.1-2.1 1.4 1.4-2.1 2.1-1.4-1.4ZM16.3 6.3l2.1-2.1 1.4 1.4-2.1 2.1-1.4-1.4Z\"/>',\n"

pj, tj = aplicar('portal.js', [
    ('cambios chicos por chat: T-020 (v2.26). */',
     'cambios chicos por chat: T-020 (v2.26). ' + MARCA + '. */'),
    # Tarjeta nueva después del Centro de accesos (antes del configurador, que está en pausa)
    ('  {\n    id: "configurador",', TARJETA + '  {\n    id: "configurador",'),
    ("  externo: '<path", ICONO + "  externo: '<path"),
    ('var NOVEDADES = [\n', 'var NOVEDADES = [\n' + NOVS),
])
pi, ti = aplicar('index.html', [
    ('<script src="portal.js?v=2.26"></script>', '<script src="portal.js?v=2.27"></script>'),
    ('<time datetime="2026-12-11">11/12/2026</time>', '<time datetime="2026-12-17">17/12/2026</time>'),
    ('leen sus datos de un repositorio privado con tu clave de GitHub y no guardan nada.',
     'leen sus datos de un repositorio privado con tu clave de GitHub y no guardan nada. <strong>Tu día</strong> también lee de un repositorio privado con tu clave y guarda ahí solo lo que marcás como resuelto o desestimado.'),
])
for p, t in ((pj, tj), (pi, ti)):
    p.write_text(t, encoding='utf-8')
informe(True, 'aplicado: portal.js ' + str(len(tj.encode('utf-8'))) + ' B, index.html ' + str(len(ti.encode('utf-8'))) + ' B')
