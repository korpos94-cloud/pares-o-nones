/* ============================================================
   juego.js — EL PARES O NONES (pantalla y rondas)
   ------------------------------------------------------------
   Las reglas puras están en logica.js. Aquí está lo que se
   ve y se toca: quién canta, los botones de dedos, el
   marcador y la animación breve de cada ronda (los puños
   se agitan cerrados y luego se abren a la vez, como en la
   vida real).

   Contrato con la base (igual que en la plantilla):
     Juego.iniciar(modo, ajustes, avisos)
     Juego.detener()

   Una «partida» desde el menú es una serie de rondas hasta
   que alguien llega a los puntos elegidos (metaPuntos).
   Quien canta alterna en cada ronda. Al llegar a la meta
   sale el cartel de fin una sola vez y se puede jugar otra
   partida sin salir al menú.

   La elección es secreta hasta la revelación:
   - Contra la máquina, cuando canta ella, sus dedos se
     deciden ANTES de que elijas los tuyos (quedan guardados
     sin pintarse en ningún sitio), y cuando cantas tú, se
     deciden sin conocer tus dedos de esta ronda: solo usa
     tu historial de rondas anteriores.
   - En 1 contra 1 local, quien canta elige canto y dedos,
     se tapa la pantalla con «pasa el teléfono» y luego
     elige el otro.

   Accesibilidad (patrón de tus juegos): el resultado de
   cada ronda se pinta también con símbolo (✓ ganadora,
   ✕ perdedora, 🔒 elección secreta ya hecha), quien canta
   lleva 🎤 y la elección de cada jugador se escribe en
   palabras (canto y dedos, par o impar); los símbolos de
   resultado se ven con la ayuda para daltonismo de
   Ajustes (el CSS los enseña según data-daltonismo, así
   que se puede encender en mitad de partida y se aplica
   al instante). El resultado de la ronda y de la partida
   se anuncia al lector de pantalla (zona aria-live), los
   botones de canto y dedos dicen si están elegidos
   (aria-pressed) y si el teléfono pide «menos movimiento»
   no hay sacudida de puños y la espera se acorta.
   ============================================================ */

(function () {
  'use strict';

  var Logica = window.LogicaParesONones;

  // --- Estado: todo en un solo sitio, como manda la base ---
  var modo = 'maquina';        // 'maquina' | 'local'
  var dificultad = 'medio';    // solo para el modo máquina
  var meta = 5;                // puntos para ganar la partida
  var avisos = null;
  // Fases: 'eligiendo' | 'pasando' | 'animando' |
  //        'revelado' | 'fin-partida' | 'detenido'
  var fase = 'detenido';
  var marcador = { uno: 0, dos: 0 };
  var rondaNumero = 1;         // quien canta alterna por ronda
  var historialParidades = []; // paridades de tus dedos (modo máquina)
  var canto = null;            // 'pares' | 'nones' de esta ronda
  var seleccionCanto = null;   // canto tocado y aún sin confirmar
  var seleccionDedos = null;   // dedos tocados y aún sin confirmar
  var dedosCantante = null;    // dedos secretos de quien canta (local)
  var dedosMaquina = null;     // dedos ya decididos de la máquina
  var quienElige = 'cantante'; // en local: 'cantante' | 'otro'
  var temporizador = null;
  // Número de animación: sirve para que una revelación
  // programada de una ronda vieja no se cuele en la nueva
  // (p. ej. si sales al menú en mitad de la animación).
  var numeroAnimacion = 0;

  function $(id) { return document.getElementById(id); }

  function nombreUno() { return modo === 'local' ? 'Jugador 1' : 'Tú'; }
  function nombreDos() { return modo === 'local' ? 'Jugador 2' : 'La máquina'; }
  function cantanteEsUno() { return rondaNumero % 2 === 1; }
  function nombreCantante() { return cantanteEsUno() ? nombreUno() : nombreDos(); }
  function nombreOtro() { return cantanteEsUno() ? nombreDos() : nombreUno(); }

  // «Menos movimiento» del teléfono: sin sacudida de puños
  // y con la espera de la revelación acortada.
  function menosMovimiento() {
    return typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // Anuncio para lector de pantalla (zona aria-live oculta):
  // el resultado de cada ronda y de la partida, con marcador.
  function anunciar(texto) {
    $('anuncios').textContent = texto;
  }

  function textoMarcador() {
    return 'Marcador: ' + nombreUno() + ' ' + marcador.uno + ', ' +
      nombreDos() + ' ' + marcador.dos + '.';
  }

  // Los dedos como puntos: ● por dedo sacado, ○ por dedo guardado.
  function puntos(dedos) {
    return '●'.repeat(dedos) + '○'.repeat(5 - dedos);
  }

  // --- Pintar: la pantalla refleja el estado, nunca al revés ---
  function pintarMarcador() {
    $('marcadorUnoNombre').textContent = nombreUno();
    $('marcadorDosNombre').textContent = nombreDos();
    $('marcadorUno').textContent = String(marcador.uno);
    $('marcadorDos').textContent = String(marcador.dos);
    $('nombreUno').textContent = nombreUno();
    $('nombreDos').textContent = nombreDos();
    // Quién va ganando y quién canta esta ronda, también sin
    // color: con la ayuda para daltonismo, marco y ✓ para
    // quien va ganando y 🎤 en la cajita de quien canta.
    $('marcadorCajaUno').classList.toggle('va-ganando',
      marcador.uno > marcador.dos);
    $('marcadorCajaDos').classList.toggle('va-ganando',
      marcador.dos > marcador.uno);
    $('marcadorCajaUno').classList.toggle('cantante', cantanteEsUno());
    $('marcadorCajaDos').classList.toggle('cantante', !cantanteEsUno());
    $('cajaUno').classList.toggle('cantante', cantanteEsUno());
    $('cajaDos').classList.toggle('cantante', !cantanteEsUno());
    $('marcador').setAttribute('aria-label', textoMarcador() +
      ' Gana la partida quien llegue a ' + meta + ' puntos.' +
      ' Esta ronda canta ' + nombreCantante() + '.');
  }

  function manosNeutras() {
    // Puño cerrado para los dos: no revela los dedos de nadie.
    $('dedosUno').textContent = '✊';
    $('dedosDos').textContent = '✊';
    $('puntosUno').textContent = '';
    $('puntosDos').textContent = '';
    ['cajaUno', 'cajaDos'].forEach(function (id) {
      $(id).classList.remove('ganadora');
      $(id).classList.remove('perdedora');
      $(id).classList.remove('eligio-secreto');
      $(id).classList.remove('sacudiendo');
    });
    $('marcaUno').textContent = '';
    $('marcaDos').textContent = '';
    $('eleccionUno').textContent = '';
    $('eleccionDos').textContent = '';
  }

  // La elección de cada jugador en palabras bajo su mano:
  // quién canta (🎤) y a qué va el otro. Sin revelar dedos
  // hasta la revelación.
  function pintarCantoEnManos() {
    var textoCantante = canto
      ? '🎤 Canta ' + canto
      : '🎤 Le toca cantar';
    var textoOtro = canto
      ? 'Va a ' + Logica.cantoContrario(canto)
      : 'Va a lo contrario';
    $(cantanteEsUno() ? 'eleccionUno' : 'eleccionDos').textContent = textoCantante;
    $(cantanteEsUno() ? 'eleccionDos' : 'eleccionUno').textContent = textoOtro;
  }

  function decir(texto) {
    $('mensajeTexto').textContent = texto;
  }

  // ¿Se está eligiendo el canto en esta pantalla? Solo quien
  // canta elige canto; el otro solo elige dedos.
  function tocaElegirCanto() {
    if (modo === 'maquina') return cantanteEsUno();
    return quienElige === 'cantante';
  }

  function listoParaConfirmar() {
    if (fase !== 'eligiendo' || seleccionDedos === null) return false;
    if (tocaElegirCanto() && seleccionCanto === null) return false;
    return true;
  }

  function pintarControles() {
    var eligiendo = fase === 'eligiendo';
    $('zonaCanto').classList.toggle('oculta', !(eligiendo && tocaElegirCanto()));
    $('zonaDedos').classList.toggle('oculta', !eligiendo);
    $('btnConfirmar').classList.toggle('oculta', !eligiendo);
    $('btnConfirmar').disabled = !listoParaConfirmar();

    // Lo elegido: color, y además ✓ con la ayuda para
    // daltonismo y aria-pressed para lector de pantalla.
    $('btnPares').classList.toggle('seleccionado', seleccionCanto === 'pares');
    $('btnNones').classList.toggle('seleccionado', seleccionCanto === 'nones');
    $('btnPares').setAttribute('aria-pressed',
      seleccionCanto === 'pares' ? 'true' : 'false');
    $('btnNones').setAttribute('aria-pressed',
      seleccionCanto === 'nones' ? 'true' : 'false');
    for (var d = Logica.DEDOS_MIN; d <= Logica.DEDOS_MAX; d++) {
      $('btnDedos' + d).classList.toggle('seleccionado', seleccionDedos === d);
      $('btnDedos' + d).setAttribute('aria-pressed',
        seleccionDedos === d ? 'true' : 'false');
    }

    $('btnSiguienteRonda').classList.toggle('oculta', fase !== 'revelado');
    $('btnOtraPartida').classList.toggle('oculta', fase !== 'fin-partida');
  }

  // --- Flujo de la partida ---
  function empezarPartida() {
    numeroAnimacion++;
    // Avisar a la base: hay partida en curso, reglas bloqueadas.
    if (avisos && avisos.enCurso) avisos.enCurso();
    marcador = { uno: 0, dos: 0 };
    historialParidades = [];
    rondaNumero = 1;
    pintarMarcador();
    empezarRonda();
  }

  function empezarRonda() {
    canto = null;
    seleccionCanto = null;
    seleccionDedos = null;
    dedosCantante = null;
    dedosMaquina = null;
    fase = 'eligiendo';
    manosNeutras();
    pintarMarcador(); // el turno de canto puede haber cambiado

    if (modo === 'maquina') {
      if (cantanteEsUno()) {
        $('cantoTexto').textContent = '🎤 Te toca cantar';
        decir('Elige pares o nones y tus dedos. Gana la partida quien llegue a ' +
          meta + ' puntos.');
      } else {
        // La máquina canta y decide sus dedos AHORA, antes de
        // que elijas los tuyos. Quedan guardados sin pintarse:
        // no puede cambiarlos al ver tu elección.
        canto = Logica.elegirCantoMaquina(Math.random);
        dedosMaquina = Logica.elegirDedosMaquina(
          historialParidades, canto, true, dificultad, Math.random);
        $('cantoTexto').textContent = '🎤 La máquina canta: ' + canto;
        decir('La máquina canta «' + canto + '»: tú vas a ' +
          Logica.cantoContrario(canto) + '. Elige tus dedos.');
      }
      $('btnConfirmar').textContent = '¡A jugar!';
    } else {
      quienElige = 'cantante';
      $('cantoTexto').textContent = '🎤 Canta ' + nombreCantante();
      decir(nombreCantante() +
        ', te toca cantar: elige pares o nones y tus dedos en secreto.');
      $('btnConfirmar').textContent = 'Ya lo tengo';
    }
    pintarCantoEnManos();
    pintarControles();
  }

  function confirmar() {
    if (!listoParaConfirmar()) return;

    if (modo === 'maquina') {
      if (cantanteEsUno()) {
        canto = seleccionCanto;
        // La máquina elige ANTES de apuntar tus dedos en el
        // historial: solo conoce tus rondas anteriores. El
        // orden de estas líneas es la garantía de que no
        // hace trampa.
        dedosMaquina = Logica.elegirDedosMaquina(
          historialParidades, canto, false, dificultad, Math.random);
      }
      historialParidades.push(Logica.paridad(seleccionDedos));
      animar(seleccionDedos, dedosMaquina);
      return;
    }

    // Local, primera elección: quien canta, en secreto.
    if (quienElige === 'cantante') {
      canto = seleccionCanto;
      dedosCantante = seleccionDedos;
      seleccionDedos = null;
      fase = 'pasando';
      manosNeutras(); // sus dedos no se ven en ningún sitio
      // Solo se sabe QUE ya eligió y qué cantó (el canto es
      // público), nunca sus dedos: candado y texto.
      $(cantanteEsUno() ? 'cajaUno' : 'cajaDos')
        .classList.add('eligio-secreto');
      $(cantanteEsUno() ? 'marcaUno' : 'marcaDos').textContent = '🔒';
      pintarCantoEnManos();
      $(cantanteEsUno() ? 'eleccionUno' : 'eleccionDos').textContent =
        '🔒 Ya ha elegido (secreto): canta ' + canto;
      $('cantoTexto').textContent = '🎤 Canto: ' + canto;
      decir(nombreCantante() + ' ya ha cantado.');
      pintarControles();
      window.Pantallas.pasarTelefono(nombreOtro(), function () {
        if (fase !== 'pasando') return;
        fase = 'eligiendo';
        quienElige = 'otro';
        decir(nombreOtro() + ': han cantado «' + canto + '», tú vas a ' +
          Logica.cantoContrario(canto) + '. Elige tus dedos.');
        $('btnConfirmar').textContent = '¡Revelar!';
        pintarControles();
      });
      return;
    }

    // Local, segunda elección: a revelar.
    var dedosUno = cantanteEsUno() ? dedosCantante : seleccionDedos;
    var dedosDos = cantanteEsUno() ? seleccionDedos : dedosCantante;
    animar(dedosUno, dedosDos);
  }

  // La animación breve: puños agitándose un momento y luego
  // las dos manos se abren a la vez.
  function animar(dedosUno, dedosDos) {
    numeroAnimacion++;
    var animacion = numeroAnimacion;
    fase = 'animando';
    manosNeutras();
    if (!menosMovimiento()) {
      $('cajaUno').classList.add('sacudiendo');
      $('cajaDos').classList.add('sacudiendo');
    }
    pintarCantoEnManos();
    $('cantoTexto').textContent = '🎤 Canto: ' + canto;
    decir('¡Pares o nones!');
    pintarControles();
    window.Sonidos.clic();

    temporizador = setTimeout(function () {
      temporizador = null;
      // Si la animación ya no es esta (saliste al menú), la
      // revelación programada se descarta.
      if (animacion !== numeroAnimacion || fase !== 'animando') return;
      revelar(dedosUno, dedosDos);
    }, menosMovimiento() ? 150 : 900);
  }

  function revelar(dedosUno, dedosDos) {
    $('cajaUno').classList.remove('sacudiendo');
    $('cajaDos').classList.remove('sacudiendo');
    $('dedosUno').textContent = String(dedosUno);
    $('dedosDos').textContent = String(dedosDos);
    $('puntosUno').textContent = puntos(dedosUno);
    $('puntosDos').textContent = puntos(dedosDos);

    var suma = dedosUno + dedosDos;
    var dedosDelCantante = cantanteEsUno() ? dedosUno : dedosDos;
    var dedosDelOtro = cantanteEsUno() ? dedosDos : dedosUno;
    var ganaCantante =
      Logica.resultadoRonda(canto, dedosDelCantante, dedosDelOtro) === 'cantante';
    var ganaUno = ganaCantante === cantanteEsUno();

    // La elección de cada jugador en palabras: canto y
    // dedos, con su paridad. Y el resultado con símbolo
    // además de color: ✓ ganadora, ✕ perdedora (se ven con
    // la ayuda para daltonismo; ver juego.css).
    function textoEleccion(esCantante, dedos) {
      return (esCantante
        ? '🎤 Canta ' + canto
        : 'Va a ' + Logica.cantoContrario(canto)) +
        ' · ' + dedos + (dedos === 1 ? ' dedo' : ' dedos') +
        ' (' + (Logica.esPar(dedos) ? 'par' : 'impar') + ')';
    }
    $('eleccionUno').textContent = textoEleccion(cantanteEsUno(), dedosUno);
    $('eleccionDos').textContent = textoEleccion(!cantanteEsUno(), dedosDos);
    if (ganaUno) {
      marcador.uno++;
      $('cajaUno').classList.add('ganadora');
      $('cajaDos').classList.add('perdedora');
      $('marcaUno').textContent = '✓';
      $('marcaDos').textContent = '✕';
    } else {
      marcador.dos++;
      $('cajaDos').classList.add('ganadora');
      $('cajaUno').classList.add('perdedora');
      $('marcaDos').textContent = '✓';
      $('marcaUno').textContent = '✕';
    }
    pintarMarcador();

    var fraseGana;
    if (modo === 'maquina') {
      fraseGana = ganaUno ? '¡Ganas la ronda!' : 'Gana la máquina la ronda.';
      if (ganaUno) window.Sonidos.acierto();
      else window.Sonidos.error();
    } else {
      fraseGana = 'Gana ' + (ganaUno ? 'Jugador 1' : 'Jugador 2') + ' la ronda.';
      window.Sonidos.acierto();
    }
    var textoRonda = dedosUno + ' + ' + dedosDos + ' = ' + suma + ': ¡' +
      (Logica.esPar(suma) ? 'pares' : 'nones') + '! ' + fraseGana;
    decir(textoRonda);

    // ¿Alguien ha llegado a la meta? Fin de la partida.
    if (marcador.uno >= meta || marcador.dos >= meta) {
      fase = 'fin-partida';
      pintarControles();
      window.Sonidos.fin();
      var titulo;
      if (modo === 'maquina') {
        titulo = marcador.uno >= meta ? '¡Has ganado la partida! 🎉'
                                      : 'La máquina gana la partida 🤖';
      } else {
        titulo = '¡Gana ' + (marcador.uno >= meta ? 'Jugador 1' : 'Jugador 2') +
          ' la partida! 🎉';
      }
      var detalle = 'Marcador final: ' + nombreUno() + ' ' + marcador.uno +
        ' – ' + marcador.dos + ' ' + nombreDos() + '.';
      anunciar(textoRonda + ' ' + textoMarcador() + ' ' + titulo + ' ' + detalle);
      // Cartel de fin: la base lo enseña una sola vez por
      // partida y desbloquea las reglas entre partidas.
      avisos.fin(titulo, detalle);
      return;
    }

    fase = 'revelado';
    anunciar(textoRonda + ' ' + textoMarcador());
    pintarControles();
  }

  window.Juego = {
    iniciar: function (modoElegido, ajustes, avisosDeLaBase) {
      modo = modoElegido;
      dificultad = ajustes.dificultad || 'medio';
      meta = ajustes.metaPuntos || 5;
      avisos = avisosDeLaBase;

      $('modoTexto').textContent = modo === 'local'
        ? '👥 1 contra 1 local · a ' + meta + ' puntos'
        : '🤖 Contra la máquina · ' +
          { facil: 'Fácil', medio: 'Medio', dificil: 'Difícil' }[dificultad] +
          ' · a ' + meta + ' puntos';

      $('btnPares').onclick = function () {
        if (fase !== 'eligiendo') return;
        seleccionCanto = 'pares';
        window.Sonidos.clic();
        pintarControles();
      };
      $('btnNones').onclick = function () {
        if (fase !== 'eligiendo') return;
        seleccionCanto = 'nones';
        window.Sonidos.clic();
        pintarControles();
      };
      for (var d = Logica.DEDOS_MIN; d <= Logica.DEDOS_MAX; d++) {
        (function (dedos) {
          $('btnDedos' + dedos).onclick = function () {
            if (fase !== 'eligiendo') return;
            seleccionDedos = dedos;
            window.Sonidos.clic();
            pintarControles();
          };
        })(d);
      }
      $('btnConfirmar').onclick = confirmar;
      $('btnSiguienteRonda').onclick = function () {
        if (fase !== 'revelado') return;
        rondaNumero++; // en la siguiente canta el otro
        empezarRonda();
      };
      $('btnOtraPartida').onclick = function () {
        if (fase === 'fin-partida') empezarPartida();
      };

      empezarPartida();
    },

    detener: function () {
      fase = 'detenido';
      numeroAnimacion++; // invalida cualquier revelación programada
      if (temporizador !== null) {
        clearTimeout(temporizador);
        temporizador = null;
      }
    }
  };
})();
