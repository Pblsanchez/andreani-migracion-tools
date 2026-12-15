"""Parche T-020 «Cómo funciona» v2.11b (D-206), pedido de Pablo 15/12: la pregunta «¿Qué hago si me piden un cambio?»
hablaba de corregir el Excel de un pedido en curso y se confundía con las preguntas nuevas sobre cambios en un contrato
que ya existe. Se renombra y se aclara. Idempotente por marca."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-alta-v211b.md')
RUTA = pathlib.Path('alta-contingente/index.html')
MARCA = '¿Qué hago si me piden corregir el pedido?'
VIEJO = ('<summary>¿Qué hago si me piden un cambio?</summary><p>Corregís el Excel y lo volvés a mandar por el mismo chat. '
         'Si lo que estaba mal era el código de solicitante, la razón social o el número de contrato, alcanza con responder el dato correcto: '
         'lo validamos en el CRM y te confirmamos el ajuste.')
NUEVO = ('<summary>¿Qué hago si me piden corregir el pedido?</summary><p>Si te avisamos que falta o está mal un dato del Excel que mandaste, '
         'corregilo y volvé a mandarlo por el mismo chat. Si lo que estaba mal era el código de solicitante, la razón social o el número de contrato, '
         'alcanza con responder el dato correcto: lo validamos en el CRM y te confirmamos el ajuste.')


def informe(ok, txt):
    INFORME.write_text('# Parche Cómo funciona v2.11b\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


t = RUTA.read_text(encoding='utf-8')
if MARCA in t:
    informe(True, 'ya aplicado')
    sys.exit(0)
if t.count(VIEJO) != 1:
    informe(False, 'texto no encontrado una sola vez')
    sys.exit(1)
t = t.replace(VIEJO, NUEVO)
n = len(t.encode('utf-8'))
if n > 50000:
    informe(False, 'quedaría en ' + str(n) + ' B')
    sys.exit(1)
RUTA.write_text(t, encoding='utf-8')
informe(True, 'alta-contingente/index.html ' + str(n) + ' B')
