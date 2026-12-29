import type {Escena, Marca} from './tipos';

export const pila = (familia: string | null) =>
  `${familia ? `"${familia}", ` : ''}"Inter Variable", system-ui, sans-serif`;

/** La letra de los mensajes grandes: la de la marca o, si no tiene, una condensada. */
export const titular = (marca: Marca) => (marca.fuentes.titulo ? pila(marca.fuentes.titulo) : '"Anton", system-ui, sans-serif');

const canales = (hex: string) => {
  const h = hex.replace('#', '');
  const largo = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(largo.slice(i, i + 2), 16) / 255);
};

const luz = (hex: string) => {
  const [r, g, b] = canales(hex).map((c) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contraste = (a: string, b: string) => {
  const [mayor, menor] = [luz(a), luz(b)].sort((x, y) => y - x);
  return (mayor + 0.05) / (menor + 0.05);
};

/** De las opciones, la que mejor se lee sobre ese fondo. */
export const legible = (fondo: string, opciones: string[]) =>
  [...opciones].sort((a, b) => contraste(b, fondo) - contraste(a, fondo))[0];

export type Paleta = {
  fondo: string;
  texto: string;
  /** El color que manda sobre ese fondo. */
  acento: string;
  sobreAcento: string;
  /** El otro color de la marca, para que no todo sea del mismo. */
  segundo: string;
  sobreSegundo: string;
  /** Tarjetas, ventanas y objetos apoyados sobre el fondo. */
  superficie: string;
  sobreSuperficie: string;
  linea: string;
};

const aHex = (c: number[]) => `#${c.map((x) => Math.round(x * 255).toString(16).padStart(2, '0')).join('')}`;
/** Mezcla dos colores: `parte` de 0 a 1 es cuánto entra del segundo. */
export const mezcla = (a: string, b: string, parte: number) => {
  const x = canales(a);
  const y = canales(b);
  return aHex(x.map((v, i) => v + (y[i] - v) * parte));
};

/** Todo sale de los colores de la marca: aquí no hay ningún gris ni negro propio. */
export const paleta = (marca: Marca, fondo: Escena['fondo']): Paleta => {
  const {principal, acento, oscuro, claro} = marca.colores;
  const tono = fondo ?? marca.fondo;
  const base = tono === 'claro' ? claro : tono === 'marca' ? principal : oscuro;
  const texto = legible(base, [oscuro, claro]);
  const vivos = (tono === 'marca' ? [acento, claro, oscuro] : [principal, acento]).filter((c) => contraste(c, base) >= 1.9);
  const color = vivos[0] ?? texto;
  const segundo = vivos.find((c) => c !== color) ?? mezcla(color, texto, 0.45);
  const superficie = tono === 'claro' ? mezcla(claro, '#ffffff', 0.75) : tono === 'marca' ? claro : mezcla(oscuro, principal, 0.24);
  return {
    fondo: base,
    texto,
    acento: color,
    sobreAcento: legible(color, [oscuro, claro]),
    segundo,
    sobreSegundo: legible(segundo, [oscuro, claro]),
    superficie,
    sobreSuperficie: legible(superficie, [oscuro, claro]),
    linea: mezcla(superficie, tono === 'claro' ? principal : legible(superficie, [oscuro, claro]), 0.2),
  };
};
