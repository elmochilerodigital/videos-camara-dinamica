import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {presencia} from './Camara';
import {ESCENAS} from './escenas';
import {paleta} from './estilo';
import type {Caja, Escena, Plan} from './tipos';

export const cajaDeEscena = (escena: Escena, plan: Plan): Caja => {
  const {ancho, alto} = plan.salida;
  if (escena.zona) return escena.zona;
  if (escena.modo === 'encima') return plan.zonaLibre;
  // Los márgenes dejan libre lo que tapa la interfaz de Instagram y TikTok.
  if (escena.modo === 'tarjeta') {
    return {x: ancho * 0.075, y: alto * 0.09, ancho: ancho * 0.85, alto: alto * 0.33};
  }
  return {x: ancho * 0.085, y: alto * 0.13, ancho: ancho * 0.83, alto: alto * 0.56};
};

export const CapaEscena = ({escena, plan}: {escena: Escena; plan: Plan}) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const duracion = escena.hasta - escena.desde;
  const p = presencia(t, 0, duracion, 0.22);
  // Entre dos escenas pegadas el fondo no se desvanece: no asoma el presentador.
  const pegada = (a: number, b: number) =>
    plan.escenas.some(
      (o) => o !== escena && o.modo !== 'encima' && Math.abs((a === 0 ? o.hasta : o.desde) - b) < 0.05,
    );
  const fondo = presencia(
    t,
    pegada(0, escena.desde) ? -1 : 0,
    pegada(1, escena.hasta) ? duracion + 1 : duracion,
    0.22,
  );
  const Componente = ESCENAS[escena.tipo];
  if (!Componente) throw new Error(`No existe la escena "${escena.tipo}"`);
  const colores = paleta(plan.marca, escena.fondo);
  const caja = cajaDeEscena(escena, plan);

  return (
    <AbsoluteFill style={{zIndex: escena.modo === 'encima' ? 3 : 1}}>
      {escena.modo === 'encima' ? null : (
        <AbsoluteFill style={{backgroundColor: colores.fondo, opacity: fondo}} />
      )}
      <div
        style={{
          position: 'absolute',
          left: caja.x,
          top: caja.y,
          width: caja.ancho,
          height: caja.alto,
          opacity: p,
          transform: `translateY(${(1 - p) * 36}px)`,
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
        />
      </div>
    </AbsoluteFill>
  );
};
