import {pila} from '../estilo';
import {ajustar, entra, type PropsEscena} from './comun';

/** Texto grande que entra palabra por palabra. `resalta`: palabras con color. */
export const Titulo = ({
  texto,
  resalta = [],
  apoyo,
  tiempos,
  t,
  caja,
  modo,
  colores,
  marca,
}: PropsEscena & {texto: string; resalta?: string[]; apoyo?: string; tiempos?: number[]}) => {
  const s = ajustar(texto, caja.ancho, caja.alto * (apoyo ? 0.72 : 1));
  const limpia = (p: string) => p.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const claves = resalta.flatMap((r) => r.split(/\s+/)).map(limpia);
  const encima = modo === 'encima';
  const base = encima ? marca.colores.claro : colores.texto;
  const sombra = encima ? `0 4px 28px ${marca.colores.oscuro}` : undefined;
  return (
    <div style={{fontFamily: pila(marca.fuentes.titulo), textAlign: 'center'}}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: s * 0.27,
          fontSize: s,
          fontWeight: 800,
          lineHeight: 1.08,
          letterSpacing: '-0.02em',
        }}
      >
        {texto.split(/\s+/).map((p, i) => {
          const e = entra(t, tiempos?.[i] ?? 0.05 + i * 0.09);
          return (
            <span
              key={i}
              style={{
                color: claves.includes(limpia(p)) ? colores.acento : base,
                textShadow: sombra,
                opacity: Math.min(1, e),
                transform: `translateY(${(1 - e) * 40}px) scale(${0.85 + 0.15 * e})`,
              }}
            >
              {p}
            </span>
          );
        })}
      </div>
      {apoyo ? (
        <div
          style={{
            marginTop: s * 0.35,
            fontFamily: pila(marca.fuentes.texto),
            fontSize: Math.max(38, s * 0.36),
            fontWeight: 500,
            lineHeight: 1.3,
            color: base,
            textShadow: sombra,
            opacity: Math.min(1, entra(t, 0.5)) * 0.85,
          }}
        >
          {apoyo}
        </div>
      ) : null}
    </div>
  );
};
