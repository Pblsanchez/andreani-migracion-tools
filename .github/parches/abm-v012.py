"""Parche T-007 v0.12 (D-205): Producto en el paso 2 (Servicio), antes de los niveles de esfuerzo, con su cascada sobre
Tipo de operacion, Tipo de carga y Plazo. La logica nueva vive en abm-producto.js; aca solo van los ganchos de abm.js.
Idempotente: si abm.js ya tiene la marca, no hace nada. Cada reemplazo tiene que aparecer una sola vez."""
import pathlib, sys

INFORME = pathlib.Path('.github/parches/resultado-abm-v012.md')
MARCA = 'D-205). Datos ficticios. Producto'
P = pathlib.Path('pruebas/abm-contratos/abm.js')


def informe(ok, txt):
    INFORME.write_text('# Parche ABM v0.12 (producto)\n\n- Resultado: ' + ('OK' if ok else 'FALLO') + '\n- ' + txt + '\n', encoding='utf-8')


t = P.read_text(encoding='utf-8')
if MARCA in t:
    informe(True, 'ya aplicado')
    sys.exit(0)
R = [

("prototipo de propuesta v0.10 (T-007, D-063 a D-100, D-173). Datos ficticios.","prototipo de propuesta v0.12 (T-007, D-063 a D-100, D-173, D-205). Datos ficticios. Producto: abm-producto.js ·"),
("return { nro: \"\", entrega: \"\", niveles:","return { nro: \"\", entrega: \"\", producto: \"\", niveles:"),
("      D.NIVELES.forEach(function (n) { if (!b.niveles[n.id]) f.push(\"Elegir «\" + n.nombre + \"»\"); });",
 "      if (g.ABM_PROD) f = f.concat(g.ABM_PROD.faltantes(2, b));\n      if (!g.ABM_PROD || b.producto) D.NIVELES.forEach(function (n) { if (!b.niveles[n.id]) f.push(\"Elegir «\" + n.nombre + \"»\"); });"),
("    D.NIVELES.forEach(function (n) { var o = opNivel(n.id, b.niveles[n.id]); add(\"servicio\"",
 "    if (g.ABM_PROD) add(\"servicio\", \"Producto\", g.ABM_PROD.texto(b));\n    D.NIVELES.forEach(function (n) { var o = opNivel(n.id, b.niveles[n.id]); add(\"servicio\""),
("        \x27<td><div class=\"chips\">\x27 + D.NIVELES.map(","        \x27<td><div class=\"chips\">\x27 + (g.ABM_PROD ? g.ABM_PROD.chip(c) : \"\") + D.NIVELES.map("),
("[\"Servicio\", \"Niveles, ciclo y condiciones\"]","[\"Servicio\", \"Producto, niveles, ciclo y condiciones\"]"),
("    var h = \x27<div class=\"grid-2\"><div class=\"campo\" style=\"gap:16px\"><h3>Niveles de esfuerzo</h3>",
 "    var PR = g.ABM_PROD, h = (PR ? PR.vSelect(b) + (PR.msg || \"\") : \"\") + \x27<div class=\"grid-2\"><div class=\"campo\" style=\"gap:16px\"><h3>Niveles de esfuerzo</h3>"),
("      var sel = opNivel(n.id, b.niveles[n.id]);\n","      var sel = opNivel(n.id, b.niveles[n.id]), ops = PR ? PR.opciones(b, n.id) : n.opciones, nota = PR ? PR.notaNivel(b, n.id) : \"\";\n"),
("<select id=\"niv-\x27 + n.id + \x27\" aria-describedby=\"niv-\x27 + n.id + \x27-a\"><option value=\"\">Elegir…</option>\x27 + n.opciones.map(",
 "<select id=\"niv-\x27 + n.id + \x27\" aria-describedby=\"niv-\x27 + n.id + \x27-a\"\x27 + (PR && (!b.producto || PR.forzado(b, n.id)) ? \" disabled\" : \"\") + \x27><option value=\"\">Elegir…</option>\x27 + ops.map("),
("\x27</select><span class=\"ayuda\" id=\"niv-\x27 + n.id + \x27-a\">\x27 + (sel ? esc(sel.ayuda) : \"&nbsp;\") + \"</span></div>\";",
 "\x27</select><span class=\"ayuda\" id=\"niv-\x27 + n.id + \x27-a\">\x27 + (nota ? \x27<span class=\"strong\">\x27 + esc(nota) + \"</span> \" : \"\") + (sel ? esc(sel.ayuda) : nota ? \"\" : \"&nbsp;\") + \"</span></div>\";"),
("if (P.reset) P.reset(); if (g.ABM_ENT) g.ABM_ENT.reset();","if (P.reset) P.reset(); if (g.ABM_ENT) g.ABM_ENT.reset(); if (g.ABM_PROD) g.ABM_PROD.msg = \"\";"),
("      S.b = { nro: c.nro, entrega: c.entrega || \"\", niveles:","      S.b = { nro: c.nro, entrega: c.entrega || \"\", producto: c.producto || \"\", niveles:"),
("S.contratos.unshift({ nro: b.nro, entrega: b.entrega, niveles:","S.contratos.unshift({ nro: b.nro, entrega: b.entrega, producto: b.producto, niveles:"),
("      c.entrega = b.entrega; c.niveles","      c.entrega = b.entrega; c.producto = b.producto; c.niveles"),
("    else if (id === \"agrupador\") {","    else if (id === \"producto\" && g.ABM_PROD) { var lp = g.ABM_PROD.elegir(S.b, t.value); S.msgFrio = limpiarFrio(S.b) ? alerta(\"info\", \"Sacamos las opciones de cadena de frío: el tipo de carga elegido no es de frío.\") : \"\"; g.ABM_PROD.msg = lp.length ? alerta(\"info\", \"Cambió el producto: volvé a elegir \" + esc(lp.join(\" y \")) + \".\") : \"\"; render(\"producto\"); }\n    else if (id === \"agrupador\") {"),
("function irPaso(n) { S.paso = n; S.errores = false; S.msgDom = \"\"; S.msgFrio = \"\";","function irPaso(n) { S.paso = n; S.errores = false; S.msgDom = \"\"; S.msgFrio = \"\"; if (g.ABM_PROD) g.ABM_PROD.msg = \"\";"),
]
for a, c in R:
    if t.count(a) != 1:
        informe(False, 'abm.js: texto no encontrado una sola vez: ' + a[:70])
        sys.exit(1)
    t = t.replace(a, c)
n = len(t.encode('utf-8'))
if n > 50000:
    informe(False, 'abm.js quedaria en ' + str(n) + ' B (> 50 KB)')
    sys.exit(1)
P.write_text(t, encoding='utf-8')
informe(True, 'aplicado: abm.js ' + str(n) + ' B')
