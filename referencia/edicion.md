# Criterio de edición

El formato: una persona habla a cámara, a pantalla completa, y el mundo se anima alrededor de ella. Los gráficos aparecen DETRÁS de su silueta, el fondo se vuelve escenario, un motion toma la pantalla y vuelve a ella. Lo propio del formato es el ritmo.

Si al mirar los cuadros la persona aparece encogida en una tarjeta, o el video es la persona quieta con un título encima, no es este formato.

Lo que está marcado con (se mide) lo revisa `validar`. Lo demás es criterio tuyo.

## Orden de mando

1. Lo que la persona pide en esta sesión.
2. Las correcciones de la marca.
3. Las correcciones generales.
4. El último video aprobado de la marca.
5. Este documento.

## Gramática

Abre con la persona (confianza). Motion para el producto y los datos. Vuelve a la persona para lo personal. Cierra con el llamado a la acción. Los cortes tienen un motivo: no se alterna por alternar. Máximo unos tres motions seguidos sin volver a la persona (se mide).

El gancho, los primeros tres segundos, es el tramo más trabajado del video. Va sobre la persona, con algo que se mueve detrás y nada de texto que compita con el subtítulo.

## Ritmo

Cada dos segundos, más o menos, cambia la composición (se mide: más de 4 s quieto avisa, más de 6 s es error). Cambiar la composición es una de estas cosas:

* el fondo se vuelve escenario (telón)
* entra un gráfico detrás de la persona
* un motion toma el cuadro
* un momento releva al anterior dentro del motion
* se vuelve a la persona

Un letrero suelto no cuenta como cambio. Cuatro letreros en tres segundos no es ritmo, es ruido. En tramos cortos el ritmo se cumple con cosas sin texto: un zoom, un corte, un ícono, algo que se mueve.

Los dos segundos orientan, no son un metrónomo. Los dos fracasos: un motion quieto diez segundos, y la persona sola con subtítulos ocho segundos.

Si una idea pide más tiempo, se parte en momentos que se relevan. Nunca se congela. Lo que se mueve solo todo el tiempo (scroll, carrusel, lluvia) cumple el ritmo sin agregarle nada: lleva `"continuo": true`.

## Los tres modos

* **`detras`**. El sello del formato. El gráfico vive entre el fondo y la silueta. Solo funciona en la banda alta, sobre la cabeza y a sus lados; la caja ya viene puesta. Que la persona tape una parte es el efecto. Lo que hay que leer completo va a los flancos o sobre la cabeza. Con `"telon": true` el fondo se oscurece y el gráfico gana toda la atención. Alterna tramos con telón y sin telón. **Tope: entre todas no pasan del 25% del video (se mide, y pasarse es error).** Es un techo, no una cuota: un video sin nada detrás está bien. Entra solo donde el gráfico gana al ir detrás de la persona, nunca para llenar el 25%. El resto del ritmo lo ponen los motions, los zooms y la persona sola.
* **`pantalla`**. El motion toma todo el cuadro, con corte seco. Para el producto, los datos, lo que se escribe. Grande y centrado: si el guion le dedica una frase, el gráfico ocupa el cuadro. Lo ideal es cero texto. Todas juntas ocupan más o menos un tercio del video.
* **`banda`**. Un letrero delante de la persona, a la altura de los subtítulos. Es el mensaje del momento, no adorno. Mientras está, los subtítulos ceden solos.

## Una imagen por idea

Es la regla que separa un video bueno de uno aburrido. El motion no escribe lo que la voz dice: lo muestra con otra cosa.

| Se dice | Aburrido | Bueno |
|---|---|---|
| "El problema no es la parte técnica" | Un panel que dice PROBLEMA | Engranajes girando detrás de la persona |
| "Ahí está el oro" | La palabra ORO | Monedas que caen y llenan el cuadro |
| "La plataforma busca a quién mostrarlo" | Una lista de públicos | Una lupa que salta por una multitud y prende a uno |
| "Te toma horas" | "4 horas" en grande | Un reloj que se derrite o gira sin parar |
| "Mandas mensajes y nadie contesta" | Un chat con el texto | Aviones de papel que salen y caen al piso |
| "Tu casa siempre está fresca" | Tres puntos con chulos | Una casa donde el sol rebota en el techo |

Cómo encontrarla:

1. Subraya el verbo o la cosa de la frase. Esa es la imagen.
2. Si la frase es abstracta, usa la comparación que haría una persona conversando.
3. Dale un principio y un final. Algo pasa: llega, se rompe, se llena, se enciende. La palabra fuerte es el momento en que pasa.
4. Que cambie de escala entre una y otra: una con muchos objetos chicos, otra con uno enorme, otra con la cámara que recorre.

Lo real gana siempre: si hay fotos, capturas o videos en los insumos, van primero (`media`, `media-detras`, o la pieza `Archivo` dentro de una escena propia).

Un mensaje que se escribe o una pantalla de producto se muestran solo si el guion habla de eso, y hasta ahí llegan: una sola vez, con pocas palabras y con algo que pase.

La misma escena no se repite (se mide). La excepción es una serie (paso 1, paso 2), con `"serie": true`. A cada diez segundos de video le toca al menos una escena hecha para él (se mide).

## Movimiento

`borrador` mide los píxeles: un motion no se queda quieto más de un segundo y medio. Decir `continuo` en el plan no alcanza.

* Lo que ya entró sigue vivo: flota, gira, respira, la cámara se acerca (`vaiven`, `parejo`, `Camara`).
* Nunca un panel que entra y espera a que la voz termine. Córtalo o haz que pase algo más.
* El movimiento cuenta la idea. Temblar por temblar es ruido.

## Color

Todo sale de la marca. No hay grises ni negros de fábrica: fondo, tarjetas y líneas se calculan de sus colores (`colores.fondo`, `superficie`, `linea`, `acento`, `segundo`). No escribas un color a mano, salvo el de una cosa que en la vida tiene ese color. Un motion puede cambiar de fondo (`"fondo": "marca"`) para que no se vean todos iguales.

## Subtítulos

* Corren siempre que la persona habla a cámara, también con gráficos detrás.
* Un solo renglón corto, en Montserrat gruesa, blanco con borde negro. La palabra que suena crece un poco y toma el color de la marca. Eso ya lo hace el código.
* Cada renglón es una sola idea: corta en comas, puntos y pausas. La puntuación de la transcripción manda, así que revísala en `guion`. Si falta una coma donde la persona cambia de idea, agrégala con `palabra`.
* Siempre a la misma altura, debajo de la barbilla.
* No suenan.

**Un solo texto legible a la vez.** El subtítulo nunca convive con otro texto que haya que leer. Ceden solos ante `letrero`, `boton` y `logo`. Un motion sin texto lleva subtítulos. Si el motion trae una palabra grande o texto que leer, `"subtitulos": false`. Una palabra gigante detrás y un letrero delante tampoco van juntos (se mide).

## Tiempo de lectura

Un texto que se lee solo vive al menos 1,2 segundos, o 0,4 más 0,3 por palabra (se mide). Si no alcanza, se quita texto; no se aprieta el reloj. La legibilidad manda sobre el ritmo.

El elemento que remata la idea entra temprano y se sostiene: al menos 0,6 segundos después de su último cambio, y 1,2 si es la última escena del video (se mide). Si la frase final es corta, la escena entra desde antes. Lo que cae en la palabra es su énfasis (el sello, el brillo), no su entrada.

## Sincronía

Todo cae EN su palabra: la entrada de la escena, lo que se rompe, lo que se enciende, la cifra. Los tiempos salen del guion. Un gráfico que entra tarde se siente como un error.

Un motion termina justo donde empieza la siguiente palabra de la persona. Que no quede ella en pantalla con la boca cerrada esperando.

## Zoom

Subraya una palabra: una cifra, el giro del discurso (el "pero"), el beneficio, el remate.

* Escala 1.12, entra en unos cuatro cuadros y suena.
* Uno por toma (se mide). Una toma va de un motion al siguiente.
* Nunca al volver de un motion: se siente como un salto (se mide). El énfasis va a la mitad de la toma. En tomas de menos de dos segundos, mejor sin zoom.
* `sostenido` no suelta: la salida queda tapada por el motion que sigue. Soltar a la vista le quita fuerza a lo que acabas de subrayar.

## Cortes

Entre la persona y un motion se corta en seco. Nada de fundidos.

## Sonido

* Todo lo que aparece suena, solo. El `whoosh` es de los zooms.
* La voz siempre por encima.
* Elementos que entran juntos hacen un solo sonido.
* Unos cinco acentos en todo el video van a mano en `sonidos`: el error, la plata, el logro.

## Composición

* Nada delante de la cara. Lo que va detrás sí puede quedar tapado en parte.
* Nada importante pegado a los bordes ni fuera de la franja central, porque los feeds recortan. Las cajas de fábrica ya lo cumplen; una escena propia debe quedarse en su `caja`.
* Aire entre el gráfico y el subtítulo.
* Cada elemento reserva su sitio desde el primer cuadro y entra con opacidad y movimiento. Nunca aparece de la nada empujando a los demás.
* El color de la marca es para acentos. Texto completo en acento sobre la persona, no.
* Si la persona sale dentro de un mockup, es su mismo video, sincronizado. Nunca una foto congelada.

## Lo que no se inventa

* Cifras, datos o frases que la persona no dijo. Una gráfica es ilustración: sin números escritos que la voz no diga.
* Nombres, correos, teléfonos o fotos de personas reales. En un mockup van nombres inventados.
* Material que no está en los insumos.
* Música, si no hay un archivo y no la pidió.
