/* Tablero del proyecto Migración Integra → DMS v0.3 (T-036; v0.3: quién actualizó, actualizado_por). Lee datos.json (mismo directorio) y arma
   Resumen · Frentes (con filtros) · Próximos pasos · Historial. Sin dependencias. Todo el texto se inserta con textContent.
   Para actualizar el tablero alcanza con editar datos.json (lo hace el agente a partir de cada reunión). */
(function (g) {
  "use strict";
  var ESTADOS = { "finalizado": "Finalizado", "en-curso": "En curso", "pendiente": "Pendiente", "a-confirmar": "A confirmar", "en-pausa": "En pausa", "bloqueado": "Bloqueado" };
  var TIPOS = { "migracion": "Migración", "estandarizacion": "Estandarización en paralelo" };
  var PASO = { "vencido": "Vencido", "pronto": "Vence pronto", "abierto": "Abierto", "sin-fecha": "Sin fecha", "a-confirmar": "A confirmar", "hecho": "Hecho" };
  var DIAS_PRONTO = 7;

  /* ---------- funciones puras (se prueban con node) ---------- */
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function fecha(s) { var p = String(s || "").split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : ""; }
  function dias(desde, hasta) { return Math.round((Date.parse(hasta + "T00:00:00Z") - Date.parse(desde + "T00:00:00Z")) / 864e5); }
  /* Estado de un paso según la fecha de hoy (AAAA-MM-DD) */
  function estadoPaso(p, hoy) {
    if (p.estado === "hecho") return "hecho";
    if (p.estado === "a-confirmar") return "a-confirmar";
    if (!p.vence) return "sin-fecha";
    var n = dias(hoy, p.vence);
    return n < 0 ? "vencido" : (n <= DIAS_PRONTO ? "pronto" : "abierto");
  }
  var ORDEN_PASO = { "vencido": 0, "pronto": 1, "a-confirmar": 2, "abierto": 3, "sin-fecha": 4, "hecho": 5 };
  function pasos(d, hoy) {
    var r = [];
    (d.frentes || []).forEach(function (f) { (f.pasos || []).forEach(function (p) { r.push({ p: p, f: f, e: estadoPaso(p, hoy) }); }); });
    return r.sort(function (a, b) { return (ORDEN_PASO[a.e] - ORDEN_PASO[b.e]) || String(a.p.vence || "9").localeCompare(String(b.p.vence || "9")); });
  }
  function contar(d, hoy) {
    var c = { total: 0, finalizado: 0, "en-curso": 0, otros: 0, vencidos: 0, paralelo: 0 };
    (d.frentes || []).forEach(function (f) {
      if (f.tipo === "estandarizacion") { c.paralelo++; return; }
      c.total++;
      if (f.estado === "finalizado") c.finalizado++; else if (f.estado === "en-curso") c["en-curso"]++; else c.otros++;
    });
    pasos(d, hoy).forEach(function (x) { if (x.e === "vencido") c.vencidos++; });
    return c;
  }
  function responsables(f) {
    var s = {}; (f.involucrados || []).forEach(function (q) { s[q] = 1; });
    (f.pasos || []).forEach(function (p) { (p.quien || []).forEach(function (q) { s[q] = 1; }); });
    return Object.keys(s);
  }
  function filtrar(frentes, flt) {
    return frentes.filter(function (f) {
      if (flt.estado && f.estado !== flt.estado) return false;
      if (flt.tipo && f.tipo !== flt.tipo) return false;
      if (flt.quien && responsables(f).indexOf(flt.quien) < 0) return false;
      return true;
    });
  }
  /* El paso más urgente de un frente (o null si no tiene pasos abiertos). Lo «a confirmar» va último: no es un compromiso. */
  var ORDEN_PROX = { "vencido": 0, "pronto": 1, "abierto": 2, "sin-fecha": 3, "a-confirmar": 4, "hecho": 5 };
  function proximoPaso(f, hoy) {
    var r = (f.pasos || []).map(function (p) { return { p: p, e: estadoPaso(p, hoy) }; }).filter(function (x) { return x.e !== "hecho"; });
    r.sort(function (a, b) { return (ORDEN_PROX[a.e] - ORDEN_PROX[b.e]) || String(a.p.vence || "9").localeCompare(String(b.p.vence || "9")); });
    return r[0] || null;
  }
  /* Columnas del resumen: En curso · Finalizados · Otros de migración (solo si hay) · Estandarización en paralelo.
     Dentro de cada columna, primero lo más urgente (por el próximo paso). */
  function columnas(d, hoy) {
    var fs = d.frentes || [];
    var urg = function (f) { var x = proximoPaso(f, hoy); return x ? ORDEN_PROX[x.e] * 1e9 + Number(String(x.p.vence || "99999999").replace(/-/g, "")) : 9e9; };
    var ord = function (l) { return l.slice().sort(function (a, b) { return urg(a) - urg(b); }); };
    var mig = fs.filter(function (f) { return f.tipo !== "estandarizacion"; });
    return [
      { clase: "en-curso", titulo: "En curso", frentes: ord(mig.filter(function (f) { return f.estado === "en-curso"; })) },
      { clase: "finalizado", titulo: "Finalizados", frentes: mig.filter(function (f) { return f.estado === "finalizado"; }) },
      { clase: "otros", titulo: "En pausa, bloqueados o a confirmar", opcional: true, frentes: ord(mig.filter(function (f) { return f.estado !== "en-curso" && f.estado !== "finalizado"; })) },
      { clase: "paralelo", titulo: "Estandarización en paralelo", nota: "No condiciona la migración", frentes: ord(fs.filter(function (f) { return f.tipo === "estandarizacion"; })) }
    ];
  }
  var LIB = { fecha: fecha, dias: dias, estadoPaso: estadoPaso, pasos: pasos, contar: contar, responsables: responsables, filtrar: filtrar, iso: iso, proximoPaso: proximoPaso, columnas: columnas };
  if (typeof module !== "undefined" && module.exports) { module.exports = LIB; return; }
  var doc = g.document; if (!doc) return;

  /* ---------- interfaz ---------- */
  var D = null, HOY = iso(g.PM_HOY ? new Date(g.PM_HOY) : new Date()), FLT = { estado: "", tipo: "", quien: "" };
  function $(id) { return doc.getElementById(id); }
  function el(tag, attrs, hijos) {
    var n = doc.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { if (attrs[k] != null) n.setAttribute(k, attrs[k]); });
    (hijos || []).forEach(function (h) { if (h != null) n.appendChild(typeof h === "string" ? doc.createTextNode(h) : h); });
    return n;
  }
  function nombre(q) { return (D.personas && D.personas[q]) || q; }
  function chipEstado(clase, texto) { return el("span", { "class": "pm-est " + clase }, [texto]); }
  function iniciales(lista) {
    return el("span", { "class": "pm-iniciales" }, lista.map(function (q) { return el("span", { "class": "pm-ini", title: nombre(q) }, [q, el("span", { "class": "sr" }, [" (" + nombre(q) + ")"])]); }));
  }
  function nombres(lista) { return lista.map(nombre).join(", "); }
  /* v0.3: quién hizo la última actualización (sigla de personas) */
  function porQuien(q) { return q ? " por " + nombre(q) : ""; }

  function resumen() {
    var c = contar(D, HOY);
    $("pm-general").textContent = D.proyecto.estado_general || "";
    var meta = $("pm-meta"); meta.textContent = "";
    [[c.total, "frentes de migración"], [c.finalizado, "finalizados"], [c["en-curso"], "en curso"], [c.paralelo, "iniciativas en paralelo"]].forEach(function (x) {
      meta.appendChild(el("span", null, [el("strong", null, [String(x[0])]), x[1]]));
    });
    /* Tablero por columnas: cada contador encabeza los frentes de su grupo (D-193) */
    var box = $("pm-columnas"); box.textContent = "";
    columnas(D, HOY).forEach(function (col) {
      if (!col.frentes.length && col.opcional) return;
      var lista = el("ul", { "class": "pm-col-lista", "aria-label": col.titulo }, col.frentes.map(function (f) {
        var prox = proximoPaso(f, HOY), pie = null;
        if (prox) pie = el("span", { "class": "pm-mini-pie" }, [chipEstado(prox.e, PASO[prox.e]), el("small", null, [prox.p.vence ? "Próximo paso: " + fecha(prox.p.vence) : "Próximo paso sin fecha"])]);
        else pie = el("span", { "class": "pm-mini-pie" }, [el("small", null, [f.estado === "finalizado" ? "Cerrado el " + fecha(f.actualizado) + porQuien(f.actualizado_por) : "Sin próximos pasos definidos"])]);
        return el("li", null, [el("a", { "class": "pm-mini", href: "#f-" + f.id }, [el("b", null, [f.nombre]), pie])]);
      }));
      box.appendChild(el("section", { "class": "pm-col " + col.clase, "aria-label": col.titulo }, [
        el("div", { "class": "pm-col-cab" }, [el("strong", null, [String(col.frentes.length)]), el("span", null, [col.titulo]), col.nota ? el("small", null, [col.nota]) : null]),
        col.frentes.length ? lista : el("p", { "class": "pm-col-vacia" }, ["Ninguno por ahora."])
      ]));
    });
  }

  function filtros() {
    function chips(id, campo, opciones) {
      var box = $(id); box.textContent = "";
      [["", "Todos"]].concat(opciones).forEach(function (o) {
        var n = D.frentes.filter(function (f) { return !o[0] || f[campo] === o[0]; }).length;
        if (o[0] && !n) return;
        var b = el("button", { type: "button", "class": "chip", "aria-pressed": FLT[campo] === o[0] ? "true" : "false" }, [o[1], el("span", { "class": "n" }, [String(n)])]);
        b.addEventListener("click", function () { FLT[campo] = o[0]; filtros(); frentes(); });
        box.appendChild(b);
      });
    }
    chips("pm-f-estado", "estado", Object.keys(ESTADOS).map(function (k) { return [k, ESTADOS[k]]; }));
    chips("pm-f-tipo", "tipo", Object.keys(TIPOS).map(function (k) { return [k, TIPOS[k]]; }));
    var sel = $("pm-f-quien");
    if (!sel.options.length) {
      var todos = {}; D.frentes.forEach(function (f) { responsables(f).forEach(function (q) { todos[q] = 1; }); });
      sel.appendChild(el("option", { value: "" }, ["Todos"]));
      Object.keys(todos).sort(function (a, b) { return nombre(a).localeCompare(nombre(b)); }).forEach(function (q) { sel.appendChild(el("option", { value: q }, [nombre(q)])); });
      sel.addEventListener("change", function () { FLT.quien = sel.value; frentes(); });
    }
  }

  function tarjeta(f) {
    var hijos = [
      el("div", { "class": "pm-card-top" }, [el("h4", { id: "f-" + f.id + "-t" }, [f.nombre]), chipEstado(f.estado, ESTADOS[f.estado] || f.estado)]),
      el("p", null, [f.resumen || ""])
    ];
    if (f.acuerdo) hijos.push(el("p", { "class": "pm-acuerdo" }, [el("b", null, ["Acordado: "]), f.acuerdo]));
    if ((f.pasos || []).length) {
      hijos.push(el("ul", { "class": "pm-pasos", "aria-label": "Próximos pasos de " + f.nombre }, f.pasos.map(function (p) {
        var e = estadoPaso(p, HOY);
        return el("li", null, [chipEstado(e, PASO[e]), el("span", null, [p.que, el("small", null, [nombres(p.quien || []) + (p.vence ? " · vence " + fecha(p.vence) : "")])])]);
      })));
    }
    if (f.enlace && /^https:\/\//.test(f.enlace.url)) hijos.push(el("p", null, [el("a", { href: f.enlace.url, target: "_blank", rel: "noopener" }, [f.enlace.texto])]));
    var inv = f.involucrados || [];
    hijos.push(el("div", { "class": "pm-pie" }, [inv.length ? iniciales(inv) : el("span", null, ["Sin responsables asignados"]), el("span", null, ["Actualizado el " + fecha(f.actualizado) + porQuien(f.actualizado_por)])]));
    return el("li", null, [el("article", { "class": "pm-card " + f.estado, id: "f-" + f.id, "aria-labelledby": "f-" + f.id + "-t" }, hijos)]);
  }

  function frentes() {
    var box = $("pm-lista-frentes"); box.textContent = "";
    var lista = filtrar(D.frentes, FLT);
    if (!lista.length) { box.appendChild(el("p", { "class": "pm-vacio" }, ["No hay frentes con esos filtros."])); return; }
    Object.keys(TIPOS).forEach(function (t) {
      var fs = lista.filter(function (f) { return f.tipo === t; });
      if (!fs.length) return;
      box.appendChild(el("section", { "class": "pm-grupo", "aria-label": TIPOS[t] }, [
        el("h3", null, [TIPOS[t], el("small", null, [fs.length + (fs.length === 1 ? " frente" : " frentes")])]),
        el("ul", { "class": "pm-cards" }, fs.map(tarjeta))]));
    });
  }

  function tablaPasos() {
    var tb = $("pm-tabla-pasos").tBodies[0]; tb.textContent = "";
    var ps = pasos(D, HOY).filter(function (x) { return x.e !== "hecho"; });
    if (!ps.length) { tb.appendChild(el("tr", null, [el("td", { colspan: "5" }, ["No hay próximos pasos abiertos."])])); return; }
    ps.forEach(function (x) {
      var n = x.p.vence ? dias(HOY, x.p.vence) : null;
      var rel = n == null ? "" : (n < 0 ? "hace " + (-n) + (n === -1 ? " día" : " días") : (n === 0 ? "hoy" : "en " + n + (n === 1 ? " día" : " días")));
      tb.appendChild(el("tr", null, [
        el("td", null, [chipEstado(x.e, PASO[x.e])]),
        el("td", null, [x.p.que]),
        el("td", null, [el("a", { href: "#f-" + x.f.id }, [x.f.nombre])]),
        el("td", null, [nombres(x.p.quien || [])]),
        el("td", { "class": "pm-fecha" }, x.p.vence ? [fecha(x.p.vence), el("small", null, [rel])] : ["—"])
      ]));
    });
  }

  function historial() {
    var ol = $("pm-timeline"); ol.textContent = "";
    var porId = {}; D.frentes.forEach(function (f) { porId[f.id] = f; });
    (D.reuniones || []).slice().sort(function (a, b) { return b.fecha.localeCompare(a.fecha); }).forEach(function (r) {
      ol.appendChild(el("li", null, [
        el("time", { datetime: r.fecha }, [fecha(r.fecha)]),
        el("b", null, [r.titulo]),
        r.fuente ? el("span", { "class": "pm-fuente" }, ["Fuente: " + r.fuente + (r.por ? " · cargado por " + nombre(r.por) : "")]) : null,
        el("ul", null, (r.cambios || []).map(function (c) {
          var f = porId[c.frente];
          return el("li", null, f ? [el("a", { href: "#f-" + f.id }, [f.nombre]), ": " + c.texto] : [c.texto]);
        }))
      ]));
    });
  }

  function personas() {
    var ul = $("pm-lista-personas"); ul.textContent = "";
    Object.keys(D.personas || {}).forEach(function (q) { ul.appendChild(el("li", null, [el("span", { "class": "pm-ini", "aria-hidden": "true" }, [q]), D.personas[q]])); });
  }

  function mostrar(d) {
    D = d;
    if (d.proyecto.bajada) $("pm-bajada").textContent = d.proyecto.bajada;
    $("pm-actualizado").textContent = "actualizado el " + fecha(d.proyecto.actualizado);
    $("pm-fuentes").textContent = d.proyecto.fuentes ? "Fuentes: " + d.proyecto.fuentes : "";
    resumen(); filtros(); frentes(); tablaPasos(); historial(); personas();
    ["pm-resumen", "pm-frentes", "pm-pasos", "pm-historial", "pm-personas"].forEach(function (id) { $(id).hidden = false; });
    $("pm-estado").hidden = true;
    if (g.location.hash && /^#[\w-]+$/.test(g.location.hash)) {
      setTimeout(function () { var t = doc.querySelector(g.location.hash); if (t && t.scrollIntoView) t.scrollIntoView(); }, 300);
    }
  }
  function error(t) { var e = $("pm-estado"); e.textContent = "No se pudo cargar el tablero: " + t; e.className = "pm-aviso pm-error"; e.hidden = false; }

  function iniciar() {
    $("pm-imprimir").addEventListener("click", function () { g.print(); });
    if (g.PM_DATOS) { mostrar(g.PM_DATOS); return; }
    g.fetch("datos.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { if (!r.ok) throw new Error("respuesta " + r.status); return r.json(); })
      .then(mostrar)
      .catch(function (e) { error(e && e.message ? e.message : "error desconocido"); });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})(typeof window !== "undefined" ? window : this);
