/* ==ORDENAR== Centro de accesos · modo «Ordenar» (T-043, D-221) · v0.1
   Interfaz para reordenar arrastrando (mouse y touch con Pointer Events) o con teclado (Espacio toma, flechas mueven,
   Espacio suelta, Esc cancela, T entra o sale de «Todos los días»). Usa la lógica pura de orden.js (ACC_ORDEN) y se engancha
   a centro.js con ACC_ORDENAR.preparar / decorar. El orden se guarda en andreani-migracion-datos/accesos/orden.json
   (privado, con la clave del Seguimiento) y una copia en este navegador. Cargar después de orden.js y antes de centro.js. */
(function (g) {
  "use strict";
  var REPO = "https://api.github.com/repos/Pblsanchez/andreani-migracion-datos/contents/accesos/orden.json";

  /* ---------- funciones puras (se prueban con node) ---------- */
  /* ¿Se puede soltar un acceso de la lista «origen» en la lista «destino»? grupo = el grupo del acceso */
  function permitido(origen, destino, grupo) {
    if (!origen || !destino) return false;
    if (origen === destino) return true;
    if (origen === "fijados" || destino === "fijados") return false;
    if (origen === "diario") return destino === grupo;
    return destino === "diario" && origen === grupo;
  }
  /* Posición donde cae el puntero en una lista: rects = [{left,top,right,bottom}] de los ítems (sin el que se arrastra),
     en orden de lectura. Sirve para filas y para grillas de varias columnas. */
  function posicion(rects, x, y) {
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i], medioX = (r.left + r.right) / 2;
      if (y < r.top) return i;
      if (y <= r.bottom && x < medioX) return i;
    }
    return rects.length;
  }
  function b64(t) { var u = new TextEncoder().encode(t), s = ""; for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function deB64(b) { var bin = atob(String(b || "").replace(/\s/g, "")), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder("utf-8").decode(u); }
  /* Entre la copia del navegador y la del repo, gana la más nueva (por «actualizado») */
  function masNuevo(a, b) {
    if (!a) return b || null; if (!b) return a;
    return String(a.actualizado || "") >= String(b.actualizado || "") ? a : b;
  }

  var PURAS = { permitido: permitido, posicion: posicion, masNuevo: masNuevo, REPO: REPO };
  if (typeof module !== "undefined" && module.exports) { module.exports = PURAS; return; }
  var O = g.ACC_ORDEN, doc = g.document;
  if (!O || !doc) { g.ACC_ORDENAR = null; return; }

  /* ---------- estado ---------- */
  var API = null, D0 = null, ORD = null, ANTES = null, ACTIVO = false, TOMADO = null, ARR = null, SHA = null, CAMBIO = false;
  var BOTON = null, BARRA = null, MSG = null;
  var REDUCIDO = g.matchMedia && g.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function porId(id) { var l = (D0 && D0.accesos) || []; for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }
  function anunciar(t) { if (API && API.anunciar) API.anunciar(t); }
  function leerLocal() { try { return O.validar(JSON.parse(g.localStorage.getItem(O.LS_ORDEN) || "null")); } catch (e) { return null; } }
  function guardarLocal(o) { try { g.localStorage.setItem(O.LS_ORDEN, JSON.stringify(o)); } catch (e) { /* sin lugar */ } }
  function token() { return g.SEG_GH && g.SEG_GH.leerClave ? g.SEG_GH.leerClave() : null; }
  function pedir(metodo, cuerpo) {
    var t = token(); if (!t) return Promise.reject(new Error("Falta la clave de GitHub."));
    var o = { method: metodo, cache: "no-store", headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + t } };
    if (cuerpo) { o.headers["Content-Type"] = "application/json"; o.body = JSON.stringify(cuerpo); }
    return fetch(REPO + (metodo === "GET" ? "?ref=main" : ""), o).then(function (r) {
      return r.text().then(function (x) { var j = null; try { j = x ? JSON.parse(x) : null; } catch (e) { j = null; } if (!r.ok) { var er = new Error("GitHub respondió " + r.status); er.status = r.status; throw er; } return j; });
    });
  }
  function leerRemoto() {
    return pedir("GET").then(function (j) { SHA = j && j.sha; try { return O.validar(JSON.parse(deB64(j.content))); } catch (e) { return null; } },
      function (e) { if (e.status === 404) { SHA = null; return null; } throw e; });
  }
  function guardarRemoto(o, intento) {
    var c = { message: "accesos: orden del Centro de accesos (T-043, página)", content: b64(JSON.stringify(O.aArchivo(o, o.actualizado), null, 1) + "\n"), branch: "main" };
    if (SHA) c.sha = SHA;
    return pedir("PUT", c).then(function (j) { SHA = j && j.content && j.content.sha; },
      function (e) { if ((e.status === 409 || e.status === 422) && !intento) return pedir("GET").then(function (j) { SHA = j && j.sha; return guardarRemoto(o, 1); }, function () { SHA = null; return guardarRemoto(o, 1); }); throw e; });
  }
  /* aplica el orden ORD: datos ordenados a centro.js y fijados al estado local */
  /* Los fijados son los del navegador (el pin de centro.js): el orden solo los reordena, nunca agrega ni saca */
  function ordenarFijados() {
    var est = API.est(), f = (est.f || []).slice(), ref = ORD.fijados || [];
    f.sort(function (a, b) { var ia = ref.indexOf(a), ib = ref.indexOf(b); return (ia < 0 ? 1e6 : ia) - (ib < 0 ? 1e6 : ib); });
    ORD.fijados = f;
    if (JSON.stringify(est.f) !== JSON.stringify(f)) API.fijar(f.slice());
  }
  function aplicar() {
    ordenarFijados();
    var r = O.aplicar(D0, ORD); ORD = r.orden; ORD.fijados = API.est().f.slice();
    API.poner(r.datos);
  }

  /* ---------- barra y botón ---------- */
  function estilos() {
    var s = doc.createElement("style");
    s.textContent =
      ".acc-ord-btn{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 14px;border-radius:99px;border:1px solid #c0c3c8;background:#fff;color:#272a2f;font:500 14px/20px Roboto,'Segoe UI',sans-serif;cursor:pointer}" +
      ".acc-ord-btn:hover{border-color:#272a2f}.acc-ord-btn[aria-pressed=true]{background:#272a2f;border-color:#272a2f;color:#fff}" +
      ".acc-ord-btn:focus-visible,.acc-ord-barra button:focus-visible,.acc-ordenando li[data-id]:focus-visible{outline:2px solid transparent;box-shadow:0 0 0 3px #4e63d766}" +
      ".acc-ord-barra{position:sticky;top:64px;z-index:6;display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;background:#272a2f;color:#fff;border-radius:16px;padding:10px 16px;margin:0 0 16px;font-size:14px;line-height:20px}" +
      ".acc-ord-barra p{margin:0;flex:1 1 320px}.acc-ord-barra kbd{background:#ffffff26;border-radius:4px;padding:0 5px;font-size:12px}" +
      ".acc-ord-barra button{height:36px;padding:0 14px;border-radius:99px;font:500 14px/20px Roboto,'Segoe UI',sans-serif;cursor:pointer;border:1px solid #ffffff66;background:transparent;color:#fff}" +
      ".acc-ord-barra .acc-ord-listo{background:#d71920;border-color:#d71920}.acc-ord-barra .acc-ord-listo:hover{background:#b0141a}" +
      ".acc-ord-msg{flex-basis:100%;font-size:13px;color:#dfe1e3}" +
      ".acc-ordenando ul[data-lista]{outline:2px dashed #c0c3c8;outline-offset:4px;border-radius:12px;min-height:44px}" +
      ".acc-ordenando ul[data-lista].acc-ord-destino{outline-color:#4e63d7;background:#edeffb}" +
      ".acc-ordenando li[data-id]{cursor:grab;touch-action:none;position:relative}" +
      ".acc-ordenando li[data-id] a,.acc-ordenando li[data-id] button{pointer-events:none}" +
      ".acc-ordenando li[data-id]::before{content:'⠿';position:absolute;left:-2px;top:50%;transform:translateY(-50%);font-size:14px;color:#616a75;z-index:2;pointer-events:none}" +
      ".acc-ordenando .acc-num{opacity:.35}" +
      "li.acc-ord-tomado{opacity:.35}li.acc-ord-tecla{box-shadow:0 0 0 3px #d71920;border-radius:12px}" +
      "li.acc-ord-ph{list-style:none;border:2px dashed #4e63d7;border-radius:12px;background:#edeffb;min-height:40px}" +
      ".acc-ord-fantasma{position:fixed;z-index:50;pointer-events:none;opacity:.92;box-shadow:0 8px 24px #272a2f55;border-radius:12px;background:#fff;transform:rotate(1.5deg)}" +
      "@media (prefers-reduced-motion:reduce){.acc-ord-fantasma{transform:none}}";
    doc.head.appendChild(s);
  }
  function crearBoton() {
    if (BOTON) return;
    var ref = doc.getElementById("acc-abrir"); if (!ref) return;
    BOTON = doc.createElement("button"); BOTON.type = "button"; BOTON.className = "acc-ord-btn"; BOTON.id = "acc-ordenar";
    BOTON.setAttribute("aria-pressed", "false"); BOTON.title = "Ordenar los accesos (tecla O)";
    BOTON.innerHTML = '<span aria-hidden="true">⇅</span><span>Ordenar</span>';
    BOTON.addEventListener("click", function () { if (ACTIVO) terminar(true); else empezar(); });
    ref.parentNode.insertBefore(BOTON, ref.nextSibling);
  }
  function crearBarra() {
    BARRA = doc.createElement("div"); BARRA.className = "acc-ord-barra"; BARRA.setAttribute("role", "region"); BARRA.setAttribute("aria-label", "Modo ordenar");
    BARRA.innerHTML = '<p><b>Modo ordenar.</b> Arrastrá cada acceso a su lugar. «Todos los días» tiene 8 lugares: si está lleno, el que soltás toma el lugar de otro, que vuelve a su grupo. Con teclado: <kbd>Espacio</kbd> toma y suelta, <kbd>↑</kbd><kbd>↓</kbd> mueven, <kbd>T</kbd> entra o sale de «Todos los días», <kbd>Esc</kbd> cancela.</p>' +
      '<button type="button" class="acc-ord-orig">Volver al orden original</button><button type="button" class="acc-ord-cancelar">Cancelar</button><button type="button" class="acc-ord-listo">Listo</button><span class="acc-ord-msg" aria-live="polite"></span>';
    MSG = BARRA.querySelector(".acc-ord-msg");
    BARRA.querySelector(".acc-ord-listo").addEventListener("click", function () { terminar(true); });
    BARRA.querySelector(".acc-ord-cancelar").addEventListener("click", function () { terminar(false); });
    BARRA.querySelector(".acc-ord-orig").addEventListener("click", function () {
      ORD = O.original(D0, ORD.fijados); ORD.actualizado = new Date().toISOString(); CAMBIO = true; aplicar();
      msg("Volvió al orden original. Tocá «Listo» para guardarlo."); anunciar("Orden original");
    });
  }
  function msg(t) { if (MSG) MSG.textContent = t || ""; }
  function empezar() {
    if (!D0 || ACTIVO) return;
    ACTIVO = true; ANTES = JSON.parse(JSON.stringify(ORD)); CAMBIO = false;
    doc.body.classList.add("acc-ordenando"); BOTON.setAttribute("aria-pressed", "true");
    var cuerpo = doc.getElementById("acc-cuerpo"); cuerpo.parentNode.insertBefore(BARRA, cuerpo);
    msg(""); decorar(cuerpo); anunciar("Modo ordenar activado");
  }
  function terminar(guardar) {
    if (!ACTIVO) return;
    soltarTeclado(false); cancelarArrastre();
    ACTIVO = false; doc.body.classList.remove("acc-ordenando"); BOTON.setAttribute("aria-pressed", "false");
    if (BARRA.parentNode) BARRA.parentNode.removeChild(BARRA);
    if (!guardar) { ORD = ANTES; aplicar(); anunciar("Orden sin cambios"); return; }
    decorar(doc.getElementById("acc-cuerpo"));
    if (!CAMBIO) { anunciar("Orden sin cambios"); return; }
    ORD.actualizado = new Date().toISOString(); guardarLocal(ORD);
    anunciar("Guardando el orden…");
    guardarRemoto(ORD).then(function () { anunciar("Orden guardado"); if (API.aviso) API.aviso(""); },
      function (e) { if (API.aviso) API.aviso("El orden quedó en este navegador, pero no se pudo guardar en GitHub (" + e.message + "). Se reintenta la próxima vez que ordenes.", true); });
  }

  /* ---------- mover ---------- */
  function hacer(r) {
    if (!r || !r.cambio) { if (r && r.aviso) { msg(r.aviso); anunciar(r.aviso); } return false; }
    ORD = r.orden; CAMBIO = true; guardarLocal(Object.assign({}, ORD, { actualizado: new Date().toISOString() }));
    aplicar(); msg(r.aviso); anunciar(r.aviso); return true;
  }
  function listaDe(li) { var ul = li && li.closest("ul[data-lista]"); return ul ? ul.getAttribute("data-lista") : null; }

  /* arrastre con Pointer Events */
  function cancelarArrastre() {
    if (!ARR) return;
    if (ARR.fantasma && ARR.fantasma.parentNode) ARR.fantasma.parentNode.removeChild(ARR.fantasma);
    if (ARR.ph && ARR.ph.parentNode) ARR.ph.parentNode.removeChild(ARR.ph);
    if (ARR.li) ARR.li.classList.remove("acc-ord-tomado");
    Array.prototype.forEach.call(doc.querySelectorAll(".acc-ord-destino"), function (u) { u.classList.remove("acc-ord-destino"); });
    ARR = null;
  }
  function alBajar(ev) {
    if (!ACTIVO || ev.button > 0) return;
    var li = ev.target.closest && ev.target.closest("ul[data-lista] > li[data-id]"); if (!li) return;
    ev.preventDefault();
    ARR = { li: li, id: li.getAttribute("data-id"), origen: listaDe(li), x0: ev.clientX, y0: ev.clientY, activo: false, pid: ev.pointerId };
    try { li.setPointerCapture(ev.pointerId); } catch (e) { /* nada */ }
  }
  function alMover(ev) {
    if (!ARR || ev.pointerId !== ARR.pid) return;
    if (!ARR.activo) {
      if (Math.abs(ev.clientX - ARR.x0) + Math.abs(ev.clientY - ARR.y0) < 6) return;
      ARR.activo = true;
      var r = ARR.li.getBoundingClientRect();
      ARR.dx = ev.clientX - r.left; ARR.dy = ev.clientY - r.top;
      ARR.fantasma = ARR.li.cloneNode(true); ARR.fantasma.className += " acc-ord-fantasma"; ARR.fantasma.style.width = r.width + "px";
      doc.body.appendChild(ARR.fantasma);
      ARR.ph = doc.createElement("li"); ARR.ph.className = "acc-ord-ph"; ARR.ph.style.minHeight = r.height + "px"; ARR.ph.setAttribute("aria-hidden", "true");
      ARR.li.classList.add("acc-ord-tomado");
    }
    ARR.fantasma.style.left = (ev.clientX - ARR.dx) + "px"; ARR.fantasma.style.top = (ev.clientY - ARR.dy) + "px";
    ARR.fantasma.style.visibility = "hidden";
    var bajo = doc.elementFromPoint(ev.clientX, ev.clientY);
    ARR.fantasma.style.visibility = "";
    var ul = bajo && bajo.closest && bajo.closest("ul[data-lista]");
    var a = porId(ARR.id), destino = ul && ul.getAttribute("data-lista");
    Array.prototype.forEach.call(doc.querySelectorAll(".acc-ord-destino"), function (u) { if (u !== ul) u.classList.remove("acc-ord-destino"); });
    if (!ul || !a || !permitido(ARR.origen, destino, a.grupo)) { if (ARR.ph.parentNode) ARR.ph.parentNode.removeChild(ARR.ph); ARR.destino = null; return; }
    ul.classList.add("acc-ord-destino");
    var items = Array.prototype.filter.call(ul.children, function (c) { return c !== ARR.li && c !== ARR.ph && c.hasAttribute("data-id"); });
    var idx = posicion(items.map(function (c) { return c.getBoundingClientRect(); }), ev.clientX, ev.clientY);
    ARR.destino = destino; ARR.idx = idx;
    var ref = items[idx] || null;
    if (ARR.ph.parentNode !== ul || ARR.ph.nextSibling !== ref) ul.insertBefore(ARR.ph, ref);
    /* cerca del borde de la ventana, desplaza la página (salto corto si el usuario pide movimiento reducido) */
    var borde = 48, paso = REDUCIDO ? 40 : 14;
    if (ev.clientY < borde) g.scrollBy(0, -paso); else if (ev.clientY > g.innerHeight - borde) g.scrollBy(0, paso);
  }
  function alSoltar(ev) {
    if (!ARR || ev.pointerId !== ARR.pid) return;
    var a = ARR;
    if (!a.activo) { cancelarArrastre(); return; }
    var destino = a.destino, idx = a.idx, id = a.id;
    cancelarArrastre();
    if (destino) hacer(O.mover(D0, ORD, id, destino, idx));
  }

  /* teclado: Espacio toma/suelta, flechas mueven, T alterna «Todos los días», Esc cancela */
  function soltarTeclado(anun) {
    if (!TOMADO) return;
    var li = doc.querySelector('li[data-id="' + cssEsc(TOMADO.id) + '"]'); if (li) li.classList.remove("acc-ord-tecla");
    if (anun) anunciar(anun);
    TOMADO = null;
  }
  function cssEsc(s) { return String(s).replace(/["\\]/g, "\\$&"); }
  function enfocar(id, lista) {
    if (!lista) { var w = O.donde(ORD, id); lista = w ? w.lista : null; }
    var sel = '#acc-cuerpo ul[data-lista' + (lista ? '="' + cssEsc(lista) + '"' : "") + '] > li[data-id="' + cssEsc(id) + '"]';
    var li = doc.querySelector(sel) || doc.querySelector('#acc-cuerpo ul[data-lista] > li[data-id="' + cssEsc(id) + '"]');
    if (li) { li.focus(); if (TOMADO) li.classList.add("acc-ord-tecla"); }
  }
  function alTecla(ev) {
    if (!D0) return;
    var t = ev.target;
    var enCampo = t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable);
    var dlg = doc.getElementById("acc-dlg");
    if (dlg && !dlg.hidden) return;
    if (!ACTIVO) {
      if (!enCampo && !ev.ctrlKey && !ev.metaKey && !ev.altKey && (ev.key === "o" || ev.key === "O")) { ev.preventDefault(); empezar(); }
      return;
    }
    var li = t && t.closest && t.closest("#acc-cuerpo ul[data-lista] > li[data-id]");
    if (ev.key === "Escape") {
      ev.preventDefault();
      if (TOMADO) { var vuelta = TOMADO.antes; ORD = vuelta; aplicar(); var id0 = TOMADO.id, l0 = li ? listaDe(li) : null; soltarTeclado("Movimiento cancelado"); enfocar(id0, l0 === "fijados" ? l0 : null); }
      else if (ARR) cancelarArrastre(); else terminar(false);
      return;
    }
    if (!li) return;
    var id = li.getAttribute("data-id"), a = porId(id);
    if (ev.key === " " || ev.key === "Spacebar") {
      ev.preventDefault();
      if (TOMADO && TOMADO.id === id) { soltarTeclado(a.nombre + " soltado"); return; }
      soltarTeclado(false);
      TOMADO = { id: id, antes: JSON.parse(JSON.stringify(ORD)) }; li.classList.add("acc-ord-tecla");
      anunciar(a.nombre + " tomado. Flechas para mover, Espacio para soltar, T para Todos los días.");
      return;
    }
    var d = ev.key === "ArrowUp" || ev.key === "ArrowLeft" ? -1 : ev.key === "ArrowDown" || ev.key === "ArrowRight" ? 1 : 0;
    if (d && TOMADO && TOMADO.id === id) {
      ev.preventDefault();
      var r = listaDe(li) === "fijados" ? O.mover(D0, ORD, id, "fijados", Math.max(0, ORD.fijados.indexOf(id) + d)) : O.paso(D0, ORD, id, d);
      if (hacer(r)) enfocar(id, listaDe(li));
      return;
    }
    if ((ev.key === "t" || ev.key === "T") && listaDe(li) !== "fijados") { ev.preventDefault(); if (hacer(O.alternarDiario(D0, ORD, id))) enfocar(id); }
  }

  /* ---------- enganches con centro.js ---------- */
  /* centro.js llama a decorar() al final de cada pintado */
  function decorar(cuerpo) {
    if (!cuerpo) return;
    Array.prototype.forEach.call(cuerpo.querySelectorAll("ul[data-lista] > li[data-id]"), function (li) {
      if (ACTIVO) { li.setAttribute("tabindex", "0"); var a = porId(li.getAttribute("data-id")); li.setAttribute("aria-label", (a ? a.nombre : "") + ": Espacio para tomar"); }
      else { li.removeAttribute("tabindex"); li.removeAttribute("aria-label"); }
    });
    if (TOMADO) { var li = cuerpo.querySelector('li[data-id="' + cssEsc(TOMADO.id) + '"]'); if (li) li.classList.add("acc-ord-tecla"); }
  }
  /* centro.js llama a preparar(d, api) cuando carga el inventario; devuelve los datos ya ordenados con la copia local
     y después, si la del repo es más nueva, los vuelve a poner */
  function preparar(d, api) {
    API = api; D0 = d;
    if (!BARRA) { estilos(); crearBarra(); }
    crearBoton();
    var local = leerLocal();
    ORD = O.reconciliar(d, local || null);
    ordenarFijados();
    var listo = O.aplicar(d, ORD); ORD = listo.orden; ORD.fijados = API.est().f.slice();
    leerRemoto().then(function (rem) {
      var gana = masNuevo(local, rem);
      if (rem && gana === rem && (!local || rem.actualizado !== local.actualizado)) {
        ORD = O.reconciliar(D0, rem); guardarLocal(rem); if (!ACTIVO) aplicar();
      } else if (local && local.actualizado && (!rem || local.actualizado > String(rem.actualizado || ""))) {
        guardarRemoto(local).catch(function () { /* se reintenta al próximo «Listo» */ });
      }
    }, function () { /* sin acceso al repo: queda la copia de este navegador */ });
    return listo.datos;
  }

  doc.addEventListener("pointerdown", alBajar, true);
  doc.addEventListener("pointermove", alMover);
  doc.addEventListener("pointerup", alSoltar);
  doc.addEventListener("pointercancel", function () { cancelarArrastre(); });
  doc.addEventListener("keydown", alTecla, true);
  /* en modo ordenar, un clic no abre accesos ni fija */
  doc.addEventListener("click", function (ev) { if (ACTIVO && ev.target.closest && ev.target.closest("#acc-cuerpo li[data-id]")) { ev.preventDefault(); ev.stopPropagation(); } }, true);

  g.ACC_ORDENAR = { preparar: preparar, decorar: decorar, activo: function () { return ACTIVO; }, permitido: permitido, posicion: posicion };
})(typeof window !== "undefined" ? window : this);
