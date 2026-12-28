import assert from 'node:assert/strict';
import test from 'node:test';
import {revisarPlan} from '../scripts/validar.mjs';

const base = () => ({
  video: {archivo: 'video.mp4', duracion: 20, fps: 30, foco: {x: 0.5, y: 0.4}},
  salida: {ancho: 1080, alto: 1920},
  subtitulos: {activos: true},
  zonaLibre: {x: 90, y: 140, ancho: 900, alto: 240},
  camara: [],
  escenas: [],
  sonidos: [],
  musica: null,
});
const mundo = {existe: () => true, propia: () => false};
const palabras = [{texto: 'hola', desde: 0, hasta: 0.4}];
const titulo = (desde, hasta, extra = {}) => ({tipo: 'titulo', modo: 'encima', desde, hasta, props: {texto: 'Hola'}, ...extra});

test('un plan sano pasa sin errores', () => {
  const p = base();
  p.escenas = [titulo(0.1, 3), titulo(5, 8)];
  p.camara = [{desde: 3.2, hasta: 4.8, escala: 1.12}, {desde: 9, hasta: 13, escala: 1.1}, {desde: 14, hasta: 19, escala: 1.1}];
  const r = revisarPlan(p, palabras, mundo);
  assert.deepEqual(r.errores, []);
  assert.deepEqual(r.avisos, []);
});

test('dos escenas que se cruzan son un error', () => {
  const p = base();
  p.escenas = [titulo(1, 4), titulo(3, 6)];
  assert.match(revisarPlan(p, palabras, mundo).errores.join('\n'), /se cruzan/);
});

test('una escena que termina después del video es un error', () => {
  const p = base();
  p.escenas = [titulo(18, 25)];
  assert.match(revisarPlan(p, palabras, mundo).errores.join('\n'), /el video dura 20/);
});

test('falta una propiedad obligatoria', () => {
  const p = base();
  p.escenas = [{tipo: 'chat', modo: 'tarjeta', desde: 1, hasta: 5, props: {}}];
  assert.match(revisarPlan(p, palabras, mundo).errores.join('\n'), /falta props\.mensaje/);
});

test('un tipo desconocido solo pasa si está en propias', () => {
  const p = base();
  p.escenas = [{tipo: 'etiqueta', modo: 'encima', desde: 1, hasta: 4, props: {}}];
  assert.match(revisarPlan(p, palabras, mundo).errores.join('\n'), /no existe ni está en propias/);
  assert.deepEqual(revisarPlan(p, palabras, {...mundo, propia: (t) => t === 'etiqueta'}).errores, []);
});

test('el valor de un dato debe ser un número', () => {
  const p = base();
  p.escenas = [{tipo: 'dato', modo: 'pantalla', desde: 1, hasta: 4, props: {valor: '80%'}}];
  assert.match(revisarPlan(p, palabras, mundo).errores.join('\n'), /debe ser un número/);
});

test('un archivo que no existe es un error', () => {
  const p = base();
  p.escenas = [{tipo: 'media', modo: 'tarjeta', desde: 1, hasta: 4, props: {archivo: 'apoyo/no.png'}}];
  assert.match(revisarPlan(p, palabras, {...mundo, existe: () => false}).errores.join('\n'), /no existe apoyo\/no\.png/);
});

test('modo, sonido y escala fuera de lo permitido', () => {
  const p = base();
  p.escenas = [titulo(1, 4, {modo: 'flotando', sonido: 'trueno'})];
  p.camara = [{desde: 5, hasta: 7, escala: 2}];
  const e = revisarPlan(p, palabras, mundo).errores.join('\n');
  assert.match(e, /el modo debe ser/);
  assert.match(e, /no existe el sonido "trueno"/);
  assert.match(e, /la escala va de 1 a 1\.6/);
});

test('un punto de lista que aparece cuando la escena se va', () => {
  const p = base();
  p.escenas = [{tipo: 'lista', modo: 'pantalla', desde: 2, hasta: 6, props: {puntos: [{texto: 'Uno', en: 0.5}, {texto: 'Dos', en: 3.9}]}}];
  assert.match(revisarPlan(p, palabras, mundo).errores.join('\n'), /"Dos" aparece cuando la escena ya se va/);
});

test('avisa los tramos quietos, el exceso de pantalla completa y la falta de transcripción', () => {
  const p = base();
  p.escenas = [{tipo: 'lista', modo: 'pantalla', desde: 0, hasta: 10, props: {puntos: [{texto: 'Uno', en: 1}]}}];
  const a = revisarPlan(p, [], mundo).avisos.join('\n');
  assert.match(a, /no pasa nada/);
  assert.match(a, /no se ve en el 50%/);
  assert.match(a, /sin subtítulos/);
});
