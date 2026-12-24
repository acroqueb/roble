'use strict';
const assert = require('assert');
const C = require('./coach.js');

// aplicar: todas las ramas
const mv = C.MOVS[0]; // 8..12, paso 1, 5 niveles
const ap = (lvl, sets, reps, r) => { const x = C.aplicar({ lvl, sets, reps }, mv, r); return [x.m.lvl, x.m.sets, x.m.reps, x.evento]; };
assert.deepStrictEqual(ap(1, 2, 9, 'facil'), [1, 3, 8, null]);
assert.deepStrictEqual(ap(1, 3, 9, 'facil'), [2, 2, 8, 'sube']);
assert.deepStrictEqual(ap(4, 3, 9, 'facil'), [4, 3, 12, 'max']);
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
assert.deepStrictEqual([2, 3, 9, 10, null].map(v => ni(null, null, v).equilibrio.lvl), [1, 2, 2, 3, 0]);
assert.deepStrictEqual(ni(null, null, null).pantorrillas, { lvl: 0, sets: 2, reps: 10 });

// semana y racha (2026-12-21 es lunes)
const con = (...f) => ({ sesiones: f.map(fecha => ({ fecha })) });
const tres = ['2026-11-30', '2026-12-02', '2026-12-07', '2026-12-13', '2026-12-14', '2026-12-16'];
assert.deepStrictEqual(C.semana(con(...tres, '2026-12-21'), '2026-12-23'), { hechas: 1, meta: 3, racha: 3 });
assert.strictEqual(C.semana(con(...tres, '2026-12-21', '2026-12-22'), '2026-12-23').racha, 4);
assert.strictEqual(C.semana(con('2026-11-30', '2026-12-02', '2026-12-14', '2026-12-16'), '2026-12-23').racha, 1);
assert.strictEqual(C.semana(con(...tres), '2026-12-30').racha, 0);
assert.strictEqual(C.semana(con('2026-12-21', '2026-12-21'), '2026-12-23').hechas, 1);
assert.strictEqual(C.semana(con('2026-12-20'), '2026-12-21').hechas, 0); // el domingo es de la semana anterior
assert.strictEqual(C.fechaLocal(new Date(2026, 0, 5, 23, 59)), '2026-01-05');

// evaluaciones, sesión, XP y logros
const e = C.nuevoEstado('Ana', '2026-12-01');
const t = C.registrarTest(e, { silla: 10, pared: 14, equilibrio: 6 }, '2026-12-01');
assert.deepStrictEqual([e.xp, t.nivelDespues, e.movs.piernas.lvl, e.movs.empuje.lvl, e.movs.equilibrio.lvl], [100, 2, 1, 1, 2]);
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
assert.deepStrictEqual(r.eventos, [{ id: 'tiron', evento: 'sube', nombre: 'Remo con banda 2' }]);
assert.deepStrictEqual(r.logros, ['primera', 'sube']);
assert.strictEqual(e.logros.primera, '2026-12-02');
assert.deepStrictEqual([e.subidas, e.dolor.cadera, e.sesiones[0].series], [1, 1, 7]);
const vacia = C.terminarSesion(e, [{ id: 'piernas', series: 0, resultado: null }], '2026-12-03');
assert.deepStrictEqual([vacia.xp, e.sesiones.length], [0, 1]);
C.registrarTest(e, { silla: 13, pared: null, equilibrio: 12 }, '2026-12-29');
assert.strictEqual(e.movs.equilibrio.lvl, 2); // re-evaluar no cambia niveles
assert.ok(e.logros.medido);

// respaldo
assert.ok(C.valido(JSON.parse(JSON.stringify(e))));
assert.ok(!C.valido(null) && !C.valido({ v: 1 }));
assert.ok(!C.valido({ ...e, movs: { ...e.movs, piernas: { lvl: 9, sets: 2, reps: 8 } } }));

// imágenes
const assets = new Set(C.assets());
for (const m of C.MOVS) for (let lvl = 0; lvl < m.niveles.length; lvl++) {
  e.movs[m.id] = { lvl, sets: 2, reps: m.min };
  for (const p of C.plan(e)) for (const src of p.img || []) assert.ok(assets.has(src), src);
}
for (const src of assets) assert.ok(require('fs').existsSync(require('path').join(__dirname, src)), 'falta ' + src);

console.log('OK');
