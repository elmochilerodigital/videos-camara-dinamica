import {pila} from '../estilo';
import {ajustar, entra, type PropsEscena} from './comun';

/**
 * Puntos que aparecen uno a uno. `en` de cada punto: segundos desde el inicio
 * de la escena, para que caiga con la palabra que lo nombra.
 */
export const Lista = ({
  titulo,
  puntos,
  numerada = false,
  t,
  duracion,
  caja,
  colores,
  marca,
}: PropsEscena & {
  titulo?: string;
  puntos: {texto: string; en?: number}[];
  numerada?: boolean;
}) => {
  const hueco = 20;
  const altoTitulo = titulo ? Math.min(caja.alto * 0.24, 170) : 0;
  const alto = Math.min(
    170,
    (caja.alto - altoTitulo - hueco * (puntos.length - 1)) / puntos.length,
  );
  const marcaLado = alto * 0.5;
  const s = Math.min(
    ...puntos.map((p) =>
      ajustar(p.texto, caja.ancho - marcaLado - alto * 0.85, alto * 0.84, {max: 60, min: 26, linea: 1.12}),
    ),
  );
  return (
    <div style={{display: 'flex', flexDirection: 'column', gap: hueco}}>
      {titulo ? (
        <div
          style={{
            fontFamily: pila(marca.fuentes.titulo),
            fontWeight: 800,
            fontSize: ajustar(titulo, caja.ancho, altoTitulo - 24, {max: 84}),
            lineHeight: 1.08,
            height: altoTitulo - hueco,
            color: colores.texto,
          }}
        >
          {titulo}
        </div>
      ) : null}
      {puntos.map((p, i) => {
        const e = entra(t, p.en ?? 0.2 + (i * duracion * 0.6) / puntos.length);
        return (
          <div
            key={i}
            style={{
              height: alto,
              boxSizing: 'border-box',
              padding: `0 ${alto * 0.25}px`,
              display: 'flex',
              alignItems: 'center',
              gap: alto * 0.25,
              borderRadius: 28,
              backgroundColor: marca.colores.claro,
              color: marca.colores.oscuro,
              opacity: Math.min(1, e),
              transform: `translateX(${(1 - e) * -70}px)`,
              fontFamily: pila(marca.fuentes.texto),
              fontWeight: 650,
              fontSize: s,
              lineHeight: 1.12,
              boxShadow: '0 10px 34px rgba(0,0,0,0.2)',
            }}
          >
            <div
              style={{
                flex: 'none',
                width: marcaLado,
                height: marcaLado,
                borderRadius: '50%',
                backgroundColor: colores.acento,
                color: colores.sobreAcento,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: marcaLado * 0.56,
                fontWeight: 800,
              }}
            >
              {numerada ? (
                i + 1
              ) : (
                <svg width="56%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 12.5l5.5 5.5L20 7" />
                </svg>
              )}
            </div>
            <div>{p.texto}</div>
          </div>
        );
      })}
    </div>
  );
};
