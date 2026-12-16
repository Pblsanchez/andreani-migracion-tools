# Parche de un solo uso (T-007, entrega de la demo al equipo de Pedro Lafonte, 16/12).
# Empaqueta pruebas/abm-contratos/ tal como esta en main en .github/parches/salida/abm-src-v012.zip
# para que el agente lo descargue. No toca ningun archivo de la demo. Idempotente.
import hashlib, os, zipfile, io

SRC = 'pruebas/abm-contratos'
OUT_DIR = '.github/parches/salida'
OUT = os.path.join(OUT_DIR, 'abm-src-v012.zip')
INFORME = '.github/parches/resultado-paquete-abm-v012.md'
ESPERADOS = {
    'abm.js': '94b9470e848321db77c6b280ba3495000040a9d7',
    'abm-producto.js': '46aff18aabd6219aef810bdda484c85b8815d89f',
    'index.html': '8a3d9467d72117db53c2ab65800204136a3ece6e',
    'intro.js': '651f8a8696281397ebf7f83d4cd0bd0351b31417',
}

def sha(d):
    return hashlib.sha1(b'blob %d\0' % len(d) + d).hexdigest()

nombres = sorted(f for f in os.listdir(SRC) if os.path.isfile(os.path.join(SRC, f)))
lineas = ['# Resultado: paquete ABM v0.12', '', '| Archivo | Bytes | SHA |', '|---|---|---|']
buf = io.BytesIO()
with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as z:
    for n in nombres:
        d = open(os.path.join(SRC, n), 'rb').read()
        s = sha(d)
        if n in ESPERADOS and ESPERADOS[n] != s:
            raise SystemExit('SHA distinto en %s: %s' % (n, s))
        zi = zipfile.ZipInfo(n, date_time=(2026, 12, 16, 0, 0, 0))
        zi.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(zi, d)
        lineas.append('| %s | %d | %s |' % (n, len(d), s))
os.makedirs(OUT_DIR, exist_ok=True)
data = buf.getvalue()
if not (os.path.exists(OUT) and open(OUT, 'rb').read() == data):
    open(OUT, 'wb').write(data)
lineas += ['', 'Zip: %s · %d bytes · %d archivos' % (OUT, len(data), len(nombres))]
open(INFORME, 'w', encoding='utf-8').write('\n'.join(lineas) + '\n')
print('\n'.join(lineas))
