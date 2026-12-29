Guia.quiz({
  button: '.container button',
  items: Guia.fields(document.querySelectorAll('input[id^="answer-"]'), ["4", "4", "8", "8", "32", "32"]),
  message: '#result'
});
