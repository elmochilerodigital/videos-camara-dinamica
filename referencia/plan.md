# El plan

`src/plan.json` dice todo lo que pasa en el video. Los tiempos van en segundos del video original. La forma completa está en `src/tipos.ts`.

`preparar` ya deja puesto lo del video, la marca, dónde está la cabeza de la persona y la altura de los subtítulos. Tú llenas `escenas`, `zooms` y, si hace falta, `sonidos`.

```json
{
  "subtitulos": {"activos": true, "y": 0.62, "tamano": 0.082, "mayusculas": false, "fuente": null},
  "escenas": [],
  "zooms": [],
  "sonidos": [],
  "musica": null
}
```

* `subtitulos.fuente`: `null` usa Montserrat. Si la marca pide su letra en los subtítulos, va el nombre de una fuente ya agregada con `marca fuente`.
* `subtitulos.y`: fracción del alto donde empieza el bloque. Debajo de la barbilla.
* `subtitulos.fuente`: `null` usa la condensada de fábrica. Pon el nombre de una fuente de la marca solo si la persona la pide en los subtítulos.
* `cabeza` y `video.foco` los mide `preparar`. Se tocan solo si en los cuadros algo quedó mal ubicado.

## Zooms

```json
{"desde": 17.1, "hasta": 18.1}
{"desde": 34.0, "hasta": 35.8, "escala": 1.16, "tipo": "sostenido"}
```

## Escenas

```json
{"tipo": "techo", "modo": "pantalla", "desde": 6.4, "hasta": 9.1,
 "frase": "el calor no entra a tu casa",
 "imagen": "Una casa; los rayos del sol caen, rebotan en el techo y se van",
 "momentos": [1.1], "props": {"reboteEn": 1.1}}
```

* `tipo`: el nombre de una escena tuya en `propias.tsx`, o una de las seis de fábrica.
* `modo`: `detras`, `pantalla` o `banda`.
* `frase` e `imagen`: obligatorias en `detras` y `pantalla`. De ahí sale la tabla.
* `momentos`: los segundos, desde el inicio de la escena, en que algo cambia adentro.
* `telon`: solo en `detras`, oscurece el fondo.
* `fondo`: `claro`, `oscuro` o `marca`, solo en `pantalla`. Sin él usa el de la marca.
* `subtitulos`: `false` para que cedan.
* `sonido`: `whoosh`, `pop`, `tic`, `impacto`, `teclas`, `brillo` o `false`.
* `continuo` y `serie`: ver `edicion.md`.

Una escena `banda` puede ir encima de una `detras`. Las demás no se cruzan.

## De fábrica

Son pocas a propósito. Lo demás se construye.

| Escena | Modo | Props |
|---|---|---|
| `media-detras` | detras | `archivos` (`["apoyo/uno.mp4"]`). Uno solo ocupa todo el ancho |
| `palabra` | detras | `texto`, máximo dos palabras cortas |
| `media` | pantalla | `archivo`, `pie`, `completa`, `empiezaEn` |
| `logo` | pantalla | `texto` |
| `letrero` | banda | `texto`, `etiqueta`, `resalta` (palabras en color) |
| `boton` | banda | `texto`, `clicEn` |

## Sonidos sueltos

```json
"sonidos": [{"en": 11.7, "sonido": "tic"}, {"en": 13.2, "sonido": "tic", "volumen": 0.15}]
```

## Música

Solo si hay un archivo de audio en los insumos y la persona la pidió. Baja, para que no tape la voz.

```json
"musica": {"archivo": "apoyo/musica.mp3", "volumen": 0.06}
```

## Escenas propias

Van en `src/escenas/propias.tsx` y se registran en `PROPIAS` con el nombre que usa el plan.

```tsx
import type {ComponentType} from 'react';
import {entra, golpe, vaiven, type PropsEscena} from './comun';
import {En, Icono, Particulas} from './piezas';

const Techo = ({t, caja, colores, reboteEn}: PropsEscena & {reboteEn: number}) => { /* ... */ };

export const PROPIAS: Record<string, ComponentType<any>> = {techo: Techo};
```

Cada escena recibe, además de sus `props`:

* `t`: segundos desde que empezó. Toda animación sale de `t`. Nunca relojes, `Math.random` ni animaciones de CSS.
* `duracion`; `caja` (ancho y alto del espacio seguro; se trabaja desde su esquina); `modo`.
* `colores`: `fondo`, `texto`, `acento`, `segundo`, `superficie`, `linea` y, para escribir encima, `sobreAcento`, `sobreSegundo`, `sobreSuperficie`.
* `marca`: fuentes y logo. `titular(marca)` y `pila(marca.fuentes.texto)`, de `../estilo`, dan la letra.
* `cabeza`: dónde está la persona, en píxeles del video. En `detras`, réstale `caja.x` y `caja.y`, o usa `flancos(n, props)`, que reparte a los lados.
* `video`: para `VideoPropio`, la misma persona dentro de un celular o una ventana.

No uses ninguno de esos nombres para una prop tuya.

De `comun.ts`: `entra` (aparece con rebote), `tramo` (recorrido suave), `parejo` (velocidad constante), `golpe` (énfasis en la palabra), `vaiven` (sigue vivo), `sacude`, `ajustar` (tamaño de letra que cabe).

De `piezas.tsx`: `En`, `Camara`, `Icono`, `Ficha`, `Superficie`, `Celular`, `Cursor`, `Engranaje`, `Moneda`, `Persona`, `Particulas`, `Contador`, `Curva`, `Archivo`, `VideoPropio`. Para lo que no exista, dibuja el SVG: una casa, una planta, un plato, una prenda. Un objeto dibujado para el tema vale más que un ícono.

Que la escena llene la caja. Un objeto protagonista ocupa al menos dos tercios del ancho.
