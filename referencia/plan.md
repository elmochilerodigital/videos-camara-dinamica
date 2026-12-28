# El plan

`src/plan.json` dice todo lo que pasa en el video. Los tiempos van en segundos del video original. La forma completa está en `src/tipos.ts`.

`preparar` deja el plan armado con el video, la marca y, si hay un video aprobado, sus subtítulos. Tú llenas `video.foco`, `zonaLibre`, `subtitulos`, `camara`, `escenas` y `sonidos`.

```json
{
  "video": {"archivo": "video.mp4", "duracion": 57.27, "fps": 30, "foco": {"x": 0.5, "y": 0.42}},
  "salida": {"ancho": 1080, "alto": 1920},
  "marca": {},
  "subtitulos": {"activos": true, "y": 0.68, "tamano": 0.062, "estilo": "resaltado", "mayusculas": false},
  "zonaLibre": {"x": 90, "y": 140, "ancho": 900, "alto": 240},
  "camara": [],
  "escenas": [],
  "sonidos": [],
  "musica": null
}
```

No toques `video.archivo`, `video.duracion`, `video.fps`, `salida` ni `marca`: los pone `preparar`.

## Encuadre

* `video.foco`: el centro de la cara, en fracciones del cuadro. Hacia ahí hace zoom la cámara.
* `zonaLibre`: en pixeles, el espacio sobre la cabeza donde van las escenas `encima`.
* `subtitulos.y`: fracción del alto donde empieza el texto. Debajo de la barbilla.
* `subtitulos.tamano`: fracción del ancho. Entre 0,05 y 0,075.
* `subtitulos.estilo`: `limpio` o `resaltado`.

## Cámara

```json
{"desde": 18.0, "hasta": 21.4, "escala": 1.12, "tipo": "suave"}
{"desde": 29.2, "hasta": 35.7, "escala": 1.14, "tipo": "empuje"}
{"desde": 44.5, "hasta": 45.9, "escala": 1.15, "tipo": "corte", "sonido": "impacto"}
```

`escala` va de 1 a 1,6. `tipo` es `suave` (por defecto), `empuje` o `corte`. Dos movimientos no se pueden cruzar. Un movimiento no suena salvo que le pongas `sonido`.

## Escenas

Toda escena lleva esto:

```json
{"tipo": "titulo", "modo": "encima", "desde": 0.1, "hasta": 3.4, "props": {}}
```

Y puede llevar:

* `zona`: una caja en pixeles, si no sirve la del modo.
* `fondo`: `oscuro` (por defecto), `claro` o `marca`. Solo cuenta en `tarjeta` y `pantalla`.
* `subtitulos`: `false` para apagarlos durante la escena, `true` para forzarlos.
* `sonido`: `whoosh`, `pop`, `tic`, `impacto`, `teclas`, `brillo`, o `false`.

Dos escenas no se pueden cruzar. Dos escenas pegadas (una termina donde empieza la otra) no muestran a la persona entre las dos.

### titulo

Texto grande que entra palabra por palabra.

```json
{"tipo": "titulo", "modo": "encima", "desde": 0.1, "hasta": 3.4,
 "props": {"texto": "3 códigos de Claude", "resalta": ["Claude"], "apoyo": "para entender a tu cliente"}}
```

* `texto` (obligatorio).
* `resalta`: palabras que van con el color de la marca.
* `apoyo`: una línea más pequeña debajo.
* `tiempos`: segundo en que entra cada palabra, contado desde el inicio de la escena, para que caigan con la voz.

### dato

Una cifra que cuenta hasta su valor.

```json
{"tipo": "dato", "modo": "pantalla", "desde": 12.0, "hasta": 15.5,
 "props": {"valor": 80, "despues": "%", "texto": "termina el video"}}
```

* `valor` (obligatorio, número).
* `antes` y `despues`: lo que acompaña a la cifra (`"$"`, `"%"`, `" h"`).
* `desde`: desde qué número cuenta. `decimales`: cuántos muestra.
* `texto`: la frase corta de abajo.

### lista

Puntos que aparecen uno a uno. Máximo cinco.

```json
{"tipo": "lista", "modo": "pantalla", "desde": 11.0, "hasta": 17.9,
 "props": {"titulo": "Tu cliente, en un dashboard", "numerada": false,
           "puntos": [{"texto": "Sus dolores", "en": 0.7},
                      {"texto": "Sus preguntas más frecuentes", "en": 2.2},
                      {"texto": "Sus objeciones", "en": 3.9}]}}
```

* `puntos` (obligatorio). `en` es el segundo en que aparece cada uno, contado desde el inicio de la escena.
* `titulo`: opcional. `numerada`: números en vez de chulos.

### chat

Una ventana donde se teclea un mensaje y, si hay, aparece la respuesta.

```json
{"tipo": "chat", "modo": "tarjeta", "desde": 22.2, "hasta": 29.0,
 "props": {"titulo": "Código 2", "mensaje": "/schedule Todos los lunes revisa los canales de YouTube de mi industria.",
           "respuesta": "Listo. Cada lunes te dejo las ideas."}}
```

* `mensaje` (obligatorio). `respuesta`: opcional.
* `titulo`: el nombre de la ventana. `segundosEscribiendo`: cuánto tarda en teclearse.

### comparacion

Dos bloques, uno encima del otro. El segundo va con el color de la marca.

```json
{"tipo": "comparacion", "modo": "pantalla", "desde": 45.9, "hasta": 52.8,
 "props": {"antes": {"titulo": "Antes", "texto": "4 horas editando", "en": 0.2},
           "despues": {"titulo": "Ahora", "texto": "10 minutos", "en": 2.0}}}
```

* `antes` y `despues` (obligatorios), cada uno con `titulo`, `texto` y, opcional, `en`.

### media

Una imagen o un video del material de apoyo. El nombre del archivo es el que mostró `preparar`.

```json
{"tipo": "media", "modo": "tarjeta", "desde": 30.0, "hasta": 34.0,
 "props": {"archivo": "apoyo/captura-pantalla.png", "pie": "Así se ve el tablero"}}
```

* `archivo` (obligatorio).
* `pie`: texto debajo.
* `completa`: llena toda la pantalla. Solo con modo `pantalla`.
* `empiezaEn`: si es un video, desde qué segundo arranca. Va sin sonido.

### logo

El cierre: el logo de la marca, o su nombre si no hay logo, y el llamado a la acción.

```json
{"tipo": "logo", "modo": "pantalla", "desde": 55.2, "hasta": 57.26,
 "props": {"texto": "Comenta MARKETING y te paso el PDF"}}
```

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

Cuando ninguna escena cuenta la idea, escribe una en `src/escenas/propias.tsx` y regístrala en `PROPIAS`. Se usa en el plan con su nombre.

```tsx
import type {ComponentType} from 'react';
import {pila} from '../estilo';
import {entra, type PropsEscena} from './comun';

const Etiqueta = ({texto, t, colores, marca}: PropsEscena & {texto: string}) => {
  const e = entra(t, 0.1);
  return (
    <div style={{alignSelf: 'center', padding: '20px 44px', borderRadius: 999, backgroundColor: colores.acento,
                 color: colores.sobreAcento, fontFamily: pila(marca.fuentes.titulo), fontWeight: 800, fontSize: 72,
                 transform: `scale(${e})`}}>
      {texto}
    </div>
  );
};

export const PROPIAS: Record<string, ComponentType<any>> = {etiqueta: Etiqueta};
```

Cada escena recibe, además de sus `props`:

* `t`: segundos desde que empezó la escena. Toda animación sale de `t`; nunca uses relojes ni animaciones de CSS.
* `duracion`, `caja` (el espacio que tiene, en pixeles), `modo`.
* `colores`: `fondo`, `texto`, `acento` y `sobreAcento`, ya escogidos para que se lean.
* `marca`: colores, fuentes y logo.

`entra(t, en)` da un valor de 0 a 1 con un rebote leve. `ajustar(texto, ancho, alto)` da el tamaño de letra para que un texto quepa.
