const correctAnswers = {
  1: { q1a: "FALSO", q1b: "VERDADERO", q1c: "FALSO" },
  2: { q2a: "FALSO", q2b: "FALSO", q2c: "VERDADERO" },
  3: { q3a: "FALSO O VERDADERO", q3b: "FALSO O VERDADERO", q3c: "VERDADERO" },
  4: { q4a: "FALSO O VERDADERO", q4b: "VERDADERO", q4c: "FALSO O VERDADERO" },
};

Object.entries(correctAnswers).forEach(([n, respuestas]) => {
  Guia.quiz({
    button: document.querySelector('#reactive-' + n + ' .confirm-btn'),
    items: Guia.fields(Object.keys(respuestas).map(id => document.getElementById(id)), Object.values(respuestas)),
    message: '#feedback-' + n
  });
});
