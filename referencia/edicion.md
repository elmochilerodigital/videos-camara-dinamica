# Criterio de edición

El formato: una persona habla frente a la cámara y el video se mueve con ella. Todo lo que aparece existe para que se entienda mejor lo que dice. Si un gráfico no ayuda a entender, sobra.

## Orden de mando

Cuando dos fuentes se contradicen, gana la de arriba:

1. Lo que la persona pide en esta sesión.
2. Las correcciones de la marca.
3. Las correcciones generales.
4. El último video aprobado de la marca.
5. Este documento.

## Cómo leer el guion

Lee la transcripción completa antes de poner nada y parte el video en momentos:

* **Gancho** (los primeros 3 segundos). Tiene que pasar algo en pantalla desde el primer cuadro: un título corto arriba con la promesa del video, o un zoom de entrada.
* **Ideas**. Cada idea nueva es candidata a una escena. Una idea, una escena.
* **Cifras, listas, pasos, comparaciones, lo que se escribe en una pantalla**. Son las que piden gráfico.
* **Cierre**. El llamado a la acción. Ahí va el logo.

## Qué escena usar

| Lo que dice | Escena | Modo habitual |
|---|---|---|
| La promesa del video, una frase que debe quedar | `titulo` | `encima` |
| Un número: porcentaje, plata, tiempo, cantidad | `dato` | `encima` o `pantalla` |
| Tres errores, cinco pasos, varias cosas seguidas | `lista` | `pantalla` o `tarjeta` |
| Algo que se le escribe a una IA, un mensaje, un buscador | `chat` | `tarjeta` |
| Antes y después, con y sin, bueno y malo | `comparacion` | `pantalla` |
| Una foto, captura o video del material de apoyo | `media` | `tarjeta` o `pantalla` |
| El cierre con la marca | `logo` | `pantalla` |

Si ninguna sirve, escribe una escena propia en `src/escenas/propias.tsx`. Es mejor una escena a la medida que forzar una que no cuenta la idea.

## Los tres modos

* **`encima`**. El gráfico va en la zona libre, sobre la cabeza, y la persona sigue en pantalla completa. Para textos cortos: máximo cuatro o cinco palabras.
* **`tarjeta`**. La persona se encoge a una tarjeta en la mitad de abajo y el gráfico ocupa la de arriba. Sirve cuando hay algo que leer y conviene seguir viendo a quien habla.
* **`pantalla`**. El gráfico toma toda la pantalla y la persona solo se oye. Para lo que necesita toda la atención. Entre todas no deben pasar del 45% del video, y ninguna debería durar más de 8 segundos.

## Ritmo

* Algo cambia cada 3 a 5 segundos: entra una escena, sale, o se mueve la cámara. Más de 6 segundos sin nada y el video se siente quieto; `validar` lo avisa.
* No todo es escena. Entre dos escenas la persona vuelve a pantalla completa un par de segundos. Ese respiro es parte del ritmo.
* Varía. Tres escenas iguales seguidas cansan; alterna modos y tipos. La excepción es una serie (código 1, código 2, código 3): ahí repetir la misma forma ayuda a seguirla.
* Una escena dura lo que dura la idea en la voz. Mínimo 1,5 segundos; un texto necesita un segundo por cada tres o cuatro palabras.
* Dentro de una lista, cada punto aparece cuando la voz lo nombra (`en`).

## Cámara

Los movimientos van donde no hay escena de pantalla o tarjeta: sirven para que los tramos de la persona sola no se queden quietos.

* **`suave`**. Entra y sale del zoom. Para subrayar una frase.
* **`empuje`**. Se acerca despacio durante todo el tramo. Para cuando la persona va construyendo algo.
* **`corte`**. Salta al zoom de golpe. Para una frase fuerte, una pregunta o el llamado final. Va bien con el sonido `impacto`.

Escala de 1,08 a 1,2. Más de eso pixela y corta la cabeza. Cuatro a ocho movimientos por minuto.

## Subtítulos

* Siempre a la misma altura, debajo de la barbilla. Nunca sobre la cara.
* Corrige todo lo que el modelo oyó mal antes de sacar cuadros.
* Se apagan solos durante `titulo` y `logo`, que ya traen su texto. En otra escena se apagan con `"subtitulos": false` si repiten lo que la escena ya muestra.
* `limpio` muestra el bloque en blanco. `resaltado` pinta la palabra que suena con el color de la marca.

## Sonidos

Cada escena suena al entrar sin que hagas nada: `pop` las de `encima`, `whoosh` las de `tarjeta` y `pantalla`, `teclas` el chat. Cambia uno con `"sonido"` o apágalo con `false`.

* `tic` para cada punto de una lista (va en `sonidos`, en el segundo del video en que aparece el punto).
* `impacto` para un corte de cámara o una cifra fuerte.
* `brillo` para un resultado, un logro o el logo.

Que no suene todo. Si hay un sonido cada segundo, ninguno significa nada.

## Texto en pantalla

* Corto. El gráfico resume lo que la voz dice; no lo transcribe.
* Con las palabras de la persona, no con sinónimos.
* Sin rayas como puntuación.
* Los números, en cifras.

## Lo que no se hace

* Gráficos sobre la cara.
* Algo detrás de la silueta de la persona, salvo que lo pida.
* Subtítulos que cambian de altura dentro del video.
* Inventar datos, cifras o frases que la persona no dijo.
* Usar material que no está en la carpeta de insumos.
* Poner música si no hay un archivo de música en los insumos y la persona no lo pidió.
