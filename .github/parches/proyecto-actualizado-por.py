"""Parche T-036 v0.3 (Pablo, 14/12): quien actualizo cada frente y quien cargo cada entrada del historial.
- datos.json: suma "actualizado_por" (sigla) a cada frente y "por" a cada entrada de "reuniones", reconstruido
  hacia atras con los mensajes de commit de datos.json (pedido de Jesica / pedido de Pablo).
- proyecto.js: muestra "Actualizado el dd/mm/aaaa por <nombre>" en las tarjetas, "Cerrado el ... por ..." en el
  resumen y "cargado por ..." en el historial.
- index.html: proyecto.js?v=0.3 y pie Tablero v0.3.
Idempotente por marca en cada archivo. Valida el JSON y que todas las siglas existan en personas."""
import json, pathlib, re, sys

BASE = pathlib.Path('proyecto-migracion')
INFORME = pathlib.Path('.github/parches/resultado-proyecto-actualizado-por.md')

# Ultima actualizacion de cada frente -> quien la pidio (commits de datos.json)
FRENTES = {
    'piloto': 'JS', 'masiva': 'PS', 'adicionales': 'JS', 'reportes': 'JS', 'ciclos': 'JS',
    'eventos': 'JS', 'mobile': 'JS', 'relevamiento': 'PS', 'est-ciclos': 'JS',
    'est-adicionales': 'JS', 'est-mobile': 'PS',
}
# Entradas del historial cargadas por pedido de Jesica (el resto las cargo Pablo)
REUNIONES_JS = [('2026-12-14', 'Planeamiento migraci')]

JS_REPS = [
    ('Tablero del proyecto Migraci\u00f3n Integra \u2192 DMS v0.2 (T-036)',
     'Tablero del proyecto Migraci\u00f3n Integra \u2192 DMS v0.3 (T-036; v0.3: qui\u00e9n actualiz\u00f3, actualizado_por)'),
    ('  function nombres(lista) { return lista.map(nombre).join(", "); }',
     '  function nombres(lista) { return lista.map(nombre).join(", "); }\n'
     '  /* v0.3: qui\u00e9n hizo la \u00faltima actualizaci\u00f3n (sigla de personas) */\n'
     '  function porQuien(q) { return q ? " por " + nombre(q) : ""; }'),
    ('"Cerrado el " + fecha(f.actualizado)',
     '"Cerrado el " + fecha(f.actualizado) + porQuien(f.actualizado_por)'),
    ('el("span", null, ["Actualizado el " + fecha(f.actualizado)])',
     'el("span", null, ["Actualizado el " + fecha(f.actualizado) + porQuien(f.actualizado_por)])'),
    ('["Fuente: " + r.fuente]',
     '["Fuente: " + r.fuente + (r.por ? " \u00b7 cargado por " + nombre(r.por) : "")]'),
]
HTML_REPS = [
    ('proyecto.js?v=0.2', 'proyecto.js?v=0.3'),
    ('Tablero v0.2', 'Tablero v0.3'),
]


def informe(ok, txt):
    INFORME.write_text('# Parche proyecto: actualizado por (v0.3)\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


def reemplazar(ruta, reps, marca):
    t = ruta.read_text(encoding='utf-8')
    if marca in t:
        return 'ya aplicado'
    for a, c in reps:
        if t.count(a) != 1:
            raise SystemExit('FALLO ' + ruta.name + ': texto no encontrado una sola vez: ' + a[:70])
        t = t.replace(a, c)
    ruta.write_text(t, encoding='utf-8')
    return str(len(t.encode('utf-8'))) + ' B'


def datos(ruta):
    t = ruta.read_text(encoding='utf-8')
    if '"actualizado_por"' in t:
        return 'ya aplicado'
    out, frente, fecha, titulo, en_reuniones = [], None, None, '', False
    for ln in t.split('\n'):
        out.append(ln)
        if ln.startswith('  "reuniones"'):
            en_reuniones = True
        m = re.match(r'^      "id": "([^"]+)",$', ln)
        if m and not en_reuniones:
            frente = m.group(1)
        m = re.match(r'^(      )"actualizado": "(\d{4}-\d{2}-\d{2})",$', ln)
        if m and frente and not en_reuniones:
            sig = FRENTES.get(frente) or ('JS' if m.group(2) >= '2026-12-14' else 'PS')
            out.append(m.group(1) + '"actualizado_por": "' + sig + '",')
            frente = None
        m = re.match(r'^      "fecha": "([^"]+)",$', ln)
        if m and en_reuniones:
            fecha = m.group(1)
        m = re.match(r'^      "titulo": "([^"]*)",$', ln)
        if m and en_reuniones:
            titulo = m.group(1)
        m = re.match(r'^(      )"fuente": "([^"]*)",$', ln)
        if m and en_reuniones:
            js = m.group(2) == 'Pedidos de Jesica' or any(fecha == f and titulo.startswith(p) for f, p in REUNIONES_JS)
            out.append(m.group(1) + '"por": "' + ('JS' if js else 'PS') + '",')
    t2 = '\n'.join(out)
    d = json.loads(t2)
    pers = d.get('personas', {})
    for f in d['frentes']:
        if f.get('actualizado_por') not in pers:
            raise SystemExit('FALLO datos.json: frente sin actualizado_por valido: ' + f['id'])
    for r in d.get('reuniones', []):
        if r.get('por') not in pers:
            raise SystemExit('FALLO datos.json: entrada del historial sin por valido: ' + r.get('fecha', '?'))
    ruta.write_text(t2, encoding='utf-8')
    js = sum(1 for f in d['frentes'] if f['actualizado_por'] == 'JS')
    return '%d B; frentes JS %d / PS %d; historial %d entradas' % (len(t2.encode('utf-8')), js, len(d['frentes']) - js, len(d.get('reuniones', [])))


try:
    r1 = datos(BASE / 'datos.json')
    r2 = reemplazar(BASE / 'proyecto.js', JS_REPS, 'function porQuien(')
    r3 = reemplazar(BASE / 'index.html', HTML_REPS, 'proyecto.js?v=0.3')
except SystemExit as e:
    informe(False, str(e))
    sys.exit(1)
informe(True, 'datos.json: ' + r1 + ' | proyecto.js: ' + r2 + ' | index.html: ' + r3)
