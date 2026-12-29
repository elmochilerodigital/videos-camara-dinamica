// Piezas para armar escenas propias. Son objetos, no pantallas hechas: la idea
// de cada escena la pones tú. Todas toman el color que se les pase.
import type {CSSProperties, ReactNode} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, random, staticFile, useVideoConfig} from 'remotion';
import type {Paleta} from '../estilo';
import {parejo, tramo, type PropsEscena} from './comun';

/** Pone algo en un punto de la caja, centrado ahí. */
export const En = ({x, y, giro = 0, escala = 1, ver = 1, children, style}: {x: number; y: number; giro?: number; escala?: number; ver?: number; children: ReactNode; style?: CSSProperties}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: Math.max(0, Math.min(1, ver)), transform: `translate(-50%, -50%) rotate(${giro}deg) scale(${escala})`, ...style}}>{children}</div>
);

/** Mueve y acerca todo lo de adentro, como una cámara sobre la escena. */
export const Camara = ({x = 0, y = 0, escala = 1, giro = 0, children}: {x?: number; y?: number; escala?: number; giro?: number; children: ReactNode}) => (
  <div style={{position: 'absolute', inset: 0, transform: `scale(${escala}) rotate(${giro}deg) translate(${x}px, ${y}px)`}}>{children}</div>
);

const TRAZOS = {
  check: 'M4 12.5l5.5 5.5L20 7', equis: 'M5 5l14 14M19 5L5 19', mas: 'M12 4v16M4 12h16', flecha: 'M4 12h16M13 5l7 7-7 7', sube: 'M3 17l6-6 4 4 8-9M15 6h6v6', baja: 'M3 7l6 6 4-4 8 9M15 18h6v-6',
  play: 'M7 4.5v15l12-7.5z', lupa: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L21 21', reloj: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3.5 2', calendario: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  carta: 'M3 5h18v14H3zM3 6l9 7 9-7', globo: 'M4 4h16v12H10l-5 4v-4H4z', corazon: 'M12 20S4 15 4 9a4.2 4.2 0 0 1 8-2 4.2 4.2 0 0 1 8 2c0 6-8 11-8 11z', estrella: 'M12 3l2.7 5.8 6.3.7-4.7 4.3 1.3 6.2L12 16.900 6.400 20l1.300-6.200L3 9.500l6.300-.7z',
  persona: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c0-4.500 3.500-7 8-7s8 2.500 8 7', casa: 'M3 11l9-7 9 7M5.500 9.500V20h13V9.500M10 20v-6h4v6', carro: 'M3 4h2.500l2 11h10l2-8H6.500M9 20h.01M17 20h.01', bolsa: 'M5 8h14l1 13H4zM8.500 8a3.500 3.500 0 0 1 7 0',
  candado: 'M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3', llave: 'M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM11 12l9-9M16.500 6.500l3 3', rayo: 'M13 2L5 14h6l-1 8 9-13h-6z', fuego: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 1-5 1-8z', bombillo: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 11c.8.7 1 1.500 1 2.500h5c0-1 .2-1.800 1-2.500A6 6 0 0 0 12 3z',
  camara: 'M3 7h4l2-3h6l2 3h4v13H3zM12 9.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', microfono: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3', celular: 'M7 2.500h10v19H7zM11 18.500h2', computador: 'M4 5h16v11H4zM2 20h20', documento: 'M6 3h8l4 4v14H6zM9 12h6M9 16h6', carpeta: 'M3 6h7l2 2.500h9V19H3z',
  basura: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6', escudo: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z', trofeo: 'M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 3 1 4.500 3 5M17 6h3c0 3-1 4.500-3 5M12 15v4M8 21h8', diana: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', avion: 'M21 3L3 10.500l7 3 3 7zM10 13.500L21 3', cafe: 'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h2a2.500 2.500 0 0 1 0 5h-2M8 3v3M12 3v3',
  mundo: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', ojo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', tijeras: 'M6 4a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM6 15a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zM8 8l12 10M8 16L20 6', hoja: 'M5 20C4 10 10 4 20 4c0 10-6 16-15 15M5 20l8-9', pesa: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12', pregunta: 'M8.500 9a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.300M12 18.500h.01',
} as const;
export type NombreIcono = keyof typeof TRAZOS;

/** Ícono de línea. `dibuja` de 0 a 1 lo traza como a mano. */
export const Icono = ({nombre, s, color, grosor = 2, relleno = 'none', dibuja = 1}: {nombre: NombreIcono; s: number; color: string; grosor?: number; relleno?: string; dibuja?: number}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={relleno} stroke={color} strokeWidth={grosor} strokeLinecap="round" strokeLinejoin="round" style={{display: 'block', overflow: 'visible'}}>
    <path d={TRAZOS[nombre]} pathLength={1} strokeDasharray={dibuja < 1 ? `${dibuja} 1` : undefined} opacity={dibuja > 0 ? 1 : 0} />
  </svg>
);

/** Ficha redonda con un ícono, un número o una letra. */
export const Ficha = ({s, fondo, color, children}: {s: number; fondo: string; color: string; children: ReactNode}) => (
  <div style={{width: s, height: s, borderRadius: '50%', backgroundColor: fondo, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: s * 0.5, fontWeight: 800, boxShadow: `0 ${s * 0.08}px ${s * 0.22}px rgba(0,0,0,0.22)`}}>{children}</div>
);

/** Tarjeta u objeto plano con esquinas suaves. */
export const Superficie = ({ancho, alto, colores, radio = 36, children, style}: {ancho: number | string; alto?: number | string; colores: Paleta; radio?: number; children?: ReactNode; style?: CSSProperties}) => (
  <div style={{width: ancho, height: alto, borderRadius: radio, backgroundColor: colores.superficie, color: colores.sobreSuperficie, border: `3px solid ${colores.linea}`, boxShadow: '0 26px 70px rgba(0,0,0,0.18)', overflow: 'hidden', position: 'relative', boxSizing: 'border-box', ...style}}>{children}</div>
);

/** Celular con lo que quieras en la pantalla. */
export const Celular = ({ancho, colores, children}: {ancho: number; colores: Paleta; children?: ReactNode}) => (
  <div style={{width: ancho, height: ancho * 2.02, borderRadius: ancho * 0.15, padding: ancho * 0.035, backgroundColor: colores.texto, boxShadow: '0 40px 90px rgba(0,0,0,0.3)', boxSizing: 'border-box'}}>
    <div style={{width: '100%', height: '100%', borderRadius: ancho * 0.12, overflow: 'hidden', position: 'relative', backgroundColor: colores.superficie, color: colores.sobreSuperficie}}>
      {children}
      <div style={{position: 'absolute', top: ancho * 0.03, left: '34%', width: '32%', height: ancho * 0.075, borderRadius: 99, backgroundColor: colores.texto}} />
    </div>
  </div>
);

/** Cursor. `clic` de 0 a 1 lo hunde (usa golpe). */
export const Cursor = ({s = 90, clic = 0}: {s?: number; clic?: number}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{display: 'block', transform: `scale(${1 - clic * 0.22})`, filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.35))'}}>
    <path d="M5 3l14 7.500-6 1.600L10.500 19z" fill="#fff" stroke="#111" strokeWidth={1.2} strokeLinejoin="round" />
  </svg>
);

export const Engranaje = ({s, color, hueco, dientes = 10, giro = 0}: {s: number; color: string; hueco: string; dientes?: number; giro?: number}) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{display: 'block', transform: `rotate(${giro}deg)`}}>
    {Array.from({length: dientes}, (_, i) => <rect key={i} x={-7} y={-49} width={14} height={22} rx={3} fill={color} transform={`rotate(${(360 / dientes) * i})`} />)}
    <circle r={37} fill={color} />
    <circle r={15} fill={hueco} />
  </svg>
);

/** Moneda que gira sobre sí misma. `giro` en vueltas. */
export const Moneda = ({s, color, canto, giro = 0, signo = '$'}: {s: number; color: string; canto: string; giro?: number; signo?: string}) => (
  <div style={{width: s, height: s, borderRadius: '50%', backgroundColor: color, border: `${s * 0.07}px solid ${canto}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', color: canto, fontWeight: 900, fontSize: s * 0.52, transform: `scaleX(${Math.max(0.12, Math.abs(Math.cos(giro * Math.PI * 2)))})`}}>{signo}</div>
);

/** Persona de busto, para multitudes, clientes, equipos. */
export const Persona = ({s, color, fondo}: {s: number; color: string; fondo: string}) => (
  <svg width={s} height={s} viewBox="0 0 48 48" style={{display: 'block'}}>
    <circle cx={24} cy={24} r={24} fill={fondo} />
    <clipPath id={`p${s}`}><circle cx={24} cy={24} r={24} /></clipPath>
    <g fill={color} clipPath={`url(#p${s})`}><circle cx={24} cy={18.500} r={8} /><ellipse cx={24} cy={43} rx={14.500} ry={13} /></g>
  </svg>
);

/** Muchas copias de algo en movimiento: caen, suben o salen disparadas desde un punto. */
export const Particulas = ({n, t, caja, modo, desde = 0, origen, semilla = 'p', children}: {n: number; t: number; caja: {ancho: number; alto: number}; modo: 'caen' | 'suben' | 'explotan'; desde?: number; origen?: {x: number; y: number}; semilla?: string; children: (i: number, vida: number) => ReactNode}) => (
  <>
    {Array.from({length: n}, (_, i) => {
      const r = (k: string) => random(`${semilla}${k}${i}`);
      const nace = desde + (modo === 'explotan' ? r('n') * 0.12 : r('n') * 0.9);
      const vida = t - nace;
      if (vida < 0) return null;
      if (modo === 'explotan') {
        const o = origen ?? {x: caja.ancho / 2, y: caja.alto / 2};
        const a = r('a') * Math.PI * 2;
        const v = (0.35 + r('v') * 0.9) * caja.ancho;
        const k = 1 - Math.exp(-vida * 3.2);
        return <En key={i} x={o.x + Math.cos(a) * v * k} y={o.y + Math.sin(a) * v * k + 260 * vida * vida} giro={r('g') * 360 + vida * 240 * (r('s') - 0.5)} ver={1.6 - vida}>{children(i, vida)}</En>;
      }
      const largo = caja.alto + 500;
      const v = (0.55 + r('v') * 0.5) * largo;
      const y = ((vida * v + r('y') * 200) % largo) - 250;
      return <En key={i} x={r('x') * caja.ancho + Math.sin(vida * 2 + i) * 18} y={modo === 'caen' ? y : caja.alto - y} giro={(r('g') - 0.5) * 60 + vida * 60 * (r('s') - 0.5)}>{children(i, vida)}</En>;
    })}
  </>
);

/** Número que corre hasta su valor. */
export const Contador = ({t, de = 0, a, en = 0, dura = 0.45, antes = '', despues = ''}: {t: number; de?: number; a: number; en?: number; dura?: number; antes?: string; despues?: string}) => (
  <span style={{fontVariantNumeric: 'tabular-nums'}}>{antes}{Math.round(de + (a - de) * tramo(t, en, en + dura)).toLocaleString('es-CO')}{despues}</span>
);

/** Línea que se dibuja sola pasando por puntos (0 a 1 en x y en y, con y hacia arriba). */
export const Curva = ({puntos, ancho, alto, color, grosor = 16, dibuja, punta = true}: {puntos: [number, number][]; ancho: number; alto: number; color: string; grosor?: number; dibuja: number; punta?: boolean}) => {
  const p = puntos.map(([x, y]) => [x * ancho, (1 - y) * alto]);
  const d = p.map(([x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [a, b] = p[i - 1];
    const m = (a + x) / 2;
    return `C${m} ${b} ${m} ${y} ${x} ${y}`;
  }).join('');
  const i = Math.min(p.length - 2, Math.floor(dibuja * (p.length - 1)));
  const k = dibuja * (p.length - 1) - i;
  const s = k * k * (3 - 2 * k);
  return (
    <svg width={ancho} height={alto} style={{overflow: 'visible', display: 'block'}}>
      <clipPath id="curva"><rect x={-grosor} y={-alto} width={grosor + p[i][0] + (p[i + 1][0] - p[i][0]) * k} height={alto * 3} /></clipPath>
      <path d={d} fill="none" stroke={color} strokeWidth={grosor} strokeLinecap="round" clipPath="url(#curva)" />
      {punta && dibuja > 0 ? <circle cx={p[i][0] + (p[i + 1][0] - p[i][0]) * k} cy={p[i][1] + (p[i + 1][1] - p[i][1]) * s} r={grosor * 1.300} fill={color} /> : null}
    </svg>
  );
};

/** Foto o video del material de apoyo, recortado a su marco. */
export const Archivo = ({archivo, style}: {archivo: string; style?: CSSProperties}) => {
  const e = {width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style} as const;
  return /\.(mp4|mov|m4v|webm)$/i.test(archivo) ? <OffthreadVideo muted src={staticFile(archivo)} style={e} /> : <Img src={staticFile(archivo)} style={e} />;
};

/** La misma persona hablando, dentro de un celular o una ventana, con los labios a tiempo. */
export const VideoPropio = ({video, style}: {video: PropsEscena['video']; style?: CSSProperties}) => {
  const {fps} = useVideoConfig();
  return <OffthreadVideo muted src={staticFile(video.archivo)} startFrom={Math.round(video.desde * fps)} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block', ...style}} />;
};

/** Fondo de un motion: el color de la marca con luz que se desplaza. Nunca queda plano ni quieto. */
export const Escenario = ({t, colores}: {t: number; colores: Paleta}) => {
  const x = 50 + 26 * Math.sin(t * 0.9);
  const y = 32 + 14 * Math.cos(t * 0.7);
  return (
    <AbsoluteFill style={{backgroundColor: colores.fondo}}>
      <AbsoluteFill style={{opacity: 0.2 + 0.06 * parejo(t, 0, 2), background: `radial-gradient(circle at ${x}% ${y}%, ${colores.acento} 0%, transparent 52%), radial-gradient(circle at ${100 - x}% ${105 - y}%, ${colores.segundo} 0%, transparent 46%)`}} />
    </AbsoluteFill>
  );
};
