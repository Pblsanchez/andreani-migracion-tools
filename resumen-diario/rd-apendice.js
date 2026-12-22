/* ==RD-APENDICE== Tu día · respuestas sugeridas y borradores del Apéndice (T-042, D-223, D-224) · v1.0
   La corrida de Tu día (runbook T-039 paso 2.5) agrega a los ítems de Teams «sugerencia» {modelo, texto} y a los mails
   «borrador» {modelo, texto, link}. Esta capa los muestra debajo del ítem con «Copiar», «Abrir», «La usé» y «No sirve».
   Lo que marca Pablo se guarda en resumen-diario/apendice.json del repo privado (aparte de estado.json, que es de rd.js).
   Sin datos en este archivo. Usa RD.Cliente de rd.js (cargar después). Lógica pura arriba (se prueba en node), DOM abajo. */
var RDA = (function () {
  "use strict";
  var ARCH = "resumen-diario/apendice.json";
  var MODELOS = { C2: "Revalidar o ticket CRM", C3: "Contratos de un cliente", C4: "Link al modelo", C5: "Cambio de configuración",
    C7: "Contratos en test", C9: "Formulario mobile", C10: "Rendición física", C11: "SLA por Continente" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  /* id → {clase:"sug"|"borr", modelo, texto, link} solo para Teams y mails con algo válido */
  function mapa(dia) {
    var m = {};
    ((dia && dia.items) || []).forEach(function (i) {
      if (!i || !i.id) return;
      if (i.tipo === "teams" && i.sugerencia && i.sugerencia.texto) m[i.id] = { clase: "sug", modelo: i.sugerencia.modelo || "", texto: String(i.sugerencia.texto), link: i.link || null };
      else if (i.tipo === "mail" && i.borrador && i.borrador.link && /^https:\/\//.test(i.borrador.link)) m[i.id] = { clase: "borr", modelo: i.borrador.modelo || "", texto: String(i.borrador.texto || ""), link: i.borrador.link };
    });
    return m;
  }
  function clave(fecha, id) { return fecha + "|" + id; }
  function vacio() { return { version: 1, usos: {} }; }
  function usoDe(reg, fecha, id) { var u = reg && reg.usos && reg.usos[clave(fecha, id)]; return u && (u.uso === "usada" || u.uso === "no_sirve") ? u : null; }
  /* Devuelve un registro nuevo; uso "" borra la marca */
  function registrar(reg, fecha, id, modelo, uso, ahora) {
    var n = { version: (reg && reg.version) || 1, usos: {} };
    Object.keys((reg && reg.usos) || {}).forEach(function (k) { n.usos[k] = reg.usos[k]; });
    if (uso === "usada" || uso === "no_sirve") n.usos[clave(fecha, id)] = { uso: uso, modelo: modelo || "", el: ahora || new Date().toISOString() };
    else delete n.usos[clave(fecha, id)];
    return n;
  }
  /* Para la medición (E4): por modelo, cuántas «La usé» y cuántas «No sirve» */
  function resumenUsos(reg) {
    var r = {};
    Object.keys((reg && reg.usos) || {}).forEach(function (k) {
      var u = reg.usos[k], m = u.modelo || "?"; if (!r[m]) r[m] = { usada: 0, no_sirve: 0 };
      if (u.uso === "usada" || u.uso === "no_sirve") r[m][u.uso]++;
    });
    return r;
  }
  function bloqueHtml(id, s, uso) {
    var nombre = MODELOS[s.modelo] ? s.modelo + " · " + MODELOS[s.modelo] : s.modelo;
    var tit = s.clase === "borr" ? "✉️ Borrador listo en Outlook" : "💡 Respuesta sugerida";
    var h = '<div class="rda rda-' + s.clase + (uso ? " rda-marcada" : "") + '" data-rda-id="' + esc(id) + '">' +
      '<div class="rda-cab"><b>' + tit + "</b>" + (nombre ? '<span class="rda-mod">' + esc(nombre) + "</span>" : "") +
      (uso ? '<span class="rda-uso">' + (uso.uso === "usada" ? "✓ La usaste" : "Marcaste que no sirve") + "</span>" : "") + "</div>";
    if (s.texto) h += '<p class="rda-txt">' + esc(s.texto) + "</p>";
    h += '<div class="rda-acc">';
    if (s.clase === "sug") {
      h += '<button type="button" class="rd-b rd-b-sec" data-rda="copiar" data-id="' + esc(id) + '">⧉ Copiar</button>';
      if (s.link) h += '<a class="rd-b rd-b-ghost" href="' + esc(s.link) + '" target="_blank" rel="noopener">Abrir chat ↗</a>';
    } else {
      h += '<a class="rd-b rd-b-sec" href="' + esc(s.link) + '" target="_blank" rel="noopener">Abrir borrador ↗</a>';
    }
    if (uso) h += '<button type="button" class="rd-b rd-b-ghost" data-rda="deshacer" data-id="' + esc(id) + '">↺ Deshacer</button>';
    else h += '<button type="button" class="rd-b rd-b-ok" data-rda="usada" data-id="' + esc(id) + '">👍 La usé</button>' +
      '<button type="button" class="rd-b rd-b-ghost" data-rda="no_sirve" data-id="' + esc(id) + '">No sirve</button>';
    return h + "</div></div>";
  }
  return { ARCH: ARCH, MODELOS: MODELOS, mapa: mapa, clave: clave, vacio: vacio, usoDe: usoDe, registrar: registrar, resumenUsos: resumenUsos, bloqueHtml: bloqueHtml, esc: esc };
})();

(function () {
  "use strict";
  if (typeof document === "undefined" || !document.getElementById("rd-main") || typeof RD === "undefined") return;
  var $ = function (id) { return document.getElementById(id); };
  var S = { cli: null, reg: RDA.vacio(), sha: null, dias: {}, cargando: {}, ocupado: false };
  var css = ".rda{border:1px solid var(--c-color-border-info,#2F6FDE);border-left-width:4px;background:var(--c-color-surface-info-subtle,#E6EEFB);border-radius:var(--c-border-radius-small,8px);padding:8px 12px;display:grid;gap:6px}" +
    ".rda-cab{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;font-size:13px;line-height:18px;color:var(--c-color-text-info-strong,#1D4A9E)}" +
    ".rda-cab b{font-weight:500}.rda-mod{font-size:12px;line-height:16px;color:var(--c-color-text-strong,#272a2f);background:#fff;border-radius:99px;padding:2px 8px}" +
    ".rda-uso{font-size:12px;line-height:16px;font-weight:500;color:var(--c-color-text-strong,#272a2f)}" +
    ".rda-txt{margin:0;font-size:14px;line-height:20px;color:var(--c-color-text-strong,#272a2f);white-space:pre-line;overflow-wrap:break-word}" +
    ".rda-acc{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end}.rda-acc .rd-b{background:#fff}" +
    ".rda.rda-marcada{background:var(--c-color-surface-hover,#f4f5f6);border-color:var(--c-gray-300,#c9ccd1)}.rda.rda-marcada .rda-cab{color:var(--c-color-text,#4b5058)}" +
    "@media (max-width:760px){.rda-acc{justify-content:flex-start}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function toast(t) { var e = $("rd-toast"); if (!e) return; e.textContent = t; e.classList.add("ver"); clearTimeout(toast.t); toast.t = setTimeout(function () { e.classList.remove("ver"); }, 4000); }
  function fecha() { var f = $("rd-fecha"); return f && f.value ? f.value : null; }
  function leerReg() {
    return S.cli.pedir("GET", "/contents/" + RDA.ARCH + "?ref=main").then(function (r) {
      var e; try { e = JSON.parse(RD.b64aTexto(r.content)); } catch (x) { e = null; }
      if (!e || typeof e.usos !== "object" || !e.usos) e = RDA.vacio();
      return { reg: e, sha: r.sha };
    }, function (e) { if (e.status === 404) return { reg: RDA.vacio(), sha: null }; throw e; });
  }
  function aplicar() {
    var f = fecha(); if (!f || !S.cli) return;
    if (!S.dias[f]) {
      if (S.cargando[f]) return; S.cargando[f] = 1;
      S.cli.dia(f).then(function (d) { S.dias[f] = RDA.mapa(d); }, function () { S.dias[f] = {}; }).then(function () { delete S.cargando[f]; aplicar(); });
      return;
    }
    var m = S.dias[f];
    Array.prototype.forEach.call(document.querySelectorAll("#rd-main li.rd-it.rd-bandeja[data-id]"), function (li) {
      var id = li.getAttribute("data-id"), s = m[id]; if (!s || li.querySelector(".rda")) return;
      var w = document.createElement("div"); w.innerHTML = RDA.bloqueHtml(id, s, RDA.usoDe(S.reg, f, id));
      var acc = li.querySelector(".rd-acc"); li.insertBefore(w.firstChild, acc || null);
    });
  }
  function repintar() { Array.prototype.forEach.call(document.querySelectorAll("#rd-main .rda"), function (x) { x.parentNode.removeChild(x); }); aplicar(); }
  function guardar(id, uso, intento) {
    var f = fecha(), s = S.dias[f] && S.dias[f][id]; if (!s) return Promise.resolve();
    return leerReg().then(function (x) {
      var n = RDA.registrar(x.reg, f, id, s.modelo, uso);
      var c = { message: "resumen-diario: apéndice " + (uso || "deshace") + " " + id + " (T-042, página)", content: RD.textoAb64(JSON.stringify(n, null, 1) + "\n"), branch: "main" };
      if (x.sha) c.sha = x.sha;
      return S.cli.pedir("PUT", "/contents/" + RDA.ARCH, c).then(function () { S.reg = n; });
    }).catch(function (e) { if ((e.status === 409 || e.status === 422) && !intento) return guardar(id, uso, 1); throw e; });
  }
  function copiar(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; });
    return Promise.resolve(false);
  }
  $("rd-main").addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-rda]"); if (!b) return;
    var acc = b.getAttribute("data-rda"), id = b.getAttribute("data-id"), f = fecha(), s = S.dias[f] && S.dias[f][id];
    if (!s) return;
    if (acc === "copiar") { copiar(s.texto).then(function (ok) { toast(ok ? "Respuesta copiada: pegala en el chat y ajustala si hace falta." : "No pude copiar: seleccioná el texto y copialo a mano."); }); return; }
    if (S.ocupado) return; S.ocupado = true; b.disabled = true;
    guardar(id, acc === "deshacer" ? "" : acc).then(function () {
      repintar(); toast(acc === "usada" ? "Anotado: la usaste. Gracias, así aprendo." : acc === "no_sirve" ? "Anotado: no sirvió. Lo tengo en cuenta para corregir el modelo." : "Marca borrada.");
    }).catch(function (e) { b.disabled = false; toast(e.message || "No se pudo guardar."); }).then(function () { S.ocupado = false; });
  });
  new MutationObserver(function () { aplicar(); }).observe($("rd-main"), { childList: true, subtree: true });
  function iniciar() {
    var t; try { t = localStorage.getItem(RD.LS_TOKEN); } catch (e) { t = null; }
    if (!t) { setTimeout(iniciar, 3000); return; }
    S.cli = new RD.Cliente(t);
    leerReg().then(function (x) { S.reg = x.reg; S.sha = x.sha; }, function () { /* sin marcas: igual muestra las sugerencias */ }).then(aplicar);
  }
  iniciar();
})();
if (typeof module !== "undefined" && module.exports) module.exports = RDA;
