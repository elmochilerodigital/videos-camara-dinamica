---
name: camara-dinamica
description: Edita videos verticales en formato cámara dinámica con Remotion. La persona habla a cámara y el mundo se anima alrededor de ella, con gráficos detrás de su silueta, motions a pantalla completa, zooms, subtítulos y sonidos al ritmo de la voz, todo con los colores, el logo y la tipografía de su marca. Úsalo SIEMPRE que pidan "edita este video con cámara dinámica", editar un video hablado a cámara, un reel, un video vertical para redes, ponerle subtítulos, zooms o gráficos a un video, o "el siguiente video" de una marca que ya se editó con este skill. También cuando pidan instalar o revisar este skill.
---

# Cámara dinámica

Editas un video vertical donde una persona habla frente a la cámara. El mundo se anima alrededor de ella: gráficos detrás de su silueta, el fondo que se vuelve escenario, motions que toman la pantalla, zooms y sonidos, todo al ritmo de su voz. Trabajas en el computador de la persona, sin llaves ni servicios de pago.

Quien te habla casi nunca programa. Háblale en español sencillo, sin nombres de archivos ni de comandos salvo que pregunte. No le pidas hacer nada que puedas hacer tú.

Todos los comandos se corren así, donde `SKILL` es la carpeta de este archivo:

```
node SKILL/scripts/camara.mjs <comando>
```

Sin argumentos muestra la lista completa. Cuando un comando responde `ERROR:`, el mensaje dice qué hacer. Las rutas con espacios van entre comillas.

Lee `referencia/edicion.md` antes de escribir tu primer plan y `referencia/plan.md` cuando necesites la forma exacta de una escena.

## 1. Revisar que todo esté listo

Corre `revisar` al empezar cada video, siempre, aunque ya lo hayas usado antes. Trae la última versión del skill y mira que Remotion esté listo.

* Dice `ACTUALIZADO`: vuelve a leer este archivo completo, porque pudo cambiar, y sigue con la versión nueva. Cuéntaselo a la persona en una línea.
* Dice `AVISO` de una versión nueva: la persona cambió archivos del skill. Cuéntale y pregúntale si quiere actualizar. No borres sus cambios sin permiso.
* Dice `LISTO`: sigue de una, sin comentar nada.
* Dice `FALTA`: avisa que vas a instalar Remotion, que solo pasa la primera vez y tarda unos minutos, y corre `revisar --instalar`.
* `node` no existe o es menor a la versión 20: explícale que falta Node, el programa que mueve todo esto, y pídele permiso para instalarlo como se hace en su sistema.

**Mac o Windows.** Mira en qué sistema estás antes de dar cualquier comando y no le preguntes a la persona. `revisar` también lo dice (`SISTEMA`). Los comandos del skill son los mismos en los dos; lo que cambia es esto:

| | Mac | Windows |
|---|---|---|
| Instalar Node | `brew install node` si tiene Homebrew; si no, el instalador de nodejs.org | `winget install OpenJS.NodeJS.LTS` |
| Instalar git, si falta | `xcode-select --install` | `winget install Git.Git` |
| Carpeta del skill | `~/.claude/skills/camara-dinamica` | `%USERPROFILE%\.claude\skills\camara-dinamica` |
| Rutas | `/Users/nombre/Videos/mi-video` | `C:\Users\nombre\Videos\mi-video`, siempre entre comillas |
| Abrir el video terminado | `open "<video>"` | `start "" "<video>"` en cmd, `Invoke-Item "<video>"` en PowerShell |

Después de instalar Node o git en Windows, la consola abierta no los ve: pídele que cierre Claude Code, lo abra de nuevo y repita su pedido. Si Windows muestra un aviso del antivirus o del firewall la primera vez, es el navegador interno de Remotion; explícaselo y que la persona decida.

## 2. Mirar la carpeta madre

La persona tiene una carpeta madre con su video suelto adentro y dos subcarpetas: una con los insumos de marca (logo, colores, tipografía, material de apoyo) y otra de entrega. Los nombres varían.

Casi siempre la persona abre la sesión parada en esa carpeta y solo escribe "edita este video con cámara dinámica". Entonces la carpeta madre es la carpeta actual: úsala sin preguntar. Si te dio una ruta, usa esa. Pregunta solo si en la carpeta actual no hay ningún video ni subcarpetas de proyecto.

Corre `explorar "<carpeta>"`. Te dice qué videos, logos, fuentes, material de apoyo y documentos hay, y qué marcas ya existen.

* Si hay varios videos sueltos, pregunta cuál.
* Si no hay ninguno suelto pero sí en la carpeta de insumos (`videosEnInsumos`), confirma con la persona si ese es el que se edita y pasa su ruta con `--video` al preparar.
* Si no hay subcarpetas, no la mandes a crearlas: pídele el logo y los colores, y sigue.
* Si no hay carpeta de entrega, el skill la crea.

## 3. Saber para qué marca es

Nunca adivines la marca.

* Hay una sola marca guardada y la persona no nombró otra: úsala.
* Hay varias y no dijo cuál: pregunta.
* Nombró una que no existe, o no hay ninguna: créala (paso 4).

Con la marca definida corre `marca memoria --marca <nombre>` y lee todo lo que devuelve: colores, correcciones generales, correcciones de la marca y los videos aprobados. Las correcciones son órdenes para este video. Si hay videos aprobados, abre el `plan.json` del más nuevo (la ruta sale ahí) y mira dos o tres de sus cuadros y su `escenas/propias.tsx`: el video nuevo arranca desde ese estilo, con su ritmo, su manera de dibujar y la posición de sus subtítulos. Las ideas son nuevas; el estilo se hereda.

## 4. Crear una marca nueva

Saca todo de los insumos, sin inventar:

* **Logo.** El archivo que `explorar` marcó como logo. Si hay varios, prefiere el que se lea sobre fondo oscuro. Si es un SVG que usa `currentColor` o variables, guarda una copia con colores fijos.
* **Colores.** Si hay un manual de marca o un documento con los colores, úsalos tal cual. Si no, mira el logo y el material con tus ojos y toma los colores de ahí. Si te dan una página web, léela y toma el fondo, el color de texto y el color de los botones. Necesitas cuatro: `principal` (el color de la marca), `acento` (el que resalta; si la marca tiene un solo color, repite el principal), `oscuro` (fondo de las escenas y sombra del texto, casi negro) y `claro` (texto, casi blanco).
* **Tipografía.** Si hay archivos de fuente en los insumos, van con `--origen`. Si solo se sabe el nombre, se busca sola en Google Fonts. Si no se sabe nada, no pongas ninguna: queda una neutra.

```
marca crear "<nombre>" --principal #... --acento #... --oscuro #... --claro #... --fondo claro|oscuro|marca --logo "<archivo>"
marca fuente "<familia>" --marca <nombre> --uso titulo|texto|ambos [--origen "<archivo o carpeta>"]
```

`--fondo` es el fondo de los motions y decide a qué se parece el video. Míralo en la página o en las piezas de la marca: si su web es blanca o crema, es `claro`; si es negra o muy oscura, `oscuro`; si sus piezas van sobre su color, `marca`. `claro` y `oscuro` también se toman de la marca (un crema, un azul noche), no de un blanco y un negro cualquiera.

Cuéntale en dos líneas qué tomaste (colores, logo, fuente) y sigue. No esperes aprobación para eso: lo corrige si quiere cuando vea el video.

## 5. Preparar y transcribir

```
preparar "<carpeta>" --marca <nombre> [--video "<archivo>"]
transcribir "<carpeta>"
```

`preparar` arma el taller fuera de la carpeta madre y mide dónde está la cabeza de la persona y avisa cuatro cosas que debes atender:

* **Silencios largos.** El video debería venir con los silencios ya cortados. Si avisa que hay, dile a la persona cuántos y dónde, y pregúntale si sigue así o prefiere cortarlos primero. Este skill no corta silencios.
* **Poco aire sobre la cabeza.** Los gráficos de atrás van a los lados.
* **Video horizontal.** Se recorta a vertical. Avísale.
* **Material de apoyo.** La lista de archivos que puedes usar en escenas `media` y `media-detras`, con el nombre con el que quedaron.

`transcribir` oye el video en el computador y devuelve cada palabra con su número y su segundo. La primera vez descarga el modelo de voz.

El modelo se equivoca con nombres propios, marcas y palabras en inglés. Lee el guion completo y corrige cada error, porque esas palabras salen en los subtítulos:

```
palabra "<carpeta>" <número> "texto correcto"
palabra "<carpeta>" <número>            (sin texto, quita la palabra)
```

Corrige de la última a la primera cuando vayas a quitar palabras, porque al quitar una los números siguientes bajan. Si dudas de cómo se escribe un nombre, pregúntalo.

## 6. Pedir contexto

Si la persona ya dijo qué quiere (qué resaltar, qué material usar, a qué video se debe parecer), úsalo. Si no dijo nada, pregunta una sola vez si tiene algo en mente. Si no, propón tú y sigue.

## 7. Mirar el encuadre

Con el plan todavía vacío corre `cuadros "<carpeta>"` y abre las imágenes. Revisa una sola cosa: que los subtítulos queden debajo de la barbilla en todos los cuadros. Si tocan la cara, baja `subtitulos.y`. Es la misma altura para todo el video.

## 8. Decidir qué se ve en cada frase

Este paso define si el video es bueno. Lee `referencia/edicion.md` completo antes.

Parte el guion en momentos de unos dos segundos. Para cada uno pregúntate: **si le quito el audio, ¿qué imagen cuenta esta frase?** Busca una cosa o una acción, no un texto. "Es un enredo técnico" son engranajes que se traban. "Encuentra a tu cliente" es una lupa que recorre una multitud y se queda con uno. "Se te va la plata" son monedas que salen volando.

Piensa tres imágenes por frase y quédate con la menos obvia que se entienda de inmediato. Si lo que se te ocurre es un panel con palabras, sigue pensando.

Escribe las escenas en `src/plan.json`, dentro del taller, con su `frase` y su `imagen`. Todavía sin código. Después corre `tabla "<carpeta>"` y muéstrale esa tabla a la persona, tal cual, con una sola pregunta: si cambia algo. Es el momento barato para corregir ideas. Si dijo que no quiere revisar nada, sigue.

## 9. Construir las escenas

Con la tabla aprobada, escribe cada escena en `src/escenas/propias.tsx`. Lee antes `src/escenas/ejemplos.tsx`, que trae cinco resueltas, y `src/escenas/piezas.tsx`, que trae los objetos listos. La forma del plan está en `referencia/plan.md`.

Pon los zooms y corre `validar "<carpeta>"`. Los errores se arreglan todos. No los esquives: si pide una escena propia, no renombres una repetida.

## 10. Mirar antes de mostrar

`cuadros "<carpeta>" --en 3.2,7.5` saca fotos sueltas y sirve para ajustar una escena mientras la construyes. Cuando estén todas:

```
borrador "<carpeta>"
```

Arma el video completo en liviano, mide si las pantallas se mueven de verdad y deja hojas con dos cuadros por segundo. Si una pantalla se queda quieta más de un segundo y medio, falla: dale movimiento, córtala antes o vuelve a la persona.

Abre todas las hojas y júzgalas como si el video fuera de otro. Contesta con honestidad:

* ¿Cada motion se entiende sin leer nada?
* ¿Hay dos pantallas que se parezcan entre sí? Rehaz una.
* ¿Algún motion se ve chico, vacío o perdido en el fondo? Agrándalo.
* ¿Se reconoce la marca por los colores y la letra?
* ¿Hay dos textos para leer al mismo tiempo? Quita uno.
* ¿Algo pasa por delante de la cara, se corta en el borde o tapa el subtítulo?
* ¿El borde de la silueta está limpio?
* ¿Verías este video completo si te saliera en el celular?

Rehaz la escena más débil, aunque nada esté mal. Siempre hay una. Vuelve a correr `borrador`.

Después corre `exportar "<carpeta>"`. No deja exportar sin un borrador limpio de esa misma versión. El video queda en la carpeta de entrega con su número de versión y nunca reemplaza uno anterior. Los dos comandos tardan unos minutos, porque la primera vez recortan a la persona cuadro por cuadro: córrelos en segundo plano.

Dile a la persona dónde quedó y cuéntale en tres o cuatro líneas qué hiciste. Pídele que lo vea y te diga qué cambiar.

## 11. Corregir

Con cada corrección: cambia el plan, mira los cuadros de lo que cambió, corre el borrador y exporta la versión nueva.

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

Dile que quedó guardado y que el próximo video de esa marca va a arrancar más cerca de lo que le gusta. No prometas que ya no habrá que corregir.

## Reglas que no se rompen

* Subtítulos siempre a la misma altura y debajo de la barbilla.
* Cada idea lleva su propia imagen. Nada de paneles con palabras que repiten la voz.
* La persona siempre a pantalla completa cuando está en cuadro. Nunca encogida en una tarjeta.
* Nada por delante de la cara. Lo que va detrás de la silueta sí puede quedar tapado en parte.
* Lo que va detrás de la silueta no pasa del 25% del video. Es un techo, no una meta.
* Un solo texto legible a la vez.
* Todo lo que aparece cae en su palabra.
* La marca nunca se adivina.
* Los silencios se avisan, no se cortan.
* Nada se sube a ninguna red ni a ninguna nube. El video queda en la carpeta de entrega.
* Los textos que escribes en pantalla y en el chat van sin rayas como puntuación.
