import {Easing, interpolate, random} from 'remotion';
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
  /** Dónde está la persona, en píxeles del lienzo. */
  cabeza: {arriba: number; hombros: number; izquierda: number; derecha: number};
  /** El video de la persona y el segundo en que empieza la escena, para VideoPropio. */
  video: {archivo: string; desde: number};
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

const limite = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Va de 0 a 1 entre dos momentos, sin rebote. Para recorridos, dibujos y barras. */
export const tramo = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...limite, easing: Easing.inOut(Easing.cubic)});
/** Lo mismo a velocidad pareja. Para scroll, giros y conteos. */
export const parejo = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], limite);
/** Sube a 1 y vuelve a 0: el énfasis que cae en la palabra. */
export const golpe = (t: number, en: number, dura = 0.35) => (t < en || t > en + dura ? 0 : Math.sin(((t - en) / dura) * Math.PI));
/** De -1 a 1 sin parar: lo que ya entró sigue vivo. `fase` para que no se muevan todos iguales. */
export const vaiven = (t: number, periodo = 2.4, fase = 0) => Math.sin(((t / periodo) + fase) * Math.PI * 2);
/** Sacudida que se apaga sola. */
export const sacude = (t: number, en: number, fuerza = 14) => (t < en || t > en + 0.4 ? 0 : Math.sin((t - en) * 70) * fuerza * (1 - (t - en) / 0.4));

/** Reparte n puntos a los dos lados de la cabeza. Para escenas `detras`. */
export const flancos = (n: number, {caja, cabeza}: Pick<PropsEscena, 'caja' | 'cabeza'>, semilla = 'a') => {
  const izq = cabeza.izquierda - caja.x;
  const der = cabeza.derecha - caja.x;
  const filas = Math.ceil(n / 2);
  return Array.from({length: n}, (_, i) => {
    const lado = i % 2;
    const ancho = lado ? caja.ancho - der : izq;
    return {
      x: (lado ? der : 0) + ancho * (0.3 + 0.4 * random(`${semilla}x${i}`)),
      y: caja.alto * ((Math.floor(i / 2) + 0.5) / filas) + caja.alto * 0.08 * (random(`${semilla}y${i}`) - 0.5),
      giro: (random(`${semilla}g${i}`) - 0.5) * 16,
    };
  });
};
