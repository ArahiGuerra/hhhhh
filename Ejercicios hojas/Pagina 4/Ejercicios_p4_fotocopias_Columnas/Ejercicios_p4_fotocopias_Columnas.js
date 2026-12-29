Guia.quiz({
  button: '#quiz-form button',
  items: Guia.fields(document.querySelectorAll('#quiz-form input'), ["7", "5", "8", "2", "4", "1", "6", "3"]),
  message: '#result'
});
