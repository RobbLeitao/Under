# UNDER: documento de diseño

Copia del documento de diseño de Claude Docs, que es la fuente de verdad. Se actualiza acá en un PR cada vez que se cierra una misión; las versiones están en el **Historial de cambios**, al final.

## Concepto

UNDER es una aventura gráfica 2D para celular y web, ambientada en la escena under de rock, metal y punk de Mar del Plata, con venues, bandas y músicos reales. El objetivo es que quien juega conozca esas bandas, las escuche y termine yendo a verlas.

- **Público:** jóvenes que escuchan rock, metal o punk en plataformas pero nunca fueron a ver bandas locales.
- **Hipótesis:** jugar una misión con una banda real lleva a escucharla y a interesarse por su próxima fecha.
- **Cómo se prueba:** con una demo distribuida por redes y medida desde el primer día.
- **Por qué este camino:** la investigación mostró que el problema de la escena es la falta de público nuevo, y que el algoritmo no conecta a los oyentes del género con el underground. El juego construye ese puente por fuera.

## Jugabilidad y estilo

Aventura gráfica de "apuntar y hacer clic", con referencias como Monkey Island y Thimbleweed Park. La estética pixel art es atractiva y requiere pocos recursos, tanto en web como en celular.

- **El protagonista es público, no músico.** Es alguien que escucha el género y se cruza con músicos under en la calle. Su nombre lo elige quien juega, con un campo de texto guardado en el dispositivo (el inicio de sesión con OAuth queda para más adelante). Ejemplo: un pibe de 16 años que escucha Slipknot se cruza con Nikola, cantante y guitarrista de Orate, que le cuenta que tocan tal día.
- **Mapa de Mar del Plata** con los venues donde tocan las bandas.
- **Misiones simples** que aumentan la dificultad de a poco.
- **Diálogos flotantes, como en Thimbleweed Park:** el texto aparece sobre la cabeza del que habla, en su color y sin caja, con sonidos balbuceados en lugar de voces. Las voces reales de los músicos quedan para una versión futura.
- **Guiños locales** que solo entiende la escena.

### Skins

En la demo, el personaje usa la skin de metalero. La selección entre los cuatro arquetipos de público llega en una versión posterior:

1. El metalero de pelo largo
2. El punk
3. El rockero "Rolling Stone"
4. El skater

### El Phone

El celular del jugador funciona como un **inventario virtual**: guarda todo lo que no es un objeto físico de la escena. Los objetos que se agarran (monedas, galletitas, el pasamontañas) van al inventario de abajo; lo digital vive en el Phone. La hora que muestra es la real del dispositivo.

**En la demo:**

- **Música:** los temas de las bandas que se van desbloqueando, con el botón "escuchanos en {plataforma}".
- **Álbum de figuritas:** una figurita por músico de la escena, que se completa al avanzar. Cada figurita lleva el **logo de la banda** arriba y, abajo, el nombre del músico, la banda y su rol. Las que todavía no se consiguieron se ven como "?".

**Ideas para después:**

- **Chats con los músicos:** pistas de las misiones como mensajes, por ejemplo Nikola escribiendo dónde pasó antes de perder el pasamontañas.
- **Notas:** el objetivo de la misión actual, para quien retoma el juego después de un rato.
- **Agenda:** las fechas de las bandas, cuando se sume el aviso de shows.

### Pistas

Para quien nunca jugó una aventura gráfica, hay un **botón de pistas** con una lamparita, arriba a la derecha, al lado de la pausa (mismo tamaño, mínimo 44 px). En computadora también se pide con la tecla H.

- **El jugador piensa en voz alta:** la pista aparece sobre su cabeza, en su color, como cualquier diálogo.
- **Dos niveles:** el primer toque da una pista suave (qué hay que hacer, dicho como un pensamiento). El segundo toque da una concreta (cómo hacerlo, y puede nombrar los botones). Los toques siguientes repiten la concreta. Al avanzar un paso, se vuelve a la suave.
- **Sin castigo ni límite:** pedir pistas no quita nada.
- **Según el avance:** cada misión tiene su lista de pistas con condiciones (marcas y objetos en el inventario), en sus datos. Gana la primera que se cumple. Fuera de una misión, la pista dice hacia dónde ir.
- **Un recordatorio para principiantes:** si pasa un minuto sin avanzar, la lamparita titila una vez, suave, para recordar que existe.
- **Medición:** cada pedido de pista es un evento anónimo con la misión y el paso. Así se ve en qué parte se traba la gente.

**Misión 1** (suave / concreta)

- **Al empezar:** "Ese que llegó apurado busca algo. Podría preguntarle." / "Hablá con Nikola: tocalo y elegí Hablar."
- **Después de hablar con Nikola:** "Nikola pasó por el kiosco. Capaz el kiosquero vio algo." / "Hablá con el kiosquero."
- **Después del kiosquero, sin plata:** "El perro tiene hambre y acá no se fía. Necesito plata." / "Mirá debajo del banco de la parada."
- **Vio las monedas:** "Esas monedas me vendrían bien." / "Agarrá las monedas de abajo del banco."
- **Con las monedas:** "Con esta plata le puedo comprar algo al perro." / "Dale las monedas al kiosquero: tocá las monedas y después al kiosquero."
- **Con las galletitas:** "A ver si el perro cambia el pasamontañas por comida." / "Dale las galletitas al perro."
- **Con el pasamontañas:** "¡Nikola lo está esperando!" / "Dale el pasamontañas a Nikola."

**Misión 2**

- **Misión 1 terminada, todavía en la esquina:** "Esta noche toca Exiliado en Perrier. Queda para la derecha." / "Caminá hasta el borde derecho de la pantalla."
- **En Perrier, al llegar:** "El encargado sabe todo lo que pasa en Perrier." / "Hablá con Raulo."
- **Jota salió a la vereda:** "El bajista está desesperado. ¿Qué le habrá pasado?" / "Hablá con Jota."
- **Después de hablar con Jota:** "Raulo dijo que lo dejara pensar. Capaz ya se le ocurrió algo." / "Hablá con Raulo otra vez."
- **Sabe lo de la llave:** "La llave está abajo de la rejilla. Necesito algo largo y finito." / "Pedile algo a Jota: hablá con él."
- **Con la cuerda cortada:** "La punta de la cuerda quedó rara. Mirándola bien…" / "Usá la cuerda en la rejilla: tocá la cuerda y después la rejilla."
- **Con la llave:** "Raulo dijo que si le sacaba la llave me dejaba pasar." / "Dale la llave a Raulo."
- **Con las cuerdas nuevas:** "Jota necesita esas cuerdas para tocar." / "Dale las cuerdas a Jota."

**Misión 3**

- **Misión 2 terminada, todavía en Perrier o en la esquina:** "Esta noche tocan Avtomata y Kainoas en Vorterix. Queda pasando Perrier." / "Caminá hasta el borde derecho de la vereda de Perrier."
- **En Vorterix, al llegar:** "Está agotado… Pero esa cara de la fila la conozco." / "Hablá con Jota, en la fila."
- **Después de hablar con Jota:** "Jota dijo que fuera a la puerta de artistas de parte de él." / "Hablá con El S, en la puerta de ARTISTAS."
- **Con la credencial:** "Con esta credencial puedo pasar." / "Dale la credencial al patovica."
- **En el backstage, sin la letra:** "FAT tiene la letra que El S no se sabe." / "Hablá con FAT, en el camarín."
- **Con la hoja, sin el marcador:** "Así no se lee desde el escenario. Nikola tenía un marcador…" / "Pedile el marcador a Nikola, en la fila."
- **Con la hoja y el marcador:** "Así no se lee desde el escenario. Tengo con qué pasarla en grande." / "Combiná la hoja con el marcador: tocá uno en el inventario y después el otro."
- **Con la letra en grande, sin cinta:** "Ahora hay que pegarla en el piso del escenario. ¿Con qué?" / "Mirá la mesa del camarín."
- **Con la letra en grande y la cinta:** "Ya tengo todo para pegarla." / "Combiná la letra en grande con la cinta."
- **Con el machete:** "El machete va donde El S lo pueda leer." / "Usá el machete en el borde del escenario, a la derecha."
- **Sin el setlist:** "Para un micrófono más, el sonidista tiene que saber." / "Hablá con Yakaré, en la consola."
- **Con el setlist:** "Yakaré quiere que anote a El S en el setlist." / "Combiná el setlist con el marcador."
- **Con el setlist anotado:** "Ahora sí, que lo tenga Yakaré." / "Dale el setlist anotado a Yakaré."

**Sin misiones pendientes:** "Por ahora no hay más. Puedo escuchar las bandas en el Phone." / "Tocá Phone, abajo a la derecha."

### Firmar con el fibrón

El marcador que presta Nikola en la misión 3 se queda en el inventario y sirve para firmar: paredes, paradas de colectivo, puertas. Se usa el marcador sobre una superficie escribible y aparece el nombre del jugador. Boceto en el tablero "Firmar con el fibrón de Nikola" del canvas.

- **Cómo se ve:** el nombre (`{jugador}`) en mayúsculas de fibrón de 3x5 píxeles, negro, subiendo un píxel cada cuatro letras, como escrito a mano. Hasta 16 caracteres: si no entra en una línea de 8, se corta en dos (en un espacio, si hay). Los acentos se sacan; la Ñ queda.
- **Dónde:** solo en superficies claras, donde el negro se lea. En la esquina de El Bunker, la persiana del local y el vidrio de la parada. En Perrier, la puerta, la persiana del garaje y la puerta blanca del vecino. En Vorterix, la puerta de ARTISTAS y la persiana del garaje. En el backstage, el espejo del camarín. La chapa negra de Vorterix y las paredes oscuras quedan afuera.
- **Una firma por superficie,** guardada en el dispositivo: queda para siempre. Si ya firmó ahí: "Ya firmé acá."
- **La primera vez en cada lugar,** el jugador dice "{jugador} estuvo acá." Algunos personajes reaccionan (borrador): Raulo, en la puerta de Perrier, "Eh, pendejo… Bueno, dejala. Quedó linda."; El S, en la puerta de ARTISTAS si está ahí, "Jaja, ¡quedó buenísima!"; FAT, en el espejo del camarín, "¡Vieja, ahora sos parte de la historia de Vorterix!".

### El mapa

Una app del Phone para viajar rápido entre los lugares. Surgió porque ir caminando de Mole Club a Perrier se hace eterno. La referencia es el mapa de Coronados de Gloria. Diseño en el canvas, en los tableros "El mapa".

- **Cómo se ve:** se abre a pantalla completa. En el medio, Mar del Plata de noche en pixel art, con los lugares en los bordes y su nombre en una etiqueta: El Bunker, Vinoteca Perrier, Vorterix, Mole Club y la Plaza Mitre. Hay calles, árboles, la costanera, la playa y el mar abajo. En el centro hay un recuadro: sin lugar elegido, muestra el logo de UNDER y "Tocá un lugar del mapa".
- **La ficha de un lugar:** al tocar un lugar, se marca en dorado y el recuadro muestra su ficha: el nombre, la foto del lugar (la vereda vacía, sin personajes ni cosas de la misión), una línea que dice qué es y el botón IR. Muestra el lugar, no una escena: no dice quién está ni qué pasa hoy.
- **Adónde se puede ir:** a los mismos lugares a los que se llega caminando. Lo que está cerrado caminando, como Mole Club antes del OK de Nikola, se ve oscuro y con candado, y en vez de IR dice "Cerrado". La Plaza Mitre está abierta desde que existe la escena (antes tenía candado). El lugar donde estás tiene la etiqueta en rojo, con "ESTÁS ACÁ".
- **A los costados:** a la izquierda, VOS: el nombre del jugador y cuántas misiones, figuritas, temas y lugares tiene. A la derecha, la misión en curso, el botón de Pista y Cerrar mapa.
- **Tránsito:** el colectivo, la camioneta de Nube y un auto rojo se mueven por la calle de arriba y por la costanera. Más adelante se suman otros. Si el dispositivo pide reducir el movimiento, se quedan quietos.
- **Cuándo no se abre:** durante un show, un diálogo o una escena automática.
- **Medición:** cada viaje se mide de forma anónima, de dónde a dónde.

## Contenido de la demo

La demo tiene **3 venues, 5 bandas y 4 misiones**. Rob habla con las bandas y los venues para que se sumen; el resto se agrega de a poco.

**Alcance de la demo (decidido el 30/11):** un MVP ambicioso. Además de las tres misiones hechas, suma la **misión de Abismal y Peke** y una **pantalla final con créditos**, con todos los personajes posando juntos para una foto.

**Plan hacia la demo (decidido el 1/12):** primero todas las features y después una tanda de arreglos con todos los bugs juntos, antes de probar con gente. Los bugs que aparezcan se anotan en Trello y esperan a esa tanda, salvo que traben el desarrollo de una feature. Orden de las features: 1) misión 4, Abismal y Peke; 2) el arranque del juego (pantalla de inicio con menú y la Plaza Mitre con un amigo); 3) los personajes como NPC después de su misión; 4) la pantalla final con créditos y la foto de todos. Se suma el mapa para viajar rápido entre los lugares (pedido el 1/12), que va primero, antes del arranque del juego. Después de los NPC, el menú de inicio y la pantalla final (decidido el 1/12) vienen los venues por sumar, otra tanda de bandas y easter eggs en todo el juego: cosas para encontrar, lugares que cuentan qué son y homenajes a personajes y bandas (los reales, con su permiso, como siempre). También más vida en las pantallas: vehículos por la calle, gente caminando, personajes que caminan en plena misión y perros. La tanda de arreglos va al final de todo eso, con los bugs que se vayan sumando (decidido el 1/12). Los easter eggs suman al juego: se cuentan y son parte de la jugabilidad, y la gracia es descubrir que son cosas de la vida real.

| Banda | Estilo | Músico en el juego | Rol |
| --- | --- | --- | --- |
| Orate | Old school death metal | Nikola | Cantante y guitarrista |
| Kainoas | Nu metal | FAT | Cantante |
| Abismal | Groove metal | Peke | Cantante |
| Avtomata | Modern death metal | El S | Cantante |
| Exiliado | Rock metal alternativo | Jota | Bajista |

**Venues:** Vinoteca Perrier y Teatro Vorterix. El dueño de Perrier es Nube (más abajo). En Perrier está Raulo, el encargado (persona real): aparece en todas las misiones que pasan por ahí y puede ser protagonista de más de una. En la pared de Perrier hay un flyer que cambia con cada misión (la banda que toca esa noche); si el jugador pasa por la vereda y no hay misión en curso, no hay flyer. En Vorterix está Yakaré, el sonidista (persona real), también recurrente. Sala de ensayo de todas las bandas, por ahora: El Bunker - Estudio y Salas de Ensayo.

**Venues por sumar** (anotados por Rob el 1/12, para después de la demo o antes). Entran al juego recién cuando den su permiso, como el resto:

- **America Libre** (Centro Cultural America Libre): espacio cultural comunitario y autogestivo, referente de la movida independiente, social y de bandas emergentes de Mar del Plata.
- **Abbey Road:** clásico restobar y sala de conciertos con sonido profesional, muy elegido para shows de rock, tributos y bandas locales o nacionales.
- **Biblioteca Juventud Moderna:** histórica biblioteca y sala independiente del centro, emblemática para recitales under, festivales autogestivos y expresiones culturales alternativas. Queda pegada a Vorterix, así que va en la misma pantalla: Vorterix se corre a la derecha y la Biblioteca entra a la izquierda (decidido por Rob, 1/12).

Cada venue nuevo suma su lugar en el mapa. La Biblioteca comparte el de Vorterix o va al lado.

**Nube, el dueño de Vinoteca Perrier** (persona real, NPC; permiso a confirmar). Estatura media/alta y esbelto, sombrero de paja con cinta negra, pelo largo atado, anteojos de marco grueso, saco claro y remera negra con estampa. Habla como un viejo, con modismos de antes y voz rasposa (su balbuceo es grave). Anda en su camioneta amarilla con la franja verde. Arte aprobado en el canvas ("Nube, el dueño de Perrier, y su camioneta"). Cuándo aparece (decidido): en las pantallas que no son Perrier, la camioneta pasa por la calle en un momento al azar, con al menos 20 segundos entre pasada y pasada. En Perrier, la camioneta llega y estaciona, Nube se baja, camina hasta la puerta y le dice a Raulo "¡Raulo, a estos los odio!" y entra. Al rato sale, mira al jugador, le dice "¡Te odio!", se sube a la camioneta y se va. En Perrier pasa una vez por visita, entre 5 y 15 segundos después de llegar, y espera si hay un diálogo, una pista o una escena en curso; si el jugador se va, se corta y vuelve a pasar en la próxima visita. Mientras está afuera, Mirar dice "Nube, el dueño de Perrier. Tiene cara de pocos amigos." y Hablar responde "¡Te odio!"; tiene cuerpo, así que no se lo atraviesa. Tiempos, posiciones y textos en `src/data/nube.ts`. Más adelante se suman más diálogos (borrador a revisar: "¡Epa, purrete! ¿Qué andás haciendo por acá?", "En mis tiempos los recitales eran con un parlante y gracias. ¡Ahora miralos!", "Esta chancha tiene más kilómetros que yo, eh.").

### Misiones (borrador)

Las misiones son de público: el jugador no toca, sino que ayuda y descubre. Los nombres de venues y bandas se completan cuando confirmen.

1. **El encuentro (fácil).** En la calle, el jugador se cruza con Nikola, de Orate, que perdió su pasamontañas camino al ensayo. Lo perdió en la misma cuadra de El Bunker, cerca del kiosco. Recompensa: un tema de Orate en el Phone del jugador y la invitación a escucharlos en {plataforma}.
2. **La cuarta cuerda: el show de Exiliado en Vinoteca Perrier (media).** A Jota se le corta la cuarta cuerda del bajo antes del show, y el jugador consigue un repuesto para que Exiliado pueda tocar. Recompensa: la figurita de Jota y un tema de Exiliado en el Phone. Guion completo más abajo. Abismal y Peke pasan a otra misión, a definir.
3. **La noche del show en Teatro Vorterix (difícil).** Abre Avtomata y cierra Kainoas, que invita a El S a cantar el último tema como sorpresa. El jugador no tiene entrada (está agotado), entra como staff y arma la sorpresa combinando objetos, con ayuda de personajes de las misiones anteriores. Recompensa: las figuritas de FAT y El S y un tema de cada banda. Guion completo más abajo.
4. **El show debe continuar: Abismal en Mole Club (media).** A Abismal le superpusieron la fecha en Vorterix y Perrier tiene el Punk Fest. Con el contacto de Nikola, el show se muda a Mole Club, un lugar nuevo, y el jugador ayuda a armar la fecha. Es la última misión de la demo: el show junta a todos. Recompensa: la figurita de El Peke y un tema de Abismal. Guion completo más abajo.

## Música y puente con el mundo real

### En el juego (demo)

- **Cada venue suena** con temas de las bandas que tocan ahí.
- **Phone del jugador** con bandas locales, que se amplía a medida que avanzás. Es un celular, porque hoy la música se escucha ahí.
- **Los temas suenan desde archivos que pasan las bandas,** con su permiso: se escuchan completos, sin cuentas ni conexión con Spotify, en web y en celular, y el juego cuenta cada reproducción.
- **Botón "escuchanos en {plataforma}"** en cada tema: es un enlace que abre la app o la web de la plataforma, sin integración. Se descartó embeber el reproductor de Spotify: sin sesión iniciada solo reproduce adelantos de 30 segundos, funciona distinto según el navegador y no se integra a la escena del juego.
- **Covers metal de temas virales** como recompensa: es el puente que mostraron las búsquedas en YouTube.
- **Álbum de figuritas** de músicos de la escena, dentro del Phone.
- Se descartó el minijuego de ritmo.

### Desbloquear con escuchas

La idea es que escuchar a una banda desbloquee algo en el juego. Lo más simple y medible es **contar las escuchas dentro del juego**: el juego sabe cuándo suena un tema. Verificar escuchas en Spotify de cada jugador requiere que inicie sesión con su cuenta, y Spotify restringió varias funciones de su API para apps nuevas; queda como mejora futura. El botón a {plataforma} se mide como toque.

### Para iteraciones futuras

- **QR o enlace en el venue** que desbloquea contenido al ir a un show.
- **Aviso de shows dinámico**, tomando las fechas de las redes de cada banda, y **misiones con fecha** atadas a shows reales, difundidas con eventos de Meta (Facebook e Instagram).
- **Recompensas reales:** descuentos o entradas para la próxima fecha de la banda.
- **Escenas o misiones exclusivas** para que cada banda difunda.

## Medición

La demo mide un recorrido de cinco pasos, de abrir el juego a interesarse por un show real. Cada paso es un evento que el juego envía a la herramienta de medición.

1. Abrió el juego (y desde qué red o publicación llegó)
2. Terminó la misión 1, 2 o 3
3. Escuchó un tema dentro del juego
4. Tocó "escuchanos en {plataforma}"
5. Tocó la fecha de una banda (cuando se sume el aviso de shows)

| Herramienta | Para qué sirve | Costo |
| --- | --- | --- |
| PostHog | Eventos y embudos: ver dónde abandona la gente | Plan gratuito |
| Google Analytics 4 | Lo mismo, más conocido pero menos cómodo para embudos | Gratis |
| Enlaces con parámetros UTM | Saber qué publicación trajo a cada jugador | Gratis |

**Propuesta:** PostHog para los eventos del juego, más enlaces con UTM en cada publicación de redes. Del lado de las bandas, comparar sus oyentes en Spotify for Artists antes y después de lanzar la demo.

Como el público incluye menores, la medición es anónima: los eventos no se asocian al nombre ni a la cuenta de quien juega. Si más adelante se suma el inicio de sesión con OAuth, el juego pasa a guardar datos personales, y eso pide una política de privacidad y cuidado extra con los menores de 18. Para la demo, el campo de nombre guardado en el dispositivo es lo más simple.

## Forma de trabajo y próximos pasos

**Roles:** Rob decide, prueba y consigue los permisos de bandas y venues; define personajes, bandas y venues, y los suma de a poco. Claude (en el chat) se ocupa del diseño en Claude Design, del negocio y de la interacción con Claude Code: escribe los pedidos con criterios de aceptación y revisa lo que entrega. Claude Code desarrolla en la terminal (Warp) y sube los cambios al repositorio, una rama y un PR por tarea.

**Stack:** Phaser con TypeScript para la demo web, empaquetado después con Capacitor como app de Android e iOS. Repositorio: github.com/RobbLeitao/Under.

**Ritmo:** bloques fijos de dos o tres horas por semana, con el trabajo pendiente en el tablero de UNDER en Trello.

- [ ] Confirmar los 2 venues y las 5 bandas, con permiso para usar nombres, imagen y música, y pedirles los archivos de sus temas, el link donde quieren que los escuchen (Spotify, YouTube, Bandcamp u otra plataforma) y su logo para el álbum
- [x] Escribir la misión 1 completa: escenas, diálogos, objetos y acertijo
- [x] Definir el estilo visual en Claude Design: paleta, un personaje, un fondo
- [ ] Armar el prototipo de la misión 1 en Phaser y publicarlo en web
- [ ] Integrar la música y la medición
- [ ] Probar la misión 1 con 10 a 15 personas del público objetivo
- [ ] Completar las misiones 2 y 3 y lanzar la demo por redes
- [ ] Definir de antemano qué resultado haría seguir, cambiar o frenar

**Estado al 28/11:** la pantalla de inicio, la misión 1 y la misión 2 están terminadas en el juego. Lo que sigue está en el tablero de Trello (ver el Historial de cambios). El seguimiento de recursos está en la planilla "UNDER: qué necesita cada misión".

**Nota para después de la demo:** los personajes van a tener más detalle, todavía más cerca de Thimbleweed Park: siguen siendo pixel art, pero con más píxeles para trabajar caras, ropa y gestos. Se encara una vez que la demo sea jugable de punta a punta, con la pantalla de inicio, el menú, la plaza y la navegación entre pantallas.

## Riesgos y temas abiertos

- **Arte y animación:** es la parte más costosa de una aventura gráfica. Claude Design sirve para definir el estilo y las pantallas, pero los sprites animados en pixel art pueden necesitar una herramienta específica, como Aseprite, o un ilustrador.
- **Estética y público joven:** el pixel art y la aventura gráfica pueden atraer más a quienes las jugaron de chicos. La prueba con 10 a 15 personas lo va a mostrar.
- **Derechos de la música:** las bandas tienen que autorizar el uso de sus temas. Si están registrados en SADAIC, hay que averiguar cómo se autoriza ese uso antes de publicar.
- **Permisos de personas y lugares:** cada músico y venue tiene que aceptar aparecer, idealmente por escrito.
- **La hipótesis puede no cumplirse:** si la gente juega pero no escucha ni va a shows, la distribución o el formato pueden cambiar.
- **Sustentabilidad:** a definir. Opciones: publicidad, compras dentro del juego o venta de espacios en el juego a comercios y venues.
- **Cómo se juega en el celular:** a definir dentro del rediseño con más detalle (anotado por Rob el 1/12), pensando en la app instalada (el APK de Android, y después iOS, empaquetados con Capacitor), no en la web abierta desde el celular. Hay que decidir si el juego va vertical u horizontal, o si se adapta a los dos, según lo que más convenga. Hoy es horizontal: 1280x720, con la escena arriba y la barra de acciones abajo. Pasa a ser una feature propia (23/12): el diseño mobile de cero, con controles, vistas y orientación, que después respetan las apps.
- **La partida no pasa de un dispositivo a otro:** hoy se guarda solo en el dispositivo (`localStorage`), sin base de datos ni servidor. Quien juega en la web y después instala la app de Android arranca de cero, y si borra los datos del navegador o desinstala la app, pierde la partida. Es una mejora a futuro (anotada por Rob el 1/12). Hay dos caminos:
  - Un código o QR para pasar la partida de un dispositivo a otro, sin cuentas ni datos personales.
  - Guardar la partida en la nube, lo que pide cuentas o inicio de sesión y cuidar mucho qué se guarda, porque el público incluye menores.

  Al armar el APK, conviene pasar el guardado al almacenamiento propio de la app (Capacitor tiene uno), para que el sistema no lo borre al limpiar espacio.

## El menú de inicio

La pantalla que aparece al abrir el juego (decidido con Rob el 23/12). Fondo: el cielo del atardecer, la silueta real de Mar del Plata en pixel art (el Casino y el Hotel Provincial a la izquierda, las torres del centro y los edificios frente al mar) y la rambla, con el mar de noche abajo reflejando las ventanas. Arriba, el logo UNDER y “rock · metal · punk de Mar del Plata”. Diseño en el canvas: “Inicio”.

- **La primera vez** (sin partida): “¿Cómo te llamás?”, el campo del nombre y Jugar, que lleva a la Plaza Mitre.
- **Con partida guardada:** “¡Hola, {jugador}!”, una línea con el avance que cambia sola (por ejemplo “Misión 3 de 4 · en la vereda de Vorterix”, “Recién arrancás · en la Plaza Mitre” o “¡Terminaste las 4 misiones! · en Mole Club”), Continuar y Partida nueva. Partida nueva pide confirmación y borra el avance, no el nombre, como Empezar de nuevo.
- **Siempre, en las esquinas de abajo:** Configuración y Créditos.
- **Configuración:** Música (los temas de las bandas) y Efectos (los ruidos del juego) por separado, Menos movimiento (frena los flashes, los skaters y el tránsito; arranca en Sí si el dispositivo ya lo pide) y cambiar el nombre. La pausa también pasa a tener Música y Efectos por separado.
- **Créditos:** los mismos de la pantalla final, sin la foto.

## La pantalla final y los créditos

Al terminar el juego, después del festejo con Loquillo en la Plaza Mitre (decidido con Rob el 23/12). Diseño en el canvas: “Pantalla final”.

1. **Se juntan:** todos los personajes caminan hacia el medio de la plaza y arman la foto. Atrás, Raulo, Nube, FAT, El S, Yakaré y Jota; adelante, el perro, Nikola, Loquillo, el jugador y El Peke.
2. **Flash:** un solo destello de cámara, corto y sin llegar al blanco total. Con Menos movimiento no hay destello.
3. **Foto congelada:** la imagen queda quieta unos 5 segundos con un marco de polaroid y el epígrafe “{jugador} y la escena under · Mar del Plata”.
4. **Créditos:** la foto se oscurece y los créditos suben solos sobre ella. Se aceleran al tocar y tienen Saltar.
5. **Al final:** “¡Gracias por jugar, {jugador}!”, la foto y los botones Guardar la foto (la baja como imagen), Ver créditos y Volver al inicio.

**Créditos** (borrador):

- Idea y dirección: Rob Leitao.
- Diseño, arte y guion: Rob Leitao, con Claude.
- Desarrollo: Rob Leitao, con Claude Code.
- Las bandas: Orate, «Psicopata (El Loco de la Ruta)»; Exiliado, «El Hombre en el Cuadro»; Avtomata, «Arruinado»; Kainoas, «Magnética»; Abismal, «La ceguera del engaño».
- Los lugares: Vinoteca Perrier, Teatro Vorterix Mar del Plata, Mole Club, El Bunker · Estudio y Salas de Ensayo, Plaza Mitre.
- La gente de la escena: Nikola (Orate), Jota (Exiliado), El S (Avtomata), FAT (Kainoas), El Peke (Abismal), Raulo y Nube (Vinoteca Perrier), Yakaré (Vorterix).
- Y vos: {jugador}.
- Cierre: “Las bandas existen. Andá a verlas en vivo.”

El kiosquero no está en la foto porque solo existe como silueta detrás del mostrador. Compartir la foto en redes queda para las apps.

## Vida en las pantallas: el tránsito

Decidido con Rob (23/12). Es la primera parte de la vida en las pantallas; después vienen la gente caminando, los perros y los personajes que caminan en plena misión. Diseño en el canvas, en los tableros "Vida en pantallas".

- **Qué pasa:** por la calle de cada vereda (todas las escenas con calle, Perrier incluida) pasan vehículos de a uno, de un borde al otro, en un sentido al azar. Tapan lo que está en la vereda, como la camioneta de Nube.
- **El colectivo 523:** blanco y bordó, como los de la línea, con el número en el cartel de LED y sin el nombre de la empresa. En la esquina de El Bunker, cuando va hacia la izquierda, frena en la parada unos 2,5 segundos y sigue.
- **Darío Athernum en su chopper** (persona real, con permiso; cameo): pelado, lentes negros, barba negra larga, remera negra, muñequera con tachas, cadena y la guitarra a la espalda. Pasa rápido y de vez en cuando, así que verlo es medio sorpresa. Por ahora es un cameo; más adelante Athernum puede sumarse como banda.
- **Genéricos, sin marcas:** el auto rojo (el del mapa), un flete azul gastado con un colchón atado y una bici de reparto con una caja térmica sin logo.
- **Ritmo:** uno por vez en la calle, contando la camioneta de Nube. Entre uno y otro pasan entre 8 y 18 segundos al azar. Darío sale de vez en cuando (una de cada ocho a doce pasadas). El colectivo 523 pasa solo por la esquina de El Bunker, la de avenida Independencia, y ahí sale una de cada tres. No arranca uno nuevo durante un diálogo, una pista o una escena automática; el que ya está pasando termina.
- **Cuándo no pasa:** con algo estacionado en la calle (la camioneta de Abismal, o la de Nube en Perrier) y con Menos movimiento.
- **No se tocan:** son parte del fondo. No tienen Mirar ni Hablar y no frenan al jugador.

### La gente y los perros

Decidido con Rob (23/12). Diseño en el canvas, en los tableros "Vida en pantallas · la gente y los perros".

- **Quiénes:** gente genérica e inventada, de frente y cabezona como el resto: la señora del changuito, el del mate, el del celular y la piba metalera. Y dos perros: un callejero negro y un salchicha.
- **Por dónde:** por el fondo de la vereda, de un borde al otro, en las veredas y en la Plaza Mitre. Quedan detrás de todos: personajes, parada y farola. No ocupan lugar y no frenan al jugador.
- **Ritmo:** como mucho dos a la vez, cada uno a su paso. Uno nuevo sale entre 6 y 15 segundos después del anterior. Los perros salen menos que la gente. Con Menos movimiento no sale nadie.
- **Se pueden mirar** (un pequeño easter egg): Mirar dice una frase al azar de las suyas, y el jugador no camina hacia ellos ni los frena. Hablar responde "Va en la suya, mejor no lo freno." y Agarrar, "Ni ahí." Si un toque cae sobre ellos y sobre algo de la escena, gana lo de la escena. Frases (borrador a revisar):
  - **La del changuito:** "Una señora con su changuito. Seguro viene de la feria." / "Lleva el changuito lleno. Mejor no meterse en su camino."
  - **El del mate:** "Un señor con su mate. Ni lo mires, no te va a convidar." / "Termo bajo el brazo y mate en la mano. Un clásico."
  - **El del celular:** "Va mirando el celular. Si no levanta la vista, se come la farola." / "Ni se dio cuenta de que existo."
  - **La piba metalera:** "Una piba metalera. Buena remera." / "Seguro va para un show. Capaz que nos cruzamos ahí."
  - **El perro negro:** "Un perro negro, trotando como si llegara tarde a algo." / "Callejero y feliz."
  - **El salchicha:** "Un salchicha. Las patas no le dan, pero le pone onda." / "Es más largo que el changuito de la señora."

## Personajes después de su misión (NPC)

Cuando un personaje cumple su misión, queda en la calle como NPC (decidido con Rob el 23/12). Si le hablás, dice una línea de agradecimiento al azar y después una pista hacia lo que sigue. Lo que pida una misión en curso gana: si una misión necesita al personaje en otro lugar, aparece ahí y no como NPC.

| Personaje | Dónde queda | Qué hace | Qué dice (al azar) |
| --- | --- | --- | --- |
| Nikola (misión 1) | La esquina de El Bunker | Camina entre la parada y la puerta de El Bunker con el pasamontañas en la mano, como pasea el perro | “¡Gracias, {jugador}! Sin el pasamontañas no salgo al escenario.” / “Esta noche ensayamos, pasá cuando quieras.” |
| Raulo (misión 2) | La puerta de Perrier, donde ya está | Quieto | “¡Qué noche la de Exiliado! Gracias a vos, pibe.” / “El finde tenemos show. Te esperamos.” |
| FAT y El S (misión 3) | La vereda de Vorterix, también después de la misión 4. Durante la 4 manda su armado (FAT con El Peke y Nikola; El S no está) | Charlan entre ellos; El S camina un poco de ida y vuelta | FAT: “¡Cómo andás, vieja! ¿Viste lo que fue ese cierre?” / El S: “Todavía no lo puedo creer, ja.” |
| El Peke (misión 4) | La vereda de Mole Club, con el encargado | Camina frente a la puerta | “¡Gracias, amigo! El show tenía que seguir.” / “Amigo, la próxima en Mole también.” |
| Loquillo | La plaza, siempre | Comenta la última misión cumplida | “¿Viste, boludo? Te dije que había bandas.” / “Me contaron lo de Exiliado. ¡Sos un capo!” / “¿Estuviste en Vorterix? ¡Qué envidia, chabón!” / “¡Lo de Abismal en Mole estuvo tremendo!” |

Jota no queda como NPC: su misión termina con el show. Yakaré tampoco, porque el backstage se cierra.

**La pista que dan**, según lo que falte (la dice cada uno, después del agradecimiento):

- Falta la misión 2: “Raulo te estaba buscando en Perrier.”
- Falta la misión 3: “Dicen que en Vorterix tocan Avtomata y Kainoas. Pegate una vuelta.”
- Falta la misión 4: “Los de Abismal están en la vereda de Vorterix. Algo les pasó.”
- Está todo cumplido: “Andá a la plaza, que Loquillo te quiere ver.”

Las frases son borrador; Rob las revisa más adelante.

## Los personajes en plena misión

Decidido con Rob (23/12). Es la tercera parte de la vida en las pantallas. Mientras esperan al jugador en una misión, los personajes ya no están clavados. Diseño en el canvas, en el tablero "Vida en pantallas · los personajes en plena misión". No pide arte nuevo: usan sus hojas de caminar y de hablar.

- **Ir y venir:** el personaje camina despacio (6 o 7 unidades por segundo) por un tramo corto y, en cada punta, frena entre 2 y 4 segundos. Es lo mismo que el `paseo` de los NPC, con pausas.
- **Gesto:** el que no se mueve de su lugar hace cada tanto (entre 6 y 12 segundos) su animación de hablar una vez, sin sonido, como si comentara algo.
- **Al tocarlos:** se frenan y miran al jugador, como los NPC, y siguen cuando termina el diálogo. Su zona tocable y el lugar donde se para el jugador para hablarles se mueven con ellos.
- **Escenas automáticas:** al entrar a la escena arrancan en su lugar de siempre. Antes de una escena automática que los usa (una entrada, un festejo, una salida), vuelven a ese lugar caminando.
- **Con Menos movimiento:** quietos y sin gestos.

| Misión | Escena | Va y viene (tramo en x) | Gesto |
| --- | --- | --- | --- |
| 1 | Esquina de El Bunker | Nikola, buscando el pasamontañas (182 a 222) | El kiosquero |
| 2 | Vereda de Perrier | Raulo, cuidando la puerta (132 a 160) | Jota, con el bajo (el bajo es un punto para tocar, así que no se mueve) |
| 3 | Vereda de Vorterix, la fila | El S, nervioso junto a ARTISTAS (242 a 262) | Nikola, Jota y el patovica |
| 3 | Backstage | FAT (112 a 150; al frenar, hace un gesto) y Yakaré, revisando los cables (214 a 250) | — |
| 4 | Vorterix con HOY TRIBUTO | El Peke, al lado de los equipos (206 a 224) | Nikola, FAT y el patovica |
| 4 | Vereda de Mole Club | Nikola, esperando la camioneta (92 a 122), y El Peke, discutiendo con el encargado (180 a 206) | El encargado |

## Plaza Mitre: el arranque (guion)

La primera escena del juego, después de poner el nombre. Es corta y funciona como tutorial: se aprende a mirar, hablar y caminar. Ahí el jugador charla con **Loquillo**, que lo manda a la esquina de El Bunker, donde arranca la misión 1. Diseño en el canvas: "Plaza Mitre: el arranque, con Loquillo" y "Loquillo, el amigo de la plaza".

**Loquillo** (personaje inventado): punk de unos 20 años y amigo del jugador. Habla algo vulgar, pero apto para todo público ("boludo", "chabón", "gil", "ni en pedo"). Tiene cresta azul eléctrico, costados rapados, aros, campera de cuero con tachas y un parche, remera clara rota, jean negro roto y borcegos. Color de texto: azul `#6A9CFF`.

### La escena

La Plaza Mitre al anochecer, basada en fotos de la plaza real. De izquierda a derecha están el cartel verde PLAZA MITRE, la calesita entre los árboles, el monumento a Mitre (bronce verdoso con sombrero, sobre la base blanca escalonada con la placa), faroles de globo, un banco y el skatepark, con rampa curva, cajón con baranda, muro, grafitis y el cerco de madera. Atrás hay edificios blancos altos. Un sendero de baldosas cruza la escena y es por donde se camina. En el skatepark hay dos skaters de fondo, animados: uno anda, salta y sube la rampa; el otro hace grind en la baranda.

### Paso a paso

1. **Arranque.** Después de poner el nombre, el juego empieza en la plaza, con el jugador y Loquillo en el sendero.
2. **Hablar con Loquillo.** La charla de abajo. Al terminar se habilita la salida por el borde derecho.
3. **Ir a la esquina de El Bunker** caminando por la derecha. Ahí arranca la misión 1. Si el jugador intenta salir antes de hablar con Loquillo, dice "Primero hablo con Loquillo".
4. Desde la esquina se vuelve a la plaza por el borde izquierdo. En el mapa, la Plaza Mitre queda abierta.

### Diálogos

- **Loquillo:** "¡Eh, {jugador}! ¿Qué onda, boludo? ¿Qué andás escuchando?"
- **Jugador:** "Lo de siempre, bandas de afuera. Acá no hay nada."
- **Loquillo:** "¿¡Qué!? ¿Que en Mar del Plata no hay bandas? Ni en pedo, chabón."
- **Loquillo:** "Hay una banda de bandas. Lo que pasa es que vos no salís de tu cueva."
- **Jugador:** "¿Y dónde están, a ver?"
- **Loquillo:** "Andá a la esquina de El Bunker, por Independencia. Ahí ensayan todo el tiempo. Seguro te cruzás a alguno."
- **Loquillo:** "Y después me contás, gil."

**Mirar:**

- El cartel: "Plaza Mitre. Acá arranca todo."
- El monumento: "Mitre, con sombrero y todo."
- El skatepark: "Rampas, grafitis y unos pibes que se la bancan."
- La calesita: "La calesita. Ya estoy grande para la sortija… ¿o no?"
- Loquillo: "Loquillo. Punk de ley, cresta azul y cero filtro."

**Pistas:** primero la suave, "Loquillo te está esperando."; después la concreta, "Hablá con Loquillo, el de la cresta azul."

**El final del juego en la plaza:** con todas las misiones cumplidas, Loquillo dice "¿Viste la cantidad de bandas que hay?" y el jugador festeja, con los brazos arriba y un salto (hoja `jugador-festeja`).

**Después, como NPC** (borrador, para esa feature): Loquillo se queda en la plaza y comenta cada misión cumplida. Por ejemplo: "¿Viste, boludo? Te dije que había bandas." y "Me contaron que salvaste el show de Exiliado. ¡Sos un capo!"

## Misión 1: "El pasamontañas perdido" (guion)

Una misión fácil de 5 a 8 minutos que presenta a Nikola, enseña a jugar y termina con la invitación a escuchar a Orate. Como todo Orate, Nikola toca con pasamontañas, y perdió el suyo camino al ensayo: el jugador lo ayuda a recuperarlo.

### Cómo se juega

- Se toca el piso para caminar y un objeto o personaje para ver tres acciones: **Mirar**, **Agarrar** y **Hablar**.
- En la computadora también se camina con el teclado: **flechas o WASD**. Izquierda y derecha (A/D) caminan por la vereda; arriba y abajo (W/S) se mueven en profundidad, sin salirse de la vereda. Si el jugador iba hacia algo que se tocó, una tecla cancela ese destino.
- **Pausa:** botón arriba a la derecha, o Esc o P. Desde ahí se sigue, se apaga o prende el sonido, se empieza de nuevo o se vuelve al inicio.
- Para usar o dar algo, se toca el objeto en el inventario y después su destino (también se puede arrastrar).
- Los diálogos flotan sobre la cabeza del que habla, en su color, con sonidos balbuceados. `{jugador}` es el nombre que eligió quien juega.

### Escenas

La misión 1 pasa en **una sola escena** (decidido): **la esquina de El Bunker.** Una calle del centro, con la puerta de El Bunker - Estudio y Salas de Ensayo, el kiosco al lado, una parada de colectivo con un banco y un perro de la cuadra que pasea por la vereda con algo negro de lana en la boca.

- **El perro pasea solo:** va y viene a paso lento por su tramo de vereda (entre la parada y el kiosco, sin acercarse a Nikola), se da vuelta en los extremos y a veces se frena unos segundos. Al tocarlo se queda quieto hasta que termina la interacción y después sigue.
- **Animaciones:** todos los personajes caminan con el mismo movimiento (paso largo, pie en el aire y brazos que se balancean): el jugador, Nikola al llegar (con o sin pasamontañas) y el perro. Hacia la izquierda, espejado; quietos, vuelven al sprite base. Quien habla gesticula mientras dura el balbuceo de su línea. Las hojas de cuadros están en `public/assets/sprites/anim/`.
- **No se atraviesa a nadie:** el jugador no puede pasar a través de Nikola ni del perro. Con teclado frena al lado; al tocar un destino del otro lado, los rodea por atrás. El perro, si va a chocar con el jugador, se da vuelta.
- **La parada de colectivo tiene profundidad:** el jugador puede pasar por atrás (la parada lo tapa y se lo ve a través del vidrio) o por adelante.
- **Sonido ambiente de calle:** un rumor de fondo y, cada tanto, un auto que pasa, generados con Web Audio (sin archivos). Es bajito, respeta el Sonido sí/no de la pausa y baja más mientras suena un tema en el Phone.

### Paso a paso

1. **Inicio.** El jugador está en la esquina con auriculares; suena un riff de fondo. Nikola llega apurado, revisando sus bolsillos.
2. **Hablar con Nikola.** Cuenta que perdió el pasamontañas y que pasó por el kiosco de al lado.
3. **Hablar con el kiosquero.** Dice que vio a un perro de la cuadra llevarse algo negro de lana.
4. **Intentar agarrar el pasamontañas.** El perro no lo suelta. Mirarlo da la pista: tiene cara de hambre.
5. **Conseguir plata.** El kiosquero no fía. Mirar debajo del banco de la parada de colectivo, en la esquina, permite agarrar unas **monedas**.
6. **Comprar galletitas.** Dar las monedas al kiosquero da un paquete de **galletitas**.
7. **Darle galletitas al perro.** El perro suelta el **pasamontañas**, un poco babeado.
8. **Devolverle el pasamontañas a Nikola.** Se lo pone en el momento. Cierre y recompensas.

### Diálogos clave (borrador)

- **Nikola, al llegar:** "¡No, man, no puedo tocar sin mi pasamontañas!"
- **Jugador:** "¿Tu qué?"
- **Nikola:** "Mi pasamontañas, loco. En Orate tocamos todos con pasamontañas. Pasé por el kiosco de acá al lado y después ya no lo tenía."
- **Kiosquero:** "Un perro de la cuadra pasó con algo negro de lana en la boca. Y no lo larga más."
- **Mirar al perro:** "Tiene el pasamontañas y una cara de hambre tremenda."
- **Kiosquero, sin plata:** "Acá no se fía, pibe."
- **Nikola, al recibirlo:** "¡Ahí está! Un poco babeado, pero sirve. Gracias man.. Sos un crack, cracken, TITAN! Che, {jugador}, tomá, escuchanos en {plataforma}."

Los diálogos de Nikola se ajustan con él, para que suene como habla.

### Recompensas

- El **enlace para escuchar a Orate en {plataforma}**.
- Un **tema de Orate** ("Psicopata (El Loco de la Ruta)") en el Phone del jugador, que suena completo desde el archivo que pasa la banda.
- La **figurita de Nikola** en el álbum.

Al terminar aparece un panel de **¡Misión cumplida!** con lo que se ganó, el botón para escuchar a Orate en {plataforma}, otro para abrir el Phone y un adelanto de lo que viene (la misión 2). Cuando hay algo nuevo en el Phone, su botón muestra un punto amarillo hasta que se abre. Link de Orate: Spotify (cargado en `src/data/bandas.ts`).

### Recursos necesarios

| Tipo | Elementos |
| --- | --- |
| Fondos | La esquina de El Bunker, con el kiosco al lado |
| Personajes animados | Jugador con skin de metalero; Nikola con y sin pasamontañas; kiosquero; perro |
| Objetos | Monedas, galletitas, pasamontañas |
| Interfaz | Menú de tres acciones, inventario, diálogos flotantes, Phone, álbum, campo de nombre |
| Logos | Logo de Orate para la figurita de Nikola (ya está: `public/assets/logos/orate.jpg`) |
| Sonido | Un tema de Orate, balbuceos de voces, sonidos de ambiente de calle |

### Eventos para medir

Inicio de la misión, cada objeto conseguido, misión terminada, tema de Orate reproducido en el Phone y toque en "escuchanos en {plataforma}".

## Misión 2: "La cuarta cuerda" (guion)

Una misión media, de 8 a 12 minutos, en la Vinoteca Perrier, la noche de un show de **Exiliado**. Presenta a **Jota**, el bajista, y a **Raulo**, el encargado de Perrier, y termina con el jugador en primera fila. La dificultad sube respecto de la misión 1 porque hay más pasos y una pista que hay que leer al mirar un objeto. No se combinan objetos: cada uno se usa solo.

Arte en el canvas de Claude Design: "Misión 2 · Vereda de Perrier", "Vereda de Perrier sin misión", "Misión 2 · El show de Exiliado, adentro de Perrier", "Personajes de la misión 2" y "Animaciones de la misión 2". Medidas y archivos en `docs/estilo-visual.md`.

### Cómo se llega

**Caminando.** Las escenas están una al lado de la otra: al llegar al borde derecho de la esquina de El Bunker, el jugador aparece en la vereda de Perrier, entrando por la izquierda. Al llegar al borde izquierdo de la vereda de Perrier, vuelve a la esquina de El Bunker, entrando por la derecha. En la misión 1, el jugador entra a la esquina por la izquierda (más adelante, desde una escena de inicio, como una plaza).

Se puede ir a Perrier en cualquier momento. Mientras la misión 1 no esté terminada, la vereda está **sin misión**: no hay flyer, el ventanal está apagado, Raulo dice que todavía no abrieron y la misión 2 no arranca. Jota sale a la vereda recién después de devolverle el pasamontañas a Nikola.

### Escenas

1. **La vereda de Perrier, al anochecer.** La puerta de madera con Raulo, el ventanal por el que se ve a Exiliado probando, el flyer del show pegado en la pared de ladrillos ("HOY EXILIADO", con el símbolo de la banda), la chapa con el número 2051 sobre la puerta, la farola al borde de la vereda y una rejilla de desagüe en el cordón.
2. **El salón de Perrier, durante el show.** Escena corta, sin control del jugador. Techo bajo de vigas, todo bañado en luz roja y rosa, humo naranja, Jota tocando y el resto de Exiliado en siluetas, y el público de espaldas.

### Paso a paso

1. **Llegar.** El jugador llega caminando desde la esquina de El Bunker. Por el ventanal se ve a Exiliado probando sonido.
2. **Hablar con Raulo.** Todavía no abrieron: están probando.
3. **Jota sale a la vereda** (escena automática, al terminar esa charla). Se le cortó la cuarta cuerda en la prueba, no trajo repuesto y las casas de música ya cerraron. Sin la cuarta no hay show.
4. **Hablar con Raulo otra vez.** Hace un mes un bajista se olvidó un estuche en el depósito, capaz con cuerdas. Pero se le cayó la llave por la rejilla. "Si me la sacás, te dejo pasar."
5. **Mirar la rejilla.** La llave está en un llavero con una argolla, abajo de todo. Con la mano no se llega.
6. **Pedirle algo a Jota.** El jugador le pide algo largo y finito para pescar la llave, y Jota le da la **cuerda cortada**.
7. **Mirar la cuerda.** La pista: "La punta quedó enrulada. Parece un gancho."
8. **Pescar la llave.** Usar la cuerda en la rejilla engancha la argolla: el jugador tiene la **llave del depósito**.
9. **Dar la llave a Raulo.** Abre el depósito, vuelve con un **juego de cuerdas** de bajo, se lo da al jugador y lo deja pasar.
10. **Dar las cuerdas a Jota.** Cambia la cuarta y Exiliado arranca el show. El show es una escena corta adentro del salón, de unos 10 segundos y sin control del jugador, con el fragmento del tema de Exiliado que el jugador gana, como en la misión 1.
11. **De vuelta en la vereda.** Fundido a negro y el jugador aparece en la vereda, solo con Raulo en la puerta, con la misión cumplida. Cierre y recompensas.

### Diálogos (borrador)

**Cómo hablan.** Raulo es tranquilo, de pocas palabras, seco y con humor; le dice "pendejo" al jugador. Jota está desesperado por el show y habla rápido. El jugador habla en blanco, Raulo en amarillo (`#FFD45A`) y Jota en lila (`#C9A0FF`).

**Antes de terminar la misión 1** (sin flyer en la pared y el ventanal apagado)

- **Raulo:** "Todavía no abrimos, pendejo. Pasá más tarde."
- **Mirar el ventanal:** "Está oscuro. No hay nadie."

**1. Llegar y hablar con Raulo**

- **Jugador:** "Buenas. ¿Se puede pasar?"
- **Raulo:** "Todavía no abrimos. Están probando sonido."
- **Raulo:** "Volvé a la noche, que toca Exiliado."

**2. Jota sale a la vereda** (escena automática, al terminar esa charla)

- **Jota:** "¡Noooo! ¡Se me cortó la cuarta!"
- **Jota:** "Y no traje repuesto… Las casas de música ya cerraron."
- **Jota:** "Sin la cuarta no hay show, Raulo."
- **Raulo:** "Tranquilo. Dejame pensar."

**3. Hablar con Jota**

- **Jugador:** "¿Te puedo ayudar?"
- **Jota:** "Si me conseguís una cuerda de bajo, te hago un monumento."
- **Jota:** "Pero a esta hora no la consigue nadie."

**4. Hablar con Raulo otra vez**

- **Raulo:** "Hace un mes un bajista se olvidó un estuche en el depósito."
- **Raulo:** "Capaz que tiene cuerdas. Pero la llave del depósito se me cayó por la rejilla."
- **Raulo:** "Si me la sacás, te dejo pasar."
- **Jugador:** "Hecho."

**5. La rejilla**

- **Mirar la rejilla:** "Allá abajo brilla un llavero con una argolla. Con la mano no llego."
- **Agarrar la rejilla:** "No entra ni un dedo."

**6. Pedirle algo a Jota** (después del paso 4)

- **Jugador:** "Necesito algo largo y finito para pescar una llave."
- **Jota:** "¿Largo y finito? Tomá la cuarta. Total, ya fue."
- El jugador recibe la **cuerda cortada**.

**7. La cuerda**

- **Mirar la cuerda:** "La punta quedó enrulada. Parece un gancho."
- **Usar la cuerda en la rejilla:** "Un poquito más… ¡La tengo!" El jugador recibe la **llave del depósito**.
- **Usar la cuerda en otra cosa:** "No, eso no."

**8. Darle la llave a Raulo**

- **Raulo:** "Mirá vos. Esperá acá."
- (Raulo entra y vuelve.)
- **Raulo:** "Había un juego de cuerdas nuevo. Tomá, dáselo vos."
- **Raulo:** "Y pasá, que te lo ganaste."
- El jugador recibe el **juego de cuerdas**.

**9. Darle las cuerdas a Jota**

- **Jota:** "¡Son de bajo! ¡Y nuevas!"
- **Jota:** "Dame dos minutos y arrancamos."
- (Pasa al salón.)

**10. El show, en el salón**

- **Jota, desde el escenario:** "¡Buenas noches, Perrier! ¡Somos Exiliado!"
- (Suenan unos 10 segundos del tema de Exiliado que el jugador gana en esta misión, desde el archivo que pasa la banda. La escena dura lo que dura ese fragmento.)
- **Jota, al final:** "Che, {jugador}, sin vos no tocábamos. Tomá, escuchanos en {plataforma}."

**Saltar la escena.** Durante el show hay un botón **Saltar** arriba a la derecha, en el lugar del de pausa (mínimo 44 px de alto), y Esc hace lo mismo. Saltar lleva directo a la vereda con Raulo y la misión cumplida: el tema, la figurita y el enlace se ganan igual.

**11. De vuelta en la vereda** (después del fundido, solo Raulo en la puerta)

- **Raulo:** "Buena banda, ¿no? Volvé cuando quieras, pendejo."
- El flyer sigue en la pared hasta que el jugador se va de la pantalla. La próxima vez que pase, ya no está.

**Mirar y agarrar en la vereda**

- **Raulo:** "Raulo, el encargado. Es enorme, pero tiene cara de buen tipo."
- **Jota:** "Jota, el bajista de Exiliado. Está desesperado."
- **El bajo de Jota:** "Un bajo de cuatro cuerdas. Bueno, de tres."
- **El flyer:** "Hoy toca Exiliado. Está bueno el símbolo."
- **Agarrar el flyer:** "Mejor lo dejo. Si no, ¿cómo se enteran?"
- **El ventanal:** "Exiliado está probando. Se escucha hasta acá afuera."
- **La puerta:** "Una puerta de madera de las de antes."
- **La chapa:** "Perrier, 2051. Desde 1992."
- **Hablar con Raulo después de darle la llave:** "Pasá, pasá."

Los diálogos de Raulo y de Jota se ajustan con ellos, para que suenen como hablan.

### Recompensas

- La **figurita de Jota** en el álbum.
- Un **tema de Exiliado** ("El Hombre en el Cuadro") en el Phone, desde el archivo que pasa la banda. En el show suenan 10 segundos desde que entra la banda (0:30).
- El **enlace para escuchar a Exiliado** en {plataforma}. Link de Exiliado: Spotify (cargado en `src/data/bandas.ts`).

### Recursos necesarios

| Tipo | Elementos |
| --- | --- |
| Fondos | La vereda de Perrier con show y sin misión; el salón durante el show |
| Decorados | La farola al borde de la vereda (tapa al jugador cuando pasa por detrás) |
| Objeto en escena | El flyer de Exiliado, solo mientras hay misión |
| Personajes | Jota y Raulo, con animaciones de caminar y de hablar |
| Objetos | Cuerda cortada, llave del depósito (con argolla), juego de cuerdas de bajo |
| Música | Un tema de Exiliado (y el fragmento de unos 10 segundos para el show) |

### Notas para el arte y el desarrollo

- **Jota es diestro:** pulsa con la mano derecha y pisa con la izquierda, con el mástil hacia su izquierda. Su sprite **nunca se espeja**, ni al caminar hacia la izquierda, porque quedaría zurdo.
- **Todos los que caminan tienen animación de caminar y de hablar**, con el mismo esquema de 4 cuadros que el jugador y Nikola.
- **El flyer de la pared es un objeto aparte del fondo:** el de esta misión es el de Exiliado, con su símbolo. Sin misión en curso, la pared queda sin flyer.

### Temas abiertos

- Pendiente para más adelante: la misión de Abismal y Peke.

## Misión 3: "El invitado" (guion, borrador)

Una misión difícil, de 12 a 15 minutos, en el **Teatro Vorterix de Mar del Plata**, la noche de **Avtomata + Kainoas**. Avtomata abre; Kainoas cierra por trayectoria e invita a **El S** a cantar el último tema, como sorpresa. Presenta a **FAT** (Kainoas), a **El S** (Avtomata) y a **Yakaré**, el sonidista de Vorterix. Es la primera misión que **combina objetos**. A diferencia de las anteriores, el show se hace igual: lo que está en juego es que el jugador entre (está agotado) y que salga bien la sorpresa del cierre.

### Cómo se llega

**Caminando,** por el borde derecho de la vereda de Perrier, y se vuelve por el borde izquierdo de Vorterix. Cuando haya más misiones se puede sumar algo en el medio.

Se puede ir a Vorterix en cualquier momento. Mientras la misión 2 no esté terminada, la vereda está **sin misión**: la marquesina apagada, la boletería con la persiana baja, las puertas cerradas, sin fila, sin patovica y sin El S, y la misión 3 no arranca.

**Después del show** (misión 3 cumplida), ya no hay fila: terminó la noche. En la despedida de FAT y El S, la vereda tiene las luces todavía prendidas y la puerta abierta, pero no hay fila, vallas, patovica, Nikola ni Jota. Cuando el jugador se va de la pantalla y vuelve, Vorterix está cerrado, como sin misión (igual que el flyer de Perrier, que desaparece al irse). **Mirar la marquesina después del show:** "Ya terminó todo. Qué nochecita."

### Escenas

1. **La vereda de Vorterix, de noche.** Marquesina con la fecha, boletería con el cartel AGOTADO, la fila de gente con entrada (con Jota y Nikola), un patovica en la puerta y, al costado, la puerta de artistas.
2. **El backstage.** El camarín compartido, con una mesa (agua, púas, toallas, cinta de embalar), y el costado del escenario, con Yakaré en la consola de monitores.
3. **El show.** Dos escenas cortas, sin control del jugador y con botón Saltar: la apertura de Avtomata y el cierre de Kainoas con El S.

### Paso a paso

**Primera parte: entrar**

1. **Llegar.** La boletería dice AGOTADO y el patovica no deja pasar a nadie sin entrada.
2. **Hablar con Jota,** en la fila (guiño a la misión 2). Reconoce al jugador y lo manda a la puerta de artistas, de su parte.
3. **Hablar con Nikola,** en la fila (guiño a la misión 1). Le presta un **marcador**.
4. **La puerta de artistas.** El S sale a tomar aire. Al nombrar a Jota, confía en el jugador y le cuenta la sorpresa: va a cantar el último tema con Kainoas, pero no se sabe la segunda estrofa. Él no puede dar vueltas sin que lo vean; al jugador no lo conoce nadie. Le da una **credencial de staff**.
5. **Dar la credencial al patovica.** El jugador pasa al backstage y Avtomata sale a tocar (escena corta del show, con su tema). Después, el tema sigue sonando de fondo mientras se arma la sorpresa.

**Segunda parte: la sorpresa**

6. **Hablar con FAT,** en el camarín. Le da la **hoja con la letra**, escrita en lápiz y muy chiquita.
7. **Combinar la hoja con el marcador:** la **letra en grande**.
8. **Agarrar la cinta** de la mesa del camarín.
9. **Combinar la letra en grande con la cinta:** el **machete**, para pegar en el piso del escenario, como los setlists.
10. **Hablar con Yakaré.** Sin anotarlo en la planilla no arma un segundo micrófono. Le da al jugador el **setlist** de Kainoas.
11. **Combinar el setlist con el marcador:** el **setlist anotado** ("+ EL S" en el último tema).
12. **Dar el setlist anotado a Yakaré y usar el machete en el escenario.** Termina Avtomata y todo está listo para el cierre.

**El show**

13. **El cierre.** Kainoas toca y, en el último tema, FAT llama a El S. Cantan los dos, con el jugador al costado del escenario. Suenan unos 10 segundos del tema de Kainoas que se gana en esta misión.
14. **De vuelta en la vereda,** con la gente saliendo. FAT y El S se despiden juntos del jugador. Cierre y recompensas.

### Diálogos (borrador)

**Cómo hablan.** FAT es muy excéntrico y gesticula mucho; saluda con "¿Cómo andás, vieja?". El S se ríe mucho: es algo tímido pero extrovertido. Yakaré saluda con "¿Qué hace'?"; el resto de su forma de hablar, por ahora, es genérica. El patovica es genérico.

**Antes de terminar la misión 2** (sin show: marquesina apagada y todo cerrado)

- **Mirar la marquesina:** "Hoy no hay nada. Habrá que volver otra noche."
- **Mirar la puerta:** "Cerrado. Con candado."

**1. Llegar**

- **Mirar la boletería:** "AGOTADO. Obvio."
- **Patovica:** "¿Entrada? Sin entrada no pasás, flaco."

**2. Jota, en la fila**

- **Jota:** "¡Eh, el de la cuerda! ¿No conseguiste entrada? Se agotó en un día."
- **Jota:** "Andá a la puerta de artistas y decile a El S que vas de mi parte."

**3. Nikola, en la fila**

- **Nikola:** "¡{jugador}! ¿Qué hacés, man?"
- **Pedirle algo:** "¿Un marcador? Tomá, con este firmo pasamontañas." El jugador recibe el **marcador**.

**4. La puerta de artistas**

- **El S:** "Jaja, ¿y vos quién sos?"
- **Jugador:** "Vengo de parte de Jota."
- **El S:** "¡Ah, sos el de Perrier! Jaja. Bueno, escuchá… te cuento algo, pero no se lo digas a nadie."
- **El S:** "Kainoas me invitó a cantar el último tema. Es sorpresa."
- **El S:** "El problema es que la segunda estrofa no me la sé. Jaja. Bueno, no da risa."
- **El S:** "Yo no puedo andar dando vueltas, me ve todo el mundo. A vos no te conoce nadie. Tomá, con esto pasás."
- El jugador recibe la **credencial de staff**.

**5. Entrar**

- **Patovica:** "Staff. Pasá."
- (Avtomata sale a tocar: unos 10 segundos de su tema, con Saltar.)

**6. FAT, en el camarín**

- **FAT** (con los brazos abiertos): "¿Cómo andás, vieja? ¿Vos sos el cómplice?"
- **FAT:** "Tomá la letra. La escribí en el flete, viniendo para acá, con un lápiz que encontré."
- El jugador recibe la **hoja con la letra**.
- **Mirar la hoja:** "Letra chiquita, en lápiz. Desde el escenario no se lee ni a palos."

**7. La letra en grande**

- **Combinar la hoja con el marcador:** "La paso en grande." El jugador recibe la **letra en grande**.

**8. La mesa del camarín**

- **Mirar la mesa:** "Botellas de agua, púas, toallas y un rollo de cinta de embalar."
- **Agarrar la cinta:** el jugador recibe la **cinta**.

**9. El machete**

- **Combinar la letra en grande con la cinta:** "Listo, para pegar en el piso. Como los setlists." El jugador recibe el **machete**.

**10. Yakaré, en la consola**

- **Yakaré:** "¿Qué hace'?"
- **Yakaré:** "¿Un micrófono más en el último tema? Si no está en la planilla, no existe."
- **Yakaré:** "Tomá el setlist de Kainoas. Anotalo y traémelo."
- El jugador recibe el **setlist**.

**11. El setlist anotado**

- **Combinar el setlist con el marcador:** "Último tema: + EL S." El jugador recibe el **setlist anotado**.

**12. Todo listo**

- **Dar el setlist anotado a Yakaré:** "Ahora sí. Segundo micrófono, listo."
- **Usar el machete en el escenario:** "Pegado. Que no lo pise nadie."

**13. El cierre**

- **FAT, desde el escenario** (gesticulando): "¡VORTERIX! ¡Para el último tema, suban a El S!"
- (Suenan unos 10 segundos del tema de Kainoas que el jugador gana en esta misión, con El S cantando como invitado.)

**14. De vuelta en la vereda**

- **FAT:** "¡Vieja, sos un genio! Tomá, escuchanos en {plataforma}."
- **El S:** "Jaja, me salió la segunda estrofa y todo. Escuchá Avtomata también, eh."

Los diálogos de FAT, El S y Yakaré se ajustan con ellos, para que suenen como hablan.

### Recompensas

- Las **figuritas de FAT y de El S** en el álbum.
- Un **tema de Kainoas** y un **tema de Avtomata** en el Phone: los mismos temas originales que suenan en el show (el de Kainoas en el cierre con El S; el de Avtomata en su apertura), desde los archivos que pasan las bandas.
- Los **enlaces para escuchar a Kainoas y a Avtomata** en {plataforma}.

Temas: Kainoas, "Magnética"; Avtomata, "Arruinado". Links de las dos bandas: Spotify (para cargar en `src/data/bandas.ts`).

### Recursos necesarios

| Tipo | Elementos |
| --- | --- |
| Fondos | La vereda de Vorterix (marquesina, boletería, fila, puerta de artistas); el backstage (camarín y costado del escenario); el escenario para las dos escenas del show |
| Personajes | FAT, El S y Yakaré (personas reales, con animaciones de caminar y de hablar); el patovica (genérico); Jota y Nikola en la fila; público en siluetas |
| Objetos | Marcador, credencial de staff, hoja con la letra, letra en grande, cinta, machete, setlist, setlist anotado |
| Interfaz | Combinar objetos en el inventario (arrastrar uno sobre otro, o tocar uno y después el otro) |
| Logos | Kainoas y Avtomata, para las figuritas |
| Música | Un tema original de Kainoas y uno de Avtomata, con su fragmento de unos 10 segundos para el show |

### Notas para el arte y el desarrollo

- **Combinar objetos es una mecánica nueva:** se toca un objeto del inventario y después otro del inventario (o se arrastra uno sobre otro). Las combinaciones que no sirven responden con una frase corta.
- **El marcador no se gasta:** se usa en dos combinaciones.
- FAT y El S son altos; El S es más flaco.
- **En el escenario, los cantantes saltan:** FAT y El S tienen una animación de saltar de 4 cuadros (se agachan, suben, brazos en alto, caen). En el cierre saltan los dos, un poco desfasados.
- **Flash al ritmo del tema:** mientras suena el tema en el show, las luces destellan dos veces por compás (blanco cálido para Kainoas, rojo para Avtomata). Por fotosensibilidad, **nunca más de tres destellos por segundo**, suaves y sin pantalla blanca entera; si el dispositivo pide reducir movimiento, el flash se apaga.
- **Sin logos de bandas en los escenarios:** se probó un telón de fondo con el logo y no quedó bien.
- **El machete pegado se ve:** al usarlo en el escenario, queda el papel pegado en el piso, con la cinta en las puntas. Se ve en el borde del escenario del backstage y en el cierre del show, a los pies de El S.

### Temas abiertos

- Ya están: fotos de la fachada de Vorterix, del escenario, de FAT, de El S y de Yakaré; logos y temas de las dos bandas.
- La puerta de artistas y el camarín se dibujan genéricos. FAT, El S y Yakaré ya dieron su OK.
- El segundo exacto donde empieza cada fragmento de 10 segundos del show.
- **El marcador de Nikola se queda en el inventario** al terminar la misión (decidido): no se devuelve ni desaparece. Queda para usarlo más adelante, por ejemplo para escribir en paredes o en más combinaciones.

## Misión 4: "El show debe continuar" (guion, borrador)

Una misión media, de 12 a 15 minutos, y la última de la demo. A **Abismal** le superpusieron la fecha en Vorterix y se quedó sin dónde tocar. El jugador ayuda a armar el show en un lugar nuevo, **Mole Club**, recorriendo todo el mapa con la ayuda de todos. El show final junta a todos los personajes. Sin decirlo, la misión habla de lo que le falta a la escena: lugares para tocar.

**Personajes:** **El Peke** (Abismal, persona real), con su banda en siluetas; Nikola, FAT, Jota, Raulo, Nube y el kiosquero; un encargado genérico de Mole Club.

**Mole Club** (lugar real, nuevo en el juego): relativamente nuevo y poco equipado. Se muestra chico y sencillo, sin hacerlo quedar mal: es una opción nueva para la escena.

### Cómo se llega

A Vorterix y a Perrier, como siempre. **Mole Club** queda a la derecha de Vorterix: se llega caminando por su borde derecho.

### Escenas

1. **La vereda de Vorterix, misión 4.** La marquesina dice HOY TRIBUTO, hay fila de tributo en siluetas y, al costado, la camioneta de Abismal con "ABISMAL" pintado y los equipos afuera (amplificadores y batería). Es el punto de encuentro: El Peke, Nikola y FAT.
2. **La vereda de Perrier, con el Punk Fest.** Un flyer nuevo en la pared, "PUNK FEST", y Raulo, Nube y Jota afuera.
3. **La vereda de Mole Club.** La fachada de la foto, sin la marca de cerveza. La camioneta de Abismal estacionada.
4. **Adentro de Mole Club, el show.** Escena corta, sin control y con Saltar, con todos en el público.

### Paso a paso

**Primera parte: sin lugar**

1. **Llegar a Vorterix.** HOY TRIBUTO en la marquesina y los equipos de Abismal en la vereda.
2. **Hablar con El Peke.** Le superpusieron la fecha: tiene banda y equipos, pero no dónde tocar.
3. **Ir a Perrier.** Raulo y Nube explican que hoy tienen el Punk Fest. Jota, que está con ellos, se acuerda de Mole Club.
4. **Volver con El Peke.** Al contarle lo de Perrier y lo que dijo Jota, Nikola se suma: tiene el contacto de Mole Club. FAT lo apura. Nikola llama y consigue el OK: "¡Vamos todos para allá!"

**Segunda parte: armar la fecha**

5. **Ir a Mole Club,** caminando por el borde derecho de Vorterix. La camioneta ya está ahí.
6. **Hablar con El Peke en la puerta.** Faltan dos cosas: una alfombra para la batería y que la gente se entere del cambio de lugar.
7. **La alfombra.** El encargado de Mole no tiene. Nikola avisa que en El Bunker dejaron una alfombra vieja de la sala de ensayo. En la esquina, junto a la puerta de El Bunker, hay una **alfombra enrollada**: el jugador la agarra y se la da a El Peke.
8. **El cartel.** El kiosquero le da la **caja vacía de galletitas**. Combinada con el fibrón: el **cartel** "HOY ABISMAL · MOLE CLUB".
9. **Pegar el cartel en la parada de colectivo,** donde lo ve todo el mundo.
10. **Volver a Mole Club.** Con la alfombra y el cartel, El Peke dice "¡Vamos, amigo!" y arranca el show.

**El final**

11. **El show de Abismal en Mole Club:** unos 10 segundos de "La ceguera del engaño" (desde el 0:32), con Saltar. En el público están todos: Nikola, Jota, Raulo, Nube, FAT, El S, Yakaré y el kiosquero.
12. **Cierre y recompensas:** al terminar el show, fundido y panel de ¡Misión cumplida! La foto de todos es parte de la pantalla de créditos, que es una feature aparte.

### Diálogos (borrador)

**Cómo habla El Peke.** Dice mucho "amigo", tranquilo y piola. Color de texto: rosa `#FF8FC0`.

**En Vorterix**

- **Mirar la marquesina:** "HOY TRIBUTO. Uh, y Abismal acá afuera."
- **FAT:** "¿¡Cómo andás, vieja!? Vi la camioneta de Abismal y frené. ¿Qué pasó acá?"
- **El Peke:** "¡Hola, amigo!"
- **El Peke:** "No, amigo, no tenemos dónde tocar. Nos superpusieron la fecha con otro show."
- **El Peke:** "Tenemos todo: banda, equipos, gente. Nos falta el lugar, amigo."
- **Jugador:** "Voy a preguntar en Perrier."

**En Perrier**

- **Raulo:** "Hoy no se puede, pendejo. Tenemos el Punk Fest."
- **Nube:** "¿Y encima vienen a pedir lugar? ¡Los odio!"
- **Nube:** "…Bah. Decile al Peke que otra noche sí."
- **Jota:** "Che, ¿y Mole Club? Fui a ver a un amigo tocar ahí. ¡La pasé bien! Pueden intentar."
- **Mirar el flyer:** "PUNK FEST. Hoy no hay lugar ni para un alfiler."

**De vuelta en Vorterix**

- **Jugador:** "En Perrier está el Punk Fest. Jota dice que prueben en Mole Club."
- **El Peke:** "No, amigo… ¿Y ahora?"
- **Nikola:** "Man, yo toqué en Mole Club una vez. Estaba bien y me quedó el contacto."
- **FAT:** "¡Mole Club, vieja! Llamalo, Niko, llamalo ya."
- **Nikola** (con el celular): "¿Hola? Sí… ¿hoy? … ¡Genial! ¡Gracias, man!"
- **Nikola:** "¡Tenemos lugar! ¡Vamos todos para Mole Club!"
- **El Peke:** "¡Amigo! ¡Vamos!"

**En Mole Club**

- **El Peke:** "Amigo, dos cosas: no hay alfombra para la batería, y si no hay alfombra, el bombo se va caminando."
- **El Peke:** "Y la gente fue a Vorterix. Alguien tiene que avisar que tocamos acá."
- **Encargado de Mole:** "¿Alfombra? No, eso no tenemos. Somos nuevos."
- **Mirar la fachada:** "Mole Club. Chiquito, pero hoy es el lugar."

**La alfombra**

- **Nikola:** "En la puerta de El Bunker dejaron una alfombra vieja de la sala. Fijate."
- **Mirar la alfombra:** "Vieja, gastada y con olor a ensayo. Perfecta."
- **Dar la alfombra a El Peke:** "¡Esa, amigo! Ahora el bombo no se mueve."

**El cartel**

- **Kiosquero:** "¿Un cartón? Tomá la caja de las galletitas, total ya la vacié."
- **Combinar la caja con el fibrón:** "HOY ABISMAL · MOLE CLUB. Quedó."
- **Usar el cartel en la parada:** "Acá lo va a ver todo el que pase."

**El show**

- **El Peke, desde el escenario:** "¡Gracias por venir, amigos! ¡Somos Abismal!"
- (Suenan unos 10 segundos de "La ceguera del engaño".)
- **El Peke, al final:** "{jugador}, amigo, sin vos no tocábamos. Escuchanos en {plataforma}."

### Recompensas

- La **figurita de El Peke** en el álbum.
- "**La ceguera del engaño**", de Abismal, en el Phone.
- El **enlace de Abismal** en {plataforma} (Spotify).

### Notas para el arte y el desarrollo

- **El Peke:** estatura media a baja, rastas largas, todo de negro con pantalón corto, tatuajes en brazos y piernas.
- **La banda de Abismal,** por ahora, en siluetas. **El encargado de Mole Club** es genérico.
- **Fachada de Mole Club:** sin la marca de cerveza que aparece en la foto.
- **Estados nuevos:** Vorterix con HOY TRIBUTO, la camioneta y los equipos; Perrier con el flyer PUNK FEST; la alfombra junto a la puerta de El Bunker; el cartel pegado en la parada.

## Historial de cambios

Una línea por hito, de lo más nuevo a lo más viejo. Cada versión del documento se copia a `docs/diseno.md` del repo en un PR cuando se cierra una misión, así el historial de git guarda cada versión. El detalle fino de cada cambio queda en las revisiones del documento.

- **v4 · 1/12/2026 · Misión 4, “El show debe continuar”.** Abismal en Mole Club, un lugar nuevo: El Peke (persona real) y un encargado genérico. Vorterix con HOY TRIBUTO, el Punk Fest en Perrier, la alfombra de El Bunker y el cartel en la parada; Nikola y FAT esperan en Vorterix y Jota está en Perrier. Show con todos los personajes en el público. Alcance del MVP y plan hacia la demo: primero las features, después la tanda de arreglos. Misión 4 jugable en el juego.
- **v3 · 30/11/2026 · Misión 3, “El invitado”.** Show de Avtomata + Kainoas en el Teatro Vorterix: FAT, El S y Yakaré (personas reales) y un patovica genérico. Primera misión con objetos combinados. Vereda de Vorterix con y sin misión y después del show, backstage y los dos shows, con los cantantes saltando y flash al ritmo (cuidando la fotosensibilidad). Misión 3 jugable en el juego. Botón de pistas con las pistas de las tres misiones. Nota para después de la demo: más detalle en los personajes.
- **v2 · 28/11/2026 · Misión 2, "La cuarta cuerda".** Guion y diálogos con Raulo y Jota (Exiliado), vereda de Vinoteca Perrier con y sin misión, flyer de Exiliado en la pared, salón con el show de 10 segundos y botón Saltar, paso de una pantalla a otra por los bordes. Jota es diestro y nunca se espeja. Misión 2 jugable en el juego. Tablero de UNDER en Trello. Primera sincronización completa entre el documento y el repo.
- **v1 · 27/11/2026 · Misión 1, "El pasamontañas perdido".** Concepto, público y medición. Estilo visual con Thimbleweed Park como norte: personajes cabezones, contorno de color y diálogos flotantes sin viñeta. Logo de El Bunker en 8 bits, kiosco nuevo y cartel de Av. Independencia. Pantalla de inicio, pausa, teclado y misión 1 jugables en el juego.
