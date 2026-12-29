// Se acepta la columna propuesta o su inversa: ambas cubren todas las combinaciones.
function combinaciones(boton, tabla, columna) {
  const campos = Array.from(tabla.querySelectorAll('input'));
  const inversa = columna.map(v => (v === 'V' ? 'F' : 'V'));
  const parecido = clave => campos.filter((c, i) => c.value.trim().toUpperCase() === clave[i]).length;
  const items = Guia.fields(campos, columna, { upper: true, mini: true });
  items.forEach((item, i) => {
    item.state = () => {
      const valor = campos[i].value.trim().toUpperCase();
      if (!valor) return 'miss';
      const clave = parecido(inversa) > parecido(columna) ? inversa : columna;
      return valor === clave[i] ? 'ok' : 'bad';
    };
  });
  const mensaje = document.createElement('p');
  mensaje.id = boton.id + '-resultado';
  boton.after(mensaje);
  Guia.quiz({ button: boton, items, message: '#' + mensaje.id });
}

const tablas = document.querySelectorAll('.container table');
combinaciones(document.getElementById('validar1'), tablas[0], 'VFVF'.split(''));
combinaciones(document.getElementById('validar2'), tablas[1], 'VVFFVVFF'.split(''));
