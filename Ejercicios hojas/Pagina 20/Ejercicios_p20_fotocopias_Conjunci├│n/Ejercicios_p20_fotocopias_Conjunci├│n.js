Guia.quiz({ button: '#parte1 button', items: Guia.checks(document.querySelectorAll('#parte1 input'), [false, true, false, true, true, true]), message: '#resultadoParte1' });
Guia.quiz({ button: '#parte2 button', items: Guia.radios(['parte2_1', 'parte2_2', 'parte2_3', 'parte2_4', 'parte2_5'], ['falso', 'verdadero', 'falso', 'falso', 'verdadero']), message: '#resultadoParte2' });
Guia.quiz({ button: '#quiz-form button', items: Guia.fields(document.querySelectorAll('#quiz-form input'), ['4', '1', '5', '3', '2']), message: '#result' });
