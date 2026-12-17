/* Mapa de soluciones v1 · DATOS DE EJEMPLO (sintéticos) para la maqueta de T-040.
   Solo roles y piezas genéricas; sin clientes, rutas ni IDs (D-003, D-138).
   Esquema v1 (lo que sumará mapa.json real en la E2):
   - nodo.capa: pide | entra | procesa | queda | ves (carril de izquierda a derecha)
   - nodo.procesos: ids de PROCESOS (filtro)
   - nodo.cuando: texto corto del chip («cada 20 min», «9:00»)
   - recorridos[].pasos: [{n: id de pieza, t: qué pasa en ese paso}] en orden
   - dia: corridas para la vista «Un día» (horas fijas o cada N minutos) */
window.MAPA_DEMO = {
  version: "demo-1.0",
  actualizado: "2026-12-17",
  capas: [
    { id: "pide", nombre: "Quién pide", desc: "Personas y equipos" },
    { id: "entra", nombre: "Por dónde entra", desc: "Canales y carpetas" },
    { id: "procesa", nombre: "Qué lo procesa", desc: "Agente y automatizaciones" },
    { id: "queda", nombre: "Dónde queda", desc: "Repositorios y registros" },
    { id: "ves", nombre: "Qué ves", desc: "Herramientas publicadas" }
  ],
  procesos: [
    { id: "alta", nombre: "Alta de contratos" },
    { id: "migracion", nombre: "Migración" },
    { id: "tablero", nombre: "Tablero" },
    { id: "transversal", nombre: "Transversal" }
  ],
  estados: [
    { id: "ok", nombre: "Funcionando" },
    { id: "revision", nombre: "En revisión" },
    { id: "pausa", nombre: "En pausa" },
    { id: "problema", nombre: "Con problema" }
  ],
  nodos: [
    { id: "responsable", tipo: "persona", capa: "pide", nombre: "Responsable del proceso", que: "Pide, decide y valida; recibe las tarjetas del día", cuando: "A demanda", estado: "ok", verificado: "2026-12-17", procesos: ["alta", "migracion", "tablero", "transversal"] },
    { id: "comercial", tipo: "persona", capa: "pide", nombre: "Equipo comercial", que: "Pide altas de contrato y cambios chicos", cuando: "Cuando hay un contrato", estado: "ok", verificado: "2026-12-15", procesos: ["alta"] },
    { id: "socio", tipo: "persona", capa: "pide", nombre: "Referente de un socio", que: "Deja contratos en masa en una carpeta y avisa", cuando: "Por tandas", estado: "ok", verificado: "2026-12-17", procesos: ["alta"] },
    { id: "coordinacion", tipo: "persona", capa: "pide", nombre: "Coordinación del proyecto", que: "Pide cambios al tablero en palabras comunes", cuando: "Después de cada reunión", estado: "ok", verificado: "2026-12-11", procesos: ["tablero"] },
    { id: "config", tipo: "persona", capa: "pide", nombre: "Configuración", que: "Carga en el sistema lo que le pasa cada corte", cuando: "Después de cada corte", estado: "ok", verificado: "2026-12-17", procesos: ["alta"] },

    { id: "teams", tipo: "servicio", capa: "entra", nombre: "Teams", que: "Llegan los pedidos y avisos; salen las respuestas y tarjetas", cuando: "Siempre", estado: "ok", verificado: "2026-12-17", procesos: ["alta", "tablero", "transversal"] },
    { id: "onedrive", tipo: "servicio", capa: "entra", nombre: "Carpetas compartidas", que: "Entrada del socio, carpetas del día y registro", cuando: "Siempre", estado: "ok", verificado: "2026-12-17", procesos: ["alta"] },
    { id: "correo", tipo: "servicio", capa: "entra", nombre: "Correo y agenda", que: "Mails, reuniones y chats que lee el resumen diario", cuando: "Siempre", estado: "ok", verificado: "2026-12-17", procesos: ["transversal"] },

    { id: "agente", tipo: "agente", capa: "procesa", nombre: "Agente", que: "Ejecuta cada corrida con las reglas de los runbooks", cuando: "En cada corrida", estado: "ok", verificado: "2026-12-17", procesos: ["alta", "migracion", "tablero", "transversal"] },
    { id: "revision", tipo: "automatizacion", capa: "procesa", nombre: "Revisión de pedidos", que: "Lee, valida, normaliza y contesta; toma las tandas del socio", cuando: "Cada 20 min", estado: "ok", verificado: "2026-12-17", procesos: ["alta"] },
    { id: "corte", tipo: "automatizacion", capa: "procesa", nombre: "Corte", que: "Cierra lo resuelto y pasa los listos a configuración", cuando: "9 · 11 · 13 · 15 · 17", estado: "ok", verificado: "2026-12-02", procesos: ["alta"] },
    { id: "salud", tipo: "automatizacion", capa: "procesa", nombre: "Salud del día", que: "Prueba conexiones y manda la tarjeta con indicadores", cuando: "8:30", estado: "ok", verificado: "2026-12-17", procesos: ["alta"] },
    { id: "resumen", tipo: "automatizacion", capa: "procesa", nombre: "Resumen diario", que: "Arma la tarjeta «Tu día» con mails, agenda y compromisos", cuando: "9:00", estado: "revision", verificado: "2026-12-17", procesos: ["transversal"] },
    { id: "pedidos-tablero", tipo: "automatizacion", capa: "procesa", nombre: "Pedidos del tablero", que: "Toma lo que se pide en el canal y actualiza el tablero", cuando: "Cada ~3 min", estado: "ok", verificado: "2026-12-11", procesos: ["tablero"] },

    { id: "memoria", tipo: "repo", capa: "queda", nombre: "Memoria del agente", que: "Decisiones, tareas, runbooks y mapa", cuando: "En cada etapa", estado: "ok", verificado: "2026-12-17", procesos: ["transversal"] },
    { id: "registro", tipo: "repo", capa: "queda", nombre: "Registro de pedidos", que: "Una fila por pedido con su estado", cuando: "En cada corrida", estado: "ok", verificado: "2026-12-17", procesos: ["alta"] },
    { id: "datos", tipo: "repo", capa: "queda", nombre: "Datos privados", que: "Matriz, historial y detalle del resumen diario", cuando: "Al actualizar", estado: "ok", verificado: "2026-12-17", procesos: ["migracion", "transversal"] },
    { id: "herramientas", tipo: "repo", capa: "queda", nombre: "Herramientas publicadas", que: "Portal, páginas y totales públicos", cuando: "En cada publicación", estado: "ok", verificado: "2026-12-17", procesos: ["alta", "migracion", "tablero", "transversal"] },
    { id: "sistema", tipo: "servicio", capa: "queda", nombre: "Sistema destino", que: "Donde quedan cargados los contratos", cuando: "—", estado: "ok", verificado: "2026-11-25", procesos: ["alta"] },

    { id: "portal", tipo: "herramienta", capa: "ves", nombre: "Portal de soluciones", que: "Puerta de entrada a todo", cuando: "Siempre", estado: "ok", verificado: "2026-12-17", procesos: ["alta", "migracion", "tablero", "transversal"] },
    { id: "demanda", tipo: "herramienta", capa: "ves", nombre: "La demanda", que: "Cuánto se procesó a mano y cuánto la automatización", cuando: "Al cierre del día", estado: "ok", verificado: "2026-12-17", procesos: ["alta"] },
    { id: "tudia", tipo: "herramienta", capa: "ves", nombre: "Tu día", que: "Detalle del resumen diario, con resuelto y desestimado", cuando: "Desde las 9", estado: "ok", verificado: "2026-12-17", procesos: ["transversal"] },
    { id: "tablero", tipo: "herramienta", capa: "ves", nombre: "Tablero del proyecto", que: "Frentes, próximos pasos e historial", cuando: "Con cada pedido", estado: "revision", verificado: "2026-12-16", procesos: ["tablero", "migracion"] },
    { id: "matriz", tipo: "herramienta", capa: "ves", nombre: "Matriz de envíos", que: "Universo a migrar y su avance", cuando: "Al cargar un export", estado: "ok", verificado: "2026-11-02", procesos: ["migracion"] },
    { id: "configurador", tipo: "herramienta", capa: "ves", nombre: "Configurador", que: "Primer intento de formulario; quedó como referencia", cuando: "—", estado: "pausa", verificado: "2026-11-18", procesos: ["alta"] }
  ],
  flujos: [
    { de: "comercial", a: "teams", rotulo: "manda el Excel" },
    { de: "socio", a: "onedrive", rotulo: "deja la tanda" },
    { de: "socio", a: "teams", rotulo: "avisa" },
    { de: "coordinacion", a: "teams", rotulo: "pide cambios" },
    { de: "teams", a: "revision", rotulo: "pedidos y avisos" },
    { de: "onedrive", a: "revision", rotulo: "archivos" },
    { de: "teams", a: "pedidos-tablero", rotulo: "publicaciones" },
    { de: "correo", a: "resumen", rotulo: "mails, agenda y chats" },
    { de: "agente", a: "revision", rotulo: "ejecuta" },
    { de: "agente", a: "corte", rotulo: "ejecuta" },
    { de: "agente", a: "salud", rotulo: "ejecuta" },
    { de: "agente", a: "resumen", rotulo: "ejecuta" },
    { de: "agente", a: "pedidos-tablero", rotulo: "ejecuta" },
    { de: "memoria", a: "agente", rotulo: "reglas" },
    { de: "revision", a: "registro", rotulo: "anota" },
    { de: "revision", a: "comercial", rotulo: "responde 🤖" },
    { de: "revision", a: "config", rotulo: "tanda del socio" },
    { de: "corte", a: "config", rotulo: "listos del corte" },
    { de: "config", a: "sistema", rotulo: "carga" },
    { de: "corte", a: "herramientas", rotulo: "totales del día" },
    { de: "salud", a: "responsable", rotulo: "tarjeta de salud" },
    { de: "resumen", a: "datos", rotulo: "guarda el detalle" },
    { de: "resumen", a: "responsable", rotulo: "tarjeta «Tu día»" },
    { de: "pedidos-tablero", a: "herramientas", rotulo: "actualiza" },
    { de: "herramientas", a: "portal", rotulo: "publica" },
    { de: "herramientas", a: "demanda", rotulo: "totales" },
    { de: "herramientas", a: "tablero", rotulo: "publica" },
    { de: "datos", a: "tudia", rotulo: "detalle" },
    { de: "datos", a: "matriz", rotulo: "base" },
    { de: "registro", a: "salud", rotulo: "indicadores" }
  ],
  recorridos: [
    { id: "alta", nombre: "Alta de contratos", que: "Del Excel del comercial a la carga en el sistema", pasos: [
      { n: "comercial", t: "El comercial manda el Excel por su chat de Teams." },
      { n: "teams", t: "El pedido queda en el chat; no hace falta avisar a nadie." },
      { n: "revision", t: "Cada 20 minutos la revisión lo lee, lo valida, lo normaliza y le contesta." },
      { n: "registro", t: "Queda anotado con su estado en el registro." },
      { n: "corte", t: "En el próximo corte pasa a configuración con los demás." },
      { n: "config", t: "Configuración lo carga y lo marca como OK o con error." },
      { n: "sistema", t: "El contrato queda cargado; el comercial recibe el aviso." },
      { n: "demanda", t: "A las 17 se suma a los totales públicos." }
    ]},
    { id: "socio", nombre: "Carga masiva del socio", que: "El referente deja una tanda; se normaliza sola y se suma a los indicadores", pasos: [
      { n: "socio", t: "El referente deja los archivos en su carpeta." },
      { n: "teams", t: "Avisa por Teams: ese mensaje es la señal." },
      { n: "onedrive", t: "La carpeta manda: se toman los archivos sueltos." },
      { n: "revision", t: "La revisión normaliza hasta 15 por corrida y mueve los originales." },
      { n: "config", t: "Configuración recibe el aviso con el link de la carpeta." },
      { n: "sistema", t: "Carga la tanda y la pasa a OK." },
      { n: "salud", t: "Al día siguiente la tarjeta de salud la cuenta como productividad." },
      { n: "responsable", t: "El responsable ve los números sin pedirlos." }
    ]},
    { id: "dia", nombre: "Tu día", que: "A las 9 llega la tarjeta y el detalle queda para marcar", pasos: [
      { n: "correo", t: "Mails directos, agenda y chats de la mañana." },
      { n: "agente", t: "El agente corre el resumen con sus reglas." },
      { n: "resumen", t: "Arma los temas a revisar y con quién." },
      { n: "datos", t: "Guarda el detalle del día (30 días de historia)." },
      { n: "responsable", t: "Llega la tarjeta a Teams a las 9." },
      { n: "tudia", t: "En la página se marca lo resuelto o desestimado." }
    ]},
    { id: "tablero", nombre: "Tablero del proyecto", que: "Se pide un cambio por Teams y el tablero se actualiza solo", pasos: [
      { n: "coordinacion", t: "La coordinación pide el cambio con palabras comunes." },
      { n: "teams", t: "Lo publica en el canal del tablero." },
      { n: "pedidos-tablero", t: "La automatización lo toma en ~3 minutos." },
      { n: "herramientas", t: "Actualiza los datos del tablero." },
      { n: "tablero", t: "Todos ven el cambio al recargar." }
    ]}
  ],
  dia: [
    { n: "salud", nombre: "Salud del día", horas: ["08:30"] },
    { n: "resumen", nombre: "Resumen diario", horas: ["09:00"] },
    { n: "revision", nombre: "Revisión de pedidos", cada: { desde: "07:45", hasta: "18:45", min: 20 } },
    { n: "corte", nombre: "Cortes", horas: ["09:00", "11:00", "13:00", "15:00", "17:00"] },
    { n: "herramientas", nombre: "Totales públicos", horas: ["17:00"] },
    { n: "pedidos-tablero", nombre: "Pedidos del tablero", cada: { desde: "00:00", hasta: "23:59", min: 3 }, continuo: true }
  ]
};
