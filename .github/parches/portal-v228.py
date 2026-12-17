"""Parche portal v2.28 (17/12, T-020 D-214/D-215 y T-014 D-213): tarjetas del alta automatica y del normalizador
al dia (la carga masiva de Cruz del Sur la hace la automatizacion y suma en La demanda; la hoja Contrato se alinea
con el Formulario), dos novedades y portal.js?v=2.28. Idempotente por marca; cada reemplazo, una sola vez."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-portal-v228.md')
MARCA = 'CDS masivo por la automatización y normalizador D-213: T-020/T-014 (v2.28)'


def informe(ok, txt):
    INFORME.write_text('# Parche portal v2.28\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


def aplicar(ruta, reps):
    p = pathlib.Path(ruta)
    t = p.read_text(encoding='utf-8')
    for a, c in reps:
        if t.count(a) != 1:
            informe(False, ruta + ': texto no encontrado una sola vez: ' + a[:70])
            sys.exit(1)
        t = t.replace(a, c)
    return p, t


if MARCA in pathlib.Path('portal.js').read_text(encoding='utf-8'):
    informe(True, 'ya aplicado')
    sys.exit(0)

NOVS = (
    '  { fecha: "2026-12-17", titulo: "Alta automática · carga masiva de Cruz del Sur", texto: "La carga masiva de contratos de Cruz del Sur ahora la hace la automatización: cuando el referente deja los archivos y avisa por Teams, se normalizan solos y configuración DMS recibe el aviso con el link de la carpeta. Esas cantidades ya suman en «La demanda» como trabajo de la automatización." },\n'
    '  { fecha: "2026-12-17", titulo: "DMS Contract Normalizer · hoja Contrato y domicilios", texto: "El código y la descripción del contrato salen siempre del Formulario: si la hoja Contrato trae fórmulas rotas, se corrigen solas o el archivo queda marcado con error. Las filas de domicilio con «No», «N/A» o «-» se toman como vacías." },\n'
)

pj, tj = aplicar('portal.js', [
    ('Tu día en el catálogo: T-039 (v2.27). */', 'Tu día en el catálogo: T-039 (v2.27). ' + MARCA + '. */'),
    ('version: "v2.11", actualizado: "2026-12-15",', 'version: "v2.11", actualizado: "2026-12-17",'),
    ('«La demanda» muestra cuántos pedidos de alta se procesaron a mano desde 2025 y cuántos se repitieron.",',
     '«La demanda» muestra cuántos pedidos de alta se procesaron a mano desde 2025, cuántos se repitieron y lo que lleva hecho la automatización, incluida la carga masiva de Cruz del Sur.",'),
    ('descripcion: "Normaliza archivos .xlsx de alta de contratos DMS: valida campos, convierte fórmulas a valores y limpia direcciones vacías.",',
     'descripcion: "Normaliza archivos .xlsx de alta de contratos DMS: valida campos, convierte fórmulas a valores, alinea la hoja Contrato con el Formulario y limpia direcciones vacías (también las que dicen «No»).",'),
    ('para: "Es el proceso contingente de alta de contratos en DMS: lo usamos todos los días para los contratos B2B y hoy también para normalizar en masa los contratos de Cruz del Sur.",',
     'para: "Es la base del alta de contratos en DMS: la automatización usa sus mismas reglas en cada pedido y, desde el 17/12/2026, también en la carga masiva de Cruz del Sur. La versión web y la carga masiva quedan para revisar un archivo a mano o como respaldo.",\n    version: "v1.1", actualizado: "2026-12-17",'),
    ('var NOVEDADES = [\n', 'var NOVEDADES = [\n' + NOVS),
])
pi, ti = aplicar('index.html', [
    ('<script src="portal.js?v=2.27"></script>', '<script src="portal.js?v=2.28"></script>'),
])
for p, t in ((pj, tj), (pi, ti)):
    p.write_text(t, encoding='utf-8')
informe(True, 'aplicado: portal.js ' + str(len(tj.encode('utf-8'))) + ' B, index.html ' + str(len(ti.encode('utf-8'))) + ' B')
