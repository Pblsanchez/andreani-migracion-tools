/* ABM Contratos DMS · Producto y su cascada sobre los niveles (T-007 v0.12, D-205). Tabla de productos dada por Pablo el 14/12 (definición de Producto).
   El producto va antes de los niveles de esfuerzo y condiciona Tipo de operación, Tipo de carga y, en algunos productos, el Plazo. Reemplaza a «Tipo de envío». Datos ficticios. */
(function (g) {
  "use strict";
  var D = g.ABM_DATOS;

  /* Tipo de carga nuevo que pide la tabla y no existe en DMS (Pablo: «sumalo») */
  var cont = D.NIVELES.filter(function (n) { return n.id === "continente"; })[0];
  if (cont && !cont.opciones.some(function (o) { return o.cod === "N1"; }))
    cont.opciones.push({ cod: "N1", dms: "a crear en DMS", nombre: "Bulto frágil", nuevo: true, ayuda: "Líquidos y productos frágiles que requieren manipulación cuidadosa. Valor nuevo: hay que crearlo en DMS." });

  var FRIO = ["1", "2", "5", "9"];
  var TODAS = cont ? cont.opciones.map(function (o) { return o.cod; }) : [];
  /* op = Tipo de operación (Logística solicitada) · carga = Tipo de carga (Continente) · sla = plazo forzado (D-205: Llega hoy y Logística asegurada → Urgente) */
  var PRODUCTOS = [
    { id: "sobre", nombre: "Sobre", op: ["1"], carga: ["7"] },
    { id: "doc-andreani", nombre: "Documento Andreani", op: ["1"], carga: ["7"] },
    { id: "tarjeta", nombre: "Tarjeta financiera", op: ["1"], carga: ["7"] },
    { id: "smaller", nombre: "Smaller", op: ["1"], carga: ["3"] },
    { id: "bigger", nombre: "Bigger", op: ["1"], carga: ["11", "10", "6"] },
    { id: "pallet", nombre: "Pallet", op: ["1"], carga: ["4"] },
    { id: "liquidos", nombre: "Líquidos y frágiles", op: ["1"], carga: ["N1"] },
    { id: "frio", nombre: "Cadena de frío", op: ["1"], carga: ["1", "2", "5", "9"] },
    { id: "asegurada", nombre: "Logística asegurada", op: ["1"], carga: ["3", "4"], sla: "3" },
    { id: "punto", nombre: "Punto a punto", op: ["1"], carga: ["8"] },
    { id: "llega-hoy", nombre: "Llega hoy", op: ["1"], carga: ["7", "3"], sla: "3" },
    { id: "inversa", nombre: "Logística inversa", op: ["3", "7"], carga: TODAS.filter(function (c) { return FRIO.indexOf(c) < 0; }) }
  ];
  var CAMPO = { logistica: "op", continente: "carga" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"\x27]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "\x27": "&#39;" }[c]; }); }
  function producto(id) { for (var i = 0; i < PRODUCTOS.length; i++) if (PRODUCTOS[i].id === id) return PRODUCTOS[i]; return null; }
  function nivel(id) { return D.NIVELES.filter(function (n) { return n.id === id; })[0]; }
  function opNivel(id, cod) { var n = nivel(id); return n ? n.opciones.filter(function (o) { return o.cod === cod; })[0] || null : null; }

  /* ---------- lógica pura ---------- */
  /* Opciones de un nivel que permite el producto (sin producto: ninguna, hay que elegirlo primero) */
  function opciones(b, nid) {
    var p = producto(b.producto), n = nivel(nid); if (!n) return [];
    if (!p) return [];
    if (nid === "sla") return p.sla ? n.opciones.filter(function (o) { return o.cod === p.sla; }) : n.opciones;
    var ok = p[CAMPO[nid]]; return n.opciones.filter(function (o) { return ok.indexOf(o.cod) >= 0; });
  }
  function forzado(b, nid) { var p = producto(b.producto); return !!(p && nid === "sla" && p.sla); }
  /* Aplica el producto: limpia lo que dejó de corresponder, completa lo que tiene una sola opción. Devuelve los nombres de los niveles limpiados */
  function aplicar(b) {
    var limpios = [];
    D.NIVELES.forEach(function (n) {
      var ops = opciones(b, n.id), v = b.niveles[n.id];
      if (v && !ops.some(function (o) { return o.cod === v; })) { b.niveles[n.id] = ""; limpios.push(n.nombre); }
      if (ops.length === 1) b.niveles[n.id] = ops[0].cod;
    });
    return limpios;
  }
  function elegir(b, id) { b.producto = id; return aplicar(b); }
  function faltantes(paso, b) {
    if (paso !== 2) return [];
    if (!b.producto) return ["Elegir el producto"];
    var f = [];
    D.NIVELES.forEach(function (n) { var v = b.niveles[n.id]; if (v && !opciones(b, n.id).some(function (o) { return o.cod === v; })) f.push("«" + n.nombre + "» no corresponde al producto «" + producto(b.producto).nombre + "»: elegí otra opción"); });
    return f;
  }
  function texto(b) { var p = producto(b.producto); return p ? p.nombre : "—"; }
  /* Resumen corto de lo que habilita cada producto (para la ayuda del select) */
  function detalle(p) {
    var b = { producto: p.id, niveles: {} }, t = function (nid) { return opciones(b, nid).map(function (o) { return o.nombre; }).join(", "); };
    return "Operación: " + t("logistica") + " · Carga: " + (p.id === "inversa" ? "todas menos las de frío" : t("continente")) + (p.sla ? " · Plazo: " + t("sla") + " (lo fija el producto)" : "");
  }

  /* Productos de los contratos de ejemplo (coherentes con sus niveles) */
  var EJ = { "4000100231": "smaller", "4000100232": "smaller", "4000100417": "frio", "4000100502": "sobre", "351000101": "pallet", "4000100610": "smaller" };
  D.CONTRATOS.forEach(function (c) { if (!c.producto) c.producto = EJ[c.nro] || ""; });

  /* ---------- interfaz ---------- */
  function vSelect(b) {
    var p = producto(b.producto);
    return "<h3>Producto</h3><div class=\"campo\" style=\"max-width:520px\"><label for=\"producto\">Producto <span class=\"caption\">(obligatorio)</span></label><select id=\"producto\" aria-describedby=\"producto-a\"><option value=\"\">Elegir…</option>" +
      PRODUCTOS.map(function (x) { return "<option value=\"" + x.id + "\"" + (b.producto === x.id ? " selected" : "") + ">" + esc(x.nombre) + "</option>"; }).join("") +
      "</select><span class=\"ayuda\" id=\"producto-a\">" + (p ? esc(detalle(p)) : "Elegilo primero: define qué tipos de operación y de carga se pueden elegir y, en algunos productos, el plazo.") + "</span></div>";
  }
  function notaNivel(b, nid) {
    if (!b.producto) return "Elegí primero el producto.";
    if (forzado(b, nid)) return "Lo fija el producto «" + texto(b) + "».";
    return "";
  }
  function chip(c) { var p = producto(c.producto); return p ? "<span class=\"chip chip-prod\" title=\"Producto\">" + esc(p.nombre) + "</span>" : ""; }

  var api = g.ABM_PROD = { PRODUCTOS: PRODUCTOS, producto: producto, opciones: opciones, forzado: forzado, aplicar: aplicar, elegir: elegir, faltantes: faltantes, texto: texto, detalle: detalle, vSelect: vSelect, notaNivel: notaNivel, chip: chip, msg: "" };

  /* «Copiar configuración» (abm-entrega.js) también trae el producto */
  var E = g.ABM_ENT;
  if (E) {
    var onCh = E.onChange, v1 = E.vPaso1;
    E.onChange = function (t, S) {
      var r = onCh(t, S);
      if (r && t.id === "copiar" && t.value) { var o = S.contratos.filter(function (c) { return c.nro === t.value; })[0]; if (o) S.b.producto = o.producto || ""; }
      return r;
    };
    E.vPaso1 = function () { return v1.apply(null, arguments).replace("Trae niveles,", "Trae producto, niveles,"); };
  }
  /* Escenas para capturas (?esc=p2|p4|prod): el contrato copiado trae su producto */
  if (typeof window !== "undefined") window.addEventListener("load", function () {
    var m = /[?&]esc=(\w+)/.exec(location.search), U = g.ABM_UI; if (!m || !U) return;
    if ((m[1] === "p2" || m[1] === "p4") && U.S.b && !U.S.b.producto) { U.S.b.producto = "sobre"; U.render(); }
    if (m[1] === "prod") { U.iniciar("alta"); U.S.b.nro = "4000100233"; U.S.b.entrega = "domicilio"; elegir(U.S.b, "llega-hoy"); U.irPaso(2); }
  });
})(typeof window !== "undefined" ? window : globalThis);
