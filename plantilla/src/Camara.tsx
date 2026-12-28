import {Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Plan} from './tipos';

const ENTRADA = 0.3;
const suave = Easing.bezier(0.22, 1, 0.36, 1);
const limite = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** 0 fuera de la escena, 1 dentro, con entrada y salida suaves. */
export const presencia = (t: number, desde: number, hasta: number, paso = ENTRADA) => {
  const p = Math.min(paso, (hasta - desde) / 3);
  return Math.min(
    interpolate(t, [desde, desde + p], [0, 1], {...limite, easing: suave}),
    interpolate(t, [hasta - p, hasta], [1, 0], {...limite, easing: Easing.inOut(Easing.quad)}),
  );
};

export const escalaEn = (plan: Plan, t: number) => {
  const m = plan.camara.find((c) => t >= c.desde && t < c.hasta);
  if (!m) return 1;
  if (m.tipo === 'corte') return m.escala;
  if (m.tipo === 'empuje') {
    return interpolate(t, [m.desde, m.hasta], [1, m.escala], limite);
  }
  return 1 + (m.escala - 1) * presencia(t, m.desde, m.hasta);
};

/** Cuánto está el presentador dentro de su tarjeta (0 = pantalla completa). */
export const tarjetaEn = (plan: Plan, t: number) => {
  const tarjetas = plan.escenas.filter((e) => e.modo === 'tarjeta');
  return tarjetas.reduce((max, e) => {
    if (t < e.desde || t > e.hasta) return max;
    // Dos escenas de tarjeta seguidas no devuelven al presentador entre una y otra.
    const antes = tarjetas.some((o) => o !== e && Math.abs(o.hasta - e.desde) < 0.05);
    const despues = tarjetas.some((o) => o !== e && Math.abs(o.desde - e.hasta) < 0.05);
    return Math.max(max, presencia(t, antes ? e.desde - 1 : e.desde, despues ? e.hasta + 1 : e.hasta));
  }, 0);
};

export const cajaTarjeta = (ancho: number, alto: number) => ({
  x: ancho * 0.055,
  y: alto * 0.52,
  ancho: ancho * 0.89,
  alto: alto * 0.4,
});

export const Camara = ({plan}: {plan: Plan}) => {
  const {fps, width, height} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const escala = escalaEn(plan, t);
  const p = tarjetaEn(plan, t);
  const caja = cajaTarjeta(width, height);
  const mezcla = (a: number, b: number) => a + (b - a) * p;
  const {foco} = plan.video;

  return (
    <div
      style={{
        position: 'absolute',
        left: mezcla(0, caja.x),
        top: mezcla(0, caja.y),
        width: mezcla(width, caja.ancho),
        height: mezcla(height, caja.alto),
        borderRadius: mezcla(0, width * 0.045),
        overflow: 'hidden',
        zIndex: p > 0 ? 2 : 0,
      }}
    >
      <OffthreadVideo
        src={staticFile(plan.video.archivo)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: `${foco.x * 100}% ${foco.y * 100}%`,
          transform: `scale(${escala})`,
          transformOrigin: `${foco.x * 100}% ${foco.y * 100}%`,
        }}
      />
    </div>
  );
};
