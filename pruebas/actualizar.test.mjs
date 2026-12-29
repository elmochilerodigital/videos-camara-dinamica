import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {actualizar} from '../scripts/actualizar.mjs';

const base = fs.mkdtempSync(path.join(os.tmpdir(), 'actualizar-'));
const autor = path.join(base, 'autor');
const git = (dir, ...a) => execFileSync('git', ['-C', dir, '-c', 'user.name=a', '-c', 'user.email=a@a.a', ...a], {stdio: 'pipe'});
const publicar = (texto) => {
  fs.writeFileSync(path.join(autor, 'SKILL.md'), texto);
  git(autor, 'add', '.');
  git(autor, 'commit', '-qm', texto);
};
const clonar = (n) => {
  git(base, 'clone', '-q', autor, path.join(base, n));
  return path.join(base, n);
};
const lee = (d) => fs.readFileSync(path.join(d, 'SKILL.md'), 'utf8');
fs.mkdirSync(autor);
git(autor, 'init', '-q');
publicar('uno');

test('trae la versión nueva y después no hace nada', () => {
  const d = clonar('persona');
  assert.equal(actualizar(d), 'igual');
  publicar('dos');
  assert.equal(actualizar(d), 'nueva');
  assert.equal(lee(d), 'dos');
  assert.equal(actualizar(d), 'igual');
});
test('no pisa lo que la persona cambió', () => {
  const d = clonar('curiosa');
  fs.writeFileSync(path.join(d, 'SKILL.md'), 'lo mío');
  publicar('tres');
  assert.equal(actualizar(d), 'cambios');
  assert.equal(lee(d), 'lo mío');
});
test('sin conexión o sin git sigue con lo que hay', () => {
  const d = clonar('sola');
  git(d, 'remote', 'set-url', 'origin', path.join(base, 'no-existe'));
  assert.equal(actualizar(d), 'nada');
  const suelta = path.join(d, 'copia');
  fs.mkdirSync(suelta);
  assert.equal(actualizar(suelta), 'nada');
});
