// Lo que vive DETRÁS del presentador y no necesita una escena propia.
import {Img, OffthreadVideo, staticFile} from 'remotion';
import {titular} from '../estilo';
import {ajustar, entra, vaiven, type PropsEscena} from './comun';

/** Fotos o videos de apoyo detrás. Uno solo ocupa todo el ancho; varios se reparten. */
export const MediaDetras = ({archivos, cada = 0.15, t, caja}: PropsEscena & {archivos: string[]; cada?: number}) => {
  const n = archivos.length;
  const hueco = 18;
  const ancho = (caja.ancho - hueco * (n - 1)) / n;
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', gap: hueco, alignItems: 'flex-start'}}>
      {archivos.map((a, i) => {
        const e = entra(t, i * cada);
        const estilo = {width: '100%', height: '100%', objectFit: 'cover'} as const;
        return (
          <div key={i} style={{width: ancho, height: n === 1 ? caja.alto : Math.min(caja.alto, ancho * 1.5), borderRadius: 28, border: '5px solid #fff', overflow: 'hidden', opacity: Math.min(1, e * 1.6), transform: `translateY(${(1 - e) * -60}px)`}}>
            {/\.(mp4|mov|m4v|webm)$/i.test(a) ? <OffthreadVideo muted src={staticFile(a)} style={estilo} /> : <Img src={staticFile(a)} style={estilo} />}
          </div>
        );
      })}
    </div>
  );
};

/** Palabra gigante detrás de la persona. Se lee por los lados: máximo dos palabras cortas. */
export const PalabraDetras = ({texto, t, caja, colores, marca}: PropsEscena & {texto: string}) => {
  const e = entra(t, 0, 0.35);
  const s = ajustar(texto, caja.ancho, caja.alto, {max: 520, factor: marca.fuentes.titulo ? 0.62 : 0.5, linea: 0.95});
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: titular(marca), fontSize: s, lineHeight: 0.95, color: colores.acento, textTransform: 'uppercase', opacity: Math.min(1, e * 1.5), transform: `scale(${0.8 + 0.2 * e + 0.012 * vaiven(t)})`}}>
      {texto}
    </div>
  );
};
