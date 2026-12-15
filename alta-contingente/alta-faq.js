/* Alta automática de contratos DMS · preguntas frecuentes agregadas en v2.4 (T-026, 25/11/2026).
   v2.7 (30/11/2026): el mail no es canal del proceso; si llega por mail, pedimos reenviarlo por Teams (D-164).
   v2.8 (02/12/2026): el modelo se comparte solo por link y te lo mandamos también si falta el Excel o llega un modelo viejo (T-029, D-167, D-168).
   v2.9 (02/12/2026): revisión cada 20 minutos, cinco cortes y pedidos urgentes (T-020, D-169 a D-172).
   v2.11 (15/12/2026): cambios chicos en un contrato que ya existe, por chat sin Excel; los más grandes, con el Excel (T-020, D-206).
   Van aparte porque index.html está cerca del límite de tamaño. */
(function () {
  var faq = document.querySelector("#preguntas .faq");
  if (!faq) return;
  var nuevas = [
    [1, "¿Dónde consigo el modelo del Excel?",
      "Pedilo en el mismo chat (por ejemplo: «¿me pasás el modelo limpio?») y te mandamos el link al modelo vigente. Es de solo lectura: descargalo y guardá una copia por cada contrato. Completá solo las celdas rosadas (las grises ya traen el valor habitual), elegí de las listas desplegables y mandá un contrato por Excel. No reutilices uno completado de otro cliente. Si un compañero lo necesita, que lo pida en su chat: no lo reenvíes como adjunto, así todos usamos la misma versión."],
    [2, "Tengo que dar de alta un contrato y no tengo el Excel",
      "Escribinos en el chat qué contrato y qué cliente. Te mandamos el modelo y, apenas nos devolvés el Excel completo por el mismo chat, lo enviamos a configurar."],
    [3, "¿Y si mando un Excel hecho con un modelo viejo?",
      "Lo tomamos igual y sigue su curso. En la respuesta te pasamos el link al modelo actualizado, para que el próximo pedido salga con la versión vigente."],
    [4, "¿Lo puedo mandar por mail?",
      "No. El pedido va siempre por el chat de Teams: así entra solo al circuito. Si nos llega por mail, te escribimos por Teams para que lo reenvíes por ahí."],
    [6, "¿Puedo preguntar cómo va mi pedido?",
      "Sí. Escribí en el mismo chat «¿cómo va?» o «¿ya lo puedo validar?» y en la próxima revisión (cada 20 minutos, en horario hábil) te contestamos con el estado de tu pedido. Si tenés más de uno abierto, te contamos de todos."],
    [7, "¿Y si es urgente?",
      "Decilo en el mensaje, con el Excel o justo después («es urgente», «lo necesito para hoy»). Si falta más de media hora para el próximo corte, lo pasamos a configuración sin esperarlo; si el corte está cerca, sale primero en ese corte. El plazo para validar en A.com no cambia: lo urgente sale antes, pero igual se configura. Usalo cuando de verdad lo es: si todo es urgente, nada lo es. Si el pedido ya está en configuración, avisamos al equipo que es urgente."],
    [99, "¿Puedo pedir un cambio en un contrato que ya está dado de alta?",
      "Sí, sin Excel, si es un cambio chico (hasta dos cosas): un domicilio (devolución, rescate, rendición u otro), habilitar o sacar rescate o reenvío, o corregir la razón social según el CRM. Escribilo en el mismo chat con el número de contrato y el dato nuevo completo; si es un domicilio: calle, número, localidad, provincia y código postal. Si falta algo te preguntamos, y si tuvimos que interpretar algo te confirmamos cómo lo entendimos. Apenas está claro lo pedimos a configuración y te avisamos cuando quede aplicado. Si el cliente no figura en tu cartera, te lo avisamos antes de pedirlo."],
    [99, "¿Y si el cambio es más grande?",
      "Si toca el SLA, el producto, los niveles de esfuerzo, el ciclo u otras condiciones, o son más de dos cambios, te pasamos el modelo: completalo con la configuración completa como tiene que quedar el contrato (mismo número) y mandalo por el chat. Desde ahí sigue el mismo circuito que un alta."]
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
