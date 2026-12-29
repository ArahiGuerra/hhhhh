const casillas = Array.from(document.querySelectorAll('#form-parte1 input'));
Guia.quiz({ button: '#parte1 button', items: Guia.checks(casillas, casillas.map((_, i) => [1, 2, 3, 6].includes(i))), message: '#resultado-parte1' });
Guia.quiz({ button: '#parte2 button', items: Guia.fields(document.querySelectorAll('#form-parte2 select'), ['verdadero', 'falso']), message: '#resultado-parte2' });
