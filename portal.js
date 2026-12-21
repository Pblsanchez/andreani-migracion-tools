/* Portal de soluciones (T-016, D-076, D-077) · catálogo y comportamiento. Separado de index.html en T-017 E3 (v2.2). Grupos colapsables: T-022 (v2.7). Sin destacado «Lo nuevo»: T-023 (v2.8). Relevamiento comercial: T-024 (v2.9). Seguimiento v1.6 con el estilo del portal: T-019 (v2.11). Alta automática v1.1 con cierre del pedido: T-020 (v2.12). Relevamiento con acceso a «Publicar carteras»: T-024 (v2.13). Alta automática v1.2 con respuestas en texto: T-020 (v2.14). Alta automática v2.0, página para el equipo comercial: T-026 (v2.15). Contactos por equipo, sin nombres propios: T-027 (v2.16). Indicador «La demanda que vinimos a resolver» en la tarjeta del alta automática: T-028 (v2.17). Seguimiento v1.7 y «Cómo funciona» v2.7: T-025 y T-026 (v2.18). «Cómo funciona» v2.8, modelo solo por link: T-029 (v2.19). «Cómo funciona» v2.9, cortes cada 2 horas y urgentes: T-020 (v2.20). ABM v0.10, tipo de entrega: T-007 (v2.21). ABM v0.11, modo Propuesta / Producción: T-007 (v2.22). Centro de accesos en el catálogo, Seguimiento v1.8 con Mapa y Relevamiento v0.5: T-034 (v2.23). Tablero del proyecto en el catálogo: T-036/T-037 (v2.24). ABM v0.12, producto: T-007 (v2.25). «Cómo funciona» v2.10, razón social con error de tipeo: T-020. «Cómo funciona» v2.11, cambios chicos por chat: T-020 (v2.26). Tu día en el catálogo: T-039 (v2.27). CDS masivo por la automatización y normalizador D-213: T-020/T-014 (v2.28). Mapa de soluciones v1: T-040 (v2.29). Torre de control en el catálogo: T-041 (v2.30). */
/*
 * Catálogo del portal (D-008, T-016). Para sumar una herramienta, agregar un objeto a HERRAMIENTAS.
 *   tipo: "uso" (en uso) | "proto" (prototipo / propuesta) | "archivo" (en pausa)
 *   proceso: id de PROCESOS (si aparece un proceso nuevo, sumarlo ahí)
 *   estado: "estable" | "beta" | "proto" | "repo" | "pausa"
 *   actualizado: "AAAA-MM-DD" (con 7 días o menos aparece «Nuevo»)
 *   acciones: [{ texto, href, estilo: "primary"|"secondary"|"ghost", externo }]
 * Al publicar algo nuevo, sumarlo también a NOVEDADES.
 */
var HERRAMIENTAS = [
  {
    id: "matriz", tipo: "uso", estado: "beta", icono: "matriz", proceso: "migracion",
    nombre: "Matriz de Envíos · universo B2C a migrar",
    descripcion: "Envíos por segmento, razón social, tipo de servicio, servicio y contrato, con el avance de la migración a DMS. Datos vivos: lo que se marca o se carga se guarda en GitHub y lo ve cualquiera.",
    para: "Analizar la información y seguir la migración de Integra a DMS: qué falta, cuánto pesa cada cliente y el resumen ejecutivo en PDF.",
    version: "v1.9", actualizado: "2026-11-16",
    acciones: [
      { texto: "Abrir", href: "./matriz-envios/", estilo: "primary" },
      { texto: "Guía de uso", href: "./matriz-envios/guia.html", estilo: "ghost" }
    ]
  },
  {
    id: "relevamiento", tipo: "uso", estado: "beta", icono: "relevamiento", proceso: "migracion",
    nombre: "Relevamiento comercial · migración a DMS",
    descripcion: "Cada ejecutivo elige su cartera (dirección, gerente comercial, gerente de cuenta y ejecutivo) y responde, contrato por contrato y con opciones cerradas, qué se migra a DMS y cómo: si se migra (también inactivo, con la configuración de Integra), si pasa al ciclo de vida sugerido, condición de entrega, SLA, etiqueta e integraciones de alta y de novedades. Al terminar lo manda por Teams en un clic.",
    para: "Tener la información de cada cliente B2C antes de migrarlo, confirmada por su dueño de cuenta. La primera vez se entra con el link que mandamos por Teams; después también desde acá. «Publicar carteras» es solo para quien administra el relevamiento: arma las carteras y genera el link para el equipo.",
    version: "v0.5", actualizado: "2026-12-09",
    acciones: [
      { texto: "Abrir", href: "https://pblsanchez.github.io/relevamiento-migracion-dms/", estilo: "primary", externo: true },
      { texto: "Ver el ejemplo", href: "https://pblsanchez.github.io/relevamiento-migracion-dms/?demo", estilo: "ghost", externo: true },
      { texto: "Tablero de avance", href: "https://pblsanchez.github.io/relevamiento-migracion-dms/tablero.html", estilo: "ghost", externo: true },
      { texto: "Publicar carteras", href: "https://pblsanchez.github.io/relevamiento-migracion-dms/publicar.html", estilo: "ghost", externo: true }
    ]
  },
  {
    id: "proyecto", tipo: "uso", estado: "beta", icono: "proyecto", proceso: "migracion",
    nombre: "Tablero del proyecto · migración a DMS",
    descripcion: "Cómo viene el proyecto de migración de Integra a DMS en una sola pantalla: los frentes en curso, los finalizados y los de estandarización, cada uno con su próximo paso y su vencimiento; los próximos pasos (vencidos, que vencen pronto y sin fecha), el historial por reunión y quién es quién. Se puede imprimir o guardar en PDF.",
    para: "Seguir el proyecto sin Planner ni presentaciones sueltas: se abre con el link, sin clave. Se mantiene al día desde el canal «Tablero» del equipo «Proyecto DMS» en Teams: se pide el cambio con palabras comunes (o se comparte la transcripción de una reunión) y el tablero se actualiza solo.",
    version: "v0.2", actualizado: "2026-12-11",
    acciones: [
      { texto: "Abrir", href: "./proyecto-migracion/", estilo: "primary" }
    ]
  },
  {
    id: "alta-auto", tipo: "uso", estado: "beta", icono: "automatizacion", proceso: "contratos",
    nombre: "Alta automática de contratos DMS",
    descripcion: "Mandás el Excel por Teams y del resto nos ocupamos nosotros: validamos contra el CRM, corregimos lo que tiene una única respuesta, te respondemos en media hora o menos, lo pasamos a configurar en los cortes de las 9, 11, 13, 15 y 17 h (si es urgente, sin esperar el corte) y te avisamos en el mismo chat cuando podés pedir la validación en A.com.",
    para: "Contarle al equipo comercial cómo funciona el alta de contratos en DMS: qué hace el comercial, qué pasa solo, en qué horarios y qué responde en cada situación, con un simulador de conversaciones. En producción desde el 24/11/2026. «La demanda» muestra cuántos pedidos de alta se procesaron a mano desde 2025, cuántos se repitieron y lo que lleva hecho la automatización, incluida la carga masiva de Cruz del Sur.",
    version: "v2.11", actualizado: "2026-12-17",
    acciones: [
      { texto: "Cómo funciona", href: "./alta-contingente/", estilo: "primary" },
      { texto: "La demanda", href: "./alta-demanda/", estilo: "secondary" }
    ]
  },
  {
    id: "abm", tipo: "proto", estado: "proto", icono: "abm", proceso: "contratos",
    nombre: "ABM Contratos DMS · propuesta",
    descripcion: "Prototipo navegable de cómo nos gustaría dar de alta un contrato por pantalla en DMS: datos de SAP sin tipear, producto que define qué operación, carga y plazo se pueden elegir, tipo de entrega (domicilio o punto Andreani) con sus ciclos de vida, copiar la configuración de otro contrato del cliente, servicio en lenguaje comercial, domicilios una sola vez y vigencia al guardar.",
    para: "Dejar atrás el proceso contingente: dar de alta por pantalla los contratos B2B de hoy y los B2C cuando Integra migre a DMS. Datos de ejemplo, no guarda nada.",
    version: "v0.12", actualizado: "2026-12-15",
    acciones: [
      { texto: "Ver la presentación", href: "./pruebas/abm-contratos/", estilo: "primary" },
      { texto: "Ir a la demo", href: "./pruebas/abm-contratos/#demo", estilo: "ghost" }
    ]
  },
  {
    id: "normalizer", tipo: "uso", estado: "repo", icono: "normalizador", proceso: "contratos",
    nombre: "DMS Contract Normalizer",
    descripcion: "Normaliza archivos .xlsx de alta de contratos DMS: valida campos, convierte fórmulas a valores, alinea la hoja Contrato con el Formulario y limpia direcciones vacías (también las que dicen «No»).",
    para: "Es la base del alta de contratos en DMS: la automatización usa sus mismas reglas en cada pedido y, desde el 17/12/2026, también en la carga masiva de Cruz del Sur. La versión web y la carga masiva quedan para revisar un archivo a mano o como respaldo.",
    version: "v1.1", actualizado: "2026-12-17",
    acciones: [
      { texto: "Abrir", href: "https://pblsanchez.github.io/dms-contract-normalizer/", estilo: "secondary", externo: true },
      { texto: "Ver repositorio", href: "https://github.com/Pblsanchez/dms-contract-normalizer", estilo: "ghost", externo: true }
    ]
  },
  {
    id: "seguimiento", tipo: "uso", estado: "beta", icono: "seguimiento", proceso: "transversal",
    nombre: "Seguimiento de actividades",
    descripcion: "En qué estamos, qué terminamos, qué está frenado y qué espera aprobación, en una sola pantalla: los números clave arriba, filtros por estado y proceso, tarjetas para lo que espera un OK, la tabla de tareas (las cerradas, ocultas de entrada) y la actividad como línea de tiempo. Lee el índice de tareas cada vez que entrás. Desde ahí también se abren el Centro de accesos, la Torre de control y el Mapa de soluciones, que muestra cómo se mueve cada pedido de quién lo pide a qué ves, con recorridos paso a paso y la vista «Un día».",
    para: "Ver cómo vienen todas las tareas sin tener que preguntar. Se entra con la misma clave de GitHub de la Matriz; sin clave no muestra nada.",
    version: "v1.9", actualizado: "2026-12-17",
    acciones: [
      { texto: "Abrir", href: "./seguimiento/", estilo: "primary" },
      { texto: "Mapa de soluciones", href: "./seguimiento/mapa.html", estilo: "secondary" },
      { texto: "Guía de uso", href: "./seguimiento/guia.html", estilo: "ghost" }
    ]
  },
  {
    id: "accesos", tipo: "uso", estado: "beta", icono: "accesos", proceso: "transversal",
    nombre: "Centro de accesos",
    descripcion: "Página de inicio con los accesos de trabajo en un solo lugar: lo de todos los días, los grupos de herramientas y carpetas, los sistemas (DMS y CRM) y lo que tenés a mano. Buscador con Ctrl K, fijados, atajos del 1 al 8 y «Lo de siempre a esta hora».",
    para: "Arrancar el día sin buscar links: se puede poner como página de inicio del navegador o abrir con un acceso directo. Los accesos son privados: se entra con la misma clave de GitHub del Seguimiento; sin clave no muestra nada.",
    version: "v0.4.1", actualizado: "2026-12-08",
    acciones: [
      { texto: "Abrir", href: "./accesos/", estilo: "primary" },
      { texto: "Guía de uso", href: "./accesos/guia.html", estilo: "ghost" }
    ]
  },
  {
    id: "tu-dia", tipo: "uso", estado: "beta", icono: "dia", proceso: "transversal",
    nombre: "Tu día · resumen diario",
    descripcion: "El detalle del resumen que llega todos los días hábiles a las 9 por Teams: los temas a revisar y con quién, la agenda de hoy y del próximo día hábil, los mails directos y los chats de Teams sin responder, los compromisos propios y los que te deben, y cómo vienen las tareas. Cada ítem se marca como resuelto o desestimado (y se puede deshacer); lo marcado no vuelve en la tarjeta del día siguiente. Guarda los últimos 30 días, con filtros por persona, tipo y estado.",
    para: "Arrancar el día sabiendo qué mirar primero y no perder lo que quedó pendiente. Es personal: se entra con la clave de GitHub del Seguimiento (con permiso de escritura para marcar); sin clave no muestra nada. También se abre desde el botón «Ver detalle» de la tarjeta de Teams.",
    version: "v1.1", actualizado: "2026-12-17",
    acciones: [
      { texto: "Abrir", href: "./resumen-diario/", estilo: "primary" }
    ]
  },
  {
    id: "torre", tipo: "uso", estado: "beta", icono: "torre", proceso: "transversal",
    nombre: "Torre de control · automatizaciones",
    descripcion: "¿Está funcionando hoy? Un semáforo por automatización (revisión de pedidos, cortes, salud del día, lectura de Excel, Tablero y resumen diario) con su última corrida, lo esperado y las fallas del día y de los últimos 30 días; los casos trabados del más viejo al más nuevo; la productividad del día hábil anterior, del mes y del histórico (con la carga masiva de Cruz del Sur), y el historial de 30 días como mapa de calor. Filtros por proceso y estado.",
    para: "Saber en un vistazo si todo corrió bien sin abrir cada herramienta ni esperar un aviso. Se actualiza sola cada 2 horas en horario hábil y con la salud de las 8:30; si algo falla o no corre, además llega un aviso por Teams. Es privada: se entra con la clave de GitHub del Seguimiento; sin clave no muestra nada.",
    version: "v0.2", actualizado: "2026-12-21",
    acciones: [
      { texto: "Abrir", href: "./torre/", estilo: "primary" }
    ]
  },
  {
    id: "configurador", tipo: "archivo", estado: "pausa", icono: "configurador", proceso: "contratos",
    nombre: "Configurador de contratos DMS",
    descripcion: "Formulario web que valida en tiempo real y genera el Excel normalizado de contratos para DMS.",
    para: "Fue un intento de automatizar el proceso contingente de alta. Quedó de lado porque con el normalizador alcanzó; lo dejamos como referencia.",
    acciones: [
      { texto: "Abrir", href: "https://pblsanchez.github.io/configurador-contratos-dms/", estilo: "secondary", externo: true },
      { texto: "Ver repositorio", href: "https://github.com/Pblsanchez/configurador-contratos-dms", estilo: "ghost", externo: true }
    ]
  }
];

var GRUPOS = [
  { id: "uso", nombre: "En uso", desc: "Lo que usamos todos los días." },
  { id: "proto", nombre: "Prototipos y propuestas", desc: "Ideas navegables para validar antes de pedir un desarrollo." },
  { id: "archivo", nombre: "En pausa", desc: "Quedaron de lado; las dejamos a mano como referencia." }
];

/* Procesos que acompañan las soluciones (segundo filtro) */
var PROCESOS = [
  { id: "migracion", nombre: "Migración Integra → DMS" },
  { id: "contratos", nombre: "Alta de contratos en DMS" },
  { id: "transversal", nombre: "Transversal", transversal: true } /* lo que sirve para todos los procesos (no suma al contador del hero) */
];

var NOVEDADES = [
  { fecha: "2026-12-21", titulo: "Torre de control · automatizaciones", texto: "Nuevo en el catálogo: una sola pantalla para saber si todo funciona hoy. Muestra el estado de cada automatización con un semáforo, los casos trabados, la productividad con Cruz del Sur incluido y 30 días de historial. Se actualiza cada 2 horas y avisa por Teams solo si algo falló o no corrió." },
  { fecha: "2026-12-17", titulo: "Mapa de soluciones · nuevo diseño", texto: "El mapa ahora se lee como un proceso, de izquierda a derecha: quién pide, por dónde entra, qué lo procesa, dónde queda y qué ves. Cada recorrido (alta de contratos, carga masiva de Cruz del Sur, Tablero, Tu día y más) se sigue paso a paso con una línea roja y su explicación al costado. Suma la vista «Un día» con lo que corre a cada hora, filtros por proceso y buscador con Ctrl K." },
  { fecha: "2026-12-17", titulo: "Alta automática · carga masiva de Cruz del Sur", texto: "La carga masiva de contratos de Cruz del Sur ahora la hace la automatización: cuando el referente deja los archivos y avisa por Teams, se normalizan solos y configuración DMS recibe el aviso con el link de la carpeta. Esas cantidades ya suman en «La demanda» como trabajo de la automatización." },
  { fecha: "2026-12-17", titulo: "DMS Contract Normalizer · hoja Contrato y domicilios", texto: "El código y la descripción del contrato salen siempre del Formulario: si la hoja Contrato trae fórmulas rotas, se corrigen solas o el archivo queda marcado con error. Las filas de domicilio con «No», «N/A» o «-» se toman como vacías." },
  { fecha: "2026-12-17", titulo: "Tu día · resumen diario", texto: "Nuevo en el catálogo: el detalle del resumen diario que llega a las 9 por Teams, con los temas a revisar y con quién, la agenda, los mails y chats sin responder, los compromisos y las tareas. Lo que marcás como resuelto o desestimado no vuelve al día siguiente." },
  { fecha: "2026-12-15", titulo: "Alta automática de contratos DMS · v2.11", texto: "Los cambios chicos en un contrato que ya existe (un domicilio, habilitar rescate o reenvío, la razón social) se piden escribiendo en el mismo chat, sin Excel. Si el cambio es más grande, te pasamos el modelo y sigue el circuito del alta." },
  { fecha: "2026-12-15", titulo: "ABM Contratos DMS · v0.12", texto: "Producto antes de los niveles de esfuerzo: define qué tipos de operación y de carga se pueden elegir y, en Llega hoy y Logística asegurada, fija el plazo Urgente. Reemplaza a «Tipo de envío». «Lo que necesitamos» suma el producto como dato de DMS." },
  { fecha: "2026-12-15", titulo: "Alta automática de contratos DMS · v2.10", texto: "Si la razón social del Excel tiene un error de tipeo (una letra de más o de menos, la sigla de la sociedad), la corregimos con la del CRM y se lo contamos al comercial en la respuesta." },
  { fecha: "2026-12-11", titulo: "Tablero del proyecto · migración a DMS", texto: "Nuevo en el catálogo: el tablero del proyecto de migración de Integra a DMS, con los frentes, su próximo paso y el historial por reunión. Reemplaza al Planner y se actualiza pidiendo los cambios por Teams, en el canal «Tablero» del equipo «Proyecto DMS»." },
  { fecha: "2026-12-10", titulo: "Portal · Centro de accesos", texto: "El Centro de accesos entra al catálogo: la página de inicio con los accesos de trabajo, el buscador (Ctrl K) y «Lo de siempre a esta hora». Se entra con la misma clave de GitHub del Seguimiento." },
  { fecha: "2026-12-10", titulo: "Seguimiento de actividades · v1.8", texto: "Nuevo botón «Mapa de soluciones», en el Seguimiento y en su tarjeta: muestra cómo se conectan las herramientas, las automatizaciones y los equipos, con recorridos para seguir cada proceso." },
  { fecha: "2026-12-09", titulo: "Relevamiento comercial · v0.5", texto: "Siete pasos: contratos a migrar (con la opción de migrar inactivo, que toma la configuración de Integra), ciclo de vida actual contra el sugerido, condición de entrega, SLA, etiqueta, integraciones de alta y de novedades, y revisión. El tablero de avance cuenta los inactivos aparte." },
  { fecha: "2026-12-08", titulo: "Centro de accesos · v0.4", texto: "Nueva estructura: saludo con la jornada del día, columnas «Todos los días», «Grupos», «Sistemas» y «A mano», y el buscador en una ventana que se abre con Ctrl K." },
  { fecha: "2026-12-03", titulo: "ABM Contratos DMS · v0.11", texto: "La demo se puede ver de dos formas: «Propuesta», que marca con borde punteado lo que solo explica la propuesta (por ejemplo, cómo se llama cada dato hoy en DMS), y «Producción», que muestra el ABM como quedaría para quien lo usa." },
  { fecha: "2026-12-02", titulo: "ABM Contratos DMS · v0.10", texto: "Vuelve el tipo de entrega: domicilio o retiro en un punto Andreani (sucursal, depósito, planta o punto HOP), en contratos separados porque pueden operar y cobrarse distinto. Cada tipo muestra solo sus ciclos de vida, se puede copiar la configuración de otro contrato del mismo cliente y «Lo que necesitamos» suma la entrega en un punto Andreani a un tercero." },
  { fecha: "2026-12-02", titulo: "Alta automática de contratos DMS · v2.9", texto: "Respuestas más rápidas: revisamos los pedidos cada 20 minutos y hay cinco cortes por día (9, 11, 13, 15 y 17 h). Si el pedido es urgente y falta más de media hora para el corte, sale a configuración sin esperarlo. Además, te avisamos antes cuando el contrato ya quedó cargado." },
  { fecha: "2026-12-02", titulo: "Alta automática de contratos DMS · v2.8", texto: "El modelo del Excel se comparte solo con su link de solo lectura, así todos usan la misma versión. Si falta el Excel o llega uno hecho con un modelo viejo, en la misma respuesta te pasamos el link al modelo vigente." },
  { fecha: "2026-11-30", titulo: "Alta automática de contratos DMS · v2.7", texto: "«Cómo funciona» renovada para el equipo comercial: un chat de ejemplo al entrar, el recorrido en cinco pasos, un simulador con seis casos (incluido el ejecutivo de Cruz del Sur) y preguntas frecuentes, como por qué el pedido va siempre por el chat de Teams y no por mail." },
  { fecha: "2026-11-24", titulo: "Alta de contratos DMS · la demanda que vinimos a resolver", texto: "Nueva página con los números del alta manual: 1.408 pedidos desde julio de 2025, unos 86 por mes y 1 de cada 8 contratos configurado más de una vez. Se puede comparar con la automatización, que se actualiza sola todos los días." },
  { fecha: "2026-11-24", titulo: "Contactos por equipo", texto: "Las consultas y los envíos ya no van a nombre de una persona: el relevamiento se manda al equipo de migración, las consultas del alta automática al equipo de alta de contratos DMS y las del portal al equipo de soluciones." },
  { fecha: "2026-11-24", titulo: "Alta automática de contratos DMS · v2.0", texto: "Nueva página «Cómo funciona», pensada para el equipo comercial: el antes y el ahora, el recorrido en cinco pasos, un simulador de conversaciones («¿qué pasa si…?»), los horarios del día y preguntas frecuentes." },
  { fecha: "2026-11-24", titulo: "Alta automática de contratos DMS · v1.2", texto: "Si el comercial se equivocó en el código de solicitante, la razón social o el número de contrato, alcanza con responder el dato correcto en el mismo chat: lo validamos en el CRM y, si coincide, tomamos el ajuste y se lo confirmamos." },
  { fecha: "2026-11-24", titulo: "Alta automática de contratos DMS · v1.1", texto: "Ahora el comercial también se entera de cómo terminó: cuando configuración DMS carga el contrato, le avisamos que ya puede pedir la validación en A.com, y si no se pudo cargar, le contamos por qué y qué sigue." },
  { fecha: "2026-11-23", titulo: "Seguimiento de actividades · v1.7", texto: "La tabla de tareas pasa antes de la actividad reciente y las tareas cerradas arrancan ocultas: se prenden tocando su etiqueta." },
  { fecha: "2026-11-23", titulo: "Seguimiento de actividades · v1.6", texto: "Nuevo diseño con el estilo del portal: los números clave arriba, filtros con etiquetas de estado y proceso, tarjetas para lo que espera tu OK, la actividad como línea de tiempo y etiquetas de estado para filtrar la tabla." },
  { fecha: "2026-11-22", titulo: "Relevamiento comercial · tablero de avance", texto: "Un tablero para seguir el relevamiento: qué carteras ya enviaron, qué falta en cada dirección y qué respondieron. Desde ahí mismo sale el reporte a cada director por Teams." },
  { fecha: "2026-11-22", titulo: "Relevamiento comercial · migración a DMS", texto: "El equipo comercial confirma, cliente por cliente, qué se migra a DMS y cómo. Cada ejecutivo filtra su cartera y responde con opciones cerradas." },
  { fecha: "2026-11-21", titulo: "Portal · catálogo por grupos", texto: "Los grupos del catálogo se abren y se cierran: de un vistazo ves qué hay en cada uno y abrís solo lo que te interesa. Si buscás, se abren solos." },
  { fecha: "2026-11-21", titulo: "Alta automática de contratos DMS", texto: "El alta contingente ahora se hace sola: del Excel que manda el comercial por Teams a la carpeta de configuración DMS. En producción desde el 24/11." },
  { fecha: "2026-11-19", titulo: "ABM Contratos DMS · v0.9", texto: "Devolución centralizada a una UO, «Formulario Mobile Entrega», «Contrato agrupador de rendición» y el menú ⋮ del listado siempre a la vista." },
  { fecha: "2026-11-19", titulo: "ABM Contratos DMS · v0.8", texto: "Cartera del comercial, formulario Mobile de entrega para comparar, domicilios sin repetir y vigencia con fecha de inicio y fin." },
  { fecha: "2026-11-18", titulo: "Seguimiento de actividades · v1.3", texto: "La actividad reciente muestra solo los cambios de las tareas, sin los guardados automáticos de capturas." },
  { fecha: "2026-11-18", titulo: "Seguimiento de actividades", texto: "En qué estamos, qué terminamos y qué espera tu OK, en una sola pantalla. Se entra con la clave de la Matriz." },
  { fecha: "2026-11-18", titulo: "ABM Contratos DMS · v0.7", texto: "Deshabilitar y volver a habilitar contratos desde la edición, y dos ciclos de vida nuevos." },
  { fecha: "2026-11-18", titulo: "Portal renovado", texto: "Ya no es solo de la migración: suma el alta de contratos en DMS, filtros por proceso y el ABM de Contratos." },
  { fecha: "2026-11-17", titulo: "ABM Contratos DMS · v0.6", texto: "Presentación animada, avisos que se arreglan en un clic y ciclo estándar B2B." },
  { fecha: "2026-11-16", titulo: "Matriz · Resumen ejecutivo simplificado", texto: "Una hoja A4 para presentar, aparte del resumen completo." },
  { fecha: "2026-11-13", titulo: "Matriz · v1.9", texto: "Resumen ejecutivo descargable en PDF." }
];

var ICONOS = {
  matriz: '<path fill="currentColor" d="M3 3h8v8H3V3Zm2 2v4h4V5H5Zm8-2h8v8h-8V3Zm2 2v4h4V5h-4ZM3 13h8v8H3v-8Zm2 2v4h4v-4H5Zm8-2h8v8h-8v-8Zm2 2v4h4v-4h-4Z"/>',
  abm: '<path fill="currentColor" d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6Zm4 18H6V4h7v5h5v11ZM8 12h8v2H8v-2Zm0 4h5v2H8v-2Z"/>',
  normalizador: '<path fill="currentColor" d="M3 5h18v2H3V5Zm3 6h12v2H6v-2Zm3 6h6v2H9v-2Z"/>',
  seguimiento: '<path fill="currentColor" d="M3 4h3v3H3V4Zm5 .5h13v2H8v-2ZM3 10.5h3v3H3v-3Zm5 .5h13v2H8v-2ZM3 17h3v3H3v-3Zm5 .5h13v2H8v-2Z"/>',
  automatizacion: '<path fill="currentColor" d="M7 2v11h3v9l7-12h-4l4-8H7Z"/>',
  relevamiento: '<path fill="currentColor" d="M9 2h6a1 1 0 0 1 1 1v1h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2V3a1 1 0 0 1 1-1Zm1 2v2h4V4h-4ZM6 6v14h12V6h-2v2H8V6H6Zm4.6 10.4-2.3-2.3 1.4-1.4.9.9 3.7-3.7 1.4 1.4-5.1 5.1Z"/>',
  configurador: '<path fill="currentColor" d="M3 17v4h4l11-11-4-4L3 17Zm17.7-10.3a1 1 0 0 0 0-1.4l-2-2a1 1 0 0 0-1.4 0L15.6 5l4 4 1.1-1.3Z"/>',
  accesos: '<path fill="currentColor" d="M4 4h7v7H4V4Zm9 0h7v7h-7V4ZM4 13h7v7H4v-7Zm9 0h7v7h-7v-7Z"/>',
  proyecto: '<path fill="currentColor" d="M3 4h5v16H3V4Zm6.5 0h5v11h-5V4ZM16 4h5v7h-5V4Z"/>',
  dia: '<path fill="currentColor" d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm-1-6h2v3h-2V1Zm0 19h2v3h-2v-3ZM1 11h3v2H1v-2Zm19 0h3v2h-3v-2ZM4.2 2.8l2.1 2.1-1.4 1.4-2.1-2.1 1.4-1.4Zm13.5 13.5 2.1 2.1-1.4 1.4-2.1-2.1 1.4-1.4ZM2.8 19.8l2.1-2.1 1.4 1.4-2.1 2.1-1.4-1.4ZM16.3 6.3l2.1-2.1 1.4 1.4-2.1 2.1-1.4-1.4Z"/>',
  torre: '<path fill="currentColor" d="M9 2h6v2h-1v3h3l-1 3h-1l1 10h2v2H6v-2h2l1-10H8L7 7h3V4H9V2Zm2.1 8-.9 10h3.6l-.9-10h-1.8ZM12 12.5a1 1 0 1 1 0 2 1 1 0 0 1 0-2ZM3.5 5.6l1.4-1.4A7 7 0 0 0 3 9h2a5 5 0 0 1-1.5-3.4Zm17 0A5 5 0 0 1 19 9h2a7 7 0 0 0-1.9-4.8l1.4 1.4Z"/>',
  externo: '<path fill="currentColor" d="M14 3v2h3.6l-9.8 9.8 1.4 1.4L19 6.4V10h2V3h-7ZM5 5h6v2H5v12h12v-6h2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/>',
  beta: '<path fill="currentColor" d="M1 21h22L12 2 1 21Zm12-3h-2v-2h2v2Zm0-4h-2v-4h2v4Z"/>',
  ok: '<path fill="currentColor" d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z"/>',
  proto: '<path fill="currentColor" d="M7 2v2h1v6.3L3.3 19A2 2 0 0 0 5 22h14a2 2 0 0 0 1.7-3L16 10.3V4h1V2H7Zm3 2h4v6.8l2.3 4.2H7.7L10 10.8V4Z"/>',
  repo: '<path fill="currentColor" d="M4 4a2 2 0 0 1 2-2h12v16H6a1 1 0 0 0 0 2h12v2H6a3 3 0 0 1-3-3V4h1Zm4 1v2h8V5H8Z"/>',
  pausa: '<path fill="currentColor" d="M6 5h4v14H6V5Zm8 0h4v14h-4V5Z"/>',
  nuevo: '<path fill="currentColor" d="m12 2 2.4 7.4H22l-6.2 4.5 2.4 7.4-6.2-4.6-6.2 4.6 2.4-7.4L2 9.4h7.6L12 2Z"/>',
  vacio: '<path fill="currentColor" d="M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 14 15.5l.3.3v.8l5 5 1.5-1.5-5-5Zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Z"/>'
};
var ESTADOS = {
  estable: { clase: "b-ok", texto: "Estable", icono: "ok" },
  beta: { clase: "b-beta", texto: "Beta", icono: "beta" },
  proto: { clase: "b-proto", texto: "Prototipo", icono: "proto" },
  repo: { clase: "b-repo", texto: "Otro repositorio", icono: "repo" },
  pausa: { clase: "b-repo", texto: "En pausa", icono: "pausa" }
};
function procNombre(id) { var p = PROCESOS.filter(function (x) { return x.id === id; })[0]; return p ? p.nombre : ""; }
var proc = "todos";
var HOY = new Date();
/* T-022: grupos colapsables. Sin filtro: uno abierto por vez (o ninguno). Con búsqueda o proceso: se abren los grupos con resultados. */
var abiertos = {};

function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function svg(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONOS[n] || "") + "</svg>"; }
function fecha(iso) { var p = iso.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
function esNuevo(iso) { if (!iso) return false; var d = (HOY - new Date(iso + "T12:00:00")) / 86400000; return d >= -1 && d <= 7; }
function badge(est) { var e = ESTADOS[est]; return '<span class="badge ' + e.clase + '">' + svg(e.icono) + e.texto + "</span>"; }
function badges(h) { return (esNuevo(h.actualizado) ? '<span class="badge b-nuevo">' + svg("nuevo") + "Nuevo</span>" : "") + badge(h.estado); }
function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
function consulta() { return norm(document.getElementById("buscar").value.trim()); }
function coincideTexto(h, q) { return !q || norm(h.nombre + " " + h.descripcion + " " + h.para + " " + procNombre(h.proceso)).indexOf(q) >= 0; }
function coincide(h, q) { return (proc === "todos" || h.proceso === proc) && coincideTexto(h, q); }
function filtrando() { return proc !== "todos" || !!consulta(); }
function corto(h) { return h.nombre.split(" · ")[0]; }

function tarjeta(h) {
  var acc = h.acciones.map(function (a) {
    var ext = a.externo ? ' target="_blank" rel="noopener noreferrer"' : "";
    var aria = a.texto + ": " + h.nombre + (a.externo ? " (se abre en una pestaña nueva)" : "");
    return '<a class="btn btn-' + (a.estilo || "secondary") + '" href="' + esc(a.href) + '"' + ext + ' aria-label="' + esc(aria) + '">' + (a.externo ? svg("externo") : "") + esc(a.texto) + "</a>";
  }).join("");
  var meta = [];
  if (h.version) meta.push("Versión " + esc(h.version));
  if (h.actualizado) meta.push('Actualizado el <time datetime="' + h.actualizado + '">' + fecha(h.actualizado) + "</time>");
  return '<li><article class="tarjeta' + (h.tipo === "archivo" ? " gris" : "") + '">' +
    '<div class="t-top"><span class="ic">' + svg(h.icono) + '</span><div><span class="t-proc">' + esc(procNombre(h.proceso)) + '</span><h4>' + esc(h.nombre) + '</h4><div class="badges">' + badges(h) + "</div></div></div>" +
    '<p class="desc">' + esc(h.descripcion) + "</p>" +
    '<p class="para"><b>Para qué sirve:</b> ' + esc(h.para) + "</p>" +
    '<p class="t-meta">' + meta.join(" · ") + "</p>" +
    '<div class="t-acc">' + acc + "</div></article></li>";
}

function renderChips() {
  var q = consulta();
  var pops = [{ id: "todos", nombre: "Todos los procesos" }].concat(PROCESOS);
  document.getElementById("procs").innerHTML = pops.map(function (o) {
    var n = HERRAMIENTAS.filter(function (h) { return (o.id === "todos" || h.proceso === o.id) && coincideTexto(h, q); }).length;
    return '<button type="button" class="chip" data-p="' + o.id + '" aria-pressed="' + (proc === o.id) + '">' + esc(o.nombre) + ' <span class="n">' + n + "</span></button>";
  }).join("");
}
function sincHash() {
  var p = [];
  if (proc !== "todos") p.push("p-" + proc);
  if (!filtrando()) { var g = Object.keys(abiertos)[0]; if (g) p.push("g-" + g); }
  history.replaceState(null, "", p.length ? "#" + p.join("&") : location.pathname + location.search);
}

function renderCatalogo() {
  var q = consulta(), html = "", total = 0, num = 0, filtro = filtrando();
  var conItems = {};
  GRUPOS.forEach(function (g) {
    var todos = HERRAMIENTAS.filter(function (h) { return h.tipo === g.id; });
    var items = todos.filter(function (h) { return coincide(h, q); });
    num++;
    if (!items.length) return;
    conItems[g.id] = true;
    total += items.length;
    var abierto = !!abiertos[g.id];
    var cuenta = filtro && items.length !== todos.length ? items.length + " de " + todos.length : String(items.length);
    var prev = items.map(function (h) { return "<span>" + svg(h.icono) + esc(corto(h)) + "</span>"; }).join("");
    html += '<div class="grupo acc' + (abierto ? " abierto" : "") + '" data-g="' + g.id + '">' +
      '<h3 class="acc-h"><button type="button" class="acc-btn" id="gb-' + g.id + '" aria-expanded="' + abierto + '" aria-controls="gp-' + g.id + '">' +
      '<span class="grupo-num" aria-hidden="true">' + num + "</span>" +
      '<span class="acc-tit"><span class="acc-nom">' + esc(g.nombre) + ' <span class="acc-n"><span class="sr">(</span>' + cuenta + '<span class="sr">)</span></span></span><span class="acc-desc">' + esc(g.desc) + "</span></span>" +
      '<span class="acc-prev" aria-hidden="true">' + prev + "</span>" +
      '<span class="acc-chev" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false"><path fill="currentColor" d="M7.4 8.6 12 13.2l4.6-4.6L18 10l-6 6-6-6 1.4-1.4Z"/></svg></span>' +
      "</button></h3>" +
      '<div class="acc-panel" id="gp-' + g.id + '" role="region" aria-labelledby="gb-' + g.id + '"><div class="acc-in"><ul class="grilla">' + items.map(tarjeta).join("") + "</ul></div></div></div>";
  });
  Object.keys(abiertos).forEach(function (k) { if (!conItems[k]) delete abiertos[k]; });
  if (!total) html = '<div class="vacio">' + svg("vacio").replace("<svg", '<svg width="32" height="32"') + "<h3>No encontramos nada con esa búsqueda</h3><p>Probá con otra palabra o elegí «Todos los procesos».</p></div>";
  document.getElementById("catalogo").innerHTML = html;
  document.getElementById("estado-filtro").textContent = total + (total === 1 ? " resultado" : " resultados");
  renderChips();
  observar();
}

/* Abre o cierra sin volver a dibujar (así se ve la animación) */
function alternar(id) {
  var abrir = !abiertos[id];
  if (!filtrando()) abiertos = {};
  if (abrir) abiertos[id] = true; else delete abiertos[id];
  Array.prototype.forEach.call(document.querySelectorAll("#catalogo .acc"), function (el) {
    var on = !!abiertos[el.getAttribute("data-g")];
    el.classList.toggle("abierto", on);
    el.querySelector(".acc-btn").setAttribute("aria-expanded", String(on));
  });
  sincHash();
}
/* Al cambiar búsqueda o proceso: con filtro se abren los grupos con resultados; sin filtro, todo cerrado */
function aplicarFiltros() {
  abiertos = {};
  if (filtrando()) {
    var q = consulta();
    GRUPOS.forEach(function (g) { if (HERRAMIENTAS.some(function (h) { return h.tipo === g.id && coincide(h, q); })) abiertos[g.id] = true; });
  }
  renderCatalogo();
  sincHash();
}

function renderTimeline() {
  document.getElementById("timeline").innerHTML = NOVEDADES.map(function (n) {
    return '<li><time datetime="' + n.fecha + '">' + fecha(n.fecha) + "</time><b>" + esc(n.titulo) + "</b><span>" + esc(n.texto) + "</span></li>";
  }).join("");
}

function renderMeta() {
  var c = function (t) { return HERRAMIENTAS.filter(function (h) { return h.tipo === t; }).length; };
  var datos = [[c("uso"), c("uso") === 1 ? "herramienta en uso" : "herramientas en uso"], [c("proto"), c("proto") === 1 ? "prototipo para validar" : "prototipos para validar"], [PROCESOS.filter(function (p) { return !p.transversal; }).length, "procesos que acompañamos"]];
  document.getElementById("hero-meta").innerHTML = datos.map(function (d) { return '<span><strong data-n="' + d[0] + '">' + d[0] + "</strong>" + d[1] + "</span>"; }).join("");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && window.requestAnimationFrame) {
    Array.prototype.forEach.call(document.querySelectorAll("#hero-meta strong"), function (el) {
      var fin = +el.getAttribute("data-n"), t0 = null;
      el.textContent = "0";
      function paso(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1200); el.textContent = Math.round(fin * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(paso); }
      setTimeout(function () { requestAnimationFrame(paso); }, 700);
    });
  }
  var d = HERRAMIENTAS.filter(function (h) { return h.destacado; })[0], db = document.getElementById("dest-badges");
  if (d && db) db.innerHTML = badges(d) + '<span class="badge b-repo">' + esc(d.version) + " · " + fecha(d.actualizado) + "</span>";
}

/* Aparición al hacer scroll */
var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (es) {
  es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
}, { threshold: 0.1 }) : null;
function observar() {
  Array.prototype.forEach.call(document.querySelectorAll(".rev:not(.on), .vis:not(.on)"), function (el, i) {
    if (!io) { el.classList.add("on"); return; }
    if (el.tagName === "LI") el.style.animationDelay = (i % 3) * 0.12 + "s";
    io.observe(el);
  });
}

document.getElementById("catalogo").addEventListener("click", function (e) {
  var b = e.target.closest(".acc-btn"); if (!b) return;
  alternar(b.closest(".acc").getAttribute("data-g"));
});
document.getElementById("procs").addEventListener("click", function (e) {
  var b = e.target.closest("[data-p]"); if (!b) return;
  proc = b.getAttribute("data-p");
  aplicarFiltros();
  var nb = document.querySelector('[data-p="' + proc + '"]'); if (nb) nb.focus();
});
document.getElementById("buscar").addEventListener("input", aplicarFiltros);
document.addEventListener("keydown", function (e) {
  var t = e.target.tagName;
  if (e.key === "/" && t !== "INPUT" && t !== "TEXTAREA") { e.preventDefault(); var i = document.getElementById("buscar"); i.focus(); i.scrollIntoView({ block: "center" }); }
  if (e.key === "Escape" && e.target.id === "buscar") { e.target.value = ""; aplicarFiltros(); }
});

var hp = location.hash.match(/p-(migracion|contratos|transversal)/), hg = location.hash.match(/g-(uso|proto|archivo)/);
if (hp) proc = hp[1];
renderMeta();
renderTimeline();
if (filtrando()) aplicarFiltros();
else { if (hg) abiertos[hg[1]] = true; renderCatalogo(); }
/* Un link con grupo o proceso (#g-uso, #p-contratos) lleva directo al catálogo */
if (hg || hp) { var secH = document.getElementById("herramientas"); if (secH && secH.scrollIntoView) setTimeout(function () { secH.scrollIntoView(); }, 0); }
