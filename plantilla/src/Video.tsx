import {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CapaEscena} from './CapaEscena';
import {Mascara, Presentador} from './Presentador';
import {FUENTE_SUBTITULOS, Subtitulos} from './Subtitulos';
import {mezcla} from './estilo';
import planJson from './plan.json';
import type {Escena, Plan, Sonido} from './tipos';

const plan = planJson as unknown as Plan;

const useFuentes = () => {
  const [espera] = useState(() => delayRender('Cargando fuentes'));
  useEffect(() => {
    const propias = plan.marca.archivosFuente.map(async (f) => {
      const cara = new FontFace(f.familia, `url("${staticFile(f.archivo)}")`, {weight: f.peso});
      (document.fonts as unknown as Set<FontFace>).add(await cara.load());
    });
    Promise.all([...propias, document.fonts.load('700 40px "Inter Variable"'), document.fonts.load(`700 40px "${FUENTE_SUBTITULOS}"`), document.fonts.load('400 40px "Anton"')]).then(
      () => continueRender(espera),
      (e) => {
        throw new Error(`No se pudo cargar una fuente de la marca: ${e}`);
      },
    );
  }, [espera]);
};

const VOLUMEN: Record<Sonido, number> = {whoosh: 0.26, pop: 0.28, tic: 0.2, impacto: 0.36, teclas: 0.24, brillo: 0.24};

// Todo lo que aparece suena. El whoosh queda para los zooms.
const sonidoDeEscena = (e: Escena): Sonido => (e.tipo === 'boton' ? 'tic' : 'pop');

const limite = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

export const Video = () => {
  useFuentes();
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const t = frame / fps;
  const cuadro = (s: number) => Math.round(s * fps);
  const de = (modo: Escena['modo']) => plan.escenas.filter((e) => e.modo === modo);
  const capas = (lista: Escena[]) =>
    lista.map((escena, i) => (
      <Sequence
        key={`${escena.modo}${i}`}
        name={`${escena.tipo} · ${escena.modo}`}
        from={cuadro(escena.desde)}
        durationInFrames={Math.max(1, cuadro(escena.hasta) - cuadro(escena.desde))}
      >
        <CapaEscena escena={escena} plan={plan} />
      </Sequence>
    ));

  const detras = de('detras');
  const hayDetras = detras.some((e) => t >= e.desde && t < e.hasta);
  // Un motion tapa todo: no se gasta en dibujar a la persona debajo.
  const tapado = de('pantalla').some((e) => frame >= cuadro(e.desde) && frame < cuadro(e.hasta));
  // El telón entra y sale en pocos cuadros; pegado a un corte, llega puesto.
  const telon = Math.max(
    0,
    ...detras.filter((e) => e.telon).map((e) => {
      const pegado = (x: number) => plan.escenas.some((o) => o !== e && (o.modo === 'pantalla' || o.telon) && (Math.abs(o.hasta - x) < 0.05 || Math.abs(o.desde - x) < 0.05));
      const entra = pegado(e.desde) || e.desde < 0.05 ? (t >= e.desde ? 1 : 0) : interpolate(t, [e.desde, e.desde + 0.18], [0, 1], limite);
      const sale = pegado(e.hasta) ? (t < e.hasta ? 1 : 0) : interpolate(t, [e.hasta - 0.18, e.hasta], [1, 0], limite);
      return Math.min(entra, sale);
    }),
  );

  const sonidos: {en: number; sonido: Sonido; volumen?: number}[] = [
    ...plan.sonidos,
    ...plan.escenas.flatMap((e) => (e.sonido === false ? [] : [{en: e.desde, sonido: e.sonido ?? sonidoDeEscena(e)}])),
    ...plan.zooms.flatMap((z) => (z.sonido === false ? [] : [{en: z.desde, sonido: z.sonido ?? ('whoosh' as Sonido)}])),
  ];

  return (
    <AbsoluteFill style={{backgroundColor: plan.marca.colores.oscuro, isolation: 'isolate'}}>
      {/* Fondo: el presentador, el telón y lo que va detrás, con el hueco de la silueta. */}
      <AbsoluteFill style={{isolation: 'isolate'}}>
        {tapado ? null : <Presentador plan={plan} />}
        <AbsoluteFill style={{backgroundColor: mezcla(plan.marca.colores.oscuro, plan.marca.colores.principal, 0.14), opacity: telon * 0.93}} />
        {capas(detras)}
        {hayDetras ? <Mascara plan={plan} invertida /> : null}
      </AbsoluteFill>
      {/* La persona recortada se suma encima: lo de atrás queda detrás de ella. */}
      {hayDetras ? (
        <AbsoluteFill style={{isolation: 'isolate', mixBlendMode: 'plus-lighter'}}>
          <Presentador plan={plan} />
          <Mascara plan={plan} />
        </AbsoluteFill>
      ) : null}
      {capas(de('pantalla'))}
      {capas(de('banda'))}
      <Subtitulos plan={plan} />
      <Audio src={staticFile(plan.video.archivo)} />
      {sonidos.map((s, i) => (
        <Sequence key={`s${i}`} name={`sonido ${s.sonido}`} from={cuadro(s.en)}>
          <Audio src={staticFile(`sonidos/${s.sonido}.wav`)} volume={s.volumen ?? VOLUMEN[s.sonido]} />
        </Sequence>
      ))}
      {plan.musica ? <Audio loop src={staticFile(plan.musica.archivo)} volume={plan.musica.volumen} /> : null}
    </AbsoluteFill>
  );
};
