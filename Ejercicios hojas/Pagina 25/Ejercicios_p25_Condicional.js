// Casillas que sí se simbolizan como p → q (en orden de aparición).
const correctas1 = [0, 1, 2, 4, 8, 10];
const casillas = Array.from(document.querySelectorAll('#form-parte1 input'));
Guia.quiz({ button: '#parte1 button', items: Guia.checks(casillas, casillas.map((_, i) => correctas1.includes(i))), message: '#resultado-parte1' });
Guia.quiz({ button: '#parte2 button', items: Guia.fields(document.querySelectorAll('#form-parte2 select'), ['verdadero', 'verdadero', 'verdadero', 'verdadero', 'falso']), message: '#resultado-parte2' });
