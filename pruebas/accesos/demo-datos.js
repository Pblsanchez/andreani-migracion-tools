/* Datos inventados para la página de prueba del Centro de accesos v0.4 (T-033). Sin links internos ni datos reales. */
(function (g) {
  var A = function (id, nombre, grupo, url, extra) { var a = { id: id, nombre: nombre, grupo: grupo, tipo: "web", url: url, diario: false }; for (var k in (extra || {})) a[k] = extra[k]; return a; };
  g.ACCESOS_DEMO_HORA = "2026-12-08T15:40:00";
  g.ACCESOS_DATOS = {
    version: "demo", actualizado: "2026-12-08", nombre: "Pablo", jornada: [8, 18],
    grupos: [
      { id: "diario", nombre: "Todos los días" }, { id: "mias", nombre: "Mis herramientas" }, { id: "dms", nombre: "DMS y sistemas Andreani" },
      { id: "crm", nombre: "CRM y Power Platform" }, { id: "datos", nombre: "Datos e informes" }, { id: "proyectos", nombre: "Proyectos y tickets" },
      { id: "m365", nombre: "Microsoft 365" }, { id: "escritorio", nombre: "Escritorio" }, { id: "utilidades", nombre: "Utilidades y vida en la oficina" }
    ],
    accesos: [
      A("d1", "CRM comercial", "crm", "https://example.com/crm", { diario: true, detalle: "Cuentas y ejecutivos" }),
      A("d2", "Presentación del área", "mias", "https://pblsanchez.github.io/cit-transformacion-operativa/", { diario: true }),
      A("d3", "Copilot Studio", "crm", "https://copilotstudio.microsoft.com/", { diario: true }),
      A("d4", "Outlook", "m365", "https://outlook.office.com/", { diario: true }),
      A("d5", "CRM socio", "crm", "https://example.com/crm2", { diario: true }),
      A("d6", "Portal de soluciones", "mias", "https://pblsanchez.github.io/andreani-migracion-tools/", { diario: true }),
      A("d7", "OneDrive", "m365", "https://onedrive.live.com/", { diario: true }),
      A("d8", "Sistema operativo", "dms", "https://example.com/sistema", { diario: true }),
      A("m1", "Seguimiento de actividades", "mias", "https://pblsanchez.github.io/andreani-migracion-tools/seguimiento/"),
      A("m2", "Mapa de soluciones", "mias", "https://pblsanchez.github.io/andreani-migracion-tools/seguimiento/mapa.html"),
      A("m3", "Matriz de Envíos", "mias", "https://pblsanchez.github.io/andreani-migracion-tools/matriz-envios/"),
      A("m4", "Normalizador de contratos", "mias", "https://pblsanchez.github.io/dms-contract-normalizer/", { visitas30: 39 }),
      A("m5", "La demanda", "mias", "https://pblsanchez.github.io/andreani-migracion-tools/alta-demanda/"),
      A("m6", "GitHub", "mias", "https://github.com/", { visitas30: 110 }),
      A("s1", "Sistema · Contratos", "dms", "https://example.com/contratos", { detalle: "Alta y consulta" }),
      A("s2", "Sistema · Tracking", "dms", "https://example.com/tracking"),
      A("s3", "Facturación PRD", "dms", "https://example.com/fact", { detalle: "Producción" }),
      A("s4", "Facturación QA", "dms", "https://example.com/fact-qa", { detalle: "Pruebas" }),
      A("s5", "Validación web", "dms", "https://example.com/validacion"),
      { id: "s6", nombre: "Carpeta de reportes", grupo: "dms", tipo: "ruta", url: "file://servidor/REPORTES/OCUPACION%20NUEVO", diario: false, detalle: "Copiar la ruta" },
      A("c1", "Permisos PRD", "crm", "https://example.com/permisos", { detalle: "Seguridad del entorno" }),
      A("c2", "Power Apps", "crm", "https://make.powerapps.com/", { visitas30: 44 }),
      A("c3", "Power Automate", "crm", "https://make.powerautomate.com/", { visitas30: 13 }),
      A("i1", "Informe de envíos", "datos", "https://app.powerbi.com/", { visitas30: 126 }),
      A("i2", "Indicadores de costos", "datos", "https://example.com/bi2"),
      A("p1", "Jira · asignados a mí", "proyectos", "https://www.atlassian.com/", { visitas30: 18 }),
      A("p2", "Planner", "proyectos", "https://tasks.office.com/", { visitas30: 9 }),
      A("o1", "Copilot · chat", "m365", "https://copilot.microsoft.com/", { visitas30: 80 }),
      A("o2", "Viva Engage", "m365", "https://www.microsoft.com/", { visitas30: 79 }),
      { id: "o3", nombre: "Teams", grupo: "m365", tipo: "protocolo", url: "msteams:", diario: false, detalle: "Abre la app de escritorio" },
      { id: "e1", nombre: "VS Code", grupo: "escritorio", tipo: "protocolo", url: "vscode:", diario: false, detalle: "Abre la app de escritorio" },
      { id: "e2", nombre: "Excel", grupo: "escritorio", tipo: "recordatorio", diario: false, detalle: "Abrir desde Inicio" },
      { id: "e3", nombre: "VPN", grupo: "escritorio", tipo: "recordatorio", diario: false, detalle: "Abrir desde Inicio" },
      A("u1", "Menú del almuerzo", "utilidades", "https://sites.google.com/", { visitas30: 22 }),
      A("u2", "Días laborables", "utilidades", "https://example.com/feriados"),
      A("u3", "Google Maps", "utilidades", "https://www.google.com/maps", { visitas30: 74 })
    ]
  };
  g.ACCESOS_DEMO_ESTADO = {
    f: ["m3", "m4", "p2"],
    c: { c2: 31, p1: 22, o2: 18, i1: 12, d4: 40, d1: 35, d3: 20 },
    h: { d4: [12, 4, 9], d1: [2, 3, 11], d3: [1, 1, 7], c2: [0, 0, 5] }
  };
})(window);
