const correctAnswers = {
  1: { q1a: "FALSO O VERDADERO", q1b: "FALSO", q1c: "FALSO O VERDADERO" },
  2: { q2a: "FALSO", q2b: "VERDADERO", q2c: "VERDADERO" },
  3: { q3a: "FALSO O VERDADERO", q3b: "FALSO", q3c: "FALSO O VERDADERO" },
  4: { q4a: "VERDADERO", q4b: "FALSO", q4c: "VERDADERO" },
};

Object.entries(correctAnswers).forEach(([n, respuestas]) => {
  Guia.quiz({
    button: document.querySelector('#reactive-' + n + ' .confirm-btn'),
    items: Guia.fields(Object.keys(respuestas).map(id => document.getElementById(id)), Object.values(respuestas)),
    message: '#feedback-' + n
  });
});
