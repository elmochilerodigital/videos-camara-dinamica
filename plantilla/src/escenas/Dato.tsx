import {Easing, interpolate} from 'remotion';
import {pila} from '../estilo';
import {ajustar, type PropsEscena} from './comun';

/** Cifra que cuenta hasta su valor, con una frase corta debajo. */
export const Dato = ({
  valor,
  desde = 0,
  antes = '',
  despues = '',
  decimales = 0,
  texto,
  t,
  duracion,
  caja,
  modo,
  colores,
  marca,
}: PropsEscena & {
  valor: number;
  desde?: number;
  antes?: string;
  despues?: string;
  decimales?: number;
  texto?: string;
}) => {
  const formato = (n: number) =>
    antes +
    n.toLocaleString('es-CO', {minimumFractionDigits: decimales, maximumFractionDigits: decimales}) +
    despues;
  const n = interpolate(t, [0.1, Math.min(1.1, duracion * 0.6)], [desde, valor], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const s = ajustar(formato(valor).replace(/\s/g, '.'), caja.ancho, caja.alto * 0.62, {max: 330, factor: 0.64});
  const encima = modo === 'encima';
  const sombra = encima ? `0 4px 28px ${marca.colores.oscuro}` : undefined;
  return (
    <div style={{textAlign: 'center', textShadow: sombra}}>
      <div
        style={{
          fontFamily: pila(marca.fuentes.titulo),
          fontWeight: 800,
          fontSize: s,
          lineHeight: 1,
          letterSpacing: '-0.03em',
          whiteSpace: 'nowrap',
          fontVariantNumeric: 'tabular-nums',
          color: colores.acento,
        }}
      >
        {formato(n)}
      </div>
      {texto ? (
        <div
          style={{
            marginTop: 24,
            fontFamily: pila(marca.fuentes.texto),
            fontWeight: 600,
            fontSize: ajustar(texto, caja.ancho, caja.alto * 0.28, {max: 64}),
            lineHeight: 1.2,
            color: encima ? marca.colores.claro : colores.texto,
          }}
        >
          {texto}
        </div>
      ) : null}
    </div>
  );
};
