/*
 * Automated check of every question generator. Run from the repo folder:
 *   node tests/check-questions.js        (or add a number of runs: node tests/check-questions.js 2000)
 * For each game it builds many random questions and checks that:
 * - the stored right answer is correct, worked out again here a second way from the question's own numbers
 *   (see tests/recompute.js), and passes the game's own checker,
 * - fraction answers are stored in lowest terms, and an unsimplified answer is not accepted,
 * - no text shows NaN, undefined, Infinity or a name the teacher asked to leave out,
 * - every spotted mistake is a different number from the right answer,
 * - choice questions have exactly one right option and no repeated options.
 */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var root = path.join(__dirname, '..');
var ctx = { window: {}, document: {}, Math: Math, console: console };
ctx.window = ctx;
vm.createContext(ctx);
function load(rel) { vm.runInContext(fs.readFileSync(path.join(root, rel), 'utf8'), ctx, { filename: rel }); }
load('assets/js/common.js');
for (var i = 1; i <= 8; i++) load('assets/js/lessons/l' + i + '.js');
load('assets/js/lessons/boss.js');
var U = ctx.U2;
var recompute = require('./recompute.js');

var RUNS = +(process.argv[2] || 400);
var banks = Object.keys(U.BANK);
var failures = 0, checked = 0, recomputed = 0, unknown = {};
function fail(bank, idx, msg, q) {
  failures++;
  if (failures <= 25) console.log('FAIL ' + bank + ' q' + idx + ': ' + msg + (q ? '\n   prompt: ' + q.o.prompt.replace(/<[^>]+>/g, '') : ''));
}
banks.forEach(function (bank) {
  var n = U.BANK[bank].questions || 6;
  for (var idx = 0; idx < n; idx++) {
    for (var r = 0; r < RUNS; r++) {
      var q;
      try { q = U.BANK[bank](idx, U.namePicker()); } catch (e) { fail(bank, idx, 'threw ' + e.stack); break; }
      checked++;
      var text = [q.o.prompt, q.o.before || '', q.o.hint, q.o.solution, q.o.success || ''].concat(q.o.fields.map(function (f) {
        return f.label + ' ' + (f.options || []).join(' ') + ' ' + (f.mistakes || []).map(function (m) { return m.msg; }).join(' ');
      })).join(' ');
      if (/NaN|undefined|Infinity|\bTheo\b|\[object/.test(text)) fail(bank, idx, 'bad text: ' + text.match(/.{0,40}(NaN|undefined|Infinity|Theo|\[object).{0,40}/)[0], q);
      var res = q.checkValues(q.answers());
      if (!res.ok) fail(bank, idx, 'right answer rejected: ' + JSON.stringify(q.answers()) + ' → ' + JSON.stringify(res), q);
      var again;
      try { again = recompute(q, U); } catch (e) { fail(bank, idx, 'could not work it out again: ' + e.message, q); again = null; }
      if (!again) unknown[bank + ' q' + idx + ': ' + q.o.prompt.replace(/<[^>]+>/g, '').slice(0, 50)] = 1;
      if (again) {
        recomputed++;
        again.forEach(function (want, fi) {
          if (want == null) return;
          var f = q.o.fields[fi], got = f.kind === 'choice' ? f.answer : U.Q.parseKind(f.kind, f.answer);
          var okk = f.kind === 'frac' ? U.feq(got, want) : f.kind === 'choice' ? got === want : U.same(got, want.n / want.d);
          if (!okk) fail(bank, idx, 'answer ' + JSON.stringify(f.answer) + ' but working it out again gives ' + JSON.stringify(want), q);
        });
      }
      q.o.fields.forEach(function (f, fi) {
        if (f.kind === 'choice') {
          if (!(f.answer >= 0 && f.answer < f.options.length)) fail(bank, idx, 'choice answer out of range', q);
          var seen = {};
          f.options.forEach(function (o) { if (seen[o]) fail(bank, idx, 'duplicate option ' + o, q); seen[o] = 1; });
          return;
        }
        if (f.kind !== 'choice') {
          // A wrong answer (the right one plus 1) must not be accepted.
          var wrongVals = q.answers().slice();
          var right = U.Q.parseKind(f.kind, f.answer);
          wrongVals[fi] = f.kind === 'frac' ? (right.n + right.d) + '/' + right.d : String(U.clean(right + 1));
          if (q.checkValues(wrongVals).ok) fail(bank, idx, 'accepted a wrong answer ' + wrongVals[fi], q);
        }
        if (f.kind === 'frac') {
          // Both forms count: 17/12 and 1 5/12.
          var fr = U.Q.parseKind('frac', f.answer), forms = [U.fImp(fr), U.fMix(fr)];
          forms.forEach(function (form) {
            var v2 = q.answers().slice(); v2[fi] = form.replace(/−/g, '-');
            if (!q.checkValues(v2).ok) fail(bank, idx, 'rejected the equal form ' + form, q);
          });
          var a = U.parseFrac(String(f.answer));
          if (!a || a.decimal || !a.lowest) fail(bank, idx, 'fraction answer not in lowest terms: ' + f.answer, q);
          else if (a.d > 1) {
            var unsimplified = (a.n * 2) + '/' + (a.d * 2);
            var vals = q.answers().slice(); vals[fi] = unsimplified;
            if (q.checkValues(vals).ok) fail(bank, idx, 'accepted an unsimplified answer ' + unsimplified, q);
          }
        }
        (f.mistakes || []).forEach(function (m) {
          if (m.value == null) return;
          var parsed = U.Q.parseKind(f.kind, m.value);
          if (parsed == null) return;
          if (U.Q.matches(f.kind, parsed, f._ans)) fail(bank, idx, 'a spotted mistake equals the right answer (' + JSON.stringify(m.value) + '): ' + m.msg, q);
        });
      });
    }
  }
});
var unk = Object.keys(unknown);
if (unk.length) console.log('Not worked out a second way (' + unk.length + ' kinds):\n  ' + unk.slice(0, 30).join('\n  '));
console.log(banks.length + ' games, ' + checked + ' questions checked (' + recomputed + ' worked out a second way), ' + failures + ' failures.');
process.exit(failures ? 1 : 0);
