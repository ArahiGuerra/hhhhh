const tabla = Guia.dnd({
  bank: document.querySelectorAll('.options'),
  sources: document.querySelectorAll('.options > div'),
  zones: document.querySelectorAll('td.dropzone')
});
const correctas = ["V", "F", "F", "V"];
Guia.quiz({ button: '#check', items: tabla.items((valores, _, i) => valores[0] === correctas[i]), message: '#message' });
