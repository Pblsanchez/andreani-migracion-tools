"""Parche T-026 v2.5: «Cómo funciona» suma al simulador «¿Qué pasa si…?» un caso de Cruz del Sur (D-162).
Idempotente: si index.html ya está en la versión esperada, no hace nada. Verifica SHA antes y después."""
import hashlib, json, pathlib, sys

RUTA = pathlib.Path('alta-contingente/index.html')
SHA_ANTES = '108157137b7622fa55e554df4995bb5297c4acd0'
SHA_DESPUES = 'd910390100b6140777a1a6a4717e8b9e49106ca1'
INFORME = pathlib.Path('.github/parches/resultado-alta-contingente-v25.md')
REPS = json.loads('[["          [\\"bot ok\\", \\"🤖 Hola Luis, el contrato 351000008 de Cliente Nuevo S.A. ya está dado de alta en DMS. Ya podés pedir la validación en A.com.\\"]] }\\n  ];", "          [\\"bot ok\\", \\"🤖 Hola Luis, el contrato 351000008 de Cliente Nuevo S.A. ya está dado de alta en DMS. Ya podés pedir la validación en A.com.\\"]] },\\n    { t: \\"Soy ejecutivo de Cruz del Sur\\", d: \\"El cliente va en la Descripción del contrato.\\", c: \\"Carla Medina\\", i: \\"CM\\",\\n      r: \\"Va bajo la cuenta de Cruz del Sur; si el Excel no viene así, lo acomodamos solos y te contamos.\\",\\n      m: [[\\"yo\\", \\"Te paso el alta de Farmacia Ejemplo S.A.\\" + XLS(\\"351000010\\")],\\n          [\\"bot ok\\", \\"🤖 Hola Carla, recibimos el pedido de Farmacia Ejemplo S.A. (351000010) y ya lo enviamos a configurar. Hoy al final de la tarde o a más tardar mañana vas a poder pedir la validación en A.com. Como es un cliente de Cruz del Sur, lo cargamos con el solicitante y la razón social de la cuenta de Cruz del Sur, y Farmacia Ejemplo S.A. en la Descripción del contrato. Para la próxima, cargalo así en el Excel.\\"],\\n          [\\"sys\\", \\"11:00 · Corte: el archivo pasa a configuración DMS\\"],\\n          [\\"bot ok\\", \\"🤖 Hola Carla, el contrato 351000010 de Farmacia Ejemplo S.A. ya está dado de alta en DMS. Ya podés pedir la validación en A.com.\\"]] }\\n  ];"], ["<span>Versión 2.4 · <time datetime=\\"2026-11-25\\">25/11/2026</time></span>", "<span>Versión 2.5 · <time datetime=\\"2026-11-30\\">30/11/2026</time></span>"]]')


def sha(b):
    return hashlib.sha1(b'blob %d\x00' % len(b) + b).hexdigest()


def informe(ok, txt):
    INFORME.write_text('# Parche alta-contingente v2.5\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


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
