"""Parche T-007 v0.10 parte 1 (D-173): tipo de entrega, ciclos compatibles y copiar configuracion en el ABM (abm.js)
y la tarjeta 7 de «Lo que necesitamos» + textos del recorrido en la intro (intro.js). La logica nueva vive en abm-entrega.js.
Idempotente: si abm.js ya tiene la marca, no hace nada. Cada reemplazo tiene que aparecer una sola vez."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-abm-v010.md')
MARCA = 'D-173). Datos ficticios. Tipo de entrega'
BASE = 'pruebas/abm-contratos/'


def informe(ok, txt):
    INFORME.write_text('# Parche ABM v0.10 parte 1\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


def aplicar(ruta, reps):
    p = pathlib.Path(BASE + ruta)
    t = p.read_text(encoding='utf-8')
    for a, c in reps:
        if t.count(a) != 1:
            informe(False, ruta + ': texto no encontrado una sola vez: ' + a[:70])
            sys.exit(1)
        t = t.replace(a, c)
    return p, t


if MARCA in pathlib.Path(BASE + 'abm.js').read_text(encoding='utf-8'):
    informe(True, 'ya aplicado')
    sys.exit(0)

R_ABM = [('prototipo de propuesta v0.9 (T-007, D-063 a D-100). Datos ficticios. ', 'prototipo de propuesta v0.10 (T-007, D-063 a D-100, D-173). Datos ficticios. Tipo de entrega y copiar configuración: abm-entrega.js · '), ('return { nro: "", niveles:', 'return { nro: "", entrega: "", niveles:'), ('      if (g.ABM_VIG) f = f.concat(g.ABM_VIG.faltantes(b, hoyISO()));\n    }\n    return f;', '      if (g.ABM_VIG) f = f.concat(g.ABM_VIG.faltantes(b, hoyISO()));\n    }\n    if (g.ABM_ENT) f = f.concat(g.ABM_ENT.faltantes(paso, b));\n    return f;'), ('    if (ol && ol.cod === "7" && !b.cond.cambio) a.push({ tipo: "caution", txt: "El tipo de operación es «Cambio». Activá la condición «Cambio».", btn: "Activar cambio", fix: { cond: "cambio", val: true } });\n    return a;', '    if (ol && ol.cod === "7" && !b.cond.cambio) a.push({ tipo: "caution", txt: "El tipo de operación es «Cambio». Activá la condición «Cambio».", btn: "Activar cambio", fix: { cond: "cambio", val: true } });\n    return g.ABM_ENT ? g.ABM_ENT.advertencias(b).concat(a) : a;'), ('    if (fx.form) b.form = fx.form;\n', '    if (fx.form) b.form = fx.form;\n    if (fx.ciclo) b.ciclo = fx.ciclo;\n'), ('    add("sap", "Canal", C ? C.canal(b.nro) : "—");\n', '    add("sap", "Canal", C ? C.canal(b.nro) : "—");\n    if (g.ABM_ENT) add("sap", "Tipo de entrega", g.ABM_ENT.texto(b));\n'), ('esc(c.nro) + "</span> " + C.chipCanal(c.nro) + (c.agrupador', 'esc(c.nro) + "</span> " + C.chipCanal(c.nro) + (g.ABM_ENT ? g.ABM_ENT.chip(c) : "") + (c.agrupador'), ('    if (s) h += vAgrupador();\n', '    if (s && g.ABM_ENT) h += g.ABM_ENT.vPaso1(S.b, S.modo, S.contratos);\n    if (s) h += vAgrupador();\n'), ("<legend>Elegí el ciclo por nombre</legend>' + D.CICLOS.map(", "<legend>Elegí el ciclo por nombre</legend>' + (g.ABM_ENT ? g.ABM_ENT.ciclosVisibles(b) : D.CICLOS).map("), ('}).join("") + \'</fieldset><p class="caption">La lista sale del maestro', '}).join("") + \'</fieldset>\' + (g.ABM_ENT ? g.ABM_ENT.notaCiclos(b) : "") + \'<p class="caption">La lista sale del maestro'), ('S.msgFrio = ""; if (P.reset) P.reset();', 'S.msgFrio = ""; if (P.reset) P.reset(); if (g.ABM_ENT) g.ABM_ENT.reset();'), ('      S.b = { nro: c.nro, niveles: clon(c.niveles),', '      S.b = { nro: c.nro, entrega: c.entrega || "", niveles: clon(c.niveles),'), ('      S.contratos.unshift({ nro: b.nro, niveles: b.niveles,', '      S.contratos.unshift({ nro: b.nro, entrega: b.entrega, niveles: b.niveles,'), ('      c.niveles = b.niveles; c.form = b.form;', '      c.entrega = b.entrega; c.niveles = b.niveles; c.form = b.form;'), ('else if (a === "elegirSap") { S.b.nro = nro; S.b.domicilios = []; S.b.agrupador = ""; S.errores = false; render("busqSap"); }', 'else if (a === "elegirSap") { if (S.b.nro !== nro) { S.b = nuevoBorrador(); S.b.nro = nro; if (g.ABM_ENT) g.ABM_ENT.reset(); } S.errores = false; render("busqSap"); }'), ('    var t = e.target, id = t.id || "";\n    if (id === "filtro")', '    var t = e.target, id = t.id || "";\n    if (g.ABM_ENT && g.ABM_ENT.onChange(t, S)) { render(t.name === "entrega" ? t.id : "copiar"); return; }\n    if (id === "filtro")')]
R_INTRO = [('(T-007 v0.6, D-072 a D-075; textos v0.8, parte 5).', '(T-007 v0.6, D-072 a D-075; textos v0.8, parte 5; v0.10 parte 1: tipo de entrega, D-173).'), ('<div class="tarjetas seis">', '<div class="tarjetas siete">'), ('\'</div><div class="cta anim">', 'tarjeta(I.persona, "Entrega en un punto Andreani a un tercero", "Que un tercero (por ejemplo, un operador) pueda retirar en un punto Andreani envíos de varios destinatarios. Hoy se resuelve como una distribución, y la entrega en mostrador no sirve porque valida a un solo destinatario.", "", true) +\n      \'</div><div class="cta anim">'), ('Aparecen solo los contratos de tu cartera que todavía no están en DMS; los datos de SAP no se editan.', 'Aparecen solo los contratos de tu cartera que todavía no están en DMS; los datos de SAP no se editan. Elegís el tipo de entrega (domicilio o punto Andreani) y podés copiar la configuración de otro contrato del cliente.'), ('Solo los contratos de tu cartera, con canal, niveles, ciclo, vigencia y estado.', 'Solo los contratos de tu cartera, con canal, tipo de entrega, niveles, ciclo, vigencia y estado.')]
pa, ta = aplicar('abm.js', R_ABM)
pi, ti = aplicar('intro.js', R_INTRO)
if len(ta.encode('utf-8')) > 50000:
    informe(False, 'abm.js quedaria en ' + str(len(ta.encode('utf-8'))) + ' B (> 50 KB)')
    sys.exit(1)
pa.write_text(ta, encoding='utf-8')
pi.write_text(ti, encoding='utf-8')
informe(True, 'aplicado: abm.js ' + str(len(ta.encode('utf-8'))) + ' B, intro.js ' + str(len(ti.encode('utf-8'))) + ' B')
