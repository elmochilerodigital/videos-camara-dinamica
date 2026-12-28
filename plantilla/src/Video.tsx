import {useEffect, useState} from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  continueRender,
  delayRender,
  staticFile,
  useVideoConfig,
} from 'remotion';
import {Camara} from './Camara';
import {CapaEscena} from './CapaEscena';
import {Subtitulos} from './Subtitulos';
import planJson from './plan.json';
import type {Plan, Sonido} from './tipos';

const plan = planJson as unknown as Plan;

const useFuentes = () => {
  const [espera] = useState(() => delayRender('Cargando fuentes'));
  useEffect(() => {
    const propias = plan.marca.archivosFuente.map(async (f) => {
      const cara = new FontFace(f.familia, `url("${staticFile(f.archivo)}")`, {weight: f.peso});
      (document.fonts as unknown as Set<FontFace>).add(await cara.load());
    });
    Promise.all([...propias, document.fonts.load('700 40px "Inter Variable"')]).then(
      () => continueRender(espera),
      (e) => {
        throw new Error(`No se pudo cargar una fuente de la marca: ${e}`);
      },
    );
  }, [espera]);
};

const VOLUMEN: Record<Sonido, number> = {
  whoosh: 0.28,
  pop: 0.3,
  tic: 0.22,
  impacto: 0.38,
  teclas: 0.25,
  brillo: 0.25,
};

const sonidoDeEscena = (tipo: string, modo: string): Sonido =>
  tipo === 'chat' ? 'teclas' : modo === 'encima' ? 'pop' : 'whoosh';

export const Video = () => {
  useFuentes();
  const {fps} = useVideoConfig();
  const cuadro = (s: number) => Math.round(s * fps);

  const sonidos: {en: number; sonido: Sonido; volumen?: number}[] = [
    ...plan.sonidos,
    ...plan.escenas.flatMap((e) =>
      e.sonido === false
        ? []
        : [{en: e.desde, sonido: e.sonido ?? sonidoDeEscena(e.tipo, e.modo)}],
    ),
    ...plan.camara.flatMap((m) => (m.sonido ? [{en: m.desde, sonido: m.sonido}] : [])),
  ];

  return (
    <AbsoluteFill style={{backgroundColor: plan.marca.colores.oscuro}}>
      <Camara plan={plan} />
      {plan.escenas.map((escena, i) => (
        <Sequence
          key={i}
          name={`${escena.tipo} · ${escena.modo}`}
          from={cuadro(escena.desde)}
          durationInFrames={Math.max(1, cuadro(escena.hasta) - cuadro(escena.desde))}
        >
          <CapaEscena escena={escena} plan={plan} />
        </Sequence>
      ))}
      <Subtitulos plan={plan} />
      {sonidos.map((s, i) => (
        <Sequence key={`s${i}`} name={`sonido ${s.sonido}`} from={cuadro(s.en)}>
          <Audio
            src={staticFile(`sonidos/${s.sonido}.wav`)}
            volume={s.volumen ?? VOLUMEN[s.sonido]}
          />
        </Sequence>
      ))}
      {plan.musica ? (
        <Audio loop src={staticFile(plan.musica.archivo)} volume={plan.musica.volumen} />
      ) : null}
    </AbsoluteFill>
  );
};
