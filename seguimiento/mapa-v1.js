/* Mapa de soluciones v1 (T-040, D-216) · carriles + recorridos tipo línea de subte + «Un día».
   Lee de la memoria privada, con la clave del Seguimiento (SEG_GH), mapa/mapa.json (piezas y conexiones),
   mapa/recorridos.json (recorridos) y mapa/mapa-v1.json (carril, procesos, chip, pasos y «Un día») y los combina.
   Con window.MAPA_DEMO usa esos datos (pruebas). Sin dependencias. */
(function () {
  "use strict";
  var RUTAS = ["/contents/mapa/mapa.json?ref=main", "/contents/mapa/recorridos.json?ref=main", "/contents/mapa/mapa-v1.json?ref=main"];
  function estado(msg, clase) {
    var p = document.getElementById("mv-estado"); if (!p) return p;
    p.hidden = false; p.className = "mv-aviso" + (clase ? " " + clase : ""); p.textContent = msg || ""; return p;
  }
  function sinClave(msg) {
    var p = estado("");
    var b = document.createElement("strong"); b.textContent = "El mapa es privado."; p.appendChild(b);
    p.appendChild(document.createTextNode(" " + (msg || "Se ve con la misma clave de GitHub que usás en el Seguimiento de actividades.") + " "));
    var a = document.createElement("a"); a.href = "./"; a.className = "mv-btn"; a.textContent = "Conectar la clave en el Seguimiento"; p.appendChild(a);
  }
  /* Combina los 3 archivos en el formato que dibuja la página. */
  function combinar(m, rc, v) {
    v = v || {}; var vn = v.nodos || {}, cpt = v.capaPorTipo || {}, pasos = v.pasos || {};
    var capas = v.capas || [{ id: "pide", nombre: "Quién pide" }, { id: "entra", nombre: "Por dónde entra" }, { id: "procesa", nombre: "Qué lo procesa" }, { id: "queda", nombre: "Dónde queda" }, { id: "ves", nombre: "Qué ves" }];
    var ids = {}; capas.forEach(function (c) { ids[c.id] = 1; });
    var nodos = (m.nodos || []).map(function (n) {
      var x = vn[n.id] || {}, o = {}; for (var k in n) o[k] = n[k];
      o.capa = ids[x.capa] ? x.capa : (ids[cpt[n.tipo]] ? cpt[n.tipo] : capas[2].id);
      o.procesos = x.procesos || [];
      o.chip = x.chip != null ? x.chip : "";
      return o;
    });
    var existe = {}; nodos.forEach(function (n) { existe[n.id] = 1; });
    var recs = ((rc && rc.recorridos) || []).map(function (r) {
      var ps = (pasos[r.id] || (r.nodos || []).map(function (id) { return { n: id, t: "" }; })).filter(function (p) { return existe[p.n]; });
      return { id: r.id, nombre: r.nombre, que: r.que || "", pasos: ps };
    }).filter(function (r) { return r.pasos.length > 1; });
    var act = [m.actualizado, rc && rc.actualizado, v.actualizado].filter(Boolean).sort().pop();
    return { version: "datos " + (m.version || "—") + " · capa v1 " + (v.version || "—"), actualizado: act, capas: capas,
      procesos: v.procesos || [], estados: m.estados || [], nodos: nodos, flujos: m.flujos || [], recorridos: recs,
      dia: (v.dia || []).filter(function (d) { return existe[d.n]; }), real: true };
  }
  function cargar() {
    if (window.MAPA_DEMO) { iniciar(window.MAPA_DEMO); return; }
    var clave = window.SEG_GH && SEG_GH.leerClave();
    if (!clave) { sinClave(); return; }
    var cli = new SEG_GH.Cliente(clave);
    estado("Leyendo el mapa…");
    var opc = function (p) { return cli.get(p, true).then(function (t) { try { return JSON.parse(t); } catch (e) { return null; } }, function () { return null; }); };
    Promise.all([cli.get(RUTAS[0], true), opc(RUTAS[1]), opc(RUTAS[2])]).then(function (r) {
      var m; try { m = JSON.parse(r[0]); } catch (e) { throw new Error("El archivo del mapa no es un JSON válido."); }
      iniciar(combinar(m, r[1], r[2]));
    }).catch(function (e) {
      if (e && (e.status === 401 || e.sinClave)) { sinClave(e.message); return; }
      estado((e && e.message) || "No se pudo leer el mapa.", "mv-aviso--error");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", cargar); else cargar();

  function iniciar(D) {
  var est0 = document.getElementById("mv-estado"); if (est0) est0.hidden = true;
  var cuerpo0 = document.getElementById("mv-app"); if (cuerpo0) cuerpo0.hidden = false;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var NS = "http://www.w3.org/2000/svg";
  var REDUCIDO = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function el(tag, attrs, hijos) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) {
      if (k === "texto") e.textContent = attrs[k];
      else if (k === "html") e.innerHTML = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    (hijos || []).forEach(function (h) { if (h) e.appendChild(h); });
    return e;
  }
  function sv(tag, attrs) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; }

  /* ---------- índices ---------- */
  var NODO = {}; D.nodos.forEach(function (n) { NODO[n.id] = n; });
  var CAPA_IDX = {}; D.capas.forEach(function (c, i) { CAPA_IDX[c.id] = i; });
  var REC = {}; D.recorridos.forEach(function (r) { REC[r.id] = r; });
  var ESTADO = {}; D.estados.forEach(function (e) { ESTADO[e.id] = e.nombre; });
  var NOMBRE_TIPO = { persona: "Persona o equipo", servicio: "Servicio", agente: "Agente", automatizacion: "Automatización", repo: "Repositorio o registro", herramienta: "Herramienta" };
  var flujos = D.flujos.filter(function (f) { return NODO[f.de] && NODO[f.a]; });

  var HOY = D.real ? new Date() : new Date((D.actualizado || new Date().toISOString().slice(0, 10)) + "T12:00:00");
  function diasDesde(f) { return f ? Math.round((HOY - new Date(f + "T12:00:00")) / 864e5) : 999; }
  function aRevisar(n) { return n.estado !== "pausa" && n.estado !== "sinuso" && !n.externo && diasDesde(n.verificado) > 30; }
  function chipDe(n) { return n.chip != null ? n.chip : (n.cuando || ""); }
  function fechaCorta(f) { if (!f) return "—"; var p = f.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }

  var ICONO = {
    persona: '<circle cx="8" cy="5" r="3"/><path d="M2 15c0-3.3 2.7-5 6-5s6 1.7 6 5"/>',
    servicio: '<path d="M2 4h12v8H2z"/><path d="M2 4l6 5 6-5"/>',
    agente: '<rect x="3" y="5" width="10" height="8" rx="2"/><path d="M8 2v3M6 9h.01M10 9h.01"/>',
    automatizacion: '<path d="M13 8a5 5 0 1 1-1.5-3.6"/><path d="M13 2v3h-3"/>',
    repo: '<ellipse cx="8" cy="4" rx="5" ry="2"/><path d="M3 4v8c0 1.1 2.2 2 5 2s5-.9 5-2V4M3 8c0 1.1 2.2 2 5 2s5-.9 5-2"/>',
    herramienta: '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M2 6h12"/>'
  };
  function icono(tipo) {
    return '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONO[tipo] || ICONO.herramienta) + "</svg>";
  }

  /* ---------- estado de la vista ---------- */
  var st = { vista: "mapa", rec: null, paso: null, nodo: null, procesos: {}, busca: "" };

  /* ---------- hero: KPIs ---------- */
  function kpis() {
    var autos = D.nodos.filter(function (n) { return n.tipo === "automatizacion" && n.estado !== "pausa"; }).length;
    var revisar = D.nodos.filter(aRevisar).length;
    var ult = D.nodos.map(function (n) { return n.verificado || ""; }).sort().pop();
    var items = [
      [D.nodos.length, "piezas"], [autos, "automatizaciones activas"],
      [D.recorridos.length, "recorridos"], [revisar, revisar === 1 ? "pieza a revisar" : "piezas a revisar"],
      [fechaCorta(ult), "última verificación"]
    ];
    var c = $("#mv-kpis"); c.innerHTML = "";
    items.forEach(function (k) { c.appendChild(el("div", { "class": "mv-kpi" }, [el("b", { texto: String(k[0]) }), el("span", { texto: k[1] })])); });
  }

  /* ---------- barra ---------- */
  function barra() {
    var rc = $("#mv-recs"); rc.innerHTML = "";
    D.recorridos.forEach(function (r) {
      var b = el("button", { type: "button", "class": "mv-chip mv-chip--rec", "aria-pressed": "false", "data-rec": r.id }, [
        el("span", { texto: r.nombre }), el("span", { "class": "n", texto: r.pasos.length + " pasos" })]);
      b.addEventListener("click", function () { elegirRec(st.rec === r.id ? null : r.id); });
      rc.appendChild(b);
    });
    var pc = $("#mv-procs"); pc.innerHTML = "";
    D.procesos.forEach(function (p) {
      var cant = D.nodos.filter(function (n) { return (n.procesos || []).indexOf(p.id) >= 0; }).length;
      var b = el("button", { type: "button", "class": "mv-chip", "aria-pressed": "false", "data-proc": p.id }, [
        el("span", { texto: p.nombre }), el("span", { "class": "n", texto: String(cant) })]);
      b.addEventListener("click", function () {
        if (st.procesos[p.id]) delete st.procesos[p.id]; else st.procesos[p.id] = true;
        b.setAttribute("aria-pressed", st.procesos[p.id] ? "true" : "false");
        aplicarFiltros(); dibujar();
      });
      pc.appendChild(b);
    });
    $$(".mv-vistas button").forEach(function (b) { b.addEventListener("click", function () { vista(b.getAttribute("data-vista")); }); });
    var inp = $("#mv-q");
    inp.addEventListener("input", function () { st.busca = inp.value.trim().toLowerCase(); aplicarFiltros(); });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var c = $(".mv-card.coincide"); if (c) { abrirNodo(c.getAttribute("data-id")); c.focus(); } }
      if (e.key === "Escape") { inp.value = ""; st.busca = ""; aplicarFiltros(); inp.blur(); }
    });
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) { e.preventDefault(); if (st.vista !== "mapa") vista("mapa"); inp.focus(); inp.select(); }
      else if (e.key === "Escape" && document.activeElement !== inp) { if (st.rec) elegirRec(null); else if (st.nodo) cerrarNodo(); }
    });
  }

  /* ---------- carriles y tarjetas ---------- */
  function carriles() {
    var cont = $("#mv-carriles"); cont.innerHTML = "";
    D.capas.forEach(function (c) {
      var col = el("section", { "class": "mv-carril", "aria-label": c.nombre }, [
        el("div", { "class": "mv-carril-cab" }, [el("b", { texto: c.nombre }), el("span", { texto: c.desc || "" })])]);
      D.nodos.filter(function (n) { return n.capa === c.id; }).forEach(function (n) { col.appendChild(tarjeta(n)); });
      cont.appendChild(col);
    });
  }
  function tarjeta(n) {
    var b = el("button", { type: "button", "class": "mv-card", "data-id": n.id,
      "aria-label": n.nombre + ". " + (NOMBRE_TIPO[n.tipo] || "") + ". " + (ESTADO[n.estado] || "") + ". " + n.que });
    b.innerHTML = '<span class="mv-est ' + (n.estado || "ok") + '" title="' + (ESTADO[n.estado] || "") + '"></span>' +
      '<span class="mv-card-top"><span class="mv-ic">' + icono(n.tipo) + '</span><span class="mv-card-nom"></span></span>' +
      '<span class="mv-card-que"></span><span class="mv-card-pie"></span>';
    $(".mv-card-nom", b).textContent = n.nombre;
    $(".mv-card-que", b).textContent = n.que || "";
    var pie = $(".mv-card-pie", b);
    var ch = chipDe(n);
    if (n.externo) pie.appendChild(el("span", { "class": "mv-cuando mv-ext", texto: "Otro dominio" }));
    else if (ch && ch !== "—") pie.appendChild(el("span", { "class": "mv-cuando", texto: ch }));
    if (aRevisar(n)) pie.appendChild(el("span", { "class": "mv-revisar", texto: "A revisar", title: "Sin verificar hace " + diasDesde(n.verificado) + " días" }));
    b.addEventListener("mouseenter", function () { if (!st.rec) resaltar(n.id); });
    b.addEventListener("mouseleave", function () { if (!st.rec) resaltar(st.nodo); });
    b.addEventListener("focus", function () { if (!st.rec) resaltar(n.id); });
    b.addEventListener("click", function () { abrirNodo(n.id); });
    return b;
  }
  function card(id) { return $('.mv-card[data-id="' + id + '"]'); }
  function visible(n) {
    var ps = Object.keys(st.procesos);
    return !ps.length || (n.procesos || []).some(function (p) { return st.procesos[p]; });
  }
  function aplicarFiltros() {
    var primera = null;
    D.nodos.forEach(function (n) {
      var c = card(n.id); if (!c) return;
      c.classList.toggle("oculta", !visible(n));
      var hay = st.busca && (n.nombre + " " + n.que + " " + (n.cuando || "")).toLowerCase().indexOf(st.busca) >= 0;
      c.classList.toggle("coincide", !!hay);
      if (hay && !primera) primera = c;
    });
    var cant = $$(".mv-card.coincide").length;
    $("#mv-q-estado").textContent = st.busca ? (cant ? cant + (cant === 1 ? " pieza encontrada. Enter para abrirla." : " piezas encontradas. Enter abre la primera.") : "No hay piezas con ese texto.") : "";
    if (primera && primera.scrollIntoView && window.innerWidth < 860) primera.scrollIntoView({ block: "center" });
  }

  /* ---------- líneas ---------- */
  var geo = {};
  function medir() {
    var base = $("#mv-escena").getBoundingClientRect(); geo = {};
    $$(".mv-card").forEach(function (c) {
      var r = c.getBoundingClientRect();
      geo[c.getAttribute("data-id")] = { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height,
        cx: r.left - base.left + r.width / 2, cy: r.top - base.top + r.height / 2 };
    });
    return base;
  }
  function curva(a, b) {
    var A = geo[a.id], B = geo[b.id], ca = CAPA_IDX[a.capa], cb = CAPA_IDX[b.capa], x1, x2, y1 = A.cy, y2 = B.cy, d;
    if (ca < cb) { x1 = A.x + A.w; x2 = B.x; d = Math.max(24, (x2 - x1) / 2); return { d: "M" + x1 + "," + y1 + " C" + (x1 + d) + "," + y1 + " " + (x2 - d) + "," + y2 + " " + x2 + "," + y2, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 }; }
    if (ca > cb) { x1 = A.x; x2 = B.x + B.w; d = Math.max(24, (x1 - x2) / 2); return { d: "M" + x1 + "," + y1 + " C" + (x1 - d) + "," + y1 + " " + (x2 + d) + "," + y2 + " " + x2 + "," + y2, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 }; }
    x1 = A.x + A.w; x2 = B.x + B.w; var o = Math.max(x1, x2) + 22;
    return { d: "M" + x1 + "," + y1 + " C" + o + "," + y1 + " " + o + "," + y2 + " " + x2 + "," + y2, mx: o - 6, my: (y1 + y2) / 2 };
  }
  function dibujar() {
    var svg = $("#mv-svg"), top = $("#mv-svg-top");
    svg.innerHTML = ""; top.innerHTML = "";
    if (st.vista !== "mapa" || window.innerWidth < 860) return;
    var base = medir();
    [svg, top].forEach(function (s) { s.setAttribute("viewBox", "0 0 " + base.width + " " + base.height); s.setAttribute("width", base.width); s.setAttribute("height", base.height); });
    flujos.forEach(function (f, i) {
      var a = NODO[f.de], b = NODO[f.a];
      if (!geo[a.id] || !geo[b.id] || !visible(a) || !visible(b)) return;
      var c = curva(a, b);
      svg.appendChild(sv("path", { d: c.d, "class": "mv-fl", "data-i": i, "data-de": f.de, "data-a": f.a }));
    });
    if (st.rec) lineaRec(); else resaltar(st.nodo);
  }

  function vecinos(id) {
    var v = {}; flujos.forEach(function (f) { if (f.de === id) v[f.a] = 1; if (f.a === id) v[f.de] = 1; }); return v;
  }
  function resaltar(id) {
    var esc = $("#mv-escena"), top = $("#mv-svg-top");
    if (st.rec) return;
    top.innerHTML = "";
    $$(".mv-card").forEach(function (c) { c.classList.remove("activo", "vecino"); });
    $$(".mv-fl").forEach(function (p) { p.classList.remove("activa"); });
    if (!id) { esc.classList.remove("foco"); return; }
    esc.classList.add("foco");
    var v = vecinos(id);
    $$(".mv-card").forEach(function (c) { var i = c.getAttribute("data-id"); if (i === id) c.classList.add("activo"); else if (v[i]) c.classList.add("vecino"); });
    if (window.innerWidth < 860) return;
    $$(".mv-fl").forEach(function (p) {
      if (p.getAttribute("data-de") !== id && p.getAttribute("data-a") !== id) return;
      p.classList.add("activa");
      var f = flujos[+p.getAttribute("data-i")]; if (!f.rotulo) return;
      var c = curva(NODO[f.de], NODO[f.a]);
      var g = sv("g", { "class": "mv-rot" }), t = sv("text", { x: c.mx, y: c.my + 4, "text-anchor": "middle" });
      t.textContent = f.rotulo; g.appendChild(sv("rect", { rx: 4, ry: 4 })); g.appendChild(t); top.appendChild(g);
      var bb = t.getBBox(); var r = g.firstChild;
      r.setAttribute("x", bb.x - 6); r.setAttribute("y", bb.y - 3); r.setAttribute("width", bb.width + 12); r.setAttribute("height", bb.height + 6);
    });
  }

  /* ---------- recorridos ---------- */
  var anim = null;
  function elegirRec(id, sinHash) {
    st.rec = id; st.paso = null; st.nodo = null;
    if (anim) { cancelAnimationFrame(anim); anim = null; }
    $$(".mv-chip--rec").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-rec") === id ? "true" : "false"); });
    var esc = $("#mv-escena");
    esc.classList.remove("foco"); esc.classList.toggle("rec", !!id);
    $$(".mv-num").forEach(function (x) { x.remove(); });
    $$(".mv-card").forEach(function (c) { c.classList.remove("en-rec", "paso-act", "activo", "vecino"); });
    if (id) {
      var nums = {};
      REC[id].pasos.forEach(function (p, i) { (nums[p.n] = nums[p.n] || []).push(i + 1); });
      Object.keys(nums).forEach(function (n) {
        var c = card(n); if (!c) return;
        c.classList.add("en-rec"); c.appendChild(el("span", { "class": "mv-num", "aria-hidden": "true", texto: nums[n].join("·") }));
      });
      if (st.vista !== "mapa") vista("mapa", true);
    }
    if (!sinHash) hash();
    panel(); dibujar();
    if (id) animar();
  }
  function puntosRec() {
    return REC[st.rec].pasos.map(function (p) { return geo[p.n]; }).filter(Boolean);
  }
  function caminoRec(pts) {
    var d = "M" + pts[0].cx + "," + pts[0].cy;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], mx = (a.cx + b.cx) / 2;
      d += Math.abs(a.cx - b.cx) < 4 ? " L" + b.cx + "," + b.cy : " C" + mx + "," + a.cy + " " + mx + "," + b.cy + " " + b.cx + "," + b.cy;
    }
    return d;
  }
  function lineaRec() {
    var svg = $("#mv-svg"), top = $("#mv-svg-top"); top.innerHTML = "";
    var pts = puntosRec(); if (pts.length < 2) return;
    var d = caminoRec(pts);
    svg.appendChild(sv("path", { d: d, "class": "mv-linea-halo" }));
    svg.appendChild(sv("path", { d: d, "class": "mv-linea", id: "mv-linea" }));
  }
  function animar() {
    var p = $("#mv-linea"), top = $("#mv-svg-top");
    if (!p || REDUCIDO || !p.getTotalLength) return;
    var L = p.getTotalLength(), dur = Math.min(6000, 700 * REC[st.rec].pasos.length), t0 = null;
    var tren = sv("circle", { r: 7, "class": "mv-tren" }); top.appendChild(tren);
    function paso(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      var q = p.getPointAtLength(e * L); tren.setAttribute("cx", q.x); tren.setAttribute("cy", q.y);
      if (k < 1) anim = requestAnimationFrame(paso); else { anim = null; tren.remove(); }
    }
    anim = requestAnimationFrame(paso);
  }
  function marcarPaso(i) {
    st.paso = i;
    $$(".mv-card").forEach(function (c) { c.classList.remove("paso-act"); });
    $$(".mv-pasos li").forEach(function (li, j) { li.classList.toggle("act", j === i); });
    var c = card(REC[st.rec].pasos[i].n);
    if (c) { c.classList.add("paso-act"); if (window.innerWidth < 860 && c.scrollIntoView) c.scrollIntoView({ block: "center", behavior: REDUCIDO ? "auto" : "smooth" }); }
  }

  /* ---------- ficha de pieza ---------- */
  function abrirNodo(id) {
    if (!NODO[id]) return;
    if (st.rec) elegirRec(null, true);
    st.nodo = id; hash(); resaltar(id); panel();
    if (window.innerWidth < 1100) { var pn = $("#mv-panel"); if (pn.scrollIntoView) pn.scrollIntoView({ block: "start", behavior: REDUCIDO ? "auto" : "smooth" }); }
  }
  function cerrarNodo() { st.nodo = null; hash(); resaltar(null); panel(); }

  /* ---------- panel lateral ---------- */
  function panel() {
    var p = $("#mv-panel"); p.innerHTML = "";
    if (st.rec) {
      var r = REC[st.rec];
      p.appendChild(el("span", { "class": "eyebrow-p", texto: "Recorrido · " + r.pasos.length + " pasos" }));
      p.appendChild(el("h2", { texto: r.nombre }));
      p.appendChild(el("p", { texto: r.que }));
      var ol = el("ol", { "class": "mv-pasos" });
      r.pasos.forEach(function (ps, i) {
        var n = NODO[ps.n] || { nombre: ps.n };
        var b = el("button", { type: "button", "class": "mv-link", texto: n.nombre });
        b.addEventListener("click", function () { marcarPaso(i); });
        ol.appendChild(el("li", {}, [el("span", { "class": "b", "aria-hidden": "true", texto: String(i + 1) }), el("b", {}, [b]), el("span", { texto: ps.t })]));
      });
      p.appendChild(ol);
      var bt = el("button", { type: "button", "class": "mv-btn", texto: "Ver el mapa completo" });
      bt.addEventListener("click", function () { elegirRec(null); });
      var rep = el("button", { type: "button", "class": "mv-btn", texto: "Repetir recorrido", style: "margin-left:8px" });
      rep.addEventListener("click", function () { if (anim) cancelAnimationFrame(anim); $("#mv-svg-top").innerHTML = ""; animar(); });
      p.appendChild(bt); if (!REDUCIDO) p.appendChild(rep);
      return;
    }
    if (st.nodo) {
      var n2 = NODO[st.nodo];
      p.appendChild(el("span", { "class": "eyebrow-p", texto: NOMBRE_TIPO[n2.tipo] || "Pieza" }));
      p.appendChild(el("h2", { texto: n2.nombre }));
      p.appendChild(el("p", { texto: n2.que }));
      var capa = D.capas[CAPA_IDX[n2.capa]];
      var dl = el("dl", { "class": "mv-dl" });
      [["Estado", n2.externo ? "Otro dominio" : (ESTADO[n2.estado] || "—")], ["Cuándo", n2.cuando || "—"], ["Dónde", n2.donde || "—"], ["Carril", capa ? capa.nombre : "—"],
       ["Tareas", (n2.tareas || []).join(" · ") || "—"],
       ["Procesos", (n2.procesos || []).map(function (x) { var q = D.procesos.filter(function (y) { return y.id === x; })[0]; return q ? q.nombre : x; }).join(", ")],
       ["Verificado", fechaCorta(n2.verificado) + (aRevisar(n2) ? " · a revisar" : "")]].forEach(function (f) {
        dl.appendChild(el("dt", { texto: f[0] })); dl.appendChild(el("dd", { texto: f[1] }));
      });
      p.appendChild(dl);
      if (n2.detalle) p.appendChild(el("p", { "class": "mv-det", texto: n2.detalle }));
      var ent = flujos.filter(function (f) { return f.a === n2.id; }), sal = flujos.filter(function (f) { return f.de === n2.id; });
      [["Recibe de", ent, "de"], ["Le pasa a", sal, "a"]].forEach(function (g) {
        if (!g[1].length) return;
        p.appendChild(el("h3", { texto: g[0] + " (" + g[1].length + ")" }));
        var ul = el("ul", { "class": "mv-con" });
        g[1].forEach(function (f) {
          var otro = NODO[f[g[2]]], b = el("button", { type: "button", "class": "mv-link", texto: otro.nombre });
          b.addEventListener("click", function () { abrirNodo(otro.id); var c = card(otro.id); if (c) c.focus(); });
          ul.appendChild(el("li", {}, [b, el("span", { texto: f.rotulo || "" })]));
        });
        p.appendChild(ul);
      });
      var enRec = D.recorridos.filter(function (r) { return r.pasos.some(function (x) { return x.n === n2.id; }); });
      if (enRec.length) {
        p.appendChild(el("h3", { texto: "Aparece en" }));
        var w = el("div", { "class": "mv-grupo" });
        enRec.forEach(function (r) { var b = el("button", { type: "button", "class": "mv-chip mv-chip--rec", "aria-pressed": "false", texto: r.nombre }); b.addEventListener("click", function () { elegirRec(r.id); }); w.appendChild(b); });
        p.appendChild(w);
      }
      var cx = el("button", { type: "button", "class": "mv-btn", texto: "Cerrar ficha", style: "margin-top:16px" });
      cx.addEventListener("click", cerrarNodo); p.appendChild(cx);
      return;
    }
    p.appendChild(el("span", { "class": "eyebrow-p", texto: "Cómo leerlo" }));
    p.appendChild(el("h2", { texto: "De izquierda a derecha" }));
    p.appendChild(el("p", { texto: "Cada columna es un momento: quién pide, por dónde entra, qué lo procesa, dónde queda y qué ves al final. Pasá el mouse por una pieza para ver con quién habla; tocala para abrir su ficha." }));
    p.appendChild(el("h3", { texto: "Seguí un recorrido" }));
    var ol2 = el("ul", { "class": "mv-con" });
    D.recorridos.forEach(function (r) {
      var b = el("button", { type: "button", "class": "mv-link", texto: r.nombre });
      b.addEventListener("click", function () { elegirRec(r.id); });
      ol2.appendChild(el("li", {}, [b, el("span", { texto: r.pasos.length + " pasos" })]));
    });
    p.appendChild(ol2);
    p.appendChild(el("div", { "class": "mv-ley", html:
      '<span><i style="background:var(--mv-ok)"></i>Funcionando</span><span><i style="background:var(--mv-warn)"></i>En revisión</span>' +
      '<span><i style="background:#9aa0a8"></i>En pausa</span><span><i style="background:var(--mv-rojo-osc)"></i>Con problema</span>' }));
    p.appendChild(el("p", { style: "font-size:12px;margin-top:12px;color:var(--mv-sutil)", texto: "«A revisar»: pieza sin verificar hace más de 30 días. Atajos: Ctrl K busca · Esc limpia." }));
  }

  /* ---------- vista «Un día» ---------- */
  function min(h) { var p = h.split(":"); return +p[0] * 60 + +p[1]; }
  function diaSvg() {
    var cont = $("#mv-dia-svg"); cont.innerHTML = "";
    var DESDE = 7 * 60, HASTA = 19 * 60, IZQ = 170, DER = 20, FILA = 44, ANCHO = 1000;
    var alto = 40 + D.dia.length * FILA + 10;
    var s = sv("svg", { viewBox: "0 0 " + ANCHO + " " + alto, role: "img", "aria-labelledby": "mv-dia-tit" });
    var X = function (m) { return IZQ + (Math.max(DESDE, Math.min(HASTA, m)) - DESDE) / (HASTA - DESDE) * (ANCHO - IZQ - DER); };
    for (var h = 7; h <= 19; h++) {
      s.appendChild(sv("line", { x1: X(h * 60), x2: X(h * 60), y1: 24, y2: alto - 6, "class": "eje" }));
      var t = sv("text", { x: X(h * 60), y: 16, "text-anchor": "middle", "class": "hora" }); t.textContent = h + ":00"; s.appendChild(t);
    }
    D.dia.forEach(function (r, i) {
      var y = 40 + i * FILA + FILA / 2 - 6;
      var nm = sv("text", { x: 0, y: y + 4, "class": "fila-nom" }); nm.textContent = r.nombre; s.appendChild(nm);
      s.appendChild(sv("line", { x1: IZQ, x2: ANCHO - DER, y1: y, y2: y, "class": "eje" }));
      if (r.cada) {
        var a = Math.max(DESDE, min(r.cada.desde)), b = Math.min(HASTA, min(r.cada.hasta));
        if (r.continuo || r.cada.min < 10) {
          s.appendChild(sv("rect", { x: X(a), y: y - 5, width: X(b) - X(a), height: 10, rx: 5, "class": "cont" }));
          var tc = sv("text", { x: X(a) + 8, y: y + 20 }); tc.textContent = "cada " + r.cada.min + " min, todo el día"; s.appendChild(tc);
        } else {
          for (var m = min(r.cada.desde); m <= b; m += r.cada.min) if (m >= DESDE) s.appendChild(sv("circle", { cx: X(m), cy: y, r: 3.5, "class": "mk" }));
          var tt = sv("text", { x: X(a), y: y + 20 }); tt.textContent = "cada " + r.cada.min + " min · " + r.cada.desde + " a " + r.cada.hasta; s.appendChild(tt);
        }
      }
      (r.horas || []).forEach(function (hh) {
        s.appendChild(sv("circle", { cx: X(min(hh)), cy: y, r: 7, "class": "mk-fijo" }));
        var tl = sv("text", { x: X(min(hh)), y: y + 22, "text-anchor": "middle" }); tl.textContent = hh; s.appendChild(tl);
      });
    });
    var ahora = new Date(), ma = ahora.getHours() * 60 + ahora.getMinutes();
    if (ma >= DESDE && ma <= HASTA) {
      s.appendChild(sv("line", { x1: X(ma), x2: X(ma), y1: 22, y2: alto - 4, "class": "ahora" }));
      var fin = X(ma) > ANCHO - 70;
      var ta = sv("text", { x: X(ma) + (fin ? -4 : 4), y: 34, "class": "ahora-t", "text-anchor": fin ? "end" : "start" }); ta.textContent = "ahora"; s.appendChild(ta);
    }
    cont.appendChild(s);
  }

  /* ---------- vistas, hash y arranque ---------- */
  function vista(v, sinDibujo) {
    st.vista = v;
    $$(".mv-vistas button").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-vista") === v ? "true" : "false"); });
    $("#mv-vista-mapa").hidden = v !== "mapa"; $("#mv-vista-dia").hidden = v !== "dia";
    if (v === "dia") { diaSvg(); if (st.rec) elegirRec(null, true); }
    hash();
    if (!sinDibujo) dibujar();
  }
  function hash() {
    var h = st.vista === "dia" ? "#v=dia" : st.rec ? "#r=" + st.rec : st.nodo ? "#n=" + st.nodo : "";
    if (location.hash !== h) history.replaceState(null, "", h || location.pathname + location.search);
  }
  function leerHash() {
    var m = /^#(r|n|v)=([\w-]+)$/.exec(location.hash || "");
    if (!m) return;
    if (m[1] === "r" && REC[m[2]]) elegirRec(m[2], true);
    else if (m[1] === "n" && NODO[m[2]]) abrirNodo(m[2]);
    else if (m[1] === "v" && m[2] === "dia") vista("dia");
  }
  var tmr = null;
  window.addEventListener("resize", function () { clearTimeout(tmr); tmr = setTimeout(dibujar, 120); });

  kpis(); barra(); carriles(); panel();
  $("#mv-version").textContent = (D.version || "") + " · datos al " + fechaCorta(D.actualizado);
  requestAnimationFrame(function () { dibujar(); leerHash(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(dibujar);
  window.addEventListener("hashchange", leerHash);
  window.MAPA_V1 = { estado: st, elegirRec: elegirRec, abrirNodo: abrirNodo, vista: vista, datos: D };
  }
  window.MAPA_V1_COMBINAR = combinar;
})();
