Guia.quiz({ button: '#parteA button', items: Guia.checks(document.querySelectorAll('#parteA input'), [true, false, false, true, true]), message: '#resultadoParteA' });
Guia.quiz({ button: '#parteB button', items: Guia.radios(['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7'], ['verdadero', 'verdadero', 'verdadero', 'verdadero', 'falso', 'verdadero', 'falso']), message: '#resultadoParteB' });
