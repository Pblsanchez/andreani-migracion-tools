/* ==ACCESOS== Centro de accesos (T-032, D-181, D-182) · v0.3
   E2: fila «Todos los días» y grupos. E3: búsqueda (Ctrl K), fijados, «Más usados» y atajos 1 a 8.
   Lee accesos/accesos.json de la memoria privada con la clave del Seguimiento (SEG_GH). Sin dependencias ni CDN.
   Estado local en UNA sola clave chica: andreani.accesos.v1 = {"f":[ids fijados],"c":{id:clics}} (D-182). */
(function (g) {
  "use strict";
  var RUTA = "/contents/accesos/accesos.json?ref=main";
  var PROPIO = "pblsanchez.github.io";
  var ICONO_PROPIO = "https://pblsanchez.github.io/andreani-migracion-tools/favicon.svg";
  var LS = "andreani.accesos.v1";
  var MAS_USADOS = 4, MIN_CLICS = 3;
  /* En la página de prueba (datos sintéticos) el estado vive en memoria: no toca el localStorage real */
  var MEM = null;
  function almacen() {
    if (g.ACCESOS_DEMO_ESTADO && !MEM) { var v = JSON.stringify(g.ACCESOS_DEMO_ESTADO); MEM = { getItem: function () { return v; }, setItem: function (k, x) { v = x; } }; }
    return MEM || g.localStorage;
  }

  function iniciales(n) {
    var p = String(n || "").replace(/[·()\-]/g, " ").split(/\s+/).filter(function (x) { return /^[0-9A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(x); });
    if (!p.length) return "?";
    if (p.length === 1) return p[0].slice(0, 2).toUpperCase();
    return (p[0].charAt(0) + p[1].charAt(0)).toUpperCase();
  }
  /* file://servidor/carpeta%20x -> \\servidor\carpeta x (lo que se pega en el Explorador) */
  function rutaWindows(u) {
    var s = String(u || "").replace(/^file:\/*/i, "");
    try { s = decodeURIComponent(s); } catch (e) { /* queda como está */ }
    return "\\\\" + s.replace(/\//g, "\\");
  }
  function icono(url) {
    var u; try { u = new URL(url); } catch (e) { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    if (u.host === PROPIO) return ICONO_PROPIO;
    return u.origin + "/favicon.ico";
  }
  function host(url) { try { return new URL(url).host.replace(/^www\./, ""); } catch (e) { return ""; } }
  function norm(s) { return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(); }
  function fecha(s) { var p = String(s || "").split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : String(s || ""); }

  /* Estado local: se limpia contra los ids vigentes para que la clave no crezca */
  function estadoLeer(ls) {
    var e = { f: [], c: {} };
    try { var x = JSON.parse((ls || almacen()).getItem(LS) || "{}"); if (Array.isArray(x.f)) e.f = x.f; if (x.c && typeof x.c === "object") e.c = x.c; } catch (err) { /* vacío */ }
    return e;
  }
  function estadoLimpiar(e, ids) {
    var ok = {}; ids.forEach(function (i) { ok[i] = 1; });
    var c = {}; Object.keys(e.c).forEach(function (k) { var n = +e.c[k]; if (ok[k] && n > 0) c[k] = Math.min(n, 9999); });
    return { f: e.f.filter(function (i, k, l) { return ok[i] && l.indexOf(i) === k; }), c: c };
  }
  function estadoGuardar(e, ls) { try { (ls || almacen()).setItem(LS, JSON.stringify(e)); return true; } catch (err) { return false; } }

  /* Fila diaria en el orden del archivo; grupos sin los diarios, ordenados por visitas (desempate: orden del archivo) */
  function armar(d, est) {
    est = est || { f: [], c: {} };
    var acc = d && Array.isArray(d.accesos) ? d.accesos : [];
    var porId = {}; acc.forEach(function (a) { porId[a.id] = a; });
    var diario = acc.filter(function (a) { return a.diario; });
    var fijados = est.f.map(function (i) { return porId[i]; }).filter(Boolean);
    var fij = {}; est.f.forEach(function (i) { fij[i] = 1; });
    var usados = acc.filter(function (a) { return !a.diario && !fij[a.id] && (est.c[a.id] || 0) >= MIN_CLICS; })
      .sort(function (a, b) { return (est.c[b.id] || 0) - (est.c[a.id] || 0); }).slice(0, MAS_USADOS);
    var grupos = ((d && d.grupos) || []).filter(function (x) { return x.id !== "diario"; }).map(function (x) {
      var items = acc.map(function (a, i) { return [a, i]; }).filter(function (p) { return p[0].grupo === x.id && !p[0].diario; })
        .sort(function (p, q) { return ((q[0].visitas30 || 0) - (p[0].visitas30 || 0)) || (p[1] - q[1]); })
        .map(function (p) { return p[0]; });
      return { id: x.id, nombre: x.nombre, items: items };
    }).filter(function (x) { return x.items.length; });
    return { diario: diario, fijados: fijados, usados: usados, grupos: grupos, total: acc.length };
  }
  /* Búsqueda: todas las palabras tienen que aparecer en el nombre, el detalle o el sitio; si así no hay nada, también en el nombre del grupo.
     Primero los que empiezan con lo buscado, después los más usados */
  function buscar(d, q, est) {
    var r = buscar1(d, q, est, false);
    return r.length ? r : buscar1(d, q, est, true);
  }
  function buscar1(d, q, est, conGrupo) {
    est = est || { f: [], c: {} };
    var pal = norm(q).split(/\s+/).filter(Boolean);
    if (!pal.length) return [];
    var gn = {}; ((d && d.grupos) || []).forEach(function (x) { gn[x.id] = x.nombre; });
    var acc = d && Array.isArray(d.accesos) ? d.accesos : [];
    return acc.map(function (a, i) {
      var nom = norm(a.nombre), txt = [nom, conGrupo ? norm(gn[a.grupo]) : "", norm(a.detalle), a.tipo === "web" ? norm(host(a.url)) : "", a.diario ? "todos los dias" : ""].join(" ");
      if (!pal.every(function (p) { return txt.indexOf(p) >= 0; })) return null;
      var pts = (nom.indexOf(pal[0]) === 0 ? 4 : 0) + (nom.split(/[\s·]+/).some(function (w) { return w.indexOf(pal[0]) === 0; }) ? 2 : 0) + (nom.indexOf(pal[0]) >= 0 ? 1 : 0);
      return { a: a, p: pts, c: (est.c[a.id] || 0) + (a.visitas30 || 0) / 100, i: i };
    }).filter(Boolean).sort(function (x, y) { return (y.p - x.p) || (y.c - x.c) || (x.i - y.i); }).map(function (x) { return x.a; });
  }

  var LIB = { iniciales: iniciales, rutaWindows: rutaWindows, icono: icono, host: host, armar: armar, buscar: buscar, norm: norm, fecha: fecha,
    estadoLeer: estadoLeer, estadoLimpiar: estadoLimpiar, estadoGuardar: estadoGuardar, LS: LS };
  if (typeof module !== "undefined" && module.exports) { module.exports = LIB; return; }
  g.ACC_LIB = LIB;
  var doc = g.document;
  if (!doc) return;

  var DATOS = null, EST = { f: [], c: {} };
  var PIN = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M15 3l6 6-3 1-4 4 1 5-2 1-4-5-5 5-1-1 5-5-5-4 1-2 5 1 4-4z" fill="currentColor"/></svg>';

  function $(id) { return doc.getElementById(id); }
  function el(tag, attrs, hijos) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    (hijos || []).forEach(function (h) { if (h != null) n.appendChild(typeof h === "string" ? doc.createTextNode(h) : h); });
    return n;
  }
  function anunciar(t) { var a = $("acc-anuncio"); if (a) { a.textContent = ""; setTimeout(function () { a.textContent = t; }, 30); } }
  function guardar() { EST = estadoLimpiar(EST, (DATOS.accesos || []).map(function (a) { return a.id; })); estadoGuardar(EST); }
  function contar(a) { EST.c[a.id] = (EST.c[a.id] || 0) + 1; guardar(); }
  function copiar(t, b) {
    var ok = function () { b.textContent = "Ruta copiada"; anunciar("Ruta copiada"); setTimeout(function () { b.textContent = "Copiar ruta"; }, 2500); };
    var manual = function () { g.prompt("Copiá la ruta y pegala en el Explorador de archivos:", t); };
    if (g.navigator.clipboard && g.navigator.clipboard.writeText) g.navigator.clipboard.writeText(t).then(ok, manual); else manual();
  }
  /* Abrir desde el teclado (Enter en la búsqueda o atajos 1 a 8) */
  function abrir(a) {
    if (!a) return;
    if (a.tipo === "ruta") { var b = doc.querySelector('[data-id="' + a.id + '"] .acc-copiar'); contar(a); if (b) copiar(rutaWindows(a.url), b); return; }
    if (!a.url || a.tipo === "recordatorio") { anunciar(a.nombre + ": abrilo desde el menú Inicio"); return; }
    contar(a);
    g.location.href = a.url;
  }
  function tarjeta(a, num) {
    var ic = el("span", { "class": "acc-ic", "aria-hidden": "true" }, [iniciales(a.nombre)]);
    var src = a.tipo === "web" ? icono(a.url) : null;
    if (src) {
      var img = el("img", { src: src, alt: "", loading: "lazy", referrerpolicy: "no-referrer" });
      img.addEventListener("error", function () { if (img.parentNode) img.parentNode.removeChild(img); });
      ic.appendChild(img);
    }
    var sub = a.detalle || (a.tipo === "web" ? host(a.url) : "");
    var txt = el("span", { "class": "acc-txt" }, [el("b", null, [a.nombre]), sub ? el("small", null, [sub]) : null]);
    var item;
    if (a.tipo === "recordatorio" || !a.url) item = el("div", { "class": "acc-item acc-rec" }, [ic, txt]);
    else if (a.tipo === "ruta") {
      var ruta = rutaWindows(a.url);
      var b = el("button", { type: "button", "class": "btn btn-secondary acc-copiar", "aria-label": "Copiar la ruta de " + a.nombre }, ["Copiar ruta"]);
      b.addEventListener("click", function () { contar(a); copiar(ruta, b); });
      item = el("div", { "class": "acc-item acc-ruta", title: ruta }, [ic, txt, b]);
    } else {
      item = el("a", { "class": "acc-item", href: a.url }, [ic, txt]);
      item.addEventListener("click", function () { contar(a); });
      item.addEventListener("auxclick", function (ev) { if (ev.button === 1) contar(a); });
    }
    if (num) item.appendChild(el("kbd", { "class": "acc-num", title: "Atajo: tecla " + num }, [String(num)]));
    var fijado = EST.f.indexOf(a.id) >= 0;
    var pin = el("button", { type: "button", "class": "acc-pin", "aria-pressed": fijado ? "true" : "false", "aria-label": (fijado ? "Desfijar " : "Fijar ") + a.nombre, title: fijado ? "Desfijar" : "Fijar arriba" });
    pin.innerHTML = PIN;
    pin.addEventListener("click", function () {
      var k = EST.f.indexOf(a.id);
      if (k >= 0) EST.f.splice(k, 1); else EST.f.push(a.id);
      guardar(); pintar();
      anunciar(k >= 0 ? a.nombre + " desfijado" : a.nombre + " fijado arriba");
      var nb = doc.querySelector('[data-id="' + a.id + '"] .acc-pin'); if (nb) nb.focus();
    });
    return el("li", { "data-id": a.id }, [el("div", { "class": "acc-card" + (fijado ? " acc-fijado" : "") }, [item, pin])]);
  }
  function seccion(id, titulo, items, clase, nota, numerar) {
    var h = el("h2", { id: "acc-h-" + id }, [titulo, el("span", { "class": "acc-n" }, [String(items.length)]), nota ? el("small", { "class": "acc-nota" }, [nota]) : null]);
    var ul = el("ul", { "class": "acc-grilla" }, items.map(function (a, i) { return tarjeta(a, numerar && i < 8 ? i + 1 : 0); }));
    return el("section", { "class": "acc-sec" + (clase ? " " + clase : ""), "aria-labelledby": "acc-h-" + id }, [h, ul]);
  }
  function pintar() {
    if (!DATOS) return;
    var cuerpo = $("acc-cuerpo"), q = $("acc-q").value;
    cuerpo.textContent = "";
    if (q.trim()) {
      var r = buscar(DATOS, q, EST);
      if (r.length) cuerpo.appendChild(seccion("res", "Resultados", r, "acc-res", "Enter abre el primero · Esc limpia"));
      else cuerpo.appendChild(el("p", { "class": "acc-aviso" }, ["No hay accesos que coincidan con «" + q.trim() + "»."]));
      anunciar(r.length ? r.length + (r.length === 1 ? " acceso encontrado" : " accesos encontrados") : "Sin resultados");
      return;
    }
    var m = armar(DATOS, EST);
    if (m.fijados.length) cuerpo.appendChild(seccion("fijados", "Fijados", m.fijados, "acc-fij"));
    if (m.diario.length) cuerpo.appendChild(seccion("diario", "Todos los días", m.diario, "acc-diario", "Teclas 1 a " + Math.min(8, m.diario.length), true));
    if (m.usados.length) cuerpo.appendChild(seccion("usados", "Más usados", m.usados, "acc-usados", "Según tus clics en este navegador"));
    m.grupos.forEach(function (x) { cuerpo.appendChild(seccion(x.id, x.nombre, x.items)); });
  }
  function mostrar(d) {
    DATOS = d;
    EST = estadoLimpiar(estadoLeer(), (d.accesos || []).map(function (a) { return a.id; }));
    var m = armar(d, EST);
    $("acc-meta").textContent = m.total + " accesos · " + m.grupos.length + " grupos" + (d.actualizado ? " · actualizado el " + fecha(d.actualizado) : "");
    estado("");
    $("acc-clave").hidden = true;
    $("acc-barra").hidden = false;
    $("acc-cuerpo").hidden = false;
    pintar();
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
    $("acc-barra").hidden = true;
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
      inp.value = "";
      cargar(t, true);
    });
    var q = $("acc-q");
    q.addEventListener("input", pintar);
    q.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") { ev.preventDefault(); abrir(buscar(DATOS, q.value, EST)[0]); }
      else if (ev.key === "Escape") { q.value = ""; pintar(); }
    });
    doc.addEventListener("keydown", function (ev) {
      if (!DATOS) return;
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && (ev.key === "k" || ev.key === "K")) { ev.preventDefault(); q.focus(); q.select(); return; }
      if (ev.ctrlKey || ev.metaKey || ev.altKey || enCampo(ev.target)) return;
      if (/^[1-8]$/.test(ev.key) && !q.value.trim()) {
        var a = armar(DATOS, EST).diario[+ev.key - 1];
        if (a) { ev.preventDefault(); abrir(a); }
      }
    });
    if (g.ACCESOS_DATOS) { mostrar(g.ACCESOS_DATOS); return; }
    var t = g.SEG_GH.leerClave();
    if (!t) { pedirClave(""); return; }
    cargar(t, false);
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})(typeof window !== "undefined" ? window : this);
