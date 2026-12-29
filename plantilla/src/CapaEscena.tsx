import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {ESCENAS} from './escenas';
import {Escenario} from './escenas/piezas';
import {paleta} from './estilo';
import type {Caja, Escena, Plan} from './tipos';

// Lo que sobrevive al recorte 4:5 de los feeds: fuera de esa franja nada importante.
export const SEGURA = {arriba: 0.15, abajo: 0.85, lado: 0.055};

export const cabezaEnPx = (plan: Plan) => {
  const {ancho, alto} = plan.salida;
  const c = plan.cabeza ?? {arriba: 0.2, hombros: 0.55, izquierda: 0.28, derecha: 0.72};
  return {arriba: c.arriba * alto, hombros: c.hombros * alto, izquierda: c.izquierda * ancho, derecha: c.derecha * ancho};
};

export const cajaDeEscena = (escena: Escena, plan: Plan): Caja => {
  const {ancho, alto} = plan.salida;
  const lado = ancho * SEGURA.lado;
  // Detrás solo funciona en la banda alta: más abajo el cuerpo ocupa todo el ancho.
  if (escena.modo === 'detras') {
    const fondo = Math.min(cabezaEnPx(plan).hombros, alto * 0.55);
    return {x: lado, y: alto * SEGURA.arriba, ancho: ancho - 2 * lado, alto: fondo - alto * SEGURA.arriba};
  }
  if (escena.modo === 'banda') return {x: ancho * 0.08, y: alto * 0.61, ancho: ancho * 0.84, alto: alto * 0.18};
  // Pantalla: el gráfico arriba y la banda de texto debajo, con aire entre los dos.
  const propio = escena.subtitulos === false;
  return {x: ancho * SEGURA.lado, y: alto * (propio ? 0.2 : 0.17), ancho: ancho * (1 - 2 * SEGURA.lado), alto: alto * (propio ? 0.6 : 0.41)};
};

const limite = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const CapaEscena = ({escena, plan}: {escena: Escena; plan: Plan}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const duracion = escena.hasta - escena.desde;
  const Componente = ESCENAS[escena.tipo];
  if (!Componente) throw new Error(`No existe la escena "${escena.tipo}"`);
  const pantalla = escena.modo === 'pantalla';
  const colores = paleta(plan.marca, escena.modo === 'detras' ? 'oscuro' : escena.fondo);
  const caja = cajaDeEscena(escena, plan);
  // Pantalla corta en seco. Lo demás se despide rápido para no chocar con lo que sigue.
  const sale = pantalla ? 1 : interpolate(t, [duracion - 0.16, duracion], [1, 0], limite);

  return (
    <AbsoluteFill>
      {pantalla ? <Escenario t={escena.desde + t} colores={colores} /> : null}
      <div
        style={{
          position: 'absolute',
          left: caja.x,
          top: caja.y,
          width: caja.ancho,
          height: caja.alto,
          opacity: sale,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Componente
          {...escena.props}
          t={t}
          duracion={duracion}
          caja={caja}
          modo={escena.modo}
          colores={colores}
          marca={plan.marca}
          cabeza={cabezaEnPx(plan)}
          video={{archivo: plan.video.archivo, desde: escena.desde}}
        />
      </div>
    </AbsoluteFill>
  );
};
