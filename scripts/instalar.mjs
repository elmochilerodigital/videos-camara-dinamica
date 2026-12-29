import fs from 'node:fs';
import path from 'node:path';
import {AVISOS, actualizar} from './actualizar.mjs';
import {MOTOR, PLANTILLA, falla, leer, npm, remotion} from './comun.mjs';

const deps = () => leer(path.join(PLANTILLA, 'package.json')).dependencies;

/** Lo que falta o tiene otra versión. Vacío: todo listo. */
export const faltantes = () =>
  Object.entries(deps()).filter(([nombre, version]) => {
    const p = path.join(MOTOR, 'node_modules', ...nombre.split('/'), 'package.json');
    return !fs.existsSync(p) || leer(p).version !== version;
  });

export const revisar = async ({instalar = false} = {}) => {
  const node = Number(process.versions.node.split('.')[0]);
  if (node < 20) falla(`Tienes Node ${process.versions.node} y se necesita la versión 20 o superior.`);
  console.log(`SISTEMA: ${{darwin: 'Mac', win32: 'Windows'}[process.platform] ?? process.platform}`);
  const estado = instalar ? 'igual' : actualizar();
  if (AVISOS[estado]) console.log(AVISOS[estado]);
  let faltan = faltantes();
  if (!faltan.length) return console.log('LISTO: Remotion ya está instalado. No hay que descargar nada.');
  if (!instalar) {
    console.log(`FALTA: ${faltan.map(([n]) => n).join(', ')}`);
    console.log('Instálalo con: revisar --instalar');
    process.exitCode = 10;
    return;
  }
  console.log('Instalando Remotion. Solo pasa la primera vez y tarda unos minutos…');
  fs.mkdirSync(MOTOR, {recursive: true});
  for (const f of ['package.json', 'package-lock.json']) fs.copyFileSync(path.join(PLANTILLA, f), path.join(MOTOR, f));
  npm(['ci', '--no-audit', '--no-fund'], MOTOR);
  faltan = faltantes();
  // El navegador con el que Remotion dibuja cada cuadro. Mejor bajarlo ahora que en medio del primer video.
  if (!faltan.length) remotion(['browser', 'ensure']);
  if (faltan.length) falla(`La instalación terminó incompleta: ${faltan.map(([n]) => n).join(', ')}`);
  console.log(`LISTO: Remotion quedó instalado en ${MOTOR}`);
};

export const exigirMotor = () => {
  if (faltantes().length) falla('Remotion no está instalado o está desactualizado. Corre primero: revisar --instalar');
};
