import {Easing, interpolate} from 'remotion';
import type {Paleta} from '../estilo';
import type {Caja, Marca, Modo} from '../tipos';

export type PropsEscena = {
  /** Segundos desde que empezó la escena. */
  t: number;
  duracion: number;
  caja: Caja;
  modo: Modo;
  colores: Paleta;
  marca: Marca;
};

/** 0 a 1 a partir de `en`, con un rebote leve. */
export const entra = (t: number, en: number, dura = 0.4) =>
  interpolate(t, [en, en + dura], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.2, 1.25, 0.4, 1),
  });

/**
 * Tamaño de letra para que el texto quepa en la caja sin partir palabras.
 * `factor` es el ancho medio de una letra respecto a su tamaño.
 */
export const ajustar = (
  texto: string,
  ancho: number,
  alto: number,
  {max = 170, min = 34, linea = 1.08, factor = 0.58} = {},
) => {
  const palabras = texto.split(/\s+/);
  for (let s = max; s > min; s -= 2) {
    let filas = 1;
    let usado = 0;
    let cabe = true;
    for (const p of palabras) {
      const w = p.length * s * factor;
      if (w > ancho) cabe = false;
      if (usado && usado + s * 0.3 + w > ancho) {
        filas++;
        usado = w;
      } else usado += (usado ? s * 0.3 : 0) + w;
    }
    if (cabe && filas * s * linea <= alto) return s;
  }
  return min;
};
