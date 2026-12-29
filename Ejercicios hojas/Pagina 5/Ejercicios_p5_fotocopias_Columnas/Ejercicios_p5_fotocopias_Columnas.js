Guia.quiz({
  button: '#quiz-form button',
  items: Guia.fields(document.querySelectorAll('#quiz-form input'), ["", "4", "1", "2", "5", "3", ""]),
  message: '#result'
});
