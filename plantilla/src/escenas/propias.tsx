import type {ComponentType} from 'react';

/**
 * Escenas hechas a la medida de este video. Cada una recibe PropsEscena (ver
 * comun.ts) más lo que venga en `props`, y se usa en plan.json por su nombre.
 */
export const PROPIAS: Record<string, ComponentType<any>> = {};
