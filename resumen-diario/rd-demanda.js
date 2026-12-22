/* ==RD-DEMANDA== Tu día · actualizar a demanda (T-044, D-222) · v1.0
   Botón «↻ Actualizar ahora» en el hero: copia el pedido, abre el chat de Teams con el agente (el link sale de
   resumen-diario/config.json del repo privado: no va en este archivo público) y espera a que cambie el archivo del día
   para recargar. Marca «Nuevo» los ítems que trajo la última actualización. Usa RD.Cliente de rd.js (cargar después). */
var RDD = (function () {
  "use strict";
  var PEDIDO = "CORRIDA AUTOMÁTICA T-039 · a demanda";
  var CADA = 30000, HASTA = 12 * 60000, FRENO = 15;
  function horaBA(iso) { var d = new Date(iso); if (isNaN(d)) return ""; var x = new Date(d.getTime() - 3 * 3600e3); return x.toISOString().slice(11, 16); }
  function hoyBA(ahora) { return new Date((ahora || new Date()).getTime() - 3 * 3600e3).toISOString().slice(0, 10); }
  /* Texto de estado al lado del botón */
  function resumen(dia) {
    if (!dia || !dia.generado) return "";
    var c = dia.cambios, ult = Array.isArray(dia.corridas) && dia.corridas.length ? dia.corridas[dia.corridas.length - 1] : null;
    var t = "Actualizado a las " + horaBA(dia.generado);
    if (ult && ult.tipo === "a demanda" && c) t += " · " + (c.nuevos || 0) + (c.nuevos === 1 ? " nuevo" : " nuevos") + " · " + (c.resueltos || 0) + (c.resueltos === 1 ? " resuelto" : " resueltos") + " desde las " + horaBA(c.desde);
    return t;
  }
  function minutosDesde(iso, ahora) { var d = new Date(iso); return isNaN(d) ? 1e9 : Math.floor(((ahora || new Date()) - d) / 60000); }
  function nuevos(dia) { var s = {}; ((dia && dia.items) || []).forEach(function (i) { if (i.nuevo) s[i.id] = 1; }); return s; }
  function linkChat(cfg) {
    var u = cfg && cfg.chat_agente; if (!u || !/^https:\/\/teams\.microsoft\.com\//.test(u)) return null;
    return u + (u.indexOf("?") >= 0 ? "&" : "?") + "message=" + encodeURIComponent(PEDIDO);
  }
  return { PEDIDO: PEDIDO, CADA: CADA, HASTA: HASTA, FRENO: FRENO, horaBA: horaBA, hoyBA: hoyBA, resumen: resumen, minutosDesde: minutosDesde, nuevos: nuevos, linkChat: linkChat };
})();

(function () {
  "use strict";
  if (typeof document === "undefined" || !document.getElementById("rd-main") || typeof RD === "undefined") return;
  var $ = function (id) { return document.getElementById(id); };
  var S = { cli: null, cfg: null, dia: null, nuevos: {}, espera: null };
  var css = ".rdd{margin-top:20px;display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px}" +
    ".rdd .btn[disabled]{opacity:.6;cursor:progress}.rdd-txt{font-size:14px;color:rgba(255,255,255,.85)}" +
    ".rdd-paso{flex-basis:100%;margin:0;font-size:14px;color:#fff;background:rgba(255,255,255,.08);border-left:3px solid var(--c-color-info-500,#2F6FDE);padding:8px 12px;border-radius:4px}" +
    ".badge.b-nuevo{background:var(--c-color-info-100,#E6EEFB);color:var(--c-color-info-700,#1D4A9E)}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var caja = document.createElement("div"); caja.className = "rdd"; caja.hidden = true;
  var btn = document.createElement("button"); btn.type = "button"; btn.className = "btn btn-primary"; btn.id = "rdd-btn"; btn.textContent = "↻ Actualizar ahora";
  var info = document.createElement("span"); info.className = "rdd-txt"; info.id = "rdd-txt"; info.setAttribute("aria-live", "polite");
  var pasoEl = document.createElement("p"); pasoEl.className = "rdd-paso"; pasoEl.id = "rdd-paso"; pasoEl.setAttribute("role", "status"); pasoEl.hidden = true;
  caja.appendChild(btn); caja.appendChild(info); caja.appendChild(pasoEl);
  $("rd-meta").parentNode.appendChild(caja);
  function txt(t) { info.textContent = t || ""; }
  function paso(t) { pasoEl.hidden = !t; pasoEl.textContent = t || ""; }
  /* «Nuevo» en los ítems que trajo la última actualización (rd.js vuelve a pintar seguido: se re-aplica) */
  function marcarNuevos() {
    if (!Object.keys(S.nuevos).length) return;
    Array.prototype.forEach.call(document.querySelectorAll("#rd-main li.rd-it[data-id]"), function (li) {
      if (!S.nuevos[li.getAttribute("data-id")] || li.querySelector(".b-nuevo")) return;
      var top = li.querySelector(".rd-it-top"); if (!top) return;
      var b = top.querySelector(".badges"); if (!b) { b = document.createElement("div"); b.className = "badges"; top.appendChild(b); }
      var s = document.createElement("span"); s.className = "badge b-nuevo"; s.textContent = "Nuevo"; b.insertBefore(s, b.firstChild);
    });
  }
  new MutationObserver(function () { marcarNuevos(); }).observe($("rd-main"), { childList: true, subtree: true });
  function leerHoy() {
    return S.cli.dia(RDD.hoyBA()).then(function (d) { return d; }, function (e) { if (e.status === 404) return null; throw e; });
  }
  function refrescarInfo() {
    return leerHoy().then(function (d) {
      S.dia = d; S.nuevos = RDD.nuevos(d); txt(d ? RDD.resumen(d) : "Todavía no hay resumen de hoy."); marcarNuevos();
    }).catch(function () { txt(""); });
  }
  function esperar(antes) {
    var t0 = Date.now();
    clearInterval(S.espera);
    S.espera = setInterval(function () {
      if (Date.now() - t0 > RDD.HASTA) { clearInterval(S.espera); btn.disabled = false; paso("No vi cambios en 12 minutos. Fijate en el chat con el agente si contestó algo; si no, probá de nuevo."); return; }
      leerHoy().then(function (d) {
        if (d && d.generado && d.generado !== antes) {
          clearInterval(S.espera); paso("Listo: " + RDD.resumen(d) + ". Recargando…");
          setTimeout(function () { location.hash = d.fecha; location.reload(); }, 1200);
        }
      }).catch(function () { /* reintenta en el próximo ciclo */ });
    }, RDD.CADA);
  }
  function copiar(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { return true; }, function () { return false; });
    return Promise.resolve(false);
  }
  btn.addEventListener("click", function () {
    var link = RDD.linkChat(S.cfg);
    if (S.dia && S.dia.generado && RDD.minutosDesde(S.dia.generado) < RDD.FRENO) {
      paso("Tu día ya se actualizó a las " + RDD.horaBA(S.dia.generado) + " (hace " + RDD.minutosDesde(S.dia.generado) + " min). Probá de nuevo en un rato."); return;
    }
    btn.disabled = true;
    if (link) window.open(link, "_blank", "noopener");
    copiar(RDD.PEDIDO).then(function (ok) {
      paso((link ? "Se abrió el chat con el Agente Andreani en Teams: tocá Enviar" : "Abrí el chat con el Agente Andreani en Teams y mandá el pedido") +
        (ok ? " (si el texto no aparece, pegalo con Ctrl+V: ya está copiado)" : " con este texto: «" + RDD.PEDIDO + "»") +
        ". Tarda 3 a 5 min; esta página se recarga sola cuando termine.");
      esperar(S.dia && S.dia.generado);
    });
  });
  function iniciar() {
    var t; try { t = localStorage.getItem(RD.LS_TOKEN); } catch (e) { t = null; }
    if (!t) { setTimeout(iniciar, 3000); return; }
    S.cli = new RD.Cliente(t); caja.hidden = false;
    S.cli.pedir("GET", "/contents/resumen-diario/config.json?ref=main", null, true)
      .then(function (x) { try { S.cfg = JSON.parse(x); } catch (e) { S.cfg = null; } }, function () { S.cfg = null; })
      .then(refrescarInfo);
  }
  iniciar();
})();
if (typeof module !== "undefined" && module.exports) module.exports = RDD;
