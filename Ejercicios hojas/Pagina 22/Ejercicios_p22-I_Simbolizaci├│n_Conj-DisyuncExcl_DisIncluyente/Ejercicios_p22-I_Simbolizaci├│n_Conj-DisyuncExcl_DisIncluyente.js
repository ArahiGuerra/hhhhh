Guia.quiz({
  button: '#check-btn',
  items: Guia.fields(document.querySelectorAll('#quiz-form input'), ["6", "10", "7", "4", "3", "8", "2", "9", "1", "5"]),
  message: '#result'
});
