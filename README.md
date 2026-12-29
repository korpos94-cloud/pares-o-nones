# Pares o nones

Minijuego completo, hecho sobre la **base común** de la tanda 6
(`06-base-comun/plantilla-juego`): menú, ajustes guardados, temas,
sonidos sin archivos, carteles que salen una sola vez, manifest y
service worker para jugar sin conexión, y diseño que encaja en el
teléfono en vertical y en horizontal. Es un juego **sin tablero**:
sirve para comprobar que la base vale también para juegos así.

## Qué trae

- **Canto alterno**: en cada ronda uno canta «pares» o «nones» (el
  otro va a lo contrario) y quien canta alterna. Después los dos
  sacáis los dedos de una mano, de 0 (puño cerrado) a 5, y la suma
  decide. Nunca hay empate. El 0 cuenta para que par e impar tengan
  las mismas posibilidades (tres pares y tres impares entre 0 y 5).
- **Contra la máquina** con tres niveles:
  - *Fácil*: saca los dedos al azar, sin memoria.
  - *Medio*: recuerda si sueles sacar dedos pares o impares y a
    veces saca justo la paridad que le conviene.
  - *Difícil*: usa esa memoria 3 de cada 4 veces. Si repites siempre
    la misma paridad, te pillará; si varías al azar, gana la mitad
    de las rondas como todo el mundo. **No ve tus dedos de esta
    ronda**, solo los de las anteriores.
- **1 contra 1 local** en el mismo teléfono, con elección secreta:
  quien canta elige canto y dedos, se tapa la pantalla con «pasa el
  teléfono» y luego elige el otro.
- **Online bloqueado «Próximamente»**, como en tus otros juegos,
  hasta prepararlo de verdad (servidor y cuentas son decisiones
  tuyas).
- **Marcador** de rondas ganadas. Gana la partida quien llegue
  primero a los puntos elegidos en Ajustes (3, 5 o 10; 5 de
  fábrica). Al terminar sale el cartel de fin una sola vez y se
  puede jugar otra partida sin salir al menú.
- **Animación breve** en cada ronda: los puños se agitan cerrados
  («¡pares o nones!») y luego las dos manos se abren a la vez, con
  los dedos como número y como puntos, la suma contada en el mensaje
  y la mano ganadora señalada. Si tu teléfono pide menos movimiento,
  no hay sacudida de puños y la espera se acorta.
- **Ajustes guardados**: idioma, tema, sonidos, ayuda para
  daltonismo, volumen, dificultad y puntos para ganar. La
  dificultad y los puntos se bloquean durante la partida; el
  idioma, el sonido, el tema y la ayuda para daltonismo se
  pueden cambiar siempre, también en mitad de partida desde el
  botón «Ajustes» de la partida, sin perderla ni revelar la
  elección secreta.
- **Idiomas**: selector en Ajustes con español, inglés,
  francés, rumano, portugués e italiano. La primera vez se
  detecta el idioma del teléfono y luego manda lo guardado.
  De momento solo el español está relleno; los demás archivos
  están preparados y lo que falte sale en español (caída al
  español), sin traducciones a medias.
- **Accesibilidad**, como en el resto de tus juegos: ayuda para
  daltonismo (símbolos y bordes además de color: ✓ en la mano
  ganadora, ✕ en la perdedora, 🔒 en la elección secreta ya hecha,
  🎤 en quien canta, cajitas del marcador distinguidas por el
  borde y marco con ✓ para quien va ganando, botones de dedos
  pares e impares y de canto distinguidos por el borde y ✓ en lo
  elegido), la elección de cada jugador escrita en palabras bajo
  su mano (canto y dedos, par o impar), botones con nombre claro
  para lector de pantalla y si están elegidos (aria-pressed),
  anuncios del resultado de cada ronda y de la partida (aria-live)
  y respeto a «menos movimiento» del teléfono.

## Cómo está hecho (para aprender)

```
pares-o-nones/
├── index.html            Las pantallas, las manos y los botones.
├── manifest.json         La ficha para instalarlo en el teléfono.
├── service-worker.js     La copia para jugar sin conexión.
├── icons/                Iconos SVG propios (2 y 3 dedos en puntos).
└── src/
    ├── css/
    │   ├── base.css      De la base común: menú y temas.
    │   └── juego.css     Manos, marcador y animación.
    ├── idiomas/          Los textos, un archivo por idioma:
    │                     es.js completo; en, fr, ro, pt e it
    │                     preparados (caída al español).
    └── js/
        ├── config.js     Identidad y reglas como configuración.
        ├── idiomas.js    El motor de idiomas de la base común.
        ├── logica.js     ⭐ Las reglas puras, sin pantalla.
        ├── juego.js      Rondas, marcador y toques en pantalla.
        ├── ajustes.js    De la base común, con un ajuste nuevo (abajo).
        ├── sonidos.js    De la base común.
        ├── pantallas.js  De la base común.
        └── app.js        De la base común, con el mismo ajuste nuevo.
```

La idea clave: **las reglas están separadas de la pantalla**
(`logica.js` no sabe nada de botones). Gracias a eso se pueden
probar solas miles de veces sin abrir el juego: las pruebas de la
tanda (`../pruebas.mjs`) comprueban las 72 combinaciones posibles
(2 cantos × 6 dedos × 6 dedos), que nunca hay empate, que la máquina
difícil pilla las costumbres pero no hace trampa contra un jugador
que varía, y que los marcadores de miles de partidas simuladas
cuadran.

El único cambio en archivos de la base es el ajuste nuevo
**`metaPuntos`** (puntos para ganar: 3, 5 o 10), añadido en
`ajustes.js` igual que la dificultad (valor de fábrica, valores
válidos, regla bloqueada en partida) con su fila en `index.html` y
su conexión en `app.js`. Así se añade cualquier ajuste nuevo a un
juego de la base.

Las **reglas como configuración** viven en `config.js`
(`reglas.…`): qué ajustes se bloquean en partida, los dedos
mínimo y máximo (0 a 5), las metas de puntos (3, 5 y 10; 5 de
fábrica), cuánto usa la máquina su memoria en cada nivel y las
esperas de la revelación. `logica.js`, `ajustes.js` y `juego.js`
leen esos números de ahí: cambiar una regla es tocar un solo
sitio, y las frases de «Cómo se juega» enseñan los números
nuevos solas. Los **textos** viven en `src/idiomas/`: el resto
del juego los pide por clave (`Idiomas.t('menu.ajustes')`) y
nunca los escribe sueltos; en `index.html` cada elemento lleva
su marca `data-i18n` con la clave.

Dos detalles que garantizan que la máquina no hace trampa: cuando
canta ella, sus dedos se deciden **antes** de que elijas los tuyos y
quedan guardados sin pintarse; cuando cantas tú, elige antes de que
tus dedos se apunten en el historial. `logica.js` solo recibe las
paridades de rondas anteriores.

## Probarlo en local

```
cd pares-o-nones
python3 -m http.server 8000
```

y abrir `http://localhost:8000` en el navegador. (El service worker
solo funciona servido por http, no abriendo el archivo suelto.)

## Pendiente conocido

- El icono de iPhone (`apple-touch-icon`) tiene que ser PNG; se
  añadirá cuando haya una vía de subida binaria, igual que en el
  dominó. Para Play Store también hará falta un PNG de 512.
- El marcador vive mientras estás en la partida: salir al menú y
  volver a entrar empieza una partida nueva. Guardar un marcador
  histórico entre visitas se puede añadir si lo quieres.

## Versión visible y memoria sin conexión

En la esquina inferior derecha se ve en pequeño la versión
que se está jugando, también con lector de
pantalla («Versión» y su número). El número vive en un único sitio,
`src/js/version.js`: de ahí salen el indicador y el nombre de
la caché sin conexión. Para publicar cualquier arreglo
futuro basta subir ese número; no hay que tocar el indicador
ni la caché a mano.

## Cómo se numeran las versiones

Este juego usa el sistema de versiones de tres números, como los
programas serios. La versión se ve en pequeño en la esquina inferior
derecha de la pantalla y su única fuente es `src/js/version.js`.

- **0.x.y** — antes de la primera publicación pública: el juego se
  está preparando y probando.
- **1.0.0** — la primera publicación pública (en itch.io).
- **1.1.0** — funciones nuevas: sube el número del medio.
- **1.1.1** — correcciones de fallos: sube el último número.
- **2.0.0** — cambios grandes que rompen lo anterior: sube el
  primer número.

El historial de qué lleva cada versión está en
[CHANGELOG.md](CHANGELOG.md). Aparte va un contador interno e
invisible (`CACHE_BUILD` en `version.js`) que solo renueva la
memoria sin conexión en cada subida, para que el teléfono descargue
siempre el juego nuevo entero.

> **Cambio de numeración (29 de diciembre de 2026):** hasta ahora contábamos las subidas de prueba y este juego iba por la «v4» interna. Desde hoy se usa el sistema serio de tres números y esa misma versión se ve como **0.4.0**. Es solo un cambio de nombre de la versión: no cambia cómo se juega.
