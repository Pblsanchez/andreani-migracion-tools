/* ==RD== Tu día · página de detalle del resumen diario (T-039, D-211, D-212) · v1.1
   Lee del repo privado andreani-migracion-datos con la clave de cada navegador (D-035). Sin datos en este archivo.
   Lógica pura arriba (se prueba en node), DOM abajo. Sobre portal.css + rd.css. */
var RD = (function () {
  "use strict";
  var CFG = { owner: "Pblsanchez", repo: "andreani-migracion-datos", rama: "main", dir: "resumen-diario", estado: "resumen-diario/estado.json" };
  var API = "https://api.github.com/repos/" + CFG.owner + "/" + CFG.repo;
  var LS_TOKEN = "andreani.matriz-envios.github.token";
  var TIPOS = [["tema", "Temas"], ["reunion", "Reuniones"], ["mail", "Mails"], ["teams", "Teams"], ["compromiso", "Compromisos"], ["proyecto", "Proyectos"]];
  var ESTADOS = [["pend", "Pendientes"], ["todos", "Todos"], ["resuelto", "Resueltos"], ["desestimado", "Desestimados"]];
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function b64aTexto(b) { var bin = atob(String(b || "").replace(/\s/g, "")); var u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new TextDecoder("utf-8").decode(u); }
  function textoAb64(t) { var u = new TextEncoder().encode(t), s = ""; for (var i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function fechaLarga(f) { var p = String(f).split("-"); if (p.length !== 3) return String(f); var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); return DIAS[d.getUTCDay()] + " " + p[2] + "/" + p[1]; }
  /* «hoy 09:30», «16/12 15:58» o «23/12» (hora de Buenos Aires, como viene en el JSON) */
  function cuandoTxt(c, hoy) {
    if (!c) return "";
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}:\d{2}))?/.exec(c); if (!m) return String(c);
    var dia = m[1] + "-" + m[2] + "-" + m[3], dd = m[3] + "/" + m[2];
    if (dia === hoy) return m[4] ? "hoy " + m[4] : "hoy";
    return m[4] ? dd + " " + m[4] : dd;
  }
  /* ISO con zona (lo que guarda la página) → «AAAA-MM-DDTHH:MM» en Buenos Aires (UTC−3) */
  function isoABA(iso) { var d = new Date(iso); if (isNaN(d)) return ""; return new Date(d.getTime() - 3 * 3600e3).toISOString().slice(0, 16); }
  function iniciales(p) {
    var w = String(p || "").replace(/\(.*?\)/g, " ").trim().split(/\s+/).filter(function (x) { return /\w/.test(x); });
    if (!w.length) return "?";
    return (w[0].charAt(0) + (w.length > 1 ? w[w.length - 1].charAt(0) : "")).toUpperCase();
  }
  function fechasDeListado(l) {
    return (Array.isArray(l) ? l : []).map(function (x) { return x && x.name; })
      .filter(function (n) { return /^\d{4}-\d{2}-\d{2}\.json$/.test(n || ""); })
      .map(function (n) { return n.slice(0, 10); }).sort().reverse();
  }
  function estadoDe(id, est) { var e = est && est.items && est.items[id]; return e && (e.estado === "resuelto" || e.estado === "desestimado") ? e.estado : ""; }
  function personas(items) {
    var s = {}; (items || []).forEach(function (i) { if (i.persona && i.tipo !== "proyecto") s[i.persona] = 1; });
    return Object.keys(s).sort(function (a, b) { return a.localeCompare(b, "es"); });
  }
  function hayTipos(f) { return !!f.tipos && Object.keys(f.tipos).some(function (k) { return f.tipos[k]; }); }
  /* f = {tipos:{tipo:true}, persona:"", estado:"pend|todos|resuelto|desestimado", texto:""}
     recien = ids marcados en esta visita: siguen a la vista (tachados, con «Deshacer») aunque el filtro sea «Pendientes» */
  function filtrar(items, est, f, recien, sinEstado) {
    var tx = (f.texto || "").trim().toLowerCase(), conTipo = hayTipos(f);
    return (items || []).filter(function (i) {
      if (conTipo && !f.tipos[i.tipo]) return false;
      if (f.persona && i.persona !== f.persona) return false;
      if (!sinEstado) {
        var e = estadoDe(i.id, est);
        if (f.estado === "pend" && e && !(recien && recien[i.id])) return false;
        if ((f.estado === "resuelto" || f.estado === "desestimado") && e !== f.estado) return false;
      }
      if (tx && [i.persona, i.titulo, i.detalle].join(" ").toLowerCase().indexOf(tx) < 0) return false;
      return true;
    });
  }
  /* Cantidad de ids distintos por estado, con los demás filtros aplicados (para los chips) */
  function contarEstados(items, est, f) {
    var v = filtrar(items, est, f, null, true), vistos = {}, c = { pend: 0, todos: 0, resuelto: 0, desestimado: 0 };
    v.forEach(function (i) { if (vistos[i.id]) return; vistos[i.id] = 1; c.todos++; var e = estadoDe(i.id, est); c[e || "pend"]++; });
    return c;
  }
  /* Contadores en vivo: lo pendiente del día (sin resueltos ni desestimados) */
  function contar(items, est) {
    var c = { temas: 0, mails: 0, teams: 0, reuniones: 0, tuyos: 0, te_deben: 0, cerrados: 0, total: 0 }, vistos = {};
    (items || []).forEach(function (i) {
      if (!vistos[i.id] && !i.cancelada) { vistos[i.id] = 1; c.total++; if (estadoDe(i.id, est)) c.cerrados++; }
      if (estadoDe(i.id, est)) return;
      if (i.tipo === "tema") c.temas++; else if (i.tipo === "mail") c.mails++; else if (i.tipo === "teams") c.teams++;
      else if (i.tipo === "reunion" && !i.cancelada) c.reuniones++;
      else if (i.tipo === "compromiso") { if (i.lado === "te_deben") c.te_deben++; else c.tuyos++; }
    });
    return c;
  }
  function marcar(est, id, estado, ahora) {
    var n = { version: (est && est.version) || 1, items: {} };
    Object.keys((est && est.items) || {}).forEach(function (k) { n.items[k] = est.items[k]; });
    if (estado) n.items[id] = { estado: estado, el: ahora || new Date().toISOString() }; else delete n.items[id];
    return n;
  }

  /* ---- HTML (cadenas, testeables) ---- */
  /* Tarjeta de un ítem. Siempre en columna: arriba quién, después qué, abajo las acciones (nunca al costado del texto). */
  function itemHtml(i, est, hoy, modo) {
    var e = estadoDe(i.id, est), lado = "", badges = "", meta = [];
    if (modo === "tema") lado = '<span class="rd-prio" aria-label="Prioridad ' + esc(i.prioridad) + '">' + esc(i.prioridad) + "</span>";
    else if (modo === "agenda") {
      var h = /T(\d{2}:\d{2})/.exec(i.cuando || "");
      lado = '<span class="rd-hora">' + (h ? h[1] : "—") + (i.fin ? "<small>" + esc(i.fin) + "</small>" : "") + "</span>";
    } else if (modo === "proyecto") lado = '<span class="rd-tarea">' + esc(i.persona) + "</span>";
    else lado = '<span class="rd-ini" aria-hidden="true">' + esc(iniciales(i.persona)) + "</span>";
    if (e === "resuelto") badges += '<span class="badge b-ok">✓ Resuelto</span>';
    if (e === "desestimado") badges += '<span class="badge b-repo">Desestimado</span>';
    if (i.cancelada) badges += '<span class="badge b-repo">Cancelada</span>';
    if (/⚠️|sin confirmar/i.test(i.detalle || "")) badges += '<span class="badge b-beta">Revisar</span>';
    if (/^Sin respuesta/i.test(i.detalle || "")) badges += '<span class="badge b-proto">Sin respuesta</span>';
    if (modo !== "agenda" && modo !== "proyecto" && i.cuando) meta.push(cuandoTxt(i.cuando, hoy));
    if (e && est.items[i.id].el) meta.push((e === "resuelto" ? "resuelto " : "desestimado ") + cuandoTxt(isoABA(est.items[i.id].el), hoy));
    var quien = modo === "proyecto" ? "" : esc(i.persona || "");
    var det = i.detalle && i.detalle !== "Cancelada" && !/^Sin respuesta$/i.test(i.detalle) ? '<p class="rd-it-det">' + esc(String(i.detalle).replace(/^⚠️\s*/, "")) + "</p>" : "";
    var acc = '<div class="rd-acc">';
    if (i.link) acc += '<a class="rd-b rd-b-ghost" href="' + esc(i.link) + '" target="_blank" rel="noopener">Abrir ↗<span class="sr"> ' + esc(i.titulo) + "</span></a>";
    if (e) acc += '<button type="button" class="rd-b rd-b-sec" data-acc="deshacer" data-id="' + esc(i.id) + '">↺ Deshacer</button>';
    else acc += '<button type="button" class="rd-b rd-b-ok" data-acc="resuelto" data-id="' + esc(i.id) + '">✓ Resuelto</button><button type="button" class="rd-b rd-b-ghost" data-acc="desestimado" data-id="' + esc(i.id) + '">Desestimar</button>';
    acc += "</div>";
    return '<li class="rd-it rd-' + modo + (e ? " cerrado" : "") + '" data-id="' + esc(i.id) + '">' +
      '<div class="rd-it-top">' + lado + '<div class="rd-it-quien">' + (quien ? "<b>" + quien + "</b>" : "") + (meta.length ? "<small>" + esc(meta.join(" · ")) + "</small>" : "") + "</div>" +
      (badges ? '<div class="badges">' + badges + "</div>" : "") + "</div>" +
      '<p class="rd-it-tit">' + esc(i.titulo) + "</p>" + det + acc + "</li>";
  }
  function lista(items, est, hoy, modo, vacio, clase) {
    if (!items.length) return '<p class="rd-nada">' + esc(vacio || "Nada para mostrar con estos filtros.") + "</p>";
    return '<ul class="rd-lista' + (clase ? " " + clase : "") + '">' + items.map(function (i) { return itemHtml(i, est, hoy, modo); }).join("") + "</ul>";
  }
  /* Columna tipo tablero: cabecera con el número grande y la lista debajo */
  function columna(clase, n, titulo, sub, cuerpo) {
    return '<div class="rd-col ' + clase + '"><div class="rd-col-cab"><strong>' + esc(n) + "</strong><span>" + esc(titulo) + "</span><small>" + esc(sub) + "</small></div>" + cuerpo + "</div>";
  }
  function porTipo(v, t) { return v.filter(function (i) { return i.tipo === t; }); }
  function ordCuando(a, b) { return String(a.cuando || "").localeCompare(String(b.cuando || "")); }
  function pendientes(l, est) { return l.filter(function (i) { return !estadoDe(i.id, est) && !i.cancelada; }).length; }

  /* Devuelve el HTML de cada sección (null = la sección no va con el filtro de tipo) */
  function secciones(dia, est, f, recien) {
    var hoy = dia.fecha, v = filtrar(dia.items, est, f, recien), conTipo = hayTipos(f), s = {};
    var va = function (t) { return !conTipo || !!f.tipos[t]; };
    var limpio = f.estado === "pend" && !f.persona && !f.texto;
    if (va("tema")) {
      var temas = porTipo(v, "tema").sort(function (a, b) { return (+a.prioridad || 99) - (+b.prioridad || 99); });
      s.temas = lista(temas, est, hoy, "tema", limpio ? "✅ Nada urgente: arrancá por tus prioridades." : "", "rd-temas");
    }
    if (va("reunion")) {
      var ag = porTipo(v, "reunion").sort(ordCuando), dias = [], porDia = {};
      ag.forEach(function (i) { var d = String(i.cuando || "").slice(0, 10); if (!porDia[d]) { porDia[d] = []; dias.push(d); } porDia[d].push(i); });
      s.agenda = dias.length ? '<div class="rd-dias">' + dias.map(function (d) {
        return columna(d === hoy ? "hoy" : "otro", porDia[d].length, d === hoy ? "Hoy" : fechaLarga(d).replace(/^\S/, function (c) { return c.toUpperCase(); }),
          d === hoy ? fechaLarga(d) : "próximo día hábil", lista(porDia[d], est, hoy, "agenda"));
      }).join("") + "</div>" : lista([], est, hoy, "agenda");
    }
    if (va("mail") || va("teams")) {
      var cols = "";
      if (va("mail")) { var ma = porTipo(v, "mail").sort(ordCuando).reverse(); cols += columna("mail", pendientes(ma, est), "📧 Mails directos", "sin resolver", lista(ma, est, hoy, "bandeja", "Nada.")); }
      if (va("teams")) { var te = porTipo(v, "teams").sort(ordCuando).reverse(); cols += columna("teams", pendientes(te, est), "💬 Teams", "sin responder", lista(te, est, hoy, "bandeja", "Nada.")); }
      s.bandeja = '<div class="rd-cols">' + cols + "</div>";
    }
    if (va("compromiso")) {
      var comp = porTipo(v, "compromiso").sort(ordCuando);
      var tu = comp.filter(function (i) { return i.lado !== "te_deben"; }), deb = comp.filter(function (i) { return i.lado === "te_deben"; });
      s.compromisos = '<div class="rd-cols">' + columna("tuyos", pendientes(tu, est), "Tuyos", "lo que prometiste", lista(tu, est, hoy, "bandeja", "Nada.")) +
        columna("deben", pendientes(deb, est), "Te deben", "lo que te prometieron", lista(deb, est, hoy, "bandeja", "Nada.")) + "</div>";
    }
    if (va("proyecto")) {
      var proy = porTipo(v, "proyecto"), G = [["vence", "⏰ Vence", "en los próximos días"], ["ok", "✅ Esperan tu OK", "en revisión con vos"], ["otros", "⏳ Esperando a otros", "o en pausa"]];
      s.proyectos = '<div class="rd-cols rd-cols3">' + G.map(function (g) {
        var l = proy.filter(function (i) { return (i.grupo || "otros") === g[0]; });
        return columna(g[0], pendientes(l, est), g[1], g[2], lista(l, est, hoy, "proyecto", "Nada."));
      }).join("") + "</div>" +
        '<p class="rd-nota">' + (dia.en_curso_tuyas ? "+" + esc(dia.en_curso_tuyas) + " tareas en curso a tu cargo. " : "") + (dia.alta ? "🤖 Alta automática · " + esc(dia.alta) + "." : "") + "</p>";
    }
    return s;
  }
  function heroMetaHtml(dia, est) {
    var c = contar(dia.items, est);
    var k = [[c.temas, "temas a revisar"], [c.mails, "mails directos"], [c.teams, "Teams sin responder"], [c.reuniones, "reuniones"], [c.tuyos + " · " + c.te_deben, "tuyos · te deben"]];
    var pct = c.total ? Math.round(c.cerrados * 100 / c.total) : 0;
    return '<div class="hero-meta rd-meta">' + k.map(function (x) { return "<div><strong>" + esc(x[0]) + "</strong>" + esc(x[1]) + "</div>"; }).join("") + "</div>" +
      '<div class="rd-avance" role="img" aria-label="' + c.cerrados + " de " + c.total + ' ítems cerrados"><div class="rd-avance-txt"><b>' + c.cerrados + " de " + c.total + "</b> cerrados hoy</div>" +
      '<div class="rd-barra"><span style="width:' + pct + '%"></span></div></div>';
  }
  function chipsHtml(lista, activo, cuentas, attr) {
    return lista.map(function (t) {
      var on = typeof activo === "function" ? activo(t[0]) : activo === t[0];
      return '<button type="button" class="chip" ' + attr + '="' + t[0] + '" aria-pressed="' + (on ? "true" : "false") + '">' + esc(t[1]) + (cuentas && cuentas[t[0]] != null ? '<span class="n">' + cuentas[t[0]] + "</span>" : "") + "</button>";
    }).join("");
  }

  /* ---- GitHub ---- */
  function mensajeError(status) {
    if (status === 401) return "La clave de GitHub no es válida o venció. Generá una nueva y conectala de nuevo.";
    if (status === 404) return "La clave no tiene acceso a " + CFG.owner + "/" + CFG.repo + " o el archivo no existe. Sumá ese repositorio a la clave (Repository access).";
    if (status === 403) return "GitHub no dejó hacer la operación: la clave necesita «Contents» (Read and write para marcar) sobre " + CFG.repo + ".";
    if (status === 409 || status === 422) return "Se guardó otro cambio al mismo tiempo. Probá de nuevo.";
    if (status === 429) return "GitHub limitó las consultas por un rato. Probá de nuevo en unos minutos.";
    if (status === 0) return "No se pudo llegar a GitHub. Revisá la conexión.";
    return "GitHub respondió con error " + status + ".";
  }
  function Cliente(token, fetchFn) { this.token = token; this.f = fetchFn || function (u, o) { return fetch(u, o); }; }
  Cliente.prototype.pedir = function (metodo, ruta, cuerpo, crudo) {
    var h = { Accept: crudo ? "application/vnd.github.raw" : "application/vnd.github+json", Authorization: "Bearer " + this.token };
    var o = { method: metodo, headers: h, cache: "no-store" };
    if (cuerpo) { h["Content-Type"] = "application/json"; o.body = JSON.stringify(cuerpo); }
    return this.f(API + ruta, o).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) { var e = new Error(mensajeError(r.status)); e.status = r.status; throw e; }
        if (crudo) return t; try { return t ? JSON.parse(t) : null; } catch (x) { return null; }
      });
    }, function () { var e = new Error(mensajeError(0)); e.status = 0; throw e; });
  };
  function rutaC(p) { return "/contents/" + p.split("/").map(encodeURIComponent).join("/"); }
  Cliente.prototype.fechas = function () { return this.pedir("GET", rutaC(CFG.dir) + "?ref=" + CFG.rama).then(fechasDeListado); };
  Cliente.prototype.dia = function (f) { return this.pedir("GET", rutaC(CFG.dir + "/" + f + ".json") + "?ref=" + CFG.rama, null, true).then(function (t) { return JSON.parse(t); }); };
  Cliente.prototype.estado = function () {
    return this.pedir("GET", rutaC(CFG.estado) + "?ref=" + CFG.rama).then(function (r) {
      var e; try { e = JSON.parse(b64aTexto(r.content)); } catch (x) { e = null; }
      if (!e || typeof e.items !== "object" || !e.items) e = { version: 1, items: {} };
      return { est: e, sha: r.sha };
    }, function (e) { if (e.status === 404) return { est: { version: 1, items: {} }, sha: null }; throw e; });
  };
  /* Lee el último estado (por si cambió en otra pestaña), aplica el cambio y guarda; si chocó (409/422), reintenta una vez */
  Cliente.prototype.cambiar = function (id, estado, intento) {
    var self = this;
    return self.estado().then(function (x) {
      var n = marcar(x.est, id, estado);
      var c = { message: "resumen-diario: " + (estado || "deshace") + " " + id + " (T-039, página)", content: textoAb64(JSON.stringify(n, null, 1) + "\n"), branch: CFG.rama };
      if (x.sha) c.sha = x.sha;
      return self.pedir("PUT", rutaC(CFG.estado), c).then(function () { return n; });
    }).catch(function (e) { if ((e.status === 409 || e.status === 422) && !intento) return self.cambiar(id, estado, 1); throw e; });
  };

  return { CFG: CFG, LS_TOKEN: LS_TOKEN, TIPOS: TIPOS, ESTADOS: ESTADOS, esc: esc, fechaLarga: fechaLarga, cuandoTxt: cuandoTxt, isoABA: isoABA, iniciales: iniciales,
    fechasDeListado: fechasDeListado, estadoDe: estadoDe, personas: personas, filtrar: filtrar, contarEstados: contarEstados, contar: contar, marcar: marcar,
    itemHtml: itemHtml, secciones: secciones, heroMetaHtml: heroMetaHtml, chipsHtml: chipsHtml, Cliente: Cliente, mensajeError: mensajeError, b64aTexto: b64aTexto, textoAb64: textoAb64 };
})();

/* ---- DOM ---- */
(function () {
  "use strict";
  if (typeof document === "undefined" || !document.getElementById("rd-main")) return;
  var $ = function (id) { return document.getElementById(id); };
  var SECS = ["temas", "agenda", "bandeja", "compromisos", "proyectos"];
  var S = { cli: null, fechas: [], dia: null, est: { version: 1, items: {} }, recien: {}, f: { tipos: {}, persona: "", estado: "pend", texto: "" }, ocupado: false, ultimo: null };
  function token() { try { return localStorage.getItem(RD.LS_TOKEN); } catch (e) { return null; } }
  function aviso(txt, tipo) { var a = $("rd-aviso"); a.hidden = !txt; a.className = "rd-aviso " + (tipo || "error"); a.textContent = txt || ""; }
  var tt;
  function toast(t, conDeshacer) {
    var e = $("rd-toast");
    e.innerHTML = '<span>' + RD.esc(t) + "</span>" + (conDeshacer ? '<button type="button" id="rd-toast-des">↺ Deshacer</button>' : "");
    e.classList.add("ver"); clearTimeout(tt); tt = setTimeout(function () { e.classList.remove("ver"); }, conDeshacer ? 8000 : 4000);
  }
  function verClave(msg) {
    SECS.concat(["filtros"]).forEach(function (s) { $("rd-" + s).hidden = true; });
    $("rd-clave").hidden = false; $("rd-meta").innerHTML = ""; aviso(msg || "", "error");
  }
  function pintar() {
    if (!S.dia) return;
    var fl = RD.fechaLarga(S.dia.fecha);
    $("rd-eyebrow").textContent = "Resumen diario · " + fl;
    document.title = "Tu día · " + fl;
    var gen = String(S.dia.generado || ""), hora = /T(\d{2}:\d{2})/.exec(gen);
    $("rd-bajada").textContent = "Mails, Teams, reuniones, compromisos y proyectos del " + fl + (hora ? ", armado a las " + hora[1] : "") + ". Marcá lo que vayas resolviendo: no vuelve en la tarjeta de mañana.";
    $("rd-meta").innerHTML = RD.heroMetaHtml(S.dia, S.est);
    $("rd-f-estado").innerHTML = RD.chipsHtml(RD.ESTADOS, S.f.estado, RD.contarEstados(S.dia.items, S.est, S.f), "data-estado");
    var sec = RD.secciones(S.dia, S.est, S.f, S.recien);
    SECS.forEach(function (k) { var el = $("rd-" + k); el.hidden = sec[k] == null; if (sec[k] != null) $("rd-" + k + "-c").innerHTML = sec[k]; });
    $("rd-pie").textContent = (S.dia.fuera ? "Fuera del resumen: " + S.dia.fuera + ". " : "") + "Generado: " + gen.replace("T", " ").slice(0, 16) + ".";
  }
  function pintarFiltros() {
    var ps = RD.personas(S.dia.items);
    if (S.f.persona && ps.indexOf(S.f.persona) < 0) S.f.persona = "";
    $("rd-persona").innerHTML = '<option value="">Todas</option>' + ps.map(function (p) { return "<option" + (p === S.f.persona ? " selected" : "") + ">" + RD.esc(p) + "</option>"; }).join("");
    var cuentas = {}; S.dia.items.forEach(function (i) { cuentas[i.tipo] = (cuentas[i.tipo] || 0) + 1; });
    $("rd-f-tipo").innerHTML = RD.chipsHtml(RD.TIPOS.filter(function (t) { return cuentas[t[0]]; }), function (t) { return !!S.f.tipos[t]; }, cuentas, "data-tipo");
  }
  function cargarDia(f) {
    aviso("Cargando " + RD.fechaLarga(f) + "…", "info");
    return Promise.all([S.cli.dia(f), S.cli.estado()]).then(function (r) {
      S.dia = r[0]; S.est = r[1].est; S.recien = {}; aviso("");
      if (location.hash !== "#" + f) history.replaceState(null, "", location.pathname + "#" + f);
      $("rd-fecha").value = f; $("rd-filtros").hidden = false;
      pintarFiltros(); pintar();
    }).catch(function (e) { if (e.status === 401) { verClave(e.message); return; } aviso(e.message); });
  }
  function arrancar() {
    var t = token(); if (!t) { verClave(); return; }
    S.cli = new RD.Cliente(t); $("rd-clave").hidden = true;
    aviso("Buscando los días guardados…", "info");
    S.cli.fechas().then(function (fs) {
      S.fechas = fs;
      if (!fs.length) { aviso("Todavía no hay días guardados.", "info"); return; }
      $("rd-fecha").innerHTML = fs.map(function (f) { return '<option value="' + f + '">' + RD.esc(RD.fechaLarga(f)) + "</option>"; }).join("");
      var pedido = (location.hash || "").replace("#", "").replace(/^d=/, "");
      var q = /[?&]d=(\d{4}-\d{2}-\d{2})/.exec(location.search); if (q) pedido = q[1];
      if (pedido && fs.indexOf(pedido) < 0) toast("No hay resumen guardado del " + pedido + ": te muestro el último.");
      return cargarDia(fs.indexOf(pedido) >= 0 ? pedido : fs[0]);
    }).catch(function (e) { if (e.status === 401) { verClave(e.message); return; } aviso(e.message); });
  }
  function cambiar(id, estado) {
    if (S.ocupado) return; S.ocupado = true;
    Array.prototype.forEach.call(document.querySelectorAll("button[data-acc]"), function (x) { if (x.getAttribute("data-id") === id) x.disabled = true; });
    var antes = RD.estadoDe(id, S.est);
    S.cli.cambiar(id, estado).then(function (n) {
      S.est = n; S.recien[id] = 1; S.ultimo = estado ? { id: id, antes: antes } : null; pintar();
      toast(estado === "resuelto" ? "Marcado como resuelto." : estado === "desestimado" ? "Desestimado." : "Volvió a pendiente.", !!estado);
    }).catch(function (e) { aviso(e.message); pintar(); }).then(function () { S.ocupado = false; });
  }
  document.body.classList.add("js");
  $("rd-f-clave").addEventListener("submit", function (ev) {
    ev.preventDefault(); var v = $("rd-in-clave").value.trim(); if (!v) return;
    try { localStorage.setItem(RD.LS_TOKEN, v); } catch (e) { aviso("El navegador no dejó guardar la clave."); return; }
    $("rd-in-clave").value = ""; arrancar();
  });
  $("rd-salir").addEventListener("click", function () { try { localStorage.removeItem(RD.LS_TOKEN); } catch (e) { /* nada */ } S.cli = null; S.dia = null; verClave("Clave desconectada de este navegador (también deja de funcionar en la Matriz y el Seguimiento hasta que la vuelvas a conectar)."); });
  $("rd-fecha").addEventListener("change", function () { cargarDia(this.value); });
  $("rd-persona").addEventListener("change", function () { S.f.persona = this.value; pintar(); });
  $("rd-buscar").addEventListener("input", function () { S.f.texto = this.value; pintar(); });
  $("rd-f-estado").addEventListener("click", function (ev) { var b = ev.target.closest("[data-estado]"); if (!b) return; S.f.estado = b.getAttribute("data-estado"); S.recien = {}; pintar(); });
  $("rd-f-tipo").addEventListener("click", function (ev) {
    var b = ev.target.closest("[data-tipo]"); if (!b) return;
    var t = b.getAttribute("data-tipo"); S.f.tipos[t] = !S.f.tipos[t];
    b.setAttribute("aria-pressed", S.f.tipos[t] ? "true" : "false"); pintar();
  });
  $("rd-main").addEventListener("click", function (ev) {
    var b = ev.target.closest("button[data-acc]"); if (!b) return;
    var acc = b.getAttribute("data-acc"); cambiar(b.getAttribute("data-id"), acc === "deshacer" ? "" : acc);
  });
  $("rd-toast").addEventListener("click", function (ev) {
    if (!ev.target.closest("#rd-toast-des") || !S.ultimo) return;
    $("rd-toast").classList.remove("ver"); var u = S.ultimo; S.ultimo = null; cambiar(u.id, u.antes);
  });
  window.addEventListener("hashchange", function () { var f = location.hash.slice(1); if (S.cli && S.fechas.indexOf(f) >= 0 && (!S.dia || S.dia.fecha !== f)) cargarDia(f); });
  arrancar();
})();
if (typeof module !== "undefined" && module.exports) module.exports = RD;
