#!/usr/bin/env node
import path from 'node:path';
import {parseArgs} from 'node:util';
import {Aviso} from './comun.mjs';
import {revisar} from './instalar.mjs';
import * as M from './marcas.mjs';
import * as P from './proyecto.mjs';

const AYUDA = `Uso: node camara.mjs <comando>

  revisar [--instalar]                    mira si está Remotion y, si falta, lo instala
  explorar <carpeta>                      qué hay en la carpeta madre
  marca listar
  marca crear <nombre> [--principal #hex --acento #hex --oscuro #hex --claro #hex --logo archivo]
  marca fuente <familia> [--marca m] [--uso titulo|texto|ambos] [--origen archivo o carpeta]
  marca memoria [--marca m]               correcciones y referentes de la marca
  marca corregir "<regla>" [--marca m | --general]
  preparar <carpeta> [--marca m] [--video archivo] [--rehacer]
  transcribir <carpeta> [--idioma es] [--modelo small|base]
  guion <carpeta>                         transcripción con tiempos
  palabra <carpeta> <número> ["texto"]    corrige una palabra mal oída; sin texto, la quita
  validar <carpeta>
  cuadros <carpeta> [--en 1.5,4,12]       fotos del video para revisarlo
  exportar <carpeta> [--calidad final|borrador]
  aprobar <carpeta> [--nota "..."] [--favorito]`;

const main = async () => {
  const s = {type: 'string'};
  const b = {type: 'boolean'};
  let v, pos;
  try {
    ({values: v, positionals: pos} = parseArgs({
      allowPositionals: true,
      options: {instalar: b, rehacer: b, general: b, favorito: b, marca: s, video: s, principal: s, acento: s, oscuro: s, claro: s, logo: s, uso: s, origen: s, idioma: s, modelo: s, en: s, calidad: s, nota: s},
    }));
  } catch (e) {
    throw new Aviso(`${e.message}\n\n${AYUDA}`);
  }
  const [cmd, , c] = pos;
  // La carpeta madre se fija completa desde ya: más adelante el trabajo cambia de carpeta.
  const a = cmd !== 'marca' && pos[1] ? path.resolve(pos[1]) : pos[1];
  switch (cmd) {
    case 'revisar': return revisar(v);
    case 'marca':
      if (a === 'listar') return console.log(M.listar().join('\n') || 'Todavía no hay marcas.');
      if (a === 'crear') return M.crear(c, v);
      if (a === 'fuente') return M.fuente(v.marca, c, v);
      if (a === 'memoria') return M.memoria(v.marca);
      if (a === 'corregir') return M.corregir(v.marca, c, v);
      break;
    case 'explorar': return void P.explorar(a);
    case 'preparar': return P.preparar(a, v);
    case 'transcribir': return P.transcribir(a, v);
    case 'guion': return P.guion(a);
    case 'palabra': return P.palabra(a, c, pos[3]);
    case 'validar': return void P.validar(a);
    case 'cuadros': return P.cuadros(a, v);
    case 'exportar': return P.exportar(a, v);
    case 'aprobar': return P.aprobar(a, v);
  }
  console.log(AYUDA);
  if (cmd) process.exitCode = 1;
};

main().catch((e) => {
  console.error(e instanceof Aviso ? `ERROR: ${e.message}` : e);
  process.exitCode = 1;
});
