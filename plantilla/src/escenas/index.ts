import type {ComponentType} from 'react';
import {Boton, Letrero} from './Banda';
import {MediaDetras, PalabraDetras} from './Detras';
import {Logo} from './Logo';
import {Media} from './Media';
import {PROPIAS} from './propias';

// Pocas a propósito: lo demás se construye para cada video en propias.tsx.
export const ESCENAS: Record<string, ComponentType<any>> = {
  'media-detras': MediaDetras,
  palabra: PalabraDetras,
  media: Media,
  logo: Logo,
  letrero: Letrero,
  boton: Boton,
  ...PROPIAS,
};
