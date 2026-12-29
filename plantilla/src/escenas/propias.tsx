import type {ComponentType} from 'react';

/**
 * Las escenas de ESTE video, una por idea. Reciben PropsEscena (comun.ts) más
 * lo que venga en `props`, se arman con piezas.tsx y se usan en plan.json por
 * su nombre. En ejemplos.tsx hay cinco resueltas para ver cómo se piensa.
 */
export const PROPIAS: Record<string, ComponentType<any>> = {};
