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
     Juego.repintar()
       Volver a pintar los textos de la partida en el idioma
       elegido, sin perder el estado. La base lo llama al
       cambiar el idioma, también en mitad de una partida.
     Juego.detener()

   Dos normas de la base que este juego también sigue:
     · Los TEXTOS viven en src/idiomas/ (un archivo por
       idioma) y se piden con Idiomas.t('clave'). Aquí no se
       escribe ningún texto suelto para el jugador.
     · Las REGLAS viven como configuración en config.js
       (reglas.…). Aquí se leen de ahí, no se escriben los
       números sueltos en la lógica.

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
   Repintar por un cambio de idioma nunca enseña esos dedos
   secretos: los textos se rehacen desde el estado, y en
   las fases de elección el estado que se pinta es solo el
   canto (público) y el candado de «ya ha elegido».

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
  // Resultado ya revelado de la ronda, para poder repintar
  // sus textos si cambia el idioma. Solo existe tras la
  // revelación: antes no hay dedos que pintar.
  var ultimoResultado = null;  // { dedosUno, dedosDos, ganaUno }
  var temporizador = null;
  // Número de animación: sirve para que una revelación
  // programada de una ronda vieja no se cuele en la nueva
  // (p. ej. si sales al menú en mitad de la animación).
  var numeroAnimacion = 0;

  function $(id) { return document.getElementById(id); }
  function t(clave, parametros) { return window.Idiomas.t(clave, parametros); }
  function reglas() {
    return (window.CONFIG_JUEGO && window.CONFIG_JUEGO.reglas) || {};
  }

  function nombreUno() {
    return t(modo === 'local' ? 'jugador.uno' : 'jugador.tu');
  }
  function nombreDos() {
    return t(modo === 'local' ? 'jugador.dos' : 'jugador.maquina');
  }
  function cantanteEsUno() { return rondaNumero % 2 === 1; }
  function nombreCantante() { return cantanteEsUno() ? nombreUno() : nombreDos(); }
  function nombreOtro() { return cantanteEsUno() ? nombreDos() : nombreUno(); }
  // El canto en palabras del idioma elegido ('pares'/'nones'
  // son el valor interno; el texto sale de src/idiomas/).
  function textoCanto(valor) { return t('canto.' + valor); }
  function textoContrario() {
    return textoCanto(Logica.cantoContrario(canto));
  }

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
    return t('marcador.texto', {
      uno: nombreUno(), puntosUno: marcador.uno,
      dos: nombreDos(), puntosDos: marcador.dos
    });
  }

  // Los dedos como puntos: ● por dedo sacado, ○ por dedo guardado.
  function puntos(dedos) {
    return '●'.repeat(dedos) + '○'.repeat(Logica.DEDOS_MAX - dedos);
  }

  // --- Pintar: la pantalla refleja el estado, nunca al revés ---
  function pintarModo() {
    $('modoTexto').textContent = modo === 'local'
      ? t('partida.modoLocal', { meta: meta })
      : t('partida.modoMaquina', {
          dificultad: t('dificultad.' + dificultad), meta: meta
        });
  }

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
    $('marcador').setAttribute('aria-label', t('marcador.aria', {
      marcador: textoMarcador(), meta: meta, nombre: nombreCantante()
    }));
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

  // La elección de cada jugador en palabras bajo su mano.
  // Antes de la revelación solo se pinta quién canta (🎤) y
  // a qué va el otro, y en local el candado de quien ya
  // eligió en secreto: nunca sus dedos. Tras revelar, el
  // canto y los dedos de cada uno, con su paridad.
  function pintarCantoEnManos() {
    var idCantante = cantanteEsUno() ? 'eleccionUno' : 'eleccionDos';
    var idOtro = cantanteEsUno() ? 'eleccionDos' : 'eleccionUno';

    if (ultimoResultado &&
        (fase === 'revelado' || fase === 'fin-partida')) {
      function textoEleccion(esCantante, dedos) {
        return t(esCantante
          ? 'eleccion.cantaConDedos' : 'eleccion.vaAConDedos', {
          canto: textoCanto(esCantante
            ? canto : Logica.cantoContrario(canto)),
          dedos: dedos,
          palabraDedos: t(dedos === 1 ? 'dedos.singular' : 'dedos.plural'),
          paridad: t(Logica.esPar(dedos) ? 'paridad.par' : 'paridad.impar')
        });
      }
      $('eleccionUno').textContent =
        textoEleccion(cantanteEsUno(), ultimoResultado.dedosUno);
      $('eleccionDos').textContent =
        textoEleccion(!cantanteEsUno(), ultimoResultado.dedosDos);
      return;
    }

    var secretoYaElegido = modo === 'local' && dedosCantante !== null &&
      (fase === 'pasando' ||
        (fase === 'eligiendo' && quienElige === 'otro'));
    $(idCantante).textContent = secretoYaElegido
      ? t('eleccion.secreto', { canto: textoCanto(canto) })
      : canto
        ? t('eleccion.canta', { canto: textoCanto(canto) })
        : t('eleccion.leTocaCantar');
    $(idOtro).textContent = canto
      ? t('eleccion.vaA', { canto: textoContrario() })
      : t('eleccion.vaContrario');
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

  // El texto de la ronda ya revelada («2 + 3 = 5: ¡nones! …»).
  function textoRonda() {
    var suma = ultimoResultado.dedosUno + ultimoResultado.dedosDos;
    var fraseGana;
    if (modo === 'maquina') {
      fraseGana = t(ultimoResultado.ganaUno
        ? 'resultado.ganasRonda' : 'resultado.ganaMaquinaRonda');
    } else {
      fraseGana = t('resultado.ganaNombreRonda', {
        nombre: ultimoResultado.ganaUno ? nombreUno() : nombreDos()
      });
    }
    return t('resultado.suma', {
      dedosUno: ultimoResultado.dedosUno,
      dedosDos: ultimoResultado.dedosDos,
      suma: suma,
      canto: textoCanto(Logica.esPar(suma) ? 'pares' : 'nones'),
      frase: fraseGana
    });
  }

  function tituloFin() {
    if (modo === 'maquina') {
      return t(marcador.uno >= meta
        ? 'fin.ganasPartida' : 'fin.maquinaGanaPartida');
    }
    return t('fin.ganaNombrePartida', {
      nombre: marcador.uno >= meta ? nombreUno() : nombreDos()
    });
  }

  function detalleFin() {
    return t('fin.marcadorFinal', {
      uno: nombreUno(), puntosUno: marcador.uno,
      puntosDos: marcador.dos, dos: nombreDos()
    });
  }

  // Todos los textos de la partida, rehechos desde el
  // estado. Es lo que se llama al avanzar la ronda y también
  // al cambiar el idioma (repintar): como solo lee el
  // estado, no pierde la partida ni enseña dedos secretos.
  function pintarTextosPartida() {
    pintarModo();
    pintarMarcador();

    if (fase === 'eligiendo') {
      if (modo === 'maquina') {
        if (cantanteEsUno()) {
          $('cantoTexto').textContent = t('partida.teTocaCantar');
          decir(t('partida.eligeCantoYDedos', { meta: meta }));
        } else {
          $('cantoTexto').textContent = t('partida.maquinaCanta', {
            canto: textoCanto(canto)
          });
          decir(t('partida.maquinaCantaMensaje', {
            canto: textoCanto(canto), contrario: textoContrario()
          }));
        }
        $('btnConfirmar').textContent = t('partida.aJugar');
      } else if (quienElige === 'cantante') {
        $('cantoTexto').textContent = t('partida.cantaNombre', {
          nombre: nombreCantante()
        });
        decir(t('partida.cantaNombreMensaje', {
          nombre: nombreCantante()
        }));
        $('btnConfirmar').textContent = t('partida.yaLoTengo');
      } else {
        $('cantoTexto').textContent = t('partida.cantoActual', {
          canto: textoCanto(canto)
        });
        decir(t('partida.hanCantado', {
          nombre: nombreOtro(), canto: textoCanto(canto),
          contrario: textoContrario()
        }));
        $('btnConfirmar').textContent = t('partida.revelar');
      }
    } else if (fase === 'pasando') {
      $('cantoTexto').textContent = t('partida.cantoActual', {
        canto: textoCanto(canto)
      });
      decir(t('partida.yaHaCantado', { nombre: nombreCantante() }));
    } else if (fase === 'animando') {
      $('cantoTexto').textContent = t('partida.cantoActual', {
        canto: textoCanto(canto)
      });
      decir(t('partida.grito'));
    } else if (fase === 'revelado' || fase === 'fin-partida') {
      $('cantoTexto').textContent = t('partida.cantoActual', {
        canto: textoCanto(canto)
      });
      decir(textoRonda());
    }

    pintarCantoEnManos();
    pintarControles();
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
    ultimoResultado = null;
    fase = 'eligiendo';
    manosNeutras();
    pintarMarcador(); // el turno de canto puede haber cambiado

    if (modo === 'maquina') {
      if (!cantanteEsUno()) {
        // La máquina canta y decide sus dedos AHORA, antes de
        // que elijas los tuyos. Quedan guardados sin pintarse:
        // no puede cambiarlos al ver tu elección.
        canto = Logica.elegirCantoMaquina(Math.random);
        dedosMaquina = Logica.elegirDedosMaquina(
          historialParidades, canto, true, dificultad, Math.random);
      }
    } else {
      quienElige = 'cantante';
    }
    pintarTextosPartida();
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
      pintarTextosPartida();
      window.Pantallas.pasarTelefono(
        function () { return nombreOtro(); },
        function () {
          if (fase !== 'pasando') return;
          fase = 'eligiendo';
          quienElige = 'otro';
          pintarTextosPartida();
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
    pintarTextosPartida();
    window.Sonidos.clic();

    var espera = menosMovimiento()
      ? (reglas().esperaMenosMovimientoMs || 150)
      : (reglas().esperaRevelacionMs || 900);
    temporizador = setTimeout(function () {
      temporizador = null;
      // Si la animación ya no es esta (saliste al menú), la
      // revelación programada se descarta.
      if (animacion !== numeroAnimacion || fase !== 'animando') return;
      revelar(dedosUno, dedosDos);
    }, espera);
  }

  function revelar(dedosUno, dedosDos) {
    $('cajaUno').classList.remove('sacudiendo');
    $('cajaDos').classList.remove('sacudiendo');
    $('dedosUno').textContent = String(dedosUno);
    $('dedosDos').textContent = String(dedosDos);
    $('puntosUno').textContent = puntos(dedosUno);
    $('puntosDos').textContent = puntos(dedosDos);

    var dedosDelCantante = cantanteEsUno() ? dedosUno : dedosDos;
    var dedosDelOtro = cantanteEsUno() ? dedosDos : dedosUno;
    var ganaCantante =
      Logica.resultadoRonda(canto, dedosDelCantante, dedosDelOtro) === 'cantante';
    var ganaUno = ganaCantante === cantanteEsUno();
    ultimoResultado = {
      dedosUno: dedosUno, dedosDos: dedosDos, ganaUno: ganaUno
    };

    // El resultado con símbolo además de color: ✓ ganadora,
    // ✕ perdedora (se ven con la ayuda para daltonismo; ver
    // juego.css). La elección en palabras la pinta
    // pintarTextosPartida desde ultimoResultado.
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

    if (modo === 'maquina') {
      if (ganaUno) window.Sonidos.acierto();
      else window.Sonidos.error();
    } else {
      window.Sonidos.acierto();
    }

    // ¿Alguien ha llegado a la meta? Fin de la partida.
    if (marcador.uno >= meta || marcador.dos >= meta) {
      fase = 'fin-partida';
      pintarTextosPartida();
      window.Sonidos.fin();
      anunciar(textoRonda() + ' ' + textoMarcador() + ' ' +
        tituloFin() + ' ' + detalleFin());
      // Cartel de fin: la base lo enseña una sola vez por
      // partida y desbloquea las reglas entre partidas.
      avisos.fin(tituloFin(), detalleFin());
      return;
    }

    fase = 'revelado';
    pintarTextosPartida();
    anunciar(textoRonda() + ' ' + textoMarcador());
  }

  window.Juego = {
    iniciar: function (modoElegido, ajustes, avisosDeLaBase) {
      modo = modoElegido;
      dificultad = ajustes.dificultad || 'medio';
      meta = ajustes.metaPuntos || reglas().metaPorDefecto || 5;
      avisos = avisosDeLaBase;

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

    // Al cambiar el idioma: repintar los textos de la
    // partida desde el estado, sin perderla y sin enseñar
    // la elección secreta. Si el cartel de fin está puesto,
    // también se repinta en el idioma nuevo.
    repintar: function () {
      if (fase === 'detenido') return;
      pintarTextosPartida();
      if (fase === 'fin-partida' && window.Pantallas.actualizarCartel) {
        window.Pantallas.actualizarCartel(tituloFin(), detalleFin());
      }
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
