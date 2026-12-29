// Forma de plan.json. Todos los tiempos van en segundos del video original.
export type Caja = {x: number; y: number; ancho: number; alto: number};
/**
 * detras: el gráfico va entre el fondo y la silueta del presentador.
 * pantalla: motion a pantalla completa, con corte seco.
 * banda: letrero delante del presentador, a la altura de los subtítulos.
 */
export type Modo = 'detras' | 'pantalla' | 'banda';
export type Fondo = 'oscuro' | 'claro' | 'marca';
export type Sonido = 'whoosh' | 'pop' | 'tic' | 'impacto' | 'teclas' | 'brillo';

export type Zoom = {
  desde: number;
  hasta: number;
  escala?: number;
  /** sostenido: no suelta; la salida queda tapada por el motion que sigue. */
  tipo?: 'clasico' | 'sostenido';
  sonido?: Sonido | false;
};

export type Escena = {
  /** Lo que se dice en ese momento y la imagen que lo cuenta. Primero esto, después el código. */
  frase?: string;
  imagen?: string;
  /** Misma escena usada varias veces a propósito (paso 1, 2, 3). */
  serie?: boolean;
  /** Segundos, desde el inicio de la escena, en que algo cambia adentro. */
  momentos?: number[];
  tipo: string;
  modo: Modo;
  desde: number;
  hasta: number;
  /** Solo en detras: el fondo se oscurece y se vuelve escenario. */
  telon?: boolean;
  /** Movimiento continuo (scroll, tecleo, carrusel): cumple el ritmo sin eventos. */
  continuo?: boolean;
  /** Sin esto usa el fondo de la marca. Solo en pantalla. */
  fondo?: Fondo;
  subtitulos?: boolean;
  sonido?: Sonido | false;
  props: Record<string, any>;
};

export type Marca = {
  nombre: string;
  colores: {principal: string; acento: string; oscuro: string; claro: string};
  fuentes: {titulo: string | null; texto: string | null};
  archivosFuente: {familia: string; archivo: string; peso: string}[];
  logo: string | null;
  /** Fondo de los motions: el que usa la marca en su página y sus piezas. */
  fondo: Fondo;
};

/** Dónde está la persona, en fracciones del cuadro. Sale del recorte. */
export type Cabeza = {arriba: number; hombros: number; izquierda: number; derecha: number};

export type Plan = {
  video: {
    archivo: string;
    /** Máscara del presentador. La arman solos cuadros y exportar. */
    silueta: string;
    duracion: number;
    fps: number;
    foco: {x: number; y: number};
  };
  cabeza: Cabeza | null;
  salida: {ancho: number; alto: number};
  marca: Marca;
  subtitulos: {
    activos: boolean;
    /** Altura del bloque, fracción del alto. La misma en todo el video. */
    y: number;
    tamano: number;
    mayusculas: boolean;
    fuente: string | null;
  };
  zooms: Zoom[];
  escenas: Escena[];
  sonidos: {en: number; sonido: Sonido; volumen?: number}[];
  musica: {archivo: string; volumen: number} | null;
};

export type Palabra = {texto: string; desde: number; hasta: number};
