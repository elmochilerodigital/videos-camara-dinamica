import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

// Se toma la función del archivo tal cual; quitarle los tipos no necesita Remotion.
const fuente = fs.readFileSync(path.join(import.meta.dirname, '../plantilla/src/Subtitulos.tsx'), 'utf8');
const trozo = fuente.slice(fuente.indexOf('const CONECTORES'), fuente.indexOf('/** Ventanas en que'));
const js = trozo
  .replace(/export type Bloque[^\n]*\n/, '')
  .replace('(lista: Palabra[], maxLetras = 19, maxPalabras = 4): Bloque[]', '(lista, maxLetras = 19, maxPalabras = 4)')
  .replace(/\(p: string\)/g, '(p)').replace(/\(f: Bloque\)/g, '(f)')
  .replace(/: \{costo: number; desde: number\}\[\]/, '').replace(/: Bloque\[\]/g, '')
  .replace('export const bloques', 'const bloques');
const bloques = new Function(`${js}; return bloques;`)();
const partir = (texto) => bloques(texto.split(' ').map((t, i) => ({texto: t, desde: i * 0.3, hasta: i * 0.3 + 0.3}))).map((b) => b.map((x) => x.p.texto).join(' '));

test('un renglón no junta dos ideas', () => {
  const r = partir('si era la talla correcta, y por eso se fue justo antes de pagar.');
  assert.ok(r.some((x) => x.endsWith('correcta,')), r.join(' / '));
  assert.ok(!r.some((x) => /correcta, y/.test(x)));
});
test('no termina en conector ni se pasa de largo, y no pierde palabras', () => {
  const texto = 'No pierdes ventas en tu tienda online por el precio, las pierdes por dudas sin resolver.';
  const r = partir(texto);
  assert.equal(r.join(' '), texto);
  for (const x of r) {
    assert.ok(x.replace(/[.,]/g, '').length <= 19, x);
    assert.doesNotMatch(x, / (en|tu|por|el|las|de|a)$/);
  }
});
