const visor = document.getElementById('resultado');

const OPERADORES = ['+', '−', '×', '÷', '%'];


function prepararExpresion(expr) {
  return expr
    .replace(/×/g, '*')   
    .replace(/÷/g, '/')
    .replace(/−/g, '-');
}

/** Animación visual de feedback */
function flashVisor(tipo) {
  visor.classList.remove('resultado-ok', 'resultado-err');
  void visor.offsetWidth; // forzar reflow para reiniciar animación CSS
  visor.classList.add(tipo);
  setTimeout(() => visor.classList.remove(tipo), 400);
}

// ── Funciones globales (llamadas desde los onclick del HTML)

/** Agrega un dígito o el punto decimal al visor */
function agregarNumero(digito) {
  const actual = visor.value;

  // Visor en "0" + número distinto → reemplazar el cero
  if (actual === '0' && digito !== '.' && digito !== '00') {
    visor.value = digito;
    return;
  }

  // Visor en "0" + punto → "0."
  if (actual === '0' && digito === '.') {
    visor.value = '0.';
    return;
  }

  // No agregar "00" si el visor solo muestra cero
  if (digito === '00' && actual === '0') return;

  // No permitir más de un punto en el segmento numérico actual
  if (digito === '.') {
    // Obtener el último segmento (después del último operador)
    const segmentos = actual.split(/[\+\−\×\÷]/);
    const ultimo = segmentos[segmentos.length - 1];
    if (ultimo.includes('.')) return;
  }

  visor.value = actual + digito;
}

/** Agrega un operador al visor */
function agregarOperador(op) {
  const actual = visor.value;

  // Operador como primer carácter → inválido
  if (actual === '0' || actual === '') {
    alert('El formato usado no es válido!');
    return;
  }

  // Si el último carácter es operador → reemplazarlo
  const ultimo = actual[actual.length - 1];
  if (OPERADORES.includes(ultimo)) {
    // value.slice(): quita el último carácter para sustituirlo
    visor.value = actual.slice(0, -1) + op;
    return;
  }

  visor.value = actual + op;
}

/** Divide el número actual entre 100 */
function calcularPorcentaje() {
  try {
    const expr = prepararExpresion(visor.value);
    const resultado = eval(expr) / 100;   // eval() evalúa la expresión
    visor.value = String(resultado);
  } catch {
    visor.value = 'Error';
    flashVisor('resultado-err');
  }
}

/** Borra el último carácter */
function borrarUltimo() {
  const actual = visor.value;
  if (actual.length <= 1) {
    visor.value = '0';
    return;
  }
  // value.slice(): devuelve el string sin el último carácter
  visor.value = actual.slice(0, -1);
}

/** Limpia el visor completamente */
function limpiar() {
  visor.value = '0';
}

/** Evalúa la expresión matemática */
function evaluar() {
  const expresionVisual = visor.value;

  try {
    const expr = prepararExpresion(expresionVisual);

    // Detectar división por cero antes de evaluar
    if (/\/\s*0(?!\.)/.test(expr)) {
      throw new Error('División por cero');  // throw new Error personalizado
    }

    // eval() interpreta la cadena como expresión JavaScript
    const resultado = eval(expr);

    if (resultado === undefined || resultado === null || isNaN(resultado)) {
      throw new Error('Resultado inválido');
    }

    // Redondear para evitar flotantes largos (ej. 0.1+0.2)
    const redondeado = parseFloat(resultado.toPrecision(12));

    flashVisor('resultado-ok');
    visor.value = String(redondeado);

    // Restablecer a 0 después de 3 segundos
    setTimeout(() => { visor.value = '0'; }, 3000);

  } catch (error) {
    // try-catch: captura errores de eval y los lanzados con throw
    flashVisor('resultado-err');
    visor.value = 'Error';
    setTimeout(() => { visor.value = '0'; }, 2000);
  }
}
