Guia.quiz({ button: '#parteA button', items: Guia.checks(document.querySelectorAll('#parteA input'), [false, false, true, false, true, false]), message: '#resultadoParteA' });
Guia.quiz({ button: '#parteB button', items: Guia.radios(['b1', 'b2', 'b3', 'b4', 'b5'], ["verdadero", "falso", "verdadero", "falso", "verdadero"]), message: '#resultadoParteB' });
