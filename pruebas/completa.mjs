// Prueba de punta a punta: instala, prepara, transcribe, arma y exporta un video
// corto con una persona dibujada. Uso: node pruebas/completa.mjs <voz.wav>
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const voz = path.resolve(process.argv[2]);
const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'cámara completa '));
process.env.CREANDO_SKILLS_HOME ??= path.join(raiz, 'casa');
const {ffmpeg, MOTOR} = await import('../scripts/comun.mjs');
const {cargarSharp} = await import('../scripts/movimiento.mjs');
const CLI = path.join(import.meta.dirname, '..', 'scripts', 'camara.mjs');

const corre = (...args) => {
  console.log(`\n> ${args.join(' ')}`);
  const r = spawnSync(process.execPath, [CLI, ...args], {encoding: 'utf8', maxBuffer: 1 << 28});
  console.log((r.stdout + r.stderr).split('\n').filter((l) => !/webpack/.test(l)).slice(-12).join('\n'));
  assert.equal(r.status, 0, `falló: ${args[0]}`);
  return r.stdout;
};

corre('revisar', '--instalar');
// La carpeta lleva espacios y tildes a propósito: así son las de la gente.
const madre = path.join(raiz, 'Mi vídeo de prueba');
fs.mkdirSync(path.join(madre, 'marca'), {recursive: true});
const persona = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><rect width="1080" height="1920" fill="#9fb8c8"/><path d="M130 1920C130 1330 340 1180 540 1180S950 1330 950 1920Z" fill="#30364a"/><rect x="455" y="980" width="170" height="260" rx="70" fill="#d79f7c"/><ellipse cx="540" cy="800" rx="200" ry="265" fill="#e8b48f"/><path d="M335 780C310 480 770 480 745 780C700 640 420 640 335 780Z" fill="#33231a"/><circle cx="465" cy="800" r="20" fill="#222"/><circle cx="615" cy="800" r="20" fill="#222"/><path d="M460 930Q540 990 620 930" stroke="#8b3a34" stroke-width="16" fill="none"/></svg>`;
const foto = path.join(raiz, 'persona.png');
fs.writeFileSync(foto, await cargarSharp()(Buffer.from(persona)).png().toBuffer());
ffmpeg(['-loop', '1', '-framerate', '30', '-i', foto, '-i', voz, '-t', '9', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', path.join(madre, 'vídeo.mp4')]);

corre('explorar', madre);
corre('marca', 'crear', 'Prueba', '--principal', '#1f7a4d', '--acento', '#ff7a59', '--oscuro', '#12291f', '--claro', '#fbf3e4', '--fondo', 'claro');
corre('marca', 'fuente', 'Poppins', '--uso', 'titulo');
const taller = corre('preparar', madre).match(/Taller: (.+)/)[1].trim();
corre('transcribir', madre, '--modelo', 'base');

const archivo = path.join(taller, 'src', 'plan.json');
const plan = JSON.parse(fs.readFileSync(archivo, 'utf8'));
const e = (tipo, modo, desde, hasta, x = {}) => ({tipo, modo, desde, hasta, frase: 'prueba', imagen: 'prueba', props: {}, ...x});
plan.escenas = [
  e('traba', 'detras', 0.3, 2.3, {telon: true}),
  e('busca', 'pantalla', 3, 5.6, {momentos: [1.4]}),
  e('boton', 'banda', 7, 8.8, {props: {texto: 'Pide la tuya'}}),
];
fs.writeFileSync(archivo, JSON.stringify(plan));
fs.writeFileSync(path.join(taller, 'src', 'escenas', 'propias.tsx'), "import * as X from './ejemplos';\nexport const PROPIAS: Record<string, any> = {busca: X.BuscaEntreTodos, traba: X.SeTraba};\n");
corre('tabla', madre);
corre('cuadros', madre, '--en', '1,4');
corre('borrador', madre);
const video = corre('exportar', madre).match(/VIDEO: (.+)/)[1].trim();
corre('aprobar', madre);
assert.ok(fs.statSync(video).size > 100000);
corre('marca', 'memoria');
const salida = process.env.SALIDA;
if (salida) {
  fs.mkdirSync(salida, {recursive: true});
  fs.copyFileSync(video, path.join(salida, 'video.mp4'));
  fs.cpSync(path.join(taller, 'hojas'), salida, {recursive: true});
}
console.log(`\nCOMPLETA: todo pasó en ${process.platform}. Remotion en ${MOTOR}`);
