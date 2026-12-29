import assert from 'node:assert/strict';
import test from 'node:test';
import {eventos, minimoDeLectura, revisarPlan} from '../scripts/validar.mjs';

const base = (extra = {}) => ({
  video: {archivo: 'video.mp4', silueta: 'silueta.mp4', duracion: 12, fps: 30, foco: {x: 0.5, y: 0.4}},
  cabeza: {arriba: 0.27, hombros: 0.55, izquierda: 0.3, derecha: 0.7},
  salida: {ancho: 1080, alto: 1920},
  subtitulos: {activos: true},
  zooms: [], escenas: [], sonidos: [], musica: null, ...extra,
});
const mundo = {existe: () => true, propia: (t) => t.startsWith('mi-')};
const palabras = [{texto: 'hola', desde: 0, hasta: 0.4}];
const E = (tipo, modo, desde, hasta, x = {}) => ({tipo, modo, desde, hasta, frase: 'a', imagen: 'b', props: {}, ...x});
const errores = (escenas, x = {}, m = mundo) => revisarPlan(base({escenas, ...x}), palabras, m).errores.join('\n');
const avisos = (escenas, w = palabras) => revisarPlan(base({escenas}), w, mundo).avisos.join('\n');

test('un plan sano pasa sin errores ni avisos', () => {
  const p = base({escenas: [E('mi-lupa', 'detras', 0.5, 2.5), E('mi-casa', 'pantalla', 4, 7), E('boton', 'banda', 10, 12, {props: {texto: 'Agenda'}})], zooms: [{desde: 8.2, hasta: 9}]});
  assert.deepEqual(revisarPlan(p, palabras, mundo), {errores: [], avisos: []});
});
test('toda escena dice qué frase cuenta y con qué imagen', () => {
  assert.match(errores([E('mi-casa', 'pantalla', 1, 4, {imagen: ''})]), /falta "frase"/);
});
test('repetir una escena es error, salvo una serie', () => {
  const dos = (x) => errores([E('mi-casa', 'pantalla', 1, 3, x), E('mi-casa', 'pantalla', 6, 8, x)]);
  assert.match(dos({}), /aparece 2 veces/);
  assert.doesNotMatch(dos({serie: true}), /veces/);
});
test('sin escenas hechas para el video no pasa', () => {
  assert.match(errores([E('palabra', 'detras', 1, 3, {props: {texto: 'Hola'}})]), /mínimo 1/);
});
test('palabra gigante y letrero a la vez es error', () => {
  assert.match(errores([E('palabra', 'detras', 1, 3, {props: {texto: 'Uno'}}), E('letrero', 'banda', 1.5, 3, {props: {texto: 'Dos'}})]), /Un solo mensaje/);
});
test('más de 6 s sin cambios es error y más de 4 avisa', () => {
  assert.match(errores([E('mi-a', 'detras', 0.5, 2)]), /no aguanta más de 6 s/);
  assert.match(avisos([E('mi-a', 'detras', 2, 3), E('mi-b', 'detras', 8, 9)]), /cambio cada 2 s/);
});
test('un texto que no alcanza a leerse es error', () => {
  assert.equal(minimoDeLectura(1), 1.2);
  assert.match(errores([E('letrero', 'banda', 1, 2.2, {props: {texto: 'uno dos tres cuatro cinco'}})]), /necesitan 1\.9 s/);
});
test('el remate se alcanza a ver, sobre todo el último', () => {
  assert.match(errores([E('mi-a', 'pantalla', 10.8, 12, {momentos: [0.7]})]), /remate solo 0\.5 s y necesita 1\.2/);
  assert.match(errores([E('mi-a', 'pantalla', 3, 5, {momentos: [1.7]})]), /necesita 0\.6/);
  assert.doesNotMatch(errores([E('mi-a', 'pantalla', 10, 12, {momentos: [0.7]})]), /remate/);
});
test('un zoom no arranca al volver de un motion ni debajo de uno', () => {
  const con = (desde) => errores([E('mi-a', 'pantalla', 3, 5)], {zooms: [{desde, hasta: desde + 1}]});
  assert.match(con(5.1), /salto/);
  assert.match(con(4), /tapa a la persona/);
  assert.doesNotMatch(con(6), /Zoom/);
});
test('la silueta no pasa del 25% del video', () => {
  const p = (a, b) => errores([E('mi-a', 'detras', 1, a), E('mi-b', 'detras', 6, b)]);
  assert.doesNotMatch(p(2.5, 7.5), /tope es 25%/);
  assert.match(p(3, 7.5), /el 29\.2% del video y el tope es 25%/);
});
test('tipos, modos, archivos, tiempos, y sonidos que no existen', () => {
  assert.match(errores([E('monedas', 'detras', 1, 3)]), /ni está en propias/);
  assert.match(errores([E('logo', 'detras', 1, 3)]), /va en modo pantalla/);
  assert.match(errores([E('media', 'pantalla', 1, 3)]), /falta props\.archivo/);
  assert.match(errores([E('media', 'pantalla', 1, 3, {props: {archivo: 'apoyo/no.png'}})], {}, {...mundo, existe: () => false}), /no existe apoyo\/no\.png/);
  assert.match(errores([E('mi-a', 'detras', 10, 20)]), /el video dura 12/);
  assert.match(errores([E('mi-a', 'detras', 1, 3, {sonido: 'trueno'})]), /no existe el sonido/);
});
test('avisa si abre con motion, abusa de la pantalla, no cierra o faltan subtítulos', () => {
  assert.match(avisos([E('mi-a', 'pantalla', 0, 6)]), /abre con la persona/);
  assert.match(avisos([E('mi-a', 'pantalla', 0, 6)]), /no se ve en el 50%/);
  assert.match(avisos([E('mi-a', 'detras', 1, 3)]), /llamado a la acción/);
  assert.match(avisos([], []), /sin subtítulos/);
});
test('los eventos cuentan entradas, salidas y momentos', () => {
  assert.deepEqual(eventos(base({escenas: [E('mi-a', 'detras', 1, 3, {momentos: [1]})]})), [0, 1, 2, 3, 12]);
});
