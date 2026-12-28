import type {Escena, Marca} from './tipos';

export const pila = (familia: string | null) =>
  `${familia ? `"${familia}", ` : ''}"Inter Variable", system-ui, sans-serif`;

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
  acento: string;
  sobreAcento: string;
};

export const paleta = (marca: Marca, fondo: Escena['fondo']): Paleta => {
  const {principal, acento, oscuro, claro} = marca.colores;
  const base = fondo === 'claro' ? claro : fondo === 'marca' ? principal : oscuro;
  const texto = legible(base, [oscuro, claro]);
  // El acento solo se usa si de verdad se distingue del fondo.
  const color = [acento, principal].find((c) => contraste(c, base) >= 2.5) ?? texto;
  return {
    fondo: base,
    texto,
    acento: color,
    sobreAcento: legible(color, [oscuro, claro]),
  };
};
