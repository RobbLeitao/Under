# UNDER

Aventura gráfica 2D en pixel art, ambientada en la escena under de rock, metal y punk de Mar del Plata, con bandas, músicos y venues reales. El objetivo es que quien juega conozca esas bandas, las escuche y termine yendo a verlas.

- Diseño completo: `docs/diseno.md` (la fuente de verdad del juego).
- Estilo visual, paleta y medidas: `docs/estilo-visual.md`.
- Bocetos de arte: `assets/` (sprites y escena en SVG de pixel art).

## Stack

- **Phaser 3 + TypeScript + Vite** para la demo web.
- **Capacitor**, más adelante, para empaquetar el mismo código como app de Android e iOS. No sumar Capacitor hasta que se pida.
- Sin backend en la demo. El nombre del jugador y el progreso se guardan en el dispositivo (`localStorage`).
- Medición con PostHog, anónima, cuando se pida (ver `docs/diseno.md`, sección Medición).

## Comandos

- `npm install`
- `npm run dev`: servidor de desarrollo de Vite.
- `npm run build`: build de producción en `dist/`.

## Estructura propuesta

```
src/
  main.ts            configuración de Phaser (1280x720, pixelArt: true, escalado FIT)
  config.ts          medidas del lienzo (ancho, alto, escala, alto de escena y barra)
  scenes/            una escena de Phaser por lugar del juego, más Boot y Preload
  ui/                barra de acciones, inventario, Phone, diálogos flotantes
  data/              misiones, diálogos, bandas, objetos (datos, no lógica)
  systems/           inventario, estado de misión, guardado, audio
public/
  assets/            sprites, fondos y audio que carga Phaser
assets/              bocetos y fuentes de arte (no se sirven)
scripts/             herramientas de arte en Python con Pillow (generar hojas de caminar, separar decorados del fondo)
docs/                diseño y estilo
```

## Convenciones

- **Idioma:** todo el texto del juego en español rioplatense (vos, tomá, escuchanos). Código, nombres de archivos y commits pueden ir en español o inglés, pero de forma consistente dentro de cada archivo.
- **Pixel art nítido:** `pixelArt: true` y `roundPixels: true` en Phaser. Arte base a escala 1:4 dentro de un lienzo de 1280x720 (escena de 320x140 unidades sobre 1280x560, más una barra de interfaz de 160 px).
- **Datos separados de la lógica:** diálogos, misiones y bandas viven en `src/data/` como objetos tipados, para que agregar una banda o un diálogo no toque el código de las escenas.
- **Variables de texto:** `{jugador}` es el nombre que eligió quien juega; `{plataforma}` es el link que manda cada banda (Spotify, YouTube, Bandcamp u otra). Nunca hardcodear una plataforma.
- **Celular primero en la interacción:** todo se juega con toques. Mirar, Agarrar y Hablar son tres botones grandes (mínimo 44 px de alto); para usar o dar un objeto se toca en el inventario y después se toca el destino (también se puede arrastrar).
- **Teclado, además de los toques:** flechas y WASD mueven al jugador. Izquierda/derecha (A/D) caminan por la vereda; arriba/abajo (W/S) se mueven en profundidad dentro de la franja de la vereda, sin salirse. Si el jugador iba hacia un punto tocado, una tecla cancela ese destino (y la acción que esperaba). Las teclas no se capturan y existen solo en las escenas de juego, para no interferir con el campo del nombre en la pantalla de inicio. Esc o P abren la pausa.
- **Nadie se atraviesa:** los personajes con `cuerpo` en `src/data/escenas.ts` (Nikola, el perro) son obstáculos. El jugador los rodea por atrás al caminar tocando (por adelante si el destino está delante de ellos) y se frena contra ellos con teclado.
- **Profundidad:** todo se ordena por la línea de los pies. Lo del fondo que tiene que tapar al jugador cuando pasa por atrás (como la parada de colectivo) va como `decorado`, separado del SVG del fondo.
- **Mismo movimiento para todos:** cada personaje que camina tiene su hoja `<textura>-camina` con el mismo esquema de 4 cuadros que el jugador (`scripts/generar-caminar.py` la arma a partir del cuadro quieto). Jota es diestro y nunca se espeja (`sinEspejar` en `src/data/escenas.ts`).
- **Escenas de juego:** cada lugar es una subclase de `EscenaJuego` (`src/scenes/EscenaJuego.ts`) con sus datos en `src/data/escenas.ts` y las misiones que pasan ahí. Las escenas se conectan caminando por los bordes (`salidas`): se entra por el borde opuesto, a la misma altura de la vereda, y la escena donde quedó el jugador se guarda para seguir ahí.
- **Lo que cambia según el avance:** un borde que todavía no se puede usar va en `salidasCerradas` (el jugador se frena y dice por qué). Un personaje o un punto que está en otro lugar según la misión se repite con la misma clave y su `si`: al entrar a la escena gana el primero que se cumple. Los decorados también pueden tener `si`, y un objeto con `decorado` se dibuja con él (el cartel en la parada).
- **Personajes después de su misión (NPC):** quedan en la calle (docs/diseno.md). Dónde y cuándo, con `si` en `src/data/escenas.ts` (lo que pide una misión en curso va antes que el NPC); qué dicen, en `src/data/npc.ts`. Una regla con `respuesta: { npc }` arma el diálogo: un agradecimiento al azar y la pista de la primera misión sin terminar (la misma lógica que el botón de pistas). No cambia el avance. Un personaje con `paseo` se frena y mira al jugador mientras habla, y solo entra al llegar a la escena: si el avance cambia a mitad de la visita, sigue el que estaba.
- **Personajes en plena misión** (docs/diseno.md): los que van y vienen tienen `paseo` con `pausa` (se frenan en las puntas y al toparse con alguien; arrancan quietos en su x de siempre); los que no se mueven, `gesto` (cada tanto, su hoja `-habla` una vez, sin sonido). FAT en el backstage gesticula en cada pausa (`gestoEnPausa`). Una escena automática que usa a uno llama antes a `aSuLugar(clave)` (vuelve caminando a su x y queda ahí) y después a `soltar(clave)`. Con Menos movimiento, quietos y sin gestos. Si el avance le saca el `paseo` a mitad de la visita (Raulo al terminar la misión 2), vuelve a su lugar en cuanto la escena queda libre.
- **Pausa:** botón arriba a la derecha de cada escena de juego (y Esc o P). Menú con Seguir, Música sí/no, Efectos sí/no (se guardan en el dispositivo), Empezar de nuevo (pide confirmación y borra el avance, no el nombre) e Ir al inicio.
- **Preferencias** (`src/systems/preferencias.ts`): Música son los temas de las bandas (todo lo que pasa por `src/systems/musica.ts`: shows y Phone); Efectos, los ruidos del juego (ambiente, balbuceo y el clic de cada toque en el Phone y el Mapa, `src/systems/clic.ts`). Un sonido nuevo tiene que respetar una de las dos. Menos movimiento (`menosMovimiento()`) arranca como pida `prefers-reduced-motion` y es lo único que se consulta para flashes, skaters y tránsito: nunca leer `prefers-reduced-motion` directo.
- **Inicio:** sin partida, el nombre y Jugar; con partida, el saludo, la línea de avance (`src/systems/avance.ts`, con los textos en `src/data/inicio.ts` y cómo se dice cada lugar en el `donde` de `src/data/mapa.ts`), Continuar y Partida nueva. Configuración y Créditos en las esquinas. Los botones y el panel de Configuración son DOM (el campo del nombre lo es y el DOM siempre va encima del canvas).
- **Créditos y pantalla final:** los créditos están en `src/data/creditos.ts` y suben con `crearRodilloCreditos` (`src/ui/RodilloCreditos.ts`), en la escena `Creditos` (desde el inicio) y en `Final`. Hablar con Loquillo con todo cumplido hace el festejo y abre `Final`; dónde se para cada uno en la foto y los tiempos están en `src/data/final.ts`.
- **Pistas:** botón con la lamparita a la izquierda de la pausa (y la tecla H). Cada misión tiene su lista `pistas` en `src/data/misiones/`, con condiciones (`Condicion`) y, si hace falta, `escenas`; gana la primera que se cumple, de la primera misión sin terminar. Primer pedido, la suave; después, la concreta, hasta que cambie el avance. Cada pedido se mide con `medirPista` (`src/systems/medicion.ts`).
- **Inventario vs. Phone:** los objetos físicos (monedas, galletitas, pasamontañas) van al inventario de abajo; lo digital (música, álbum de figuritas) vive en el Phone.
- **Combinar objetos:** se toca un objeto del inventario y después otro (o se arrastra uno sobre otro). Las combinaciones válidas, qué se gasta y qué dice el jugador están en `src/data/combinaciones.ts`; una que no sirve no gasta nada.
- **Nube y su camioneta:** en las escenas con `camioneta: 'pasa'` (`src/data/escenas.ts`) la camioneta cruza la calle cada tanto; en Perrier (`'estaciona'`) Nube llega, entra y se va una vez por visita. Los personajes `visita` arrancan escondidos y la escena los muestra. Lo que pasa solo espera con `cuandoEsteLibre()` a que no haya diálogo, pista ni escena automática. Datos en `src/data/nube.ts`. Con algo estacionado en la calle (la camioneta de Abismal), no pasa.
- **Tránsito:** en las escenas con `camioneta` pasan vehículos de a uno (`src/data/transito.ts`: texturas, tamaño, velocidad, cuadros, peso del sorteo, la parada del 523 y `escenas` para los que pasan solo por algunas: el 523, por avenida Independencia, solo en la esquina). El auto, el flete y la bici cambian de color en cada pasada, sin repetir el anterior (`colores` en los datos; `src/systems/colores.ts` pinta las variantes a partir del cuadro cargado), con la clase `Vehiculo` (`src/scenes/Vehiculo.ts`). La calle tiene un turno (`tomarCalle`/`liberarCalle` en `EscenaJuego`): todo lo que anda por la calle, la camioneta de Nube incluida, lo pide antes de salir. No pasa nada con algo estacionado ni con Menos movimiento. En desarrollo, `?transito` hace salir uno enseguida y `?transito=moto-dario`, siempre ese.
- **La gente y los perros:** en las escenas de `escenas` en `src/data/gente.ts` (las cuatro veredas y la plaza) cruzan por el fondo de la vereda, con los pies en `zonaCaminable.yMin - 1`: quiénes son, hojas, velocidades, pesos, frases y ritmo están en esos datos, y la clase `Gente` (`src/scenes/Gente.ts`) los hace caminar. Como mucho dos a la vez, sin repetir; uno nuevo no sale con la escena ocupada, pero los que caminan siguen. No tienen `cuerpo` ni zona tocable: `EscenaJuego` les pregunta con `tocado()` solo si el toque no cayó sobre nada de la escena, así gana lo de la escena. Mirar, Hablar y Agarrar responden sin que el jugador camine y no cuentan como avance. No salen con Menos movimiento ni en interiores. En desarrollo, `?gente` hace salir uno enseguida y `?gente=peaton-mate`, ese.
- **Firmas con el fibrón:** las superficies escribibles de cada escena van en `superficies` (`src/data/escenas.ts`): el punto que se toca, dónde va la firma, dónde se para el jugador y quién responde. La letra es `public/assets/fuentes/fibron.json` y el armado del nombre está en `src/systems/firmas.ts`. Las firmas se guardan aparte de las marcas (no cuentan como avance para las pistas) y "Empezar de nuevo" las borra. Van sobre el fondo, detrás de los personajes, salvo las que tienen `decorado` (el vidrio de la parada).
- **Mapa:** app del Phone que abre la escena `Mapa` a pantalla completa, con la escena de juego en pausa. Lugares, líneas, vehículos y textos en `src/data/mapa.ts`; un lugar está cerrado si caminando todavía no se llega (las mismas `salidasCerradas`) o si no tiene escena. IR llama a `antesDeViajar()` (el `alSalir` de la escena) y arranca la otra con `{ viaje: true }`: el jugador aparece en su `inicioJugador`. No se abre con la escena ocupada ni en interiores (`puedeAbrirMapa()`). Cada escena marca su visita (`marcarVisita`), aparte de las marcas de avance. Cada viaje se mide con `medirViaje`.
- **Shows:** escenas cortas sin control, con Saltar y Esc. Los de Vorterix se arman con `src/data/shows.ts` (fondo, cantantes con su hoja `-salta`, fragmento del tema, tempo y flash). El flash nunca pasa de tres destellos por segundo, no cubre la pantalla y se apaga con Menos movimiento.

## Reglas

- **Personas, bandas y lugares reales:** solo los que figuran en `docs/diseno.md`, que dieron (o van a dar) su permiso. No sumar otros.
- **Sin marcas de terceros:** los comercios de las escenas son genéricos. Solo El Bunker, los venues y las bandas del juego llevan su nombre.
- **Logos de las bandas:** van en `public/assets/logos/` y se anotan en `src/data/bandas.ts` (campo `logo`). Se muestran en las figuritas del álbum. Formato y tamaño en `docs/estilo-visual.md`. No dejar assets en `dist/`: el build la borra.
- **Música:** los temas suenan desde archivos que pasan las bandas, en `public/assets/audio/`. No embeber reproductores de Spotify ni bajar audio de plataformas. Si todavía no hay archivo, usar un placeholder silencioso y dejarlo anotado.
- **Privacidad:** el público incluye menores. No pedir mail, edad ni datos personales; la medición no se asocia al nombre del jugador.

## Forma de trabajo

- **De dónde sale el diseño:** del canvas de Claude Design (arte, interfaz, composición) y de `docs/diseno.md` (jugabilidad, misiones, diálogos). Si un pedido choca con alguno de los dos, preguntar antes de inventar.
- **Pedidos con criterios de aceptación:** cada tarea llega con criterios de aceptación. Son la vara para dar algo por terminado y para probarlo.
- **Una rama por tarea:** cada tarea va en su propia rama, creada desde `main` actualizado, con un nombre corto y descriptivo en kebab-case (por ejemplo, `pausa-y-teclado`).
- **Nunca subir directo a `main`:** los cambios llegan a `main` solo a través de un pull request.
- **Pull request a `main`:** con un resumen de qué cambia y de cómo se probó, criterio por criterio (y capturas cuando el cambio se ve). Anotar también lo que quedó pendiente o sin probar.
- **Revisión antes del merge:** el PR se revisa antes de mergearlo. El merge lo hace quien revisa, no Claude.

## Primeras tareas

1. Inicializar el proyecto con Vite + TypeScript + Phaser 3, con la configuración de `src/main.ts` descrita arriba.
2. Escena de inicio: logo "UNDER" y campo para que el jugador escriba su nombre (se guarda en el dispositivo).
3. Escena "Esquina de El Bunker" a partir de `assets/escenas/esquina-el-bunker-boceto.svg`: fondo, jugador, Nikola y el perro, con caminar al tocar el piso.
4. Barra de interfaz con Mirar, Agarrar y Hablar, inventario de cuatro lugares y botón Phone.
5. Sistema de diálogos en viñetas con los diálogos de la misión 1 (`docs/diseno.md`).
6. La misión 1 completa, paso a paso, con su estado guardado.
7. El Phone con las apps Música y Álbum, como en el boceto de Claude Design.

La misión 1 usa una sola escena: la esquina de El Bunker, con el kiosco al lado.
