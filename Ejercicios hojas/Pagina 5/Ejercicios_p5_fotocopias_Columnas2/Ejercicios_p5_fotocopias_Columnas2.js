Guia.quiz({
  button: '#quiz-form button',
  items: Guia.fields(document.querySelectorAll('#quiz-form input'), ["e", "d", "b", "a", "c"]),
  message: '#result'
});
