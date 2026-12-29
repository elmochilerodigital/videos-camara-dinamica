import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {FUENTE, GENERALES, MARCAS, archivos, escribir, falla, leer, npm, slug} from './comun.mjs';

export const dirMarca = (nombre) => path.join(MARCAS, slug(nombre));
export const listar = () =>
  fs.existsSync(MARCAS) ? fs.readdirSync(MARCAS).filter((d) => fs.existsSync(path.join(MARCAS, d, 'marca.json'))) : [];

/** La marca pedida o la única que hay. Con varias y sin nombre, no adivina. */
export const resolver = (nombre) => {
  const todas = listar();
  if (nombre) {
    if (!todas.includes(slug(nombre))) falla(`No existe la marca "${nombre}". Hay: ${todas.join(', ') || 'ninguna'}.`);
    return slug(nombre);
  }
  if (todas.length === 1) return todas[0];
  return falla(todas.length ? `Hay varias marcas (${todas.join(', ')}). Pregunta para cuál es y pasa --marca.` : 'Todavía no hay ninguna marca. Créala con: marca crear');
};

export const cargar = (nombre) => leer(path.join(MARCAS, resolver(nombre), 'marca.json'));

const HEX = /^#[0-9a-f]{6}$/i;
const guardar = (dir, m) => escribir(path.join(dir, 'marca.json'), m);

/** Crea la marca o cambia solo lo que se le pase. */
export const crear = (nombre, o) => {
  if (!nombre) falla('Falta el nombre de la marca.');
  const dir = dirMarca(nombre);
  const existe = fs.existsSync(path.join(dir, 'marca.json'));
  const m = existe
    ? leer(path.join(dir, 'marca.json'))
    : {
        nombre,
        colores: {principal: '#2f5bea', acento: '#ffc83d', oscuro: '#14161c', claro: '#ffffff'},
        fuentes: {titulo: null, texto: null},
        archivosFuente: [],
        logo: null,
        fondo: null,
      };
  for (const c of ['principal', 'acento', 'oscuro', 'claro']) {
    if (o[c] === undefined) continue;
    if (!HEX.test(o[c])) falla(`El color ${c} debe ser como #1a2b3c y llegó "${o[c]}".`);
    m.colores[c] = o[c];
  }
  if (o.fondo !== undefined) {
    if (!['claro', 'oscuro', 'marca'].includes(o.fondo)) falla('--fondo puede ser claro, oscuro o marca (el color principal).');
    m.fondo = o.fondo;
  }
  if (!m.fondo) falla('Falta --fondo: claro, oscuro o marca. Es el fondo que usa la marca en su página o en sus piezas. Míralo, no lo supongas.');
  if (o.logo) {
    if (!fs.existsSync(o.logo)) falla(`No encuentro el logo: ${o.logo}`);
    const destino = `logo${path.extname(o.logo).toLowerCase()}`;
    fs.mkdirSync(dir, {recursive: true});
    fs.copyFileSync(o.logo, path.join(dir, destino));
    m.logo = destino;
  }
  guardar(dir, m);
  const correcciones = path.join(dir, 'correcciones.md');
  if (!fs.existsSync(correcciones)) fs.writeFileSync(correcciones, `# Correcciones de ${nombre}\n\n`);
  console.log(`Marca ${existe ? 'actualizada' : 'creada'}: ${m.nombre} (${dir})`);
};

const PESOS = [[/thin|hairline/i, 100], [/extra-?light|ultra-?light/i, 200], [/semi-?bold|demi/i, 600], [/extra-?bold|ultra-?bold/i, 800], [/light/i, 300], [/medium/i, 500], [/black|heavy/i, 900], [/bold/i, 700]];
export const pesoDe = (archivo) => {
  const n = path.basename(archivo);
  if (/variable|\[.*wght.*\]/i.test(n)) return '100 900';
  return String((PESOS.find(([r]) => r.test(n)) ?? [0, 400])[1]);
};

/** `origen`: una carpeta o archivo de fuentes; sin él, se busca en Google Fonts. */
export const fuente = (marcaPedida, familia, {uso = 'ambos', origen} = {}) => {
  if (!familia) falla('Falta el nombre de la fuente.');
  if (!['titulo', 'texto', 'ambos'].includes(uso)) falla('--uso puede ser titulo, texto o ambos.');
  const s = resolver(marcaPedida);
  const dir = path.join(MARCAS, s);
  const m = leer(path.join(dir, 'marca.json'));
  let nuevas = [];
  if (origen) {
    if (!fs.existsSync(origen)) falla(`No encuentro ${origen}`);
    const lista = (fs.statSync(origen).isDirectory() ? archivos(origen) : [origen]).filter((f) => FUENTE.test(f) && !/italic|oblique/i.test(path.basename(f)));
    nuevas = lista.map((f) => ({de: f, peso: pesoDe(f)}));
  } else {
    const paquete = `@fontsource/${slug(familia)}`;
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fuente-'));
    try {
      npm(['install', '--ignore-scripts', '--no-audit', '--no-fund', '--prefix', tmp, paquete], tmp);
    } catch {
      falla(`No encontré "${familia}" en Google Fonts. Pide el archivo de la fuente y usa --origen.`);
    }
    const files = path.join(tmp, 'node_modules', '@fontsource', slug(familia), 'files');
    nuevas = [400, 500, 600, 700, 800]
      .map((p) => ({de: path.join(files, `${slug(familia)}-latin-${p}-normal.woff2`), peso: String(p)}))
      .filter((f) => fs.existsSync(f.de));
  }
  if (!nuevas.length) falla(`No hay archivos de fuente que sirvan para "${familia}".`);
  m.archivosFuente = m.archivosFuente.filter((f) => f.familia !== familia);
  fs.mkdirSync(path.join(dir, 'fuentes'), {recursive: true});
  for (const n of nuevas) {
    const archivo = `fuentes/${slug(familia)}-${slug(n.peso)}${path.extname(n.de).toLowerCase()}`;
    fs.copyFileSync(n.de, path.join(dir, archivo));
    m.archivosFuente.push({familia, archivo, peso: n.peso});
  }
  if (uso !== 'texto') m.fuentes.titulo = familia;
  if (uso !== 'titulo') m.fuentes.texto = familia;
  guardar(dir, m);
  console.log(`Fuente ${familia} lista para ${m.nombre} (pesos: ${nuevas.map((n) => n.peso).join(', ')}).`);
};

export const corregir = (marcaPedida, texto, {general = false} = {}) => {
  if (!texto?.trim()) falla('Falta el texto de la corrección.');
  const archivo = general ? GENERALES : path.join(MARCAS, resolver(marcaPedida), 'correcciones.md');
  const previo = fs.existsSync(archivo) ? fs.readFileSync(archivo, 'utf8') : '# Correcciones para todas las marcas\n\n';
  const linea = texto.trim().replace(/\s+/g, ' ');
  if (previo.includes(`] ${linea}\n`)) return console.log('Esa corrección ya estaba guardada.');
  fs.mkdirSync(path.dirname(archivo), {recursive: true});
  fs.writeFileSync(archivo, `${previo.trimEnd()}\n${previo.trimEnd().includes('\n') ? '' : '\n'}* [${new Date().toISOString().slice(0, 10)}] ${linea}\n`);
  console.log(`Guardada en ${archivo}`);
};

/** Todo lo aprendido, en el orden en que manda: lo de la marca gana. */
export const memoria = (marcaPedida) => {
  const s = resolver(marcaPedida);
  const dir = path.join(MARCAS, s);
  console.log(`# Marca\n${fs.readFileSync(path.join(dir, 'marca.json'), 'utf8')}`);
  for (const f of [GENERALES, path.join(dir, 'correcciones.md')]) if (fs.existsSync(f)) console.log(fs.readFileSync(f, 'utf8'));
  const refs = referentes(s);
  console.log(refs.length ? '# Referentes aprobados, del más nuevo al más viejo' : '# Todavía no hay videos aprobados de esta marca');
  for (const r of refs) console.log(`\n${r.dir}\n${JSON.stringify(r.ficha, null, 2)}`);
};

export const referentes = (s) => {
  const base = path.join(MARCAS, s, 'referentes');
  if (!fs.existsSync(base)) return [];
  return fs
    .readdirSync(base)
    .map((d) => path.join(base, d))
    .filter((d) => fs.existsSync(path.join(d, 'ficha.json')))
    .map((dir) => ({dir, ficha: leer(path.join(dir, 'ficha.json'))}))
    .sort((a, b) => b.ficha.aprobado.localeCompare(a.ficha.aprobado));
};
