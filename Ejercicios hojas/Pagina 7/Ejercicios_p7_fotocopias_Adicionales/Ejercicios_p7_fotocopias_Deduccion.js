document.querySelectorAll('.question').forEach(pregunta => {
  const casillas = Array.from(pregunta.querySelectorAll('input[type="checkbox"]'));
  Guia.quiz({ button: pregunta.querySelector('.checkAnswers'), items: Guia.checks(casillas, casillas.map(c => c.dataset.correct === 'true')), message: '#' + (pregunta.querySelector('.result').id = 'res-' + Math.random().toString(36).slice(2)) });
});
