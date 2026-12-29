const ejercicio = Guia.dnd({
  bank: document.querySelectorAll('#respuestas'),
  sources: document.querySelectorAll('#respuestas .draggable'),
  zones: document.querySelectorAll('.dropzone')
});
Guia.quiz({
  button: '#g-verificar',
  items: ejercicio.items((valores, zona) => Guia.sameFormula(valores[0], zona.dataset.correct)),
  message: '#resultado'
});
