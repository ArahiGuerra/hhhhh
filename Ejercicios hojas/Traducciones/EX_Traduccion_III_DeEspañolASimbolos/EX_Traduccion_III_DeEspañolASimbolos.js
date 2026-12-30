// Respuestas aceptadas por inciso. También valen el orden inverso en ∧, ∨, ≠ y ↔
// y los paréntesis o corchetes redundantes.
const respuestas = [
  ["p→r"],
  ["r↔p∧¬q"],
  ["¬p∨q→¬r"],
  ["¬(¬p∨q→¬r)"],
  ["(q→¬r)∧p"],
  ["r→p∧¬q"],
  ["¬q∧(¬p→¬r)"],
  ["¬q→(p→r)", "(p→r)∨q", "p∧¬q→r"]
];
const ejercicio = Guia.dnd({
  bank: [document.getElementById('respuestas')],
  sources: document.querySelectorAll('#respuestas .draggable'),
  zones: document.querySelectorAll('.dropzone'),
  multi: true
});
Guia.quiz({
  button: '#g-verificar',
  items: ejercicio.items((valores, _, i) => respuestas[i].some(r => Guia.sameFormula(valores.join(''), r))),
  message: '#resultado'
});
