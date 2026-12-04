/* ==ACCESOS== Centro de accesos (T-032, D-181, D-182) · v0.2 (E2): fila «Todos los días» y grupos.
   Lee accesos/accesos.json de la memoria privada con la clave del Seguimiento (SEG_GH). Sin dependencias ni CDN. */
(function (g) {
  "use strict";
  var RUTA = "/contents/accesos/accesos.json?ref=main";
  var PROPIO = "pblsanchez.github.io";
  var ICONO_PROPIO = "https://pblsanchez.github.io/andreani-migracion-tools/favicon.svg";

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
  /* Fila diaria en el orden del archivo; grupos sin los diarios, ordenados por visitas (desempate: orden del archivo) */
  function armar(d) {
    var acc = d && Array.isArray(d.accesos) ? d.accesos : [];
    var diario = acc.filter(function (a) { return a.diario; });
    var grupos = ((d && d.grupos) || []).filter(function (x) { return x.id !== "diario"; }).map(function (x) {
      var items = acc.map(function (a, i) { return [a, i]; }).filter(function (p) { return p[0].grupo === x.id && !p[0].diario; })
        .sort(function (p, q) { return ((q[0].visitas30 || 0) - (p[0].visitas30 || 0)) || (p[1] - q[1]); })
        .map(function (p) { return p[0]; });
      return { id: x.id, nombre: x.nombre, items: items };
    }).filter(function (x) { return x.items.length; });
    return { diario: diario, grupos: grupos, total: acc.length };
  }
  function fecha(s) { var p = String(s || "").split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : String(s || ""); }

  var LIB = { iniciales: iniciales, rutaWindows: rutaWindows, icono: icono, host: host, armar: armar, fecha: fecha };
  if (typeof module !== "undefined" && module.exports) { module.exports = LIB; return; }
  g.ACC_LIB = LIB;
  var doc = g.document;
  if (!doc) return;

  function $(id) { return doc.getElementById(id); }
  function el(tag, attrs, hijos) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    (hijos || []).forEach(function (h) { if (h != null) n.appendChild(typeof h === "string" ? doc.createTextNode(h) : h); });
    return n;
  }
  function copiar(t, b) {
    var ok = function () { b.textContent = "Ruta copiada"; setTimeout(function () { b.textContent = "Copiar ruta"; }, 2500); };
    var manual = function () { g.prompt("Copiá la ruta y pegala en el Explorador de archivos:", t); };
    if (g.navigator.clipboard && g.navigator.clipboard.writeText) g.navigator.clipboard.writeText(t).then(ok, manual); else manual();
  }
  function tarjeta(a) {
    var ic = el("span", { "class": "acc-ic", "aria-hidden": "true" }, [iniciales(a.nombre)]);
    var src = a.tipo === "web" ? icono(a.url) : null;
    if (src) {
      var img = el("img", { src: src, alt: "", loading: "lazy", referrerpolicy: "no-referrer" });
      img.addEventListener("error", function () { if (img.parentNode) img.parentNode.removeChild(img); });
      ic.appendChild(img);
    }
    var sub = a.detalle || (a.tipo === "web" ? host(a.url) : "");
    var txt = el("span", { "class": "acc-txt" }, [el("b", null, [a.nombre]), sub ? el("small", null, [sub]) : null]);
    if (a.tipo === "recordatorio" || !a.url) return el("div", { "class": "acc-item acc-rec" }, [ic, txt]);
    if (a.tipo === "ruta") {
      var ruta = rutaWindows(a.url);
      var b = el("button", { type: "button", "class": "btn btn-secondary acc-copiar", "aria-label": "Copiar la ruta de " + a.nombre }, ["Copiar ruta"]);
      b.addEventListener("click", function () { copiar(ruta, b); });
      return el("div", { "class": "acc-item acc-ruta", title: ruta }, [ic, txt, b]);
    }
    return el("a", { "class": "acc-item", href: a.url }, [ic, txt]);
  }
  function seccion(id, titulo, items, clase) {
    var h = el("h2", { id: "acc-h-" + id }, [titulo, el("span", { "class": "acc-n" }, [String(items.length)])]);
    var ul = el("ul", { "class": "acc-grilla" }, items.map(function (a) { return el("li", null, [tarjeta(a)]); }));
    return el("section", { "class": "acc-sec" + (clase ? " " + clase : ""), "aria-labelledby": "acc-h-" + id }, [h, ul]);
  }
  function estado(t, error) {
    var e = $("acc-estado");
    e.textContent = error ? "Error: " + t : t;
    e.className = "acc-aviso" + (error ? " acc-error" : "");
    e.hidden = !t;
  }
  function mostrar(d) {
    var m = armar(d), cuerpo = $("acc-cuerpo");
    cuerpo.textContent = "";
    if (m.diario.length) cuerpo.appendChild(seccion("diario", "Todos los días", m.diario, "acc-diario"));
    m.grupos.forEach(function (x) { cuerpo.appendChild(seccion(x.id, x.nombre, x.items)); });
    $("acc-meta").textContent = m.total + " accesos · " + m.grupos.length + " grupos" + (d.actualizado ? " · actualizado el " + fecha(d.actualizado) : "");
    estado("");
    $("acc-clave").hidden = true;
    cuerpo.hidden = false;
  }
  function pedirClave(msg) {
    estado("");
    $("acc-cuerpo").hidden = true;
    $("acc-clave").hidden = false;
    var er = $("acc-clave-error");
    er.textContent = msg ? "Error: " + msg : "";
    er.hidden = !msg;
  }
  function cargar(token, guardar) {
    estado("Leyendo tus accesos…");
    return new g.SEG_GH.Cliente(token).get(RUTA, true).then(function (txt) {
      var d;
      try { d = JSON.parse(txt); } catch (x) { var e = new Error("El archivo de accesos tiene un error de formato."); e.status = -1; throw e; }
      if (guardar) g.SEG_GH.guardarClave(token);
      mostrar(d);
    }).catch(function (e) {
      if (e && (e.sinClave || e.status === 401 || e.status === 403 || e.status === 404)) { pedirClave(e.message); return; }
      estado((e && e.message) || "No se pudieron leer los accesos.", true);
    });
  }
  function iniciar() {
    $("acc-form").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var inp = $("acc-token"), t = inp.value.trim();
      if (!t) { pedirClave("Pegá la clave para seguir."); return; }
      inp.value = "";
      cargar(t, true);
    });
    if (g.ACCESOS_DATOS) { mostrar(g.ACCESOS_DATOS); return; }
    var t = g.SEG_GH.leerClave();
    if (!t) { pedirClave(""); return; }
    cargar(t, false);
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})(typeof window !== "undefined" ? window : this);
