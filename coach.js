// Roble: lógica pura (sin DOM). La usan la página, el service worker y node.
'use strict';
const Coach = (() => {
  const IMG_EXT = 'svg';
  const DESCANSO = { centro: 45, equilibrio: 20 };

  const n = (nombre, img, claves, porLado = false) => ({ nombre, img, claves, porLado });
  const mov = (id, titulo, unidad, min, max, paso, niveles) => ({ id, titulo, unidad, min, max, paso, niveles });

  const REMO = ['Ancla la banda en una puerta bien cerrada, a la altura del pecho', 'Tira de las asas llevando los codos hacia atrás', 'Junta los omóplatos y vuelve lento'];
  const RESPIRA = 'Respira normal: no aguantes el aire';

  // img null = sin dibujo. Va así donde el único disponible mostraría otra cosa
  // (sentadilla profunda sin silla, plancha en el suelo): un dibujo equivocado pesa más que el texto.
  const MOVS = [
    mov('piernas', 'Piernas', 'rep', 8, 12, 1, [
      n('Pararse de la silla con ayuda de las manos', null, ['Silla firme, apoyada contra la pared', 'Pies al ancho de las caderas', 'Empuja con las piernas; las manos solo ayudan', 'Baja lento, sin dejarte caer']),
      n('Pararse de la silla sin manos', null, ['Silla firme, apoyada contra la pared', 'Brazos cruzados sobre el pecho', 'Inclina el tronco adelante y párate del todo', 'Baja lento, contando 3 segundos']),
      n('Sentadilla tocando la silla', 'bodyweight-squat', ['Baja hasta rozar la silla y sube sin sentarte', 'Rodillas apuntando hacia los pies', 'Peso en los talones']),
      n('Sentadilla libre', 'bodyweight-squat', ['Sin silla: baja como si te fueras a sentar', 'Baja solo hasta donde te sientas seguro', 'Espalda larga, mirada al frente']),
      n('Sentadilla con banda', 'banded-squat', ['Pisa la banda con ambos pies', 'Asas a la altura de los hombros', 'Sube empujando contra la banda'])]),
    mov('empuje', 'Empuje', 'rep', 8, 12, 1, [
      n('Flexiones en la pared', 'wall-push-up', ['Manos en la pared, a la altura del pecho', 'Cuerpo recto como una tabla', 'Acerca el pecho a la pared y empuja']),
      n('Flexiones en el mesón', 'incline-push-up', ['Manos en el borde de un mesón firme', 'Cuerpo recto de la cabeza a los talones', 'Baja el pecho hacia el borde y empuja']),
      n('Flexiones en silla firme', 'incline-push-up', ['Silla apoyada contra la pared para que no se mueva', 'Manos en el asiento, cuerpo recto', 'Baja controlado y empuja']),
      n('Flexiones de rodillas', 'knee-push-up', ['En la colchoneta, rodillas apoyadas', 'Cuerpo recto de las rodillas a la cabeza', 'Baja el pecho entre las manos y empuja']),
      n('Flexiones completas', 'push-up', ['Apoyo en manos y puntas de los pies', 'Abdomen firme, sin hundir la cintura', 'Baja controlado y empuja'])]),
    mov('tiron', 'Tirón', 'rep', 8, 12, 1,
      ['1 (la más liviana)', '2', '3', '4', '5 (la más fuerte)'].map(k => n('Remo con banda ' + k, 'banded-row', REMO))),
    mov('cadera', 'Cadera y glúteos', 'rep', 8, 12, 1, [
      n('Puente de glúteos', 'glute-bridge', ['Boca arriba en la colchoneta (o sobre la cama), rodillas dobladas', 'Aprieta los glúteos y sube la cadera', 'Baja lento']),
      n('Puente de glúteos con pausa', 'glute-bridge', ['Sube la cadera y mantén 3 segundos arriba', 'Aprieta los glúteos, sin arquear la espalda', 'Baja lento']),
      n('Puente con marcha', 'glute-bridge-march', ['Con la cadera arriba, levanta un pie y luego el otro', 'La cadera no se cae ni se gira', 'Cada pie cuenta como una repetición']),
      n('Puente a una pierna', 'single-leg-glute-bridge', ['Una pierna estirada, sube con la otra', 'Cadera nivelada', 'Haz las repeticiones con cada pierna'], true)]),
    mov('pantorrillas', 'Pantorrillas', 'rep', 10, 15, 1, [
      n('Elevación de talones con apoyo', 'standing-calf-raise', ['De pie, manos en el respaldo de una silla', 'Sube a la punta de los pies', 'Baja lento']),
      n('Elevación de talones lenta', 'standing-calf-raise', ['Sube en 1 segundo, baja en 3 segundos', 'Apóyate solo con la punta de los dedos']),
      n('Elevación de talones a un pie', 'single-leg-calf-raise', ['Afírmate de una silla o mesón', 'Sube y baja con un solo pie', 'Haz las repeticiones con cada pie'], true)]),
    mov('centro', 'Abdomen y espalda', 'seg', 10, 30, 5, [
      n('Plancha en el mesón', null, ['Manos o antebrazos en un mesón firme, pies atrás', 'Cuerpo recto como una tabla', RESPIRA]),
      n('Plancha en silla firme', null, ['Silla contra la pared, manos en el asiento', 'Cuerpo recto, abdomen firme', RESPIRA]),
      n('Plancha de rodillas', null, ['En la colchoneta, antebrazos y rodillas apoyados', 'Cuerpo recto de las rodillas a la cabeza', RESPIRA]),
      n('Plancha completa', 'plank', ['Antebrazos y puntas de los pies', 'No hundas la cintura', RESPIRA])]),
    mov('equilibrio', 'Equilibrio', 'seg', 15, 30, 5, [
      n('De pie con los pies juntos', null, ['Ponte junto a un mesón o silla firme para afirmarte', 'Pies juntos, mirada al frente', 'Suelta el apoyo solo si te sientes seguro']),
      n('Un pie medio paso adelante', null, ['Junto a un mesón o silla firme', 'El talón de un pie al lado del dedo gordo del otro', 'Mirada al frente'], true),
      n('Un pie delante del otro', null, ['Junto a un mesón o silla firme', 'Talón tocando la punta del otro pie, como sobre una cuerda', 'Mirada al frente'], true),
      n('Parado en un pie', null, ['Junto a un mesón o silla firme', 'Levanta un pie unos centímetros', 'Mano cerca del apoyo, lista para afirmarte'], true),
      n('Parado en un pie girando la cabeza', null, ['Junto a un mesón o silla firme', 'En un pie, gira la cabeza lento a un lado y al otro', 'Mano cerca del apoyo'], true)]),
  ];

  const CALENTAMIENTO = [
    { nombre: 'Marcha en el lugar, 1 minuto', img: 'high-knees' },
    { nombre: 'Círculos de brazos: 10 hacia adelante y 10 hacia atrás', img: 'arm-circles' },
    { nombre: 'Balanceo suave de piernas, afirmado de una silla: 10 por lado', img: 'leg-swings-stretch' }];

  const TITULOS = [['Semilla', '🌰'], ['Brote', '🌱'], ['Retoño', '🌿'], ['Arbolito', '🍃'], ['Árbol joven', '🌲'], ['Árbol firme', '🌳'], ['Roble', '💪'], ['Roble fuerte', '🏅'], ['Roble centenario', '🏆'], ['Roble legendario', '👑']];

  // Fechas locales YYYY-MM-DD; la aritmética va en UTC para que el cambio de hora no mueva días.
  const fechaLocal = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  const dia = f => { const [a, m, d] = f.split('-').map(Number); return Date.UTC(a, m - 1, d) / 864e5; };
  const lunes = f => dia(f) - (dia(f) + 3) % 7; // 1970-01-01 fue jueves

  const frames = img => img ? [1, 2, 3].map(i => `./img/${img}-${i}.${IMG_EXT}`) : null;
  const assets = () => [...new Set([...MOVS.flatMap(m => m.niveles), ...CALENTAMIENTO].flatMap(x => frames(x.img) || []))];

  const nuevoEstado = (nombre, hoy) => ({
    v: 1, nombre, creado: hoy, voz: true, xp: 0, subidas: 0, dolor: {}, tests: [], sesiones: [], logros: {},
    movs: Object.fromEntries(MOVS.map(m => [m.id, { lvl: 0, sets: 2, reps: m.min }])),
  });

  function nivelesIniciales({ silla, pared, equilibrio }) {
    const hay = v => v !== null && v !== undefined;
    const lvl = {
      piernas: !hay(silla) || silla < 8 ? 0 : silla < 12 ? 1 : silla < 17 ? 2 : 3,
      empuje: hay(pared) && pared >= 12 ? 1 : 0,
      equilibrio: !hay(equilibrio) ? 0 : equilibrio < 3 ? 1 : equilibrio < 10 ? 2 : 3,
    };
    return Object.fromEntries(MOVS.map(m => [m.id, { lvl: lvl[m.id] || 0, sets: 2, reps: m.min }]));
  }

  function aplicar(m, mv, resultado) {
    const est = (lvl, sets, reps, evento = null) => ({ m: { lvl, sets, reps }, evento });
    const siguiente = () =>
      m.sets === 2 ? est(m.lvl, 3, mv.min)
        : m.lvl < mv.niveles.length - 1 ? est(m.lvl + 1, 2, mv.min, 'sube')
          : est(m.lvl, 3, mv.max, 'max');
    if (resultado === 'facil') return siguiente();
    if (resultado === 'bien') return m.reps + mv.paso > mv.max ? siguiente() : est(m.lvl, m.sets, m.reps + mv.paso);
    if (resultado === 'nopude') {
      const r = m.reps - 2 * mv.paso;
      if (r >= mv.min) return est(m.lvl, m.sets, r);
      return m.lvl > 0 ? est(m.lvl - 1, 3, mv.min, 'baja') : est(0, 2, mv.min);
    }
    if (resultado === 'dolor') return m.lvl > 0 ? est(m.lvl - 1, 2, mv.min, 'baja') : est(0, 2, mv.min);
    return est(m.lvl, m.sets, m.reps);
  }

  const plan = estado => MOVS.map(mv => {
    const s = estado.movs[mv.id], nv = mv.niveles[s.lvl];
    return {
      id: mv.id, titulo: mv.titulo, nombre: nv.nombre, img: frames(nv.img), claves: nv.claves, sets: s.sets,
      objetivo: s.reps, unidad: mv.unidad, porLado: nv.porLado, lvl: s.lvl, totalNiveles: mv.niveles.length,
      descanso: DESCANSO[mv.id] || 60,
    };
  });

  function xpNivel(xp) {
    const nivel = 1 + Math.floor(Math.sqrt(xp / 100));
    const [titulo, emoji] = TITULOS[Math.min(nivel, TITULOS.length) - 1];
    return { nivel, titulo, emoji, base: 100 * (nivel - 1) ** 2, siguiente: 100 * nivel ** 2 };
  }

  // { lunes: cantidad de días distintos con sesión }
  function diasPorSemana(estado) {
    const r = {};
    for (const f of new Set(estado.sesiones.map(s => s.fecha))) r[lunes(f)] = (r[lunes(f)] || 0) + 1;
    return r;
  }

  function semana(estado, hoy) {
    const w = diasPorSemana(estado);
    let l = lunes(hoy), racha = 0;
    const hechas = w[l] || 0;
    if (hechas < 2) l -= 7;
    while (w[l] >= 2) { racha++; l -= 7; }
    return { hechas, meta: 3, racha };
  }

  const testPendiente = (estado, hoy) =>
    estado.tests.length > 0 && dia(hoy) - dia(estado.tests[estado.tests.length - 1].fecha) >= 28;

  const logro = (id, emoji, titulo, desc, pred) => ({ id, emoji, titulo, desc, pred });
  const sesiones = k => s => s.sesiones.length >= k;
  const LOGROS = [
    logro('primera', '👣', 'Primer paso', 'Completa tu primera sesión', sesiones(1)),
    logro('semana3', '📅', 'Semana completa', 'Entrena 3 días en una misma semana', s => Object.values(diasPorSemana(s)).some(d => d >= 3)),
    logro('racha4', '🔥', 'Un mes constante', '4 semanas seguidas con 2 días o más', (s, hoy) => semana(s, hoy).racha >= 4),
    logro('racha12', '🌳', 'Tres meses de roble', '12 semanas seguidas con 2 días o más', (s, hoy) => semana(s, hoy).racha >= 12),
    logro('s10', '🥉', '10 sesiones', 'Completa 10 sesiones', sesiones(10)),
    logro('s25', '🥈', '25 sesiones', 'Completa 25 sesiones', sesiones(25)),
    logro('s50', '🥇', '50 sesiones', 'Completa 50 sesiones', sesiones(50)),
    logro('sube', '💪', 'Más fuerte', 'Sube a un ejercicio más exigente', s => s.subidas > 0),
    logro('medido', '📏', 'Medido y comprobado', 'Mejora tu prueba de la silla', s => {
      const a = s.tests[0], b = s.tests[s.tests.length - 1];
      return !!a && a.silla !== null && b.silla !== null && b.silla > a.silla;
    }),
    logro('equilibrista', '🤸', 'Equilibrista', 'Llega a pararte en un pie', s => s.movs.equilibrio.lvl >= 3),
  ];

  function otorgar(estado, hoy) {
    const nuevos = LOGROS.filter(l => !estado.logros[l.id] && l.pred(estado, hoy)).map(l => l.id);
    for (const id of nuevos) estado.logros[id] = hoy;
    return nuevos;
  }

  // La primera evaluación fija los niveles de partida; las siguientes solo miden.
  function registrarTest(estado, test, hoy) {
    const nivelAntes = xpNivel(estado.xp).nivel;
    if (!estado.tests.length) estado.movs = nivelesIniciales(test);
    estado.tests.push({ fecha: hoy, silla: test.silla ?? null, pared: test.pared ?? null, equilibrio: test.equilibrio ?? null });
    estado.xp += 100;
    return { xp: 100, logros: otorgar(estado, hoy), nivelAntes, nivelDespues: xpNivel(estado.xp).nivel };
  }

  function terminarSesion(estado, resultados, hoy) {
    const nivelAntes = xpNivel(estado.xp).nivel, eventos = [];
    let series = 0;
    for (const r of resultados) {
      const mv = MOVS.find(x => x.id === r.id);
      const { m, evento } = aplicar(estado.movs[r.id], mv, r.resultado);
      estado.movs[r.id] = m;
      series += r.series;
      if (r.resultado === 'dolor') estado.dolor[r.id] = (estado.dolor[r.id] || 0) + 1;
      if (evento) eventos.push({ id: r.id, evento, nombre: mv.niveles[m.lvl].nombre });
    }
    const subidas = eventos.filter(e => e.evento === 'sube').length;
    const xp = 10 * series + (series ? 50 : 0) + 30 * subidas;
    estado.xp += xp;
    estado.subidas += subidas;
    if (series) estado.sesiones.push({ fecha: hoy, xp, series }); // sin series no hay sesión: no cuenta para la racha
    return { xp, eventos, logros: otorgar(estado, hoy), nivelAntes, nivelDespues: xpNivel(estado.xp).nivel };
  }

  // Frontera de confianza: respaldo pegado o almacenamiento dañado.
  function valido(s) {
    const num = v => Number.isFinite(v) && v >= 0;
    const fecha = f => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f);
    const obj = o => !!o && typeof o === 'object';
    return obj(s) && s.v === 1 && typeof s.nombre === 'string' && num(s.xp) && num(s.subidas) && obj(s.dolor) &&
      obj(s.logros) && Object.values(s.logros).every(fecha) &&
      Array.isArray(s.sesiones) && s.sesiones.every(x => obj(x) && fecha(x.fecha)) &&
      Array.isArray(s.tests) && s.tests.every(t => obj(t) && fecha(t.fecha) && ['silla', 'pared', 'equilibrio'].every(k => t[k] === null || num(t[k]))) &&
      obj(s.movs) && MOVS.every(mv => {
        const m = s.movs[mv.id];
        return obj(m) && Number.isInteger(m.lvl) && !!mv.niveles[m.lvl] && (m.sets === 2 || m.sets === 3) && num(m.reps) && m.reps >= mv.min && m.reps <= mv.max;
      });
  }

  return { IMG_EXT, MOVS, CALENTAMIENTO, LOGROS, fechaLocal, frames, assets, nuevoEstado, nivelesIniciales, plan, aplicar, xpNivel, semana, testPendiente, registrarTest, terminarSesion, valido };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Coach; else self.Coach = Coach;
