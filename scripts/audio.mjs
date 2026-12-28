import fs from 'node:fs';

/** Muestras de un WAV PCM de 16 bits, mono. */
export const leerWav = (archivo) => {
  const b = fs.readFileSync(archivo);
  let p = 12;
  let hz = 0;
  while (p + 8 <= b.length) {
    const id = b.toString('ascii', p, p + 4);
    const n = b.readUInt32LE(p + 4);
    if (id === 'fmt ') hz = b.readUInt32LE(p + 12);
    if (id === 'data') {
      const fin = Math.min(b.length, p + 8 + n);
      const x = new Float32Array((fin - p - 8) >> 1);
      for (let i = 0; i < x.length; i++) x[i] = b.readInt16LE(p + 8 + i * 2) / 32768;
      return {hz, x};
    }
    p += 8 + n + (n % 2);
  }
  throw new Error(`${archivo} no es un WAV válido`);
};

/** Pausas de más de `minimo` segundos, medidas contra el volumen de la voz. */
export const silencios = ({hz, x}, minimo = 0.7) => {
  const paso = Math.round(hz * 0.02);
  const db = [];
  for (let i = 0; i + paso <= x.length; i += paso) {
    let s = 0;
    for (let j = i; j < i + paso; j++) s += x[j] * x[j];
    db.push(10 * Math.log10(s / paso + 1e-10));
  }
  const orden = [...db].sort((a, b) => a - b);
  const voz = orden[Math.floor(orden.length * 0.9)] ?? -100;
  if (voz < -55) return [{desde: 0, hasta: x.length / hz}];
  const umbral = voz - 24;
  const pausas = [];
  let inicio = null;
  for (let i = 0; i <= db.length; i++) {
    const callado = i < db.length && db[i] < umbral;
    if (callado && inicio === null) inicio = i;
    if (!callado && inicio !== null) {
      if ((i - inicio) * 0.02 >= minimo) pausas.push({desde: +(inicio * 0.02).toFixed(2), hasta: +(i * 0.02).toFixed(2)});
      inicio = null;
    }
  }
  return pausas;
};

/**
 * Parte el audio en tramos de máximo `tope` segundos, cortando en el punto más
 * callado del final de cada tramo para no partir una palabra. El modelo de voz
 * oye 30 s por vez y sus tiempos por palabra solo son fiables tramo a tramo.
 */
export const tramos = ({hz, x}, tope = 28, margen = 8) => {
  const paso = Math.round(hz * 0.02);
  const total = x.length;
  const cortes = [0];
  while (total - cortes[cortes.length - 1] > tope * hz) {
    const inicio = cortes[cortes.length - 1];
    const fin = inicio + tope * hz;
    let mejor = fin;
    let menor = Infinity;
    for (let i = fin - margen * hz; i + paso <= fin; i += paso) {
      let s = 0;
      for (let j = i; j < i + paso; j++) s += x[j] * x[j];
      if (s < menor) {
        menor = s;
        mejor = i + (paso >> 1);
      }
    }
    cortes.push(mejor);
  }
  return cortes.map((desde, i) => ({desde, hasta: cortes[i + 1] ?? total}));
};
