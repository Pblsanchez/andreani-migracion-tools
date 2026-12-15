"""Parche T-020 «Cómo funciona» v2.11 (D-206): cambios chicos en un contrato que ya existe, pedidos por chat. Pedido de Pablo 15/12.
- alta-contingente/index.html: versión 2.11 y alta-faq.js?v=2.11 (las preguntas nuevas van en alta-faq.js).
- Portal v2.26: tarjeta del alta automática v2.11 + novedad.
Idempotente por marca en cada archivo. Calcula todo antes de escribir: si un reemplazo falla, no escribe nada."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-alta-v211.md')


def informe(ok, txt):
    INFORME.write_text('# Parche Cómo funciona v2.11 + portal v2.26\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


def rep(t, reps, nombre):
    for a, c in reps:
        if t.count(a) != 1:
            informe(False, nombre + ': texto no encontrado una sola vez: ' + a[:80])
            sys.exit(1)
        t = t.replace(a, c)
    return t


CAMBIOS = {
    'alta-contingente/index.html': ('Versión 2.11', [
        ('<span>Versión 2.10 · <time datetime="2026-12-15">15/12/2026</time></span>',
         '<span>Versión 2.11 · <time datetime="2026-12-15">15/12/2026</time></span>'),
        ('alta-faq.js?v=2.9', 'alta-faq.js?v=2.11'),
    ]),
    'portal.js': ('cambios chicos por chat: T-020 (v2.26)', [
        ('razón social con error de tipeo: T-020. */',
         'razón social con error de tipeo: T-020. «Cómo funciona» v2.11, cambios chicos por chat: T-020 (v2.26). */'),
        ('version: "v2.10", actualizado: "2026-12-15",', 'version: "v2.11", actualizado: "2026-12-15",'),
        ('var NOVEDADES = [\n',
         'var NOVEDADES = [\n'
         '  { fecha: "2026-12-15", titulo: "Alta automática de contratos DMS · v2.11", texto: "Los cambios chicos en un contrato que ya existe (un domicilio, habilitar rescate o reenvío, la razón social) se piden escribiendo en el mismo chat, sin Excel. Si el cambio es más grande, te pasamos el modelo y sigue el circuito del alta." },\n'),
    ]),
    'index.html': ('portal.js?v=2.26', [
        ('portal.js?v=2.25', 'portal.js?v=2.26'),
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
