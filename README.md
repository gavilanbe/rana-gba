# 🐸 RANA vs MOSQUITOS · GBA

Arcade de defensa estilo **fake-GBA (240×160)**: los mosquitos vienen a picar
las flores del nenúfar y tu rana las defiende con la lengua. **Estira y suelta**
como un tirachinas — más estirón, más alcance. Cazar a un mosquito mientras
pica da bonus. Cuando las tres flores se marchitan, fin de la partida.

**[▶ Jugar](https://gavilanbe.github.io/rana-gba/)** — funciona igual con ratón
y con el dedo (pensado para móvil: gesto único, sin botones).

## Cómo está hecho

Cero assets: todo rasterizado a mano en un canvas de 240×160 con
`image-rendering: pixelated` — elipses rellenas por scanline, líneas Bresenham,
dithering en trama ajedrez, contorno automático por sprite (flood de vecinos
sobre el buffer) y fuente bitmap 3×5. Sonido de chip por Web Audio (onda
cuadrada). El récord persiste en `localStorage`.

## Arquitectura (módulos ES, sin build)

```
index.html
css/style.css        marco mínimo: letterbox + safe-area
js/
  main.js            entrada: composición del frame y bucle
  config.js          resolución y paleta
  screen.js          canvas + escalado a la ventana (visualViewport)
  raster.js          primitivas pixel-perfect (elipse, Bresenham, dither, outline)
  font.js            fuente bitmap 3x5 y medición de texto
  audio.js           chip de sonido Web Audio + desbloqueo por gesto
  state.js           estado del mundo, la rana, flores y efectos
  world.js           fondo: agua, nenúfares, espadañas
  sprites.js         flor, mosquito, rana, lengua y guía del tirachinas
  game.js            oleadas, mosquitos y máquina de estados de la rana
  ui.js              HUD, portada y game over
  input.js           el gesto del tirachinas (ratón + táctil)
```

Hecho a mano con Claude Fable 5. ✦
