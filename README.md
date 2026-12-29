# Videos con cámara dinámica

Un skill para Claude Code que edita tus videos verticales en formato cámara dinámica.

Hablas a cámara y el mundo se anima a tu alrededor. Gráficos detrás de tu silueta, escenas que toman la pantalla, zooms, subtítulos y sonidos: todo al ritmo de tu voz y con los colores, el logo y la tipografía de tu marca.

Corre en tu computador. Está probado en Mac; Windows está en prueba. No necesita llaves ni cuentas de pago. Tus videos no salen de tu máquina.

## Instalarlo

Abre Claude Code y pega esto:

```
Instala este skill: https://github.com/elmochilerodigital/videos-camara-dinamica

Clónalo en la carpeta de skills de mi usuario con el nombre camara-dinamica (~/.claude/skills/camara-dinamica). Después lee su SKILL.md y corre la revisión para dejar todo listo.
```

El mismo mensaje sirve en Mac y en Windows. Claude mira en cuál estás y se adapta.

Claude revisa si ya tienes Remotion, el programa que arma el video. Si lo tienes, sigue de una. Si no, lo instala; solo pasa la primera vez y tarda unos minutos.

Necesitas Node 20 o más nuevo. Si no lo tienes, Claude te lo dice y te ayuda a instalarlo.

## Preparar tu carpeta

Crea una carpeta madre para el video con esto adentro:

```
mi-video/
  mi-video.mp4      tu video, suelto, ya sin silencios
  marca/            logo, colores, tipografía y material de apoyo
  entrega/          aquí queda el video editado
```

Los nombres de las carpetas pueden ser otros.

En la carpeta de marca sirve cualquier cosa que cuente cómo es tu marca: el logo, el manual de marca, los archivos de la tipografía, una nota con los colores, capturas de pantalla, fotos o videos que quieras que aparezcan.

El video debe venir con los silencios ya cortados. El skill te avisa si encuentra silencios largos, pero no los corta.

## Editar un video

Abre una sesión nueva de Claude Code y escribe:

```
Edita este video con cámara dinámica: /ruta/a/mi-video
```

Cuéntale lo que tengas en mente: qué quieres resaltar, qué material usar, a qué se debe parecer. Si no le dices nada, te pregunta. Si no tienes nada en mente, propone.

Si manejas varias marcas, dile para cuál es. Nunca adivina: si hay varias y no dijiste, te pregunta.

## Corregir y aprobar

Claude te entrega una primera versión en la carpeta de entrega. La ves y le dices qué cambiar, con tus palabras. Te entrega otra versión, y así hasta que te guste.

Cuando le dices que está aprobado, el video queda guardado como referente de esa marca junto con tus correcciones. No tienes que pedirlo. El siguiente video de esa marca arranca desde ahí.

Cada video arranca más cerca de lo que te gusta. No quiere decir que no haya que corregir nada.

## Dónde queda lo aprendido

Todo vive en `~/.creando-skills`, fuera de la carpeta del skill, para que actualizar el skill no lo borre:

* `marcas/`: cada marca con sus colores, su logo, sus fuentes, sus correcciones y sus videos aprobados.
* `correcciones-generales.md`: lo que pediste para todas tus marcas.
* `trabajo/`: los talleres de los videos en curso. Se pueden borrar cuando el video ya se entregó.
* `remotion/` y `modelos/`: los programas que se descargan una sola vez.

Se guardan los cinco videos aprobados más nuevos de cada marca, más los que marques como favoritos.

## Qué usa por dentro

Todo corre en tu computador. La primera vez descarga dos modelos abiertos de Hugging Face: Whisper, para oír lo que dices, y MODNet, para recortar tu silueta.

## Actualizarlo

Se actualiza solo. Cada vez que empiezas un video, busca si hay una versión nueva en este repositorio y la baja antes de arrancar. Tus marcas, tus correcciones y tus videos aprobados no se tocan.

Si no tienes internet, sigue con la versión que ya tienes. Si cambiaste archivos del skill a mano, no los pisa: te avisa.

Para que no se actualice solo, crea la variable de entorno `CREANDO_SKILLS_SIN_ACTUALIZAR` con el valor `1`.

## Licencia de Remotion

Este skill usa [Remotion](https://www.remotion.dev) para armar el video. Remotion es gratis para personas y para empresas de hasta 3 empleados. Las empresas más grandes necesitan una licencia de pago. Confirma tu caso en [remotion.dev/license](https://www.remotion.dev/license).

## Parte de una serie

Este skill es el regalo de la parte 1 de la serie "Creando skills para hacerte viral".

## Para quien quiera revisar el código

Las pruebas corren con `node --test "pruebas/*.test.mjs"` (Node 22) y no necesitan instalar nada. `pruebas/completa.mjs` hace un video de principio a fin y corre en GitHub, en Mac y en Windows, con cada cambio.
