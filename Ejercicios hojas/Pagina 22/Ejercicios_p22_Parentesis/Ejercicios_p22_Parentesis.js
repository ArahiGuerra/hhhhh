// Cada reactivo se califica al elegir y puede volver a intentarse.
const reactivos = Array.from(document.querySelectorAll('.question'));
const resultado = document.getElementById('g-resultado');
function reiniciar(r) { r.querySelectorAll('button').forEach(b => { Guia.mark(b, null); b.setAttribute('aria-pressed', 'false'); }); }
reactivos.forEach(r => {
  r.querySelectorAll('button').forEach(boton => {
    boton.removeAttribute('onclick');
    boton.classList.add('g-compact');
    boton.addEventListener('click', () => {
      reiniciar(r);
      boton.setAttribute('aria-pressed', 'true');
      Guia.mark(boton, boton.textContent.trim() === r.dataset.answer ? 'ok' : 'bad');
      const bien = document.querySelectorAll('.question button.g-ok').length;
      resultado.textContent = bien + ' de ' + reactivos.length + ' correctas.';
    });
  });
});
document.getElementById('g-borrar').addEventListener('click', () => { reactivos.forEach(reiniciar); resultado.textContent = ''; });
