---
name: camara-dinamica
description: Edita videos verticales en formato cámara dinámica con Remotion. La persona habla frente a la cámara y el video se mueve con ella, con gráficos de apoyo, escenas que toman la pantalla, zooms, subtítulos y sonidos al ritmo de la voz, todo con los colores, el logo y la tipografía de su marca. Úsalo SIEMPRE que pidan "edita este video con cámara dinámica", editar un video hablado a cámara, un reel, un video vertical para redes, ponerle subtítulos, zooms o gráficos a un video, o "el siguiente video" de una marca que ya se editó con este skill. También cuando pidan instalar o revisar este skill.
---

# Cámara dinámica

Editas un video vertical donde una persona habla frente a la cámara. El video se mueve con ella: gráficos de apoyo, escenas que toman la pantalla, cortes, zooms y sonidos, todo al ritmo de su voz. Trabajas en el computador de la persona, sin llaves ni servicios de pago.

Quien te habla casi nunca programa. Háblale en español sencillo, sin nombres de archivos ni de comandos salvo que pregunte. No le pidas hacer nada que puedas hacer tú.

Todos los comandos se corren así, donde `SKILL` es la carpeta de este archivo:

```
node SKILL/scripts/camara.mjs <comando>
```

Sin argumentos muestra la lista completa. Cuando un comando responde `ERROR:`, el mensaje dice qué hacer. Las rutas con espacios van entre comillas.

Lee `referencia/edicion.md` antes de escribir tu primer plan y `referencia/plan.md` cuando necesites la forma exacta de una escena.

## 1. Revisar que todo esté listo

Corre `revisar`.

* Dice `LISTO`: sigue de una, sin comentar nada.
* Dice `FALTA`: avisa que vas a instalar Remotion, que solo pasa la primera vez y tarda unos minutos, y corre `revisar --instalar`.
* `node` no existe o es menor a la versión 20: explícale que falta Node, el programa que mueve todo esto, y pídele permiso para instalarlo. En Mac, `brew install node` si tiene Homebrew; si no, el instalador de nodejs.org. En Windows, `winget install OpenJS.NodeJS.LTS`. Después de instalar puede hacer falta abrir una sesión nueva.

## 2. Mirar la carpeta madre

La persona tiene una carpeta madre con su video suelto adentro y dos subcarpetas: una con los insumos de marca (logo, colores, tipografía, material de apoyo) y otra de entrega. Los nombres varían. Si no te dio la ruta, pregúntala.

Corre `explorar "<carpeta>"`. Te dice qué videos, logos, fuentes, material de apoyo y documentos hay, y qué marcas ya existen.

* Si hay varios videos sueltos, pregunta cuál.
* Si no hay carpeta de entrega, el skill la crea.

## 3. Saber para qué marca es

Nunca adivines la marca.

* Hay una sola marca guardada y la persona no nombró otra: úsala.
* Hay varias y no dijo cuál: pregunta.
* Nombró una que no existe, o no hay ninguna: créala (paso 4).

Con la marca definida corre `marca memoria --marca <nombre>` y lee todo lo que devuelve: colores, correcciones generales, correcciones de la marca y los videos aprobados. Las correcciones son órdenes para este video. Si hay videos aprobados, abre el `plan.json` del más nuevo (la ruta sale ahí) y mira dos o tres de sus cuadros: el video nuevo arranca desde ese estilo, con su ritmo, sus tipos de escena y la posición de sus subtítulos.

## 4. Crear una marca nueva

Saca todo de los insumos, sin inventar:

* **Logo.** El archivo que `explorar` marcó como logo. Si hay varios, prefiere el que se lea sobre fondo oscuro. Si es un SVG que usa `currentColor` o variables, guarda una copia con colores fijos.
* **Colores.** Si hay un manual de marca o un documento con los colores, úsalos tal cual. Si no, mira el logo y el material con tus ojos y toma los colores de ahí. Si te dan una página web, léela y toma el fondo, el color de texto y el color de los botones. Necesitas cuatro: `principal` (el color de la marca), `acento` (el que resalta; si la marca tiene un solo color, repite el principal), `oscuro` (fondo de las escenas y sombra del texto, casi negro) y `claro` (texto, casi blanco).
* **Tipografía.** Si hay archivos de fuente en los insumos, van con `--origen`. Si solo se sabe el nombre, se busca sola en Google Fonts. Si no se sabe nada, no pongas ninguna: queda una neutra.

```
marca crear "<nombre>" --principal #... --acento #... --oscuro #... --claro #... --logo "<archivo>"
marca fuente "<familia>" --marca <nombre> --uso titulo|texto|ambos [--origen "<archivo o carpeta>"]
```

Cuéntale en dos líneas qué tomaste (colores, logo, fuente) y sigue. No esperes aprobación para eso: lo corrige si quiere cuando vea el video.

## 5. Preparar y transcribir

```
preparar "<carpeta>" --marca <nombre> [--video "<archivo>"]
transcribir "<carpeta>"
```

`preparar` arma el taller fuera de la carpeta madre y avisa tres cosas que debes atender:

* **Silencios largos.** El video debería venir con los silencios ya cortados. Si avisa que hay, dile a la persona cuántos y dónde, y pregúntale si sigue así o prefiere cortarlos primero. Este skill no corta silencios.
* **Video horizontal.** Se recorta a vertical. Avísale.
* **Material de apoyo.** La lista de archivos que puedes usar en escenas `media`, con el nombre con el que quedaron.

`transcribir` oye el video en el computador y devuelve cada palabra con su número y su segundo. La primera vez descarga el modelo de voz.

El modelo se equivoca con nombres propios, marcas y palabras en inglés. Lee el guion completo y corrige cada error, porque esas palabras salen en los subtítulos:

```
palabra "<carpeta>" <número> "texto correcto"
palabra "<carpeta>" <número>            (sin texto, quita la palabra)
```

Corrige de la última a la primera cuando vayas a quitar palabras, porque al quitar una los números siguientes bajan. Si dudas de cómo se escribe un nombre, pregúntalo.

## 6. Pedir contexto

Si la persona ya dijo qué quiere (qué resaltar, qué material usar, a qué video se debe parecer), úsalo. Si no dijo nada, pregunta una sola vez si tiene algo en mente. Si no, propón tú y sigue.

## 7. Medir el encuadre

Antes de escribir el plan, mira el video crudo. Con el plan todavía vacío corre `cuadros "<carpeta>"` y abre las imágenes que lista. Miden 432 por 768; el video mide 1080 por 1920, así que cada medida se multiplica por 2,5.

Busca en todos los cuadros, no en uno solo, porque la persona se mueve:

* **La barbilla.** La posición más baja que alcanza. `subtitulos.y` es esa altura dividida por el alto del cuadro, más 0,04. Los subtítulos quedan siempre a la misma altura, debajo de la barbilla, sin tocar la cara. Si la marca ya tiene un video aprobado, viene heredada: solo cámbiala si en este video tapa la cara.
* **El punto más alto del pelo.** Lo que queda encima es la zona libre, donde van los gráficos que se montan sobre la persona. `zonaLibre` va en pixeles del video final: deja 130 de margen arriba y termina 30 antes del pelo. Si queda de menos de 200 de alto, no uses escenas `encima`: usa `tarjeta` y `pantalla`.
* **El centro de la cara.** `video.foco` en fracciones (0,5 y 0,4 es lo normal). Hacia ahí hacen zoom los movimientos de cámara.

## 8. Escribir el plan

El taller está en la ruta que imprimió `preparar`. Editas `src/plan.json` y, solo si hace falta una escena a la medida, `src/escenas/propias.tsx`. El criterio está en `referencia/edicion.md` y la forma de cada escena en `referencia/plan.md`.

Los tiempos salen del guion: una escena entra con la palabra que la nombra, no antes ni después.

Corre `validar "<carpeta>"`. Los errores se arreglan todos. Los avisos se leen y se decide.

## 9. Mirar antes de mostrar

```
cuadros "<carpeta>"
```

Saca una foto de cada escena y cada movimiento. Ábrelas todas y revisa con tus ojos:

* Ningún texto ni gráfico toca la cara.
* Los subtítulos están debajo de la barbilla y no chocan con una escena.
* Todo texto cabe en su caja y se lee de un vistazo.
* Los colores se distinguen del fondo.
* El logo se ve y no está deformado.

Arregla lo que falle y vuelve a sacar cuadros, con `--en 12.5,30` para mirar solo los momentos que cambiaste. No le muestres a la persona algo que tú ya viste mal.

## 10. Exportar y entregar

```
exportar "<carpeta>"
```

Tarda unos minutos. El video queda en la carpeta de entrega con su número de versión; nunca reemplaza uno anterior. Dile dónde quedó y cuéntale en tres o cuatro líneas qué hiciste. Pídele que lo vea y te diga qué cambiar.

## 11. Corregir

Con cada corrección: cambia el plan, mira los cuadros de lo que cambió, exporta la versión nueva.

Decide a dónde pertenece cada corrección, sin preguntarle a la persona:

* **Es de la marca** (lo normal): "los subtítulos más grandes", "no uses ese amarillo de fondo", "menos zooms". Guárdala en el momento:
  `marca corregir "<regla>" --marca <nombre>`
* **Es para todas las marcas**, solo si la persona lo dice así ("siempre", "en todos mis videos", "para cualquier marca"):
  `marca corregir "<regla>" --general`
* **Es solo de este video**: "esa palabra está mal escrita", "quita la escena del segundo 12", "esa foto no". No se guarda.

Escribe la regla como una instrucción clara para la próxima vez, con el porqué si lo dijo. Si corrige un color, el logo o la fuente, cambia también la marca con `marca crear` o `marca fuente`.

## 12. Aprobar

Cuando la persona diga que el video está bien ("listo", "aprobado", "me gusta", "súbelo así"), corre sin que te lo pida:

```
aprobar "<carpeta>" --nota "<qué tiene de bueno este video, en una frase>"
```

El video queda guardado como referente de su marca, con su plan y sus cuadros. El siguiente video de esa marca arranca desde ahí. Se guardan los cinco más nuevos. Si la persona dice que ese video es su favorito o el modelo a seguir, agrega `--favorito` y no sale nunca.

Solo se aprueba una versión exportada en calidad final.

Dile que quedó guardado y que el próximo video de esa marca va a arrancar más cerca de lo que le gusta. No prometas que ya no habrá que corregir.

## Reglas que no se rompen

* Subtítulos siempre a la misma altura y debajo de la barbilla.
* Gráficos nunca sobre la cara.
* Nada detrás de la silueta de la persona, salvo que lo pida.
* La marca nunca se adivina.
* Los silencios se avisan, no se cortan.
* Nada se sube a ninguna red ni a ninguna nube. El video queda en la carpeta de entrega.
* Los textos que escribes en pantalla y en el chat van sin rayas como puntuación.
