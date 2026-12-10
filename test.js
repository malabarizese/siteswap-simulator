const S = require('./engine.js');
const good = ['3', '441', '531', '97531', '51', '423', '(4,4)', '(6x,4)*', '(6x,4)(4,6x)', '(4x,2x)', '(4,2x)*', '(6,4x)*',
  '(6x,4x)', '[43]23', '24[54]', '[33]33', '[34]1', '([44],[44])', '([4x4],2)*', '[54]24', '4[43]1', '[32]', '([44x],2)*', '(2,[44x])([44x],2)',
  '(4x,2x)(4,2x)*', '(8x,6)(4,6x)*', '55550', '(4,2)(4x,2)*'];
const bad = ['(2x,4x)*', '(4,[4x2])*', 'L3', '(6,4)(2x,4)*', '432', '(5,4)', '(6x,4)', '[43]2', '54', '(4,4', 'q('];
let fails = 0;
for (const p of good) {
  const a = S.analyze(p);
  let extra = '';
  if (a.ok) {
    const sim = new S.Sim(a);
    for (let t = 0; t < 400; t += 0.05) { sim.step(t); for (const b of sim.balls) { const q = sim.ball(b, t); if (!isFinite(q.x) || !isFinite(q.y)) { extra = ' NaN!'; } } }
    extra += ' sim=' + sim.balls.length + (sim.balls.length !== a.balls ? ' MISMATCH' : '');
    const left = Object.values(sim.land).reduce((s, x) => s + x.length, 0);
    if (left !== a.balls) extra += ' landq=' + left;
  }
  console.log(p.padEnd(22), a.ok ? 'ok  n=' + a.balls + ' P=' + a.period + extra : 'INVALID ' + a.error);
}
console.log('--- devem falhar');
let badOk = 0;
for (const p of bad) { const a = S.analyze(p); if (a.ok) fails++; console.log(p.padEnd(14), a.ok ? 'ERRO: passou n=' + a.balls : a.error); }
for (const p of good) { const a = S.analyze(p); if (!a.ok) fails++; }
console.log(fails ? fails + ' falha(s)' : 'Tudo certo.');
process.exitCode = fails ? 1 : 0;
if (process.argv[2] === 'search') {
  console.log('--- busca de mistos');
  const vs = ['1', '2', '3', '4', '5', '6', '2x', '4x', '6x', '1x', '3x', '5x'];
  const seen = [];
  const tpl = [(a, b, c, d) => `${a}${b}(${c},${d})`, (a, b, c, d) => `${a}(${c},${d})`, (a, b, c, d) => `${a}${b}(${c},${d})!`, (a, b, c, d) => `${a}(${c},${d})!`, (a, b, c, d) => `(${c},${d})!${a}${b}*`, (a, b, c, d) => `${a}${b}(${c},${d})*`, (a, b, c, d) => `${a}(${c},${d})*`];
  for (const f of tpl) for (const a of vs) for (const b of vs) for (const c of vs) for (const d of vs) {
    const p = f(a, b, c, d); if (seen.includes(p)) continue; seen.push(p);
    const r = S.analyze(p);
    if (r.ok && Number.isInteger(r.balls) && r.balls >= 3 && r.balls <= 5 && r.maxV <= 6 && !/1|2(?!x)/.test(p)) console.log(p, 'n=' + r.balls, 'P=' + r.period);
  }
}
