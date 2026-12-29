Guia.quiz({
  button: '#quiz-form button',
  items: Guia.fields(document.querySelectorAll('#quiz-form input'), ["4", "", "1", "3", "6", "2", "", "5"]),
  message: '#result'
});
