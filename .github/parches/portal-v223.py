"""Parche T-034 E1 (portal v2.23): tarjeta Centro de accesos (D-190), Seguimiento v1.8 con Mapa de soluciones,
Relevamiento v0.5, novedades, aviso de datos y pie de index.html; boton del Mapa en el hero y la guia del Seguimiento.
Idempotente: si portal.js ya tiene la marca, no hace nada. Cada reemplazo tiene que aparecer una sola vez."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-portal-v223.md')
MARCA = 'Centro de accesos en el catálogo, Seguimiento v1.8 con Mapa y Relevamiento v0.5: T-034 (v2.23)'


def informe(ok, txt):
    INFORME.write_text('# Parche portal v2.23\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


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
    '    id: "accesos", tipo: "uso", estado: "beta", icono: "accesos", proceso: "transversal",\n'
    '    nombre: "Centro de accesos",\n'
    '    descripcion: "Página de inicio con los accesos de trabajo en un solo lugar: lo de todos los días, los grupos de herramientas y carpetas, los sistemas (DMS y CRM) y lo que tenés a mano. Buscador con Ctrl K, fijados, atajos del 1 al 8 y «Lo de siempre a esta hora».",\n'
    '    para: "Arrancar el día sin buscar links: se puede poner como página de inicio del navegador o abrir con un acceso directo. Los accesos son privados: se entra con la misma clave de GitHub del Seguimiento; sin clave no muestra nada.",\n'
    '    version: "v0.4.1", actualizado: "2026-12-08",\n'
    '    acciones: [\n'
    '      { texto: "Abrir", href: "./accesos/", estilo: "primary" },\n'
    '      { texto: "Guía de uso", href: "./accesos/guia.html", estilo: "ghost" }\n'
    '    ]\n'
    '  },\n'
)

NOVS = (
    '  { fecha: "2026-12-10", titulo: "Portal · Centro de accesos", texto: "El Centro de accesos entra al catálogo: la página de inicio con los accesos de trabajo, el buscador (Ctrl K) y «Lo de siempre a esta hora». Se entra con la misma clave de GitHub del Seguimiento." },\n'
    '  { fecha: "2026-12-10", titulo: "Seguimiento de actividades · v1.8", texto: "Nuevo botón «Mapa de soluciones», en el Seguimiento y en su tarjeta: muestra cómo se conectan las herramientas, las automatizaciones y los equipos, con recorridos para seguir cada proceso." },\n'
    '  { fecha: "2026-12-09", titulo: "Relevamiento comercial · v0.5", texto: "Siete pasos: contratos a migrar (con la opción de migrar inactivo, que toma la configuración de Integra), ciclo de vida actual contra el sugerido, condición de entrega, SLA, etiqueta, integraciones de alta y de novedades, y revisión. El tablero de avance cuenta los inactivos aparte." },\n'
    '  { fecha: "2026-12-08", titulo: "Centro de accesos · v0.4", texto: "Nueva estructura: saludo con la jornada del día, columnas «Todos los días», «Grupos», «Sistemas» y «A mano», y el buscador en una ventana que se abre con Ctrl K." },\n'
)

pj, tj = aplicar('portal.js', [
    ('ABM v0.11, modo Propuesta / Producción: T-007 (v2.22). */',
     'ABM v0.11, modo Propuesta / Producción: T-007 (v2.22). ' + MARCA + '. */'),
    # Relevamiento v0.5
    ('qué se migra a DMS y cómo: ciclo de vida, condición de entrega, etiqueta e integración.',
     'qué se migra a DMS y cómo: si se migra (también inactivo, con la configuración de Integra), si pasa al ciclo de vida sugerido, condición de entrega, SLA, etiqueta e integraciones de alta y de novedades.'),
    ('    version: "v0.3", actualizado: "2026-11-22",',
     '    version: "v0.5", actualizado: "2026-12-09",'),
    # Seguimiento v1.8 con Mapa
    ('Lee el índice de tareas cada vez que entrás.",',
     'Lee el índice de tareas cada vez que entrás. Desde ahí también se abren el Mapa de soluciones y el Centro de accesos.",'),
    ('    version: "v1.7", actualizado: "2026-11-23",',
     '    version: "v1.8", actualizado: "2026-12-10",'),
    ('      { texto: "Abrir", href: "./seguimiento/", estilo: "primary" },\n',
     '      { texto: "Abrir", href: "./seguimiento/", estilo: "primary" },\n'
     '      { texto: "Mapa de soluciones", href: "./seguimiento/mapa.html", estilo: "secondary" },\n'),
    # Tarjeta nueva antes del configurador
    ('  {\n    id: "configurador",', TARJETA + '  {\n    id: "configurador",'),
    # Icono
    ("  externo: '<path", "  accesos: '<path fill=\"currentColor\" d=\"M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z\"/>',\n  externo: '<path"),
    # Novedades
    ('var NOVEDADES = [\n', 'var NOVEDADES = [\n' + NOVS),
])
pi, ti = aplicar('index.html', [
    ('<script src="portal.js?v=2.22"></script>', '<script src="portal.js?v=2.23"></script>'),
    ('<time datetime="2026-12-03">03/12/2026</time>', '<time datetime="2026-12-10">10/12/2026</time>'),
    ('El <strong>Seguimiento de actividades</strong> lee las tareas de un repositorio privado con tu clave de GitHub y no guarda nada.',
     'El <strong>Seguimiento de actividades</strong>, el <strong>Mapa de soluciones</strong> y el <strong>Centro de accesos</strong> leen sus datos de un repositorio privado con tu clave de GitHub y no guardan nada.'),
])
ps, ts = aplicar('seguimiento/index.html', [
    ('<a class="btn btn-ghost btn-claro" href="../accesos/">Centro de accesos</a></div>',
     '<a class="btn btn-ghost btn-claro" href="mapa.html">Mapa de soluciones</a><a class="btn btn-ghost btn-claro" href="../accesos/">Centro de accesos</a></div>'),
])
pg, tg = aplicar('seguimiento/guia.html', [
    ('No aparecen los guardados automáticos de las capturas de pantalla que usa el agente para revisar lo que publica.</dd>',
     'No aparecen los guardados automáticos de las capturas de pantalla que usa el agente para revisar lo que publica.</dd>\n'
     '      <dt>Mapa de soluciones y Centro de accesos</dt><dd>Arriba, en la franja oscura, hay dos botones más. <strong>Mapa de soluciones</strong> muestra cómo se conectan las herramientas, las automatizaciones y los equipos: pasá el mouse por una pieza o elegí un recorrido. <strong>Centro de accesos</strong> abre la página de inicio con los accesos de trabajo. Los dos usan la misma clave.</dd>'),
])
for p, t in ((pj, tj), (pi, ti), (ps, ts), (pg, tg)):
    p.write_text(t, encoding='utf-8')
informe(True, 'aplicado: portal.js ' + str(len(tj.encode('utf-8'))) + ' B, index.html ' + str(len(ti.encode('utf-8'))) + ' B, seguimiento/index.html ' + str(len(ts.encode('utf-8'))) + ' B, seguimiento/guia.html ' + str(len(tg.encode('utf-8'))) + ' B')
