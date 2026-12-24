// Roble: lógica pura (sin DOM). La usan la página, el service worker y node.
'use strict';
const Coach = (() => {
  const VERSION = 4; // index.html la compara para detectar una página mezclada con otro coach.js
  const IMG_EXT = 'svg';
  const DESCANSO = { espalda: 45, aguante: 45, centro: 45, agarre: 45, equilibrio: 20 };

  const n = (nombre, img, claves, porLado = false) => ({ nombre, img, claves, porLado });
  const dos = x => [x + '-1', x + '-2']; // dibujo de dos cuadros: inicio y fin del movimiento
  // op: si (para quién existe), extra (no es de la base), carga (también se progresa con más peso; puede ir en una variante),
  // prep (segundos de «Prepárate»), bici (para qué sirve arriba de la bicicleta) y zona (articulación que comparte con otro
  // ejercicio: si uno duele, el otro avisa; si uno queda en pausa por dolor, el otro también).
  const mov = (id, titulo, unidad, min, max, paso, niveles, op = {}) => ({ id, titulo, unidad, min, max, paso, niveles, ...op });
  // var: [[condición, cambios], ...]; la primera que se cumpla reemplaza nombre, dibujo o claves.
  const con = (nivel, ...variantes) => ({ ...nivel, var: variantes });
  const conBandas = e => e.equipo.bandas, sinBandas = e => !e.equipo.bandas;
  const conMancuernas = e => e.equipo.mancuernas, sinMancuernas = e => !e.equipo.mancuernas;

  const REMO = ['Engancha la banda en la manilla de una puerta bien cerrada, que abra hacia el otro lado (o usa el anclaje de puerta de tu set)', 'De frente a la puerta, aléjate hasta que la banda quede tensa con los brazos estirados', 'Tira llevando los codos hacia atrás, pegados al cuerpo, y junta los omóplatos', 'Vuelve lento'];
  // rango: con cuánto partir. Es una orientación para quien recién compra o estrena mancuernas; manda la regla de las 2 últimas.
  // Son dos indicaciones: con cuál partir y cómo saber si es el correcto.
  const peso = rango => [`Para partir: ${rango} (los kilos vienen marcados en la mancuerna). Si no tienes ese peso, usa el más parecido que tengas; entre dos, parte con el más liviano`,
    'El peso correcto es el que hace que las 2 últimas repeticiones cuesten, pero salgan bien. Si no salen, usa uno menor o una botella de agua; si te sobra mucho, uno mayor'];
  const PESO_UNA = peso('una mancuerna de 3 a 5 kilos'), PESO_DOS = peso('dos mancuernas iguales, de 1 a 3 kilos cada una');
  const BOTELLA = 'No necesitas mancuerna: usa como peso una botella de agua de 1,5 a 2 litros; cuando te sobre, un bidón de 5 litros o una mochila con libros';
  const APOYO = 'Una mano apoyada en el asiento de una silla firme; los dos pies en el suelo, uno más atrás';
  const PIES = 'El dibujo muestra los pies vistos desde arriba';
  const RESPIRA = 'Respira normal: no aguantes el aire';
  const TIRON_BICI = 'Espalda fuerte para tirar del manillar cuando el camino sube.';

  const remo = (nombre, claves) => con(n(nombre, dos('remo-silla'), [APOYO, ...PESO_UNA, ...claves], true),
    [sinMancuernas, { img: dos('remo-botella'), claves: [BOTELLA, APOYO, ...claves] }]);

  // img: un nombre (3 cuadros, -1..-3) o una lista de cuadros sueltos (dibujo fijo o de dos).
  // Todos son pictogramas propios, con muebles de casa. Solo se usan dibujos que muestran lo que dice el texto:
  // uno equivocado pesa más que no tener.
  const MOVS = [
    mov('piernas', 'Piernas', 'rep', 8, 12, 1, [
      n('Pararse de la silla con ayuda de las manos', 'pararse-silla-manos', ['Silla firme, apoyada contra la pared', 'Pies al ancho de las caderas, manos sobre los muslos', 'Inclina el tronco adelante y párate, ayudándote con las manos', 'Empuja con las piernas; las manos solo ayudan', 'Baja lento, sin dejarte caer']),
      n('Pararse de la silla sin manos', 'pararse-silla', ['Silla firme, apoyada contra la pared', 'Brazos cruzados sobre el pecho', 'Inclina el tronco adelante y párate del todo', 'Baja lento, contando 3 segundos']),
      n('Sentadilla tocando la silla', ['sentadilla-silla-1', 'sentadilla-silla-2'], ['Silla firme detrás de ti, apoyada contra la pared', 'Brazos al frente para equilibrarte', 'Baja hasta rozar la silla y sube sin sentarte', 'Rodillas apuntando hacia los pies, peso en los talones']),
      n('Sentadilla libre', dos('sentadilla-libre'), ['Ponte cerca de un mesón o silla por si necesitas afirmarte', 'Sin silla: baja como si te fueras a sentar', 'Baja solo hasta donde te sientas seguro', 'Espalda larga, mirada al frente']),
      con(n('Sentadilla con banda', dos('sentadilla-banda'), ['Pisa la banda con ambos pies', 'Asas a la altura de los hombros', 'Sube empujando contra la banda']),
        [conMancuernas, { nombre: 'Sentadilla con mancuerna al pecho', img: dos('sentadilla-mancuerna'), carga: true, claves: ['Sostén una mancuerna con las dos manos, pegada al pecho', ...PESO_UNA, 'Pies un poco más abiertos que las caderas', 'Baja como si te sentaras, solo hasta donde te sientas seguro', 'Sube empujando con los talones'] }],
        [sinBandas, { nombre: 'Sentadilla lenta', img: dos('sentadilla-libre'), claves: ['Baja contando 4 segundos', 'Quédate 1 segundo abajo', 'Sube a ritmo normal', 'Baja solo hasta donde te sientas seguro'] }])],
      { zona: 'rodilla', bici: 'Más fuerza para subir cuestas sin bajarte de la bici.' }),
    mov('empuje', 'Empuje', 'rep', 8, 12, 1, [
      n('Flexiones en la pared', dos('flexion-pared'), ['Manos en la pared, a la altura del pecho', 'Cuerpo recto como una tabla', 'Acerca el pecho a la pared y empuja']),
      n('Flexiones en el mesón', dos('flexion-meson'), ['Manos en el borde del mesón de la cocina (o de una mesa firme y pesada)', 'Cuerpo recto de la cabeza a los talones', 'Baja el pecho hacia el borde y empuja']),
      n('Flexiones en silla firme', dos('flexion-silla'), ['Silla apoyada contra la pared para que no se mueva', 'Manos en el asiento, cuerpo recto', 'Baja controlado y empuja']),
      n('Flexiones de rodillas', dos('flexion-rodillas'), ['En la colchoneta (o sobre una alfombra), rodillas apoyadas', 'Cuerpo recto de las rodillas a la cabeza', 'Baja el pecho entre las manos y empuja']),
      n('Flexiones completas', dos('flexion'), ['Apoyo en manos y puntas de los pies', 'Abdomen firme, sin hundir la cintura', 'Baja controlado y empuja'])],
      { zona: 'hombro', bici: 'Brazos y pecho firmes para sostener el manillar en las bajadas.' }),
    mov('tiron', 'Tirón', 'rep', 8, 12, 1,
      ['1 (la más liviana)', '2', '3', '4', '5 (la más fuerte)'].map(k => n('Remo con banda ' + k, dos('remo-banda'), REMO)),
      { si: conBandas, bici: TIRON_BICI }),
    mov('remo', 'Tirón', 'rep', 8, 12, 1, [
      remo('Remo a una mano apoyado en la silla', ['Espalda recta, inclinada hacia adelante', 'Sube el peso hacia la cadera, con el codo pegado al cuerpo, y baja lento', 'Termina las repeticiones con un brazo y después cambia de lado']),
      remo('Remo a una mano con pausa arriba', ['Espalda recta, inclinada hacia adelante', 'Sube el peso hacia la cadera, mantén 2 segundos arriba y baja contando 3', 'Termina las repeticiones con un brazo y después cambia de lado'])],
      { si: sinBandas, carga: true, bici: TIRON_BICI }),
    mov('cadera', 'Cadera y glúteos', 'rep', 8, 12, 1, [
      n('Puente de glúteos', dos('puente'), ['Boca arriba en la colchoneta (o sobre la cama), rodillas dobladas y pies apoyados', 'Aprieta los glúteos y sube la cadera hasta que rodillas, cadera y hombros queden en línea', 'Baja lento']),
      n('Puente de glúteos con pausa', dos('puente'), ['Boca arriba, rodillas dobladas y pies apoyados', 'Sube la cadera y mantén 3 segundos arriba', 'Aprieta los glúteos, sin arquear la espalda', 'Baja lento']),
      n('Puente con marcha', dos('puente-marcha'), ['Boca arriba, rodillas dobladas y pies apoyados: sube la cadera', 'Con la cadera arriba, levanta un pie y luego el otro', 'La cadera no se cae ni se gira', 'Cada pie cuenta como una repetición']),
      n('Puente a una pierna', dos('puente-pierna'), ['Boca arriba, una rodilla doblada con el pie apoyado y la otra pierna estirada', 'Sube la cadera empujando con el pie apoyado', 'Cadera nivelada, sin girar', 'Haz las repeticiones con cada pierna'], true)],
      { bici: 'De los glúteos sale la potencia de cada pedalazo.' }),
    mov('espalda', 'Espalda de ciclista', 'rep', 6, 10, 1, [
      n('Perro de caza', dos('perro'), ['En la colchoneta (o sobre una alfombra), apoyado en manos y rodillas', 'Estira un brazo adelante y la pierna contraria atrás, sin girar la cadera', 'Vuelve lento y cambia de lado', 'Si cuesta mantener el equilibrio, estira solo la pierna'], true),
      n('Perro de caza con pausa', dos('perro'), ['En la colchoneta (o sobre una alfombra), apoyado en manos y rodillas', 'Estira un brazo adelante y la pierna contraria atrás, y mantén 3 segundos', 'Espalda plana, como una mesa: la cintura no se hunde', 'Vuelve lento y cambia de lado'], true)],
      { si: e => e.bici, extra: true, bici: 'Espalda baja que aguanta más tiempo sobre el sillín.' }),
    mov('hombros', 'Hombros', 'rep', 8, 12, 1, [
      n('Press de hombros sentado', dos('press-sentado'), ['Sentado en una silla con respaldo, espalda apoyada', ...PESO_DOS, 'Una mancuerna en cada mano, a la altura de los hombros; sube las dos a la vez, sin arquear la espalda', 'Baja lento hasta los hombros', 'Si el hombro molesta, sube solo hasta donde no duela']),
      n('Press de hombros de pie', dos('press-pie'), ['De pie, pies al ancho de las caderas, abdomen firme', 'Sube las mancuernas sin echar el cuerpo hacia atrás', 'Baja lento hasta los hombros', 'Si el hombro molesta, sube solo hasta donde no duela'])],
      { si: conMancuernas, extra: true, carga: true, zona: 'hombro', bici: 'Hombros que absorben los golpes del camino.' }),
    mov('pantorrillas', 'Pantorrillas', 'rep', 10, 15, 1, [
      n('Elevación de talones con apoyo', dos('talones'), ['De pie, manos en el respaldo de una silla firme o en un mesón', 'Sube a la punta de los pies, lo más alto que puedas', 'Aguanta 1 segundo arriba y baja lento']),
      n('Elevación de talones lenta', dos('talones'), ['De pie, afirmado del respaldo de una silla firme o de un mesón', 'Sube a la punta de los pies en 1 segundo y baja en 3', 'Si te sientes seguro, afírmate solo con la yema de los dedos de la mano']),
      n('Elevación de talones a un pie', dos('talones-un-pie'), ['Afírmate de una silla o mesón', 'Sube y baja con un solo pie', 'Haz las repeticiones con cada pie'], true)],
      { bici: 'Empuje en cada pedalazo y tobillos más firmes.' }),
    mov('brazos', 'Brazos', 'rep', 8, 12, 1, [
      n('Curl de bíceps', dos('curl'), ['De pie o sentado, una mancuerna en cada mano', ...PESO_DOS, 'Codos pegados al cuerpo', 'Sube una mano y luego la otra, sin balancear el tronco', 'Baja lento, contando 3 segundos'], true),
      n('Curl martillo', dos('curl-martillo'), ['Palmas mirándose, como si sostuvieras un martillo', ...PESO_DOS, 'Codos pegados al cuerpo', 'Sube una mano y luego la otra, lento y sin balancear'], true)],
      { si: conMancuernas, extra: true, carga: true, bici: 'Brazos que frenan y maniobran sin cansarse.' }),
    mov('aguante', 'Piernas de ciclista', 'seg', 10, 30, 5, [
      n('Sentadilla en la pared', ['sentadilla-pared'], ['Espalda apoyada en la pared, pies un paso adelante', 'Baja deslizando la espalda solo hasta medio camino, como para sentarte en un taburete alto: bastante más arriba que el asiento de una silla', 'Rodillas sobre los tobillos, sin pasar la punta de los pies', RESPIRA]),
      n('Sentadilla en la pared profunda', ['sentadilla-pared-profunda'], ['Espalda apoyada en la pared, pies un paso adelante', 'Baja hasta que los muslos queden casi paralelos al suelo', 'Peso en los talones; si molestan las rodillas, sube un poco', RESPIRA])],
      { si: e => e.bici, extra: true, prep: 8, zona: 'rodilla', bici: 'Aguante para pedalear de pie y para las bajadas.' }),
    mov('centro', 'Abdomen y espalda', 'seg', 10, 30, 5, [
      n('Plancha en el mesón', ['flexion-meson-1'], ['Manos en el borde del mesón de la cocina, brazos estirados', 'Camina con los pies hacia atrás hasta que el cuerpo quede recto como una tabla', 'Quédate quieto: no es una flexión', 'Si te molestan las muñecas, apoya los antebrazos', RESPIRA]),
      n('Plancha en silla firme', ['flexion-silla-1'], ['Silla contra la pared para que no se mueva; manos en el asiento, brazos estirados', 'Cuerpo recto de la cabeza a los talones, abdomen firme', RESPIRA]),
      n('Plancha de rodillas', ['plancha-rodillas'], ['En la colchoneta (o sobre una alfombra), antebrazos y rodillas apoyados', 'Cuerpo recto de las rodillas a la cabeza', RESPIRA]),
      n('Plancha completa', ['plancha'], ['Antebrazos y puntas de los pies', 'No hundas la cintura', RESPIRA])],
      { prep: 10, bici: 'Tronco firme: menos dolor de espalda arriba de la bici.' }),
    mov('agarre', 'Agarre', 'seg', 20, 40, 5, [
      n('Sostener las mancuernas de pie', ['agarre'], ['De pie, una mancuerna en cada mano, brazos estirados', 'Usa las mancuernas más pesadas que tengas y que puedas sostener sin que se te suelten las manos. Para partir bastan de 3 a 5 kilos cada una; si las tuyas pesan menos, sirven igual', 'Hombros atrás y abajo, pecho arriba', 'Aprieta fuerte las mancuernas todo el tiempo', RESPIRA]),
      n('Caminata del granjero', dos('caminata'), ['Una mancuerna en cada mano, brazos estirados, hombros atrás', 'Camina despacio por un pasillo despejado, ida y vuelta', 'Pasos cortos, mirada al frente', 'Si se te sueltan las manos, deja las mancuernas en el suelo y descansa'])],
      { si: conMancuernas, extra: true, carga: true, prep: 8, bici: 'Manos que aguantan el manillar en terreno difícil.' }),
    mov('equilibrio', 'Equilibrio', 'seg', 15, 30, 5, [
      n('De pie con los pies juntos', ['pies-juntos'], ['Ponte junto a un mesón o silla firme para afirmarte', 'Pies juntos, mirada al frente', 'Suelta el apoyo solo si te sientes seguro', PIES]),
      n('Un pie medio paso adelante', ['pies-medio-paso'], ['Junto a un mesón o silla firme', 'El talón de un pie al lado del dedo gordo del otro', 'Mirada al frente', PIES], true),
      n('Un pie delante del otro', ['pies-en-linea'], ['Junto a un mesón o silla firme', 'Talón tocando la punta del otro pie, como sobre una cuerda', 'Mirada al frente', PIES], true),
      n('Parado en un pie', ['un-pie'], ['Junto a un mesón o silla firme', 'Levanta un pie del suelo: basta con unos centímetros', 'Mano cerca del apoyo, lista para afirmarte'], true),
      n('Parado en un pie girando la cabeza', ['un-pie'], ['Junto a un mesón o silla firme', 'En un pie, gira la cabeza lento a un lado y al otro', 'Mano cerca del apoyo, lista para afirmarte'], true)],
      { bici: 'Más control a baja velocidad y al poner el pie en el suelo.' }),
  ];

  const CALENTAMIENTO = [
    { nombre: 'Marcha en el lugar, 1 minuto', img: dos('marcha') },
    { nombre: 'Círculos con los brazos estirados a los lados: 10 hacia adelante y 10 hacia atrás', img: ['circulos'] },
    { nombre: 'Balanceo suave de piernas, afirmado de una silla: 10 por lado', img: dos('balanceo') }];

  const TITULOS = [['Semilla', '🌰'], ['Brote', '🌱'], ['Retoño', '🌿'], ['Arbolito', '🍃'], ['Árbol joven', '🌲'], ['Árbol firme', '🌳'], ['Roble', '💪'], ['Roble fuerte', '🏅'], ['Roble centenario', '🏆'], ['Roble legendario', '👑']];

  // Fechas locales YYYY-MM-DD; la aritmética va en UTC para que el cambio de hora no mueva días.
  const fechaLocal = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  const dia = f => { const [a, m, d] = f.split('-').map(Number); return Date.UTC(a, m - 1, d) / 864e5; };
  const lunes = f => dia(f) - (dia(f) + 3) % 7; // 1970-01-01 fue jueves
  const ultimaSesion = estado => estado.sesiones.map(s => s.fecha).sort().pop();
  // Días desde la última sesión (0 si nunca entrenó).
  const ausencia = (estado, hoy) => { const u = ultimaSesion(estado); return u ? dia(hoy) - dia(u) : 0; };

  const frames = img => img ? (Array.isArray(img) ? img : [1, 2, 3].map(i => `${img}-${i}`)).map(x => `./img/${x}.${IMG_EXT}`) : null;
  const assets = () => [...new Set([...MOVS.flatMap(m => m.niveles.flatMap(x => [x, ...(x.var || []).map(v => v[1])])), ...CALENTAMIENTO].flatMap(x => frames(x.img) || []))];
  const nivelDe = (mv, lvl, estado) => {
    const nv = mv.niveles[lvl], v = (nv.var || []).find(([si]) => si(estado));
    return { ...nv, ...(v && v[1]) };
  };
  const movNuevo = mv => ({ lvl: 0, sets: 2, reps: mv.min });

  const nuevoEstado = (nombre, hoy) => ({
    v: 1, nombre, creado: hoy, voz: true, xp: 0, subidas: 0, dolor: {}, cuidado: {}, masPeso: {}, tests: [], sesiones: [], logros: {},
    movs: Object.fromEntries(MOVS.map(m => [m.id, movNuevo(m)])),
    equipo: { bandas: false, mancuernas: false }, bici: false, salidas: [], fuera: [],
  });

  // Completa lo que le falta a un estado de la versión anterior, sin tocar lo que ya tiene.
  function migrar(s) {
    if (!s || typeof s !== 'object' || s.v !== 1) return s;
    const falta = (o, k, v) => { if (o[k] === undefined) o[k] = v; };
    if (s.equipo === undefined) s.novedades = true; // viene de la versión publicada antes: hay que contarle lo nuevo
    falta(s, 'equipo', { bandas: true, mancuernas: false }); // a quienes ya la usan se les pidió tener bandas
    falta(s, 'cuidado', {});
    falta(s, 'masPeso', {});
    falta(s, 'bici', false);
    falta(s, 'salidas', []);
    falta(s, 'fuera', []);
    if (s.movs && typeof s.movs === 'object') for (const mv of MOVS) falta(s.movs, mv.id, movNuevo(mv));
    return s;
  }

  function nivelesIniciales({ silla, pared, equilibrio }) {
    const hay = v => v !== null && v !== undefined;
    const lvl = {
      piernas: !hay(silla) || silla < 8 ? 0 : silla < 12 ? 1 : silla < 17 ? 2 : 3,
      empuje: hay(pared) && pared >= 12 ? 1 : 0,
      equilibrio: !hay(equilibrio) ? 0 : equilibrio < 5 ? 1 : equilibrio < 20 ? 2 : 3,
    };
    return Object.fromEntries(MOVS.map(m => [m.id, { lvl: lvl[m.id] || 0, sets: 2, reps: m.min }]));
  }

  // Al pasar de 2 series al tope a 3 series, cada serie queda más corta pero el total se mantiene (o queda a un paso):
  // 2 × 30 segundos siguen como 3 × 20, no como 3 × 10.
  const tres = mv => Math.max(mv.min, Math.min(mv.max, mv.min + mv.paso * Math.round((2 * mv.max / 3 - mv.min) / mv.paso)));

  // puedeSubir = false: ya subieron de nivel dos ejercicios en esta sesión.
  // directo: con 2 series al tope y «fácil», pasa a la etapa siguiente sin hacer antes las 3 series
  // (false si el ejercicio tiene un dolor anotado: ahí se avanza paso a paso).
  function aplicar(m, mv, resultado, puedeSubir = true, directo = true) {
    const est = (lvl, sets, reps, evento = null) => ({ m: { lvl, sets, reps }, evento });
    const ultima = m.lvl === mv.niveles.length - 1;
    const siguiente = salta =>
      m.sets === 2 && !(salta && !ultima && puedeSubir) ? est(m.lvl, 3, tres(mv), 'series')
        : ultima ? est(m.lvl, 3, mv.max, 'max')
          : puedeSubir ? est(m.lvl + 1, 2, mv.min, 'sube') : est(m.lvl, 3, mv.max, 'casi');
    if (resultado === 'facil') return m.reps >= mv.max ? siguiente(directo) : est(m.lvl, m.sets, Math.min(mv.max, m.reps + 2 * mv.paso));
    if (resultado === 'bien') return m.reps + mv.paso > mv.max ? siguiente() : est(m.lvl, m.sets, m.reps + mv.paso);
    if (resultado === 'nopude') {
      const r = m.reps - 2 * mv.paso;
      if (r >= mv.min) return est(m.lvl, m.sets, r);
      return m.lvl > 0 ? est(m.lvl - 1, 3, mv.min, 'baja') : est(0, 2, mv.min);
    }
    if (resultado === 'dolor') return m.lvl > 0 ? est(m.lvl - 1, 2, mv.min, 'baja') : est(0, 2, mv.min);
    return est(m.lvl, m.sets, m.reps);
  }

  const disponibles = estado => MOVS.filter(mv => !mv.si || mv.si(estado));
  // Los otros ejercicios que cargan la misma articulación.
  const socios = id => { const mv = MOVS.find(x => x.id === id); return mv && mv.zona ? MOVS.filter(x => x.zona === mv.zona && x.id !== id) : []; };
  // Los que avisaron dolor en la sesión en curso: ese dolor se anota recién al terminar la sesión
  // (la página lleva los resultados en enCurso.res, que no pasa por valido).
  const dolidos = estado => (estado.enCurso && Array.isArray(estado.enCurso.res) ? estado.enCurso.res : []).filter(r => !!r && r.resultado === 'dolor').map(r => r.id);
  // Dolor anotado en un ejercicio: el que quedó en el estado o el que acaba de avisar,
  // que es justo cuando más importa cuidar la misma articulación.
  const conDolor = (estado, id) => estado.cuidado[id] !== undefined || dolidos(estado).includes(id);
  const plan = estado => disponibles(estado).map(mv => {
    const s = estado.movs[mv.id], nv = nivelDe(mv, s.lvl, estado), pausa = estado.fuera.includes(mv.id);
    const otro = socios(mv.id).find(x => conDolor(estado, x.id));
    return {
      id: mv.id, titulo: mv.titulo, nombre: nv.nombre, img: frames(nv.img), claves: nv.claves, sets: s.sets,
      objetivo: s.reps, unidad: mv.unidad, porLado: nv.porLado, lvl: s.lvl, totalNiveles: mv.niveles.length,
      descanso: DESCANSO[mv.id] || 60, extra: !!mv.extra, carga: !!(mv.carga || nv.carga), prep: mv.prep || 5,
      bici: estado.bici ? mv.bici : null,
      cuidado: estado.cuidado[mv.id] !== undefined && s.lvl >= estado.cuidado[mv.id], pausa,
      suave: s.lvl < estado.cuidado[mv.id] && s.sets === 2 && s.reps === mv.min, // se explica al partir de nuevo: está en una versión más suave porque la anterior le dolió
      masPeso: !!estado.masPeso[mv.id] && !!(mv.carga || nv.carga) && !otro, // ya lo dominó con el peso que usaba (no se propone más peso en una articulación con un dolor anotado)
      zona: mv.zona || null, parecido: otro ? otro.titulo : null, // otro ejercicio de la misma zona tiene un dolor anotado: este avisa
      pausaPorZona: pausa && estado.cuidado[mv.id] === undefined && !!otro, // en pausa sin dolor propio: solo por acompañar a ese otro
    };
  });

  // Los extras rotan de a dos para que la sesión no se alargue.
  function extrasDeHoy(estado) {
    const ids = disponibles(estado).filter(m => m.extra).map(m => m.id), k = estado.sesiones.length;
    return ids.length <= 2 ? ids : [ids[2 * k % ids.length], ids[(2 * k + 1) % ids.length]];
  }
  const delDia = (estado, sinExtras) => {
    const extras = sinExtras ? [] : extrasDeHoy(estado);
    return disponibles(estado).filter(m => !m.extra || extras.includes(m.id)).map(m => m.id);
  };
  // hoy es opcional: con él, tras 4 semanas o más sin entrenar se recomienda solo la base.
  const recomendados = (estado, hoy) => delDia(estado, !!hoy && ausencia(estado, hoy) >= 28).filter(id => !estado.fuera.includes(id));
  // Los marcados, en el orden de la sesión. Desmarcar un ejercicio un día no lo saca de los siguientes;
  // uno en pausa que se marca sale de la pausa recién cuando se hace sin dolor (terminarSesion).
  const elegir = (estado, marcados) => disponibles(estado).map(m => m.id).filter(id => marcados.includes(id));
  // ponytail: estimación gruesa (4 s por repetición, sin cambios de lado ni pausas para leer).
  function minutos(estado, ids) {
    const seg = plan(estado).filter(p => ids.includes(p.id)).reduce((t, p) =>
      t + p.sets * ((p.unidad === 'seg' ? p.objetivo + p.prep : 4 * p.objetivo) * (p.porLado ? 2 : 1) + p.descanso), 4 * 60);
    return Math.max(5, 5 * Math.round(seg / 300));
  }

  function xpNivel(xp) {
    const nivel = 1 + Math.floor(Math.sqrt(xp / 100));
    const [titulo, emoji] = TITULOS[Math.min(nivel, TITULOS.length) - 1];
    const p = TITULOS[nivel];
    return { nivel, titulo, emoji, base: 100 * (nivel - 1) ** 2, siguiente: 100 * nivel ** 2, proximo: p ? { titulo: p[0], emoji: p[1] } : null };
  }

  // Las sesiones cortas suman series y puntos, pero no cuentan como sesión.
  const completas = estado => estado.sesiones.filter(s => !s.corta);
  const totales = estado => ({ sesiones: completas(estado).length, series: estado.sesiones.reduce((t, s) => t + (s.series || 0), 0) });

  // { lunes: cantidad de días distintos con sesión }
  function diasPorSemana(estado) {
    const r = {};
    for (const f of new Set(completas(estado).map(s => s.fecha))) r[lunes(f)] = (r[lunes(f)] || 0) + 1;
    return r;
  }

  function semana(estado, hoy) {
    const w = diasPorSemana(estado);
    let l = lunes(hoy), racha = 0;
    const hechas = w[l] || 0;
    if (hechas < 2) l -= 7;
    while (w[l] >= 2) { racha++; l -= 7; }
    let mejor = 0, seguidas = 0, previa = -Infinity;
    for (const k of Object.keys(w).map(Number).filter(k => w[k] >= 2).sort((a, b) => a - b)) {
      seguidas = k - previa === 7 ? seguidas + 1 : 1;
      previa = k;
      mejor = Math.max(mejor, seguidas);
    }
    return { hechas, meta: 3, racha, mejor, salidas: estado.salidas.filter(x => lunes(x.fecha) === lunes(hoy)).length };
  }

  const testPendiente = (estado, hoy) =>
    estado.tests.length > 0 && dia(hoy) - dia(estado.tests[estado.tests.length - 1].fecha) >= 28;

  const logro = (id, emoji, titulo, desc, pred, prog) => ({ id, emoji, titulo, desc, pred, prog });
  // Logro de conteo: prog devuelve [llevas, meta].
  const conteo = (id, emoji, titulo, desc, meta, llevas, gana = llevas) => {
    const prog = (s, hoy) => [Math.min(llevas(s, hoy), meta), meta];
    return logro(id, emoji, titulo, desc, (s, hoy) => gana(s, hoy) >= meta, prog);
  };
  const nSesiones = s => totales(s).sesiones, nSeries = s => totales(s).series, nRacha = (s, hoy) => semana(s, hoy).racha, nMejor = (s, hoy) => semana(s, hoy).mejor;
  const LOGROS = [
    conteo('primera', '👣', 'Primer paso', 'Completa tu primera sesión', 1, nSesiones),
    conteo('s5', '🎖️', '5 sesiones', 'Completa 5 sesiones', 5, nSesiones),
    conteo('s10', '🥉', '10 sesiones', 'Completa 10 sesiones', 10, nSesiones),
    conteo('s25', '🥈', '25 sesiones', 'Completa 25 sesiones', 25, nSesiones),
    conteo('s50', '🥇', '50 sesiones', 'Completa 50 sesiones', 50, nSesiones),
    logro('semana3', '📅', 'Semana completa', 'Entrena 3 días en una misma semana', s => Object.values(diasPorSemana(s)).some(d => d >= 3)),
    conteo('racha2', '✌️', 'Dos semanas seguidas', '2 semanas seguidas con 2 sesiones o más', 2, nRacha, nMejor),
    conteo('racha4', '🔥', 'Un mes constante', '4 semanas seguidas con 2 sesiones o más', 4, nRacha, nMejor),
    conteo('racha12', '🌳', 'Tres meses de roble', '12 semanas seguidas con 2 sesiones o más', 12, nRacha, nMejor),
    conteo('series100', '💯', '100 series', 'Completa 100 series en total', 100, nSeries),
    conteo('series500', '🏋️', '500 series', 'Completa 500 series en total', 500, nSeries),
    logro('sube', '💪', 'Más fuerte', 'Pasa a un ejercicio más exigente', s => s.subidas > 0),
    logro('medido', '📏', 'Medido y comprobado', 'Mejora tu prueba de la silla', s => {
      const a = s.tests[0], b = s.tests[s.tests.length - 1];
      return !!a && a.silla !== null && b.silla !== null && b.silla > a.silla;
    }),
    logro('equilibrista', '🤸', 'Equilibrista', 'Llega al ejercicio de pararte en un pie', s => s.movs.equilibrio.lvl >= 3),
    ...[logro('pedal1', '🚵', 'A rodar', 'Anota tu primera salida en bicicleta', s => s.salidas.length >= 1),
      logro('hora', '⏱️', 'Una hora pedaleando', 'Anota una salida de 1 hora o más', s => s.salidas.some(x => x.min >= 60)),
      conteo('pedal5', '🚴', 'Cinco salidas', 'Anota 5 salidas en bicicleta', 5, s => s.salidas.length),
      conteo('pedal15', '🚲', 'Quince salidas', 'Anota 15 salidas en bicicleta', 15, s => s.salidas.length),
      conteo('horas10', '🏔️', '10 horas pedaleando', 'Suma 10 horas arriba de la bicicleta', 10, s => Math.floor(s.salidas.reduce((t, x) => t + x.min, 0) / 60)),
      logro('redonda', '🌄', 'Semana redonda', 'En una misma semana: 2 sesiones de fuerza y 1 salida en bici', s => {
        const w = diasPorSemana(s);
        return s.salidas.some(x => w[lunes(x.fecha)] >= 2);
      }),
      logro('cuesta', '⛰️', 'Piernas para la cuesta', 'Párate 12 veces o más en la prueba de la silla', s => s.tests.some(t => t.silla >= 12)),
      logro('firme', '🦶', 'Pie firme', 'Aguanta 10 segundos o más en la prueba de equilibrio', s => s.tests.some(t => t.equilibrio >= 10)),
    ].map(l => ({ ...l, si: s => s.bici })), // solo se muestran a quien anda en bici o ya los ganó
  ];

  // El logro de conteo que está más cerca. Uno ya cumplido (se entrega al terminar la próxima sesión) no se anuncia.
  // Uno de un solo paso (la primera sesión) está siempre más cerca que cualquier otro: tras una sesión corta
  // no se anuncia «100 series, llevas 4».
  function proximoLogro(estado, hoy) {
    let cerca = null;
    for (const { id, emoji, titulo, desc, prog, si } of LOGROS) {
      if (!prog || estado.logros[id] || (si && !si(estado))) continue;
      const [llevas, meta] = prog(estado, hoy);
      if (llevas < meta && (!cerca || (cerca.meta > 1 && llevas / meta > cerca.llevas / cerca.meta))) cerca = { id, emoji, titulo, desc, llevas, meta };
    }
    return cerca;
  }

  function otorgar(estado, hoy) {
    const nuevos = LOGROS.filter(l => !estado.logros[l.id] && (!l.si || l.si(estado)) && l.pred(estado, hoy)).map(l => l.id);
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

  // Un dolor deja el ejercicio en pausa si es la segunda vez que duele, si duele ya en la versión más suave o estando en pausa,
  // o si el otro ejercicio de esa articulación está en pausa o también dolió hoy (hoy: los que avisaron dolor en la sesión).
  const dolorPausa = (estado, id, hoy = dolidos(estado)) => (estado.dolor[id] || 0) + 1 >= 2 || estado.movs[id].lvl === 0 || estado.fuera.includes(id) ||
    socios(id).some(x => hoy.includes(x.id) || estado.fuera.includes(x.id));

  function terminarSesion(estado, resultados, hoy) {
    const nivelAntes = xpNivel(estado.xp).nivel, eventos = [];
    // Qué dolores de hoy dejan el ejercicio en pausa se decide antes de anotar nada: cada uno mira también a los demás.
    const duelen = resultados.filter(r => r.resultado === 'dolor').map(r => r.id);
    const pausados = duelen.filter(id => dolorPausa(estado, id, duelen));
    // Hecho sin dolor: completo y con respuesta a «¿Cómo estuvo?». Uno saltado o cortado a medias no dice nada sobre el dolor.
    const sinDolor = r => r.series > 0 && !!r.resultado && r.resultado !== 'dolor';
    const retomados = resultados.filter(r => sinDolor(r) && estado.fuera.includes(r.id)).map(r => r.id); // estaban en pausa
    let series = 0, subidas = 0;
    for (const r of resultados) {
      const mv = MOVS.find(x => x.id === r.id), antes = estado.movs[r.id];
      const duele = r.resultado === 'dolor', pausa = pausados.includes(r.id);
      let { m, evento } = aplicar(antes, mv, r.resultado, subidas < 2, estado.cuidado[r.id] === undefined);
      estado.movs[r.id] = m;
      series += r.series;
      if (r.series > 0 || duele) delete estado.masPeso[r.id]; // el aviso de más peso vale para una vez, y nunca después de un dolor
      if (evento === 'sube') subidas++;
      if (duele) {
        estado.dolor[r.id] = (estado.dolor[r.id] || 0) + 1;
        estado.cuidado[r.id] = pausa ? m.lvl : antes.lvl; // en pausa: avisa apenas lo retome, en la etapa en que quede
        if (pausa) {
          if (!estado.fuera.includes(r.id)) estado.fuera.push(r.id);
          evento = 'pausa';
        }
      } else {
        if (retomados.includes(r.id)) evento = evento || 'vuelve'; // estaba en pausa, lo hizo y no dolió: sale de la pausa (más abajo)
        if (['facil', 'bien', 'dificil'].includes(r.resultado) && antes.lvl >= estado.cuidado[r.id]) {
          delete estado.cuidado[r.id]; // volvió al nivel donde dolía y no dolió
          estado.dolor[r.id] = 0;
        }
      }
      // sin nada más que contar, al menos se explica por qué la próxima vez cambia la cantidad
      // (mas2: subió el doble, porque resultó fácil; cuanto: repeticiones o segundos que sube)
      const sube = m.reps - antes.reps;
      if (!evento) evento = m.sets < antes.sets || sube < 0 ? 'menos' : sube >= 2 * mv.paso ? 'mas2' : sube > 0 ? 'mas' : null;
      const nv = nivelDe(mv, m.lvl, estado), carga = evento === 'max' && !!(mv.carga || nv.carga);
      if (carga) estado.masPeso[r.id] = true;
      if (evento) eventos.push({ id: r.id, evento, nombre: nv.nombre, ...(evento === 'baja' && { causa: r.resultado }), ...(carga && { carga }),
        ...((evento === 'mas' || evento === 'mas2') && { cuanto: sube }) });
    }
    // Los eventos con zona son del otro ejercicio de la articulación (por: el que lo causó); solo se cuentan si lo tiene a mano.
    const deZona = (x, evento, por) => { if (disponibles(estado).includes(x)) eventos.push({ id: x.id, evento, nombre: nivelDe(x, estado.movs[x.id].lvl, estado).nombre, zona: true, por }); };
    // Salen de la pausa los que se retomaron sin dolor y, con cada uno, el de su articulación que estaba en pausa solo por
    // acompañarlo (sin dolor propio anotado).
    estado.fuera = estado.fuera.filter(id => !retomados.includes(id));
    for (const id of retomados) for (const x of socios(id)) {
      if (!estado.fuera.includes(x.id) || estado.cuidado[x.id] !== undefined) continue;
      estado.fuera = estado.fuera.filter(y => y !== x.id);
      deZona(x, 'vuelve', id);
    }
    // Con un ejercicio en pausa por dolor, tampoco se recomienda el otro que carga esa articulación: queda en pausa (lo tenga
    // o no a mano hoy) y, si no tiene un dolor propio anotado, vuelve cuando el primero se retome sin dolor.
    // No aplica si hoy se hizo sin dolor.
    for (const id of pausados) for (const x of socios(id)) {
      if (estado.fuera.includes(x.id) || resultados.some(y => y.id === x.id && sinDolor(y))) continue;
      estado.fuera.push(x.id);
      deZona(x, 'pausa', id);
    }
    // En una articulación con un dolor anotado (de hoy o de antes) no se propone subir el peso.
    const delicada = id => socios(id).some(x => estado.cuidado[x.id] !== undefined);
    for (const id of Object.keys(estado.masPeso)) if (delicada(id)) delete estado.masPeso[id];
    for (const ev of eventos) if (ev.carga && delicada(ev.id)) delete ev.carga;
    const corta = resultados.filter(r => r.series > 0).length < 3;
    const xp = 10 * series + (corta ? 0 : 50) + 30 * subidas;
    estado.xp += xp;
    estado.subidas += subidas;
    if (series) estado.sesiones.push({ fecha: hoy, xp, series, ...(corta && { corta }) }); // sin series no hay sesión
    return { xp, corta, eventos, logros: otorgar(estado, hoy), nivelAntes, nivelDespues: xpNivel(estado.xp).nivel };
  }

  // Volver tras una pausa: 14 días o más = repeticiones al mínimo; 28 o más = además 2 series; 60 o más = además una etapa menos
  // (pero nunca más abajo que la etapa en que lo dejó la primera evaluación).
  // Cada grado se aplica una sola vez por pausa (la pausa se reconoce por la fecha de la última sesión).
  function retomar(estado, hoy) {
    const dias = ausencia(estado, hoy);
    if (dias < 14) return null;
    const ultima = ultimaSesion(estado), grado = dias >= 60 ? 3 : dias >= 28 ? 2 : 1;
    const previo = estado.retomo === ultima ? estado.grado || 2 : 0; // sin grado: lo aplicó la versión anterior, que ya dejaba 2 series
    estado.masPeso = {}; // después de una pausa no se sube el peso (tampoco si la pausa ya la aplicó una versión anterior, que no lo borraba)
    if (grado > previo) {
      estado.retomo = ultima;
      estado.grado = grado;
      const piso = grado === 3 && estado.tests[0] ? nivelesIniciales(estado.tests[0]) : {};
      for (const mv of MOVS) {
        const m = estado.movs[mv.id], inicial = piso[mv.id] ? piso[mv.id].lvl : 0;
        const lvl = grado === 3 ? Math.max(Math.min(m.lvl, inicial), m.lvl - 1) : m.lvl;
        estado.movs[mv.id] = { lvl, sets: grado === 1 ? m.sets : 2, reps: mv.min };
        // en pausa por dolor: el aviso debe salir en la etapa en que lo retome
        if (estado.fuera.includes(mv.id) && estado.cuidado[mv.id] !== undefined) estado.cuidado[mv.id] = Math.min(estado.cuidado[mv.id], lvl);
      }
    }
    return { dias, grado };
  }

  // Una salida por fecha: anotarla de nuevo la reemplaza y solo suma (o resta) la diferencia.
  const valeSalida = min => 30 + Math.min(min, 120);
  function registrarSalida(estado, min, fecha) {
    const nivelAntes = xpNivel(estado.xp).nivel;
    const previa = estado.salidas.find(x => x.fecha === fecha);
    const xp = Math.max(-estado.xp, valeSalida(min) - (previa ? valeSalida(previa.min) : 0)) || 0; // «|| 0»: evita el -0
    if (previa) previa.min = min; else estado.salidas.push({ fecha, min });
    estado.xp += xp;
    return { xp, logros: otorgar(estado, fecha), nivelAntes, nivelDespues: xpNivel(estado.xp).nivel };
  }
  function borrarSalida(estado, fecha) {
    const previa = estado.salidas.find(x => x.fecha === fecha);
    if (!previa) return { xp: 0 };
    estado.salidas = estado.salidas.filter(x => x !== previa);
    const xp = -Math.min(estado.xp, valeSalida(previa.min)) || 0;
    estado.xp += xp;
    return { xp };
  }

  // Frontera de confianza: respaldo pegado o almacenamiento dañado.
  function valido(s) {
    const num = v => Number.isFinite(v) && v >= 0;
    const fecha = f => typeof f === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(f);
    const obj = o => !!o && typeof o === 'object';
    // Migra también aquí: si sin conexión estable se mezclan la página anterior y este archivo,
    // la página vieja no llama a migrar y daría por perdido el avance.
    migrar(s);
    return obj(s) && s.v === 1 && typeof s.nombre === 'string' && num(s.xp) && num(s.subidas) && obj(s.dolor) &&
      obj(s.cuidado) && Object.values(s.cuidado).every(v => Number.isInteger(v) && v >= 0) && obj(s.masPeso) &&
      obj(s.logros) && Object.values(s.logros).every(fecha) &&
      Array.isArray(s.sesiones) && s.sesiones.every(x => obj(x) && fecha(x.fecha)) &&
      obj(s.equipo) && typeof s.equipo.bandas === 'boolean' && typeof s.equipo.mancuernas === 'boolean' && typeof s.bici === 'boolean' &&
      Array.isArray(s.salidas) && s.salidas.every(x => obj(x) && fecha(x.fecha) && num(x.min)) &&
      Array.isArray(s.fuera) && s.fuera.every(x => typeof x === 'string') &&
      Array.isArray(s.tests) && s.tests.every(t => obj(t) && fecha(t.fecha) && ['silla', 'pared', 'equilibrio'].every(k => t[k] === null || num(t[k]))) &&
      obj(s.movs) && MOVS.every(mv => {
        const m = s.movs[mv.id];
        return obj(m) && Number.isInteger(m.lvl) && !!mv.niveles[m.lvl] && (m.sets === 2 || m.sets === 3) && num(m.reps) && m.reps >= mv.min && m.reps <= mv.max;
      });
  }

  return { VERSION, IMG_EXT, MOVS, CALENTAMIENTO, TITULOS, LOGROS, proximoLogro, totales, dolorPausa, retomar, borrarSalida, fechaLocal, frames, assets, nuevoEstado, migrar, nivelesIniciales, plan, extrasDeHoy, recomendados, elegir, minutos, aplicar, xpNivel, semana, testPendiente, registrarTest, terminarSesion, registrarSalida, valido };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Coach; else self.Coach = Coach;
