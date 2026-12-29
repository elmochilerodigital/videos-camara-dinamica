// Recorta al presentador cuadro a cuadro para poder poner gráficos DETRÁS de él.
// Todo pasa en el computador: un modelo abierto de recorte de retratos (MODNet).
import {spawn} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {CASA, MOTOR, falla} from './comun.mjs';

const binario = () => {
  const base = path.join(MOTOR, 'node_modules', '@remotion');
  const dir = fs.existsSync(base) && fs.readdirSync(base).find((d) => d.startsWith('compositor-'));
  if (!dir) falla('Falta Remotion. Corre primero: revisar --instalar');
  const carpeta = path.join(base, dir);
  return {carpeta, ffmpeg: path.join(carpeta, process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg')};
};

export const lanzar = (args, stdio) => {
  const {carpeta, ffmpeg} = binario();
  const env = {...process.env, DYLD_LIBRARY_PATH: carpeta, LD_LIBRARY_PATH: carpeta};
  return spawn(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', ...args], {cwd: carpeta, env, stdio});
};

/** Tamaño de trabajo del modelo: lado largo de 768 y lados múltiplos de 32. */
export const tamanoDeTrabajo = (ancho, alto, largo = 768) => {
  const k = largo / Math.max(ancho, alto);
  const m = (x) => Math.max(32, Math.round((x * k) / 32) * 32);
  return {w: m(ancho), h: m(alto)};
};

/** Tamaño en que se guarda la máscara: la proporción exacta del video, o quedaría corrida. */
export const tamanoDeMascara = (ancho, alto, largo = 768) => {
  const k = largo / Math.max(ancho, alto);
  const par = (x) => Math.max(2, Math.round((x * k) / 2) * 2);
  return {w: par(ancho), h: par(alto)};
};

/** De una máscara (0 a 255) saca dónde está la persona, en fracciones del cuadro. */
export const medirMascara = (mascara, w, h) => {
  let arriba = 1;
  let hombros = 1;
  const filas = [];
  for (let y = 0; y < h; y++) {
    let min = w;
    let max = -1;
    for (let x = 0; x < w; x++) {
      if (mascara[y * w + x] > 127) {
        if (x < min) min = x;
        max = x;
      }
    }
    filas.push(max < 0 ? null : [min / w, (max + 1) / w]);
    if (max >= 0 && arriba === 1) arriba = y / h;
    if (max >= 0 && hombros === 1 && (max - min) / w > 0.62) hombros = y / h;
  }
  // La cabeza: desde la coronilla hasta antes del cuello. Más abajo ya entran hombros y manos.
  const tramo = filas.slice(Math.round(arriba * h), Math.round((arriba + (hombros - arriba) * 0.6) * h)).filter(Boolean);
  const izquierda = tramo.length ? Math.min(...tramo.map((f) => f[0])) : 0.3;
  const derecha = tramo.length ? Math.max(...tramo.map((f) => f[1])) : 0.7;
  return {arriba, hombros, izquierda, derecha};
};

export const FIN = Buffer.from([0xff, 0xd9]);
const parte = (xs, q) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(xs.length * q))];

/** Lo que ocupa la cabeza casi siempre: un gesto suelto de la mano no la agranda. */
export const resumir = (medidas) => {
  const r = (k, q) => +parte(medidas.map((m) => m[k]), q).toFixed(3);
  return {arriba: r('arriba', 0.2), hombros: r('hombros', 0.5), izquierda: r('izquierda', 0.2), derecha: r('derecha', 0.8)};
};

/**
 * Máscara de los cuadros que pide `hace(n)`. Cada una queda guardada en `dir`:
 * si el plan cambia, solo se recorta lo que falta.
 */
const calcular = async ({video, dir, medidas, fps, hace, alCuadro}) => {
  fs.mkdirSync(dir, {recursive: true});
  const req = createRequire(path.join(MOTOR, 'package.json'));
  const ruta = req.resolve('@huggingface/transformers');
  const modulo = await import(pathToFileURL(ruta).href);
  const {AutoModel, Tensor, env} = modulo.AutoModel ? modulo : modulo.default;
  // El ffmpeg de Remotion no pasa cuadros en crudo: van como imágenes y se abren con sharp.
  const sharp = createRequire(ruta)('sharp');
  env.cacheDir = path.join(CASA, 'modelos');
  const modelo = await AutoModel.from_pretrained('Xenova/modnet', {dtype: 'fp32'});
  const {w, h} = tamanoDeTrabajo(medidas.ancho, medidas.alto);
  const final = tamanoDeMascara(medidas.ancho, medidas.alto);
  const px = w * h;
  const entrada = new Float32Array(3 * px);
  const lee = lanzar(['-i', video, '-an', '-vf', `scale=${w}:${h}`, '-r', String(fps), '-f', 'image2pipe', '-c:v', 'mjpeg', '-q:v', '3', 'pipe:1'], ['ignore', 'pipe', 'inherit']);

  let resto = Buffer.alloc(0);
  let n = 0;
  const procesar = async (jpg) => {
    const i = n++;
    if (!hace(i)) return;
    const rgb = await sharp(jpg).removeAlpha().raw().toBuffer();
    for (let k = 0; k < px; k++) for (let c = 0; c < 3; c++) entrada[c * px + k] = rgb[k * 3 + c] / 127.5 - 1;
    const {output} = await modelo({input: new Tensor('float32', entrada, [1, 3, h, w])});
    const gris = Buffer.allocUnsafe(px);
    for (let k = 0; k < px; k++) gris[k] = Math.max(0, Math.min(255, Math.round(output.data[k] * 255)));
    await sharp(gris, {raw: {width: w, height: h, channels: 1}}).resize(final.w, final.h, {fit: 'fill'}).png({compressionLevel: 1}).toFile(archivo(dir, i));
    alCuadro?.(gris, w, h);
  };
  for await (const trozo of lee.stdout) {
    resto = resto.length ? Buffer.concat([resto, trozo]) : trozo;
    // Cada imagen termina en la marca FF D9.
    for (let corte = resto.indexOf(FIN); corte >= 0; corte = resto.indexOf(FIN)) {
      await procesar(resto.subarray(0, corte + 2));
      resto = resto.subarray(corte + 2);
    }
  }
  if (!n) falla('No se pudo leer el video para recortarlo.');
  return n;
};

const archivo = (dir, n) => path.join(dir, `${String(n).padStart(6, '0')}.png`);

/** Mira un cuadro por segundo y dice dónde está la cabeza. */
export const medirCabeza = async ({video, dir, medidas, fps}) => {
  const vistas = [];
  const paso = Math.max(fps, Math.floor((medidas.duracion * fps) / 60));
  await calcular({video, dir, medidas, fps, hace: (n) => n % paso === 0, alCuadro: (...x) => vistas.push(medirMascara(...x))});
  return resumir(vistas);
};

/** Recorta los cuadros que faltan de esos rangos y arma el video de la máscara. */
export const recortar = async ({video, dir, salida, medidas, fps, rangos}) => {
  const toca = (n) => rangos.some(([a, b]) => n >= a * fps - 2 && n <= b * fps + 2);
  const total = Math.ceil(medidas.duracion * fps);
  const faltan = Array.from({length: total}, (_, n) => n).filter((n) => toca(n) && !fs.existsSync(archivo(dir, n)));
  if (!faltan.length && fs.existsSync(salida)) return 0;
  if (faltan.length) {
    console.log(`Recortando a la persona en ${(faltan.length / fps).toFixed(0)} s de video…`);
    const pide = new Set(faltan);
    await calcular({video, dir, medidas, fps, hace: (n) => pide.has(n)});
  }
  // Un video en blanco y negro: blanco donde está la persona. Lo que no se recortó va en negro.
  const {w, h} = tamanoDeMascara(medidas.ancho, medidas.alto);
  const sharp = createRequire(createRequire(path.join(MOTOR, 'package.json')).resolve('@huggingface/transformers'))('sharp');
  const negro = await sharp({create: {width: w, height: h, channels: 3, background: '#000'}}).grayscale().png().toBuffer();
  const escribe = lanzar(
    ['-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps), '-i', 'pipe:0', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', '-pix_fmt', 'yuv420p', '-g', '15', salida],
    ['pipe', 'inherit', 'inherit'],
  );
  const fin = new Promise((ok, mal) => escribe.on('close', (c) => (c === 0 ? ok() : mal(new Error('No se pudo guardar el recorte.')))));
  for (let n = 0; n < total; n++) {
    const a = archivo(dir, n);
    if (!escribe.stdin.write(fs.existsSync(a) ? fs.readFileSync(a) : negro)) await new Promise((ok) => escribe.stdin.once('drain', ok));
  }
  escribe.stdin.end();
  await fin;
  return faltan.length;
};
