// Mide en el video ya armado si las cosas se mueven de verdad. El plan puede
// decir que una escena es dinámica; esto mira los píxeles.
import path from 'node:path';
import {createRequire} from 'node:module';
import {MOTOR} from './comun.mjs';
import {FIN, lanzar} from './silueta.mjs';

const W = 108;
const H = 192;
export const POR_SEGUNDO = 10;
export const cargarSharp = () => createRequire(createRequire(path.join(MOTOR, 'package.json')).resolve('@huggingface/transformers'))('sharp');

/** Lee el video en miniatura: un cuadro en grises cada décima de segundo. */
export const miniaturas = async (video) => {
  const sharp = cargarSharp();
  const lee = lanzar(['-i', video, '-an', '-vf', `scale=${W}:${H}`, '-r', String(POR_SEGUNDO), '-f', 'image2pipe', '-c:v', 'mjpeg', '-q:v', '2', 'pipe:1'], ['ignore', 'pipe', 'inherit']);
  const salida = [];
  let resto = Buffer.alloc(0);
  for await (const trozo of lee.stdout) {
    resto = Buffer.concat([resto, trozo]);
    for (let c = resto.indexOf(FIN); c >= 0; c = resto.indexOf(FIN)) {
      salida.push(await sharp(resto.subarray(0, c + 2)).greyscale().raw().toBuffer());
      resto = resto.subarray(c + 2);
    }
  }
  return salida;
};

/** Parte del cuadro (0 a 1) que cambió entre dos miniaturas. */
export const cambio = (a, b, umbral = 14) => {
  let n = 0;
  for (let i = 0; i < a.length; i++) if (Math.abs(a[i] - b[i]) > umbral) n++;
  return n / a.length;
};

export const QUIETO = 0.012;
/** Tramos de una escena en que casi nada se mueve. Compara cada momento con el de medio segundo después. */
export const quietos = (cuadros, desde, hasta, minimo = 1.5) => {
  const paso = POR_SEGUNDO / 2;
  const salida = [];
  let inicio = null;
  const fin = Math.min(cuadros.length - 1, Math.floor(hasta * POR_SEGUNDO) - 1);
  for (let i = Math.ceil(desde * POR_SEGUNDO) + 1; i + paso <= fin; i++) {
    const quieto = cambio(cuadros[i], cuadros[i + paso]) < QUIETO;
    if (quieto && inicio === null) inicio = i;
    if (inicio !== null && (!quieto || i + paso === fin)) {
      const largo = (i + paso - inicio) / POR_SEGUNDO;
      if (largo >= minimo) salida.push({desde: inicio / POR_SEGUNDO, hasta: (i + paso) / POR_SEGUNDO});
      inicio = null;
    }
  }
  return salida;
};
