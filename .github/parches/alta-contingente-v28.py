"""Parche T-029 E8 (D-167, D-168): «Cómo funciona» v2.8 (pie y ?v= de alta-faq.js) + portal v2.19 (tarjeta alta-auto v2.8 y novedad).
Idempotente: index.html por SHA antes/después; portal.js por marca. Verifica cada reemplazo (una sola vez)."""
import hashlib, pathlib, sys

RUTA = pathlib.Path('alta-contingente/index.html')
SHA_ANTES = 'f03a0380d88e48f2c3d8fa58f7fa5e96e1e97639'
SHA_DESPUES = '19203ce7ed38b67eeebac0bb3590b97c885d757e'
INFORME = pathlib.Path('.github/parches/resultado-alta-contingente-v28.md')
MARCA = 'modelo solo por link: T-029 (v2.19)'


def sha(b):
    return hashlib.sha1(b'blob %d\x00' % len(b) + b).hexdigest()


def informe(ok, txt):
    INFORME.write_text('# Parche alta-contingente v2.8 + portal v2.19\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


def reemplazar(t, reps, nombre):
    for a, c in reps:
        if t.count(a) != 1:
            informe(False, nombre + ': texto no encontrado una sola vez: ' + a[:70])
            sys.exit(1)
        t = t.replace(a, c)
    return t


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
    t = reemplazar(b.decode('utf-8'), [
        ('<span>Versión 2.7 · <time datetime="2026-11-30">30/11/2026</time></span>',
         '<span>Versión 2.8 · <time datetime="2026-12-02">02/12/2026</time></span>'),
        ('alta-faq.js?v=2.7', 'alta-faq.js?v=2.8'),
    ], 'index.html')
    nuevo_index = t.encode('utf-8')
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
        ('Seguimiento v1.7 y «Cómo funciona» v2.7: T-025 y T-026 (v2.18). */',
         'Seguimiento v1.7 y «Cómo funciona» v2.7: T-025 y T-026 (v2.18). «Cómo funciona» v2.8, ' + MARCA + '. */'),
        ('version: "v2.7", actualizado: "2026-11-30",',
         'version: "v2.8", actualizado: "2026-12-02",'),
        ('var NOVEDADES = [\n',
         'var NOVEDADES = [\n'
         '  { fecha: "2026-12-02", titulo: "Alta automática de contratos DMS · v2.8", texto: "El modelo del Excel se comparte solo con su link de solo lectura, así todos usan la misma versión. Si falta el Excel o llega uno hecho con un modelo viejo, en la misma respuesta te pasamos el link al modelo vigente." },\n'),
    ], 'portal.js')
    nuevo_pi = reemplazar(ti, [('portal.js?v=2.18', 'portal.js?v=2.19')], 'index.html (portal)')

if nuevo_index is not None:
    RUTA.write_bytes(nuevo_index)
    notas.append('index.html ' + SHA_ANTES[:7] + ' -> ' + SHA_DESPUES[:7])
if nuevo_portal is not None:
    pj.write_text(nuevo_portal, encoding='utf-8')
    pi.write_text(nuevo_pi, encoding='utf-8')
    notas.append('portal.js v2.19 (' + str(len(nuevo_portal.encode('utf-8'))) + ' B)')
informe(True, '; '.join(notas))
