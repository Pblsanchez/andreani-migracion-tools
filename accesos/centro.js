/* ==CENTRO== Centro de accesos v0.4 (T-033, D-187) sobre T-032 (D-181, D-182).
   Estructura tomada de La Guarida (vía Shiruvana) con la paleta D-045: cabecera de una línea con saludo y jornada,
   3 columnas (A mano · Todos los días + Grupos · Sistemas), buscador en ventana (Ctrl K o /), «Lo de siempre a esta hora».
   Lee accesos/accesos.json de la memoria privada con la clave del Seguimiento (SEG_GH). Sin dependencias ni CDN.
   Estado local en UNA sola clave chica: andreani.accesos.v1 = {"f":[fijados],"c":{id:clics},"h":{id:[mañana,mediodía,tarde]}} (D-182). */
/* v0.4.2 (T-035): los accesos web abren en una pestana nueva (target _blank + noopener; las apps de escritorio siguen en la misma pestana). */
/* v0.5 (T-043, D-221): enganches para el modo «Ordenar» de ordenar.js (ACC_ORDENAR): cada lista lleva data-lista, los grupos
   respetan _pos (el orden guardado) y en modo ordenar las teclas 1–8 y / no abren nada. Sin ordenar.js funciona igual que antes. */
(function (g) {
  "use strict";
  var RUTA = "/contents/accesos/accesos.json?ref=main";
  var PROPIO = "pblsanchez.github.io";
  var ICONO_PROPIO = "https://pblsanchez.github.io/andreani-migracion-tools/favicon.svg";
  var LS = "andreani.accesos.v1";
  var SISTEMAS = ["dms", "crm"], AMANO = ["escritorio"];
  var MAS_USADOS = 4, MIN_CLICS = 3, SIEMPRE = 3, MIN_SIEMPRE = 2;
  var MEM = null;
  function almacen() {
    if (g.ACCESOS_DEMO_ESTADO && !MEM) { var v = JSON.stringify(g.ACCESOS_DEMO_ESTADO); MEM = { getItem: function () { return v; }, setItem: function (k, x) { v = x; } }; }
    return MEM || g.localStorage;
  }

  /* ---------- funciones puras (se prueban con node) ---------- */
  function iniciales(n) {
    var p = String(n || "").replace(/[·()\-.]/g, " ").split(/\s+/).filter(function (x) { return /^[0-9A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(x); });
    if (!p.length) return "?";
    if (p.length === 1) return p[0].slice(0, 2).toUpperCase();
    return (p[0].charAt(0) + p[1].charAt(0)).toUpperCase();
  }
  function rutaWindows(u) {
    var s = String(u || "").replace(/^file:\/*/i, "");
    try { s = decodeURIComponent(s); } catch (e) { /* queda */ }
    return "\\\\" + s.replace(/\//g, "\\");
  }
  function icono(url) {
    var u; try { u = new URL(url); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    if (u.host === PROPIO) return ICONO_PROPIO;
    return u.origin + "/favicon.ico";
  }
  function esWeb(url) { return /^https?:/i.test(String(url || "")); }
  /* Atributos de un link: los web van a una pestana nueva (el Centro queda abierto) */
  function attrsLink(url, o) { o = o || {}; o.href = url; if (esWeb(url)) { o.target = "_blank"; o.rel = "noopener noreferrer"; } return o; }
  function host(url) { try { return new URL(url).host.replace(/^www\./, ""); } catch (e) { return ""; } }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function fecha(s) { var p = String(s || "").split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : String(s || ""); }
  /* Franja horaria: 0 mañana (antes de las 12) · 1 mediodía (12 a 15) · 2 tarde (desde las 15) */
  function franja(h) { return h < 12 ? 0 : (h < 15 ? 1 : 2); }
  var FRANJAS = ["a la mañana", "al mediodía", "a la tarde"];
  function saludo(h) { return h < 12 ? "Buen día" : (h < 20 ? "Buenas tardes" : "Buenas noches"); }
  /* Avance de la jornada en % (0 antes de empezar, 100 después de terminar) */
  function jornada(d, j) {
    j = Array.isArray(j) && j.length === 2 ? j : [8, 18];
    var min = d.getHours() * 60 + d.getMinutes(), a = j[0] * 60, b = j[1] * 60;
    if (b <= a) return 0;
    return Math.max(0, Math.min(100, Math.round((min - a) * 100 / (b - a))));
  }

  function estadoLeer(ls) {
    var e = { f: [], c: {}, h: {} };
    try {
      var x = JSON.parse((ls || almacen()).getItem(LS) || "{}");
      if (Array.isArray(x.f)) e.f = x.f;
      if (x.c && typeof x.c === "object") e.c = x.c;
      if (x.h && typeof x.h === "object") e.h = x.h;
    } catch (err) { /* vacío */ }
    return e;
  }
  /* Se limpia contra los ids vigentes para que la clave no crezca */
  function estadoLimpiar(e, ids) {
    var ok = {}; ids.forEach(function (i) { ok[i] = 1; });
    var c = {}, h = {};
    Object.keys(e.c || {}).forEach(function (k) { var n = +e.c[k]; if (ok[k] && n > 0) c[k] = Math.min(n, 9999); });
    Object.keys(e.h || {}).forEach(function (k) {
      var v = e.h[k]; if (!ok[k] || !Array.isArray(v)) return;
      var t = [0, 1, 2].map(function (i) { return Math.max(0, Math.min(+v[i] || 0, 9999)); });
      if (t[0] + t[1] + t[2] > 0) h[k] = t;
    });
    return { f: (e.f || []).filter(function (i, k, l) { return ok[i] && l.indexOf(i) === k; }), c: c, h: h };
  }
  function estadoGuardar(e, ls) { try { (ls || almacen()).setItem(LS, JSON.stringify(e)); return true; } catch (err) { return false; } }
  function sumar(e, id, fr) {
    e.c[id] = (e.c[id] || 0) + 1;
    var t = Array.isArray(e.h[id]) ? e.h[id].slice() : [0, 0, 0];
    t[fr] = (t[fr] || 0) + 1; e.h[id] = t;
    return e;
  }

  function lista(d) { return d && Array.isArray(d.accesos) ? d.accesos : []; }
  /* Dentro de un grupo: el orden guardado (_pos, T-043) si lo hay; si no, por visitas30 */
  function grupoItems(acc, gid) {
    return acc.map(function (a, i) { return [a, i]; }).filter(function (p) { return p[0].grupo === gid && !p[0].diario; })
      .sort(function (p, q) {
        if (p[0]._pos != null && q[0]._pos != null) return p[0]._pos - q[0]._pos;
        return ((q[0].visitas30 || 0) - (p[0].visitas30 || 0)) || (p[1] - q[1]);
      })
      .map(function (p) { return p[0]; });
  }
  /* Arma las 4 zonas: diario, grupos del centro, sistemas (por subgrupo) y «A mano» */
  function armar(d, est, fr) {
    est = est || { f: [], c: {}, h: {} };
    var acc = lista(d), porId = {}; acc.forEach(function (a) { porId[a.id] = a; });
    var fij = {}; est.f.forEach(function (i) { fij[i] = 1; });
    var diario = acc.filter(function (a) { return a.diario; });
    var fijados = est.f.map(function (i) { return porId[i]; }).filter(Boolean);
    var usados = acc.filter(function (a) { return !a.diario && !fij[a.id] && (est.c[a.id] || 0) >= MIN_CLICS; })
      .sort(function (a, b) { return (est.c[b.id] || 0) - (est.c[a.id] || 0); }).slice(0, MAS_USADOS);
    var siempre = [];
    if (fr != null) siempre = acc.filter(function (a) { var t = est.h[a.id]; return a.url && a.tipo !== "recordatorio" && t && (t[fr] || 0) >= MIN_SIEMPRE; })
      .sort(function (a, b) { return (est.h[b.id][fr] - est.h[a.id][fr]) || ((est.c[b.id] || 0) - (est.c[a.id] || 0)); }).slice(0, SIEMPRE);
    var grupos = [], sistemas = [], escritorio = [];
    ((d && d.grupos) || []).forEach(function (x) {
      if (x.id === "diario") return;
      var items = grupoItems(acc, x.id);
      if (!items.length) return;
      var gr = { id: x.id, nombre: x.nombre, items: items };
      if (SISTEMAS.indexOf(x.id) >= 0) sistemas.push(gr);
      else if (AMANO.indexOf(x.id) >= 0) escritorio = escritorio.concat(items);
      else grupos.push(gr);
    });
    var nSist = sistemas.reduce(function (s, x) { return s + x.items.length; }, 0);
    return { diario: diario, siempre: siempre, fijados: fijados, usados: usados, escritorio: escritorio, grupos: grupos, sistemas: sistemas,
      nSistemas: nSist, nAmano: fijados.length + usados.length + escritorio.length, total: acc.length };
  }
  /* Búsqueda: todas las palabras en nombre, detalle o sitio (si no hay, también en el grupo). Primero los que empiezan así, después los más usados */
  function buscar(d, q, est) { var r = buscar1(d, q, est, false); return r.length ? r : buscar1(d, q, est, true); }
  function buscar1(d, q, est, conGrupo) {
    est = est || { f: [], c: {}, h: {} };
    var pal = norm(q).split(/\s+/).filter(Boolean);
    if (!pal.length) return [];
    var gn = {}; ((d && d.grupos) || []).forEach(function (x) { gn[x.id] = x.nombre; });
    return lista(d).map(function (a, i) {
      var nom = norm(a.nombre), txt = [nom, conGrupo ? norm(gn[a.grupo]) : "", norm(a.detalle), a.tipo === "web" ? norm(host(a.url)) : "", a.diario ? "todos los dias" : ""].join(" ");
      if (!pal.every(function (p) { return txt.indexOf(p) >= 0; })) return null;
      var pts = (nom.indexOf(pal[0]) === 0 ? 4 : 0) + (nom.split(/[\s·]+/).some(function (w) { return w.indexOf(pal[0]) === 0; }) ? 2 : 0) + (nom.indexOf(pal[0]) >= 0 ? 1 : 0);
      return { a: a, p: pts, c: (est.c[a.id] || 0) + (a.visitas30 || 0) / 100, i: i };
    }).filter(Boolean).sort(function (x, y) { return (y.p - x.p) || (y.c - x.c) || (x.i - y.i); }).map(function (x) { return x.a; });
  }
  /* Resultados agrupados para la ventana: sin texto = Fijados + Todos los días; con texto = por grupo, en el orden de la búsqueda */
  function agrupar(d, q, est) {
    var gn = {}; ((d && d.grupos) || []).forEach(function (x) { gn[x.id] = x.nombre; });
    if (!String(q || "").trim()) {
      var m = armar(d, est), vis = {}, out = [];
      if (m.fijados.length) { out.push({ nombre: "Fijados", items: m.fijados }); m.fijados.forEach(function (a) { vis[a.id] = 1; }); }
      var di = m.diario.filter(function (a) { return !vis[a.id]; });
      if (di.length) out.push({ nombre: "Todos los días", items: di });
      return out;
    }
    var r = buscar(d, q, est), orden = [], por = {};
    r.forEach(function (a) { var k = a.grupo || "otros"; if (!por[k]) { por[k] = []; orden.push(k); } por[k].push(a); });
    return orden.map(function (k) { return { nombre: gn[k] || "Otros", items: por[k] }; });
  }

  var LIB = { iniciales: iniciales, rutaWindows: rutaWindows, icono: icono, host: host, norm: norm, fecha: fecha, franja: franja, saludo: saludo,
    jornada: jornada, estadoLeer: estadoLeer, estadoLimpiar: estadoLimpiar, estadoGuardar: estadoGuardar, sumar: sumar, armar: armar,
    buscar: buscar, agrupar: agrupar, esWeb: esWeb, attrsLink: attrsLink, LS: LS };
  if (typeof module !== "undefined" && module.exports) { module.exports = LIB; return; }
  g.ACC_LIB = LIB;
  var doc = g.document;
  if (!doc) return;

  /* ---------- interfaz ---------- */
  var DATOS = null, EST = { f: [], c: {}, h: {} }, RES = [], ACT = -1, ABRIO = null;
  var PIN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 3l6 6-3 1-4 4 1 5-2 1-4-5-5 5-1-1 5-5-5-4 1-2 5 1 4-4z" fill="currentColor"/></svg>';
  function $(id) { return doc.getElementById(id); }
  function el(tag, attrs, hijos) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null) n.setAttribute(k, attrs[k]); });
    (hijos || []).forEach(function (h) { if (h != null) n.appendChild(typeof h === "string" ? doc.createTextNode(h) : h); });
    return n;
  }
  function ordenando() { return !!(g.ACC_ORDENAR && g.ACC_ORDENAR.activo && g.ACC_ORDENAR.activo()); }
  function ahora() { return g.ACCESOS_DEMO_HORA ? new Date(g.ACCESOS_DEMO_HORA) : new Date(); }
  function anunciar(t) { var a = $("acc-anuncio"); if (a) { a.textContent = ""; setTimeout(function () { a.textContent = t; }, 30); } }
  function guardar() { EST = estadoLimpiar(EST, lista(DATOS).map(function (a) { return a.id; })); estadoGuardar(EST); }
  function contar(a) { sumar(EST, a.id, franja(ahora().getHours())); guardar(); }
  function copiar(t, b) {
    var ok = function () { if (b) { b.textContent = "Ruta copiada"; setTimeout(function () { b.textContent = "Copiar ruta"; }, 2500); } anunciar("Ruta copiada"); };
    var manual = function () { g.prompt("Copiá la ruta y pegala en el Explorador de archivos:", t); };
    if (g.navigator.clipboard && g.navigator.clipboard.writeText) g.navigator.clipboard.writeText(t).then(ok, manual); else manual();
  }
  function abrir(a, boton) {
    if (!a) return;
    if (a.tipo === "ruta") { contar(a); copiar(rutaWindows(a.url), boton); return; }
    if (!a.url || a.tipo === "recordatorio") { anunciar(a.nombre + ": abrilo desde el menú Inicio"); return; }
    contar(a);
    if (esWeb(a.url)) g.open(a.url, "_blank", "noopener");
    else g.location.href = a.url;
  }
  function ic(a, clase) {
    var s = el("span", { "class": "acc-ic" + (clase ? " " + clase : ""), "aria-hidden": "true" }, [iniciales(a.nombre)]);
    var src = a.tipo === "web" ? icono(a.url) : null;
    if (src) {
      var img = el("img", { src: src, alt: "", loading: "lazy", referrerpolicy: "no-referrer" });
      img.addEventListener("error", function () { if (img.parentNode) img.parentNode.removeChild(img); });
      s.appendChild(img);
    }
    return s;
  }
  function pin(a) {
    var f = EST.f.indexOf(a.id) >= 0;
    var b = el("button", { type: "button", "class": "acc-pin", "aria-pressed": f ? "true" : "false", "aria-label": (f ? "Desfijar " : "Fijar ") + a.nombre, title: f ? "Desfijar" : "Fijar en «A mano»" });
    b.innerHTML = PIN;
    b.addEventListener("click", function (ev) {
      ev.preventDefault();
      var k = EST.f.indexOf(a.id);
      if (k >= 0) EST.f.splice(k, 1); else EST.f.push(a.id);
      guardar(); pintar();
      anunciar(k >= 0 ? a.nombre + " desfijado" : a.nombre + " fijado en «A mano»");
    });
    return b;
  }
  /* Un acceso con su forma: tile (Todos los días), fila (grupos), puerta (sistemas), mini (A mano) */
  function item(a, forma, extra) {
    var nombre = el("span", { "class": "acc-nom" }, [a.nombre]);
    var sub = a.detalle || (a.tipo === "web" ? host(a.url) : "");
    var partes = forma === "tile" ? [ic(a, "acc-ic-g"), nombre]
      : forma === "fila" ? [el("span", { "class": "acc-punto", "aria-hidden": "true" }), ic(a, "acc-ic-s"), nombre]
      : forma === "puerta" ? [ic(a), el("span", { "class": "acc-txt" }, [nombre, sub ? el("small", null, [sub]) : null]), el("span", { "class": "acc-flecha", "aria-hidden": "true" }, ["→"])]
      : [ic(a, "acc-ic-s"), nombre, extra != null ? el("span", { "class": "acc-meta" }, [String(extra)]) : null];
    var cls = "acc-" + forma, n;
    if (a.tipo === "ruta") {
      n = el("button", { type: "button", "class": cls + " acc-es-ruta", title: rutaWindows(a.url), "aria-label": "Copiar la ruta de " + a.nombre }, partes);
      if (forma !== "tile") n.appendChild(el("span", { "class": "acc-copiar" }, ["Copiar ruta"]));
      n.addEventListener("click", function () { abrir(a, n.querySelector ? n.querySelector(".acc-copiar") : null); });
    } else if (a.tipo === "recordatorio" || !a.url) {
      n = el("div", { "class": cls + " acc-rec", title: "Abrir desde el menú Inicio" }, partes);
      if (forma !== "tile") n.appendChild(el("span", { "class": "acc-meta" }, ["desde Inicio"]));
    } else {
      n = el("a", attrsLink(a.url, { "class": cls }), partes);
      n.addEventListener("click", function () { contar(a); });
      n.addEventListener("auxclick", function (ev) { if (ev.button === 1) contar(a); });
    }
    return n;
  }
  function li(a, forma, num, extra) {
    var f = EST.f.indexOf(a.id) >= 0;
    var c = el("div", { "class": "acc-card" + (f ? " acc-fijado" : "") }, [item(a, forma, extra)]);
    if (num) c.appendChild(el("kbd", { "class": "acc-num", title: "Atajo: tecla " + num }, [String(num)]));
    if (a.tipo !== "recordatorio" || forma === "mini") c.appendChild(pin(a));
    return el("li", { "data-id": a.id }, [c]);
  }
  /* listaId (T-043): nombre de la lista para el modo ordenar («diario», «fijados» o el id del grupo); sin él la lista no se ordena */
  function ul(items, forma, clase, numerar, extra, listaId) {
    return el("ul", { "class": "acc-lista " + clase, "data-lista": listaId || null }, items.map(function (a, i) { return li(a, forma, numerar && i < 8 ? i + 1 : 0, extra ? extra(a) : null); }));
  }
  function panel(id, num, ceja, titulo, n, desc, hijos) {
    var cab = el("div", { "class": "acc-pcab" }, [
      el("p", { "class": "acc-ceja" }, [num + " · " + ceja]),
      el("h2", { id: "acc-h-" + id }, [titulo]),
      el("span", { "class": "acc-cont", "aria-hidden": "true" }, [String(n)]),
      el("span", { "class": "sr" }, [n + (n === 1 ? " acceso" : " accesos")]),
      desc ? el("p", { "class": "acc-desc" }, [desc]) : null
    ]);
    return el("section", { "class": "acc-panel acc-p-" + id, id: "acc-p-" + id, "aria-labelledby": "acc-h-" + id }, [cab].concat(hijos));
  }
  function sub(t) { return el("h3", { "class": "acc-sub" }, [t]); }
  function pintar() {
    if (!DATOS) return;
    var hora = ahora(), fr = franja(hora.getHours()), m = armar(DATOS, EST, fr), cuerpo = $("acc-cuerpo");
    cuerpo.textContent = "";
    /* 01 · Todos los días */
    var siempre;
    if (m.siempre.length) {
      siempre = el("div", { "class": "acc-siempre" }, [el("span", { "class": "acc-siempre-t" }, ["Lo de siempre " + FRANJAS[fr]])].concat(m.siempre.map(function (a) {
        var c = el("a", attrsLink(a.url, { "class": "acc-chip" }), [a.nombre]);
        c.addEventListener("click", function () { contar(a); });
        return c;
      })));
    } else siempre = el("p", { "class": "acc-siempre acc-siempre-vacio" }, ["«Lo de siempre " + FRANJAS[fr] + "» se arma solo con lo que abrís a cada hora."]);
    var p1 = panel("diario", "01", "Todos los días", "A un clic", m.diario.length, "Teclas 1 a " + Math.min(8, m.diario.length) + " · los que abrís siempre",
      [siempre, ul(m.diario, "tile", "acc-tiles", true, null, "diario")]);
    /* 02 · Grupos */
    var nG = m.grupos.reduce(function (s, x) { return s + x.items.length; }, 0);
    var p2 = panel("grupos", "02", "Por tema", "Grupos", m.grupos.length, nG + " accesos ordenados por uso",
      [el("div", { "class": "acc-gtarjetas" }, m.grupos.map(function (x) {
        return el("section", { "class": "acc-gtar", "aria-labelledby": "acc-g-" + x.id }, [
          el("h3", { id: "acc-g-" + x.id }, [x.nombre, el("span", { "class": "acc-gn" }, [String(x.items.length)])]),
          ul(x.items, "fila", "acc-filas", false, null, x.id)]);
      }))]);
    /* 03 · Sistemas */
    var p3 = panel("sistemas", "03", "Sistemas", "Sistemas", m.nSistemas, "DMS, Andreani, CRM y Power Platform",
      m.sistemas.reduce(function (r, x) { return r.concat([sub(x.nombre), ul(x.items, "puerta", "acc-puertas", false, null, x.id)]); }, []));
    /* 04 · A mano */
    var h4 = [];
    h4.push(sub("Fijados"));
    h4.push(m.fijados.length ? ul(m.fijados, "mini", "acc-minis acc-fijados", false, null, "fijados") : el("p", { "class": "acc-vacio" }, ["Tocá el pin de cualquier acceso para tenerlo acá."]));
    if (m.usados.length) { h4.push(sub("Más usados en este navegador")); h4.push(ul(m.usados, "mini", "acc-minis", false, function (a) { return EST.c[a.id] || 0; })); }
    if (m.escritorio.length) { h4.push(sub("Escritorio")); h4.push(ul(m.escritorio, "mini", "acc-minis acc-escr", false, null, "escritorio")); }
    var p4 = panel("amano", "04", "A mano", "A mano", m.nAmano, "Lo que fijaste, lo que más abrís y las apps de escritorio", h4);
    cuerpo.appendChild(el("div", { "class": "acc-col acc-col-amano" }, [p4]));
    cuerpo.appendChild(el("div", { "class": "acc-col acc-col-centro" }, [p1, p2]));
    cuerpo.appendChild(el("div", { "class": "acc-col acc-col-sist" }, [p3]));
    if (g.ACC_ORDENAR && g.ACC_ORDENAR.decorar) g.ACC_ORDENAR.decorar(cuerpo);
  }
  /* Cabecera: saludo, fecha y barra de la jornada; fondo al bajar */
  function reloj() {
    var d = ahora(), nom = DATOS && DATOS.nombre ? ", " + DATOS.nombre : "";
    var h = $("acc-hola"); if (h) h.textContent = saludo(d.getHours()) + nom;
    var dias = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
    var p2 = function (n) { return (n < 10 ? "0" : "") + n; };
    var f = $("acc-fecha"); if (f) f.textContent = dias[d.getDay()] + " " + p2(d.getDate()) + "/" + p2(d.getMonth() + 1) + " · " + p2(d.getHours()) + ":" + p2(d.getMinutes());
    var j = (DATOS && DATOS.jornada) || [8, 18], pc = jornada(d, j);
    var bi = $("acc-jor-i"); if (bi) bi.style.width = pc + "%";
    var jt = $("acc-jor-t"); if (jt) jt.textContent = "jornada " + j[0] + "–" + j[1];
    var jb = $("acc-jor"); if (jb) { jb.hidden = false; jb.setAttribute("title", "Pasó el " + pc + " % de la jornada (" + j[0] + " a " + j[1] + " h)"); }
  }
  function fondo() { var c = $("acc-cab"); if (c) c.classList[(g.scrollY || 0) > 8 ? "add" : "remove"]("con-fondo"); }

  /* ---------- ventana de búsqueda ---------- */
  function dlgAbierto() { var d = $("acc-dlg"); return d && !d.hidden; }
  function abrirDlg() {
    if (!DATOS || ordenando()) return;
    ABRIO = doc.activeElement;
    var d = $("acc-dlg"), q = $("acc-q");
    d.hidden = false; doc.body.classList.add("acc-sin-scroll");
    q.value = ""; resultados(); q.focus();
  }
  function cerrarDlg() {
    var d = $("acc-dlg"); if (!d || d.hidden) return;
    d.hidden = true; doc.body.classList.remove("acc-sin-scroll");
    if (ABRIO && ABRIO.focus) ABRIO.focus();
  }
  function activo(i) {
    var q = $("acc-q");
    RES.forEach(function (r, k) { r.n.setAttribute("aria-selected", k === i ? "true" : "false"); if (k === i) r.n.classList.add("on"); else r.n.classList.remove("on"); });
    ACT = i;
    if (i >= 0 && RES[i]) { q.setAttribute("aria-activedescendant", RES[i].n.id); if (RES[i].n.scrollIntoView) RES[i].n.scrollIntoView({ block: "nearest" }); }
    else q.removeAttribute("aria-activedescendant");
  }
  function resultados() {
    var q = $("acc-q").value, box = $("acc-res"), gr = agrupar(DATOS, q, EST), k = 0;
    box.textContent = ""; RES = [];
    if (!gr.length) {
      box.appendChild(el("p", { "class": "acc-dlg-nada" }, [q.trim() ? "No hay accesos que coincidan con «" + q.trim() + "»." : "Escribí para buscar."]));
      activo(-1); anunciar(q.trim() ? "Sin resultados" : ""); return;
    }
    gr.forEach(function (x, gi) {
      var hid = "acc-rg-" + gi;
      var grupo = el("div", { role: "group", "aria-labelledby": hid, "class": "acc-dlg-g" }, [el("p", { id: hid, "class": "acc-dlg-gt" }, [x.nombre])]);
      x.items.forEach(function (a) {
        var idx = k++;
        var sub = a.tipo === "ruta" ? "Copia la ruta" : (a.tipo === "recordatorio" || !a.url) ? "Abrir desde Inicio" : (a.detalle || host(a.url));
        var o = el("div", { role: "option", id: "acc-op-" + idx, "class": "acc-dlg-op", "aria-selected": "false" }, [ic(a, "acc-ic-s"), el("span", { "class": "acc-txt" }, [el("span", { "class": "acc-nom" }, [a.nombre]), sub ? el("small", null, [sub]) : null])]);
        o.addEventListener("click", function () { elegir(idx); });
        o.addEventListener("mousemove", function () { if (ACT !== idx) activo(idx); });
        RES.push({ a: a, n: o });
        grupo.appendChild(o);
      });
      box.appendChild(grupo);
    });
    activo(0);
    if (q.trim()) anunciar(RES.length + (RES.length === 1 ? " acceso encontrado" : " accesos encontrados"));
  }
  function elegir(i) {
    var r = RES[i]; if (!r) return;
    var a = r.a;
    if (a.tipo === "ruta") { abrir(a); cerrarDlg(); return; }
    if (a.tipo === "recordatorio" || !a.url) { anunciar(a.nombre + ": abrilo desde el menú Inicio"); return; }
    abrir(a); if (esWeb(a.url)) cerrarDlg();
  }

  /* ---------- carga ---------- */
  function mostrar(d) {
    DATOS = d;
    EST = estadoLimpiar(estadoLeer(), lista(d).map(function (a) { return a.id; }));
    /* T-043: si está ordenar.js, aplica el orden guardado (copia del navegador ya, la del repo cuando llegue) */
    if (g.ACC_ORDENAR && g.ACC_ORDENAR.preparar) {
      try {
        DATOS = g.ACC_ORDENAR.preparar(d, {
          est: function () { return EST; },
          fijar: function (f) { EST.f = f; guardar(); },
          poner: function (nd) { DATOS = nd; pintar(); },
          anunciar: anunciar,
          aviso: function (t, err) { estado(t, err); }
        }) || d;
      } catch (e) { DATOS = d; }
    }
    estado("");
    $("acc-clave").hidden = true;
    $("acc-cuerpo").hidden = false;
    $("acc-abrir").disabled = false;
    var m = armar(DATOS, EST);
    var pie = $("acc-meta"); if (pie) pie.textContent = m.total + " accesos" + (d.actualizado ? " · actualizado el " + fecha(d.actualizado) : "");
    reloj(); pintar();
  }
  function estado(t, error) {
    var e = $("acc-estado");
    e.textContent = error ? "Error: " + t : t;
    e.className = "acc-aviso" + (error ? " acc-error" : "");
    e.hidden = !t;
  }
  function pedirClave(msg) {
    estado("");
    $("acc-cuerpo").hidden = true;
    $("acc-clave").hidden = false;
    var er = $("acc-clave-error");
    er.textContent = msg ? "Error: " + msg : "";
    er.hidden = !msg;
  }
  function cargar(token, guardarClave) {
    estado("Leyendo tus accesos…");
    return new g.SEG_GH.Cliente(token).get(RUTA, true).then(function (txt) {
      var d;
      try { d = JSON.parse(txt); } catch (x) { var e = new Error("El archivo de accesos tiene un error de formato."); e.status = -1; throw e; }
      if (guardarClave) g.SEG_GH.guardarClave(token);
      mostrar(d);
    }).catch(function (e) {
      if (e && (e.sinClave || e.status === 401 || e.status === 403 || e.status === 404)) { pedirClave(e.message); return; }
      estado((e && e.message) || "No se pudieron leer los accesos.", true);
    });
  }
  function enCampo(t) { return t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable); }
  function iniciar() {
    $("acc-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var inp = $("acc-token"), t = inp.value.trim();
      if (!t) { pedirClave("Pegá la clave para seguir."); return; }
      inp.value = ""; cargar(t, true);
    });
    $("acc-abrir").addEventListener("click", abrirDlg);
    $("acc-dlg-fondo").addEventListener("click", cerrarDlg);
    var q = $("acc-q");
    q.addEventListener("input", resultados);
    q.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown") { ev.preventDefault(); if (RES.length) activo((ACT + 1) % RES.length); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); if (RES.length) activo((ACT - 1 + RES.length) % RES.length); }
      else if (ev.key === "Enter") { ev.preventDefault(); elegir(ACT); }
      else if (ev.key === "Escape") { ev.preventDefault(); cerrarDlg(); }
      else if (ev.key === "Tab") { ev.preventDefault(); }
    });
    doc.addEventListener("keydown", function (ev) {
      if (!DATOS) return;
      if (ordenando()) return; /* T-043: en modo ordenar las teclas las maneja ordenar.js */
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && (ev.key === "k" || ev.key === "K")) { ev.preventDefault(); if (dlgAbierto()) cerrarDlg(); else abrirDlg(); return; }
      if (dlgAbierto()) { if (ev.key === "Escape") cerrarDlg(); return; }
      if (ev.ctrlKey || ev.metaKey || ev.altKey || enCampo(ev.target)) return;
      if (ev.key === "/") { ev.preventDefault(); abrirDlg(); return; }
      if (/^[1-8]$/.test(ev.key)) { var a = armar(DATOS, EST).diario[+ev.key - 1]; if (a) { ev.preventDefault(); abrir(a); } }
    });
    g.addEventListener("scroll", fondo, { passive: true });
    fondo();
    setInterval(function () { if (DATOS) reloj(); }, 30000);
    if (g.ACCESOS_DATOS) { mostrar(g.ACCESOS_DATOS); return; }
    var t = g.SEG_GH.leerClave();
    if (!t) { pedirClave(""); return; }
    cargar(t, false);
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})(typeof window !== "undefined" ? window : this);
