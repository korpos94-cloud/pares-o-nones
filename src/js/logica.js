/* ============================================================
   logica.js — LAS REGLAS PURAS DEL PARES O NONES
   ------------------------------------------------------------
   Aquí no hay pantalla ni botones: solo el canto (pares o
   nones), los dedos de cada uno (de 0 a 5), la suma y cómo
   elige la máquina.

   Separarlo así tiene una ventaja práctica: las reglas se
   pueden probar solas, miles de veces, sin abrir el juego.
   Eso es lo que hace pruebas.mjs: comprueba las 72
   combinaciones posibles (2 cantos × 6 dedos × 6 dedos),
   que nunca hay empate, que la máquina no hace trampa
   (contra un jugador que varía al azar gana la mitad de
   las rondas, como todo el mundo) y que los marcadores de
   miles de partidas simuladas cuadran.

   La pizca de estrategia: la máquina de nivel medio y
   difícil RECUERDA si el jugador suele sacar dedos pares o
   impares y a veces saca justo la paridad que le conviene.
   Fíjate en que elegirDedosMaquina() recibe solo el
   HISTORIAL de paridades anteriores, nunca los dedos de
   esta ronda: no puede verlos, igual que en la vida real
   los dos sacáis la mano a la vez.

   Los números de las reglas (dedos mínimo y máximo, cuánto
   usa la máquina su memoria en cada nivel) viven como
   configuración en config.js (reglas.…); aquí se leen de
   ahí, con los valores de siempre como respaldo si la
   configuración no estuviera.
   ============================================================ */

(function (global) {
  'use strict';

  var reglas = (global.CONFIG_JUEGO && global.CONFIG_JUEGO.reglas) || {};

  // Los dedos van de 0 (puño cerrado) a 5. Con 0 incluido
  // hay tres pares (0, 2, 4) y tres impares (1, 3, 5): par
  // e impar quedan equilibrados. Sin el 0, el impar tendría
  // ventaja (1, 3, 5 contra 2, 4).
  var DEDOS_MIN = typeof reglas.dedosMin === 'number' ? reglas.dedosMin : 0;
  var DEDOS_MAX = typeof reglas.dedosMax === 'number' ? reglas.dedosMax : 5;

  function esDedosValido(dedos) {
    return Number.isInteger(dedos) && dedos >= DEDOS_MIN && dedos <= DEDOS_MAX;
  }

  // Paridad de un número: 0 si es par, 1 si es impar.
  function paridad(numero) {
    return Math.abs(numero) % 2;
  }

  function esPar(numero) {
    return paridad(numero) === 0;
  }

  // La paridad que hace ganar a quien canta `canto`:
  // cantar «pares» gana si la suma es par (0), cantar
  // «nones» gana si la suma es impar (1).
  function paridadDelCanto(canto) {
    return canto === 'pares' ? 0 : 1;
  }

  function cantoContrario(canto) {
    return canto === 'pares' ? 'nones' : 'pares';
  }

  /* ----------------------------------------------------------
     Resultado de una ronda: quién gana, 'cantante' o 'otro'.
     Nunca hay empate: la suma siempre es par o impar, y el
     canto cubre una de las dos.
     ---------------------------------------------------------- */
  function resultadoRonda(canto, dedosCantante, dedosOtro) {
    var suma = dedosCantante + dedosOtro;
    return paridad(suma) === paridadDelCanto(canto) ? 'cantante' : 'otro';
  }

  /* ----------------------------------------------------------
     La predicción de la máquina: la paridad de dedos que el
     jugador más ha repetido hasta ahora (0 par, 1 impar).
     Si hay empate entre las dos, se queda con la más
     reciente. Sin historial, no hay predicción.
     ---------------------------------------------------------- */
  function prediccionParidad(historialParidades) {
    if (!historialParidades || historialParidades.length === 0) return null;

    var pares = 0;
    var impares = 0;
    historialParidades.forEach(function (p) {
      if (p === 0) pares++;
      else if (p === 1) impares++;
    });
    if (pares === 0 && impares === 0) return null;
    if (pares > impares) return 0;
    if (impares > pares) return 1;
    return historialParidades[historialParidades.length - 1];
  }

  // Unos dedos al azar con la paridad pedida: entre los
  // tres pares (0, 2, 4) o los tres impares (1, 3, 5).
  function dedosConParidad(paridadPedida, azar) {
    var opciones = [];
    for (var d = DEDOS_MIN; d <= DEDOS_MAX; d++) {
      if (paridad(d) === paridadPedida) opciones.push(d);
    }
    return opciones[Math.floor(azar() * opciones.length)];
  }

  // Cada cuánto usa la máquina su memoria según el nivel
  // (de config.js). El resto de las veces elige al azar,
  // para que no sea imposible ganarle ni se vuelva
  // previsible ella misma.
  var memoriaConfig = reglas.memoriaMaquina || {};
  var PROB_USAR_MEMORIA = {
    facil: typeof memoriaConfig.facil === 'number' ? memoriaConfig.facil : 0,
    medio: typeof memoriaConfig.medio === 'number' ? memoriaConfig.medio : 0.4,
    dificil: typeof memoriaConfig.dificil === 'number' ? memoriaConfig.dificil : 0.75
  };

  /* ----------------------------------------------------------
     Elegir los dedos de la máquina según el nivel.
     `historialParidades` son las paridades de los dedos del
     jugador en rondas ANTERIORES (los de esta ronda no
     están y no pueden estar). `canto` es lo cantado en esta
     ronda, que en la vida real se dice en voz alta antes de
     sacar la mano, así que la máquina sí lo conoce.
     `maquinaCanta` dice si quien cantó fue la máquina.

     Cómo piensa cuando usa la memoria: predice la paridad
     de tus dedos y saca la paridad contraria a la que te
     haría ganar. La suma de paridades funciona así:
     paridad(suma) = paridad(tus dedos) + paridad(los suyos),
     contando solo si sale par o impar. Despejando sale la
     fórmula de abajo; las pruebas comprueban que, si la
     predicción acierta, la máquina gana siempre.

     Contra un jugador que repite siempre la misma paridad,
     el nivel difícil gana la mayoría de las rondas. Contra
     uno que varía al azar, gana la mitad, igual que el
     nivel fácil: la memoria solo sirve contra las
     costumbres.
     ---------------------------------------------------------- */
  function elegirDedosMaquina(historialParidades, canto, maquinaCanta, dificultad, azar) {
    azar = azar || Math.random;
    var prob = PROB_USAR_MEMORIA[dificultad] || 0;
    var prevista = prediccionParidad(historialParidades);

    if (prevista !== null && azar() < prob) {
      // La paridad de suma que haría ganar al jugador: si
      // canta el jugador, la de su canto; si canta la
      // máquina, la contraria a su canto.
      var paridadQueHaceGanarAlJugador = maquinaCanta
        ? 1 - paridadDelCanto(canto)
        : paridadDelCanto(canto);
      // Los dedos que, sumados a tu paridad prevista, dan la
      // paridad contraria a la que te haría ganar.
      var paridadDedosMaquina =
        paridadQueHaceGanarAlJugador ^ prevista ^ 1;
      return dedosConParidad(paridadDedosMaquina, azar);
    }
    // Azar puro: de 0 a 5, todos con la misma probabilidad.
    return DEDOS_MIN + Math.floor(azar() * (DEDOS_MAX - DEDOS_MIN + 1));
  }

  // El canto de la máquina cuando le toca cantar: al azar,
  // pares o nones con la misma probabilidad.
  function elegirCantoMaquina(azar) {
    azar = azar || Math.random;
    return azar() < 0.5 ? 'pares' : 'nones';
  }

  var LogicaParesONones = {
    DEDOS_MIN: DEDOS_MIN,
    DEDOS_MAX: DEDOS_MAX,
    esDedosValido: esDedosValido,
    paridad: paridad,
    esPar: esPar,
    paridadDelCanto: paridadDelCanto,
    cantoContrario: cantoContrario,
    resultadoRonda: resultadoRonda,
    prediccionParidad: prediccionParidad,
    dedosConParidad: dedosConParidad,
    elegirDedosMaquina: elegirDedosMaquina,
    elegirCantoMaquina: elegirCantoMaquina,
    PROB_USAR_MEMORIA: PROB_USAR_MEMORIA
  };

  global.LogicaParesONones = LogicaParesONones;
  // Para poder probarla también desde Node, si algún día hace falta.
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = LogicaParesONones;
  }
})(typeof window !== 'undefined' ? window : globalThis);
