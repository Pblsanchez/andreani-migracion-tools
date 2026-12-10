"""Parche T-035 (Centro de accesos v0.4.2): los accesos web se abren en una pestana nueva y el Centro queda abierto.
Toca accesos/centro.js (tarjetas, filas, puertas, chips, teclas 1-8 y Enter del buscador), accesos/index.html (?v= y pie)
y accesos/guia.html (fila nueva en atajos y pie). Las apps de escritorio (msteams:, vscode:) siguen igual.
Idempotente: si centro.js ya tiene la marca, no hace nada. Cada reemplazo tiene que aparecer una sola vez."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-accesos-v042.md')
MARCA = 'v0.4.2 (T-035): los accesos web abren en una pestana nueva'


def informe(ok, txt):
    INFORME.write_text('# Parche accesos v0.4.2\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


def aplicar(ruta, reps):
    p = pathlib.Path(ruta)
    t = p.read_text(encoding='utf-8')
    for a, c in reps:
        if t.count(a) != 1:
            informe(False, ruta + ': texto no encontrado una sola vez: ' + a[:70])
            sys.exit(1)
        t = t.replace(a, c)
    return p, t


if MARCA in pathlib.Path('accesos/centro.js').read_text(encoding='utf-8'):
    informe(True, 'ya aplicado')
    sys.exit(0)

pj, tj = aplicar('accesos/centro.js', [
    ('(function (g) {\n  "use strict";\n',
     '/* ' + MARCA + ' (target _blank + noopener; las apps de escritorio siguen en la misma pestana). */\n(function (g) {\n  "use strict";\n'),
    ('  function host(url) {',
     '  function esWeb(url) { return /^https?:/i.test(String(url || "")); }\n'
     '  /* Atributos de un link: los web van a una pestana nueva (el Centro queda abierto) */\n'
     '  function attrsLink(url, o) { o = o || {}; o.href = url; if (esWeb(url)) { o.target = "_blank"; o.rel = "noopener noreferrer"; } return o; }\n'
     '  function host(url) {'),
    ('buscar: buscar, agrupar: agrupar, LS: LS };',
     'buscar: buscar, agrupar: agrupar, esWeb: esWeb, attrsLink: attrsLink, LS: LS };'),
    ('    contar(a);\n    g.location.href = a.url;\n',
     '    contar(a);\n    if (esWeb(a.url)) g.open(a.url, "_blank", "noopener");\n    else g.location.href = a.url;\n'),
    ('n = el("a", { "class": cls, href: a.url }, partes);',
     'n = el("a", attrsLink(a.url, { "class": cls }), partes);'),
    ('    abrir(a);\n  }\n\n  /* ---------- carga',
     '    abrir(a); if (esWeb(a.url)) cerrarDlg();\n  }\n\n  /* ---------- carga'),
    ('var c = el("a", { "class": "acc-chip", href: a.url }, [a.nombre]);',
     'var c = el("a", attrsLink(a.url, { "class": "acc-chip" }), [a.nombre]);'),
])
pi, ti = aplicar('accesos/index.html', [
    ('<script src="centro.js?v=0.4.1"></script>', '<script src="centro.js?v=0.4.2"></script>'),
    ('Centro de accesos · v0.4.1 ·', 'Centro de accesos · v0.4.2 ·'),
])
pg, tg = aplicar('accesos/guia.html', [
    ('<tr><td>Qlik y apps de escritorio</td>',
     '<tr><td>Dónde se abren</td><td>Los accesos web se abren en una pestaña nueva, así el Centro de accesos queda abierto. Las apps de escritorio (Teams, VS Code) se abren como siempre.</td></tr>\n        <tr><td>Qlik y apps de escritorio</td>'),
    ('Centro de accesos · Guía v0.4<', 'Centro de accesos · Guía v0.4.2<'),
])
for p, t in ((pj, tj), (pi, ti), (pg, tg)):
    p.write_text(t, encoding='utf-8')
informe(True, 'aplicado: centro.js ' + str(len(tj.encode('utf-8'))) + ' B, index.html ' + str(len(ti.encode('utf-8'))) + ' B, guia.html ' + str(len(tg.encode('utf-8'))) + ' B')
