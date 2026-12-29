import {Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Plan} from './tipos';

const limite = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ENTRA = 4 / 30;
const SUELTA = 8 / 30;

/** Zoom de énfasis: entra en unos 4 cuadros, se sostiene y suelta. */
export const escalaEn = (plan: Plan, t: number) => {
  const z = plan.zooms.find((c) => t >= c.desde && t < c.hasta);
  if (!z) return 1;
  const escala = z.escala ?? 1.12;
  const entra = interpolate(t, [z.desde, z.desde + ENTRA], [0, 1], {...limite, easing: Easing.out(Easing.cubic)});
  const sale = z.tipo === 'sostenido' ? 1 : interpolate(t, [z.hasta - SUELTA, z.hasta], [1, 0], {...limite, easing: Easing.inOut(Easing.quad)});
  return 1 + (escala - 1) * Math.min(entra, sale);
};

const useEstilo = (plan: Plan) => {
  const {fps} = useVideoConfig();
  const t = useCurrentFrame() / fps;
  const {foco} = plan.video;
  const punto = `${foco.x * 100}% ${foco.y * 100}%`;
  return {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: punto,
    transform: `scale(${escalaEn(plan, t)})`,
    transformOrigin: punto,
  } as const;
};

/** El presentador a sangre: la capa base de todo el video. La voz va aparte, en Video. */
export const Presentador = ({plan}: {plan: Plan}) => (
  <OffthreadVideo muted src={staticFile(plan.video.archivo)} style={useEstilo(plan)} />
);

/**
 * La máscara del recorte, multiplicada sobre lo que tenga debajo. Derecha deja
 * solo a la persona; invertida le abre un hueco con su forma a lo de atrás.
 */
export const Mascara = ({plan, invertida = false}: {plan: Plan; invertida?: boolean}) => (
  <OffthreadVideo
    muted
    src={staticFile(plan.video.silueta)}
    style={{...useEstilo(plan), mixBlendMode: 'multiply', filter: `${invertida ? 'invert(1) ' : ''}contrast(1.2)`}}
  />
);
