import {pila} from '../estilo';
import {ajustar, entra, type PropsEscena} from './comun';

type Lado = {titulo: string; texto: string; en?: number};

/** Dos bloques, uno encima del otro: antes y después, sin y con. */
export const Comparacion = ({antes, despues, t, duracion, caja, colores, marca}: PropsEscena & {antes: Lado; despues: Lado}) => {
  const alto = (caja.alto - 28) / 2;
  const bloque = (lado: Lado, fuerte: boolean, en: number) => {
    const e = entra(t, en);
    const fondo = fuerte ? colores.acento : `${colores.texto}1c`;
    return (
      <div
        style={{
          height: alto,
          boxSizing: 'border-box',
          padding: '0 48px',
          borderRadius: 36,
          backgroundColor: fondo,
          color: fuerte ? colores.sobreAcento : colores.texto,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 14,
          opacity: Math.min(1, e),
          transform: `translateX(${(1 - e) * (fuerte ? 90 : -90)}px)`,
        }}
      >
        <div style={{fontFamily: pila(marca.fuentes.texto), fontWeight: 600, fontSize: 40, opacity: 0.8}}>{lado.titulo}</div>
        <div style={{fontFamily: pila(marca.fuentes.titulo), fontWeight: 800, lineHeight: 1.1, fontSize: ajustar(lado.texto, caja.ancho - 100, alto - 130, {max: 92, linea: 1.1})}}>
          {lado.texto}
        </div>
      </div>
    );
  };
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: 28}}>
      {bloque(antes, false, antes.en ?? 0.1)}
      {bloque(despues, true, despues.en ?? duracion * 0.4)}
    </div>
  );
};
