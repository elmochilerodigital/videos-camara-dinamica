import assert from 'node:assert/strict';
import test from 'node:test';
import {medirMascara, resumir, tamanoDeMascara, tamanoDeTrabajo} from '../scripts/silueta.mjs';

test('el modelo recibe múltiplos de 32 y la máscara conserva la proporción del video', () => {
  const t = tamanoDeTrabajo(1080, 1920);
  assert.equal(t.w % 32 + t.h % 32, 0);
  assert.deepEqual(tamanoDeMascara(1080, 1920), {w: 432, h: 768});
  assert.deepEqual(tamanoDeMascara(1920, 1080), {w: 768, h: 432});
});
test('encuentra la cabeza y no la confunde con los hombros', () => {
  const w = 100, h = 200, m = new Uint8Array(w * h);
  for (let y = 50; y < h; y++) for (let x = 0; x < w; x++) if (y >= 110 ? x >= 5 && x < 95 : x >= 35 && x < 65) m[y * w + x] = 255;
  assert.deepEqual(medirMascara(m, w, h), {arriba: 0.25, hombros: 0.55, izquierda: 0.35, derecha: 0.65});
});
test('un gesto suelto no agranda la cabeza', () => {
  const normal = {arriba: 0.27, hombros: 0.55, izquierda: 0.3, derecha: 0.7};
  const r = resumir([...Array(9).fill(normal), {...normal, izquierda: 0, derecha: 1, arriba: 0}]);
  assert.deepEqual(r, normal);
});
