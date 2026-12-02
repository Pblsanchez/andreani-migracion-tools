"""Parche T-020 v1.17 (D-169 a D-172): «Cómo funciona» v2.9 (revisión cada 20 min, cortes 9-11-13-15-17, urgentes) + portal v2.20 (tarjeta alta-auto v2.9 y novedad).
Idempotente: index.html por SHA antes/después; portal.js por marca. Verifica cada reemplazo (una sola vez)."""
import hashlib, pathlib, sys

RUTA = pathlib.Path('alta-contingente/index.html')
SHA_ANTES = '19203ce7ed38b67eeebac0bb3590b97c885d757e'
SHA_DESPUES = '2713f98d0ff0270bc45521517571aa6fff7cd8e3'
INFORME = pathlib.Path('.github/parches/resultado-alta-contingente-v29.md')
MARCA = 'cortes cada 2 horas y urgentes: T-020 (v2.20)'


def sha(b):
    return hashlib.sha1(b'blob %d\x00' % len(b) + b).hexdigest()


def informe(ok, txt):
    INFORME.write_text('# Parche alta-contingente v2.9 + portal v2.20\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


def reemplazar(t, reps, nombre):
    for a, c in reps:
        if t.count(a) != 1:
            informe(False, nombre + ': texto no encontrado una sola vez: ' + a[:70])
            sys.exit(1)
        t = t.replace(a, c)
    return t


REPS_INDEX = [
    ('<span>Versión 2.8 · <time datetime="2026-12-02">02/12/2026</time></span>',
     '<span>Versión 2.9 · <time datetime="2026-12-02">02/12/2026</time></span>'),
    ('alta-faq.js?v=2.8', 'alta-faq.js?v=2.9'),
    ('<li class="rev"><b>1 hora</b><span>como máximo para que te respondamos, en horario hábil</span></li>',
     '<li class="rev"><b>30 min</b><span>o menos para que te respondamos, en horario hábil</span></li>'),
    ('<li class="rev"><b>3 cortes</b><span>por día para configurar: 11, 14 y 17 h</span></li>',
     '<li class="rev"><b>5 cortes</b><span>por día para configurar: 9, 11, 13, 15 y 17 h</span></li>'),
    ('<b>Revisamos los pedidos cada hora</b>', '<b>Revisamos los pedidos cada 20 minutos</b>'),
    ('Recibe los archivos listos en los cortes de las 11, 14 y 17 h.',
     'Recibe los archivos listos en los cortes de las 9, 11, 13, 15 y 17 h. Si es urgente, sin esperar el corte.'),
    ('<li><b>Cada hora, de 7:50 a 17:50</b> · Revisamos los pedidos nuevos y te respondemos</li>',
     '<li><b>Cada 20 minutos, de 7:45 a 18:45</b> · Revisamos los pedidos nuevos y te respondemos</li>'),
    ('<li><b>11, 14 y 17 h</b> · Cortes: los archivos listos pasan a configuración DMS</li>',
     '<li><b>9, 11, 13, 15 y 17 h</b> · Cortes: los archivos listos pasan a configuración DMS</li>\n'
     '        <li><b>Urgente</b> · Si falta más de media hora para el corte, sale sin esperarlo</li>'),
    ('Revisión de pedidos (cada hora)', 'Revisión de pedidos (cada 20 min)'),
    ('<small>Mandás antes de las 17 h</small><b>Va al corte de hoy</b>',
     '<small>Mandás antes de las 17 h</small><b>Va al próximo corte de hoy</b>'),
    ('Te respondemos en menos de una hora y te avisamos cuando quedó cargado.',
     'Te respondemos en menos de media hora y te avisamos cuando quedó cargado.'),
    ('.hito.salud b{top:16px;', '.hito.salud b{top:78px;'),
    ('''for (var r = 7; r <= 17; r++) html += '<span class="hito rev-h" style="left:' + pos(r + 50 / 60) + '"><i></i><b>' + r + ":50</b></span>";''',
     '''for (var r = 7.75; r <= 18; r += 1 / 3) html += '<span class="hito rev-h" style="left:' + pos(r) + '"><i></i></span>';'''),
    ('[11, 14, 17].forEach(function (c)', '[9, 11, 13, 15, 17].forEach(function (c)'),
]

if __name__ == '__main__' and len(sys.argv) > 1 and sys.argv[1] == '--local':
    src = pathlib.Path(sys.argv[2]).read_bytes()
    print('antes', sha(src))
    out = reemplazar(src.decode('utf-8'), REPS_INDEX, 'local').encode('utf-8')
    pathlib.Path(sys.argv[3]).write_bytes(out)
    print('despues', sha(out), len(out))
    sys.exit(0)

notas = []
b = RUTA.read_bytes()
actual = sha(b)
nuevo_index = None
if actual == SHA_DESPUES:
    notas.append('index.html ya aplicado')
elif actual != SHA_ANTES:
    informe(False, 'index.html: SHA inicial inesperado ' + actual)
    sys.exit(1)
else:
    nuevo_index = reemplazar(b.decode('utf-8'), REPS_INDEX, 'index.html').encode('utf-8')
    if sha(nuevo_index) != SHA_DESPUES:
        informe(False, 'index.html: SHA final inesperado ' + sha(nuevo_index))
        sys.exit(1)

pj = pathlib.Path('portal.js')
tj = pj.read_text(encoding='utf-8')
nuevo_portal = None
pi = pathlib.Path('index.html')
ti = pi.read_text(encoding='utf-8')
nuevo_pi = None
if MARCA in tj:
    notas.append('portal ya aplicado')
else:
    nuevo_portal = reemplazar(tj, [
        ('«Cómo funciona» v2.8, modelo solo por link: T-029 (v2.19). */',
         '«Cómo funciona» v2.8, modelo solo por link: T-029 (v2.19). «Cómo funciona» v2.9, ' + MARCA + '. */'),
        ('lo pasamos a configurar en los cortes de las 11, 14 y 17 h y te avisamos',
         'te respondemos en media hora o menos, lo pasamos a configurar en los cortes de las 9, 11, 13, 15 y 17 h (si es urgente, sin esperar el corte) y te avisamos'),
        ('version: "v2.8", actualizado: "2026-12-02",',
         'version: "v2.9", actualizado: "2026-12-02",'),
        ('var NOVEDADES = [\n',
         'var NOVEDADES = [\n'
         '  { fecha: "2026-12-02", titulo: "Alta automática de contratos DMS · v2.9", texto: "Respuestas más rápidas: revisamos los pedidos cada 20 minutos y hay cinco cortes por día (9, 11, 13, 15 y 17 h). Si el pedido es urgente y falta más de media hora para el corte, sale a configuración sin esperarlo. Además, te avisamos antes cuando el contrato ya quedó cargado." },\n'),
    ], 'portal.js')
    nuevo_pi = reemplazar(ti, [('portal.js?v=2.19', 'portal.js?v=2.20')], 'index.html (portal)')

if nuevo_index is not None:
    RUTA.write_bytes(nuevo_index)
    notas.append('index.html ' + SHA_ANTES[:7] + ' -> ' + SHA_DESPUES[:7] + ' (' + str(len(nuevo_index)) + ' B)')
if nuevo_portal is not None:
    pj.write_text(nuevo_portal, encoding='utf-8')
    pi.write_text(nuevo_pi, encoding='utf-8')
    notas.append('portal.js v2.20 (' + str(len(nuevo_portal.encode('utf-8'))) + ' B)')
informe(True, '; '.join(notas))
