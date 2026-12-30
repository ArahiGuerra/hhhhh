const ejercicio = Guia.dnd({
  bank: document.querySelectorAll('.options'),
  sources: document.querySelectorAll('.options .option'),
  zones: document.querySelectorAll('.drop-zone')
});
Guia.quiz({
  button: '#g-verificar',
  items: ejercicio.items((valores, zona) => Guia.sameFormula(valores[0], zona.dataset.correct)),
  message: '#resultado'
});
