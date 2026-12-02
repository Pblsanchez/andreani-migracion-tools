/* ABM Contratos DMS · tipo de entrega, ciclos compatibles y copiar configuración (T-007 v0.10 parte 1, D-173). Datos ficticios. */
(function (g) {
  "use strict";
  var D = g.ABM_DATOS;

  /* D-173: dos opciones. «Sucursal» = el destinatario retira en cualquier punto Andreani (sucursal, depósito, planta o punto HOP) */
  var ENTREGAS = [
    { id: "domicilio", nombre: "Domicilio", chip: "Entrega a domicilio", ayuda: "Vamos al domicilio del destinatario." },
    { id: "sucursal", nombre: "Sucursal (punto Andreani)", chip: "Retira en punto Andreani", ayuda: "El destinatario viene a retirar a un punto Andreani: sucursal, depósito, planta o punto HOP. No hace falta elegir cuál." }
  ];
  /* Ciclo de vida → tipo de entrega con el que es compatible (propuesta, a validar con DMS) */
  var CICLO_ENTREGA = { "cv-std": "domicilio", "cv-01": "domicilio", "cv-03": "domicilio", "cv-02": "sucursal" };
  var CICLO_SUGERIDO = { domicilio: "cv-std", sucursal: "cv-02" };

  /* Datos ficticios de la demo: los contratos ya configurados son a domicilio; un contrato SAP nuevo de retiro para probar «Copiar configuración» */
  D.CONTRATOS.forEach(function (c) { if (!c.entrega) c.entrega = "domicilio"; });
  if (!D.SAP.some(function (s) { return s.nro === "4000100504"; }))
    D.SAP.push({ nro: "4000100504", desc: "E-commerce – Retiro en punto Andreani", solicitante: "1000060044", razon: "Tienda Ficticia S.A.", alta: "2026-11-30" });

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function clon(o) { return JSON.parse(JSON.stringify(o)); }
  function entrega(id) { for (var i = 0; i < ENTREGAS.length; i++) if (ENTREGAS[i].id === id) return ENTREGAS[i]; return null; }
  function ciclo(id) { for (var i = 0; i < D.CICLOS.length; i++) if (D.CICLOS[i].id === id) return D.CICLOS[i]; return null; }
  function sap(nro) { for (var i = 0; i < D.SAP.length; i++) if (D.SAP[i].nro === nro) return D.SAP[i]; return null; }

  /* ---------- lógica pura ---------- */
  function compatible(cicloId, ent) { return !ent || !cicloId || CICLO_ENTREGA[cicloId] === ent; }
  function ciclosPara(ent) { return D.CICLOS.filter(function (c) { return !ent || CICLO_ENTREGA[c.id] === ent; }); }
  function texto(b) { var e = entrega(b.entrega); return e ? e.nombre : "—"; }
  function faltantes(paso, b) {
    var f = [];
    if (paso === 1 && b.nro && !b.entrega) f.push("Elegir el tipo de entrega");
    if (paso === 2 && b.ciclo && !compatible(b.ciclo, b.entrega)) f.push("Elegir un ciclo de vida para entregas «" + texto(b) + "»");
    return f;
  }
  function advertencias(b) {
    if (compatible(b.ciclo, b.entrega)) return [];
    var cv = ciclo(b.ciclo), sug = ciclo(CICLO_SUGERIDO[b.entrega]), e = entrega(b.entrega);
    return [{ tipo: "caution", txt: "El ciclo «" + (cv ? cv.nombre : b.ciclo) + "» no corresponde a un contrato «" + e.nombre + "»: " + (b.entrega === "sucursal" ? "el destinatario retira, no hay visitas." : "vamos al domicilio, el ciclo tiene que tener visitas.") + (sug ? "" : " Elegí otro ciclo."),
      btn: sug ? "Usar «" + sug.nombre + "»" : "", fix: sug ? { ciclo: sug.id } : null }];
  }
  /* Contratos ya configurados del mismo cliente (solicitante) de los que se puede copiar */
  function origenes(nro, contratos) {
    var s = sap(nro); if (!s) return [];
    return contratos.filter(function (c) { var sc = sap(c.nro); return c.nro !== nro && sc && sc.solicitante === s.solicitante; });
  }
  /* Copia todo lo del servicio y los domicilios; no copia número, tipo de entrega ni vigencia/estado */
  var seq = 500;
  function copiar(b, desde, contratos) {
    var o = null; contratos.forEach(function (c) { if (c.nro === desde) o = c; });
    if (!o) return null;
    b.niveles = clon(o.niveles); b.form = o.form || ""; b.ciclo = o.ciclo; b.cond = clon(o.cond);
    b.poliza = o.poliza || ""; b.contactos = clon(o.contactos || []);
    b.agrupador = o.agrupador || "";
    b.domicilios = clon(o.domicilios).map(function (d) { d.id = "c" + (seq++); return d; });
    if (b.agrupador) {
      b.domicilios.forEach(function (d) { d.clases = d.clases.filter(function (x) { return x !== "DEVOLUCION_REMITOS"; }); });
      b.domicilios = b.domicilios.filter(function (d) { return d.clases.length; });
    }
    return o;
  }

  var M = { msg: "" };
  function reset() { M.msg = ""; }

  /* ---------- interfaz (paso 1) ---------- */
  var ICO = {
    success: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 10.5l2.7 2.7L14 7.8" stroke="currentColor" stroke-width="2" fill="none"/></svg>',
    caution: '<svg class="ico" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 19 18H1Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><rect x="9" y="7.5" width="2" height="5" fill="currentColor"/><rect x="9" y="14" width="2" height="2" fill="currentColor"/></svg>'
  };
  function alerta(tipo, html) { return '<div class="alert alert-' + tipo + '">' + (ICO[tipo] || "") + "<div>" + html + "</div></div>"; }
  function vPaso1(b, modo, contratos) {
    var h = '<h3>Tipo de entrega</h3><fieldset class="opciones ent-opciones" aria-describedby="ent-a"><legend>¿Vamos al domicilio del destinatario o retira en un punto Andreani? <span class="caption">(obligatorio)</span></legend>' +
      ENTREGAS.map(function (e) {
        return '<label class="opcion grande"><input type="radio" name="entrega" id="ent-' + e.id + '" value="' + e.id + '"' + (b.entrega === e.id ? " checked" : "") + '><span><span class="strong">' + esc(e.nombre) + '</span><span class="det">' + esc(e.ayuda) + "</span></span></label>";
      }).join("") + '</fieldset><p class="caption" id="ent-a">Domicilio y sucursal van en contratos distintos: pueden operar distinto y tener tarifas distintas. Si el cliente usa las dos, se configura un contrato para cada una.</p>';
    if (modo === "edicion") h += alerta("caution", "Cambiar el tipo de entrega de un contrato existente puede cambiar cómo se opera y cómo se cobra. Hacelo solo si se cargó mal; si el cliente suma la otra modalidad, va en un contrato nuevo.");
    if (modo === "alta") {
      var ops = origenes(b.nro, contratos);
      h += '<h3>Copiar configuración</h3><div class="campo" style="max-width:520px"><label for="copiar">Copiar de otro contrato del mismo cliente (opcional)</label>';
      if (!ops.length) h += '<p class="small" id="copiar">Este cliente todavía no tiene otro contrato configurado: no hay de dónde copiar.</p></div>';
      else h += '<select id="copiar" aria-describedby="copiar-a"><option value="">Elegir contrato…</option>' + ops.map(function (c) { var sc = sap(c.nro) || {}, e = entrega(c.entrega); return '<option value="' + esc(c.nro) + '">' + esc(c.nro + " · " + sc.desc + (e ? " · " + e.chip : "")) + "</option>"; }).join("") +
        '</select><span class="ayuda" id="copiar-a">Trae niveles, formulario, ciclo, condiciones, póliza, contactos, domicilios y agrupador. No trae el tipo de entrega ni la vigencia. Después podés cambiar lo que haga falta.</span></div>';
    }
    if (M.msg) h += '<div aria-live="polite">' + M.msg + "</div>";
    return h;
  }
  function chip(c) { var e = entrega(c.entrega); return e ? ' <span class="chip chip-ent" title="Tipo de entrega: ' + esc(e.nombre) + '">' + esc(e.chip) + "</span>" : ""; }
  /* Paso 2: solo los ciclos compatibles con el tipo de entrega */
  function ciclosVisibles(b) { var l = ciclosPara(b.entrega); return l.length ? l : D.CICLOS; }
  function notaCiclos(b) { var e = entrega(b.entrega); return e ? '<p class="caption">Solo se muestran los ciclos que corresponden a «' + esc(e.nombre) + "» (tipo de entrega, paso 1).</p>" : ""; }

  /* Devuelve true si atendió el cambio */
  function onChange(t, S) {
    if (t.name === "entrega") { S.b.entrega = t.value; M.msg = ""; return true; }
    if (t.id === "copiar" && t.value) {
      var o = copiar(S.b, t.value, S.contratos), cv = ciclo(S.b.ciclo);
      M.msg = alerta("success", "Copiamos la configuración de <strong>" + esc(o.nro) + "</strong>. Revisá cada paso antes de guardar.") +
        (S.b.entrega && !compatible(S.b.ciclo, S.b.entrega) ? alerta("caution", "El ciclo copiado («" + esc(cv ? cv.nombre : "") + "») no corresponde a «" + esc(texto(S.b)) + "»: en «Servicio» te proponemos uno que sí.") : "");
      return true;
    }
    return false;
  }

  /* Solo para capturas (ojos): ?esc=p1|p2|p4|edit|intro5 con #demo arma la escena sin clics */
  if (typeof window !== "undefined") window.addEventListener("load", function () {
    var m = /[?&]esc=(\w+)/.exec(location.search), U = g.ABM_UI; if (!m || !U) return;
    var e = m[1], S = U.S;
    if (e === "intro5") { var st = document.createElement("style"); st.textContent = ".intro *{animation:none!important;transition:none!important}.intro .tarjeta .ic svg .t{stroke-dashoffset:0!important}"; document.head.appendChild(st); if (g.ABM_INTRO) g.ABM_INTRO.verIntro(4); return; }
    if (e === "edit") { U.iniciar("edicion", "4000100231"); return; }
    if (e !== "p1" && e !== "p2" && e !== "p4") return;
    U.iniciar("alta"); S.b.nro = "4000100504"; S.b.entrega = "sucursal"; onChange({ id: "copiar", value: "4000100502" }, S);
    if (e === "p2") U.irPaso(2);
    else if (e === "p4") { var a = advertencias(S.b)[0]; if (a && a.fix) S.b.ciclo = a.fix.ciclo; U.irPaso(4); }
    else U.render();
  });

  g.ABM_ENT = { ENTREGAS: ENTREGAS, CICLO_ENTREGA: CICLO_ENTREGA, compatible: compatible, ciclosPara: ciclosPara, ciclosVisibles: ciclosVisibles, notaCiclos: notaCiclos, texto: texto,
    faltantes: faltantes, advertencias: advertencias, origenes: origenes, copiar: copiar, vPaso1: vPaso1, chip: chip, onChange: onChange, reset: reset };
})(typeof window !== "undefined" ? window : globalThis);
