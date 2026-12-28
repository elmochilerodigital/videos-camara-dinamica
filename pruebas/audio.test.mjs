import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {leerWav, silencios, tramos} from '../scripts/audio.mjs';

const HZ = 16000;
/** Voz falsa: un tono donde se habla y nada donde se calla. */
const audio = (segundos, callados = []) => {
  const x = new Float32Array(Math.round(segundos * HZ));
  for (let i = 0; i < x.length; i++) {
    const t = i / HZ;
    x[i] = callados.some(([a, b]) => t >= a && t < b) ? 0 : 0.4 * Math.sin(2 * Math.PI * 220 * t);
  }
  return {hz: HZ, x};
};

test('un video sin pausas no tiene silencios', () => {
  assert.deepEqual(silencios(audio(10)), []);
});

test('encuentra una pausa larga y dice dónde', () => {
  const [p, ...resto] = silencios(audio(10, [[4, 5.5]]));
  assert.equal(resto.length, 0);
  assert.ok(Math.abs(p.desde - 4) < 0.05 && Math.abs(p.hasta - 5.5) < 0.05);
});

test('una pausa corta no cuenta', () => {
  assert.deepEqual(silencios(audio(10, [[4, 4.4]])), []);
});

test('un audio mudo es un solo silencio', () => {
  assert.deepEqual(silencios(audio(3, [[0, 3]])), [{desde: 0, hasta: 3}]);
});

test('un audio corto va en un solo tramo', () => {
  const a = audio(20);
  assert.deepEqual(tramos(a), [{desde: 0, hasta: a.x.length}]);
});

test('un audio largo se parte en tramos de máximo 28 s, sin huecos, cortando en lo callado', () => {
  const a = audio(70, [[25, 25.3], [50, 50.3]]);
  const t = tramos(a);
  assert.equal(t[0].desde, 0);
  assert.equal(t.at(-1).hasta, a.x.length);
  t.forEach((x, i) => {
    assert.ok(x.hasta - x.desde <= 28 * HZ);
    if (i) assert.equal(x.desde, t[i - 1].hasta);
  });
  assert.ok(Math.abs(t[0].hasta / HZ - 25.15) < 0.2);
  assert.ok(Math.abs(t[1].hasta / HZ - 50.15) < 0.2);
});

test('lee un WAV de 16 bits', () => {
  const muestras = Int16Array.from([0, 16384, -16384, 32767]);
  const b = Buffer.alloc(44 + muestras.length * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(36 + muestras.length * 2, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(HZ, 24);
  b.writeUInt32LE(HZ * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(muestras.length * 2, 40);
  muestras.forEach((m, i) => b.writeInt16LE(m, 44 + i * 2));
  const archivo = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'wav-')), 'a.wav');
  fs.writeFileSync(archivo, b);
  const {hz, x} = leerWav(archivo);
  assert.equal(hz, HZ);
  assert.deepEqual([...x].map((v) => +v.toFixed(2)), [0, 0.5, -0.5, 1]);
});
