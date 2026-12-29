/* Elaboración de tablas de verdad IV: la solución de cada celda se calcula a partir de la fórmula. */
function tablaDeVerdad(columnas) {
  'use strict';
  const G = window.Guia;
  const pasos = [
    [null, 'resultado2', 'tablaNueva'], ['tablaNueva', 'resultado3', 'tablaCuarta'],
    ['tablaCuarta', 'resultado4', 'tablaFinal'], ['tablaFinal', 'resultadoFinal', null]
  ];

  // Preguntas sobre qué columnas se relacionan (si el ejercicio las tiene).
  if (columnas) {
    const boton = document.querySelector('#formulario button');
    const items = [];
    Object.entries(columnas).forEach(([col, correctas]) => {
      const inputs = correctas.length === 1 && !document.getElementById(col + '_2') ? [document.getElementById(col) || document.getElementById(col + '_1')] : correctas.map((_, i) => document.getElementById(col + '_' + (i + 1)));
      G.fields(inputs, correctas.map(() => correctas)).forEach((item, i) => {
        const base = item.state;
        // Las dos columnas de una misma pregunta deben ser distintas.
        item.state = () => base() === 'ok' && inputs.slice(0, i).some(o => o.value.trim() === inputs[i].value.trim()) ? 'bad' : base();
        items.push(item);
      });
    });
    G.quiz({ button: boton, items, message: '#resultado' });
  }

  // Tablas: fila 1 = encabezados numerados, fila 2 = esquema, resto = valores.
  Array.from(document.querySelectorAll('table')).forEach(tabla => {
    const inputs = Array.from(tabla.querySelectorAll('input'));
    if (!inputs.length) return;
    const esquema = Array.from(tabla.rows[1].cells).map(c => c.textContent.replace(/\s/g, ''));
    let k = 0; const variables = [];
    while (/^[a-z]$/.test(esquema[k] || '') && !variables.includes(esquema[k])) variables.push(esquema[k++]);
    const simbolos = [], columna = [];
    esquema.slice(k).forEach((celda, j) => G.tokens(celda).forEach(s => { simbolos.push(s); columna.push(j + k); }));
    const porColumna = {};
    (function recorrer(n) { const c = columna[n.i]; if (!porColumna[c]) porColumna[c] = n; (n.args || []).forEach(recorrer); })(G.parse(simbolos));

    const respuestas = inputs.map(input => {
      const celda = input.closest('td'), valores = {};
      variables.forEach((v, j) => { valores[v] = celda.parentNode.cells[j].textContent.trim() === 'V'; });
      return G.evaluate(porColumna[celda.cellIndex], valores) ? 'V' : 'F';
    });

    const contenedor = tabla.closest('[id^="tabla"]');
    const paso = pasos.find((p, i) => i === 0 ? contenedor.id === 'tablaAntigua' : contenedor.id === p[0]);
    const siguiente = paso[2] && document.getElementById(paso[2]);
    G.quiz({
      button: contenedor.querySelector('button'),
      items: G.fields(inputs, respuestas, { upper: true, mini: true }),
      message: '#' + paso[1],
      onSuccess: () => { if (siguiente) { siguiente.style.display = 'block'; siguiente.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } }
    });
  });
}
