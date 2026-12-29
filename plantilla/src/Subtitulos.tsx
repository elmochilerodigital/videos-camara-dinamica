// Inspirados en Popping Word Captions, de los elementos de Remotion.
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {contraste, mezcla, paleta} from './estilo';
import palabrasJson from './palabras.json';
import type {Palabra, Plan} from './tipos';

const palabras = palabrasJson as Palabra[];
export const FUENTE_SUBTITULOS = 'Montserrat';

const CONECTORES = new Set('a al de del el la los las en con por para que y o u e un una unos unas su sus tu tus mi mis lo le se te me no ni si como qué cuál cuáles más muy'.split(' '));
const limpia = (p: string) => p.replace(/[.,;:"“”()]/g, '');
const esConector = (p: string) => CONECTORES.has(limpia(p).toLowerCase());

export type Bloque = {i: number; p: Palabra}[];

/**
 * Parte la transcripción en renglones cortos. Un renglón nunca junta dos ideas:
 * corta en toda coma, punto o pausa, y no termina en conector.
 */
export const bloques = (lista: Palabra[], maxLetras = 19, maxPalabras = 4): Bloque[] => {
  const frases: Bloque[] = [];
  lista.forEach((p, i) => {
    const actual = frases[frases.length - 1];
    const previa = actual?.[actual.length - 1].p;
    if (previa && p.desde - previa.hasta < 0.35 && !/[.,;:?!…]$/.test(previa.texto)) actual.push({i, p});
    else frases.push([{i, p}]);
  });
  const largo = (f: Bloque) => f.map((x) => limpia(x.p.texto)).join(' ').length;
  const cabe = (f: Bloque) => f.length <= maxPalabras && largo(f) <= maxLetras;
  const salida: Bloque[] = [];
  for (const frase of frases) {
    // De todas las formas de partir la frase, la más pareja con menos renglones.
    const mejor: {costo: number; desde: number}[] = [{costo: 0, desde: 0}];
    for (let fin = 1; fin <= frase.length; fin++) {
      mejor[fin] = {costo: Infinity, desde: fin - 1};
      for (let ini = fin - 1; ini >= 0; ini--) {
        const f = frase.slice(ini, fin);
        if (f.length > 1 && !cabe(f)) break;
        const cola = fin < frase.length && esConector(f[f.length - 1].p.texto) ? 900 : 0;
        const costo = mejor[ini].costo + 150 + (maxLetras - largo(f)) ** 2 + cola;
        if (costo < mejor[fin].costo) mejor[fin] = {costo, desde: ini};
      }
    }
    const partes: Bloque[] = [];
    for (let fin = frase.length; fin > 0; fin = mejor[fin].desde) partes.unshift(frase.slice(mejor[fin].desde, fin));
    salida.push(...partes);
  }
  return salida;
};

/** Ventanas en que los subtítulos ceden: un solo texto legible a la vez. */
export const ceden = (plan: Plan, t: number) =>
  plan.escenas.some((e) => {
    const cede = e.subtitulos === false || (e.subtitulos === undefined && (e.modo === 'banda' || e.tipo === 'logo'));
    return cede && t >= e.desde - 0.12 && t < e.hasta;
  });

const BORDE = '#000000';
const TEXTO = '#ffffff';

/** El color de la marca que se distingue del borde negro, de las letras blancas y del fondo. */
export const colorActivo = (plan: Plan, fondo?: string) => {
  const {principal, acento} = plan.marca.colores;
  const sirve = (c: string) => contraste(c, BORDE) >= 3 && contraste(c, TEXTO) >= 1.25 && (!fondo || contraste(c, fondo) >= 1.2);
  return [principal, acento].find(sirve) ?? [0.25, 0.4, 0.55].map((k) => mezcla(principal, TEXTO, k)).find(sirve) ?? '#ffd400';
};

export const Subtitulos = ({plan}: {plan: Plan}) => {
  const {fps, width, height} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const {activos, y, tamano, mayusculas, fuente} = plan.subtitulos;
  if (!activos || ceden(plan, t)) return null;

  const todos = bloques(palabras);
  const i = todos.findIndex((b, n) => {
    const siguiente = todos[n + 1]?.[0].p.desde ?? Infinity;
    return t >= b[0].p.desde && t < Math.min(b[b.length - 1].p.hasta + 0.4, siguiente);
  });
  if (i < 0) return null;
  const bloque = todos[i];
  const letras = bloque.map(({p}) => limpia(p.texto)).join(' ').length;
  const s = Math.min(width * tamano, (width * 0.86) / (letras * (mayusculas ? 0.79 : 0.65)));
  const motion = plan.escenas.find((e) => e.modo === 'pantalla' && t >= e.desde && t < e.hasta);
  const vivo = colorActivo(plan, motion && paleta(plan.marca, motion.fondo).fondo);
  // La última palabra que empezó sigue encendida hasta que llega la otra.
  const suena = bloque.reduce((x, {p}, n) => (t >= p.desde ? n : x), 0);

  return (
    <div
      style={{
        position: 'absolute',
        top: height * y,
        left: 0,
        right: 0,
        textAlign: 'center',
        whiteSpace: 'nowrap',
        fontFamily: `"${fuente ?? FUENTE_SUBTITULOS}", "Inter Variable", sans-serif`,
        fontWeight: 700,
        fontSize: s,
        lineHeight: 1.5,
        wordSpacing: '0.12em',
        color: TEXTO,
        WebkitTextStroke: `${s / 7}px ${BORDE}`,
        paintOrder: 'stroke fill',
      }}
    >
      {bloque.map(({i: n, p}, k) => {
        const activa = k === suena;
        const dura = Math.max(p.hasta - p.desde, 0.12);
        const entra = spring({fps, frame: (t - p.desde) * fps, config: {damping: 200}, durationInFrames: 4});
        const sale = interpolate(t - p.desde, [dura * 0.6, dura], [1, 0.4], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <span key={n}>
            {k ? ' ' : ''}
            <span style={{display: 'inline-block', transformOrigin: 'center bottom', color: activa ? vivo : TEXTO, transform: `scale(${activa ? 1 + 0.07 * Math.min(entra, sale) : 1})`}}>
              {mayusculas ? limpia(p.texto).toUpperCase() : limpia(p.texto)}
            </span>
          </span>
        );
      })}
    </div>
  );
};
