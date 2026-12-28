const MODOS = ['encima', 'pantalla', 'tarjeta'];
const SONIDOS = ['whoosh', 'pop', 'tic', 'impacto', 'teclas', 'brillo'];
const OBLIGATORIAS = {titulo: ['texto'], dato: ['valor'], lista: ['puntos'], chat: ['mensaje'], media: ['archivo'], comparacion: ['antes', 'despues'], logo: []};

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

  plan.escenas.forEach((e, i) => {
    const n = `Escena ${i + 1} (${e.tipo})`;
    rango(e, n);
    sonido(e.sonido, n);
    if (!MODOS.includes(e.modo)) errores.push(`${n}: el modo debe ser ${MODOS.join(', ')}.`);
    if (OBLIGATORIAS[e.tipo]) for (const k of OBLIGATORIAS[e.tipo]) if (e.props?.[k] === undefined) errores.push(`${n}: falta props.${k}.`);
    if (!OBLIGATORIAS[e.tipo] && !propia(e.tipo)) errores.push(`${n}: ese tipo no existe ni está en propias.tsx.`);
    if (e.tipo === 'dato' && typeof e.props?.valor !== 'number') errores.push(`${n}: props.valor debe ser un número.`);
    if (e.props?.archivo && !existe(e.props.archivo)) errores.push(`${n}: no existe ${e.props.archivo}.`);
    if (e.tipo === 'media' && e.props?.completa && e.modo !== 'pantalla') errores.push(`${n}: "completa" solo va con modo pantalla.`);
    const dura = e.hasta - e.desde;
    if (dura < 1) avisos.push(`${n}: dura ${dura.toFixed(1)} s y casi no se alcanza a leer.`);
    if (e.tipo === 'lista' && e.props?.puntos) {
      if (e.props.puntos.length > 5) avisos.push(`${n}: más de 5 puntos quedan muy pequeños.`);
      e.props.puntos.forEach((p) => {
        if (p.en > dura - 0.4) errores.push(`${n}: "${p.texto}" aparece cuando la escena ya se va. "en" se cuenta desde el inicio de la escena.`);
      });
    }
    if (e.tipo === 'chat' && e.props?.mensaje && dura < 1 + e.props.mensaje.length / 22) avisos.push(`${n}: el mensaje no se alcanza a leer en ${dura.toFixed(1)} s.`);
    if (e.zona) {
      const {x, y, ancho, alto} = e.zona;
      if (x < 0 || y < 0 || x + ancho > plan.salida.ancho || y + alto > plan.salida.alto) errores.push(`${n}: la zona se sale de la pantalla.`);
    }
  });
  plan.camara.forEach((m, i) => {
    const n = `Cámara ${i + 1}`;
    rango(m, n);
    sonido(m.sonido, n);
    if (!(m.escala >= 1 && m.escala <= 1.6)) errores.push(`${n}: la escala va de 1 a 1.6.`);
  });
  plan.sonidos.forEach((s, i) => {
    sonido(s.sonido, `Sonido ${i + 1}`);
    if (!(s.en >= 0 && s.en < d)) errores.push(`Sonido ${i + 1}: está fuera del video.`);
  });
  if (plan.musica && !existe(plan.musica.archivo)) errores.push(`No existe la música ${plan.musica.archivo}.`);
  cruces(plan.escenas, 'Escenas');
  cruces(plan.camara, 'Cámara');

  if (!palabras.length && plan.subtitulos.activos) avisos.push('Todavía no hay transcripción: el video saldría sin subtítulos.');
  const eventos = [0, ...plan.escenas.flatMap((e) => [e.desde, e.hasta]), ...plan.camara.flatMap((c) => [c.desde, c.hasta]), d].sort((a, b) => a - b);
  eventos.slice(1).forEach((x, i) => {
    const quieta = !plan.escenas.some((e) => e.desde <= eventos[i] && e.hasta >= x) && !plan.camara.some((c) => c.desde <= eventos[i] && c.hasta >= x);
    if (quieta && x - eventos[i] > 6) avisos.push(`De ${eventos[i].toFixed(1)} a ${x.toFixed(1)} s no pasa nada: la cámara deja de sentirse dinámica.`);
  });
  const llena = plan.escenas.filter((e) => e.modo === 'pantalla').reduce((s, e) => s + e.hasta - e.desde, 0);
  if (llena / d > 0.45) avisos.push(`El presentador no se ve en el ${Math.round((100 * llena) / d)}% del video.`);
  return {errores, avisos};
};
