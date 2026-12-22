/* Mapa de soluciones · estados en vivo desde la Torre de control (T-041 E5b, D-217) · v1.0
   Lee torre/estado.json del repo privado (misma clave del Seguimiento) y pinta el punto de estado de cada
   pieza del mapa que tiene una automatización asociada (campo pieza_mapa). El semáforo es el mismo de la
   Torre (torre/torre.js v0.2): si se cambia allá, cambiarlo acá. Si no hay clave o falla la lectura, el mapa
   queda con sus estados fijos, sin aviso. El semáforo se evalúa a la hora en que la Torre generó el estado
   («generado»), no a la hora actual: el estado se actualiza cada 2 h y, si no, la D1 saldría «sin corridas». */
(function () {
  "use strict";
  var RUTA = "https://api.github.com/repos/Pblsanchez/andreani-migracion-datos/contents/torre/estado.json?ref=main";
  var PIEZA_EXTRA = { t041: "a-torre" }; // automatizaciones sin pieza_mapa en estado.json
  var CLASE = { verde: "ok", amarillo: "revision", rojo: "problema" };
  var TXT = { verde: "funcionando", amarillo: "atención", rojo: "falló" };

  /* ---- semáforo (copia de torre.js v0.2) ---- */
  function horaART(iso) { return new Date(new Date(iso).getTime() - 3 * 3600000); }
  function minutos(a, b) { return Math.round((new Date(b) - new Date(a)) / 60000); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function hhmm(iso) { var t = horaART(iso); return pad(t.getUTCHours()) + ":" + pad(t.getUTCMinutes()); }
  function enHorario(esp, ahora) {
    if (!esp || esp.tipo === "evento") return false;
    var t = horaART(ahora), h = t.getUTCHours() + t.getUTCMinutes() / 60;
    if ((esp.dias || [1, 2, 3, 4, 5]).indexOf(t.getUTCDay()) < 0) return false;
    if (esp.tipo === "cada") return h >= esp.desde && h < esp.hasta;
    return esp.tipo === "horas";
  }
  function faltaHoraFija(a, ahora) {
    var esp = a.esperado;
    if (!esp || esp.tipo !== "horas" || !enHorario(esp, ahora)) return null;
    var t = horaART(ahora), am = t.getUTCHours() * 60 + t.getUTCMinutes();
    var ult = a.ultima && a.ultima.inicio ? horaART(a.ultima.inicio) : null;
    for (var i = esp.horas.length - 1; i >= 0; i--) {
      var p = esp.horas[i].split(":"), m = +p[0] * 60 + +p[1];
      if (am < m + 30) continue;
      var hoy = ult && ult.toISOString().slice(0, 10) === t.toISOString().slice(0, 10);
      return (hoy ? ult.getUTCHours() * 60 + ult.getUTCMinutes() : -1) < m - 5 ? esp.horas[i] : null;
    }
    return null;
  }
  function semaforo(a, ahora) {
    var u = a.ultima || {}, esp = a.esperado;
    if (!u.inicio) return { color: "gris", motivo: "Sin corridas registradas" };
    if (u.estado_flujo === "Failed" || u.resultado_agente === "fallo") return { color: "rojo", motivo: "La última corrida falló" };
    if (esp && esp.tipo === "cada" && enHorario(esp, ahora) && minutos(u.inicio, ahora) > esp.min * 2 + 5)
      return { color: "amarillo", motivo: "Sin corridas hace " + minutos(u.inicio, ahora) + " min" };
    var f = faltaHoraFija(a, ahora);
    if (f) return { color: "amarillo", motivo: "No corrió a las " + f };
    if (u.resultado_agente === "con-avisos") return { color: "amarillo", motivo: "Terminó con avisos" };
    return { color: "verde", motivo: "Funcionando" };
  }

  /* ---- pintar ---- */
  function pintar(E, M, ahora) {
    var n = 0, porId = {};
    M.datos.nodos.forEach(function (x) { porId[x.id] = x; });
    (E.automatizaciones || []).forEach(function (a) {
      if (a.id === "t041" && E.generado && (!a.ultima || !a.ultima.inicio || a.ultima.inicio < E.generado))
        a.ultima = { inicio: E.generado, fin: E.generado, estado_flujo: "Succeeded", resultado_agente: "ok" }; // el ciclo que escribió el estado
      var id = a.pieza_mapa || PIEZA_EXTRA[a.id], nodo = id && porId[id];
      if (!nodo || nodo.estado === "pausa") return;
      var s = semaforo(a, ahora); if (!CLASE[s.color]) return;
      var det = "En vivo (Torre de control): " + TXT[s.color] + " · " + s.motivo +
        (a.ultima && a.ultima.inicio ? " · última corrida " + hhmm(a.ultima.inicio) : "") + ".";
      if (nodo.detalleFijo == null) nodo.detalleFijo = nodo.detalle || "";
      nodo.estado = CLASE[s.color];
      nodo.detalle = det + (nodo.detalleFijo ? " " + nodo.detalleFijo : "");
      n++;
      var card = document.querySelector('.mv-card[data-id="' + id + '"]'); if (!card) return;
      var est = card.querySelector(".mv-est");
      if (est) { est.className = "mv-est " + CLASE[s.color]; est.title = det; }
      var pie = card.querySelector(".mv-card-pie");
      if (pie && !card.querySelector(".mv-vivo")) {
        var v = document.createElement("span"); v.className = "mv-vivo mv-vivo--" + s.color; v.textContent = "En vivo"; v.title = det;
        pie.insertBefore(v, pie.firstChild);
      }
    });
    var ver = document.getElementById("mv-version");
    if (ver && n) ver.textContent += " · " + n + " estados en vivo de la Torre (" + hhmm(E.generado) + ")";
    return n;
  }

  function estilos() {
    var s = document.createElement("style");
    s.textContent = ".mv-vivo{font:500 11px/16px Roboto,sans-serif;border-radius:99px;padding:0 8px;border:1px solid}" +
      ".mv-vivo--verde{background:#ddf3ea;color:#1f7e5a;border-color:#1f7e5a}" +
      ".mv-vivo--amarillo{background:#fdefe9;color:#a5441a;border-color:#e86427}" +
      ".mv-vivo--rojo{background:#fbe8e9;color:#b0141a;border-color:#b0141a}";
    document.head.appendChild(s);
  }

  function arrancar() {
    var clave = window.SEG_GH && SEG_GH.leerClave && SEG_GH.leerClave();
    if (!clave || window.MAPA_DEMO) return;
    var lectura = new SEG_GH.Cliente(clave).get(RUTA, true).then(function (t) { return JSON.parse(t); });
    var intentos = 0;
    (function esperar() {
      if (window.MAPA_V1 && document.querySelector(".mv-card")) {
        lectura.then(function (E) { estilos(); pintar(E, window.MAPA_V1, E.generado || new Date().toISOString()); }, function () { /* sin Torre: estados fijos */ });
      } else if (intentos++ < 150) setTimeout(esperar, 200);
    })();
  }
  window.MAPA_VIVO = { semaforo: semaforo, pintar: pintar };
  if (typeof document !== "undefined" && document.readyState === "loading") document.addEventListener("DOMContentLoaded", arrancar);
  else if (typeof document !== "undefined") arrancar();
})();
