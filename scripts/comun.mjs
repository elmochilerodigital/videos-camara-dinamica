// Rutas y ayudas que comparten los comandos. Solo usa Node: nada que instalar.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

export const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PLANTILLA = path.join(SKILL, 'plantilla');
// Fuera de la carpeta del skill: actualizarlo o borrarlo no toca lo aprendido.
export const CASA = process.env.CREANDO_SKILLS_HOME || path.join(os.homedir(), '.creando-skills');
export const MOTOR = path.join(CASA, 'remotion');
export const MARCAS = path.join(CASA, 'marcas');
export const GENERALES = path.join(CASA, 'correcciones-generales.md');

export class Aviso extends Error {}
export const falla = (m) => {
  throw new Aviso(m);
};

export const leer = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
export const escribir = (p, x) => {
  fs.mkdirSync(path.dirname(p), {recursive: true});
  fs.writeFileSync(p, JSON.stringify(x, null, 2) + '\n');
};
export const slug = (s) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
  falla(`"${s}" no sirve como nombre: usa letras o números.`);

export const correr = (cmd, args, opciones = {}) => {
  const r = spawnSync(cmd, args, {encoding: 'utf8', maxBuffer: 1 << 28, ...opciones});
  if (r.error) falla(`No se pudo ejecutar ${cmd}: ${r.error.message}`);
  if (r.status !== 0) falla(`Falló ${path.basename(cmd)}:\n${(r.stderr || r.stdout || '').trim().slice(-2500)}`);
  return r.stdout ?? '';
};

// En Windows npm es un .cmd y solo arranca a través de la consola. Los
// argumentos con espacios van entre comillas porque la consola los parte.
export const npm = (args, cwd) => {
  const windows = process.platform === 'win32';
  return correr('npm', windows ? args.map((a) => (/\s/.test(a) ? `"${a}"` : a)) : args, {cwd, shell: windows});
};

const CLI = path.join(MOTOR, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
export const remotion = (args, opciones) => correr(process.execPath, [CLI, ...args], {cwd: MOTOR, ...opciones});
/** Remotion trae su propio ffmpeg: no hace falta tener uno instalado. */
export const ffmpeg = (args) => remotion(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', ...args]);
export const ffprobe = (args) => remotion(['ffprobe', '-v', 'error', ...args]);

export const VIDEO = /\.(mp4|mov|m4v|webm|mkv)$/i;
export const IMAGEN = /\.(png|jpe?g|webp|svg|gif)$/i;
export const FUENTE = /\.(ttf|otf|woff2?)$/i;
export const AUDIO = /\.(mp3|wav|m4a|aac)$/i;

export const archivos = (dir, fondo = 3) =>
  fs.readdirSync(dir, {withFileTypes: true}).flatMap((d) => {
    if (d.name.startsWith('.')) return [];
    const p = path.join(dir, d.name);
    return d.isDirectory() ? (fondo ? archivos(p, fondo - 1) : []) : [p];
  });

// fs.cpSync pierde archivos en Windows cuando la ruta lleva tildes ("C:\\Users\\José").
export const copiarCarpeta = (de, a) => {
  fs.mkdirSync(a, {recursive: true});
  for (const d of fs.readdirSync(de, {withFileTypes: true})) {
    const [x, y] = [path.join(de, d.name), path.join(a, d.name)];
    if (d.isDirectory()) copiarCarpeta(x, y);
    else fs.copyFileSync(x, y);
  }
};

export const enlazarOCopiar = (de, a) => {
  fs.mkdirSync(path.dirname(a), {recursive: true});
  fs.rmSync(a, {force: true});
  try {
    fs.linkSync(de, a);
  } catch {
    fs.copyFileSync(de, a);
  }
};
