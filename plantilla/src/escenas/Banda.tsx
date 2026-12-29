// Lo que va DELANTE del presentador, a la altura de los subtítulos. Mientras
// está en pantalla los subtítulos ceden: un solo texto legible a la vez.
import {pila, titular} from '../estilo';
import {ajustar, entra, type PropsEscena} from './comun';

const SOMBRA = '0 18px 50px rgba(0,0,0,0.55)';

/** Letrero: etiqueta pequeña y el mensaje del momento en grande. */
export const Letrero = ({texto, etiqueta, resalta = [], t, caja, colores, marca}: PropsEscena & {texto: string; etiqueta?: string; resalta?: string[]}) => {
  const e = entra(t, 0, 0.3);
  const alto = caja.alto * (etiqueta ? 0.62 : 0.8);
  const s = ajustar(texto, caja.ancho * 0.86, alto, {max: 120, factor: marca.fuentes.titulo ? 0.62 : 0.46, linea: 1.02});
  const claves = resalta.flatMap((r) => r.toLowerCase().split(/\s+/));
  return (
    <div style={{alignSelf: 'center', maxWidth: '100%', padding: '22px 40px 26px', borderRadius: 26, backgroundColor: colores.superficie, border: `2px solid ${colores.linea}`, boxShadow: SOMBRA, textAlign: 'center', opacity: Math.min(1, e * 1.6), transform: `translateY(${(1 - e) * 30}px) scale(${0.92 + 0.08 * e})`}}>
      {etiqueta ? <div style={{fontFamily: pila(marca.fuentes.texto), fontSize: 26, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: colores.acento, marginBottom: 6}}>{etiqueta}</div> : null}
      <div style={{fontFamily: titular(marca), fontWeight: marca.fuentes.titulo ? 800 : 400, fontSize: s, lineHeight: 1.02, textTransform: 'uppercase', color: colores.sobreSuperficie}}>
        {texto.split(/\s+/).map((p, i) => (
          <span key={i} style={{color: claves.includes(p.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')) ? colores.acento : colores.sobreSuperficie}}>
            {i ? ' ' : ''}
            {p}
          </span>
        ))}
      </div>
    </div>
  );
};

/** Botón del llamado a la acción, con el cursor que llega y hace clic. */
export const Boton = ({texto, clicEn = 0.9, t, colores, marca}: PropsEscena & {texto: string; clicEn?: number}) => {
  const e = entra(t, 0, 0.3);
  const llega = entra(t, clicEn - 0.5, 0.45);
  const clic = t >= clicEn && t < clicEn + 0.14 ? 0.94 : 1;
  return (
    <div style={{alignSelf: 'center', position: 'relative', opacity: Math.min(1, e * 1.6), transform: `scale(${(0.8 + 0.2 * e) * clic})`}}>
      <div style={{padding: '22px 54px', borderRadius: 999, backgroundColor: colores.acento, color: colores.sobreAcento, fontFamily: pila(marca.fuentes.texto), fontSize: 46, fontWeight: 800, boxShadow: SOMBRA}}>{texto}</div>
      <svg width={62} height={62} viewBox="0 0 24 24" style={{position: 'absolute', right: -10 + (1 - llega) * -160, bottom: -34 - (1 - llega) * 120, opacity: Math.min(1, llega * 2), filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))'}}>
        <path d="M5 3l14 7.5-6 1.6L10.5 19z" fill="#fff" stroke="#111" strokeWidth={1.2} strokeLinejoin="round" />
      </svg>
    </div>
  );
};
