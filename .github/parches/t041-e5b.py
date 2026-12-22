"""Parche T-041 E5b: (1) la Torre evalúa el semáforo a la hora en que se generó el estado (no a la hora actual),
porque estado.json se actualiza cada 2 h y la D1 (cada 20 min) salía «sin corridas» entre ciclos; además el ciclo
que generó el estado cuenta como última corrida de la Torre (t041). (2) El Mapa carga mapa-vivo.js (estados en vivo).
Idempotente por marca. Cada reemplazo tiene que aparecer una sola vez."""
import pathlib, re, sys

INFORME = pathlib.Path('.github/parches/resultado-t041-e5b.md')
MARCA = 'E5b: semáforo a la hora del estado'


def informe(ok, txt):
    INFORME.write_text('# Parche T-041 E5b\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


def aplicar(ruta, reps):
    p = pathlib.Path(ruta)
    t = p.read_text(encoding='utf-8')
    for a, c in reps:
        if t.count(a) != 1:
            informe(False, ruta + ': texto no encontrado una sola vez: ' + a[:70])
            sys.exit(1)
        t = t.replace(a, c)
    return p, t


if MARCA in pathlib.Path('torre/torre.js').read_text(encoding='utf-8'):
    informe(True, 'ya aplicado')
    sys.exit(0)

pj, tj = aplicar('torre/torre.js', [
    ('Torre de control de las automatizaciones (T-041, D-217) · v0.2\n',
     'Torre de control de las automatizaciones (T-041, D-217) · v0.2.1 (' + MARCA + ')\n'),
    ('E = j; AHORA = raiz.TORRE_AHORA || new Date().toISOString();',
     'E = j; AHORA = raiz.TORRE_AHORA || E.generado || new Date().toISOString();\n'
     '      E.automatizaciones.forEach(function (a) { // el ciclo que generó el estado es la última corrida de la Torre\n'
     '        if (a.id === "t041" && E.generado && (!a.ultima || !a.ultima.inicio || a.ultima.inicio < E.generado))\n'
     '          a.ultima = { inicio: E.generado, fin: E.generado, estado_flujo: "Succeeded", resultado_agente: "ok", nota: (a.ultima && a.ultima.nota) || "" };\n'
     '      });'),
    ('"Torre de control v0.2 · estado generado "', '"Torre de control v0.2.1 · semáforo a la hora del estado, generado "'),
])

pi = pathlib.Path('torre/index.html')
ti = pi.read_text(encoding='utf-8')
n = len(re.findall(r'torre\.js\?v=[0-9.]+', ti))
if n == 1:
    ti = re.sub(r'torre\.js\?v=[0-9.]+', 'torre.js?v=0.2.1', ti)
elif ti.count('src="torre.js"') == 1:
    ti = ti.replace('src="torre.js"', 'src="torre.js?v=0.2.1"')
else:
    informe(False, 'torre/index.html: no encontré el script de torre.js una sola vez')
    sys.exit(1)

pm, tm = aplicar('seguimiento/mapa.html', [
    ('<script src="mapa-v1.js?v=1.0"></script>',
     '<script src="mapa-v1.js?v=1.0"></script>\n<script src="mapa-vivo.js?v=1.0"></script>'),
])
for p, t in ((pj, tj), (pi, ti), (pm, tm)):
    p.write_text(t, encoding='utf-8')
informe(True, 'aplicado: torre/torre.js ' + str(len(tj.encode('utf-8'))) + ' B, torre/index.html ' + str(len(ti.encode('utf-8'))) +
        ' B, seguimiento/mapa.html ' + str(len(tm.encode('utf-8'))) + ' B')
