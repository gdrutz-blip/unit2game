/*
 * Works each question out a second way, from the words and numbers a student sees, without using
 * the game's own answer code. Used by tests/check-questions.js.
 * Returns an array with the expected answer for each box (a fraction {n, d}, a number, or a choice
 * index), null for a box it can't check, or null if it doesn't know the question at all.
 */
'use strict';

// ---------- Exact fractions, written separately from the game's code ----------
function g(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
function R(n, d) {
  if (d === undefined) d = 1;
  if (d === 0) throw new Error('divide by 0');
  if (d < 0) { n = -n; d = -d; }
  var k = g(n, d) || 1;
  return { n: n / k, d: d / k };
}
function add(a, b) { return R(a.n * b.d + b.n * a.d, a.d * b.d); }
function sub(a, b) { return R(a.n * b.d - b.n * a.d, a.d * b.d); }
function mul(a, b) { return R(a.n * b.n, a.d * b.d); }
function div(a, b) { return R(a.n * b.d, a.d * b.n); }
function val(a) { return a.n / a.d; }
/** "3.25" → 13/4 exactly. */
function dec(s) {
  var parts = s.split('.');
  if (parts.length === 1) return R(+s);
  var p = Math.pow(10, parts[1].length);
  return R(+(parts[0] + parts[1]), p);
}

// ---------- An expression reader: + − × ÷, brackets, ², mixed numbers, fractions ----------
function evaluate(text) {
  var s = text.replace(/[−–]/g, '-').replace(/\$/g, '').replace(/\s+/g, ' ').trim();
  var toks = [], i = 0, m;
  while (i < s.length) {
    var rest = s.slice(i);
    if ((m = /^ +/.exec(rest))) { i += m[0].length; continue; }
    if ((m = /^(\d+) (\d+)\/(\d+)/.exec(rest))) { toks.push({ num: add(R(+m[1]), R(+m[2], +m[3])) }); i += m[0].length; continue; }
    if ((m = /^(\d+)\/(\d+)/.exec(rest))) { toks.push({ num: R(+m[1], +m[2]) }); i += m[0].length; continue; }
    if ((m = /^\d+(\.\d+)?/.exec(rest))) { toks.push({ num: dec(m[0]) }); i += m[0].length; continue; }
    if ('+-×÷()²'.indexOf(rest[0]) >= 0) { toks.push({ op: rest[0] }); i++; continue; }
    throw new Error('cannot read "' + rest + '" in ' + text);
  }
  // implicit × between ")(" as in (−2)(−3)(−4)
  var t2 = [];
  toks.forEach(function (t, k) {
    if (k && t.op === '(' && toks[k - 1].op === ')') t2.push({ op: '×' });
    t2.push(t);
  });
  toks = t2;
  var p = 0;
  function peek() { return toks[p] && toks[p].op; }
  function expr() {
    var v = term();
    while (peek() === '+' || peek() === '-') { var o = toks[p++].op, r = term(); v = o === '+' ? add(v, r) : sub(v, r); }
    return v;
  }
  function term() {
    var v = unary();
    while (peek() === '×' || peek() === '÷') { var o = toks[p++].op, r = unary(); v = o === '×' ? mul(v, r) : div(v, r); }
    return v;
  }
  function unary() {
    if (peek() === '-') { p++; return mul(R(-1), unary()); } // −5² = −(5²)
    if (peek() === '+') { p++; return unary(); }
    return power();
  }
  function power() {
    var v = atom();
    while (peek() === '²') { p++; v = mul(v, v); }
    return v;
  }
  function atom() {
    var t = toks[p++];
    if (!t) throw new Error('unfinished: ' + text);
    if (t.num) return t.num;
    if (t.op === '(') { var v = expr(); if (peek() !== ')') throw new Error('bracket: ' + text); p++; return v; }
    throw new Error('unexpected ' + t.op + ' in ' + text);
  }
  var out = expr();
  if (p !== toks.length) throw new Error('extra tokens in ' + text);
  return out;
}
function num(s) { return evaluate(s); }

function plain(html) { return String(html).replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim(); }
function cmp(a, b) { var x = val(a), y = val(b); return Math.abs(x - y) < 1e-12 ? 0 : x > y ? 1 : -1; }
function optionIndex(field, startsWith) {
  for (var k = 0; k < field.options.length; k++) if (field.options[k].indexOf(startsWith) === 0) return k;
  throw new Error('no option starting ' + startsWith);
}

module.exports = function recompute(q) {
  var P = plain(q.o.prompt), B = plain(q.o.before || ''), f0 = q.o.fields[0], m;
  var NUM = '(−?\\d+(?: \\d+/\\d+|/\\d+|\\.\\d+)?)';
  function re(src) { return new RegExp(src.replace(/NUM/g, NUM)); }

  // Plain calculations: "Add: …", "Divide: …", "Evaluate: …", "Sana’s popcorn math: … = ?"
  if ((m = /^(?:Add|Subtract|Multiply|Divide|Evaluate|Simplify|Find the sum|Find the difference|Multiply without a calculator|Multiply\. Give your answer in lowest terms|Sana’s popcorn math): (.+?)(?: = \?)?\.?$/.exec(P))) {
    return [evaluate(m[1])];
  }
  if ((m = /^The fund owes \$(\d+) for the projector\. Then .+ finds a bill for \$(\d+) more/.exec(P))) return [R(-m[1] - m[2])];

  // Lesson 1
  if ((m = re('scoops NUM cup of popcorn and NUM cup of pretzels').exec(P))) return [add(num(m[1]), num(m[2]))];
  if ((m = re('has NUM cup of chocolate chips .* uses NUM cup').exec(P))) return [sub(num(m[1]), num(m[2]))];
  if ((m = /^Close to one\? \S+ adds (.+) for the snack table/.exec(P))) return [evaluate(m[1])];
  if ((m = re('pours NUM L of juice and NUM L of sparkling water').exec(P))) return [add(num(m[1]), num(m[2]))];
  if ((m = re('bought NUM kg of popcorn kernels .* pops NUM kg').exec(P))) return [sub(num(m[1]), num(m[2]))];
  if ((m = /^\S+ says (.+?) = \S+\. That’s a mistake\. What is the right (?:sum|answer)\?$/.exec(P))) return [evaluate(m[1])];
  if ((m = re('batches need NUM cups, NUM cups and NUM cups of flour').exec(P))) return [add(add(num(m[1]), num(m[2])), num(m[3]))];

  // Lesson 2
  if ((m = re('^Brownie pan: NUM of Sana’s pan .* takes NUM of what is left').exec(P))) return [mul(num(m[1]), num(m[2]))];
  if ((m = re('Each of the (\\d+) movie-night helpers drinks NUM L').exec(P))) return [mul(R(+m[1]), num(m[2]))];
  if ((m = re('banner is NUM m long and NUM m wide').exec(P))) return [mul(num(m[1]), num(m[2]))];
  if ((m = re('needs NUM cup of sugar\\. Sana makes only NUM of the recipe').exec(P))) return [mul(num(m[1]), num(m[2]))];
  if ((m = re('drops a ball from (\\d+) m\\. Each bounce goes back up NUM of the height .* bounce number (\\d+)').exec(P))) {
    var h = R(+m[1]); for (var k = 0; k < +m[3]; k++) h = mul(h, num(m[2])); return [h];
  }
  if ((m = /^Don’t (?:multiply|divide|calculate)\. Is (.+?) (?:bigger|smaller).* (?:than|as) ([^ ]+(?: \d+\/\d+)?)\?$/.exec(P))) {
    var N = num(m[2]), res = evaluate(m[1]), c = cmp(res, N);
    return [c > 0 ? optionIndex(f0, 'Bigger') : c < 0 ? optionIndex(f0, 'Smaller') : optionIndex(f0, 'The same')];
  }

  // Lesson 3
  if ((m = /has (\d+) m of ribbon for movie-night tickets\. Each piece is (\d+\/\d+) m long/.exec(P))) return [div(R(+m[1]), num(m[2]))];
  if ((m = re('^What is the reciprocal of NUM\\?').exec(P))) return [div(R(1), num(m[1]))];
  if ((m = re('Sana has NUM L of punch\\. Each small pitcher holds NUM L').exec(P))) {
    var T = num(m[1]), pc = num(m[2]), full = Math.floor(val(div(T, pc)) + 1e-12);
    return [R(full), sub(T, mul(R(full), pc))];
  }

  // Lesson 4
  if ((m = re('it is NUM°C at 7 a\\.m\\. By noon it warms up (\\d+) degrees\\. .* drops (\\d+) degrees').exec(P))) return [R(+num(m[1]).n + +m[2] - +m[3])];
  if (/tracks the movie-night fund for one week/.test(P)) {
    var cells = (q.o.before.match(/<td>([^<]+)<\/td>/g) || []).map(function (c) { return num(c.replace(/<\/?td>/g, '').replace(/^\+/, '')); });
    var run = R(0), low = null;
    cells.forEach(function (c) { run = add(run, c); if (!low || cmp(run, low) < 0) low = run; });
    if (cells.length !== 5) throw new Error('week table has ' + cells.length + ' days');
    return [run, low];
  }
  if ((m = re('a submarine is at NUM m\\. It rises (\\d+) m, then dives (\\d+) m').exec(P))) return [R(val(num(m[1])) + +m[2] - +m[3])];

  // Lesson 5
  if ((m = re('At 6 p\\.m\\. it is NUM°C\\. When the movie ends it is NUM°C').exec(P))) return [sub(num(m[2]), num(m[1]))];
  if ((m = re('a diver is at NUM m and a seabird flies at NUM m').exec(P))) return [sub(num(m[2]), num(m[1]))];
  if ((m = re('a submarine is at NUM m and a plane flies at NUM m').exec(P))) return [sub(num(m[2]), num(m[1]))];
  if (/^Death Valley is 86 m below sea level/.test(P)) return [R(5959 + 86)];

  // Lesson 6
  if ((m = /She has been climbing (up|down) (\d+) m every minute\. (?:Where will she be in (\d+) minutes\?|Her helmet camera rewinds (\d+) minutes)/.exec(P))) {
    var rate = (m[1] === 'up' ? 1 : -1) * +m[2], time = m[3] ? +m[3] : -m[4];
    return [R(rate * time)];
  }
  if ((m = /^(\(?−?\d+\)?) × \? = (−?\d+)\./.exec(P))) return [div(num(m[2]), num(m[1]))];
  if ((m = /^\? ÷ (\(?−?\d+\)?) = (−?\d+)\./.exec(P))) return [mul(num(m[1]), num(m[2]))];
  if ((m = /Find (.+?), the total change for all the hikers/.exec(P))) return [evaluate(m[1])];
  if ((m = /multiplies (\d+) negative numbers and (\d+) positive/.exec(P))) return [optionIndex(f0, +m[1] % 2 ? 'Negative' : 'Positive')];

  // Lesson 7
  if ((m = /cost \$(\d+\.\d\d) per kilogram\. Sana buys (\d+(?:\.\d+)?) kg/.exec(P))) return [mul(dec(m[1]), dec(m[2]))];
  if ((m = /Each batch of popcorn uses (\d*\.?\d+) kg of kernels\. \S+ has (\d*\.?\d+) kg/.exec(P))) return [div(dec(m[2]), dec(m[1]))];

  // Lesson 8
  if ((m = /^Make the target! .* makes exactly (−?\d+)\?/.exec(P))) {
    var target = num(m[1]), hits = [];
    f0.options.forEach(function (o, k) { if (cmp(evaluate(o), target) === 0) hits.push(k); });
    if (hits.length !== 1) throw new Error(hits.length + ' options make the target');
    return [hits[0]];
  }
  if ((m = /The change is (20 − \(.+\))\. How much change\?/.exec(P))) {
    // Check the words agree with the expression, then work it out.
    var w = /for (\d+) bags of popcorn at \$(\d+\.\d\d) each and a drink for \$(\d+\.\d\d)/.exec(P);
    var fromWords = sub(R(20), add(mul(R(+w[1]), dec(w[2])), dec(w[3])));
    var fromExpr = evaluate(m[1]);
    if (cmp(fromWords, fromExpr)) throw new Error('words and expression disagree');
    return [fromExpr];
  }

  // Bosses
  if (/^Which operation\?/.test(P)) {
    var sc = B, op;
    if (/in all|comes in from|warms up/.test(sc)) op = 'Add';
    else if (/change in temperature|is left|far apart/.test(sc)) op = 'Subtract';
    else if (/of the recipe|per kilogram|every minute for/.test(sc)) op = 'Multiply';
    else if (/How many|share/.test(sc)) op = 'Divide';
    else throw new Error('no operation found for: ' + sc);
    return [f0.options.indexOf(op)];
  }
  if ((m = /fund starts at (−\d+) dollars .* sells (\d+) tickets at \$(\d+\.\d\d) each\. Then the class spends (\d+\/\d+) of the money on snacks\. The screen rental costs \$(\d+)\./.exec(P))) {
    var bal = add(num(m[1]), mul(R(+m[2]), dec(m[3])));
    var left = sub(bal, mul(bal, num(m[4])));
    return [bal, left, cmp(left, R(+m[5])) >= 0 ? 0 : 1];
  }
  return null;
};
module.exports.evaluate = evaluate;
