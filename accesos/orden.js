/* ==ORDEN== Centro de accesos · ordenar arrastrando (T-043, D-221) · v0.1
   Lógica pura del orden personal (sin interfaz). El orden vive en el repo privado
   andreani-migracion-datos/accesos/orden.json y una copia en localStorage (andreani.accesos.orden.v1):
   {"version":1,"actualizado":"ISO","diario":[ids],"grupos":{"<grupo>":[ids]},"fijados":[ids]}
   Reglas: «Todos los días» tiene como máximo 8; un acceso solo puede ir a «Todos los días» o a SU grupo
   (no se cambia de grupo); ids desconocidos se ignoran; accesos nuevos del inventario van al final de su bloque. */
(function (g) {
  "use strict";
  var MAX_DIARIO = 8, LS_ORDEN = "andreani.accesos.orden.v1";

  function lista(d) { return d && Array.isArray(d.accesos) ? d.accesos : []; }
  function idsUnicos(v, ok) {
    var vis = {};
    return (Array.isArray(v) ? v : []).filter(function (i) {
      if (typeof i !== "string" || vis[i] || (ok && !ok[i])) return false;
      vis[i] = 1; return true;
    });
  }
  /* Limpia un orden leído de un archivo o del navegador. Devuelve null si no sirve. */
  function validar(o) {
    if (!o || typeof o !== "object" || o.version !== 1) return null;
    var gr = {};
    if (o.grupos && typeof o.grupos === "object" && !Array.isArray(o.grupos))
      Object.keys(o.grupos).forEach(function (k) { gr[k] = idsUnicos(o.grupos[k]); });
    var di = idsUnicos(o.diario);
    var enDi = {}; di.forEach(function (i) { enDi[i] = 1; });
    Object.keys(gr).forEach(function (k) { gr[k] = gr[k].filter(function (i) { return !enDi[i]; }); });
    return { version: 1, actualizado: typeof o.actualizado === "string" ? o.actualizado : "",
      diario: di.slice(0, MAX_DIARIO), grupos: gr, fijados: idsUnicos(o.fijados) };
  }
  /* Orden «de fábrica»: el que sale del inventario (diario en orden del archivo; grupos por visitas30). */
  function original(d, fijados) {
    var acc = lista(d), gr = {};
    ((d && d.grupos) || []).forEach(function (x) { if (x.id !== "diario") gr[x.id] = []; });
    var di = acc.filter(function (a) { return a.diario; }).map(function (a) { return a.id; }).slice(0, MAX_DIARIO);
    var enDi = {}; di.forEach(function (i) { enDi[i] = 1; });
    acc.map(function (a, i) { return [a, i]; })
      .filter(function (p) { return !enDi[p[0].id]; })
      .sort(function (p, q) { return ((q[0].visitas30 || 0) - (p[0].visitas30 || 0)) || (p[1] - q[1]); })
      .forEach(function (p) { var k = p[0].grupo; if (!gr[k]) gr[k] = []; gr[k].push(p[0].id); });
    return { version: 1, actualizado: "", diario: di,
      grupos: gr, fijados: idsUnicos(fijados) };
  }
  /* Combina el orden guardado con el inventario actual: ids que ya no existen afuera,
     accesos nuevos al final de su bloque (diario si el inventario lo marca y hay lugar). */
  function reconciliar(d, o) {
    var base = original(d, o ? o.fijados : []);
    o = validar(o);
    if (!o) return base;
    var acc = lista(d), porId = {}; acc.forEach(function (a) { porId[a.id] = a; });
    var conocido = {}; o.diario.forEach(function (i) { conocido[i] = 1; });
    Object.keys(o.grupos).forEach(function (k) { o.grupos[k].forEach(function (i) { conocido[i] = 1; }); });
    var diario = o.diario.filter(function (i) { return porId[i]; });
    var enDi = {}; diario.forEach(function (i) { enDi[i] = 1; });
    var gr = {};
    Object.keys(base.grupos).forEach(function (k) {
      var guard = (o.grupos[k] || []).filter(function (i) { return porId[i] && porId[i].grupo === k && !enDi[i]; });
      var ya = {}; guard.forEach(function (i) { ya[i] = 1; });
      /* lo que el inventario tiene en este grupo y el guardado no ubicó en ningún lado */
      var delGrupo = base.diario.concat(base.grupos[k]).filter(function (i) { return porId[i].grupo === k; });
      delGrupo.forEach(function (i) {
        if (ya[i] || enDi[i]) return;
        if (!conocido[i] && porId[i].diario && diario.length < MAX_DIARIO) { diario.push(i); enDi[i] = 1; return; }
        guard.push(i); ya[i] = 1;
      });
      /* un id conocido que estaba en otro grupo (cambió de grupo en el inventario) también entra acá */
      gr[k] = guard;
    });
    return { version: 1, actualizado: o.actualizado, diario: diario, grupos: gr,
      fijados: o.fijados.filter(function (i) { return porId[i]; }) };
  }
  /* Aplica el orden al inventario: devuelve una copia con «diario» marcado según el orden,
     los accesos en el orden pedido y _pos (posición dentro de su bloque) para que centro.js lo respete. */
  function aplicar(d, o) {
    var r = reconciliar(d, o), porId = {};
    lista(d).forEach(function (a) { porId[a.id] = a; });
    var out = [];
    r.diario.forEach(function (i, k) { var a = Object.assign({}, porId[i], { diario: true, _pos: k }); out.push(a); });
    Object.keys(r.grupos).forEach(function (gk) {
      r.grupos[gk].forEach(function (i, k) { out.push(Object.assign({}, porId[i], { diario: false, _pos: k })); });
    });
    var copia = Object.assign({}, d, { accesos: out });
    return { datos: copia, orden: r };
  }
  function clonar(o) { return JSON.parse(JSON.stringify(o)); }
  function donde(o, id) {
    var k = o.diario.indexOf(id); if (k >= 0) return { lista: "diario", i: k };
    k = o.fijados.indexOf(id);
    var gs = Object.keys(o.grupos);
    for (var j = 0; j < gs.length; j++) { var p = o.grupos[gs[j]].indexOf(id); if (p >= 0) return { lista: gs[j], i: p }; }
    return null;
  }
  function arr(o, nom) { return nom === "diario" ? o.diario : nom === "fijados" ? o.fijados : o.grupos[nom]; }
  /* Mueve un acceso. destino: "diario", "fijados" o el id de SU grupo; indice: posición final (se recorta).
     Devuelve {orden, cambio, aviso, salio} sin tocar el original. */
  function mover(d, o, id, destino, indice) {
    var porId = {}; lista(d).forEach(function (a) { porId[a.id] = a; });
    var n = clonar(o), a = porId[id];
    if (!a) return { orden: o, cambio: false, aviso: "Ese acceso ya no está en el inventario." };
    if (destino === "fijados") {
      var fi = n.fijados.indexOf(id); if (fi < 0) return { orden: o, cambio: false, aviso: "Primero fijalo con el pin." };
      n.fijados.splice(fi, 1); n.fijados.splice(Math.max(0, Math.min(indice, n.fijados.length)), 0, id);
      return { orden: n, cambio: fi !== n.fijados.indexOf(id), aviso: "" };
    }
    if (destino !== "diario" && destino !== a.grupo) return { orden: o, cambio: false, aviso: a.nombre + " solo puede ir a «Todos los días» o a su grupo." };
    var ori = donde(n, id);
    if (!ori || ori.lista === "fijados") return { orden: o, cambio: false, aviso: "No encontré " + a.nombre + " en el orden." };
    if (!n.grupos[a.grupo]) n.grupos[a.grupo] = [];
    var salio = null;
    arr(n, ori.lista).splice(ori.i, 1);
    var dest = arr(n, destino);
    var pos = Math.max(0, Math.min(indice == null ? dest.length : indice, dest.length));
    if (destino === "diario" && ori.lista !== "diario" && dest.length >= MAX_DIARIO) {
      /* lleno: intercambio con el que está en esa posición (o el último) */
      var k = Math.min(pos, dest.length - 1);
      salio = dest.splice(k, 1)[0];
      var gs = porId[salio].grupo; if (!n.grupos[gs]) n.grupos[gs] = [];
      var vuelta = gs === a.grupo ? ori.i : n.grupos[gs].length;
      n.grupos[gs].splice(Math.min(vuelta, n.grupos[gs].length), 0, salio);
      pos = k;
    }
    dest.splice(pos, 0, id);
    var cambio = JSON.stringify(n) !== JSON.stringify(o);
    var aviso = !cambio ? "" : destino === "diario" && ori.lista !== "diario"
      ? a.nombre + " entra a «Todos los días» en el lugar " + (pos + 1) + (salio ? "; " + porId[salio].nombre + " vuelve a su grupo" : "") + "."
      : ori.lista === "diario" && destino !== "diario" ? a.nombre + " sale de «Todos los días» y vuelve a su grupo."
      : a.nombre + " pasa al lugar " + (pos + 1) + ".";
    return { orden: n, cambio: cambio, aviso: aviso, salio: salio };
  }
  /* Teclado: un paso arriba/abajo dentro de su lista (delta -1 o +1). */
  function paso(d, o, id, delta) {
    var w = donde(o, id); if (!w) return { orden: o, cambio: false, aviso: "" };
    var nuevo = w.i + delta, l = arr(o, w.lista);
    if (nuevo < 0 || nuevo >= l.length) return { orden: o, cambio: false, aviso: "Ya está " + (delta < 0 ? "primero." : "último.") };
    if (w.lista === "fijados") return mover(d, o, id, "fijados", nuevo);
    return mover(d, o, id, w.lista, nuevo);
  }
  /* Teclado: entrar o salir de «Todos los días» (entra al final; si está lleno, cambia por el último). */
  function alternarDiario(d, o, id) {
    var w = donde(o, id), porId = {}; lista(d).forEach(function (a) { porId[a.id] = a; });
    if (!w || !porId[id]) return { orden: o, cambio: false, aviso: "" };
    if (w.lista === "diario") return mover(d, o, id, porId[id].grupo, 0);
    return mover(d, o, id, "diario", o.diario.length);
  }
  /* ¿Es igual al de fábrica? (para mostrar «Volver al orden original» solo si hace falta) */
  function esOriginal(d, o) {
    var a = original(d, o.fijados), b = reconciliar(d, o);
    return JSON.stringify([a.diario, a.grupos]) === JSON.stringify([b.diario, b.grupos]);
  }
  function aArchivo(o, ahoraIso) {
    return { version: 1, actualizado: ahoraIso || new Date().toISOString(), diario: o.diario.slice(), grupos: clonar(o.grupos), fijados: o.fijados.slice() };
  }

  var LIB = { MAX_DIARIO: MAX_DIARIO, LS_ORDEN: LS_ORDEN, validar: validar, original: original, reconciliar: reconciliar,
    aplicar: aplicar, mover: mover, paso: paso, alternarDiario: alternarDiario, esOriginal: esOriginal, aArchivo: aArchivo, donde: donde };
  if (typeof module !== "undefined" && module.exports) { module.exports = LIB; return; }
  g.ACC_ORDEN = LIB;
})(typeof window !== "undefined" ? window : this);
