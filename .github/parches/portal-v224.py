"""Parche T-036 E4 (portal v2.24): tarjeta «Tablero del proyecto · migración a DMS» en el grupo «En uso»
(proceso Migración Integra → DMS), ícono nuevo, novedad y pie/versión de index.html.
Idempotente: si portal.js ya tiene la marca, no hace nada. Cada reemplazo tiene que aparecer una sola vez."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-portal-v224.md')
MARCA = 'Tablero del proyecto en el catálogo: T-036/T-037 (v2.24)'


def informe(ok, txt):
    INFORME.write_text('# Parche portal v2.24\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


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
    '    id: "proyecto", tipo: "uso", estado: "beta", icono: "proyecto", proceso: "migracion",\n'
    '    nombre: "Tablero del proyecto · migración a DMS",\n'
    '    descripcion: "Cómo viene el proyecto de migración de Integra a DMS en una sola pantalla: los frentes en curso, los finalizados y los de estandarización, cada uno con su próximo paso y su vencimiento; los próximos pasos (vencidos, que vencen pronto y sin fecha), el historial por reunión y quién es quién. Se puede imprimir o guardar en PDF.",\n'
    '    para: "Seguir el proyecto sin Planner ni presentaciones sueltas: se abre con el link, sin clave. Se mantiene al día desde el canal «Tablero» del equipo «Proyecto DMS» en Teams: se pide el cambio con palabras comunes (o se comparte la transcripción de una reunión) y el tablero se actualiza solo.",\n'
    '    version: "v0.2", actualizado: "2026-12-11",\n'
    '    acciones: [\n'
    '      { texto: "Abrir", href: "./proyecto-migracion/", estilo: "primary" }\n'
    '    ]\n'
    '  },\n'
)

NOVS = (
    '  { fecha: "2026-12-11", titulo: "Tablero del proyecto · migración a DMS", texto: "Nuevo en el catálogo: el tablero del proyecto de migración de Integra a DMS, con los frentes, su próximo paso y el historial por reunión. Reemplaza al Planner y se actualiza pidiendo los cambios por Teams, en el canal «Tablero» del equipo «Proyecto DMS»." },\n'
)

pj, tj = aplicar('portal.js', [
    ('Relevamiento v0.5: T-034 (v2.23). */',
     'Relevamiento v0.5: T-034 (v2.23). ' + MARCA + '. */'),
    # Tarjeta nueva después del relevamiento (mismo proceso)
    ('  {\n    id: "alta-auto",', TARJETA + '  {\n    id: "alta-auto",'),
    # Icono (columnas tipo tablero)
    ("  externo: '<path", "  proyecto: '<path fill=\"currentColor\" d=\"M3 4h5v16H3V4Zm6.5 0h5v11h-5V4ZM16 4h5v7h-5V4Z\"/>',\n  externo: '<path"),
    # Novedad
    ('var NOVEDADES = [\n', 'var NOVEDADES = [\n' + NOVS),
])
pi, ti = aplicar('index.html', [
    ('<script src="portal.js?v=2.23"></script>', '<script src="portal.js?v=2.24"></script>'),
    ('<time datetime="2026-12-10">10/12/2026</time>', '<time datetime="2026-12-11">11/12/2026</time>'),
])
for p, t in ((pj, tj), (pi, ti)):
    p.write_text(t, encoding='utf-8')
informe(True, 'aplicado: portal.js ' + str(len(tj.encode('utf-8'))) + ' B, index.html ' + str(len(ti.encode('utf-8'))) + ' B')
