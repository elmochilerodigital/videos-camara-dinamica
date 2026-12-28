import {Composition} from 'remotion';
import {Video} from './Video';
import planJson from './plan.json';
import type {Plan} from './tipos';

const plan = planJson as unknown as Plan;

export const Raiz = () => (
  <Composition
    id="Video"
    component={Video}
    width={plan.salida.ancho}
    height={plan.salida.alto}
    fps={plan.video.fps}
    durationInFrames={Math.max(1, Math.floor(plan.video.duracion * plan.video.fps))}
  />
);
