# T-036, 16/12: corrige el frente «Relevamiento comercial» del tablero. Idempotente y con control de SHA.
import hashlib, json
P = 'proyecto-migracion/datos.json'
ANTES = 'cc81a84af6a3c16a0f2a90481b3362083dbf339e'
DESPUES = '863fd3f0e17b24a1db40a6adfc97f75aac267ac1'
def sha(d): return hashlib.sha1(b'blob %d\0' % len(d) + d).hexdigest()
d = open(P, 'rb').read()
s = sha(d)
if s == DESPUES:
    print('ya aplicado'); raise SystemExit(0)
if s != ANTES:
    raise SystemExit('SHA inesperado: ' + s)
t = d.decode('utf-8')
CAMBIOS = [
    ('En el relevamiento se van a ofrecer los 3 ciclos estándar propuestos (ver Estandarización de ciclos de vida).',
     'En la sección de ciclos, cada contrato muestra su ciclo actual y el sugerido, y el comercial confirma si pasa al estándar (ver Estandarización de ciclos de vida).'),
    ('{ "frente": "relevamiento", "texto": "Se suma que el relevamiento va a ofrecer los 3 ciclos estándar propuestos." }',
     '{ "frente": "relevamiento", "texto": "Se suma cómo ofrece el relevamiento los ciclos estándar: cada contrato muestra su ciclo actual y el sugerido para que el comercial confirme." }'),
]
for a, b in CAMBIOS:
    if t.count(a) != 1: raise SystemExit('no encontrado: ' + a[:60])
    t = t.replace(a, b)
json.loads(t)
n = t.encode('utf-8')
if sha(n) != DESPUES: raise SystemExit('SHA final distinto: ' + sha(n))
open(P, 'wb').write(n)
open('.github/parches/resultado-tablero-relev-ciclos.md', 'w', encoding='utf-8').write('OK ' + DESPUES + '\n')
print('OK', DESPUES)
