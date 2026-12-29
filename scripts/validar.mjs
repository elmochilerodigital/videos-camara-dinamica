// Las reglas del formato que se pueden medir. Lo que es criterio vive en
// referencia/edicion.md; lo que está aquí no depende de que alguien lo recuerde.
const SONIDOS = ['whoosh', 'pop', 'tic', 'impacto', 'teclas', 'brillo'];
const MODOS = ['detras', 'pantalla', 'banda'];
export const ESCENAS = {
  'media-detras': {modo: 'detras', pide: ['archivos']},
  palabra: {modo: 'detras', pide: ['texto']},
  media: {modo: 'pantalla', pide: ['archivo']},
  logo: {modo: 'pantalla', pide: []},
  letrero: {modo: 'banda', pide: ['texto']},
  boton: {modo: 'banda', pide: ['texto']},
};
const CUADRO = 1 / 30;

const contar = (x) => String(x ?? '').split(/\s+/).filter(Boolean).length;
/** Palabras que hay que leer sin ayuda de la voz. */
const lectura = (e) => {
  const p = e.props ?? {};
  if (e.tipo === 'letrero' || e.tipo === 'boton') return contar(p.texto) + contar(p.etiqueta);
  return 0;
};
/** La silueta no pasa del 25% del video, sumando todas sus escenas. Es un techo, no una cuota. */
export const TOPE_DETRAS = 0.25;

export const minimoDeLectura = (palabras) => Math.max(1.2, 0.4 + 0.3 * palabras);

/** Momentos en que cambia la composición: lo que cuenta para el ritmo. */
export const eventos = (plan) => {
  const t = [0, plan.video.duracion];
  for (const e of plan.escenas) {
    t.push(e.desde, e.hasta);
    const p = e.props ?? {};
    for (const x of [...(e.momentos ?? []), p.clicEn]) if (x) t.push(e.desde + x);
  }
  for (const z of plan.zooms) t.push(z.desde);
  return [...new Set(t.filter((x) => x >= 0 && x <= plan.video.duracion).map((x) => +x.toFixed(2)))].sort((a, b) => a - b);
};

/** Revisa el plan antes de gastar tiempo exportando. */
export const revisarPlan = (plan, palabras, {existe, propia}) => {
  const errores = [];
  const avisos = [];
  const d = plan.video.duracion;
  const rango = (x, n) => {
    if (!(Number.isFinite(x.desde) && Number.isFinite(x.hasta) && x.desde >= 0 && x.hasta > x.desde)) errores.push(`${n}: los tiempos no son válidos (${x.desde} a ${x.hasta}).`);
    else if (x.hasta > d + 0.05) errores.push(`${n}: termina en ${x.hasta} y el video dura ${d}.`);
  };
  const cruces = (lista, nombre) => {
    const o = [...lista].sort((a, b) => a.desde - b.desde);
    o.slice(1).forEach((x, i) => {
      if (x.desde < o[i].hasta - 0.01) errores.push(`${nombre}: se cruzan la que empieza en ${o[i].desde} y la que empieza en ${x.desde}.`);
    });
  };
  const sonido = (s, n) => {
    if (s !== undefined && s !== false && !SONIDOS.includes(s)) errores.push(`${n}: no existe el sonido "${s}". Hay: ${SONIDOS.join(', ')}.`);
  };
  const de = (modo) => plan.escenas.filter((e) => e.modo === modo);

  plan.escenas.forEach((e, i) => {
    const n = `Escena ${i + 1} (${e.tipo}, ${e.desde} s)`;
    rango(e, n);
    sonido(e.sonido, n);
    const ficha = ESCENAS[e.tipo];
    if (!MODOS.includes(e.modo)) errores.push(`${n}: el modo debe ser ${MODOS.join(', ')}.`);
    else if (ficha && ficha.modo !== e.modo) errores.push(`${n}: esa escena va en modo ${ficha.modo}, no en ${e.modo}.`);
    if (!ficha && !propia(e.tipo)) errores.push(`${n}: ese tipo no existe ni está en propias.tsx.`);
    for (const k of ficha?.pide ?? []) if (e.props?.[k] === undefined) errores.push(`${n}: falta props.${k}.`);
    for (const a of [e.props?.archivo, ...(e.props?.archivos ?? [])]) if (a && !existe(a)) errores.push(`${n}: no existe ${a}.`);
    if (e.modo === 'detras' && !plan.cabeza) errores.push(`${n}: no se ha medido dónde está la persona. Corre: preparar --rehacer`);
    const dura = e.hasta - e.desde;
    const palabrasALeer = lectura(e);
    if (palabrasALeer && dura < minimoDeLectura(palabrasALeer) - 0.02) errores.push(`${n}: ${palabrasALeer} palabras necesitan ${minimoDeLectura(palabrasALeer).toFixed(1)} s y tiene ${dura.toFixed(1)}. Quita texto o dale tiempo.`);
    if (e.tipo === 'palabra' && contar(e.props?.texto) > 2) errores.push(`${n}: detrás de la persona caben máximo dos palabras.`);
    if (e.modo !== 'banda' && e.tipo !== 'logo' && !(e.frase?.trim() && e.imagen?.trim())) errores.push(`${n}: falta "frase" (lo que se dice) o "imagen" (qué se ve para contarlo).`);
  });
  plan.zooms.forEach((z, i) => {
    const n = `Zoom ${i + 1} (${z.desde} s)`;
    rango(z, n);
    sonido(z.sonido, n);
    const escala = z.escala ?? 1.12;
    if (!(escala > 1 && escala <= 1.3)) errores.push(`${n}: la escala va de más de 1 a 1.3. Lo normal es 1.12.`);
    const pantalla = de('pantalla');
    if (pantalla.some((e) => z.desde >= e.desde - 0.01 && z.desde < e.hasta - 0.01)) errores.push(`${n}: empieza mientras un motion tapa a la persona.`);
    else if (pantalla.some((e) => z.desde >= e.hasta - 0.01 && z.desde - e.hasta < 12 * CUADRO)) errores.push(`${n}: arranca justo al volver de un motion y se siente como un salto. Déjalo para la mitad de la toma.`);
  });
  plan.sonidos.forEach((s, i) => {
    sonido(s.sonido, `Sonido ${i + 1}`);
    if (!(s.en >= 0 && s.en < d)) errores.push(`Sonido ${i + 1}: está fuera del video.`);
  });
  if (plan.musica && !existe(plan.musica.archivo)) errores.push(`No existe la música ${plan.musica.archivo}.`);
  // Un motion a pantalla completa no comparte cuadro. Detrás y banda sí pueden convivir.
  cruces([...de('pantalla'), ...de('detras')], 'Escenas');
  cruces([...de('pantalla'), ...de('banda')], 'Escenas');
  cruces(plan.zooms, 'Zooms');

  // Cada idea tiene su imagen: la misma escena dos veces es plantilla, no edición.
  const veces = {};
  plan.escenas.filter((e) => e.modo !== 'banda' && !e.serie).forEach((e) => (veces[e.tipo] = (veces[e.tipo] ?? 0) + 1));
  for (const [tipo, k] of Object.entries(veces)) if (k > 1) errores.push(`"${tipo}" aparece ${k} veces. Cada idea lleva su propia imagen. Si es una serie (paso 1, 2, 3), pon "serie": true.`);
  const propias = new Set(plan.escenas.filter((e) => !ESCENAS[e.tipo]).map((e) => e.tipo)).size;
  const pocas = Math.max(1, Math.floor(d / 10));
  if (plan.escenas.length && propias < pocas) errores.push(`Hay ${propias} escena(s) hechas para este video y a esta duración le tocan mínimo ${pocas}. Construye las que falten en propias.tsx.`);
  for (const p of de('detras').filter((e) => e.tipo === 'palabra')) if (de('banda').some((b) => b.desde < p.hasta && b.hasta > p.desde)) errores.push(`En ${p.desde} s hay una palabra gigante y un letrero al mismo tiempo. Un solo mensaje a la vez.`);
  // El remate se tiene que alcanzar a ver, y el último del video más que ninguno.
  for (const e of de('pantalla')) {
    const queda = e.hasta - e.desde - Math.max(0, ...(e.momentos ?? []));
    const pide = e.hasta > d - 0.15 ? 1.2 : 0.6;
    if (queda < pide - 0.02) errores.push(`"${e.tipo}" (${e.desde} s) muestra su remate solo ${queda.toFixed(1)} s y necesita ${pide}. Haz que la escena entre antes o que el remate pase más temprano.`);
  }
  if (plan.escenas.length && !plan.escenas.some((e) => (e.modo === 'banda' || e.tipo === 'logo') && e.hasta > d - 4)) avisos.push('El final no muestra el llamado a la acción. Si la persona lo dice, ponlo con boton, letrero o logo.');

  // Un zoom por toma: una toma va de un motion a pantalla completa al siguiente.
  const cortes = [0, ...de('pantalla').flatMap((e) => [e.desde, e.hasta]), d].sort((a, b) => a - b);
  cortes.slice(1).forEach((x, i) => {
    const n = plan.zooms.filter((z) => z.desde >= cortes[i] && z.desde < x).length;
    if (n > 1 && x - cortes[i] < 12 * n) avisos.push(`De ${cortes[i].toFixed(1)} a ${x.toFixed(1)} s hay ${n} zooms. Lo normal es uno por toma.`);
  });
  // No más de 3 motions seguidos sin volver a la persona.
  let seguidas = 1;
  [...de('pantalla')].sort((a, b) => a.desde - b.desde).forEach((e, i, a) => {
    seguidas = i && e.desde - a[i - 1].hasta < 0.3 ? seguidas + 1 : 1;
    if (seguidas === 4) avisos.push(`Hay 4 motions seguidos hacia ${e.desde} s: vuelve a la persona antes.`);
  });

  if (!palabras.length && plan.subtitulos.activos) avisos.push('Todavía no hay transcripción: el video saldría sin subtítulos.');

  // Ritmo: cada dos segundos, más o menos, cambia la composición.
  const ev = eventos(plan);
  ev.slice(1).forEach((x, i) => {
    const hueco = x - ev[i];
    if (plan.escenas.some((e) => e.continuo && e.desde <= ev[i] + 0.05 && e.hasta >= x - 0.05)) return;
    const donde = `De ${ev[i].toFixed(1)} a ${x.toFixed(1)} s no cambia nada`;
    if (hueco > 6) errores.push(`${donde}. Este formato no aguanta más de 6 s quieto.`);
    else if (hueco > 4) avisos.push(`${donde}. Lo normal es un cambio cada 2 s.`);
  });
  const suma = (modo) => de(modo).reduce((s, e) => s + e.hasta - e.desde, 0);
  if (suma('pantalla') / d > 0.4) avisos.push(`La persona no se ve en el ${Math.round((100 * suma('pantalla')) / d)}% del video.`);
  if (suma('detras') / d > TOPE_DETRAS) errores.push(`Hay algo detrás de la persona en el ${((100 * suma('detras')) / d).toFixed(1)}% del video y el tope es 25%. Quita las que menos aportan o pásalas a pantalla. Sobran ${(suma('detras') - TOPE_DETRAS * d).toFixed(1)} s.`);
  const primera = [...plan.escenas].sort((a, b) => a.desde - b.desde)[0];
  if (primera?.modo === 'pantalla' && primera.desde < 1) avisos.push('El video abre con un motion. Este formato abre con la persona.');
  return {errores, avisos};
};
