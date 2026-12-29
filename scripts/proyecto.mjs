import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {leerWav, silencios, tramos} from './audio.mjs';
import {AUDIO, CASA, FUENTE, GENERALES, IMAGEN, MARCAS, MOTOR, PLANTILLA, VIDEO, archivos, enlazarOCopiar, escribir, falla, ffmpeg, ffprobe, leer, slug} from './comun.mjs';
import {exigirMotor} from './instalar.mjs';
import {cargar, referentes, resolver} from './marcas.mjs';
import {cargarSharp, miniaturas, quietos} from './movimiento.mjs';
import {medirCabeza, recortar} from './silueta.mjs';
import {eventos, revisarPlan} from './validar.mjs';

const ENTREGA = /entreg|final|export|salida|output|render|listo/i;

const carpetas = (madre) => {
  if (!madre) falla('Falta la carpeta madre del proyecto.');
  madre = path.resolve(madre);
  if (!fs.existsSync(madre) || !fs.statSync(madre).isDirectory()) falla(`No existe la carpeta ${madre}`);
  const subs = fs.readdirSync(madre, {withFileTypes: true}).filter((d) => d.isDirectory() && !d.name.startsWith('.')).map((d) => d.name);
  const entrega = subs.find((d) => ENTREGA.test(d));
  return {madre, entrega: path.join(madre, entrega ?? 'entrega'), insumos: subs.filter((d) => d !== entrega).map((d) => path.join(madre, d))};
};

/** Dónde se arma el video. Fuera de la carpeta madre, para no llenarla. */
export const taller = (madre) => {
  const real = carpetas(madre).madre;
  let h = 5381;
  for (const c of real) h = ((h * 33) ^ c.codePointAt(0)) >>> 0;
  return path.join(CASA, 'trabajo', `${slug(path.basename(real))}-${h.toString(36)}`);
};
const abierto = (madre) => {
  const t = taller(madre);
  if (!fs.existsSync(path.join(t, 'src', 'plan.json'))) falla('Este proyecto no está preparado. Corre primero: preparar');
  return t;
};

const medir = (video) => {
  const d = JSON.parse(ffprobe(['-show_streams', '-show_format', '-of', 'json', video]));
  const v = d.streams.find((s) => s.codec_type === 'video');
  if (!v) falla(`${path.basename(video)} no tiene imagen.`);
  if (!d.streams.some((s) => s.codec_type === 'audio')) falla(`${path.basename(video)} no tiene audio.`);
  const giro = Math.abs(Number(v.side_data_list?.find((s) => s.rotation !== undefined)?.rotation ?? 0)) % 180 === 90;
  const [n, m] = (v.avg_frame_rate || '30/1').split('/').map(Number);
  const fps = n / (m || 1) || 30;
  return {
    ancho: giro ? v.height : v.width,
    alto: giro ? v.width : v.height,
    duracion: Number(d.format.duration),
    fps: fps > 45 ? 60 : fps < 24.5 ? 24 : fps < 27 ? 25 : 30,
  };
};

export const explorar = (madre) => {
  const c = carpetas(madre);
  const sueltos = fs.readdirSync(c.madre).map((f) => path.join(c.madre, f)).filter((f) => fs.statSync(f).isFile());
  const insumos = c.insumos.flatMap((d) => archivos(d));
  const r = {
    ...c,
    videos: sueltos.filter((f) => VIDEO.test(f)),
    videosEnInsumos: insumos.filter((f) => VIDEO.test(f)),
    logos: insumos.filter((f) => IMAGEN.test(f) && /logo|isotipo|imagotipo/i.test(path.basename(f))),
    fuentes: insumos.filter((f) => FUENTE.test(f)),
    apoyo: insumos.filter((f) => (IMAGEN.test(f) && !/logo|isotipo|imagotipo/i.test(path.basename(f))) || VIDEO.test(f) || AUDIO.test(f)),
    documentos: [...sueltos, ...insumos].filter((f) => /\.(pdf|md|txt|docx?|json)$/i.test(f)),
    marcas: fs.existsSync(MARCAS) ? fs.readdirSync(MARCAS) : [],
  };
  console.log(JSON.stringify(r, null, 2));
  return r;
};

export const preparar = async (madre, {marca, video, rehacer = false} = {}) => {
  exigirMotor();
  const c = carpetas(madre);
  const s = resolver(marca);
  const m = cargar(s);
  const candidatos = fs.readdirSync(c.madre).filter((f) => VIDEO.test(f));
  if (!video && candidatos.length !== 1) {
    falla(candidatos.length ? `Hay varios videos (${candidatos.join(', ')}). Pregunta cuál se edita y pasa --video.` : 'No hay ningún video suelto en la carpeta madre. Si el video a editar está en otra carpeta, pasa --video con su ruta.');
  }
  const fuenteVideo = path.resolve(c.madre, video ?? candidatos[0]);
  if (!fs.existsSync(fuenteVideo)) falla(`No encuentro el video ${fuenteVideo}`);
  const t = taller(madre);
  if (fs.existsSync(path.join(t, 'src', 'plan.json')) && !rehacer) {
    falla(`Este proyecto ya estaba preparado en ${t}. Sigue desde ahí, o usa --rehacer para empezar de cero.`);
  }
  const medidas = medir(fuenteVideo);

  fs.rmSync(t, {recursive: true, force: true});
  fs.cpSync(path.join(PLANTILLA, 'src'), path.join(t, 'src'), {recursive: true});
  fs.cpSync(path.join(PLANTILLA, 'public'), path.join(t, 'public'), {recursive: true});
  for (const f of ['package.json', 'tsconfig.json']) fs.copyFileSync(path.join(PLANTILLA, f), path.join(t, f));
  fs.symlinkSync(path.join(MOTOR, 'node_modules'), path.join(t, 'node_modules'), 'junction');
  fs.mkdirSync(c.entrega, {recursive: true});

  const nombreVideo = `video${path.extname(fuenteVideo).toLowerCase()}`;
  enlazarOCopiar(fuenteVideo, path.join(t, 'public', nombreVideo));
  const deMarca = (f) => {
    fs.mkdirSync(path.dirname(path.join(t, 'public', 'marca', f)), {recursive: true});
    fs.copyFileSync(path.join(MARCAS, s, f), path.join(t, 'public', 'marca', f));
    return `marca/${f}`;
  };
  // El material de apoyo entra con nombres simples: los espacios y las tildes dan problemas.
  const usados = new Set();
  const apoyo = c.insumos.flatMap((d) => archivos(d)).filter((f) => IMAGEN.test(f) || VIDEO.test(f) || AUDIO.test(f)).map((f) => {
    const ext = path.extname(f).toLowerCase();
    const base = slug(path.basename(f, path.extname(f)));
    let nombre = base + ext;
    for (let i = 2; usados.has(nombre); i++) nombre = `${base}-${i}${ext}`;
    usados.add(nombre);
    enlazarOCopiar(f, path.join(t, 'public', 'apoyo', nombre));
    return {archivo: `apoyo/${nombre}`, original: path.relative(c.madre, f)};
  });

  ffmpeg(['-i', fuenteVideo, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', path.join(t, 'voz.wav')]);
  const pausas = silencios(leerWav(path.join(t, 'voz.wav')));

  const horizontal = medidas.ancho > medidas.alto;
  const ultimo = referentes(s)[0];
  const heredado = ultimo ? leer(path.join(ultimo.dir, 'plan.json')) : null;
  console.log('Buscando dónde está la persona en el cuadro…');
  const cabeza = await medirCabeza({video: path.join(t, 'public', nombreVideo), dir: path.join(t, 'mascaras'), medidas, fps: medidas.fps});
  escribir(path.join(t, 'src', 'plan.json'), {
    video: {archivo: nombreVideo, silueta: 'silueta.mp4', duracion: +medidas.duracion.toFixed(3), fps: medidas.fps, foco: {x: +((cabeza.izquierda + cabeza.derecha) / 2).toFixed(3), y: +((cabeza.arriba + cabeza.hombros) / 2).toFixed(3)}},
    cabeza,
    salida: {ancho: 1080, alto: 1920},
    marca: {...m, logo: m.logo ? deMarca(m.logo) : null, archivosFuente: m.archivosFuente.map((f) => ({...f, archivo: deMarca(f.archivo)}))},
    subtitulos: {activos: true, y: 0.62, tamano: 0.082, mayusculas: false, fuente: null, ...heredado?.subtitulos},
    zooms: [],
    escenas: [],
    sonidos: [],
    musica: null,
  });
  escribir(path.join(t, 'src', 'palabras.json'), []);
  escribir(path.join(t, 'proyecto.json'), {madre: c.madre, entrega: c.entrega, marca: s, version: 0});

  console.log(`Taller: ${t}`);
  console.log(`Marca: ${m.nombre}${ultimo ? `, con referente ${ultimo.dir}` : ', sin videos aprobados todavía'}`);
  console.log(`Video: ${medidas.ancho}x${medidas.alto}, ${medidas.duracion.toFixed(1)} s, ${medidas.fps} fps`);
  const pc = (x) => `${Math.round(x * 100)}%`;
  console.log(`Persona: la cabeza va de ${pc(cabeza.izquierda)} a ${pc(cabeza.derecha)} del ancho y de ${pc(cabeza.arriba)} a ${pc(cabeza.hombros)} del alto`);
  if (cabeza.arriba < 0.17) console.log('AVISO: casi no hay aire sobre la cabeza. Lo de atrás va a los lados.');
  if (horizontal) console.log('AVISO: el video es horizontal y se va a recortar a vertical.');
  if (apoyo.length) console.log(`Material de apoyo:\n${apoyo.map((a) => `  ${a.archivo}  (${a.original})`).join('\n')}`);
  if (pausas.length) {
    console.log(`AVISO: hay ${pausas.length} silencio(s) largos sin cortar: ${pausas.slice(0, 12).map((p) => `${p.desde} a ${p.hasta} s`).join('; ')}`);
  } else console.log('Silencios: el video ya viene cortado.');
};

export const transcribir = async (madre, {idioma = 'es', modelo = 'small'} = {}) => {
  exigirMotor();
  const t = abierto(madre);
  if (!['base', 'small'].includes(modelo)) falla('--modelo puede ser base o small.');
  const require = createRequire(path.join(MOTOR, 'package.json'));
  // require.resolve entrega la versión CommonJS: al importarla, todo llega dentro de `default`.
  const modulo = await import(pathToFileURL(require.resolve('@huggingface/transformers')).href);
  const {pipeline, env} = modulo.pipeline ? modulo : modulo.default;
  env.cacheDir = path.join(CASA, 'modelos');
  console.log('Transcribiendo en este computador. La primera vez descarga el modelo de voz…');
  let oir;
  try {
    oir = await pipeline('automatic-speech-recognition', `onnx-community/whisper-${modelo}_timestamped`, {dtype: 'q8'});
  } catch (e) {
    falla(`No se pudo descargar el modelo de voz (huggingface.co): ${e.message}`);
  }
  const voz = leerWav(path.join(t, 'voz.wav'));
  const {x} = voz;
  const crudas = [];
  for (const tramo of tramos(voz)) {
    const inicio = tramo.desde / voz.hz;
    const r = await oir(x.slice(tramo.desde, tramo.hasta), {language: idioma, task: 'transcribe', return_timestamps: 'word'});
    for (const c of r.chunks) crudas.push({texto: c.text.trim(), desde: inicio + c.timestamp[0], hasta: inicio + (c.timestamp[1] ?? c.timestamp[0] + 0.3)});
  }
  const palabras = ordenar(crudas, x.length / voz.hz);
  if (!palabras.length) falla('No se entendió ninguna palabra. Revisa que el video tenga voz.');
  escribir(path.join(t, 'src', 'palabras.json'), palabras);
  guion(madre);
};

export const ordenar = (palabras, duracion) => {
  const limpias = palabras.filter((p) => p.texto && Number.isFinite(p.desde) && p.desde < duracion).sort((a, b) => a.desde - b.desde);
  return limpias.map((p, i) => {
    const tope = limpias[i + 1]?.desde ?? duracion;
    const hasta = Math.max(p.desde + 0.04, Math.min(p.hasta, Math.max(tope, p.desde + 0.04)));
    return {texto: p.texto, desde: +p.desde.toFixed(2), hasta: +hasta.toFixed(2)};
  });
};

/** La transcripción con tiempos, para leerla y ubicar escenas. */
export const guion = (madre) => {
  const palabras = leer(path.join(abierto(madre), 'src', 'palabras.json'));
  let linea = [];
  palabras.forEach((p, i) => {
    linea.push(`${i}:${p.texto}@${p.desde}`);
    if (/[.?!]$/.test(p.texto) || linea.length >= 10 || i === palabras.length - 1) {
      console.log(linea.join('  '));
      linea = [];
    }
  });
};

/** Arregla lo que el modelo de voz oyó mal. Los tiempos no cambian. */
export const palabra = (madre, indice, texto) => {
  const archivo = path.join(abierto(madre), 'src', 'palabras.json');
  const palabras = leer(archivo);
  const i = Number(indice);
  if (!Number.isInteger(i) || !palabras[i]) falla(`No existe la palabra ${indice}. Mira los números con: guion`);
  const antes = palabras[i].texto;
  if (texto?.trim()) palabras[i].texto = texto.trim();
  else palabras.splice(i, 1);
  escribir(archivo, palabras);
  console.log(texto?.trim() ? `${i}: "${antes}" ahora es "${texto.trim()}"` : `Se quitó "${antes}". Los números que siguen bajaron uno.`);
};

/** Deja lista la máscara de los tramos donde algo va detrás de la persona. */
const silueta = async (t, plan, tiempos) => {
  const detras = plan.escenas.filter((e) => e.modo === 'detras').map((e) => [e.desde, e.hasta]);
  const rangos = tiempos ? tiempos.filter((x) => detras.some(([a, b]) => x >= a - 0.1 && x <= b + 0.1)).map((x) => [x, x]) : detras;
  if (!rangos.length) return;
  const video = path.join(t, 'public', plan.video.archivo);
  await recortar({video, dir: path.join(t, 'mascaras'), salida: path.join(t, 'public', plan.video.silueta), medidas: medir(video), fps: plan.video.fps, rangos});
};

export const validar = (madre) => {
  const t = abierto(madre);
  const src = path.join(t, 'src');
  const propias = fs.readFileSync(path.join(src, 'escenas', 'propias.tsx'), 'utf8');
  const {errores, avisos} = revisarPlan(leer(path.join(src, 'plan.json')), leer(path.join(src, 'palabras.json')), {
    existe: (f) => fs.existsSync(path.join(t, 'public', f)),
    propia: (tipo) => new RegExp(`\\b${tipo}\\b`).test(propias.slice(propias.indexOf('PROPIAS'))),
  });
  avisos.forEach((a) => console.log(`AVISO: ${a}`));
  if (errores.length) falla(`El plan tiene errores:\n${errores.map((e) => `  ${e}`).join('\n')}`);
  console.log('Plan válido.');
  return leer(path.join(src, 'plan.json'));
};

const navegador = () => process.env.CAMARA_CHROME || null;
const abrir = async (t) => {
  // Remotion busca su navegador desde la carpeta actual y, si no lo ve, lo baja ahí mismo.
  // Parados en el motor usa el que ya se instaló y no deja nada en las carpetas de la persona.
  process.chdir(MOTOR);
  const require = createRequire(path.join(MOTOR, 'package.json'));
  const {bundle} = require('@remotion/bundler');
  const R = require('@remotion/renderer');
  const serveUrl = await bundle({entryPoint: path.join(t, 'src', 'index.ts'), rootDir: t, publicDir: path.join(t, 'public')});
  const browserExecutable = navegador();
  const composition = await R.selectComposition({serveUrl, id: 'Video', browserExecutable});
  return {R, serveUrl, composition, browserExecutable};
};
const cerrar = (serveUrl) => fs.rmSync(serveUrl, {recursive: true, force: true});

const fotos = async (abiertoR, tiempos, dir) => {
  const {R, serveUrl, composition, browserExecutable} = abiertoR;
  fs.rmSync(dir, {recursive: true, force: true});
  fs.mkdirSync(dir, {recursive: true});
  // Un solo navegador y de a cuatro fotos a la vez: revisar no debe tomar minutos.
  const puppeteerInstance = await R.openBrowser('chrome', {browserExecutable});
  const cola = [...tiempos];
  const una = async () => {
    for (let s = cola.shift(); s !== undefined; s = cola.shift()) {
      const frame = Math.min(composition.durationInFrames - 1, Math.max(0, Math.round(s * composition.fps)));
      const output = path.join(dir, `${s.toFixed(2).padStart(7, '0')}s.jpg`);
      await R.renderStill({serveUrl, composition, puppeteerInstance, frame, output, scale: 0.4, imageFormat: 'jpeg', jpegQuality: 82});
    }
  };
  try {
    await Promise.all(Array.from({length: 4}, una));
  } finally {
    await puppeteerInstance.close({silent: true});
  }
  console.log(`${tiempos.length} fotos en ${dir}`);
};

const momentos = (plan) => {
  const t = plan.escenas.flatMap((e) => {
    const d = e.hasta - e.desde;
    return d > 3 ? [e.desde + d * 0.35, e.hasta - 0.35] : [e.desde + d * 0.7];
  });
  t.push(...plan.zooms.map((z) => (z.desde + z.hasta) / 2));
  if (!t.length) for (let i = 0; i < 8; i++) t.push((plan.video.duracion * (i + 0.5)) / 8);
  return [...new Set(t.map((x) => +x.toFixed(2)))].sort((a, b) => a - b);
};

export const cuadros = async (madre, {en} = {}) => {
  const plan = validar(madre);
  const t = abierto(madre);
  const lista = en ? String(en).split(',').map(Number) : momentos(plan);
  if (lista.some((x) => !Number.isFinite(x))) falla('--en va así: --en 1.5,4,12.3');
  await silueta(t, plan, lista);
  const r = await abrir(t);
  try {
    await fotos(r, lista, path.join(t, 'cuadros'));
  } finally {
    cerrar(r.serveUrl);
  }
};

const renderizar = async (t, salida, {crf, escala}) => {
  const r = await abrir(t);
  let ultimo = -1;
  try {
    await r.R.renderMedia({
      serveUrl: r.serveUrl,
      composition: r.composition,
      browserExecutable: r.browserExecutable,
      codec: 'h264',
      concurrency: Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2))),
      crf,
      scale: escala,
      outputLocation: salida,
      onProgress: ({progress}) => {
        const q = Math.floor(progress * 4);
        if (q > ultimo) console.log(`${(ultimo = q) * 25}%`);
      },
    });
  } finally {
    cerrar(r.serveUrl);
  }
};

/** Cambia si cambia cualquier cosa que se vea en el video. */
const huella = (t) => {
  const h = createHash('sha1');
  for (const f of archivos(path.join(t, 'src')).sort()) h.update(path.relative(t, f)).update(fs.readFileSync(f));
  return h.digest('hex');
};

/** Hojas de dos cuadros por segundo, para mirar el video completo de un vistazo. */
const hojas = async (video, dir) => {
  const sharp = cargarSharp();
  const sueltos = path.join(dir, 'sueltos');
  fs.rmSync(dir, {recursive: true, force: true});
  fs.mkdirSync(sueltos, {recursive: true});
  ffmpeg(['-i', video, '-an', '-r', '2', '-vf', 'scale=270:480', '-q:v', '3', path.join(sueltos, '%04d.jpg')]);
  const lista = fs.readdirSync(sueltos).sort();
  const salida = [];
  for (let i = 0; i < lista.length; i += 24) {
    const grupo = lista.slice(i, i + 24);
    const archivo = path.join(dir, `hoja-${salida.length + 1}.jpg`);
    await sharp({create: {width: 8 * 270, height: Math.ceil(grupo.length / 8) * 480, channels: 3, background: '#888'}})
      .composite(grupo.map((f, k) => ({input: path.join(sueltos, f), left: (k % 8) * 270, top: Math.floor(k / 8) * 480})))
      .jpeg({quality: 82})
      .toFile(archivo);
    salida.push(archivo);
  }
  fs.rmSync(sueltos, {recursive: true, force: true});
  return salida;
};

/** Copia liviana del video completo. Aquí se ve si de verdad se mueve. */
export const borrador = async (madre) => {
  const t = abierto(madre);
  const plan = validar(madre);
  await silueta(t, plan);
  const marca = huella(t);
  const video = path.join(t, 'borrador.mp4');
  await renderizar(t, video, {crf: 26, escala: 0.4});
  const cuadrosMini = await miniaturas(video);
  const fallas = plan.escenas
    .filter((e) => e.modo === 'pantalla')
    .flatMap((e) => quietos(cuadrosMini, e.desde, e.hasta).map((q) => `${e.tipo}: quieta de ${q.desde.toFixed(1)} a ${q.hasta.toFixed(1)} s`));
  escribir(path.join(t, 'borrador.json'), {huella: marca, fallas});
  console.log(`BORRADOR: ${video}`);
  for (const h of await hojas(video, path.join(t, 'hojas'))) console.log(`HOJA: ${h}`);
  if (fallas.length) falla(`Hay pantallas quietas. Dales movimiento, córtalas antes o vuelve a la persona:\n${fallas.map((f) => `  ${f}`).join('\n')}`);
  console.log('Movimiento: bien. Ahora mira las hojas con tus ojos.');
};

/** Qué se dice y qué se ve en cada momento, para decidir las ideas antes de construir. */
export const tabla = (madre) => {
  const src = path.join(abierto(madre), 'src');
  const plan = leer(path.join(src, 'plan.json'));
  const palabras = leer(path.join(src, 'palabras.json'));
  const dice = (a, b) => palabras.filter((p) => p.desde >= a - 0.05 && p.desde < b - 0.05).map((p) => p.texto).join(' ');
  const fila = (a, b, ve) => console.log(`| ${a.toFixed(1)} a ${b.toFixed(1)} | ${dice(a, b)} | ${ve} |`);
  console.log('| Segundos | Se dice | Se ve |\n|---|---|---|');
  let x = 0;
  for (const e of [...plan.escenas].sort((a, b) => a.desde - b.desde)) {
    if (e.desde - x > 0.4) fila(x, e.desde, plan.zooms.some((z) => z.desde >= x && z.desde < e.desde) ? 'La persona, con un zoom' : 'La persona');
    const donde = {detras: 'Detrás de la persona', pantalla: 'Pantalla completa', banda: 'Letrero'}[e.modo];
    fila(e.desde, e.hasta, `${donde}: ${e.imagen ?? e.props?.texto ?? e.tipo}`);
    x = Math.max(x, e.hasta);
  }
  if (plan.video.duracion - x > 0.4) fila(x, plan.video.duracion, 'La persona');
};

export const exportar = async (madre) => {
  const t = abierto(madre);
  const plan = validar(madre);
  const p = leer(path.join(t, 'proyecto.json'));
  const previo = path.join(t, 'borrador.json');
  const b = fs.existsSync(previo) ? leer(previo) : null;
  if (!b || b.huella !== huella(t)) falla('Primero corre: borrador. Desde el último cambio no se ha revisado el video completo.');
  if (b.fallas.length) falla(`El borrador tiene pantallas quietas:\n${b.fallas.map((f) => `  ${f}`).join('\n')}`);
  await silueta(t, plan);
  const version = p.version + 1;
  const salida = path.join(p.entrega, `${slug(path.basename(p.madre))}-v${version}.mp4`);
  if (fs.existsSync(salida)) falla(`Ya existe ${salida} y no lo voy a reemplazar. Muévelo o cámbiale el nombre.`);
  await renderizar(t, salida, {crf: 18, escala: 1});
  escribir(path.join(t, 'proyecto.json'), {...p, version, ultima: salida});
  console.log(`VIDEO: ${salida}`);
};

const TOPE = 5;

/** Guarda el video aprobado como referente de su marca. */
export const aprobar = async (madre, {nota = '', favorito = false} = {}) => {
  const t = abierto(madre);
  const p = leer(path.join(t, 'proyecto.json'));
  if (!p.ultima || !fs.existsSync(p.ultima)) falla('No hay un video exportado para aprobar. Corre primero: exportar');
  if (p.calidad === 'borrador') falla('Lo último que se exportó es un borrador. Exporta la versión final antes de aprobar.');
  const plan = validar(madre);
  const d = plan.video.duracion;
  const ficha = {
    proyecto: path.basename(p.madre),
    aprobado: new Date().toISOString(),
    favorito: Boolean(favorito),
    nota,
    video: path.basename(p.ultima),
    duracion: d,
    escenasPorMinuto: +((plan.escenas.length * 60) / d).toFixed(1),
    cambiosPorMinuto: +((eventos(plan).length * 60) / d).toFixed(1),
    zooms: plan.zooms.length,
    porcentajeDetras: Math.round((100 * plan.escenas.filter((e) => e.modo === 'detras').reduce((s, e) => s + e.hasta - e.desde, 0)) / d),
    porcentajePantallaCompleta: Math.round((100 * plan.escenas.filter((e) => e.modo === 'pantalla').reduce((s, e) => s + e.hasta - e.desde, 0)) / d),
    tipos: plan.escenas.reduce((o, e) => ({...o, [e.tipo]: (o[e.tipo] ?? 0) + 1}), {}),
  };
  const dir = path.join(MARCAS, p.marca, 'referentes', path.basename(t));
  const temporal = `${dir}.nuevo`;
  fs.rmSync(temporal, {recursive: true, force: true});
  fs.mkdirSync(temporal, {recursive: true});
  fs.copyFileSync(p.ultima, path.join(temporal, ficha.video));
  fs.copyFileSync(path.join(t, 'src', 'plan.json'), path.join(temporal, 'plan.json'));
  fs.copyFileSync(path.join(t, 'src', 'palabras.json'), path.join(temporal, 'palabras.json'));
  fs.cpSync(path.join(t, 'src', 'escenas'), path.join(temporal, 'escenas'), {recursive: true});
  const r = await abrir(t);
  try {
    await fotos(r, momentos(plan).filter((_, i, a) => i % Math.ceil(a.length / 10) === 0), path.join(temporal, 'cuadros'));
  } finally {
    cerrar(r.serveUrl);
  }
  escribir(path.join(temporal, 'ficha.json'), ficha);
  fs.rmSync(dir, {recursive: true, force: true});
  fs.renameSync(temporal, dir);

  // Quedan los 5 más nuevos. Los favoritos no salen nunca.
  const sobran = referentes(p.marca).filter((x) => !x.ficha.favorito).slice(TOPE);
  for (const x of sobran) {
    fs.rmSync(x.dir, {recursive: true, force: true});
    console.log(`Salió el referente más viejo: ${x.ficha.proyecto}`);
  }
  console.log(`APROBADO: ${ficha.proyecto} quedó como referente de ${plan.marca.nombre}.`);
};
