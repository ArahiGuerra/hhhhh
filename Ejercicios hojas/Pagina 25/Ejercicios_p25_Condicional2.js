Guia.quiz({
  button: '#quiz-form button',
  items: Guia.fields(document.querySelectorAll('#quiz-form input'), ["", "6", "", "", "", "3", "", "7", "5", "", "2", "1", "4"]),
  message: '#result'
});
