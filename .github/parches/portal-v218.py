"""Parche T-025 E2 + T-026 E3 (portal v2.18): tarjetas Seguimiento v1.7 y Alta automatica v2.7, dos novedades,
?v= de portal.js y fecha del pie en index.html; borra pruebas/seguimiento-pills/ y alta-contingente/alta.css (sin uso desde T-026).
Idempotente: si portal.js ya tiene la marca v2.18, no hace nada. Cada reemplazo tiene que aparecer una sola vez."""
import pathlib, shutil, sys

INFORME = pathlib.Path('.github/parches/resultado-portal-v218.md')
MARCA = 'T-025 y T-026 (v2.18)'


def informe(ok, txt):
    INFORME.write_text('# Parche portal v2.18\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


def aplicar(ruta, reps):
    p = pathlib.Path(ruta)
    t = p.read_text(encoding='utf-8')
    for a, c in reps:
        if t.count(a) != 1:
            informe(False, ruta + ': texto no encontrado una sola vez: ' + a[:70])
            sys.exit(1)
        t = t.replace(a, c)
    return p, t


js = pathlib.Path('portal.js').read_text(encoding='utf-8')
if MARCA in js:
    informe(True, 'ya aplicado')
    sys.exit(0)

# alta.css: solo se borra si nadie lo usa
usos = []
for f in pathlib.Path('.').rglob('*'):
    if f.is_file() and f.suffix in ('.html', '.js', '.css') and '.git' not in f.parts and f.name != 'alta.css':
        if 'alta.css' in f.read_text(encoding='utf-8', errors='ignore'):
            usos.append(str(f))
if usos:
    informe(False, 'alta.css todavia se usa en: ' + ', '.join(usos))
    sys.exit(1)

pj, tj = aplicar('portal.js', [
    ('en la tarjeta del alta automática: T-028 (v2.17). */',
     'en la tarjeta del alta automática: T-028 (v2.17). Seguimiento v1.7 y «Cómo funciona» v2.7: ' + MARCA + '. */'),
    ('version: "v2.1", actualizado: "2026-11-24",',
     'version: "v2.7", actualizado: "2026-11-30",'),
    ('filtros por estado y proceso, tarjetas para lo que espera un OK y la actividad como línea de tiempo.',
     'filtros por estado y proceso, tarjetas para lo que espera un OK, la tabla de tareas (las cerradas, ocultas de entrada) y la actividad como línea de tiempo.'),
    ('version: "v1.6", actualizado: "2026-11-23",',
     'version: "v1.7", actualizado: "2026-11-23",'),
    ('var NOVEDADES = [\n',
     'var NOVEDADES = [\n'
     '  { fecha: "2026-11-30", titulo: "Alta automática de contratos DMS · v2.7", texto: "«Cómo funciona» renovada para el equipo comercial: un chat de ejemplo al entrar, el recorrido en cinco pasos, un simulador con seis casos (incluido el ejecutivo de Cruz del Sur) y preguntas frecuentes, como por qué el pedido va siempre por el chat de Teams y no por mail." },\n'),
    ('  { fecha: "2026-11-23", titulo: "Seguimiento de actividades · v1.6"',
     '  { fecha: "2026-11-23", titulo: "Seguimiento de actividades · v1.7", texto: "La tabla de tareas pasa antes de la actividad reciente y las tareas cerradas arrancan ocultas: se prenden tocando su etiqueta." },\n'
     '  { fecha: "2026-11-23", titulo: "Seguimiento de actividades · v1.6"'),
])
pi, ti = aplicar('index.html', [
    ('<script src="portal.js?v=2.17"></script>', '<script src="portal.js?v=2.18"></script>'),
    ('<time datetime="2026-11-24">24/11/2026</time>', '<time datetime="2026-12-02">02/12/2026</time>'),
])
pj.write_text(tj, encoding='utf-8')
pi.write_text(ti, encoding='utf-8')
borrados = []
if pathlib.Path('pruebas/seguimiento-pills').exists():
    shutil.rmtree('pruebas/seguimiento-pills')
    borrados.append('pruebas/seguimiento-pills/')
if pathlib.Path('alta-contingente/alta.css').exists():
    pathlib.Path('alta-contingente/alta.css').unlink()
    borrados.append('alta-contingente/alta.css')
informe(True, 'aplicado: portal.js ' + str(len(tj.encode('utf-8'))) + ' B, index.html ' + str(len(ti.encode('utf-8'))) + ' B; borrados: ' + (', '.join(borrados) or 'nada'))
