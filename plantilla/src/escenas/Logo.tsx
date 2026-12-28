import {Img, staticFile} from 'remotion';
import {pila} from '../estilo';
import {ajustar, entra, type PropsEscena} from './comun';

/** Cierre: logo de la marca (o su nombre) y el llamado a la acción. */
export const Logo = ({texto, t, caja, colores, marca}: PropsEscena & {texto?: string}) => {
  const e = entra(t, 0.05, 0.5);
  const l = entra(t, 0.4);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 56, textAlign: 'center', color: colores.texto}}>
      {marca.logo ? (
        <Img src={staticFile(marca.logo)} style={{maxWidth: caja.ancho * 0.7, maxHeight: caja.alto * 0.4, objectFit: 'contain', transform: `scale(${0.8 + 0.2 * e})`}} />
      ) : (
        <div style={{fontFamily: pila(marca.fuentes.titulo), fontWeight: 800, fontSize: ajustar(marca.nombre, caja.ancho, caja.alto * 0.4), transform: `scale(${0.8 + 0.2 * e})`}}>
          {marca.nombre}
        </div>
      )}
      {texto ? (
        <div style={{fontFamily: pila(marca.fuentes.texto), fontWeight: 650, lineHeight: 1.2, fontSize: ajustar(texto, caja.ancho, caja.alto * 0.35, {max: 72, linea: 1.2}), opacity: Math.min(1, l)}}>
          {texto}
        </div>
      ) : null}
    </div>
  );
};
