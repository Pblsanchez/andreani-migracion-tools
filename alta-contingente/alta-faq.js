/* Alta automática de contratos DMS · preguntas frecuentes agregadas en v2.4 (T-026, 25/11/2026).
   v2.6 (30/11/2026): la pregunta del mail cuenta lo que hacemos hoy (D-148, D-161).
   Van aparte porque index.html está cerca del límite de tamaño. */
(function () {
  var faq = document.querySelector("#preguntas .faq");
  if (!faq) return;
  var nuevas = [
    [1, "¿Dónde consigo el modelo del Excel?",
      "Pedilo en el mismo chat (por ejemplo: «¿me pasás el modelo limpio?») y te mandamos el link al modelo vigente. Completá solo las celdas rosadas (las grises ya traen el valor habitual), elegí de las listas desplegables y mandá un contrato por Excel. Guardá una copia por cada contrato: no reutilices uno completado de otro cliente."],
    [2, "¿Lo puedo mandar por mail?",
      "El camino es Teams: el chat lo revisamos cada hora y tu pedido entra solo. Si igual nos llega por mail, el equipo de alta de contratos lo pasa a mano al circuito y desde ahí sigue como cualquier pedido, aunque puede tardar un poco más. Las respuestas (plazo, correcciones y alta) te llegan siempre por Teams, nunca por mail, aunque lo pidas así."],
    [4, "¿Puedo preguntar cómo va mi pedido?",
      "Sí. Escribí en el mismo chat «¿cómo va?» o «¿ya lo puedo validar?» y en la próxima revisión (cada hora, en horario hábil) te contestamos con el estado de tu pedido. Si tenés más de uno abierto, te contamos de todos."]
  ];
  nuevas.forEach(function (n) {
    var d = document.createElement("details");
    d.className = "rev on";
    var s = document.createElement("summary");
    s.textContent = n[1];
    var p = document.createElement("p");
    p.textContent = n[2];
    d.appendChild(s);
    d.appendChild(p);
    faq.insertBefore(d, faq.children[n[0]] || null);
  });
})();
