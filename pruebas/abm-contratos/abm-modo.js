/* ABM Contratos DMS · modo «Propuesta» / «Producción» (T-007 v0.11, 03/12). En Propuesta marca con borde punteado los textos que solo
   explican la propuesta (grupo A del anexo E7); en Producción los oculta y deja el ABM como quedaría. No toca abm.js: marca el DOM después de cada render. */
(function (g) {
  "use strict";
  if (typeof document === "undefined") return;
  var app = document.getElementById("app"), header = document.querySelector(".header");
  var prod = /[?&]modo=produccion\b/.test(location.search);

  /* Bloques que solo explican la propuesta: selector + texto con el que empiezan */
  var BLOQUES = [
    [".alert-info", /^Prototipo de propuesta/],
    [".alert-info", /^Clases y obligatorias/],
    ["p.caption", /^Nombre comercial con el valor real de DMS/],
    ["p.caption", /^La lista sale del maestro de ciclos/],
    ["p.small", /^Las condiciones de hoy, agrupadas/]
  ];
  /* Partes de un texto que solo explican la propuesta: contenedor + expresión */
  var PARTES = [
    ["#ay-remito", /\s*Hoy DMS solo permite sí \/ no\./],
    [".chip", / B2B · hoy en DMS/],
    [".res-fila .v, .res-fila .antes", / \(DMS [^)]*\)/],
    [".header .ruta strong", / \(propuesta\)/],
    [".header .usuario", / \(ejemplo\)/]
  ];
  function txt(el) { return (el.textContent || "").trim(); }
  function marcar(el) { el.classList.add("nota-prop"); if (el.tagName === "SPAN") el.classList.add("nota-prop-in"); }
  function envolver(raiz, re) {
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, null), ns = [], n;
    while ((n = w.nextNode())) if (!(n.parentNode.classList && n.parentNode.classList.contains("nota-prop")) && re.test(n.nodeValue)) ns.push(n);
    ns.forEach(function (t) {
      var m = re.exec(t.nodeValue); if (!m) return;
      var resto = t.splitText(m.index); resto.splitText(m[0].length);
      var s = document.createElement("span"); s.className = "nota-prop nota-prop-in"; s.textContent = resto.nodeValue;
      resto.parentNode.replaceChild(s, resto);
    });
  }
  function leyenda() {
    if (!app || app.firstElementChild && app.firstElementChild.classList.contains("modo-leyenda")) return;
    var d = document.createElement("p"); d.className = "modo-leyenda";
    d.innerHTML = prod
      ? "<strong>Vista Producción:</strong> el ABM como quedaría, sin las notas que explican la propuesta. Datos ficticios."
      : '<span class="muestra" aria-hidden="true"></span><span><strong>Vista Propuesta:</strong> lo marcado con borde punteado gris explica la propuesta y no estaría en el ABM real. Pasá a «Producción» para verlo como quedaría.</span>';
    app.insertBefore(d, app.firstChild);
  }
  function aplicar(raiz) {
    BLOQUES.forEach(function (b) { Array.prototype.forEach.call(raiz.querySelectorAll(b[0]), function (el) { if (b[1].test(txt(el))) marcar(el); }); });
    Array.prototype.forEach.call(raiz.querySelectorAll('label[for^="niv-"] .caption'), marcar);
    Array.prototype.forEach.call(raiz.querySelectorAll(".cond .caption"), function (el) {
      if (!/^En DMS hoy/.test(txt(el))) return;
      marcar(el); var br = el.previousElementSibling; if (br && br.tagName === "BR") br.classList.add("nota-prop");
    });
    PARTES.forEach(function (p) { Array.prototype.forEach.call(document.querySelectorAll(p[0]), function (el) { if (raiz === document || raiz.contains(el)) envolver(el, p[1]); }); });
    if (prod) {
      Array.prototype.forEach.call(raiz.querySelectorAll('select[id^="niv-"] option'), function (o) { var i = o.textContent.indexOf(" — DMS "); if (i > 0) o.textContent = o.textContent.slice(0, i); });
      Array.prototype.forEach.call(raiz.querySelectorAll('[title*=" · DMS "]'), function (el) { el.title = el.title.split(" · DMS ")[0]; });
    }
  }

  var obs = new MutationObserver(function () { correr(); });
  function correr() {
    obs.disconnect();
    try { aplicar(document); leyenda(); } finally { if (app) obs.observe(app, { childList: true, subtree: true }); }
  }

  /* Selector Propuesta / Producción en el encabezado */
  var sw = document.createElement("div"); sw.className = "modo-sw"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Cómo ver la demo");
  sw.innerHTML = '<button type="button" data-modo="prop">Propuesta</button><button type="button" data-modo="prod">Producción</button>';
  function pintar() {
    document.body.classList.toggle("modo-prod", prod);
    Array.prototype.forEach.call(sw.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", String((b.getAttribute("data-modo") === "prod") === prod)); });
  }
  sw.addEventListener("click", function (e) {
    var b = e.target.closest("[data-modo]"); if (!b) return;
    var nuevo = b.getAttribute("data-modo") === "prod"; if (nuevo === prod) return;
    prod = nuevo; pintar();
    var q = location.search.replace(/[?&]modo=produccion\b/, "").replace(/^&/, "?");
    if (prod) q = (q && q !== "?" ? q + "&" : "?") + "modo=produccion";
    history.replaceState(null, "", location.pathname + (q === "?" ? "" : q) + location.hash);
    var l = app && app.querySelector(".modo-leyenda"); if (l) l.parentNode.removeChild(l);
    if (g.ABM_UI) g.ABM_UI.render(); else correr();
    b.focus();
  });
  if (header) header.appendChild(sw);
  pintar(); correr();
  g.ABM_MODO = { aplicar: aplicar, get produccion() { return prod; } };
})(typeof window !== "undefined" ? window : globalThis);
