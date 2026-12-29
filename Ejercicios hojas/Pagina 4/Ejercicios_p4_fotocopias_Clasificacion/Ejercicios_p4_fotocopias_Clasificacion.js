const clasificacion = Guia.dnd({
  bank: [document.getElementById('respuestas')],
  sources: document.querySelectorAll('#respuestas .draggable'),
  zones: document.querySelectorAll('.dropzone'),
  multi: true,
  unique: true
});
const items = clasificacion.items((valores, zona) => {
  const correctas = zona.dataset.correct.split(', ');
  return valores.length === correctas.length && correctas.every(c => valores.includes(c));
});
// Si solo faltan características (y no hay ninguna equivocada) se indica como pendiente.
items.forEach(item => {
  const calificar = item.state;
  item.state = () => {
    const valores = clasificacion.values(item.box), correctas = item.box.dataset.correct.split(', ');
    return valores.length < correctas.length && valores.every(v => correctas.includes(v)) ? 'miss' : calificar();
  };
});
Guia.quiz({ button: '#g-verificar', items, message: '#resultado' });
