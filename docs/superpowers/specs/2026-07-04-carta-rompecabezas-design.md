# Diseño: Rompecabezas + Carta Digital (regalo personal)

**Fecha:** 2026-07-04
**Estado:** Aprobado para planificación

## Propósito

Un detalle digital para una persona especial: abre un link, arma un rompecabezas de 3x3 con una foto (`foto.png`, el sticker de la pareja), y al completarlo se revela una carta escrita a mano (`carta.txt`) con una tipografía elegante y una animación cálida. Es una experiencia de un solo recorrido (sin backend, sin cuentas, sin persistencia) pensada para abrirse una vez desde el celular.

## Alcance

Proyecto 100% frontend (Vue 3 + Vite), sin backend ni base de datos. Un único flujo lineal de tres pantallas. No hay necesidad de guardar progreso, ni de soportar múltiples usuarios o rompecabezas distintos — es un artefacto de un solo uso, hecho a medida.

**Fuera de alcance:** autenticación, persistencia de estado entre sesiones, tests automatizados, soporte para más de un rompecabezas/carta, panel de administración.

## Flujo general

Aplicación de una sola página (SPA), sin router. `App.vue` mantiene una variable de estado `etapa` (`'bienvenida' | 'puzzle' | 'carta'`) que decide qué pantalla se renderiza. La transición es siempre hacia adelante (no hay botón "volver"), como abrir un regalo:

1. **Bienvenida** — mensaje corto y cálido + botón "Abrir". Fondo con tonos rosados/pastel y el sticker `foto.png` como elemento decorativo.
2. **Rompecabezas** — tablero 3x3 con las 9 piezas desordenadas para arrastrar, más una miniatura de referencia (la foto completa, en pequeño, no interactiva) para que sepa qué está armando. Al colocar la última pieza correctamente, se detecta el rompecabezas completo automáticamente.
3. **Revelación + Carta** — se muestra la foto ya armada con un mensaje festivo ("¡Lo lograste! 💕"), empieza a sonar la música de fondo, y tras un breve momento hace un fundido hacia el texto completo de la carta, con tipografía especial y aparición suave (fade-in de todo el párrafo).

## Arquitectura y componentes

```
src/
  App.vue                 # controla la etapa actual y renderiza el componente correspondiente
  content.js               # config centralizada de textos editables (ver "Contenido y assets pendientes")
  components/
    WelcomeScreen.vue       # mensaje + botón "Abrir"
    PuzzleBoard.vue         # orquesta el rompecabezas completo
    PuzzlePiece.vue         # una pieza individual, con su propio recorte y arrastre
    LetterReveal.vue        # foto armada + mensaje festivo + audio + carta con fade-in
public/
  foto.png
  audio/
    cancion.mp3             # a agregar cuando el usuario provea el archivo (ver abajo)
```

- **`App.vue`**: dueño del estado `etapa`. Escucha el evento `abrir` de `WelcomeScreen`, el evento `completado` de `PuzzleBoard`, y avanza la etapa en consecuencia.
- **`WelcomeScreen.vue`**: sin lógica compleja, solo emite `abrir` al hacer click en el botón.
- **`PuzzleBoard.vue`**: genera las 9 piezas (fila/columna 0-2), las baraja en posiciones iniciales aleatorias distintas a la correcta, dibuja las 9 casillas del tablero, muestra la miniatura de referencia, escucha cuándo cada pieza se coloca y verifica si las 9 están correctas. Emite `completado` cuando así es.
- **`PuzzlePiece.vue`**: recibe su fila/columna objetivo y su posición inicial. Recorta su porción de `foto.png` vía CSS (ver "Mecánica del rompecabezas"). Maneja su propio arrastre con Pointer Events y avisa a `PuzzleBoard` su posición al soltar.
- **`LetterReveal.vue`**: muestra la foto completa + mensaje festivo, dispara el `<audio>` de la canción, y tras un timeout corto hace la transición de fundido hacia el texto de `content.js` (la carta), aplicando la tipografía especial.
- **`content.js`**: un solo archivo con los textos editables — mensaje de bienvenida y mensaje festivo de la revelación. El texto de la carta se importa directamente desde `carta.txt` usando el sufijo `?raw` de Vite (`import carta from '../carta.txt?raw'`), que lo trae como string en tiempo de build. Así el usuario edita únicamente `carta.txt` para cambiar el contenido de la carta, sin tocar código.

## Mecánica del rompecabezas

- **Recorte de la imagen sin herramientas externas**: cada `PuzzlePiece` es un `div` del tamaño de una casilla, con `background-image: url(foto.png)` al 300% de tamaño (3x ancho, 3x alto del div) y un `background-position` distinto según su fila/columna objetivo. Esto recorta la imagen "en vivo" vía CSS, sin necesidad de generar 9 archivos de imagen separados.
- **Barajado**: al montar `PuzzleBoard`, las 9 piezas se colocan en posiciones iniciales aleatorias (garantizando que ninguna empiece ya en su casilla correcta), distribuidas en el espacio disponible alrededor/debajo del tablero según el tamaño de pantalla.
- **Arrastre con Pointer Events**: cada pieza escucha `pointerdown` (inicia el arrastre y captura el puntero), sigue la posición con `pointermove`, y al soltar (`pointerup`) calcula la casilla del tablero más cercana a su posición actual. Se usa la API de Pointer Events (no HTML5 Drag and Drop) porque unifica mouse y touch de forma nativa y confiable en móvil, que es el dispositivo principal de uso.
- **Imantado (snap)**: si la casilla más cercana está dentro de un radio razonable, la pieza se ajusta automáticamente a esa casilla con una pequeña animación de "pop"; si no hay ninguna casilla suficientemente cerca, la pieza vuelve suavemente a su posición anterior.
- **Detección de completado**: cada vez que una pieza se coloca en una casilla, `PuzzleBoard` verifica si las 9 piezas están en su casilla correcta. Al cumplirse, emite el evento `completado`.
- **Miniatura de referencia**: una versión pequeña y completa de `foto.png`, fija en una esquina del tablero, puramente visual (no interactiva), como las cajas de rompecabezas físicos.

## Estilo visual y tipografía

- **Paleta**: tonos rosados/pastel cálidos (rosa suave, crema, blanco), con acentos decorativos sutiles (ej. corazones pequeños), sin saturar la composición.
- **Tipografía**: una fuente script/caligráfica para encabezados o el saludo inicial de la carta (ej. "Dancing Script"), combinada con una serif cálida y legible para el cuerpo del texto (ej. "Playfair Display" o "Cormorant"), cargadas vía Google Fonts.
- **Animaciones**: transiciones de Vue (`<Transition>`) para el fade entre pantallas y el fade-in del texto de la carta; una pequeña animación de "pop" al encajar cada pieza.
- **Mobile-first**: diseño priorizado para pantallas de celular (tamaños de pieza/tablero cómodos al tacto), responsive para verse bien también en desktop.

## Contenido y assets pendientes

Estos archivos/textos deben completarse antes de la entrega final del regalo. Mientras tanto, el proyecto queda funcional con placeholders de ejemplo:

- **`carta.txt`**: actualmente vacío. Se usará un texto placeholder romántico de ejemplo durante el desarrollo; el usuario reemplaza el contenido real antes de desplegar la versión final.
- **Audio de fondo**: aún no existe en el proyecto. El usuario proveerá el archivo (posiblemente `.weba`). Dado que Safari (iPhone/Mac) no soporta el contenedor WebM de forma nativa, el archivo se **convertirá a `.mp3`** antes de integrarlo a `public/audio/`, garantizando reproducción en cualquier dispositivo. La música arranca al completarse el rompecabezas (no antes).
- **Mensaje de bienvenida** (texto tipo "Para: ___"): editable en `content.js`, pendiente de texto final del usuario.

## Despliegue

Build estático con Vite (`npm run build`) desplegado a **Vercel** (plan gratuito). Genera un link tipo `https://<proyecto>.vercel.app` para compartir directamente con la persona especial — no requiere backend, base de datos, ni configuración de servidor.

## Manejo de errores

Alcance de un regalo de un solo uso, no una aplicación en producción con usuarios variados:

- Si `carta.txt` está vacío o no se cargó: se muestra el texto placeholder de ejemplo, nunca una pantalla en blanco o rota.
- Si falta el archivo de audio: la carta se revela igual, simplemente sin música (no bloquea la experiencia).
- Si una pieza se suelta lejos de cualquier casilla: vuelve suavemente a su posición anterior, nunca queda flotando o se pierde.

## Testing

Sin framework de testing automatizado — no se justifica para un artefacto de un solo uso con un único camino feliz. Verificación manual antes de la entrega: prueba completa del flujo (bienvenida → armar el rompecabezas → revelación → carta) en vista de emulación móvil (Chrome DevTools), confirmando que el arrastre, el snap, la música y la animación de la carta funcionan como se espera.
