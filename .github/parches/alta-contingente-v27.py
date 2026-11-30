"""Parche T-026 v2.7: «Cómo funciona» saca del simulador el caso «Lo mandé por mail» (D-164: el mail no es canal del proceso)
y sube ?v= de alta-faq.js (pregunta de mail estricta).
Idempotente: si index.html ya está en la versión esperada, no hace nada. Verifica SHA antes y después."""
import hashlib, json, pathlib, sys

RUTA = pathlib.Path('alta-contingente/index.html')
SHA_ANTES = '137289b71c1709c9c0003e366c2ba4b6f437902d'
SHA_DESPUES = 'f03a0380d88e48f2c3d8fa58f7fa5e96e1e97639'
INFORME = pathlib.Path('.github/parches/resultado-alta-contingente-v27.md')
REPS = json.loads('[["          [\\"bot ok\\", \\"🤖 Hola Carla, el contrato 351000010 de Farmacia Ejemplo S.A. ya está dado de alta en DMS. Ya podés pedir la validación en A.com.\\"]] },\\n    { t: \\"Lo mandé por mail\\", d: \\"No pasa por el chat: lo sumamos nosotros.\\", c: \\"Pedro Sosa\\", i: \\"PS\\",\\n      r: \\"Lo pasamos a mano al circuito y te respondemos siempre por Teams, nunca por mail. Por el chat es más rápido.\\",\\n      m: [[\\"sys\\", \\"📧 El pedido llega por mail, con el Excel adjunto\\"],\\n          [\\"sys\\", \\"El equipo de alta de contratos lo suma al circuito\\"],\\n          [\\"bot ok\\", \\"🤖 Hola Pedro, recibimos el pedido de Comercial Ejemplo S.R.L. (351000012) y ya lo enviamos a configurar. Hoy al final de la tarde o a más tardar mañana vas a poder pedir la validación en A.com.\\"],\\n          [\\"sys\\", \\"14:00 · Corte: el archivo pasa a configuración DMS\\"],\\n          [\\"bot ok\\", \\"🤖 Hola Pedro, el contrato 351000012 de Comercial Ejemplo S.R.L. ya está dado de alta en DMS. Ya podés pedir la validación en A.com.\\"]] }\\n  ];", "          [\\"bot ok\\", \\"🤖 Hola Carla, el contrato 351000010 de Farmacia Ejemplo S.A. ya está dado de alta en DMS. Ya podés pedir la validación en A.com.\\"]] }\\n  ];"], ["<span>Versión 2.6 · <time datetime=\\"2026-11-30\\">30/11/2026</time></span>", "<span>Versión 2.7 · <time datetime=\\"2026-11-30\\">30/11/2026</time></span>"], ["<script src=\\"alta-faq.js?v=2.6\\"></script>", "<script src=\\"alta-faq.js?v=2.7\\"></script>"]]')


def sha(b):
    return hashlib.sha1(b'blob %d\x00' % len(b) + b).hexdigest()


def informe(ok, txt):
    INFORME.write_text('# Parche alta-contingente v2.7\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


b = RUTA.read_bytes()
actual = sha(b)
if actual == SHA_DESPUES:
    informe(True, 'ya aplicado (SHA ' + actual + ')')
    sys.exit(0)
if actual != SHA_ANTES:
    informe(False, 'SHA inicial inesperado: ' + actual)
    sys.exit(1)
t = b.decode('utf-8')
for a, c in REPS:
    if t.count(a) != 1:
        informe(False, 'texto no encontrado una sola vez: ' + a[:60])
        sys.exit(1)
    t = t.replace(a, c)
nb = t.encode('utf-8')
if sha(nb) != SHA_DESPUES:
    informe(False, 'SHA final inesperado: ' + sha(nb))
    sys.exit(1)
RUTA.write_bytes(nb)
informe(True, 'aplicado: ' + SHA_ANTES[:7] + ' -> ' + SHA_DESPUES[:7] + ' (' + str(len(nb)) + ' bytes)')
