import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

// La casa de pruebas se fija antes de cargar los scripts: nada toca ~/.creando-skills.
const casa = fs.mkdtempSync(path.join(os.tmpdir(), 'creando-skills-'));
process.env.CREANDO_SKILLS_HOME = casa;
const M = await import('../scripts/marcas.mjs');
const {ordenar} = await import('../scripts/proyecto.mjs');
const {slug} = await import('../scripts/comun.mjs');

const callado = (f) => {
  const original = console.log;
  console.log = () => {};
  try {
    return f();
  } finally {
    console.log = original;
  }
};
const marca = (n) => JSON.parse(fs.readFileSync(path.join(casa, 'marcas', n, 'marca.json'), 'utf8'));

test('sin marcas, resolver pide crear una', () => {
  assert.throws(() => M.resolver(), /Todavía no hay ninguna marca/);
});

test('crear guarda los colores y con una sola marca se usa esa', () => {
  callado(() => M.crear('Café Ñandú', {principal: '#ff5a36', fondo: 'claro'}));
  assert.deepEqual(M.listar(), ['cafe-nandu']);
  assert.equal(M.resolver(), 'cafe-nandu');
  assert.equal(marca('cafe-nandu').colores.principal, '#ff5a36');
});

test('crear sobre una marca que existe cambia solo lo que llega', () => {
  callado(() => M.crear('Café Ñandú', {acento: '#00ff88'}));
  const m = marca('cafe-nandu');
  assert.equal(m.colores.principal, '#ff5a36');
  assert.equal(m.colores.acento, '#00ff88');
});

test('sin saber el fondo de la marca, no la crea', () => {
  assert.throws(() => M.crear('Otra', {}), /Falta --fondo/);
});

test('un color mal escrito se rechaza', () => {
  assert.throws(() => M.crear('Otra', {principal: 'rojo'}), /debe ser como #1a2b3c/);
});

test('con varias marcas y sin nombre, no adivina', () => {
  callado(() => M.crear('Segunda', {fondo: 'oscuro'}));
  assert.throws(() => M.resolver(), /Hay varias marcas/);
  assert.equal(M.resolver('Segunda'), 'segunda');
  assert.throws(() => M.resolver('Tercera'), /No existe la marca/);
});

test('una corrección va a su marca, no se repite, y la general va aparte', () => {
  callado(() => {
    M.corregir('segunda', 'Subtítulos   más grandes');
    M.corregir('segunda', 'Subtítulos más grandes');
    M.corregir(undefined, 'Sin música', {general: true});
  });
  const propias = fs.readFileSync(path.join(casa, 'marcas', 'segunda', 'correcciones.md'), 'utf8');
  assert.equal(propias.match(/Subtítulos más grandes/g).length, 1);
  assert.doesNotMatch(fs.readFileSync(path.join(casa, 'marcas', 'cafe-nandu', 'correcciones.md'), 'utf8'), /Subtítulos/);
  assert.match(fs.readFileSync(path.join(casa, 'correcciones-generales.md'), 'utf8'), /Sin música/);
});

test('los referentes salen del más nuevo al más viejo', () => {
  for (const [n, fecha] of [['a', '2026-01-01T00:00:00.000Z'], ['b', '2026-03-01T00:00:00.000Z'], ['c', '2026-02-01T00:00:00.000Z']]) {
    const dir = path.join(casa, 'marcas', 'segunda', 'referentes', n);
    fs.mkdirSync(dir, {recursive: true});
    fs.writeFileSync(path.join(dir, 'ficha.json'), JSON.stringify({proyecto: n, aprobado: fecha}));
  }
  assert.deepEqual(M.referentes('segunda').map((r) => r.ficha.proyecto), ['b', 'c', 'a']);
});

test('el peso de una fuente sale del nombre del archivo', () => {
  assert.equal(M.pesoDe('Marca-SemiBold.ttf'), '600');
  assert.equal(M.pesoDe('Marca-ExtraBold.otf'), '800');
  assert.equal(M.pesoDe('Marca-Regular.woff2'), '400');
  assert.equal(M.pesoDe('Marca[wght].ttf'), '100 900');
});

test('slug quita tildes y espacios', () => {
  assert.equal(slug('Mi Vídeo ñ 2'), 'mi-video-n-2');
  assert.throws(() => slug('¡¡!!'), /no sirve como nombre/);
});

test('las palabras quedan en orden y ninguna pisa a la siguiente', () => {
  const r = ordenar([{texto: 'dos', desde: 1, hasta: 3}, {texto: 'uno', desde: 0, hasta: 0.5}, {texto: 'tres', desde: 2, hasta: 2.4}, {texto: '', desde: 2.5, hasta: 3}, {texto: 'fuera', desde: 30, hasta: 31}], 10);
  assert.deepEqual(r, [{texto: 'uno', desde: 0, hasta: 0.5}, {texto: 'dos', desde: 1, hasta: 2}, {texto: 'tres', desde: 2, hasta: 2.4}]);
});
