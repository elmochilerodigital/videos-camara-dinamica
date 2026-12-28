// Genera los efectos de sonido de la plantilla. Son sintéticos y propios: no
// llevan licencia de nadie. Solo se corre si se quieren cambiar.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HZ = 44100;
const destino = path.join(path.dirname(fileURLToPath(import.meta.url)), '../plantilla/public/sonidos');
let semilla = 7;
const ruido = () => {
  semilla = (semilla * 16807) % 2147483647;
  return (semilla / 2147483647) * 2 - 1;
};

const guardar = (nombre, segundos, f) => {
  const n = Math.floor(segundos * HZ);
  const x = Float64Array.from({length: n}, (_, i) => f(i / HZ, i));
  const pico = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(HZ, 24); b.writeUInt32LE(HZ * 2, 28); b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round((v / pico) * 0.9 * 32767), 44 + i * 2));
  fs.writeFileSync(path.join(destino, `${nombre}.wav`), b);
};

let g1 = 0, g2 = 0;
guardar('whoosh', 0.45, (t) => {
  const forma = Math.sin(Math.PI * Math.min(1, t / 0.45)) ** 2;
  const corte = 0.03 + 0.22 * forma;
  g1 += corte * (ruido() - g1);
  g2 += corte * (g1 - g2);
  return g2 * forma;
});
guardar('pop', 0.12, (t) => Math.sin(2 * Math.PI * (320 * t + 1900 * t * t)) * Math.exp(-t * 38) * Math.min(1, t * 900));
guardar('tic', 0.05, (t) => Math.sin(2 * Math.PI * 2100 * t) * Math.exp(-t * 130) * Math.min(1, t * 3000));
guardar('impacto', 0.7, (t) => Math.sin(2 * Math.PI * (48 * t + 7 * (1 - Math.exp(-t * 16)))) * Math.exp(-t * 6.5) + 0.2 * ruido() * Math.exp(-t * 70));
const teclas = [];
for (let k = 0.02, i = 0; k < 1.3; k += 0.075 + 0.03 * Math.abs(Math.sin(i * 2.3)), i++) teclas.push([k, 0.6 + 0.4 * Math.abs(Math.sin(i * 1.7))]);
guardar('teclas', 1.4, (t) => teclas.reduce((s, [k, v]) => {
  const d = t - k;
  return d < 0 || d > 0.05 ? s : s + v * (ruido() * Math.exp(-d * 260) + 0.4 * Math.sin(2 * Math.PI * 900 * d) * Math.exp(-d * 160));
}, 0));
guardar('brillo', 0.9, (t) => [1319, 1661, 1976].reduce((s, f, i) => {
  const d = t - i * 0.07;
  return d < 0 ? s : s + Math.sin(2 * Math.PI * f * d) * Math.exp(-d * 6) * Math.min(1, d * 300);
}, 0));
