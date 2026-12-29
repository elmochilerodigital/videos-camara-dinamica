// Cinco escenas resueltas. No están registradas: son para ver cómo una frase
// se vuelve una imagen que se mueve. No las copies tal cual; inventa la tuya.
import {pila} from '../estilo';
import {entra, flancos, golpe, parejo, sacude, tramo, vaiven, type PropsEscena} from './comun';
import {Celular, Contador, Curva, Cursor, En, Engranaje, Ficha, Icono, Moneda, Particulas, Persona, Superficie} from './piezas';

/** "Encuentra al cliente correcto": una lupa recorre una multitud y se queda con uno. */
export const BuscaEntreTodos = ({t, caja, colores, enPalabra = 1.4}: PropsEscena & {enPalabra?: number}) => {
  const columnas = 5;
  const paso = caja.ancho / columnas;
  const filas = Math.floor(caja.alto / paso);
  const elegido = columnas * Math.floor(filas / 2) + 3;
  const lugar = (i: number) => ({x: paso * ((i % columnas) + 0.5), y: paso * (Math.floor(i / columnas) + 0.5)});
  const fin = lugar(elegido);
  const k = tramo(t, 0.15, enPalabra);
  const lupa = {x: fin.x * k + (1 - k) * paso * (2.5 + 2 * Math.sin(t * 5)), y: fin.y * k + (1 - k) * paso * (0.5 + t * 2)};
  const hallado = entra(t, enPalabra, 0.3);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {Array.from({length: columnas * filas}, (_, i) => {
        const p = lugar(i);
        const cerca = Math.max(0, 1 - Math.hypot(p.x - lupa.x, p.y - lupa.y) / (paso * 1.1));
        const es = i === elegido;
        return (
          <En key={i} {...p} y={p.y + 6 * vaiven(t, 2, i * 0.13)} ver={es ? 1 : 1 - 0.7 * hallado} escala={entra(t, (i % 7) * 0.03, 0.3) * (1 + 0.22 * cerca + (es ? 0.5 * hallado : 0))}>
            <Persona s={paso * 0.72} fondo={es && hallado > 0.3 ? colores.acento : colores.superficie} color={es && hallado > 0.3 ? colores.sobreAcento : colores.segundo} />
          </En>
        );
      })}
      <En x={lupa.x + 40} y={lupa.y + 40} ver={1 - hallado}><Icono nombre="lupa" s={paso * 1.05} color={colores.texto} grosor={2.4} /></En>
    </div>
  );
};

/** "Ahí se te va la plata": un celular del que salen monedas mientras la cuenta baja. */
export const SeVaLaPlata = ({t, caja, colores, marca, de, a, en = 0.5}: PropsEscena & {de: number; a: number; en?: number}) => (
  <div style={{position: 'absolute', inset: 0, fontFamily: pila(marca.fuentes.titulo)}}>
    <Particulas n={26} t={t} caja={caja} modo="explotan" desde={en} origen={{x: caja.ancho / 2, y: caja.alto * 0.42}}>
      {(i, vida) => <Moneda s={92 + (i % 3) * 26} color={i % 3 ? colores.acento : colores.segundo} canto={i % 3 ? colores.sobreAcento : colores.sobreSegundo} giro={vida * 1.6 + i} />}
    </Particulas>
    <En x={caja.ancho / 2 + sacude(t, en)} y={caja.alto / 2} giro={3 * vaiven(t, 1.6)} escala={0.7 + 0.3 * entra(t, 0)}>
      <Celular ancho={caja.alto * 0.52} colores={colores}>
        <div style={{height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: caja.alto * 0.092}}>
          <Contador t={t} de={de} a={a} en={en} dura={1.1} antes="$" />
        </div>
      </Celular>
    </En>
  </div>
);

/** "Y las ventas arrancan": la curva sube, la punta sale del cuadro y todo respira. */
export const Despega = ({t, duracion, caja, colores}: PropsEscena) => {
  const k = tramo(t, 0.1, Math.min(1.6, duracion - 0.4));
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${1.12 - 0.12 * k}) translateY(${40 * (1 - k)}px)`}}>
      {[0.2, 0.4, 0.6, 0.8].map((x, i) => (
        <div key={x} style={{position: 'absolute', bottom: 0, left: `${x * 100 - 9}%`, width: '15%', borderRadius: 24, height: `${(14 + i * 19) * entra(t, 0.1 + i * 0.18, 0.4) + 1.5 * vaiven(t, 1.8, i * 0.2)}%`, backgroundColor: i === 3 ? colores.segundo : colores.superficie}} />
      ))}
      <div style={{position: 'absolute', inset: 0}}><Curva ancho={caja.ancho} alto={caja.alto * 0.96} color={colores.acento} grosor={22} dibuja={k} puntos={[[0, 0.06], [0.28, 0.24], [0.52, 0.3], [0.78, 0.72], [1, 1]]} /></div>
    </div>
  );
};

/** Detrás de la persona, "es un enredo técnico": engranajes a los lados que se traban en la palabra. */
export const SeTraba = (p: PropsEscena & {enPalabra?: number}) => {
  const {t, colores, enPalabra = 1} = p;
  const vueltas = 150 * Math.min(t, enPalabra);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {flancos(6, p, 'traba').map((l, i) => (
        <En key={i} x={l.x + sacude(t, enPalabra, 9)} y={l.y} escala={entra(t, i * 0.07)}>
          <Engranaje s={210 + (i % 3) * 50} dientes={9 + (i % 3)} color={i % 2 ? colores.acento : colores.superficie} hueco={colores.fondo} giro={(i % 2 ? 1 : -1) * vueltas + 3 * vaiven(t, 0.5, i)} />
        </En>
      ))}
    </div>
  );
};

/** "Agenda en un clic": el cursor llega, hunde el día y salen avisos. */
export const UnClic = ({t, caja, colores, clicEn = 1}: PropsEscena & {clicEn?: number}) => {
  const lado = Math.min(caja.ancho, caja.alto) * 1.02;
  const dia = lado / 5.6;
  const k = tramo(t, 0.2, clicEn);
  const hecho = entra(t, clicEn, 0.3);
  const meta = {x: caja.ancho / 2 + dia * 1.1, y: caja.alto / 2 + dia * 0.55};
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <En x={caja.ancho / 2} y={caja.alto / 2} escala={entra(t, 0) * (1 + 0.04 * parejo(t, 0, 3))} giro={-2 + vaiven(t, 3)}>
        <Superficie ancho={lado} alto={lado} colores={colores} style={{display: 'flex', flexWrap: 'wrap', alignContent: 'center', justifyContent: 'center', gap: dia * 0.1}}>
          {Array.from({length: 16}, (_, i) => <div key={i} style={{width: dia * 1.1, height: dia * 1.1, borderRadius: dia * 0.26, backgroundColor: i === 10 && hecho > 0.4 ? colores.acento : colores.linea, transform: `scale(${entra(t, i * 0.02, 0.3) * (i === 10 ? 1 + 0.25 * hecho : 1)})`}} />)}
        </Superficie>
      </En>
      <Particulas n={12} t={t} caja={caja} modo="explotan" desde={clicEn} origen={meta}>{(i) => <Ficha s={80} fondo={i % 2 ? colores.acento : colores.segundo} color={i % 2 ? colores.sobreAcento : colores.sobreSegundo}><Icono nombre="check" s={44} color="currentColor" grosor={3} /></Ficha>}</Particulas>
      <En x={meta.x + 420 * (1 - k)} y={meta.y + 560 * (1 - k)}><Cursor s={130} clic={golpe(t, clicEn - 0.05, 0.25)} /></En>
    </div>
  );
};
