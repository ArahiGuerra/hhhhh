const questions = [
    { id: 1, text: ['[', '(', 'p', '"→"', 'q', ')', '"ꓥ"', 'p', ']', '*→*', 'q'], correct: '→' },
    { id: 2, text: ['[', '(', 'p', '"→"', 'q', ')', '"ꓥ"', '"¬"', 'q', ']', '*→*', '"¬"', 'p'], correct: '→' },
    { id: 3, text: ['(', 'p', '→', 'q', ')', '*ꓥ*', '(', '¬', 'q', '→', '¬', 'p', ')'], correct: 'ꓥ' },
    { id: 4, text: ['[', '(', 'p', '"→"', 'q', ')', '"ꓥ"', '(', 'q', '"→"', 'p', ')', ']', '*↔*', '(', 'p', '"↔"', 'q', ')'], correct: '↔'},
    { id: 5, text: ['"¬"', '(', 'p', '"V"', 'q', ')', '*↔*', '(', '"¬"', 'p', '"ꓥ"', '"¬"', 'q', ')'], correct: '↔'},
    { id: 6, text: ['*¬*', '[', '(', 'p', '"V"', 'q', ')', '"↔"', '(', '"¬"', 'p', '"ꓥ"', '"¬"', 'q', ')', ']'], correct: '¬'},
    { id: 7, text: ['"¬"', '(', 'p', '"ꓥ"', 'q', ')', '*↔*', '(', '"¬"', 'p', '"V"', '"¬"', 'q', ')'], correct: '↔'},
  ];

const container = document.getElementById('questions-container');
const resultado = document.createElement('p');
resultado.className = 'g-result';
const elegidos = () => container.querySelectorAll('span.correct, span.incorrect');
function contar() {
  const bien = container.querySelectorAll('span.correct').length;
  resultado.textContent = elegidos().length ? bien + ' de ' + questions.length + ' correctas. Puedes cambiar tu respuesta.' : '';
}

questions.forEach(({ text, correct }) => {
  const fila = document.createElement('div');
  fila.className = 'question';
  // El operador principal es el que viene marcado con *asteriscos*.
  const principal = text.findIndex(t => t.includes('*' + correct + '*'));
  text.forEach((token, i) => {
    const span = document.createElement('span');
    span.textContent = token.replace(/[*"]/g, '');
    if (['¬', 'ꓥ', 'V', '→', '↔'].includes(span.textContent)) {
      span.classList.add('operator');
      span.tabIndex = 0;
      span.setAttribute('role', 'button');
      const elegir = () => {
        fila.querySelectorAll('span').forEach(s => s.classList.remove('correct', 'incorrect'));
        span.classList.add(i === principal ? 'correct' : 'incorrect');
        span.title = i === principal ? 'Correcto' : 'Incorrecto';
        contar();
      };
      span.addEventListener('click', elegir);
      span.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(); } });
    }
    fila.appendChild(span);
  });
  container.appendChild(fila);
});

const borrar = document.createElement('button');
borrar.type = 'button';
borrar.className = 'g-btn';
borrar.textContent = 'Borrar todo';
borrar.addEventListener('click', () => { elegidos().forEach(s => s.classList.remove('correct', 'incorrect')); contar(); });
container.after(resultado, borrar);
