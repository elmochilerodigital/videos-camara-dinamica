// Trae la última versión del skill antes de usarlo. Si algo no se puede (sin
// internet, sin git, cambios propios), se sigue con la que hay: nunca frena un video.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {SKILL} from './comun.mjs';

const git = (dir, ...args) => {
  const r = spawnSync('git', ['-C', dir, ...args], {encoding: 'utf8', timeout: 20000, env: {...process.env, GIT_TERMINAL_PROMPT: '0'}});
  return {ok: !r.error && r.status === 0, texto: (r.stdout ?? '').trim()};
};

/** 'igual', 'nueva', 'cambios' (la persona tocó archivos), 'separada' o 'nada' (no se pudo mirar). */
export const actualizar = (dir = SKILL) => {
  // Sin .git propio, git subiría hasta otro repositorio de la persona.
  if (process.env.CREANDO_SKILLS_SIN_ACTUALIZAR || !fs.existsSync(path.join(dir, '.git'))) return 'nada';
  if (!git(dir, 'fetch', '--quiet').ok) return 'nada';
  const faltan = git(dir, 'rev-list', '--count', 'HEAD..@{u}');
  if (!faltan.ok) return 'nada';
  if (faltan.texto === '0') return 'igual';
  if (git(dir, 'status', '--porcelain', '--untracked-files=no').texto) return 'cambios';
  return git(dir, 'merge', '--ff-only', '--quiet', '@{u}').ok ? 'nueva' : 'separada';
};

export const AVISOS = {
  nueva: 'ACTUALIZADO: llegó una versión nueva del skill. Vuelve a leer SKILL.md antes de seguir.',
  cambios: 'AVISO: hay una versión nueva, pero esta copia del skill tiene archivos cambiados a mano y no se tocó.',
  separada: 'AVISO: hay una versión nueva, pero esta copia tiene sus propios cambios guardados y no se tocó.',
};
