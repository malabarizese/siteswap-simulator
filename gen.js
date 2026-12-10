// Gera a biblioteca: padrões válidos, sem repetição por rotação ou espelho, ordenados do mais fácil ao mais difícil.
const S = require('./engine.js');
const fs = require('fs');

function sig(a) {
  const P = a.period, best = [];
  let min = null;
  for (let s = 0; s < P; s++) for (let m = 0; m < 2; m++) {
    const ev = a.events.map(e => {
      const t = ((e.t - s) % P + P) % P, h = e.h ^ m;
      const th = e.th.map(x => { const d = S.dest(e.t, e.h, x); return x.v + (d.h !== e.h ? 'c' : 's'); }).sort().join('.');
      return t + ':' + h + ':' + th;
    }).sort().join('|');
    if (min === null || ev < min) min = ev;
  }
  return P + '#' + min;
}
const ch = v => v < 10 ? String(v) : String.fromCharCode(87 + v);
const seen = new Map();
function add(p, cat, name) {
  const a = S.analyze(p);
  if (!a.ok || !Number.isInteger(a.balls) || a.balls < 3 || a.balls > 8) return false;
  // descarta padrões que são repetição de um padrão menor
  const k = sig(a);
  if (seen.has(k)) { if (name && !seen.get(k).name) seen.get(k).name = name; return false; }
  const sim = new S.Sim(a);
  for (let t = 0; t < 120; t += 0.07) sim.step(t);
  if (sim.balls.length !== a.balls) throw new Error('sim mismatch ' + p);
  seen.set(k, { p, cat, n: a.balls, P: a.period, max: a.maxV, name: name || '' });
  return true;
}
function isRep(arr) { const n = arr.length; for (let d = 1; d < n; d++) if (n % d === 0 && arr.every((x, i) => x === arr[i % d])) return true; return false; }

// 1) Clássicos com nome
const named = [
  ['3', 'Cascata de 3'], ['4', 'Fonte de 4'], ['5', 'Cascata de 5'], ['6', 'Fonte de 6'], ['7', 'Cascata de 7'],
  ['51', 'Chuveiro de 3'], ['71', 'Chuveiro de 4'], ['91', 'Chuveiro de 5'], ['42', 'Duas na mão, uma fora'], ['441', ''], ['423', ''],
  ['531', ''], ['552', ''], ['633', ''], ['744', ''], ['97531', 'Escadinha de 5'], ['75751', ''], ['55550', ''], ['3330', ''],
  ['(4,4)', 'Fonte síncrona de 4'], ['(4x,4x)', 'Cruzada síncrona de 4'], ['(4,2x)*', 'Caixa (box)'], ['(6,6)', 'Fonte síncrona de 6'],
  ['(6x,6x)', ''], ['(2x,4x)', ''], ['(6x,4)*', ''], ['(6x,4)(4,6x)', ''], ['(4x,2x)', ''],
  ['[43]23', ''], ['[33]33', ''], ['24[54]', ''], ['[32]', ''], ['([44],[44])', 'Fonte multiplex de 8'], ['([44x],2)*', ''],
];
for (const [p, n] of named) add(p, null, n);
const featured = ['51(4,2)', '44(4,4)', '53(4,4)', '55(6x,4x)', '2x4x(4,2x)*', '33(3,3)!', '3(3,3)', '45(4,3)', '63(4,3)', '64(4,6)', '6x4(6x,4)', '64x(4,6)*', '4x4x(4,4)*', '6x5(3,6)*',
  '4[43]1', '[54]24', '[43]23', '[33]33', '24[54]', '[53]1', '(4,[44x])*', '([44x],2)*', '(2,[44x])*'];
for (const p of featured) { add(p, null, ''); const a = S.analyze(p); if (a.ok) seen.get(sig(a)).featured = true; }

// 2) Assíncronos: período 1 a 5, lançamento máximo 9 (sem a), entre 3 e 7 bolas
for (let P = 1; P <= 5; P++) {
  const total = Math.pow(10, P);
  for (let i = 0; i < total; i++) {
    const d = String(i).padStart(P, '0').split('').map(Number);
    if (isRep(d) && P > 1) continue;
    const sum = d.reduce((x, y) => x + y, 0);
    if (sum % P) continue;
    const n = sum / P;
    if (n < 3 || n > 7) continue;
    if (Math.max(...d) - n > 4) continue; // nada absurdamente alto para o número de bolas
    let best = d.join('');
    for (let r = 1; r < P; r++) { const c = d.slice(r).concat(d.slice(0, r)).join(''); if (c > best) best = c; }
    add(best, 'async');
  }
}

// 3) Síncronos: (a,b) e (a,b)(c,d), pares de 0 a 8, com e sem x, com e sem *
const sv = []; for (const v of [0, 2, 4, 6, 8]) { sv.push(String(v)); if (v) sv.push(v + 'x'); }
for (const a of sv) for (const b of sv) { add(`(${a},${b})`, 'sync'); add(`(${a},${b})*`, 'sync'); }
for (const a of sv) for (const b of sv) for (const c of sv) for (const d of sv) add(`(${a},${b})(${c},${d})`, 'sync');

// 4) Multiplex assíncrono: período 1 a 3, até 2 bolas por colchete, lançamentos até 6
const mv = ['1', '2', '3', '4', '5', '6'];
const slots = [...mv, '0'];
for (const x of mv) for (const y of mv) if (x >= y) slots.push(`[${x}${y}]`);
const cand = [];
for (const a of slots) { cand.push([a]); for (const b of slots) { cand.push([a, b]); for (const c of slots) cand.push([a, b, c]); } }
for (const c of cand) if (c.some(s => s[0] === '[')) add(c.join(''), 'multi');
// multiplex síncrono
const sm = [...sv.slice(0, 7)];
for (const x of ['2', '4', '4x', '6', '6x']) for (const y of ['2', '2x', '4', '4x', '6x']) sm.push(`[${x}${y}]`);
for (const a of sm) for (const b of sm) { if (!a.includes('[') && !b.includes('[')) continue; add(`(${a},${b})`, 'multi'); add(`(${a},${b})*`, 'multi'); }

// 5) Mistos: lançamentos soltos e pares na mesma sequência
const av = ['1', '2', '3', '4', '5', '6', '7', '1x', '2x', '3x', '4x', '5x', '6x'];
const pv = ['0', '1', '2', '3', '4', '5', '6', '1x', '2x', '3x', '4x', '5x', '6x', '8', '8x'];
const tpl = [
  (a, b, c, d) => `${a}(${c},${d})`, (a, b, c, d) => `${a}${b}(${c},${d})`,
  (a, b, c, d) => `${a}(${c},${d})!`, (a, b, c, d) => `${a}${b}(${c},${d})!`,
  (a, b, c, d) => `${a}(${c},${d})*`, (a, b, c, d) => `${a}${b}(${c},${d})*`,
  (a, b, c, d) => `${a}(${c},${d})!*`, (a, b, c, d) => `${a}${b}(${c},${d})!*`,
];
for (const f of tpl) for (const a of av) for (const b of av) for (const c of pv) for (const d of pv) add(f(a, b, c, d), 'mixed');
// mistos com três lançamentos soltos
for (const a of ['3', '4', '5']) for (const b of ['3', '4', '5']) for (const e of ['3', '4', '5', '1', '2']) for (const c of pv) for (const d of pv) add(`${a}${b}${e}(${c},${d})!`, 'mixed');

const all = [...seen.values()];
for (const x of all) {
  const a = S.analyze(x.p);
  x.cat = a.kinds.multi ? 'multi' : (a.kinds.sync && a.kinds.async) ? 'mixed' : a.kinds.sync ? 'sync' : 'async';
}

// pontuação de dificuldade simples: altura acima do número de bolas, período, zeros e 1s
function score(x) {
  const digits = x.p.match(/\d|[a-w]/g) || [];
  const vals = digits.map(c => /\d/.test(c) ? +c : c.charCodeAt(0) - 87);
  const over = x.max - x.n;
  const mixedShort = x.cat === 'mixed' && x.P <= 2 ? 6 : 0;
  return Math.max(0, over) * 3 + x.P * 0.6 + vals.filter(v => v === 0).length * 3 + vals.filter(v => v === 1).length * 2.5
    + (x.p.includes('!') ? 3 : 0) + mixedShort + (x.cat === 'sync' ? (x.p.match(/\(2,2|2x,2x|\(0,|,0\)/g) || []).length * 3 : 0) + x.p.length * 0.05 - (x.featured ? 100 : 0);
}
const quotas = { async: 70, sync: 45, multi: 40, mixed: 50 };
const out = [];
for (const cat of Object.keys(quotas)) {
  let list = all.filter(x => x.cat === cat).sort((a, b) => score(a) - score(b));
  // garante variedade de número de bolas
  const byN = {}; for (const x of list) (byN[x.n] = byN[x.n] || []).push(x);
  const ns = Object.keys(byN).map(Number).sort((a, b) => a - b);
  const pick = [], q = quotas[cat];
  const named = list.filter(x => x.name || x.featured); pick.push(...named);
  let r = 0;
  while (pick.length < q && ns.some(n => byN[n].length)) {
    for (const n of ns) {
      const w = n === 3 ? 4 : n === 4 ? 3 : n === 5 ? 2 : 1;
      for (let k = 0; k < w && pick.length < q; k++) {
        const nx = byN[n].shift(); if (nx && !pick.includes(nx)) pick.push(nx);
      }
    }
    r++;
  }
  pick.sort((a, b) => a.n - b.n || (b.name ? 1 : 0) - (a.name ? 1 : 0) || score(a) - score(b));
  out.push(...pick);
  console.error(cat, 'candidatos', list.length, 'escolhidos', pick.length, 'por bolas', JSON.stringify(pick.reduce((o, x) => (o[x.n] = (o[x.n] || 0) + 1, o), {})));
}
console.error('total', out.length);
fs.writeFileSync('patterns.json', JSON.stringify(out.map(x => [x.p, x.cat, x.n, x.name])));
