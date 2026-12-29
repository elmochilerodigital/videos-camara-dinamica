import assert from 'node:assert/strict';
import test from 'node:test';
import {POR_SEGUNDO, cambio, quietos} from '../scripts/movimiento.mjs';

const lleno = (v) => Buffer.alloc(1000, v);
test('cambio mide la parte del cuadro que cambió', () => {
  const b = lleno(0); b.fill(200, 0, 250);
  assert.equal(cambio(lleno(0), b), 0.25);
});
test('una pantalla que entra y se congela falla; una que sigue viva pasa', () => {
  const congelada = Array.from({length: 40}, (_, i) => lleno(i < 8 ? i * 30 : 240));
  const viva = Array.from({length: 40}, (_, i) => lleno((i % 4) * 60 + (i % 7) * 5));
  const [q] = quietos(congelada, 0, 40 / POR_SEGUNDO);
  assert.ok(q && q.hasta - q.desde > 2);
  assert.deepEqual(quietos(viva, 0, 4), []);
});
