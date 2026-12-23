# UNDER: estilo visual

Hecho en Claude Design. Los bocetos están en `assets/` y la versión que carga el juego en `public/assets/`.

## El norte: Thimbleweed Park

- **La luz cuenta la escena.** Es de noche y la luz sale de las cosas: vidrieras y ventanas encendidas, farolas con su cono, la lamparita roja de El Bunker. La luz se derrama sobre la vereda con capas semitransparentes.
- **Cada material con tres o cuatro tonos** (luz, base, sombra, contorno), no colores planos.
- **Cuadras con historia:** afiches, grafitis, cables, baldosas rotas, charcos. Los comercios siguen siendo genéricos.
- **Personajes cabezones,** en vista de tres cuartos o de frente, con contorno de color (ver Personajes).

## Lienzo

- **Tamaño base:** 1280x720 (16:9), escalado para ajustarse a la pantalla.
- **Escena:** 1280x560 arriba. Se dibuja en una grilla de 320x140 unidades y se escala x4, sin suavizado.
- **Barra de interfaz:** 160 px abajo, fondo `#15131A` con un borde superior de 4 px `#2B1D3A`.

## Tipografía

**Pixelify Sans** (Google Fonts), regular y bold, para toda la interfaz y los diálogos.

## Paleta

| Uso | Color |
| --- | --- |
| Cielo, de arriba hacia el horizonte | `#1B1430`, `#2B1D40`, `#46284F`, `#703557`, `#A64A53`, `#D96F50`, `#E8875A` |
| Fachada naranja | `#CF8049` |
| Luz cálida (vidrieras, ventanas, farola) | `#FFD27A` |
| Luz de El Bunker | `#FF4A3A` |
| Rojo (edificio del kiosco, acentos) | `#A7362F` |
| Vidrio del edificio moderno | `#5D6F7E` |
| Vereda | `#8A857E` |
| Cordón amarillo | `#D9B13B` |
| Calle | `#3B3B42` |
| Interfaz, acento | `#E8C46A` |
| Interfaz, fondo de botones | `#241F2E` con borde `#3A3348` |
| Texto secundario | `#9A8FB0` |
| Texto de diálogo | color de cada personaje (jugador `#F4EFE6`, Nikola `#FF9A4A`, kiosquero `#8FD9FF`, Raulo `#FFD45A`, Jota `#C9A0FF`, FAT `#FF6B6B`, El S `#7FE0B0`, Yakaré `#A8B8FF`, patovica `#C8C8C8`, El Peke `#FF8FC0`, encargado de Mole Club `#C8C8C8`, Loquillo `#6A9CFF`) con contorno `#0B0810` |
| Fondo general | `#15131A` |

El cielo se pinta en franjas de 4 unidades, con el borde entre franjas tramado, para que el degradé no se vea escalonado.

## Personajes

**Proporción cabezona para todos:** la cabeza ocupa más o menos un tercio del alto, como Nikola. Miden entre 46 y 51 unidades de alto (se ven de unos 200 px en el juego), con vista de tres cuartos o de frente.

**Contorno de color:** cada borde es el tono vecino oscurecido, no negro parejo. Los sprites se dibujan como mapas de caracteres y el contorno se calcula solo.

Archivos en `assets/sprites/` y `public/assets/sprites/` (con su tamaño en `src/scenes/Preload.ts`):

| Sprite | Tamaño (unidades) |
| --- | --- |
| `jugador-metalero.svg` | 20x49 |
| `nikola.svg`, `nikola-pasamontanas.svg` | 22x51 |
| `perro.svg`, `perro-sin-pasamontanas.svg` | 26x15 |
| `kiosquero.svg` | 18x23 |
| `raulo.svg` | 26x59 |
| `jota.svg` | 36x51 (con el bajo) |
| `jota-publico.svg` | 20x51 (sin el bajo, en la fila de Vorterix) |
| `fat.svg` | 26x55 |
| `el-s.svg` | 20x55 |
| `yakare.svg` | 22x46 |
| `patovica.svg` | 26x50 |
| `nube.svg` | 20x51 |
| `peke.svg` | 20x43 |
| `encargado-mole.svg` | 22x44 |
| `loquillo.svg` | 20x49 |

- **Jugador, skin metalero:** pelo largo castaño con raya al medio que cae sobre los hombros, chaleco de jean con parches, remera negra con estampa, jean negro, zapatillas blancas. Para el final de la Plaza Mitre, `jugador-festeja` (4 cuadros, 26x59, con 10 filas libres arriba como las hojas `-salta`): brazos arriba, salta, cae con los brazos arriba y queda con un puño en alto.
- **Nikola (Orate):** pelo oscuro peinado para atrás, con entradas y canas a los costados; lentes de aviador negros que ocupan casi todo el ancho de la cara; bigote negro espeso, la zona de la boca oscura y la barba entrecana a los costados; remera negra y reloj negro. Mira hacia la izquierda.
- **Nikola con pasamontañas:** pasamontañas negro con la forma de su cabeza, **sin lentes**: por la abertura se ven la piel y los ojos, y abajo el hueco de la boca.
- **Perro:** marrón claro, con el pasamontañas negro en la boca (y la versión sin él).
- **Kiosquero:** una silueta violácea (`#24162F`, con un borde de luz `#4B3563`), de la cintura para arriba, recortada contra la luz del fondo del kiosco. Se para detrás del mostrador (pies en y 84) y gesticula al hablar (`kiosquero-habla`). No tiene rasgos a propósito: es un personaje genérico.
- **Raulo (encargado de Perrier):** el más alto del juego, casi 2 m. De frente: cresta canosa, costados rapados, párpados pesados, barba oscura con canas en el mentón, remera negra. Hojas `raulo-camina` (4 cuadros, 32x61) y `raulo-habla` (3 cuadros, 32x61).
- **Jota (Exiliado):** estatura media, pelo castaño ondulado por debajo de los hombros, barba tupida, campera de jean negra con botones, remera negra con estampa y el bajo oscuro con golpeador carey. **Es diestro: su sprite nunca se espeja**, ni al caminar hacia la izquierda. Al caminar no balancea los brazos porque sostiene el bajo. Hojas `jota-camina` (4 cuadros, 42x53) y `jota-habla` (3 cuadros, 42x53). En la misión 3 está en la fila de Vorterix, de público y sin el bajo: `jota-publico.svg` y `jota-publico-habla` (3 cuadros, 26x53).
- **FAT (Kainoas):** alto y grandote. Bandana roja estampada, anteojos oscuros con reflejo azul, barba negra tupida y sonrisa grande, remera negra con el logo de Kainoas, tatuajes en los antebrazos, bermuda negra. Gesticula mucho. Hojas `fat-camina` (4 cuadros, 32x57), `fat-habla` (3 cuadros, 32x57: un brazo arriba, después los dos abiertos) y `fat-salta` (4 cuadros, 32x65).
- **El S (Avtomata):** alto y flaco. Pelo largo lacio, castaño muy oscuro, barba corta, remera negra con estampa clara, bermuda negra larga, tatuajes. Se ríe mucho y es algo tímido. Hojas `el-s-camina` (4 cuadros, 26x57), `el-s-habla` (3 cuadros, 26x57: se ríe y se tapa la boca) y `el-s-salta` (4 cuadros, 26x65).
- **Yakaré (sonidista de Vorterix):** estatura media, pelo corto ondulado y barba candado, gris oscuro con canas, buzo negro con capucha y un escudo rojo, pantalón beige. Hojas `yakare-camina` (4 cuadros, 28x48) y `yakare-habla` (3 cuadros, 28x48: asiente y hace los cuernitos).
- **Patovica (genérico):** grandote, pelado, perilla, auricular, remera negra, brazos cruzados. No camina: `patovica-habla` (3 cuadros, 32x52, solo la cabeza).
- **Nube (dueño de Perrier):** estatura media/alta y esbelto. Sombrero de paja con cinta negra, pelo largo oscuro atado (la colita cae sobre un hombro), anteojos de marco grueso con cristales claros, boca seria, saco claro de lino abierto, remera negra con estampa de colores, pantalón oscuro. Texto `#B8E070`. Hojas `nube-camina` (4 cuadros, 26x53) y `nube-habla` (3 cuadros, 26x53: mueve la cabeza y señala).
- **La camioneta de Nube:** `public/assets/escenas/camioneta-nube-1.svg` y `-2.svg` (87x51, dos cuadros de ruedas que se alternan cada 130 ms mientras anda). De costado, mirando a la izquierda (hacia la derecha va espejada). Anda por la calle, con las ruedas apoyadas en y 138, y tapa lo que esté en la vereda detrás de ella. En Perrier estaciona a la izquierda (x 4), frente al edificio vecino, para no tapar la puerta ni la rejilla: compacta y alta, techo un poco redondeado, amarilla con la franja verde abajo, portaequipajes, barro y raspones. Sin marca ni logos.
- **El Peke (Abismal):** estatura media a baja (43 con contorno). Rastas largas castañas con puntas claras, chiva y sin bigote, ojos de 2x2 como los del jugador, aros, remera negra con estampa, cadena, tatuajes en brazos y piernas, pantalón corto negro y zapatillas negras. Dice mucho "amigo". Hojas `peke-camina` (4 cuadros, 26x45), `peke-habla` (3 cuadros, 26x45: cabecea y levanta la mano abierta) y `peke-salta` (4 cuadros, 26x53).
- **Encargado de Mole Club (genérico):** gorra negra, barba corta, remera gris con un parche rojo, jean y zapatillas. No camina: `encargado-mole-habla` (3 cuadros, 28x46: asiente y abre las manos).
- **La camioneta de Abismal:** `public/assets/escenas/camioneta-abismal-1.svg` y `-2.svg` (87x51), la misma silueta que la de Nube pero negra y con ABISMAL pintado. Estacionada, a la izquierda de la calle (x 4, con las ruedas en y 138), en Vorterix y en Mole Club. Mirando a la derecha usa `camioneta-abismal-der-1.svg` y `-der-2.svg` (misma medida, generadas con `scripts/abismal-der.py`): la carrocería espejada y ABISMAL al derecho. Nunca se espeja con `setFlipX`.
- **Nikola con el pasamontañas en la mano (NPC):** después de la misión 1 camina por la esquina con el pasamontañas colgando de la mano derecha. Textura base `nikola-mano` (28x53) y hojas `nikola-mano-camina` (4 cuadros) y `nikola-mano-habla` (3 cuadros), del mismo tamaño que `nikola-camina` y `nikola-habla`. El pasamontañas en la mano tiene un borde gris para que se lea sobre el jean.
- **Loquillo (el amigo de la plaza, inventado):** punk de unos 20 años, de la altura del jugador. Cresta azul eléctrico, costados rapados, aros, campera de cuero con tachas y un parche, remera clara rota, jean negro roto en las rodillas y borcegos. Hojas `loquillo-camina` (4 cuadros, 26x51) y `loquillo-habla` (3 cuadros, 26x51: cabecea y levanta el puño).
- **Saltar (`-salta`):** se agacha, sube, arriba con los brazos en alto y las piernas encogidas, y cae. Las hojas tienen 10 filas más arriba para el salto: los pies del cuadro quieto quedan en la misma línea que en el sprite base.

## Escena: esquina de El Bunker

Basada en la cuadra real, con comercios genéricos, al anochecer. De izquierda a derecha: casa de piedra estilo Mar del Plata con postigos y tejas, con la parada de colectivo y el banco adelante; edificio naranja con balcones, persiana metálica con grafiti y afiches; un plátano; el kiosco iluminado (cartel azul, toldo a rayas y una ventanita de atención con tubo de luz, tiras de snacks colgando, estantes, frascos de golosinas y un mostrador con vitrina; el kiosquero se ve detrás); la puerta de El Bunker con el cartel del logo y una lamparita roja; edificio de vidrio con ventanas encendidas; edificio blanco y la farola al borde de la vereda, casi sobre el asfalto. En el poste de la farola, el cartel de calle "AV. INDEPENDENCIA": placa azul `#1F3A7A` con borde blanco y letras de píxeles (no tipografía), para que sea 8 bits de verdad. Cables cruzando la calle, vereda de baldosas, cordón amarillo y la calle con un charco que refleja el kiosco.

- **Fondo del juego:** `public/assets/escenas/esquina-el-bunker.svg`, sin personajes, monedas ni textos (los dibuja el juego).
- **Farola:** `public/assets/escenas/farola-esquina.svg` (77x89, en x 231, y 28), con el cartel de AV. INDEPENDENCIA. Va como decorado con la base en y 116, para que tape al jugador cuando pasa por detrás.
- **Boceto completo, con personajes:** `assets/escenas/esquina-el-bunker-boceto.svg`.
- Las zonas que se tocan están en `src/data/escenas.ts`, en las mismas unidades de 320x140.

## Escena: vereda de Vinoteca Perrier

Basada en la foto de la fachada, al anochecer. De izquierda a derecha: casa de piedra con puerta blanca y farolito; el edificio de Perrier, de ladrillo, con ventanas encendidas arriba y la marquesina blanca; el cartel negro con el logo de Perrier sobre el ventanal; el ventanal, por el que se ve el salón; la chapa 2051 sobre la puerta de madera de dos hojas; la pared de ladrillo donde va el flyer; la farola al borde de la vereda; la persiana con grafiti genérico, un árbol y una casa de ladrillo. Vereda de baldosas rojas, cordón gris (no amarillo) y una rejilla de desagüe en el cordón, delante del ventanal.

- **Con misión (show esa noche):** `public/assets/escenas/vereda-perrier.svg`. El ventanal muestra el escenario con la banda en siluetas y luces, y la banderola de la puerta está encendida.
- **Sin misión:** `public/assets/escenas/vereda-perrier-sin-mision.svg`. Ventanal apagado (mesas con las sillas arriba), sin luz en la banderola ni sobre la vereda.
- **Flyer:** `public/assets/escenas/flyer-exiliado.svg` (39x40, en x 186, y 55). Es un objeto aparte que solo aparece mientras hay misión; cada misión en Perrier tiene su flyer. El de Exiliado lleva el símbolo de la banda en pixel art.
- **Farola:** `public/assets/escenas/farola-perrier.svg` (22x89, en x 212, y 28), decorado con la base en y 116.
- **Rejilla:** en el cordón, de x 104 a 120 (y 117 a 122).
- **Boceto completo:** `assets/escenas/vereda-perrier-boceto.svg`.

## Escena: el show adentro de Perrier

`public/assets/escenas/salon-perrier-show.svg`: escena corta y sin control, basada en la foto del salón. Techo bajo de vigas de madera, paredes bañadas en luz roja y rosa, humo naranja, tachos de luz y una barra violeta sobre el escenario, ventilador en la pared, Jota tocando a la derecha (ya dibujado en el fondo), el resto de Exiliado en siluetas y el público de espaldas en tres filas. Sin logos.

## Objetos de la misión 2

En `public/assets/objetos/`, de 16x16: `cuerda-cortada.svg` (cuerda enrollada con la punta enrulada y la bolita dorada), `llave-deposito.svg` (llave dorada con argolla) y `cuerdas-bajo.svg` (sobre de cuerdas nuevas).

## Logo de Vinoteca Perrier

En pixel art, en un solo color, como el original.

- **Grande:** `assets/logos/perrier.svg`, 96x41 unidades, en negro.
- **Cartel de la fachada:** `assets/logos/perrier-cartel.svg`, 44x16, en blanco sobre el cartel negro (ya está dibujado en el fondo de la vereda).

## Logo de El Bunker

Dibujado a mano en pixel art, solo con negro `#141018`, blanco `#F4EFE6` y rojo `#D62828`.

- **Grande:** `assets/logos/el-bunker.svg`, 72x78 unidades. Para la pantalla de carga, el Phone o el final de la misión.
- **Cartel de la puerta:** `assets/logos/el-bunker-cartel.svg`, 22x20, sobre una placa clara. El texto "EL BUNKER" lo dibuja el juego encima de la banda roja.

## Escena: vereda de Vorterix

Basada en la foto de la fachada, de noche. De izquierda a derecha: edificio de balcones con un local genérico en la planta baja; la farola; la fachada negra de Vorterix con las ventanas encendidas arriba, la chapa con su grilla, la gran X blanca y los aires acondicionados; la marquesina con **HOY AVTOMATA + KAINOAS**; abajo, la boletería con el cartel **AGOTADO**, las puertas negras con X, la puerta del medio abierta (por donde entra la gente) y el cartel amarillo; a la derecha, el edificio claro con la puerta de **ARTISTAS** (genérica, con lamparita) y un portón; adelante, el árbol. La fila espera a la izquierda, en siluetas, con las vallas.

- **Fondo del juego:** `public/assets/escenas/vereda-vorterix.svg`, sin personajes.
- **Después del show** (misión 3 cumplida): `public/assets/escenas/vereda-vorterix-despues-del-show.svg`. Luces prendidas y la puerta abierta con gente adentro, pero sin fila ni vallas. Usa la misma farola. Al volver a la pantalla, se usa el fondo sin misión.
- **Sin misión** (la misión 2 no terminó): `public/assets/escenas/vereda-vorterix-sin-mision.svg`. Marquesina apagada y sin letras, boletería con la persiana baja, la puerta del medio cerrada con candado, sin fila ni vallas y la lamparita de ARTISTAS apagada. Usa la misma farola.
- **Farola:** `public/assets/escenas/farola-vorterix.svg` (17x89, en x 61, y 28), decorado con la base en y 116.
- **Dónde va cada uno:** Nikola y Jota en la fila (x 30 y 54), el patovica en la puerta abierta (x 128), El S al costado de la puerta de artistas (x 250).
- **Boceto con personajes:** `assets/escenas/vereda-vorterix-boceto.svg`.

## Escena: backstage de Vorterix

`public/assets/escenas/vorterix-backstage.svg`. A la izquierda, el camarín: espejo con lamparitas, la mesa con agua, púas y toallas, un perchero, pósters genéricos y un sillón gastado. En el medio, el marco de la puerta. A la derecha, el costado del escenario: flight cases, la consola de monitores (Yakaré se para detrás, en x 230) y el telón lateral con la luz del show que se filtra.

- **Machete pegado:** `public/assets/escenas/machete-pegado.svg` (15x6: el papel con la letra en el piso, con cinta en las puntas). Con `machete-pegado`, va en el borde del escenario del backstage (x 296, y 109) y en el cierre de Kainoas, a los pies de El S (x 176, y 87 en el fondo del show).
- **Cinta de embalar:** `public/assets/escenas/cinta-mesa.svg` (7x6, en x 62, y 66), objeto aparte sobre la mesa: desaparece al agarrarla.
- **Boceto con personajes:** `assets/escenas/vorterix-backstage-boceto.svg`.

## Escenas: los shows en Vorterix

Basadas en la foto del escenario, vistas desde el público: telón gris plisado, fila de lámparas cálidas, cortinas laterales claras, pared izquierda oscura, pared derecha dorada con dibujo de damasco, baranda dorada adelante a la derecha y el público de espaldas en tres filas. **Sin logos de bandas** (se probó un telón con el logo y no quedó bien).

- **Avtomata:** `public/assets/escenas/vorterix-show-avtomata.svg`, luz roja y violeta. El S canta en el centro (x 146, pies en y 87).
- **Kainoas con El S:** `public/assets/escenas/vorterix-show-kainoas.svg`, luz cálida. FAT en x 120 y El S en x 170 (pies en y 87).
- Los fondos traen la banda en siluetas y los pies de micrófono. Los cantantes los dibuja el juego con su hoja `-salta`, en bucle, desfasados entre sí.
- **Flash al ritmo:** mientras suena el tema, destellos suaves sobre el escenario (blanco cálido `#FFF2D0` para Kainoas, rojo `#FF4A6A` para Avtomata): dos por compás, **nunca más de tres por segundo** y sin llenar la pantalla de blanco, por fotosensibilidad. Si el dispositivo pide reducir movimiento, sin flash.
- **Bocetos con los cantantes:** `assets/escenas/vorterix-show-avtomata-boceto.svg` y `assets/escenas/vorterix-show-kainoas-boceto.svg`.

## Objetos de la misión 3

En `public/assets/objetos/`, de 16x16: `marcador.svg`, `credencial-staff.svg`, `hoja-letra.svg` (la letra chiquita, en lápiz), `letra-grande.svg` (hoja + marcador), `cinta.svg`, `machete.svg` (letra en grande + cinta, con cinta en las esquinas), `setlist.svg` y `setlist-anotado.svg` (setlist + marcador, con la cruz roja del "+ EL S").

## Logos de Kainoas y Avtomata en 8 bits

Dibujados a mano a partir de los originales, en blanco sobre negro: `assets/logos/kainoas-8bits.svg` (50x25, el rombo con llamas y la espiral, con KAINOAS abajo) y `assets/logos/avtomata-8bits.svg` (56x7, letras finas, las A sin travesaño y la O cruzada). No van en los escenarios; quedan para detalles futuros. Las figuritas usan los logos originales (`public/assets/logos/kainoas.png` y `avtomata.png`). Abismal no tiene versión en 8 bits: el logo es de letras rotas y se pierde al pixelarlo; la figurita usa `public/assets/logos/abismal.png`.

## Firmas con el fibrón

La letra está en `public/assets/fuentes/fibron.json`: mayúsculas de 3x5, tinta `#16131C`, avance de 4 unidades por letra, sube 1 unidad cada 4 letras. Si el nombre no entra en 8 letras, se corta en dos líneas (en un espacio si hay): la segunda va 7 unidades más abajo y 2 a la derecha. Sin acentos; la Ñ queda. Boceto en el tablero "Firmar con el fibrón de Nikola" del canvas.

Dónde va cada firma (esquina de arriba a la izquierda, en unidades de escena) y la zona que se toca para usar el marcador:

| Escena | Superficie | Firma en | Zona aproximada |
| --- | --- | --- | --- |
| Esquina de El Bunker | Persiana del local | 76, 78 | x 70-116, y 50-92 |
| Esquina de El Bunker | Vidrio de la parada (va con el decorado, por encima del vidrio) | 13, 80 | x 10-46, y 74-98 |
| Vereda de Perrier | Puerta de Perrier | 153, 84 | la de la puerta |
| Vereda de Perrier | Persiana del garaje | 246, 82 | x 232-288, y 40-100 |
| Vereda de Perrier | Puerta blanca del vecino | 19, 84 | x 18-36, y 64-100 |
| Vereda de Vorterix | Puerta de ARTISTAS | 225, 84 | x 224-246, y 62-100 |
| Vereda de Vorterix | Persiana del garaje | 262, 86 | x 260-288, y 62-100 |
| Backstage de Vorterix | Espejo del camarín | 22, 46 | x 18-78, y 22-56 |

## Misión 4: los lugares que cambian

En la misión 4 cambian casi todos los lugares del mapa. Bocetos con los personajes en `assets/escenas/*-mision-4-boceto.svg`.

- **Vorterix con HOY TRIBUTO:** `public/assets/escenas/vereda-vorterix-mision-4.svg`. La marquesina dice HOY TRIBUTO, AGOTADO en la boletería y la fila del tributo en siluetas. Usa la misma farola. Los equipos de Abismal van aparte: `equipos-abismal.svg` (58x26, en x 176, y 86: ampli grande con cabezal, bombo de costado, ampli chico y estuche). Dónde va cada uno: el patovica en la puerta (x 128), El Peke en x 214, Nikola en x 236 y FAT en x 256, junto a ARTISTAS; la camioneta de Abismal a la izquierda de la calle.
- **Perrier con el Punk Fest:** el fondo de siempre con `flyer-punk-fest.svg` (37x38) en el lugar del flyer de Exiliado (x 186, y 55): fotocopia rosa, HOY, PUNK en letras recortadas y FEST sobre una franja negra. Genérico, sin bandas. Jota en x 96, Nube en x 120 y Raulo en x 145; la camioneta de Nube estacionada.
- **Esquina de El Bunker:** `alfombra-enrollada.svg` (28x9, en x 228, y 101), la alfombra roja gastada, al lado de la puerta de El Bunker. `cartel-parada.svg` (31x26, en x 44, y 72): el cartón de la caja con HOY / ABISMAL / EN MOLE en la letra del fibrón y cinta arriba, pegado en la parada; se dibuja con el decorado de la parada para que tape al jugador igual que ella.
- **Vereda de Mole Club:** `public/assets/escenas/vereda-mole-club.svg`, de noche. Fachada de chapa dorada con MOLE en letras grandes y CLUB abajo, la puerta abierta con luz cálida, dos portones negros, una casa de ladrillo con tejas, un local azul genérico, una casa con reja y árboles. Sin la marca de cerveza de la foto. Farola aparte: `farola-mole.svg` (17x89, en x 218, y 28, base en y 116). El encargado en la puerta (x 164), El Peke en x 186.
- **El show en Mole Club:** `public/assets/escenas/mole-club-show.svg`, escena corta sin control. Club chico y nuevo: paredes negras con la chapa dorada en penumbra, tarima baja de madera, bafles en pie, tachos de luz roja, violeta y ámbar, y la alfombra roja de El Bunker debajo de la batería. La banda en siluetas; El Peke lo dibuja el juego con `peke-salta` (x 162, pies en y 77). El público de espaldas en el medio y, a los costados, los personajes ya pintados en el fondo: Nube, Raulo, Nikola y Jota a la izquierda; FAT, El S, Yakaré y el jugador a la derecha. Flash con las mismas reglas que Vorterix (rosa `#FF8FC0`). Sin logos.

## Objetos de la misión 4

En `public/assets/objetos/`, de 16x16: `alfombra.svg` (la alfombra enrollada), `caja-galletitas.svg` (la caja azul del kiosco, vacía y abierta) y `cartel-abismal.svg` (caja + fibrón: el cartón escrito).

## Escena: Plaza Mitre

Basada en fotos de la plaza, al anochecer. De izquierda a derecha:
- El cartel verde PLAZA MITRE, en dos postes.
- La calesita entre los árboles, con el techo de lona a rayas y el friso con lamparitas.
- El monumento a Mitre: bronce verdoso con sombrero, sobre la base blanca escalonada con la placa.
- Faroles de globo blancos y un banco.
- El skatepark: rampa curva, cajón con baranda, rampa chica, muro y grafitis en tags de colores con borde negro.

Atrás hay edificios blancos altos con ventanas encendidas. Un sendero de baldosas (y 98 a 122) cruza toda la escena y es donde se camina.

- **Fondo del juego:** `public/assets/escenas/plaza-mitre.svg`, sin personajes ni cerco.
- **Cerco del skate:** `public/assets/escenas/cerco-skate.svg` (132x12, en x 186, y 88). Va como decorado con la base en y 100 y tapa a los skaters.
- **Dónde va cada uno:** Loquillo en x 196 (pies en y 112), mirando al jugador; el jugador arranca en x 120 (pies en y 114). La zona para caminar va de y 104 a 119. La salida por la derecha lleva a la esquina de El Bunker.
- **Skaters de fondo:** `skater-a-anda` y `skater-b-anda`, en `public/assets/sprites/anim/`. Son 4 cuadros de 12x21 cada uno: anda, empuja, en el aire y cae, con 4 filas libres arriba para el salto. Miran a la derecha y hacia la izquierda se espejan. Van detrás del cerco y de los personajes. Las posiciones son de la esquina de arriba a la izquierda del cuadro, en unidades de la escena:
  - **A, buzo rojo (vuelta de 8 s):**
    - Recorrido: arranca en x 196, y 73. Llega a x 276 al 60 % de la vuelta, sube la rampa hasta x 294, y 58 al 77 %, gira y vuelve a x 196.
    - Cuadros: empuja al 10 % y al 28 %; ollie del 34 % al 48 %; en la rampa, en el aire del 74 % al 86 %.
  - **B, remera amarilla (vuelta de 6 s):**
    - Recorrido: aparece en x 218, y 73. Salta a la baranda (x 236, y 59) al 28 %, hace grind hasta x 266 al 68 %, baja en x 278, y 73, y se va en x 292, y 73, donde desaparece.
  - **Sin movimiento:** se quedan quietos con `prefers-reduced-motion`.
- **Boceto con personajes:** `assets/escenas/plaza-mitre-boceto.svg`. Los skaters se ven en el tablero "Plaza Mitre" del canvas.

## El mapa

Una app del Phone que se abre a pantalla completa. Diseño en el canvas, en los tableros "El mapa": sin lugar elegido, Perrier elegido y Mole Club cerrado. Boceto en `assets/mapa/mapa-boceto.svg`.

- **Fondo:** `public/assets/mapa/mapa.svg`, de 220x180 unidades. Se dibuja a x4 (880x720) entre x 200 y x 1080. Es Mar del Plata de noche: manzanas oscuras, la calle de arriba (y 38 a 44), dos calles verticales (x 47 y x 170), la costanera (y 146 a 152), la playa y el mar. El fondo trae los cinco lugares sin estado: ni candados ni resaltado.
- **Lugares** (rectángulos en unidades del mapa):

  | Lugar | Rectángulo | Etiqueta arriba en y |
  | --- | --- | --- |
  | El Bunker | x 3, y 4, 43x28 | 33 |
  | Vinoteca Perrier | x 175, y 4, 42x28 | 33 |
  | Plaza Mitre | x 3, y 62, 42x32 | 95 |
  | Vorterix | x 3, y 108, 42x28 | 137 |
  | Mole Club | x 175, y 108, 42x28 | 137 |

- **Etiquetas:** placa clara `#F4EFE6` con borde de 3 px `#15131A`, sombra dura de 6 px, Pixelify Sans bold de 15 px y el ancho del lugar más 8 px.
  - **Elegido:** placa dorada `#E8C46A`.
  - **Donde estás:** placa roja `#C8382E` con letras claras y una segunda línea, "▲ ESTÁS ACÁ".
  - **Cerrado:** placa `#3A3348` con letras `#6F6880`.
- **Lugar elegido:** borde dorado `#E8C46A` de 1 unidad, a 2 unidades del rectángulo, más un halo dorado al 12 %.
- **Lugar cerrado:** el rectángulo con `#0E0C14` al 60 % y `public/assets/mapa/candado.svg` (8x7) en el centro.
- **Recuadro central:** en unidades del mapa, x 48, y 44, de 124x88 (en pantalla, x 392, y 176, de 496x352). Fondo `#1C1924`, borde de 6 px `#E8C46A` y sombra dura.
  - **Sin lugar elegido:** fondo `#2B1D3A`, "UNDER" en dorado (112 px, con la sombra dura de la pantalla de inicio), "Mar del Plata" y "Tocá un lugar del mapa".
  - **Con un lugar elegido:** barra con el nombre y una ✕. Debajo, la foto del lugar: la vereda vacía, sin personajes ni estado de misión, recortada al centro a 484x176. Después, una línea que dice qué es y el botón IR (dorado, con borde claro). Si el lugar está cerrado, en lugar de IR va "🔒 Cerrado", apagado.
- **Columnas:** de 200 px cada una, fondo `#15131A`, con tarjetas `#1C1924` de borde `#2B2638`.
  - **Izquierda, VOS:** {jugador} y barras de misiones, figuritas, temas y lugares.
  - **Derecha:** misión en curso (nombre y una línea), el botón Pista (`#2B1D3A` con borde dorado) y Cerrar mapa, abajo.
- **Tránsito:** vehículos vistos desde arriba, mirando a la derecha; hacia la izquierda se espejan.
  - **Los vehículos:** `colectivo.svg` (20x4, blanco y bordó, como el 523), `camioneta-nube.svg` (11x4, amarilla y verde) y `auto-rojo.svg` (7x3).
  - **Por dónde andan:** van por la derecha, en la calle de arriba (hacia la derecha en y 41,5; hacia la izquierda en y 39) y en la costanera (hacia la izquierda en y 147,5; hacia la derecha en y 150,5).
  - **Cómo se mueven:** entran y salen por los bordes del mapa, por detrás de las columnas, y pasan por detrás del recuadro y de las etiquetas.
  - **En el diseño:** el colectivo va por arriba hacia la derecha (unas 18 unidades por segundo), el auto por arriba hacia la izquierda (36 por segundo) y la camioneta de Nube por la costanera hacia la izquierda (23 por segundo).
  - **Sin movimiento:** se quedan quietos con `prefers-reduced-motion`.

## Vida en pantallas: el tránsito

Bocetos en `assets/bocetos/transito-*.png`; tableros "Vida en pantallas" del canvas (el de la esquina está animado). Los vehículos se generan con `scripts/vehiculos.py` (mapas de píxeles con el contorno de siempre) y quedan en `public/assets/transito/`.

- **Cómo se ven:** de costado, mirando a la izquierda, con contorno `#140F1C`. Hacia la derecha se espejan, salvo el 523, que tiene una versión para cada lado (`-izq` y `-der`) para que el número nunca quede al revés. Cada uno tiene dos cuadros (`-1` y `-2`) que se alternan mientras anda: las ruedas giran y la bici pedalea.
- **Dónde andan:** por la calle, con la base de la imagen (las ruedas) en y 138, como la camioneta de Nube. Tapan todo lo que está en la vereda.

| Vehículo | Archivos | Tamaño (unidades) | Velocidad (u/s) | Cambio de cuadro |
| --- | --- | --- | --- | --- |
| Colectivo 523 | `colectivo-523-izq-1/2.svg`, `colectivo-523-der-1/2.svg` | 206x80 | 60 | 130 ms |
| Darío en su chopper | `moto-dario-1/2.svg` | 72x54 | 90 | 100 ms |
| Auto rojo | `auto-rojo-1/2.svg` | 94x45 | 80 | 130 ms |
| Flete | `flete-1/2.svg` | 135x68 | 55 | 130 ms |
| Bici de reparto | `bici-reparto-1/2.svg` | 40x50 | 32 | 220 ms |

- **El 523 en la parada:** en la esquina de El Bunker, yendo hacia la izquierda, frena con la x de la imagen en 10 (la puerta delantera queda frente a la parada), espera 2,5 segundos y sigue. Frena y arranca en medio segundo, sin saltos.
- **Sorteo:** cada pasada elige vehículo con estos pesos: auto 3, 523 4, flete 2, bici 2, Darío 1. El 523 pasa solo por la esquina de El Bunker (avenida Independencia): ahí sale una de cada tres pasadas y Darío una de cada doce; en las otras escenas, Darío sale una de cada ocho.
- **El colectivo del mapa** (`public/assets/mapa/colectivo.svg`) pasó a blanco y bordó, como el 523.

## Vida en pantallas: la gente y los perros

Bocetos en `assets/bocetos/gente-*.png`; tableros "Vida en pantallas · la gente y los perros" del canvas (el de la esquina está animado). Se generan con `scripts/peatones.py`: mapas de píxeles con el contorno de color y la hoja de caminar con el mismo esquema de 4 cuadros que `generar-caminar.py`.

- **La gente:** de frente y cabezona, con margen de 3 unidades a los costados y 2 arriba, como las hojas de hablar. Los pies van en la base de la imagen. Hacia la derecha se espejan.
- **Los perros:** de costado, mirando a la izquierda, como el perro de la esquina; trotan con 4 cuadros de patas.
- **Dónde caminan:** por el fondo de la vereda, con los pies una unidad por detrás del borde de atrás de la zona caminable de cada escena (`zonaCaminable.yMin - 1`). Así quedan detrás de todo lo que se ordena por los pies.

| Quién | Quieto | Hoja de caminar | Tamaño (unidades) | Velocidad (u/s) | Por cuadro |
| --- | --- | --- | --- | --- | --- |
| La del changuito | `peaton-senora.svg` | `peaton-senora-camina.png` | 32x49 | 12 | 190 ms |
| El del mate | `peaton-mate.svg` | `peaton-mate-camina.png` | 24x50 | 15 | 170 ms |
| El del celular | `peaton-celular.svg` | `peaton-celular-camina.png` | 24x50 | 11 | 205 ms |
| La piba metalera | `peaton-metalera.svg` | `peaton-metalera-camina.png` | 24x49 | 20 | 140 ms |
| El perro negro | `perro-negro.svg` | `perro-negro-camina.png` | 30x16 | 34 | 85 ms |
| El salchicha | `perro-salchicha.svg` | `perro-salchicha-camina.png` | 30x12 | 24 | 75 ms |

- **Sorteo:** cada persona pesa 2 y cada perro 1. No sale uno que ya está en pantalla.
- **Detalles:** el changuito de la señora rueda con ella (no se mueve con las piernas); la pantalla del celular le ilumina la cara al que la mira.

## El menú de inicio

Bocetos en `assets/bocetos/inicio-*.png`; tableros "Inicio" del canvas.

- **Fondo:**
  - Cielo en cinco franjas planas, igual que hoy.
  - La silueta de Mar del Plata, `public/assets/inicio/skyline.svg` (320x44, a x4: 1280x176, en y 224). Tiene el Casino y el Hotel Provincial a la izquierda, las torres del centro y la rambla con faroles. Las ventanas encendidas son `#E8C46A`.
  - Debajo, de y 400 a 720, el mar de noche `#15131A`, con líneas `#2B1D3A` cada 4 unidades y reflejos cortos de ventanas que se apagan hacia abajo (opacidad de 0,22 a 0,04).
- **Logo:** "UNDER" en Pixelify Sans bold de 176 px, `#E8C46A` con sombra dura de 8 px `#15131A`, centrado en y 160. Debajo, el lema en 32 px `#F4EFE6`, con sombra de 3 px.
- **Columna central:** arranca en y 420.
  - Primera vez: la etiqueta, el campo de 520x72 y Jugar.
  - Con partida: el saludo (40 px), la línea de avance (24 px, `#9A8FB0`), Continuar (360x64, dorado) y Partida nueva (360x64, `#241F2E` con borde `#3A3348`).
- **Esquinas de abajo:** Configuración (a 32 px de la izquierda) y Créditos (a 32 px de la derecha), de 52 px de alto y 28 px del borde de abajo.
- **Configuración:** panel de 600 px de ancho, con fondo `#1C1924`, borde dorado de 6 px y sombra dura, sobre el inicio oscurecido al 70 %. Los interruptores Sí/No son dos celdas: la elegida dorada con texto oscuro, la otra `#241F2E` con texto `#9A8FB0`.

## La pantalla final

Bocetos en `assets/bocetos/final-*.png`; tablero animado "Pantalla final" del canvas.

- **Se juntan** (unos 3 s): sobre la Plaza Mitre, cada uno camina con su hoja `-camina` hasta su lugar. Las x son en unidades de la escena y entre paréntesis van los pies:
  - Atrás: Raulo 100 (112), Nube 124 (111), FAT 150 (112), El S 196 (111), Yakaré 220 (112), Jota 246 (112, con `jota-publico`).
  - Adelante: el perro 76 (130, mirando a la derecha), Nikola 110 (129), Loquillo 140 (130), el jugador 170 (131), El Peke 202 (130).
  - Todos terminan mirando a cámara: el cuadro quieto.
- **Flash:** blanco al 80 % que sube en 0,15 s y baja en 0,5 s. Es uno solo, y no hay con `prefers-reduced-motion` ni con Menos movimiento.
- **Foto congelada** (unos 5 s): un marco `#F4EFE6` de 16 px alrededor de la escena y, en la franja de abajo (los 160 px de la barra), el epígrafe "{jugador} y la escena under · Mar del Plata" en 36 px `#2B1D3A`.
- **Créditos:** la foto se oscurece con `#0B0810` al 78 % en 1,5 s y los créditos suben solos, centrados.
  - Rubros en 24 px `#9A8FB0` y nombres en 30 px `#F4EFE6`, con las bandas en dorado.
  - Arriba, "UNDER" de 96 px y el lema.
  - Se aceleran al tocar y tienen "Saltar ›" abajo a la derecha.
- **Al final:** "¡Gracias por jugar, {jugador}!" (44 px, dorado) y la foto en una polaroid apenas torcida (−1,2°). Abajo, Guardar la foto (dorado), Ver créditos y Volver al inicio. Guardar la foto baja un PNG con la foto y su epígrafe.

## Interfaz

- **Botón de pistas:** arriba a la derecha, a la izquierda de la pausa, del mismo tamaño (56x56) y con borde dorado `#E8C46A`. Lleva una lamparita amarilla en pixel art (10x11 unidades, a x4). Si pasa un minuto sin avanzar, titila una vez, suave. Boceto en el tablero "Botón de pistas" del canvas.
- **Barra de abajo:** tres botones grandes (Mirar, Agarrar, Hablar), el texto de la acción actual arriba de ellos, inventario de cuatro lugares y botón **Phone** a la derecha.
- **Diálogos, como en Thimbleweed Park:** el texto flota sobre la cabeza del que habla, sin caja ni nombre, en el color de cada personaje (campo `color` en `src/data/dialogos.ts`) y con un contorno oscuro de 8 px para leerse sobre cualquier fondo. La línea aparece entera, centrada, de 30 px y hasta 560 px de ancho; cada toque pasa a la siguiente. El botón "escuchanos en {plataforma}" va abajo del texto. Un personaje nuevo necesita un color que se distinga de los demás.
- **Phone:** pantalla de celular de 360x640 con la hora real del dispositivo, apps Música, Álbum y Mapa, y Chats deshabilitado en la demo.
- **Figuritas del álbum:** carta clara de 3 por fila con el logo de la banda arriba, sobre una franja oscura (`#15131A`), y debajo el nombre del músico en rojo, la banda y el rol. Las que faltan se ven como una carta oscura con "?".

## Logos de las bandas

Son la única imagen del juego que no es pixel art: se usan tal como los manda cada banda.

- **Dónde van:** `public/assets/logos/<banda>.jpg` (o `.png`), y el nombre del archivo se anota en el campo `logo` de la banda en `src/data/bandas.ts`.
- **Formato:** JPG o PNG, horizontal, de al menos 600 px de ancho. Mejor sobre fondo oscuro o transparente, porque en la figurita se apoya sobre una franja oscura.
- **Tamaño en el juego:** se achica para entrar en 92x52 px. El juego hace esa copia chica una sola vez al cargar, con escalado suave, porque Phaser con `pixelArt: true` lo dejaría serruchado. No hace falta achicarlo a mano.
- **Sin logo todavía:** la figurita muestra el nombre de la banda en texto.

## Tipografía: negrita

La negrita de Pixelify Sans cierra la C, el 2 y el 5 (se leen O, 8 y 8). Todo el texto va en regular, salvo el logo "UNDER" y los botones de la barra, que no tienen esas letras.
