import {useCurrentFrame, useVideoConfig} from 'remotion';
import {tarjetaEn} from './Camara';
import {contraste, pila} from './estilo';
import palabrasJson from './palabras.json';
import type {Palabra, Plan} from './tipos';

const palabras = palabrasJson as Palabra[];

/** Agrupa las palabras en bloques cortos, sin partir una pausa ni una frase. */
export const agrupar = (lista: Palabra[], maxLetras = 20, maxPalabras = 4) => {
  const bloques: Palabra[][] = [];
  for (const p of lista) {
    const actual = bloques[bloques.length - 1];
    const previa = actual?.[actual.length - 1];
    const letras = actual ? actual.map((x) => x.texto).join(' ').length + 1 + p.texto.length : 0;
    const cabe =
      previa &&
      actual.length < maxPalabras &&
      letras <= maxLetras &&
      p.desde - previa.hasta < 0.45 &&
      !/[.?!:]$/.test(previa.texto);
    if (cabe) actual.push(p);
    else bloques.push([p]);
  }
  return bloques;
};

const TEXTO_PROPIO = new Set(['titulo', 'logo']);

export const Subtitulos = ({plan}: {plan: Plan}) => {
  const {fps, width, height} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const {activos, y, tamano, estilo, mayusculas} = plan.subtitulos;
  if (!activos) return null;

  const escena = plan.escenas.find((e) => t >= e.desde && t < e.hasta);
  if (escena && !(escena.subtitulos ?? !TEXTO_PROPIO.has(escena.tipo))) return null;

  const bloques = agrupar(palabras);
  const i = bloques.findIndex((b, n) => {
    const siguiente = bloques[n + 1]?.[0].desde ?? Infinity;
    return t >= b[0].desde && t < Math.min(b[b.length - 1].hasta + 0.35, siguiente);
  });
  if (i < 0) return null;

  const pantalla = escena?.modo === 'pantalla';
  // En tarjeta van entre los gráficos y la cara; en pantalla, bajo la escena.
  const tarjeta = tarjetaEn(plan, t);
  const arriba = tarjeta > 0.5 ? height * 0.445 : pantalla ? height * 0.73 : height * y;
  // Mientras el presentador entra o sale de su tarjeta el texto se esconde: no le pasa por la cara.
  const visible = Math.max(0, Math.min(1, tarjeta > 0.5 ? (tarjeta - 0.75) / 0.25 : 1 - tarjeta / 0.25));
  const {claro, oscuro, acento, principal} = plan.marca.colores;
  const vivo = [acento, principal].find((c) => contraste(c, oscuro) >= 3) ?? claro;

  return (
    <div
      style={{
        position: 'absolute',
        zIndex: 4,
        top: arriba,
        opacity: visible,
        left: width * 0.07,
        right: width * 0.07,
        textAlign: 'center',
        fontFamily: pila(plan.marca.fuentes.texto),
        fontWeight: 700,
        fontSize: width * tamano,
        lineHeight: 1.15,
        color: claro,
        textShadow: `0 0 ${width * 0.004}px ${oscuro}, 0 ${width * 0.003}px ${width * 0.016}px ${oscuro}`,
      }}
    >
      {bloques[i].map((p, n) => (
        <span
          key={n}
          style={{color: estilo === 'resaltado' && t >= p.desde && t < p.hasta + 0.08 ? vivo : claro}}
        >
          {n ? ' ' : ''}
          {mayusculas ? p.texto.toUpperCase() : p.texto}
        </span>
      ))}
    </div>
  );
};
