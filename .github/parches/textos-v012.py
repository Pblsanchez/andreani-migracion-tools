"""Parche T-007 v0.12 textos + T-020 «Cómo funciona» v2.10 (D-205 y D-203), pedido de Pablo 15/12.
- ABM: intro (recorrido con producto, tarjeta 8 «Producto como dato de DMS»), intro.css (demora de la tarjeta 8), index.html (?v).
- Cómo funciona v2.10: la razón social con error de tipeo se corrige sola con la del CRM (D-203).
- Portal v2.25: tarjeta ABM v0.12 y alta automática v2.10 + novedades.
Idempotente por marca en cada archivo. Calcula todo antes de escribir: si un reemplazo falla, no escribe nada."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-textos-v012.md')


def informe(ok, txt):
    INFORME.write_text('# Parche textos ABM v0.12 + Cómo funciona v2.10 + portal v2.25\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


def rep(t, reps, nombre):
    for a, c in reps:
        if t.count(a) != 1:
            informe(False, nombre + ': texto no encontrado una sola vez: ' + a[:80])
            sys.exit(1)
        t = t.replace(a, c)
    return t


A = 'pruebas/abm-contratos/'
TARJETA = ('tarjeta(I.dato, "Producto como dato de DMS", "Que DMS tenga el catálogo de productos y que cada producto limite los tipos de operación, de carga y el plazo. '
           'Incluye crear el tipo de carga «Bulto frágil», que hoy no existe.", "", true) +\n      ')
CAMBIOS = {
    A + 'intro.js': ('v0.12: producto, D-205', [
        ('v0.10 parte 1: tipo de entrega, D-173).', 'v0.10 parte 1: tipo de entrega, D-173; v0.12: producto, D-205).'),
        ('Solo los contratos de tu cartera, con canal, tipo de entrega, niveles,', 'Solo los contratos de tu cartera, con canal, tipo de entrega, producto, niveles,'),
        ('<p>Niveles en lenguaje comercial, Formulario Mobile Entrega para elegir y comparar,',
         '<p>Primero el producto, que define qué tipos de operación y de carga se pueden elegir y, en algunos casos, el plazo. Después, niveles en lenguaje comercial, Formulario Mobile Entrega para elegir y comparar,'),
        ('valida a un solo destinatario.", "", true) +\n      \'</div><div class="cta anim">',
         'valida a un solo destinatario.", "", true) +\n      ' + TARJETA + '\'</div><div class="cta anim">'),
    ]),
    A + 'intro.css': ('v0.12: «Lo que necesitamos» con 8', [
        ('@media (prefers-reduced-motion: reduce) {',
         '/* v0.12: «Lo que necesitamos» con 8 tarjetas (grilla «siete»: 4 + 4) */\n.diapo.activa .tarjetas .tarjeta:nth-child(8) { animation-delay: 1.4s; }\n@media (prefers-reduced-motion: reduce) {'),
    ]),
    A + 'index.html': ('intro.js?v=0.12', [
        ('intro.css?v=0.8.5', 'intro.css?v=0.12'),
        ('intro.js?v=0.10', 'intro.js?v=0.12'),
    ]),
    'alta-contingente/index.html': ('Versión 2.10', [
        ('respondé el dato correcto en el mismo chat y lo validamos.</p>',
         'respondé el dato correcto en el mismo chat y lo validamos. Si la razón social tiene un error de tipeo (una letra de más o de menos, la sigla de la sociedad), la corregimos con la del CRM y te lo contamos en la respuesta.</p>'),
        ('alcanza con responder el dato correcto: lo validamos en el CRM y te confirmamos el ajuste.</p>',
         'alcanza con responder el dato correcto: lo validamos en el CRM y te confirmamos el ajuste. Si la razón social tiene un error de tipeo (una letra de más o de menos, la sigla de la sociedad), la corregimos con la del CRM y te lo contamos en la respuesta.</p>'),
        ('<span>Versión 2.9 · <time datetime="2026-12-02">02/12/2026</time></span>',
         '<span>Versión 2.10 · <time datetime="2026-12-15">15/12/2026</time></span>'),
    ]),
    'portal.js': ('ABM v0.12, producto: T-007 (v2.25)', [
        ('Tablero del proyecto en el catálogo: T-036/T-037 (v2.24). */',
         'Tablero del proyecto en el catálogo: T-036/T-037 (v2.24). ABM v0.12, producto: T-007 (v2.25). «Cómo funciona» v2.10, razón social con error de tipeo: T-020. */'),
        ('version: "v2.9", actualizado: "2026-12-02",', 'version: "v2.10", actualizado: "2026-12-15",'),
        ('datos de SAP sin tipear, tipo de entrega', 'datos de SAP sin tipear, producto que define qué operación, carga y plazo se pueden elegir, tipo de entrega'),
        ('version: "v0.11", actualizado: "2026-12-03",', 'version: "v0.12", actualizado: "2026-12-15",'),
        ('var NOVEDADES = [\n',
         'var NOVEDADES = [\n'
         '  { fecha: "2026-12-15", titulo: "ABM Contratos DMS · v0.12", texto: "Producto antes de los niveles de esfuerzo: define qué tipos de operación y de carga se pueden elegir y, en Llega hoy y Logística asegurada, fija el plazo Urgente. Reemplaza a «Tipo de envío». «Lo que necesitamos» suma el producto como dato de DMS." },\n'
         '  { fecha: "2026-12-15", titulo: "Alta automática de contratos DMS · v2.10", texto: "Si la razón social del Excel tiene un error de tipeo (una letra de más o de menos, la sigla de la sociedad), la corregimos con la del CRM y se lo contamos al comercial en la respuesta." },\n'),
    ]),
    'index.html': ('portal.js?v=2.25', [
        ('portal.js?v=2.24', 'portal.js?v=2.25'),
    ]),
}

nuevos, notas = {}, []
for ruta, (marca, reps) in CAMBIOS.items():
    p = pathlib.Path(ruta)
    t = p.read_text(encoding='utf-8')
    if marca in t:
        notas.append(ruta + ' ya aplicado')
        continue
    t = rep(t, reps, ruta)
    n = len(t.encode('utf-8'))
    if n > 50000:
        informe(False, ruta + ' quedaría en ' + str(n) + ' B (> 50 KB)')
        sys.exit(1)
    nuevos[p] = t
    notas.append(ruta + ' ' + str(n) + ' B')
for p, t in nuevos.items():
    p.write_text(t, encoding='utf-8')
informe(True, '; '.join(notas))
