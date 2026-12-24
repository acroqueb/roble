'use strict';
const assert = require('assert');
const C = require('./coach.js');

// aplicar: todas las ramas
const mv = C.MOVS[0]; // 8..12, paso 1, 5 niveles
const ap = (lvl, sets, reps, r) => { const x = C.aplicar({ lvl, sets, reps }, mv, r); return [x.m.lvl, x.m.sets, x.m.reps, x.evento]; };
assert.deepStrictEqual(ap(1, 2, 9, 'facil'), [1, 2, 11, null]);
assert.deepStrictEqual(ap(1, 2, 11, 'facil'), [1, 2, 12, null]); // no pasa del máximo
assert.deepStrictEqual(ap(1, 3, 12, 'facil'), [2, 2, 8, 'sube']);
assert.deepStrictEqual(ap(4, 3, 12, 'facil'), [4, 3, 12, 'max']);
const serie = (m, r, veces) => Array.from({ length: veces }, () => { const x = C.aplicar(m, mv, r); m = x.m; return [m.lvl, m.sets, m.reps, x.evento]; });
assert.deepStrictEqual(serie({ lvl: 0, sets: 2, reps: 8 }, 'facil', 6),
  [[0, 2, 10, null], [0, 2, 12, null], [0, 3, 8, null], [0, 3, 10, null], [0, 3, 12, null], [1, 2, 8, 'sube']]);
assert.deepStrictEqual(ap(0, 2, 12, 'bien'), [0, 3, 8, null]);
const seg = C.MOVS.find(m => m.id === 'aguante');
assert.strictEqual(C.aplicar({ lvl: 0, sets: 2, reps: 25 }, seg, 'facil').m.reps, 30);
assert.deepStrictEqual(C.aplicar({ lvl: 0, sets: 3, reps: 12 }, mv, 'bien', false), { m: { lvl: 0, sets: 3, reps: 12 }, evento: 'casi' });
assert.deepStrictEqual(ap(1, 2, 9, 'bien'), [1, 2, 10, null]);
assert.deepStrictEqual(ap(1, 2, 12, 'bien'), [1, 3, 8, null]);
assert.deepStrictEqual(ap(1, 3, 12, 'bien'), [2, 2, 8, 'sube']);
assert.deepStrictEqual(ap(4, 3, 12, 'bien'), [4, 3, 12, 'max']);
assert.deepStrictEqual(ap(1, 3, 10, 'dificil'), [1, 3, 10, null]);
assert.deepStrictEqual(ap(1, 3, 10, 'nopude'), [1, 3, 8, null]);
assert.deepStrictEqual(ap(2, 2, 9, 'nopude'), [1, 3, 8, 'baja']);
assert.deepStrictEqual(ap(0, 3, 9, 'nopude'), [0, 2, 8, null]);
assert.deepStrictEqual(ap(2, 3, 11, 'dolor'), [1, 2, 8, 'baja']);
assert.deepStrictEqual(ap(0, 3, 11, 'dolor'), [0, 2, 8, null]);
assert.deepStrictEqual(ap(2, 3, 11, null), [2, 3, 11, null]);

// xpNivel
assert.deepStrictEqual([0, 99, 100, 399, 400].map(x => C.xpNivel(x).nivel), [1, 1, 2, 2, 3]);
assert.deepStrictEqual([C.xpNivel(100).base, C.xpNivel(100).siguiente, C.xpNivel(100).titulo], [100, 400, 'Brote']);
assert.strictEqual(C.xpNivel(1e6).titulo, 'Roble legendario');

// nivelesIniciales
const ni = (silla, pared, equilibrio) => C.nivelesIniciales({ silla, pared, equilibrio });
assert.deepStrictEqual([7, 8, 11, 12, 16, 17, null].map(v => ni(v, null, null).piernas.lvl), [0, 1, 1, 2, 2, 3, 0]);
assert.deepStrictEqual([11, 12, null].map(v => ni(null, v, null).empuje.lvl), [0, 1, 0]);
assert.deepStrictEqual([0, 4, 5, 19, 20, null].map(v => ni(null, null, v).equilibrio.lvl), [1, 1, 2, 2, 3, 0]);
assert.deepStrictEqual(ni(null, null, null).pantorrillas, { lvl: 0, sets: 2, reps: 10 });

// semana y racha (2026-12-21 es lunes)
const con = (...f) => ({ sesiones: f.map(fecha => ({ fecha })), salidas: [] });
const tres = ['2026-11-30', '2026-12-02', '2026-12-07', '2026-12-13', '2026-12-14', '2026-12-16'];
assert.deepStrictEqual(C.semana(con(...tres, '2026-12-21'), '2026-12-23'), { hechas: 1, meta: 3, racha: 3, mejor: 3, salidas: 0 });
assert.strictEqual(C.semana(con(...tres, '2026-12-21', '2026-12-22'), '2026-12-23').racha, 4);
assert.strictEqual(C.semana(con('2026-11-30', '2026-12-02', '2026-12-14', '2026-12-16'), '2026-12-23').racha, 1);
assert.strictEqual(C.semana(con(...tres), '2026-12-30').racha, 0);
assert.strictEqual(C.semana(con('2026-12-21', '2026-12-21'), '2026-12-23').hechas, 1);
assert.strictEqual(C.semana(con('2026-12-20'), '2026-12-21').hechas, 0); // el domingo es de la semana anterior
assert.strictEqual(C.fechaLocal(new Date(2026, 0, 5, 23, 59)), '2026-01-05');

// evaluaciones, sesión, XP y logros
const e = C.nuevoEstado('Ana', '2026-12-01');
e.equipo.bandas = true;
const t = C.registrarTest(e, { silla: 10, pared: 14, equilibrio: 6 }, '2026-12-01');
assert.deepStrictEqual([e.xp, t.nivelDespues, e.movs.piernas.lvl, e.movs.empuje.lvl, e.movs.equilibrio.lvl], [100, 2, 1, 1, 2]); // bici false: no gana logros de bici
assert.strictEqual(C.testPendiente(e, '2026-12-28'), false); // 27 días
assert.strictEqual(C.testPendiente(e, '2026-12-29'), true);  // 28 días
e.movs.tiron = { lvl: 0, sets: 3, reps: 12 };
const r = C.terminarSesion(e, [
  { id: 'piernas', series: 2, resultado: 'bien' },
  { id: 'tiron', series: 3, resultado: 'bien' },
  { id: 'cadera', series: 2, resultado: 'dolor' },
  { id: 'centro', series: 0, resultado: null }], '2026-12-02');
assert.strictEqual(r.xp, 7 * 10 + 50 + 30);
assert.strictEqual(e.xp, 250);
assert.deepStrictEqual(r.eventos, [{ id: 'tiron', evento: 'sube', nombre: 'Remo con banda 2' }, { id: 'cadera', evento: 'pausa', nombre: 'Puente de glúteos' }]);
assert.deepStrictEqual([r.corta, e.fuera, e.cuidado], [false, ['cadera'], { cadera: 0 }]);
assert.deepStrictEqual(r.logros, ['primera', 'sube']);
assert.strictEqual(e.logros.primera, '2026-12-02');
assert.deepStrictEqual([e.subidas, e.dolor.cadera, e.sesiones[0].series], [1, 1, 7]);
const vacia = C.terminarSesion(e, [{ id: 'piernas', series: 0, resultado: null }], '2026-12-03');
assert.deepStrictEqual([vacia.xp, e.sesiones.length], [0, 1]);
C.registrarTest(e, { silla: 13, pared: null, equilibrio: 12 }, '2026-12-29');
assert.ok(!e.logros.cuesta && !e.logros.firme); // son de bici
assert.strictEqual(e.movs.equilibrio.lvl, 2); // re-evaluar no cambia niveles
assert.ok(e.logros.medido);

// respaldo
assert.ok(C.valido(JSON.parse(JSON.stringify(e))));
assert.ok(!C.valido(null) && !C.valido({ v: 1 }));
assert.ok(!C.valido({ ...e, movs: { ...e.movs, piernas: { lvl: 9, sets: 2, reps: 8 } } }));

// migración: estado real generado con el coach.js de la versión anterior
const V1 = '{"v":1,"nombre":"Luis","creado":"2026-12-01","voz":true,"xp":210,"subidas":0,"dolor":{},"tests":[{"fecha":"2026-12-01","silla":13,"pared":9,"equilibrio":4}],"sesiones":[{"fecha":"2026-12-02","xp":110,"series":6}],"logros":{"primera":"2026-12-02"},"movs":{"piernas":{"lvl":2,"sets":2,"reps":9},"empuje":{"lvl":0,"sets":3,"reps":8},"tiron":{"lvl":0,"sets":2,"reps":9},"cadera":{"lvl":0,"sets":2,"reps":8},"pantorrillas":{"lvl":0,"sets":2,"reps":10},"centro":{"lvl":0,"sets":2,"reps":10},"equilibrio":{"lvl":2,"sets":2,"reps":15}}}';
const viejo = JSON.parse(V1), mig = C.migrar(JSON.parse(V1));
assert.ok(C.valido(mig));
assert.deepStrictEqual([mig.xp, mig.sesiones, mig.logros], [viejo.xp, viejo.sesiones, viejo.logros]);
for (const id in viejo.movs) assert.deepStrictEqual(mig.movs[id], viejo.movs[id]);
assert.deepStrictEqual([mig.equipo, mig.bici, mig.salidas, mig.fuera], [{ bandas: true, mancuernas: false }, false, [], []]);
assert.deepStrictEqual(mig.movs.agarre, { lvl: 0, sets: 2, reps: 20 });
assert.ok(C.valido(JSON.parse(V1))); // la página anterior llama a valido sin migrar
assert.deepStrictEqual([null, 'x', {}].map(C.migrar), [null, 'x', {}]);
assert.ok(!C.valido('x') && !C.valido({}));
for (const malo of [{ equipo: null }, { equipo: { bandas: 'sí', mancuernas: false } }, { bici: 1 }, { salidas: {} }, { salidas: [{ fecha: 'hoy', min: 30 }] },
  { salidas: [{ fecha: '2026-12-01', min: -1 }] }, { fuera: [3] }, { fuera: 'piernas' }]) assert.ok(!C.valido({ ...mig, ...malo }), JSON.stringify(malo));

// equipo y variantes
const de = (bandas, mancuernas, bici) => Object.assign(C.nuevoEstado('Eva', '2026-12-01'), { equipo: { bandas, mancuernas }, bici });
const ids = x => C.plan(x).map(p => p.id);
const BASE = ['piernas', 'empuje', 'tiron', 'cadera', 'pantorrillas', 'centro', 'equilibrio'];
const TODO = ['piernas', 'empuje', 'tiron', 'cadera', 'espalda', 'hombros', 'pantorrillas', 'brazos', 'aguante', 'centro', 'agarre', 'equilibrio'];
assert.deepStrictEqual(ids(de(true, false, false)), BASE);
assert.deepStrictEqual(ids(de(false, false, false)), BASE.map(i => i === 'tiron' ? 'remo' : i));
assert.deepStrictEqual(ids(de(true, true, true)), TODO);
const ficha = (x, id) => C.plan(x).find(p => p.id === id);
const cuarta = (b, m) => { const x = de(b, m, false); x.movs.piernas.lvl = 4; return ficha(x, 'piernas').nombre; };
assert.deepStrictEqual([cuarta(true, true), cuarta(true, false), cuarta(false, false)], ['Sentadilla con mancuerna al pecho', 'Sentadilla con banda', 'Sentadilla lenta']);
assert.ok(ficha(de(false, false, false), 'remo').claves[0].includes('bidón'));
assert.ok(!ficha(de(false, true, false), 'remo').claves.join().includes('bidón'));
assert.strictEqual(ficha(de(true, false, false), 'piernas').bici, null);
assert.ok(ficha(de(true, false, true), 'piernas').bici.includes('cuestas'));

// rotación, recomendados, elegir y minutos
const x = de(true, true, true);
const hoyToca = k => C.extrasDeHoy({ ...x, sesiones: Array(k).fill({}) });
assert.deepStrictEqual([0, 1, 2, 3].map(hoyToca), [['espalda', 'hombros'], ['brazos', 'aguante'], ['agarre', 'espalda'], ['hombros', 'brazos']]);
assert.deepStrictEqual(C.extrasDeHoy(de(true, false, true)), ['espalda', 'aguante']);
const DIA = ['piernas', 'empuje', 'tiron', 'cadera', 'espalda', 'hombros', 'pantorrillas', 'centro', 'equilibrio'];
assert.deepStrictEqual(C.recomendados(x), DIA);
x.fuera = ['empuje', 'brazos'];
assert.ok(!C.recomendados(x).includes('empuje'));
x.dolor.empuje = 2;
// orden de MOVS, solo disponibles; marcar reactiva, desmarcar no saca
assert.deepStrictEqual(C.elegir(x, ['agarre', 'empuje', 'remo', 'piernas']), ['piernas', 'empuje', 'agarre']);
assert.deepStrictEqual([x.fuera, x.dolor.empuje], [['brazos'], 2]);
assert.deepStrictEqual(C.recomendados(x), DIA);
const min = l => C.minutos(x, l);
assert.ok(min([]) === 5 && min(BASE) % 5 === 0 && min(ids(x)) > min(BASE));

// salidas en bicicleta
const b = de(true, false, true);
const sal = (m, f) => C.registrarSalida(b, m, f);
let q = sal(60, '2026-12-21');
assert.deepStrictEqual([q.xp, q.logros, b.xp], [90, ['pedal1', 'hora'], 90]);
assert.deepStrictEqual([sal(120, '2026-12-21').xp, sal(30, '2026-12-21').xp, b.xp, b.salidas], [60, -90, 60, [{ fecha: '2026-12-21', min: 30 }]]);
assert.strictEqual(sal(500, '2026-12-20').xp, 150);
const hacer = (est, ids, fecha, resultado = 'bien', series = 2) => C.terminarSesion(est, ids.map(id => ({ id, series, resultado })), fecha);
const TRES = ['piernas', 'empuje', 'cadera'];
for (const f of ['22', '23']) hacer(b, TRES, '2026-12-' + f);
assert.ok(b.logros.redonda);
assert.strictEqual(C.semana(b, '2026-12-23').salidas, 1);
for (const f of ['17', '18']) sal(30, '2026-12-' + f);
assert.ok(!b.logros.pedal5);
assert.deepStrictEqual(sal(30, '2026-12-19').logros, ['pedal5', 'horas10']); // 620 minutos acumulados
b.xp = 0;
assert.strictEqual(sal(30, '2026-12-20').xp, 0); // el XP nunca baja de cero

// imágenes
const assets = new Set(C.assets());
for (const eq of [de(true, false, true), de(false, false, true), de(true, true, true), de(false, true, true)])
  for (const m of C.MOVS) for (let lvl = 0; lvl < m.niveles.length; lvl++) {
    eq.movs[m.id] = { lvl, sets: 2, reps: m.min };
    for (const p of C.plan(eq)) for (const src of p.img || []) assert.ok(assets.has(src), src);
  }
for (const n of ['goblet-squat-1', 'remo-silla-1', 'remo-silla-2', 'sentadilla-silla-1', 'sentadilla-silla-2', 'sentadilla-pared', 'sentadilla-pared-profunda', 'arm-circles-1', 'seated-dumbbell-press-1', 'standing-dumbbell-press-1', 'bicep-curl-1', 'hammer-curl-1', 'farmer-carry-1',
  'pararse-silla-manos-3', 'pararse-silla-3', 'pies-juntos', 'pies-medio-paso', 'pies-en-linea', 'un-pie', 'calf-raise-3', 'bird-dog-1', 'bird-dog-3', 'incline-push-up-1', 'plank-3', 'plank-1']) assert.ok(assets.has(`./img/${n}.svg`), n);
for (const src of assets) assert.ok(require('fs').existsSync(require('path').join(__dirname, src)), 'falta ' + src);

// ---- vuelta 2 ----
const leer = f => require('fs').readFileSync(require('path').join(__dirname, f), 'utf8');
const veces = (texto, parte) => texto.split(parte).length - 1;
// versión y archivos que el service worker incrusta uno dentro de otro
assert.strictEqual(C.VERSION, 3);
assert.strictEqual(veces(leer('index.html'), `const VERSION = ${C.VERSION};`), 1);
assert.strictEqual(veces(leer('index.html'), `<script src="./coach.js?v=${C.VERSION}"></script>`), 1); // el ?v= evita que una caché junte esta página con un coach.js anterior
assert.strictEqual(veces(leer('index.html'), '<script src="./coach.js'), 1); // una sola etiqueta lo carga: es la que sw.js reemplaza
assert.ok(!leer('coach.js').includes('</script') && !leer('coach.js').includes('<!--'));

// cuadros y textos
assert.deepStrictEqual(C.frames('plank'), ['./img/plank-1.svg', './img/plank-2.svg', './img/plank-3.svg']);
assert.deepStrictEqual(C.frames(['bird-dog-1', 'bird-dog-3']), ['./img/bird-dog-1.svg', './img/bird-dog-3.svg']);
assert.strictEqual(C.frames(null), null);
const niv = id => C.MOVS.find(m => m.id === id).niveles;
assert.deepStrictEqual(niv('piernas').slice(0, 2).map(l => l.img), ['pararse-silla-manos', 'pararse-silla']);
assert.deepStrictEqual(niv('pantorrillas').slice(0, 2).map(l => l.img), ['calf-raise', 'calf-raise']);
assert.deepStrictEqual(niv('centro').map(l => l.img), [['incline-push-up-1'], ['incline-push-up-1'], ['plank-3'], ['plank-1']]);
assert.deepStrictEqual(niv('equilibrio').map(l => l.img[0]), ['pies-juntos', 'pies-medio-paso', 'pies-en-linea', 'un-pie', 'un-pie']);
assert.ok(niv('equilibrio').every(l => l.claves.at(-1) === 'El dibujo muestra los pies vistos desde arriba'));
const PESO = 'Parte con tu peso más liviano. Lo justo es que las 2 últimas repeticiones cuesten, pero salgan bien';
for (const l of [...niv('remo'), ...niv('brazos'), niv('hombros')[0]]) assert.strictEqual(l.claves[1], PESO);
const botella = ficha(de(false, false, false), 'remo').claves;
assert.ok(botella[0].includes('botella') && botella[0].includes('bidón') && !botella.includes(PESO));
const goblet = de(false, true, false);
goblet.movs.piernas.lvl = 4;
assert.strictEqual(ficha(goblet, 'piernas').claves[1], PESO);
assert.ok(niv('agarre')[0].claves[1].startsWith('Elige un peso'));
assert.ok(niv('tiron')[0].claves[0].startsWith('Engancha la banda') && niv('tiron')[0].claves.length === 4);
assert.strictEqual(C.MOVS.findIndex(m => m.id === 'espalda'), C.MOVS.findIndex(m => m.id === 'cadera') + 1);
assert.ok(!ids(de(true, true, false)).includes('espalda'));
assert.strictEqual(ficha(de(true, false, true), 'espalda').descanso, 45);

// máximo dos subidas de nivel por sesión
const top = C.nuevoEstado('Top', '2026-12-01');
const CUATRO = ['piernas', 'empuje', 'cadera', 'pantorrillas'];
for (const id of CUATRO) top.movs[id] = { lvl: 0, sets: 3, reps: C.MOVS.find(m => m.id === id).max };
const sub = hacer(top, CUATRO, '2026-12-02', 'facil');
assert.deepStrictEqual(sub.eventos.map(v => v.evento), ['sube', 'sube', 'casi', 'casi']);
assert.deepStrictEqual([top.subidas, sub.xp], [2, 80 + 50 + 2 * 30]);
assert.deepStrictEqual([top.movs.cadera, top.movs.pantorrillas], [{ lvl: 0, sets: 3, reps: 12 }, { lvl: 0, sets: 3, reps: 15 }]);

// dolor
const d = C.nuevoEstado('Dol', '2026-12-01');
const uno = (resultado, fecha = '2026-12-02') => hacer(d, ['piernas'], fecha, resultado);
d.movs.piernas = { lvl: 2, sets: 2, reps: 8 };
assert.strictEqual(C.dolorPausa(d, 'piernas'), false);
assert.deepStrictEqual(uno('dolor').eventos, [{ id: 'piernas', evento: 'baja', causa: 'dolor', nombre: 'Pararse de la silla sin manos' }]);
assert.deepStrictEqual([d.dolor.piernas, d.cuidado, d.fuera], [1, { piernas: 2 }, []]);
assert.deepStrictEqual([ficha(d, 'piernas').cuidado, ficha(d, 'piernas').pausa], [false, false]); // un nivel más abajo
assert.strictEqual(C.dolorPausa(d, 'piernas'), true); // la segunda vez
uno('bien');
assert.deepStrictEqual([d.cuidado, d.dolor.piernas], [{ piernas: 2 }, 1]); // todavía no vuelve al nivel
d.movs.piernas.lvl = 2;
assert.strictEqual(ficha(d, 'piernas').cuidado, true);
uno('dificil');
assert.deepStrictEqual([d.cuidado, d.dolor.piernas], [{}, 0]);
uno('dolor');
d.movs.piernas.lvl = 2;
assert.deepStrictEqual(uno('dolor').eventos.map(v => v.evento), ['pausa']);
uno('dolor'); // ya en pausa: no se duplica
assert.deepStrictEqual([d.fuera, ficha(d, 'piernas').pausa], [['piernas'], true]);
assert.deepStrictEqual([d.movs.piernas.lvl, d.cuidado.piernas, ficha(d, 'piernas').cuidado], [0, 0, true]); // al reactivarlo, parte con el aviso de cuidado
const suave = C.nuevoEstado('Sua', '2026-12-01');
assert.strictEqual(C.dolorPausa(suave, 'piernas'), true); // ya en la versión más suave
d.movs.empuje = { lvl: 1, sets: 2, reps: 8 };
assert.strictEqual(hacer(d, ['empuje'], '2026-12-03', 'nopude').eventos[0].causa, 'nopude');
assert.ok(C.valido(d));
for (const malo of [{ cuidado: null }, { cuidado: { piernas: -1 } }, { cuidado: { piernas: '1' } }]) assert.ok(!C.valido({ ...d, ...malo }), JSON.stringify(malo));

// sesiones cortas
const c = C.nuevoEstado('Cor', '2026-12-01');
const k1 = hacer(c, ['piernas', 'empuje'], '2026-12-21');
assert.deepStrictEqual([k1.corta, k1.xp, k1.logros, c.sesiones], [true, 40, [], [{ fecha: '2026-12-21', xp: 40, series: 4, corta: true }]]);
assert.strictEqual(C.terminarSesion(c, TRES.map((id, i) => ({ id, series: i ? 1 : 0, resultado: null })), '2026-12-21').corta, true);
assert.deepStrictEqual([C.semana(c, '2026-12-21').hechas, C.totales(c)], [0, { sesiones: 0, series: 6 }]);
const larga = hacer(c, TRES, '2026-12-22');
assert.deepStrictEqual([larga.corta, larga.xp, c.sesiones.at(-1).corta, C.totales(c)], [false, 110, undefined, { sesiones: 1, series: 12 }]);
assert.deepStrictEqual(larga.logros, ['primera']);
assert.strictEqual(C.semana(c, '2026-12-22').hechas, 1);

// volver después de una pausa
const v = C.nuevoEstado('Vol', '2026-09-01');
assert.strictEqual(C.retomar(v, '2026-12-01'), null);
v.sesiones = [{ fecha: '2026-12-01' }, { fecha: '2026-12-10', corta: true }];
v.movs.piernas = { lvl: 2, sets: 3, reps: 12 };
assert.strictEqual(C.retomar(v, '2026-12-23'), null); // 13 días: cuentan también las cortas
assert.deepStrictEqual(v.movs.piernas, { lvl: 2, sets: 3, reps: 12 });
assert.ok(C.valido(v) && v.retomo === undefined);
assert.deepStrictEqual(C.retomar(v, '2026-12-24'), { dias: 14, grado: 1 });
assert.deepStrictEqual([v.movs.piernas, v.movs.agarre], [{ lvl: 2, sets: 3, reps: 8 }, { lvl: 0, sets: 2, reps: 20 }]); // 14 días: conserva las series
v.movs.piernas.reps = 10;
assert.deepStrictEqual(C.retomar(v, '2026-12-25'), { dias: 15, grado: 1 });
assert.strictEqual(v.movs.piernas.reps, 10); // una sola vez por pausa
assert.deepStrictEqual(C.retomar(v, '2027-01-07'), { dias: 28, grado: 2 });
assert.deepStrictEqual(v.movs.piernas, { lvl: 2, sets: 2, reps: 8 });
assert.deepStrictEqual(C.retomar(v, '2027-02-08'), { dias: 60, grado: 3 });
assert.deepStrictEqual([v.movs.piernas.lvl, v.movs.empuje.lvl], [1, 0]);

// abrió la app el día 19 y volvió el día 181: termina una etapa más abajo, y al día siguiente nada más cambia
const largo = C.nuevoEstado('Lar', '2026-01-01');
largo.sesiones = [{ fecha: '2026-01-01' }];
largo.movs.piernas = { lvl: 2, sets: 3, reps: 12 };
largo.fuera = ['cadera'];
largo.movs.cadera = { lvl: 1, sets: 3, reps: 10 };
largo.cuidado = { cadera: 1 };
assert.strictEqual(C.retomar(largo, '2026-01-20').grado, 1);
assert.deepStrictEqual(C.retomar(largo, '2026-07-01'), { dias: 181, grado: 3 });
assert.deepStrictEqual(largo.movs.piernas, { lvl: 1, sets: 2, reps: 8 });
const tras = JSON.stringify(largo);
C.retomar(largo, '2026-07-02');
assert.strictEqual(JSON.stringify(largo), tras);
assert.deepStrictEqual([largo.cuidado.cadera, ficha(largo, 'cadera').cuidado], [0, true]); // en pausa: conserva el aviso
// pausa que ya aplicó la versión anterior (sin grado): cuenta como grado 2
const previo = C.nuevoEstado('Pre', '2026-01-01');
Object.assign(previo, { sesiones: [{ fecha: '2026-01-01' }], retomo: '2026-01-01' });
previo.movs.piernas = { lvl: 2, sets: 2, reps: 10 };
C.retomar(previo, '2026-02-15');
assert.deepStrictEqual(previo.movs.piernas, { lvl: 2, sets: 2, reps: 10 });

// tras 28 días sin entrenar solo se recomienda la base
const aus = de(true, true, true);
aus.sesiones = [{ fecha: '2026-12-01' }];
assert.deepStrictEqual(C.recomendados(aus, '2026-12-29'), BASE);
assert.ok(C.recomendados(aus, '2026-12-28').length > BASE.length);
assert.deepStrictEqual(C.recomendados(aus, '2026-12-28'), C.recomendados(aus));

// racha más larga
const hist = con('2026-10-05', '2026-10-07', '2026-10-12', '2026-10-14', '2026-10-19', '2026-10-21', '2026-12-14', '2026-12-16');
assert.deepStrictEqual([C.semana(hist, '2026-12-23').mejor, C.semana(hist, '2026-12-23').racha, C.semana(con(), '2026-12-23').mejor], [3, 1, 0]);

// niveles del jugador
assert.deepStrictEqual(C.xpNivel(0).proximo, { titulo: 'Brote', emoji: '🌱' });
assert.strictEqual(C.xpNivel(1e6).proximo, null);
assert.strictEqual(C.TITULOS.length, 10);

// logros
assert.deepStrictEqual(C.LOGROS.map(l => l.id), ['primera', 's5', 's10', 's25', 's50', 'semana3', 'racha2', 'racha4', 'racha12', 'series100', 'series500', 'sube', 'medido', 'equilibrista', 'pedal1', 'hora', 'pedal5', 'pedal15', 'horas10', 'redonda', 'cuesta', 'firme']);
const L = id => C.LOGROS.find(l => l.id === id);
assert.deepStrictEqual(L('s5').prog({ sesiones: Array(8).fill({ series: 1 }) }), [5, 5]); // nunca más que la meta
assert.ok(L('s5').pred({ sesiones: Array(5).fill({}) }) && !L('s5').pred({ sesiones: [{}, {}, {}, {}, { corta: true }] }));
assert.deepStrictEqual(L('series100').prog({ sesiones: [{ series: 40, corta: true }, { series: 2 }] }), [42, 100]);
assert.deepStrictEqual(L('racha4').prog(hist, '2026-12-23'), [1, 4]); // muestra la actual
assert.ok(L('racha2').pred(hist, '2026-12-23') && !L('racha4').pred(hist, '2026-12-23')); // se entrega con el récord
const p = C.nuevoEstado('Pro', '2026-12-01');
assert.deepStrictEqual(C.proximoLogro(p, '2026-12-23'), { id: 'primera', emoji: '👣', titulo: 'Primer paso', desc: 'Completa tu primera sesión', llevas: 0, meta: 1 });
p.sesiones = [{ fecha: '2026-12-21', series: 6 }, { fecha: '2026-12-22', series: 6 }];
assert.deepStrictEqual([C.proximoLogro(p, '2026-12-23').id, C.proximoLogro(p, '2026-12-23').llevas], ['racha2', 1]);
p.salidas = Array(4).fill({ fecha: '2026-12-01', min: 30 });
assert.strictEqual(C.proximoLogro(p, '2026-12-23').id, 'racha2'); // pedal5 no se ve sin bici
p.bici = true;
assert.strictEqual(C.proximoLogro(p, '2026-12-23').id, 'pedal5');
const ci = C.nuevoEstado('Cic', '2026-12-01');
ci.bici = true;
assert.deepStrictEqual(C.registrarTest(ci, { silla: 12, pared: 0, equilibrio: 10 }, '2026-12-01').logros, ['cuesta', 'firme']);

// más peso: al dominar un ejercicio con carga queda el aviso para la próxima vez
const mp = de(true, true, false);
mp.movs.brazos = { lvl: 1, sets: 3, reps: 12 };
const rp = hacer(mp, ['brazos', 'piernas', 'empuje'], '2026-12-02');
assert.deepStrictEqual(rp.eventos.find(v => v.id === 'brazos'), { id: 'brazos', evento: 'max', nombre: 'Curl martillo', carga: true });
assert.deepStrictEqual([mp.masPeso, ficha(mp, 'brazos').masPeso, ficha(mp, 'piernas').masPeso], [{ brazos: true }, true, false]);
hacer(mp, ['brazos', 'piernas', 'empuje'], '2026-12-04', 'dificil');
assert.deepStrictEqual(mp.masPeso, {}); // el aviso vale para una vez
mp.movs.piernas = { lvl: 4, sets: 3, reps: 12 }; // la sentadilla con mancuerna también es con carga; la de banda, no
assert.strictEqual(ficha(mp, 'piernas').carga, true);
assert.strictEqual(hacer(mp, TRES, '2026-12-06', 'facil').eventos.find(v => v.id === 'piernas').carga, true);
const sinM = de(true, false, false);
sinM.movs.piernas = { lvl: 4, sets: 3, reps: 12 };
assert.deepStrictEqual([ficha(sinM, 'piernas').carga, hacer(sinM, TRES, '2026-12-06', 'facil').eventos.find(v => v.id === 'piernas').carga], [false, undefined]);
assert.ok(C.valido(mp) && !C.valido({ ...mp, masPeso: null }) && C.migrar(JSON.parse(V1)).masPeso);

// borrar una salida
const s2 = de(true, false, true);
C.registrarSalida(s2, 60, '2026-12-21');
assert.deepStrictEqual([C.borrarSalida(s2, '2026-12-20'), C.borrarSalida(s2, '2026-12-21'), s2.xp, s2.salidas], [{ xp: 0 }, { xp: -90 }, 0, []]);
assert.ok(s2.logros.pedal1); // los logros no se quitan
C.registrarSalida(s2, 60, '2026-12-21');
s2.xp = 20;
assert.deepStrictEqual([C.borrarSalida(s2, '2026-12-21').xp, s2.xp], [-20, 0]);

// migrar: novedades solo para la versión publicada anterior
assert.deepStrictEqual([mig.novedades, mig.cuidado], [true, {}]);
assert.strictEqual(C.migrar(C.nuevoEstado('N', '2026-12-01')).novedades, undefined);
for (const basura of [undefined, 0, [], { v: 1 }, { v: 1, movs: 3 }]) assert.doesNotThrow(() => C.migrar(basura));

// metas largas de bici
const cinco = { salidas: Array(5).fill({ min: 90 }) };
assert.deepStrictEqual(L('horas10').prog(cinco), [7, 10]);
assert.deepStrictEqual(L('pedal15').prog(cinco), [5, 15]);
const sinBici = C.nuevoEstado('Pie', '2026-12-01');
sinBici.salidas = Array(14).fill({ fecha: '2026-12-01', min: 90 });
sinBici.logros = Object.fromEntries(C.LOGROS.filter(l => !l.si).map(l => [l.id, '2026-12-01']));
assert.strictEqual(C.proximoLogro(sinBici, '2026-12-23'), null);

console.log('OK');
