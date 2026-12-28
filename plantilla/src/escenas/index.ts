import type {ComponentType} from 'react';
import {Chat} from './Chat';
import {Comparacion} from './Comparacion';
import {Dato} from './Dato';
import {Lista} from './Lista';
import {Logo} from './Logo';
import {Media} from './Media';
import {PROPIAS} from './propias';
import {Titulo} from './Titulo';

export const ESCENAS: Record<string, ComponentType<any>> = {
  titulo: Titulo,
  dato: Dato,
  lista: Lista,
  chat: Chat,
  media: Media,
  comparacion: Comparacion,
  logo: Logo,
  ...PROPIAS,
};
