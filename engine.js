/* Motor de siteswap: assíncrono, síncrono, multiplex e misto.
   Notação compatível com a do Juggling Lab: (e,d) síncrono, [..] multiplex,
   x cruza, * espelha, ! tira o tempo vazio depois de um par síncrono, R/L escolhem a mão. */
(function (root) {
  'use strict';
  var MSG = {
    pt: { hands: ['esquerda', 'direita'], end: 'O padrão terminou antes da hora.', badChar: 'Não entendi o caractere "{c}".', bracket: 'Faltou fechar o colchete ].', emptyBr: 'Colchetes vazios.', empty: 'Digite um siteswap.', comma: 'Faltou a vírgula dentro dos parênteses.', paren: 'Faltou fechar o parêntese ).', star: 'O * só vale no fim do padrão.', noThrows: 'Faltam os lançamentos.', noThrowHand: 'No tempo {t} chega bola na mão {h}, mas essa mão não lança nesse tempo.', count: 'No tempo {t}, a mão {h} recebe {i} e lança {o}.', noIn: 'No tempo {t}, a mão {h} lança {o} e não recebe nenhuma.', noBalls: 'Esse padrão não tem bola nenhuma.' },
    en: { hands: ['left', 'right'], end: 'The pattern ended too early.', badChar: 'I don\'t understand the character "{c}".', bracket: 'Missing closing bracket ].', emptyBr: 'Empty brackets.', empty: 'Type a siteswap.', comma: 'Missing comma inside the parentheses.', paren: 'Missing closing parenthesis ).', star: 'The * only works at the end of the pattern.', noThrows: 'The throws are missing.', noThrowHand: 'At beat {t} a ball lands in the {h} hand, but that hand doesn\'t throw on that beat.', count: 'At beat {t}, the {h} hand catches {i} and throws {o}.', noIn: 'At beat {t}, the {h} hand throws {o} and catches none.', noBalls: 'This pattern has no balls.' },
    es: { hands: ['izquierda', 'derecha'], end: 'El patrón terminó antes de tiempo.', badChar: 'No entiendo el carácter "{c}".', bracket: 'Falta cerrar el corchete ].', emptyBr: 'Corchetes vacíos.', empty: 'Escribe un siteswap.', comma: 'Falta la coma dentro de los paréntesis.', paren: 'Falta cerrar el paréntesis ).', star: 'El * solo vale al final del patrón.', noThrows: 'Faltan los lanzamientos.', noThrowHand: 'En el tiempo {t} llega una pelota a la mano {h}, pero esa mano no lanza en ese tiempo.', count: 'En el tiempo {t}, la mano {h} recibe {i} y lanza {o}.', noIn: 'En el tiempo {t}, la mano {h} lanza {o} y no recibe ninguna.', noBalls: 'Este patrón no tiene ninguna pelota.' },
    fr: { hands: ['gauche', 'droite'], end: 'Le motif s\'est terminé trop tôt.', badChar: 'Je ne comprends pas le caractère « {c} ».', bracket: 'Il manque le crochet fermant ].', emptyBr: 'Crochets vides.', empty: 'Tapez un siteswap.', comma: 'Il manque la virgule entre les parenthèses.', paren: 'Il manque la parenthèse fermante ).', star: 'Le * ne vaut qu\'à la fin du motif.', noThrows: 'Il manque les lancers.', noThrowHand: 'Au temps {t}, une balle arrive dans la main {h}, mais cette main ne lance pas à ce temps.', count: 'Au temps {t}, la main {h} reçoit {i} et lance {o}.', noIn: 'Au temps {t}, la main {h} lance {o} et n\'en reçoit aucune.', noBalls: 'Ce motif n\'a aucune balle.' },
    de: { hands: ['linke', 'rechte'], end: 'Das Muster endet zu früh.', badChar: 'Das Zeichen „{c}“ verstehe ich nicht.', bracket: 'Die schließende eckige Klammer ] fehlt.', emptyBr: 'Leere eckige Klammern.', empty: 'Gib einen Siteswap ein.', comma: 'Das Komma in der Klammer fehlt.', paren: 'Die schließende Klammer ) fehlt.', star: 'Der * gilt nur am Ende des Musters.', noThrows: 'Die Würfe fehlen.', noThrowHand: 'Im Takt {t} landet ein Ball in der {h}n Hand, aber diese Hand wirft in diesem Takt nicht.', count: 'Im Takt {t} fängt die {h} Hand {i} und wirft {o}.', noIn: 'Im Takt {t} wirft die {h} Hand {o} und fängt keinen.', noBalls: 'Dieses Muster hat keine Bälle.' },
    ja: { hands: ['左', '右'], end: 'パターンが途中で終わっています。', badChar: '「{c}」という文字は使えません。', bracket: '閉じ角かっこ ] がありません。', emptyBr: '角かっこの中が空です。', empty: 'サイトスワップを入力してください。', comma: 'かっこの中にカンマがありません。', paren: '閉じかっこ ) がありません。', star: '* はパターンの最後にだけ使えます。', noThrows: '投げがありません。', noThrowHand: '{t}拍目に{h}手へボールが落ちますが、その手はその拍に投げません。', count: '{t}拍目に{h}手は{i}個受けて{o}個投げます。', noIn: '{t}拍目に{h}手は{o}個投げますが、1個も受けません。', noBalls: 'このパターンにはボールがありません。' },
    zh: { hands: ['左', '右'], end: '模式提前结束了。', badChar: '无法识别字符"{c}"。', bracket: '缺少右方括号 ]。', emptyBr: '方括号是空的。', empty: '请输入一个 siteswap。', comma: '括号里缺少逗号。', paren: '缺少右括号 )。', star: '* 只能放在模式的末尾。', noThrows: '缺少抛接。', noThrowHand: '第 {t} 拍有球落到{h}手，但这只手在这一拍不抛。', count: '第 {t} 拍，{h}手接到 {i} 个球，抛出 {o} 个。', noIn: '第 {t} 拍，{h}手抛出 {o} 个球，却没有接到。', noBalls: '这个模式里没有球。' }
  };
  var L = MSG.pt, HN = L.hands;
  function setLang(code) { L = MSG[code] || MSG.pt; HN = L.hands; }
  function tr(k, a) { return L[k].replace(/\{(\w)\}/g, function (_, x) { return a[x]; }); }

  function val(ch) {
    if (ch >= '0' && ch <= '9') return ch.charCodeAt(0) - 48;
    if (ch >= 'a' && ch <= 'w') return ch.charCodeAt(0) - 87;
    if (ch === 'y') return 33;
    if (ch === 'z') return 34;
    return -1;
  }

  function parse(src) {
    var s = String(src).replace(/\s+/g, '').replace(/X/g, 'x');
    var i = 0, els = [], star = false;
    function err(m) { var e = new Error(m); e.pos = i; throw e; }
    function one() {
      var v = val(s[i] || '');
      if (v < 0) err(i >= s.length ? tr('end', {}) : tr('badChar', { c: s[i] }));
      i++;
      var x = false;
      if (s[i] === 'x') { x = true; i++; }
      return { v: v, x: x };
    }
    function multi() {
      if (s[i] !== '[') return [one()];
      i++;
      var a = [];
      while (i < s.length && s[i] !== ']') a.push(one());
      if (s[i] !== ']') err(tr('bracket', {}));
      i++;
      if (!a.length) err(tr('emptyBr', {}));
      return a;
    }
    if (!s.length) err(tr('empty', {}));
    while (i < s.length) {
      var c = s[i];
      if (c === 'R' || c === 'L') { els.push({ type: 'hand', right: c === 'R' }); i++; }
      else if (c === '(') {
        i++;
        var l = multi();
        if (s[i] !== ',') err(tr('comma', {}));
        i++;
        var r = multi();
        if (s[i] !== ')') err(tr('paren', {}));
        i++;
        var short = false;
        if (s[i] === '!') { short = true; i++; }
        els.push({ type: 'sync', l: l, r: r, short: short });
      } else if (c === '*') {
        if (i !== s.length - 1) err(tr('star', {}));
        star = true; i++;
      } else els.push({ type: 'async', th: multi() });
    }
    if (!els.some(function (e) { return e.type !== 'hand'; })) err(tr('noThrows', {}));
    return { els: els, star: star };
  }

  function unroll(ast) {
    var t = 0, roe = true, mirror = false, ev = [], pass = 0;
    do {
      for (var k = 0; k < ast.els.length; k++) {
        var e = ast.els[k];
        if (e.type === 'hand') {
          var right = mirror ? !e.right : e.right;
          roe = right === (t % 2 === 0);
        } else if (e.type === 'async') {
          ev.push({ t: t, h: ((t % 2 === 0) === roe) ? 1 : 0, th: e.th, sync: false });
          t += 1;
        } else {
          ev.push({ t: t, h: 0, th: mirror ? e.r : e.l, sync: true });
          ev.push({ t: t, h: 1, th: mirror ? e.l : e.r, sync: true });
          t += e.short ? 1 : 2;
        }
      }
      if (ast.star) { mirror = !mirror; if (t % 2 === 0) roe = !roe; }
      pass++;
    } while (pass < 8 && (mirror || ((t % 2 === 0) !== roe)));
    return { events: ev, period: t };
  }

  function dest(t, h, th) {
    var cross = (th.v % 2 === 1) !== th.x;
    return { t: t + th.v, h: cross ? 1 - h : h };
  }

  function analyze(src) {
    var ast, u;
    try { ast = parse(src); u = unroll(ast); }
    catch (e) { return { ok: false, error: e.message }; }
    var P = u.period, ev = u.events, out = {}, inn = {}, has = {}, sum = 0, maxV = 0, i, j;
    for (i = 0; i < ev.length; i++) {
      var k = ev[i].t * 2 + ev[i].h;
      has[k] = true;
      for (j = 0; j < ev[i].th.length; j++) {
        var th = ev[i].th[j];
        if (!th.v) continue;
        out[k] = (out[k] || 0) + 1;
        sum += th.v; if (th.v > maxV) maxV = th.v;
        var d = dest(ev[i].t, ev[i].h, th), dk = (d.t % P) * 2 + d.h;
        inn[dk] = (inn[dk] || 0) + 1;
      }
    }
    var kinds = { async: false, sync: false, multi: false };
    for (i = 0; i < ev.length; i++) {
      if (ev[i].sync) kinds.sync = true; else kinds.async = true;
      if (ev[i].th.length > 1) kinds.multi = true;
    }
    var res = { ok: true, events: ev, period: P, maxV: maxV, kinds: kinds };
    for (var key in inn) {
      var tt = (key >> 1) + 1, hh = HN[key & 1];
      if (!has[key]) return fail(tr('noThrowHand', { t: tt, h: hh }));
      if (inn[key] !== (out[key] || 0)) return fail(tr('count', { t: tt, h: hh, i: inn[key], o: out[key] || 0 }));
    }
    for (key in out) if (!inn[key]) return fail(tr('noIn', { t: (key >> 1) + 1, h: HN[key & 1], o: out[key] }));
    if (!sum) return fail(tr('noBalls', {}));
    res.balls = sum / P;
    return res;
    function fail(m) { res.ok = false; res.error = m; return res; }
  }

  /* Simulação: distribui as bolas pelos lançamentos, ciclo após ciclo. */
  function Sim(a) {
    this.a = a; this.P = a.period; this.balls = []; this.land = {};
    this.idx = 0; this.cycle = -(Math.ceil((a.maxV + 2) / a.period) + 1);
    this.times = [[], []];
    var gap = Infinity, h, i;
    for (i = 0; i < a.events.length; i++) {
      var e = a.events[i];
      if (e.th.some(function (x) { return x.v > 0; })) this.times[e.h].push(e.t);
    }
    for (h = 0; h < 2; h++) {
      var T = this.times[h];
      for (i = 0; i < T.length; i++) {
        var g = i ? T[i] - T[i - 1] : T[0] + this.P - T[T.length - 1];
        if (g > 0 && g < gap) gap = g;
      }
    }
    this.dwell = Math.min(1.2, 0.65 * (gap === Infinity ? 2 : gap));
  }
  Sim.prototype.step = function (tau) {
    var ev = this.a.events;
    for (;;) {
      var e = ev[this.idx], T = this.cycle * this.P + e.t;
      if (T > tau) break;
      var key = T + '_' + e.h, arr = this.land[key] || [];
      delete this.land[key];
      var live = e.th.filter(function (x) { return x.v > 0; });
      while (arr.length < live.length) { var nb = { id: this.balls.length, seg: null, hand: e.h }; this.balls.push(nb); arr.push(nb); }
      for (var j = 0; j < live.length; j++) {
        var d = dest(T, e.h, live[j]), dup = 0;
        for (var q = 0; q < j; q++) if (live[q].v === live[j].v && live[q].x === live[j].x) dup++;
        arr[j].seg = { t0: T, t1: d.t, v: live[j].v, from: e.h, to: d.h, hold: d.h === e.h && live[j].v <= 2, dup: dup };
        (this.land[d.t + '_' + d.h] = this.land[d.t + '_' + d.h] || []).push(arr[j]);
      }
      if (++this.idx >= ev.length) { this.idx = 0; this.cycle++; }
    }
  };
  var A = 1, W = 0.3;
  function ease(u) { return 0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u))); }
  Sim.prototype.hand = function (h, tau) {
    var T = this.times[h], P = this.P, s = h ? 1 : -1;
    if (!T.length) return { x: s * (A + W), y: 0 };
    var base = Math.floor(tau / P) * P, tn = Infinity, tp = -Infinity, i, c;
    for (i = 0; i < T.length; i++) for (c = -1; c <= 1; c++) {
      var x = base + c * P + T[i];
      if (x >= tau && x < tn) tn = x;
      if (x < tau && x > tp) tp = x;
    }
    var g = tn - tp, dh = Math.min(this.dwell, 0.7 * g), u;
    if (tau >= tn - dh) {
      u = (tau - (tn - dh)) / dh;
      return { x: s * (A + W - 2 * W * ease(u)), y: -0.22 * Math.sin(Math.PI * u) };
    }
    u = (tau - tp) / Math.min(g - dh, 1);
    return { x: s * (A - W + 2 * W * ease(u)), y: 0.08 * Math.sin(Math.PI * Math.min(1, u)) };
  };
  Sim.prototype.catchTime = function (s) { return s.t1 - Math.min(this.dwell, 0.6 * s.v); };
  Sim.prototype.ball = function (b, tau) {
    var s = b.seg;
    if (!s) return this.hand(b.hand, tau);
    if (s.hold) return this.hand(s.to, tau);
    var tc = this.catchTime(s);
    if (tau >= tc) return this.hand(s.to, tau);
    var f = tc - s.t0, u = (tau - s.t0) / f, p0 = this.hand(s.from, s.t0), p1 = this.hand(s.to, tc);
    return {
      x: p0.x + (p1.x - p0.x) * u + s.dup * 0.16 * Math.sin(Math.PI * u),
      y: p0.y + (p1.y - p0.y) * u + f * f * 4 * u * (1 - u),
      air: true
    };
  };
  Sim.prototype.maxFlight = function () {
    var m = 0, ev = this.a.events;
    for (var i = 0; i < ev.length; i++) for (var j = 0; j < ev[i].th.length; j++) {
      var v = ev[i].th[j].v;
      if (v > 2 || (v > 0 && ((v % 2 === 1) !== ev[i].th[j].x))) m = Math.max(m, v - Math.min(this.dwell, 0.6 * v));
    }
    return m;
  };

  var api = { setLang: setLang, langs: Object.keys(MSG), parse: parse, unroll: unroll, analyze: analyze, dest: dest, Sim: Sim };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Siteswap = api;
})(this);
