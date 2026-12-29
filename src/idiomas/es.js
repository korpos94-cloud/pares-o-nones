/* ============================================================
   es.js — LOS TEXTOS EN ESPAÑOL
   ------------------------------------------------------------
   Aquí viven TODOS los textos que ve (o escucha con lector
   de pantalla) el jugador: menú, ajustes, cómo se juega,
   la partida, el marcador, los anuncios y «pasa el
   teléfono».

   Cada texto tiene una clave (p. ej. 'menu.ajustes') y el
   resto del juego pide el texto por su clave, nunca lo
   escribe suelto. Así, para traducir el juego basta con
   rellenar el archivo de ese idioma con las mismas claves.

   El español es el idioma de respaldo: si a otro idioma le
   falta un texto, ese texto sale en español mientras tanto.

   Algunos textos llevan huecos entre llaves, como {meta}:
   el juego rellena el hueco con el número o nombre que
   toque en cada momento.
   ============================================================ */

window.IDIOMAS_JUEGO = window.IDIOMAS_JUEGO || {};

window.IDIOMAS_JUEGO.es = {
  codigo: 'es',
  nombre: 'Español',
  textos: {
    // Nombre e identidad del juego
    'juego.titulo': 'Pares o nones',
    'version.etiqueta': 'Versión {numero}',
    'juego.subtitulo': 'Canta pares o nones, saca tus dedos y a ver qué suma sale. Contra la máquina o contra alguien en el mismo teléfono.',
    'juego.descripcion': 'Pares o nones: contra la máquina o 1 contra 1 local, gratis y sin conexión',

    // Menú de inicio
    'menu.jugarMaquina': 'Jugador contra máquina',
    'menu.dificultadMaquina': 'Dificultad de la máquina',
    'menu.jugarLocal': '1 contra 1 local',
    'menu.jugarOnline': '1 contra 1 online',
    'menu.proximamente': 'Próximamente',
    'menu.ajustes': 'Ajustes',
    'menu.comoSeJuega': 'Cómo se juega',

    // Dificultades (menú, ajustes y barra de partida)
    'dificultad.facil': 'Fácil',
    'dificultad.medio': 'Medio',
    'dificultad.dificil': 'Difícil',

    // Pantalla de ajustes
    'ajustes.titulo': 'Ajustes',
    'ajustes.idioma': 'Idioma',
    'ajustes.tema': 'Tema visual',
    'ajustes.sonidos': 'Sonidos',
    'ajustes.daltonismo': 'Ayuda para daltonismo',
    'ajustes.volumen': 'Volumen',
    'ajustes.dificultadRegla': 'Dificultad (regla)',
    'ajustes.metaRegla': 'Puntos para ganar (regla)',
    'ajustes.meta3': '3 puntos',
    'ajustes.meta5': '5 puntos',
    'ajustes.meta10': '10 puntos',
    'ajustes.notaBloqueo': 'La dificultad y los puntos para ganar están bloqueados mientras hay partida en curso.',

    // Temas visuales
    'tema.clasico': 'Clásico',
    'tema.oscuro': 'Oscuro',
    'tema.claro': 'Claro',

    // Botones que se repiten
    'comun.volver': 'Volver',
    'comun.salir': 'Salir',
    'comun.vale': 'Vale',

    // Cómo se juega (una frase por línea; los números salen
    // de las reglas de config.js)
    'comoSeJuega.titulo': 'Cómo se juega',
    'comoSeJuega.linea1': 'En cada ronda, uno de los dos canta: elige «pares» o «nones». El otro va a lo contrario. Quien canta alterna en cada ronda.',
    'comoSeJuega.linea2': 'Después, los dos sacáis a la vez los dedos de una mano: de {dedosMin} (puño cerrado) a {dedosMax}. Se suma lo de los dos: si la suma es par, gana quien cantó pares; si es impar, quien cantó nones. Nunca hay empate.',
    'comoSeJuega.linea3': 'El 0 cuenta como dedos sacados (puño cerrado) para que par e impar tengan las mismas posibilidades: con dedos de {dedosMin} a {dedosMax} hay tres pares y tres impares.',
    'comoSeJuega.linea4': 'Cada ronda ganada suma un punto en el marcador. Gana la partida quien llegue primero a los puntos elegidos en Ajustes ({metaPorDefecto} de fábrica; también puede ser a 3 o a 10).',
    'comoSeJuega.linea5': 'Niveles de la máquina: fácil saca los dedos al azar; medio y difícil recuerdan si sueles sacar dedos pares o impares y a veces sacan justo lo que les conviene (difícil, más a menudo). No ve tus dedos de esta ronda, solo los de las anteriores: si siempre sacas lo mismo, te pillará; varía y vuelve a ser suerte.',
    'comoSeJuega.linea6': 'En 1 contra 1 local, quien canta elige el canto y sus dedos en secreto, pasa el teléfono y luego elige el otro. Nadie ve los dedos del otro antes de tiempo.',
    'comoSeJuega.linea7': 'La dificultad y los puntos para ganar no se pueden cambiar a mitad de partida; el idioma, el sonido, el tema y la ayuda para daltonismo, sí.',
    'comoSeJuega.linea8': 'En Ajustes, la «Ayuda para daltonismo» marca la mano ganadora con ✓ y borde grueso y la perdedora con ✕ y borde discontinuo, señala con 🎤 quién canta, distingue las cajitas del marcador y los botones de dedos pares e impares por el borde, y marca lo elegido con ✓, para no depender solo del color.',
    'comoSeJuega.linea9': 'En Ajustes también puedes elegir el idioma. De momento los textos están en español; los demás idiomas están preparados y se irán rellenando, y mientras tanto lo que falte sale en español.',

    // Jugadores
    'jugador.tu': 'Tú',
    'jugador.maquina': 'La máquina',
    'jugador.uno': 'Jugador 1',
    'jugador.dos': 'Jugador 2',

    // El canto y la paridad, en palabras
    'canto.pares': 'pares',
    'canto.nones': 'nones',
    'paridad.par': 'par',
    'paridad.impar': 'impar',
    'dedos.singular': 'dedo',
    'dedos.plural': 'dedos',

    // Pantalla de partida
    'partida.titulo': 'Partida',
    'partida.modoLocal': '👥 1 contra 1 local · a {meta} puntos',
    'partida.modoMaquina': '🤖 Contra la máquina · {dificultad} · a {meta} puntos',
    'partida.marcador': 'Marcador',
    'partida.contra': 'contra',
    'partida.siguienteRonda': 'Siguiente ronda',
    'partida.otraPartida': 'Jugar otra partida',
    'partida.teTocaCantar': '🎤 Te toca cantar',
    'partida.eligeCantoYDedos': 'Elige pares o nones y tus dedos. Gana la partida quien llegue a {meta} puntos.',
    'partida.maquinaCanta': '🎤 La máquina canta: {canto}',
    'partida.maquinaCantaMensaje': 'La máquina canta «{canto}»: tú vas a {contrario}. Elige tus dedos.',
    'partida.cantaNombre': '🎤 Canta {nombre}',
    'partida.cantaNombreMensaje': '{nombre}, te toca cantar: elige pares o nones y tus dedos en secreto.',
    'partida.cantoActual': '🎤 Canto: {canto}',
    'partida.yaHaCantado': '{nombre} ya ha cantado.',
    'partida.hanCantado': '{nombre}: han cantado «{canto}», tú vas a {contrario}. Elige tus dedos.',
    'partida.grito': '¡Pares o nones!',
    'partida.aJugar': '¡A jugar!',
    'partida.yaLoTengo': 'Ya lo tengo',
    'partida.revelar': '¡Revelar!',

    // La elección de cada jugador, en palabras bajo su mano
    'eleccion.canta': '🎤 Canta {canto}',
    'eleccion.leTocaCantar': '🎤 Le toca cantar',
    'eleccion.vaA': 'Va a {canto}',
    'eleccion.vaContrario': 'Va a lo contrario',
    'eleccion.secreto': '🔒 Ya ha elegido (secreto): canta {canto}',
    'eleccion.cantaConDedos': '🎤 Canta {canto} · {dedos} {palabraDedos} ({paridad})',
    'eleccion.vaAConDedos': 'Va a {canto} · {dedos} {palabraDedos} ({paridad})',

    // Botones de canto y dedos
    'canto.queCantas': '¿Qué cantas?',
    'canto.eligeCanto': 'Elige el canto',
    'canto.paresBoton': 'Pares',
    'canto.paresDetalle': 'suma par ●●',
    'canto.nonesBoton': 'Nones',
    'canto.nonesDetalle': 'suma impar ●',
    'canto.cantarPares': 'Cantar pares, que la suma sea par',
    'canto.cantarNones': 'Cantar nones, que la suma sea impar',
    'dedos.cuantos': '¿Cuántos dedos sacas?',
    'dedos.eligeDedos': 'Elige tus dedos',
    'dedos.puno': 'puño',
    'dedos.elegir0': 'Sacar 0 dedos, puño cerrado',
    'dedos.elegir1': 'Sacar 1 dedo',
    'dedos.elegir2': 'Sacar 2 dedos',
    'dedos.elegir3': 'Sacar 3 dedos',
    'dedos.elegir4': 'Sacar 4 dedos',
    'dedos.elegir5': 'Sacar 5 dedos',

    // Marcador y resultado (también anuncios de lector)
    'marcador.texto': 'Marcador: {uno} {puntosUno}, {dos} {puntosDos}.',
    'marcador.aria': '{marcador} Gana la partida quien llegue a {meta} puntos. Esta ronda canta {nombre}.',
    'resultado.suma': '{dedosUno} + {dedosDos} = {suma}: ¡{canto}! {frase}',
    'resultado.ganasRonda': '¡Ganas la ronda!',
    'resultado.ganaMaquinaRonda': 'Gana la máquina la ronda.',
    'resultado.ganaNombreRonda': 'Gana {nombre} la ronda.',
    'fin.ganasPartida': '¡Has ganado la partida! 🎉',
    'fin.maquinaGanaPartida': 'La máquina gana la partida 🤖',
    'fin.ganaNombrePartida': '¡Gana {nombre} la partida! 🎉',
    'fin.marcadorFinal': 'Marcador final: {uno} {puntosUno} – {puntosDos} {dos}.',

    // «Pasa el teléfono» (1 contra 1 local)
    'pasarTelefono.titulo': 'Pasa el teléfono',
    'pasarTelefono.texto': 'Pasa el teléfono a {jugador}',
    'pasarTelefono.listo': 'Ya estoy, ¡a jugar!'
  }
};
