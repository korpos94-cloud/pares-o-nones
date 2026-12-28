/* ============================================================
   config.js — LA FICHA DEL JUEGO: IDENTIDAD Y REGLAS
   ------------------------------------------------------------
   Aquí va:
     · id:     el identificador corto del juego.
     · reglas: las REGLAS del juego como configuración
               (números y opciones, sin textos). La lógica
               (logica.js), los ajustes (ajustes.js) y la
               pantalla (juego.js) leen estos números de
               aquí, así las reglas se cambian en un solo
               sitio sin tocar el código que las aplica.

   Los TEXTOS ya no van aquí: viven en src/idiomas/, un
   archivo por idioma (es.js, en.js, fr.js, ro.js, pt.js,
   it.js). El título, el subtítulo y las frases de «Cómo se
   juega» están en es.js, y los demás idiomas se rellenan
   por tandas con las mismas claves; mientras tanto, lo que
   falte sale en español.

   OJO, dos archivos no pueden leer esta configuración porque
   el navegador los lee antes que el juego: manifest.json y
   service-worker.js. El nombre está cambiado también ahí.
   ============================================================ */

window.CONFIG_JUEGO = {
  // Identificador corto: los ajustes se guardan con este
  // nombre, sin mezclarse con los de tus otros juegos.
  id: 'pares-o-nones',

  // Las reglas del juego, como configuración.
  reglas: {
    // Ajustes que son reglas: se bloquean mientras hay
    // partida en curso (ajustes.js lee esta lista). El
    // idioma, el tema, el sonido y la ayuda para
    // daltonismo NO son reglas: se pueden cambiar en
    // cualquier momento, también en partida.
    clavesBloqueadas: ['dificultad', 'metaPuntos'],

    // Dedos que se pueden sacar: de 0 (puño cerrado) a 5.
    // Con 0 incluido hay tres pares y tres impares.
    dedosMin: 0,
    dedosMax: 5,

    // A cuántos puntos se gana la partida: las opciones de
    // Ajustes y la de fábrica.
    metasPuntos: [3, 5, 10],
    metaPorDefecto: 5,

    // Cada cuánto usa la máquina su memoria de tus
    // costumbres según el nivel (0 = nunca, azar puro).
    memoriaMaquina: {
      facil: 0,      // azar puro: no recuerda nada
      medio: 0.4,    // usa la memoria 4 de cada 10 veces
      dificil: 0.75  // la usa 3 de cada 4 veces
    },

    // Espera de la animación antes de revelar las manos, y
    // la versión acortada si el teléfono pide menos
    // movimiento.
    esperaRevelacionMs: 900,
    esperaMenosMovimientoMs: 150
  }
};
