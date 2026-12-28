import {Img, OffthreadVideo, staticFile, useVideoConfig} from 'remotion';
import {pila} from '../estilo';
import {entra, type PropsEscena} from './comun';

/** Imagen o video de apoyo. `completa` llena la pantalla; si no, va en tarjeta. */
export const Media = ({
  archivo,
  pie,
  completa = false,
  empiezaEn = 0,
  t,
  duracion,
  caja,
  colores,
  marca,
}: PropsEscena & {
  archivo: string;
  pie?: string;
  completa?: boolean;
  empiezaEn?: number;
}) => {
  const {fps, width, height} = useVideoConfig();
  const esVideo = /\.(mp4|mov|webm|m4v)$/i.test(archivo);
  const e = entra(t, 0, 0.45);
  const acerca = 1 + 0.06 * (t / duracion);
  const estilo = {
    width: '100%',
    height: '100%',
    objectFit: completa ? ('cover' as const) : ('contain' as const),
    transform: completa ? `scale(${acerca})` : undefined,
  };
  const media = esVideo ? (
    <OffthreadVideo muted src={staticFile(archivo)} startFrom={Math.round(empiezaEn * fps)} style={estilo} />
  ) : (
    <Img src={staticFile(archivo)} style={estilo} />
  );
  if (completa) {
    return (
      <div style={{position: 'absolute', left: -caja.x, top: -caja.y, width, height, overflow: 'hidden'}}>
        {media}
      </div>
    );
  }
  return (
    <div style={{height: '100%', display: 'flex', flexDirection: 'column', gap: 24, transform: `scale(${0.88 + 0.12 * e})`}}>
      <div style={{flex: 1, minHeight: 0, borderRadius: 32, overflow: 'hidden'}}>{media}</div>
      {pie ? (
        <div style={{textAlign: 'center', fontFamily: pila(marca.fuentes.texto), fontWeight: 600, fontSize: 46, color: colores.texto}}>
          {pie}
        </div>
      ) : null}
    </div>
  );
};
