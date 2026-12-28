/* ============================================================
   config.js — LA FICHA DEL JUEGO: PARES O NONES
   ------------------------------------------------------------
   OJO, dos archivos no pueden leer esta configuración porque
   el navegador los lee antes que el juego: manifest.json y
   service-worker.js. El nombre está cambiado también ahí.
   ============================================================ */

window.CONFIG_JUEGO = {
  // Identificador corto: los ajustes se guardan con este
  // nombre, sin mezclarse con los de tus otros juegos.
  id: 'pares-o-nones',

  titulo: 'Pares o nones',

  subtitulo: 'Canta pares o nones, saca tus dedos y a ver qué suma sale. Contra la máquina o contra alguien en el mismo teléfono.',

  comoSeJuega: [
    'En cada ronda, uno de los dos canta: elige «pares» o «nones». El otro va a lo contrario. Quien canta alterna en cada ronda.',
    'Después, los dos sacáis a la vez los dedos de una mano: de 0 (puño cerrado) a 5. Se suma lo de los dos: si la suma es par, gana quien cantó pares; si es impar, quien cantó nones. Nunca hay empate.',
    'El 0 cuenta como dedos sacados (puño cerrado) para que par e impar tengan las mismas posibilidades: con dedos de 0 a 5 hay tres pares y tres impares.',
    'Cada ronda ganada suma un punto en el marcador. Gana la partida quien llegue primero a los puntos elegidos en Ajustes (5 de fábrica; también puede ser a 3 o a 10).',
    'Niveles de la máquina: fácil saca los dedos al azar; medio y difícil recuerdan si sueles sacar dedos pares o impares y a veces sacan justo lo que les conviene (difícil, más a menudo). No ve tus dedos de esta ronda, solo los de las anteriores: si siempre sacas lo mismo, te pillará; varía y vuelve a ser suerte.',
    'En 1 contra 1 local, quien canta elige el canto y sus dedos en secreto, pasa el teléfono y luego elige el otro. Nadie ve los dedos del otro antes de tiempo.',
    'La dificultad y los puntos para ganar no se pueden cambiar a mitad de partida; el sonido, el tema y la ayuda para daltonismo, sí.',
    'En Ajustes, la «Ayuda para daltonismo» marca la mano ganadora con ✓ y borde grueso y la perdedora con ✕ y borde discontinuo, señala con 🎤 quién canta, distingue las cajitas del marcador y los botones de dedos pares e impares por el borde, y marca lo elegido con ✓, para no depender solo del color.'
  ]
};
