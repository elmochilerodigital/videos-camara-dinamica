// Forma de plan.json. Todos los tiempos van en segundos del video original.
export type Caja = {x: number; y: number; ancho: number; alto: number};
export type Modo = 'encima' | 'pantalla' | 'tarjeta';
export type Sonido = 'whoosh' | 'pop' | 'tic' | 'impacto' | 'teclas' | 'brillo';

export type Movimiento = {
  desde: number;
  hasta: number;
  escala: number;
  tipo?: 'corte' | 'suave' | 'empuje';
  sonido?: Sonido | false;
};

export type Escena = {
  tipo: string;
  modo: Modo;
  desde: number;
  hasta: number;
  zona?: Caja;
  fondo?: 'oscuro' | 'claro' | 'marca';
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
};

export type Plan = {
  video: {
    archivo: string;
    duracion: number;
    fps: number;
    foco: {x: number; y: number};
  };
  salida: {ancho: number; alto: number};
  marca: Marca;
  subtitulos: {
    activos: boolean;
    y: number;
    tamano: number;
    estilo: 'limpio' | 'resaltado';
    mayusculas: boolean;
  };
  zonaLibre: Caja;
  camara: Movimiento[];
  escenas: Escena[];
  sonidos: {en: number; sonido: Sonido; volumen?: number}[];
  musica: {archivo: string; volumen: number} | null;
};

export type Palabra = {texto: string; desde: number; hasta: number};
