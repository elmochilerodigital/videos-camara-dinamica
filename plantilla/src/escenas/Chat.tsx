import {interpolate} from 'remotion';
import {pila} from '../estilo';
import {ajustar, entra, type PropsEscena} from './comun';

/** Ventana de chat donde se teclea un mensaje y, si hay, aparece la respuesta. */
export const Chat = ({
  mensaje,
  respuesta,
  titulo = 'Chat',
  segundosEscribiendo,
  t,
  duracion,
  caja,
  colores,
  marca,
}: PropsEscena & {
  mensaje: string;
  respuesta?: string;
  titulo?: string;
  segundosEscribiendo?: number;
}) => {
  // Se teclea rápido para que quede tiempo de leer el mensaje completo.
  const escribe = segundosEscribiendo ?? Math.min(1.4, duracion * 0.35);
  const letras = Math.floor(
    interpolate(t, [0.2, 0.2 + escribe], [0, mensaje.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );
  const {claro, oscuro} = marca.colores;
  const alto = caja.alto * (respuesta ? 0.36 : 0.62);
  const s = ajustar(mensaje, caja.ancho - 150, alto, {max: 62, min: 30, linea: 1.32});
  const r = entra(t, 0.2 + escribe + 0.35);
  return (
    <div
      style={{
        borderRadius: 40,
        overflow: 'hidden',
        backgroundColor: claro,
        color: oscuro,
        fontFamily: pila(marca.fuentes.texto),
        boxShadow: '0 24px 70px rgba(0,0,0,0.32)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '26px 36px',
          fontSize: 34,
          fontWeight: 600,
          borderBottom: `2px solid ${oscuro}1f`,
        }}
      >
        <div style={{width: 22, height: 22, borderRadius: '50%', backgroundColor: colores.acento}} />
        {titulo}
      </div>
      <div style={{padding: 36, display: 'flex', flexDirection: 'column', gap: 26}}>
        <div style={{backgroundColor: `${oscuro}12`, borderRadius: 30, padding: '28px 36px', fontSize: s, lineHeight: 1.32, fontWeight: 500, position: 'relative'}}>
          {/* El texto completo reserva el espacio: la ventana no crece al escribir. */}
          <span>{mensaje.slice(0, letras)}</span>
          {letras < mensaje.length ? (
            <span style={{borderLeft: `5px solid ${oscuro}`, marginLeft: 2}} />
          ) : null}
          <span style={{opacity: 0}}>{mensaje.slice(letras)}</span>
        </div>
        {respuesta ? (
          <div style={{fontSize: s * 0.92, lineHeight: 1.32, padding: '0 36px', opacity: Math.min(1, r), transform: `translateY(${(1 - r) * 24}px)`}}>
            {respuesta}
          </div>
        ) : null}
      </div>
    </div>
  );
};
