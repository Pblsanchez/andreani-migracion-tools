/* ==TORRE== Torre de control de las automatizaciones (T-041, D-217) · v0.2.1 (E5b: semáforo a la hora del estado)
   Lee torre/estado.json (repo privado, con la clave del Seguimiento) o, en la prueba, estado-demo.json.
   Lógica pura arriba (se prueba con node), interfaz abajo. Sin dependencias. */
(function (raiz) {
  "use strict";

  /* ---------------- lógica pura ---------------- */
  var OFFSET_ART = -3; // Argentina, sin horario de verano
  function horaART(iso) { var d = new Date(iso); return new Date(d.getTime() + OFFSET_ART * 3600000); }
  function minutos(a, b) { return Math.round((new Date(b) - new Date(a)) / 60000); }

  // ¿La automatización debería estar corriendo en este momento? (horario hábil del esperado)
  function enHorario(esp, ahoraISO) {
    if (!esp || esp.tipo === "evento") return false;
    var t = horaART(ahoraISO), dia = t.getUTCDay(), h = t.getUTCHours() + t.getUTCMinutes() / 60;
    var dias = esp.dias || [1, 2, 3, 4, 5];
    if (dias.indexOf(dia) < 0) return false;
    if (esp.tipo === "cada") return h >= esp.desde && h < esp.hasta;
    if (esp.tipo === "horas") return true;
    return false;
  }

  // Minutos de tolerancia antes de marcar «se pasó el horario».
  function tolerancia(esp) {
    if (!esp) return Infinity;
    if (esp.tipo === "cada") return esp.min * 2 + 5;
    return 30;
  }

  // ¿Falta una corrida que ya tendría que haber pasado? (solo para corridas a hora fija)
  function faltaHoraFija(a, ahoraISO) {
    var esp = a.esperado;
    if (!esp || esp.tipo !== "horas" || !enHorario(esp, ahoraISO)) return null;
    var t = horaART(ahoraISO), ahoraMin = t.getUTCHours() * 60 + t.getUTCMinutes();
    var ult = a.ultima && a.ultima.inicio ? horaART(a.ultima.inicio) : null;
    for (var i = esp.horas.length - 1; i >= 0; i--) {
      var p = esp.horas[i].split(":"), m = +p[0] * 60 + +p[1];
      if (ahoraMin < m + 30) continue; // todavía no venció
      var hoy = ult && ult.toISOString().slice(0, 10) === t.toISOString().slice(0, 10);
      var ultMin = hoy ? ult.getUTCHours() * 60 + ult.getUTCMinutes() : -1;
      if (ultMin < m - 5) return esp.horas[i];
      return null;
    }
    return null;
  }

  // Semáforo: rojo > amarillo > verde; gris si no hay dato o está fuera de horario sin corridas esperadas.
  function semaforo(a, ahoraISO) {
    var u = a.ultima || {};
    if (!u.inicio) return { color: "gris", motivo: "Sin corridas registradas" };
    if (u.estado_flujo === "Failed" || u.resultado_agente === "fallo")
      return { color: "rojo", motivo: u.estado_flujo === "Failed" ? "La última corrida del flujo falló" : "El agente no pudo completar la última corrida" };
    var esp = a.esperado;
    if (esp && esp.tipo === "cada" && enHorario(esp, ahoraISO) && minutos(u.inicio, ahoraISO) > tolerancia(esp))
      return { color: "amarillo", motivo: "Sin corridas hace " + minutos(u.inicio, ahoraISO) + " min (esperado cada " + esp.min + " min)" };
    var falta = faltaHoraFija(a, ahoraISO);
    if (falta) return { color: "amarillo", motivo: "No corrió a las " + falta };
    if (esp && esp.tipo === "horas" && u.inicio) {
      var t = horaART(u.inicio), m = t.getUTCHours() * 60 + t.getUTCMinutes();
      var fuera = esp.horas.every(function (h) { var p = h.split(":"); return Math.abs(m - (+p[0] * 60 + +p[1])) > 20; });
      if (fuera) return { color: "amarillo", motivo: "Corrió fuera de horario (" + hhmm(u.inicio) + ", esperado " + esp.horas.join(" y ") + ")" };
    }
    if (u.resultado_agente === "con-avisos") return { color: "amarillo", motivo: "Terminó con avisos" };
    if (u.resultado_agente === "sin-dato") return { color: "verde", motivo: "El flujo corrió bien (el agente no dejó resultado)" };
    return { color: "verde", motivo: "Funcionando" };
  }

  function hhmm(iso) { var t = horaART(iso); return pad(t.getUTCHours()) + ":" + pad(t.getUTCMinutes()); }
  function ddmm(f) { var p = f.split("-"); return p[2] + "/" + p[1]; }
  function pl(n, s, p) { return n + " " + (n === 1 ? s : p); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function resumen(autos, ahoraISO) {
    var r = { verde: 0, amarillo: 0, rojo: 0, gris: 0 };
    autos.forEach(function (a) { r[semaforo(a, ahoraISO).color]++; });
    return r;
  }

  function efectividad(p) { var t = (p.ok || 0) + (p.errores || 0); return t ? Math.round((p.ok / t) * 1000) / 10 : null; }

  function casosOrdenados(casos, filtroProc) {
    return casos.filter(function (c) { return !filtroProc || filtroProc === "todos" || c.proceso === filtroProc; })
      .slice().sort(function (a, b) { return b.dias - a.dias; });
  }

  function nivelEdad(d) { return d >= 10 ? "alta" : d >= 5 ? "media" : "baja"; }

  var LIB = { enHorario: enHorario, tolerancia: tolerancia, semaforo: semaforo, resumen: resumen, efectividad: efectividad,
    casosOrdenados: casosOrdenados, nivelEdad: nivelEdad, hhmm: hhmm, faltaHoraFija: faltaHoraFija };
  if (typeof module !== "undefined" && module.exports) { module.exports = LIB; return; }
  raiz.TORRE_LIB = LIB;

  /* ---------------- interfaz ---------------- */
  var doc = raiz.document, $ = function (id) { return doc.getElementById(id); };
  var E = null, AHORA = null, st = { vista: "hoy", proc: "todos", color: "todos" };
  var ETQ = { verde: "Funcionando", amarillo: "Atención", rojo: "Falló", gris: "Sin dato" };
  var RUTA_ESTADO = "https://api.github.com/repos/Pblsanchez/andreani-migracion-datos/contents/torre/estado.json?ref=main";
  var PROC = { alta: "Alta de contratos", cds: "Carga masiva CDS", tablero: "Tablero", transversal: "Transversal" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function cargar() {
    if (raiz.TORRE_FUENTE === "demo") return fetch("estado-demo.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.json(); });
    var tk = raiz.SEG_GH && raiz.SEG_GH.leerClave && raiz.SEG_GH.leerClave();
    if (!tk) return Promise.reject({ sinClave: true });
    return new raiz.SEG_GH.Cliente(tk).get(RUTA_ESTADO, true).then(function (t) { return JSON.parse(t); });
  }

  function kpis() {
    var r = resumen(E.automatizaciones, AHORA), p = (E.productividad || {}).dia_anterior, ef = p ? efectividad(p) : null;
    var lista = [
      ["" + r.verde + "/" + E.automatizaciones.length, "funcionando"],
      ["" + (r.amarillo + r.rojo), "necesitan atención"],
      [E.casos ? "" + E.casos.length : "—", "casos trabados"],
      [ef == null ? "—" : String(ef).replace(".", ",") + " %", "efectividad día anterior"],
      [hhmm(E.generado), "última actualización"]
    ];
    $("tc-kpis").innerHTML = lista.map(function (k) { return '<div class="tc-kpi"><b>' + esc(k[0]) + "</b><span>" + esc(k[1]) + "</span></div>"; }).join("");
    var b = $("tc-banner"), peor = r.rojo ? "rojo" : r.amarillo ? "amarillo" : "verde";
    b.className = "tc-banner tc-" + peor;
    b.innerHTML = peor === "verde" ? "<b>Todo en orden.</b> Las " + E.automatizaciones.length + " automatizaciones están corriendo como se espera."
      : "<b>" + (r.rojo + r.amarillo) + (r.rojo + r.amarillo === 1 ? " automatización necesita" : " automatizaciones necesitan") + " atención.</b> " +
        E.automatizaciones.filter(function (a) { return semaforo(a, AHORA).color !== "verde"; }).map(function (a) { return esc(a.nombre) + ": " + esc(semaforo(a, AHORA).motivo); }).join(" · ");
  }

  function pasaFiltro(a) {
    if (st.proc !== "todos" && a.proceso !== st.proc) return false;
    if (st.color !== "todos" && semaforo(a, AHORA).color !== st.color) return false;
    return true;
  }

  function tira(id) {
    var h = E.historial.filter(function (x) { return x.auto_id === id; }).slice(-14);
    return '<div class="tc-tira" aria-hidden="true">' + h.map(function (x) {
      var c = !x.corridas ? "gris" : x.fallidas ? (x.fallidas >= x.corridas ? "rojo" : "amarillo") : "verde";
      return '<i class="tc-' + c + '" title="' + ddmm(x.fecha) + ": " + x.corridas + " corridas, " + x.fallidas + ' fallidas"></i>';
    }).join("") + "</div>";
  }

  function vistaHoy() {
    var autos = E.automatizaciones.filter(pasaFiltro);
    if (!autos.length) return '<p class="tc-vacio">No hay automatizaciones con este filtro.</p>';
    return '<div class="tc-grid">' + autos.map(function (a) {
      var s = semaforo(a, AHORA), u = a.ultima || {};
      return '<article class="tc-card tc-b-' + s.color + '" id="a-' + esc(a.id) + '">' +
        '<div class="tc-card-cab"><h3>' + esc(a.nombre) + '</h3><span class="tc-estado tc-' + s.color + '"><i></i>' + ETQ[s.color] + "</span></div>" +
        '<p class="tc-motivo">' + esc(s.motivo) + "</p>" +
        '<dl class="tc-dl"><dt>Última corrida</dt><dd>' + (u.inicio ? hhmm(u.inicio) + " · " + (u.fin ? Math.max(1, minutos(u.inicio, u.fin)) + " min" : "en curso") : "—") + "</dd>" +
        "<dt>Esperado</dt><dd>" + esc(a.esperado_txt) + "</dd>" +
        "<dt>Hoy</dt><dd>" + pl(a.hoy.corridas, "corrida", "corridas") + (a.hoy.fallidas ? ' · <b class="tc-txt-rojo">' + pl(a.hoy.fallidas, "fallida", "fallidas") + "</b>" : "") + "</dd>" +
        "<dt>30 días</dt><dd>" + pl(a.d30.corridas, "corrida", "corridas") + " · " + pl(a.d30.fallidas, "fallida", "fallidas") + "</dd></dl>" +
        (u.nota ? '<p class="tc-nota">' + esc(u.nota) + "</p>" : "") +
        '<div class="tc-card-pie">' + tira(a.id) + '<span class="tc-proc">' + esc(PROC[a.proceso] || a.proceso) + "</span></div></article>";
    }).join("") + "</div>";
  }

  function vistaCasos() {
    if (!E.casos) return '<p class="tc-vacio">Los casos trabados se completan con la tarjeta de salud (D3) de la mañana, desde que esté activa la Torre.</p>';
    var cs = casosOrdenados(E.casos, st.proc);
    if (!cs.length) return '<p class="tc-vacio">No hay casos trabados con este filtro. 🎉</p>';
    return '<div class="tc-tabla-c"><table class="tc-tabla"><caption class="tc-sr">Casos trabados, del más viejo al más nuevo</caption>' +
      "<thead><tr><th scope=\"col\">Caso</th><th scope=\"col\">Tipo</th><th scope=\"col\">Desde</th><th scope=\"col\">Días</th><th scope=\"col\">Lo tiene</th><th scope=\"col\">Estado</th></tr></thead><tbody>" +
      cs.map(function (c) {
        return "<tr><td><b>" + esc(c.contrato_o_archivo) + "</b></td><td>" + esc(c.tipo_txt) + "</td><td>" + ddmm(c.desde) + "</td>" +
          '<td><span class="tc-dias tc-edad-' + nivelEdad(c.dias) + '">' + c.dias + "</span></td><td>" + esc(c.quien) + "</td><td>" + esc(c.estado) + "</td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<p class="tc-ley"><span><i class="tc-edad-baja"></i>Menos de 5 días</span><span><i class="tc-edad-media"></i>5 a 9 días</span><span><i class="tc-edad-alta"></i>10 días o más</span></p>';
  }

  function barras(series) {
    var max = Math.max.apply(null, series.map(function (s) { return s.ok + s.errores + s.pendientes; })) || 1;
    var W = 640, H = 220, pie = 28, an = W / series.length, bw = Math.min(48, an * 0.6);
    var svg = '<svg viewBox="0 0 ' + W + " " + (H + pie) + '" role="img" aria-label="Procesados por semana: OK, errores y pendientes">';
    series.forEach(function (s, i) {
      var x = i * an + (an - bw) / 2, y = H, tot = s.ok + s.errores + s.pendientes;
      [["ok", s.ok], ["err", s.errores], ["pen", s.pendientes]].forEach(function (p) {
        var h = (p[1] / max) * (H - 24); y -= h;
        if (h > 0) svg += '<rect class="tc-bar-' + p[0] + '" x="' + x + '" y="' + y + '" width="' + bw + '" height="' + h + '"><title>' + esc(s.etiqueta) + ": " + p[1] + "</title></rect>";
      });
      svg += '<text class="tc-bar-tot" x="' + (x + bw / 2) + '" y="' + (y - 6) + '" text-anchor="middle">' + tot + "</text>";
      svg += '<text class="tc-bar-et" x="' + (x + bw / 2) + '" y="' + (H + 18) + '" text-anchor="middle">' + esc(s.etiqueta) + "</text>";
    });
    return svg + '<line class="tc-eje" x1="0" x2="' + W + '" y1="' + H + '" y2="' + H + '"/></svg>';
  }

  function vistaProd() {
    var P = E.productividad || {};
    if (!P.dia_anterior) return '<p class="tc-aviso">La productividad del día, del mes y el histórico (como en la tarjeta de salud) se completan con la D3 de la mañana, desde que esté activa la Torre. Mientras tanto, los totales que ya se publican por mes:</p>' + tablaMensual(P);
    var d = P.dia_anterior, ef = efectividad(d), m = P.mes, efm = efectividad(m), h = P.historico, efh = efectividad(h);
    function bloque(tit, x, e, extra) {
      return '<div class="tc-pbloque"><h3>' + tit + '</h3><div class="tc-pnums">' +
        '<div><b>' + x.procesados + "</b><span>procesados</span></div>" +
        '<div class="tc-n-ok"><b>' + x.ok + "</b><span>OK</span></div>" +
        '<div class="tc-n-err"><b>' + x.errores + "</b><span>errores</span></div>" +
        '<div class="tc-n-pen"><b>' + (x.pendientes || 0) + "</b><span>pendientes</span></div>" +
        "<div><b>" + (e == null ? "—" : String(e).replace(".", ",") + " %") + "</b><span>efectividad</span></div></div>" + (extra || "") + "</div>";
    }
    return '<div class="tc-pgrid">' +
      bloque("Día hábil anterior · " + ddmm(d.fecha), d, ef) +
      bloque("Mes en curso", m, efm, '<p class="tc-psub">Promedio por día hábil: <b>' + String(m.promedio_dia).replace(".", ",") + "</b> · de los cuales CDS masivo: <b>" + m.cds + "</b></p>") +
      bloque("Histórico desde el 24/11", h, efh, '<p class="tc-psub">De los cuales CDS masivo: <b>' + h.cds + "</b></p>") +
      "</div>" +
      '<section class="tc-panel"><h3>Por semana</h3>' + barras(P.semanas) +
      '<p class="tc-ley"><span><i class="tc-bar-ok"></i>OK</span><span><i class="tc-bar-err"></i>Errores</span><span><i class="tc-bar-pen"></i>Pendientes</span></p></section>';
  }

  function tablaMensual(P) {
    var ms = P.mensual || [];
    if (!ms.length) return "";
    return '<div class="tc-tabla-c"><table class="tc-tabla"><caption class="tc-sr">Totales por mes</caption><thead><tr><th scope="col">Mes</th><th scope="col">Pedidos recibidos</th><th scope="col">Enviados a configurar</th><th scope="col">Cargados</th><th scope="col">Rechazados</th><th scope="col">CDS masivo</th><th scope="col">CDS cargados</th></tr></thead><tbody>' +
      ms.map(function (x) { var p = x.mes.split("-"); return "<tr><td><b>" + p[1] + "/" + p[0] + "</b></td><td>" + x.recibidos + "</td><td>" + x.enviados + "</td><td>" + x.cargados + "</td><td>" + x.rechazados + "</td><td>" + x.cds_procesados + "</td><td>" + x.cds_cargados + "</td></tr>"; }).join("") +
      '</tbody></table></div><p class="tc-psub">Fuente: ' + esc(P.mensual_fuente || "") + ".</p>";
  }

  function vistaHist() {
    var fechas = []; E.historial.forEach(function (x) { if (fechas.indexOf(x.fecha) < 0) fechas.push(x.fecha); });
    fechas.sort();
    var autos = E.automatizaciones.filter(pasaFiltro);
    var idx = {}; E.historial.forEach(function (x) { idx[x.auto_id + "|" + x.fecha] = x; });
    return '<div class="tc-panel"><div class="tc-heat" style="--cols:' + fechas.length + '">' +
      '<span></span>' + fechas.map(function (f, i) { return '<span class="tc-hf">' + (i % 5 === 0 || i === fechas.length - 1 ? ddmm(f) : "") + "</span>"; }).join("") +
      autos.map(function (a) {
        return '<span class="tc-hn">' + esc(a.nombre) + "</span>" + fechas.map(function (f) {
          var x = idx[a.id + "|" + f], c = !x || !x.corridas ? "gris" : x.fallidas ? (x.fallidas >= x.corridas ? "rojo" : "amarillo") : "verde";
          var t = ddmm(f) + " · " + a.nombre + ": " + (x ? x.corridas + " corridas, " + x.fallidas + " fallidas" : "sin corridas");
          return '<i class="tc-' + c + '" title="' + esc(t) + '" aria-label="' + esc(t) + '"></i>';
        }).join("");
      }).join("") + "</div>" +
      '<p class="tc-ley"><span><i class="tc-verde"></i>Todo OK</span><span><i class="tc-amarillo"></i>Alguna fallida</span><span><i class="tc-rojo"></i>Todas fallidas</span><span><i class="tc-gris"></i>Sin corridas (fin de semana o no tocaba)</span></p></div>';
  }

  function chips() {
    var procs = ["todos"].concat(Object.keys(PROC));
    $("tc-procs").innerHTML = procs.map(function (p) {
      return '<button type="button" class="tc-chip" data-proc="' + p + '" aria-pressed="' + (st.proc === p) + '">' + (p === "todos" ? "Todos" : PROC[p]) + "</button>";
    }).join("");
    var cols = ["todos", "rojo", "amarillo", "verde"];
    $("tc-colores").innerHTML = cols.map(function (c) {
      return '<button type="button" class="tc-chip" data-color="' + c + '" aria-pressed="' + (st.color === c) + '">' + (c === "todos" ? "Todos" : '<i class="tc-pt tc-' + c + '"></i>' + ETQ[c]) + "</button>";
    }).join("");
    $("tc-f-estado").hidden = st.vista === "casos" || st.vista === "prod";
    $("tc-f-proc").hidden = st.vista === "prod";
  }

  function pintar() {
    kpis(); chips();
    doc.querySelectorAll(".tc-vistas button").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.vista === st.vista)); });
    var v = { hoy: vistaHoy, casos: vistaCasos, prod: vistaProd, hist: vistaHist }[st.vista];
    $("tc-vista").innerHTML = v();
    $("tc-version").textContent = "Torre de control v0.2.1 · semáforo a la hora del estado, generado " + ddmm(E.generado.slice(0, 10)) + " " + hhmm(E.generado) + " por " + E.por + (raiz.TORRE_FUENTE === "demo" ? " · DATOS DE PRUEBA" : "") + (E.nota ? " · " + E.nota : "");
  }

  function iniciar() {
    var h = (raiz.location.hash || "").replace("#", ""); if (["hoy", "casos", "prod", "hist"].indexOf(h) >= 0) st.vista = h;
    doc.addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.vista) { st.vista = b.dataset.vista; history.replaceState(null, "", "#" + st.vista); pintar(); }
      else if (b.dataset.proc) { st.proc = b.dataset.proc; pintar(); }
      else if (b.dataset.color) { st.color = b.dataset.color; pintar(); }
    });
    cargar().then(function (j) {
      E = j; AHORA = raiz.TORRE_AHORA || E.generado || new Date().toISOString();
      E.automatizaciones.forEach(function (a) { // el ciclo que generó el estado es la última corrida de la Torre
        if (a.id === "t041" && E.generado && (!a.ultima || !a.ultima.inicio || a.ultima.inicio < E.generado))
          a.ultima = { inicio: E.generado, fin: E.generado, estado_flujo: "Succeeded", resultado_agente: "ok", nota: (a.ultima && a.ultima.nota) || "" };
      });
      $("tc-estado").hidden = true; $("tc-app").hidden = false; pintar();
    }).catch(function (e) {
      var a = $("tc-estado"); a.className = "tc-aviso tc-aviso--error";
      a.innerHTML = e && e.sinClave ? 'La Torre de control es privada. Entrá primero al <a class="tc-btn" href="../seguimiento/">Seguimiento</a> con tu clave y volvé.' : "No se pudo leer el estado de la Torre: " + esc((e && e.message) || "error desconocido") + " Probá de nuevo en un rato.";
    });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})(typeof window !== "undefined" ? window : this);
