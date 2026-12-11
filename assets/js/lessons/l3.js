/*
 * Ribbon Cutter (Lesson 3: dividing fractions and mixed numbers, B2.6)
 * Key move: Keep the first. Change ÷ to ×. Flip the second only.
 * Traps from the lesson: flip only the second fraction (not the first, not both);
 * change mixed numbers to improper fractions first; ÷ a number less than 1 gives a bigger answer;
 * a leftover is a fraction of a group.
 */
(function () {
  'use strict';
  var U = window.U2, F = U.F;

  function proper(d) {
    for (;;) { var a = U.randInt(1, d - 1); if (U.gcd(a, d) === 1) return F(a, d); }
  }
  function flip(x) { return F(x.d, x.n); }
  function kcf(x, y) { return U.fImp(x) + ' × ' + U.fImp(flip(y)); }
  function product(x, y) {
    var ans = U.fdiv(x, y), r = U.raw(x.n * y.d, x.d * y.n);
    return r + (r === U.fImp(ans) ? '' : ' = ' + U.fBoth(ans));
  }
  function flipMistakes(x, y) {
    var out = [];
    var a = U.fmul(flip(x), y), b = U.fmul(x, y), c = U.fmul(flip(x), flip(y));
    out.push({ value: a, msg: 'Keep the first! Flip the second only: ' + kcf(x, y) + '.' });
    out.push({ value: b, msg: 'Change ÷ to × and flip the second fraction: ' + U.fImp(y) + ' becomes ' + U.fImp(flip(y)) + '.' });
    out.push({ value: c, msg: 'Flip the second fraction only, not both.' });
    return out;
  }

  function ribbonQ(name) {
    var N = U.randInt(2, 6), k = U.randInt(2, 8), ans = N * k;
    return new U.Q({
      prompt: 'Sana has ' + N + ' m of ribbon for movie-night tickets. Each piece is 1/' + k + ' m long. How many pieces can ' + name + ' cut?',
      fields: [{ label: 'Pieces', kind: 'num', answer: ans,
        mistakes: [{ test: function (v) { return v < N; }, msg: 'Each piece is less than 1 m, so you get MORE pieces than metres. Dividing by a fraction less than 1 gives a bigger answer.' }] }],
      success: N + ' ÷ 1/' + k + ' = ' + N + ' × ' + k + ' = ' + ans + ' pieces. (' + k + ' pieces in each metre.)',
      hint: '<p>How many 1/' + k + ' m pieces fit in 1 m? Then in ' + N + ' m?</p>',
      solution: U.steps([N + ' ÷ 1/' + k, 'Keep, change, flip: ' + N + ' × ' + k + '/1', '= <strong>' + ans + ' pieces</strong>'])
    });
  }

  function reciprocalQ() {
    var kind = U.randInt(0, 2), x, text, mistakes = [];
    if (kind === 0) { x = proper(U.randInt(3, 12)); text = U.fImp(x); }
    else if (kind === 1) { x = F(U.randInt(2, 12)); text = U.fImp(x); }
    else {
      var w = U.randInt(1, 4), p = proper(U.randInt(2, 6));
      x = U.fadd(F(w), p); text = U.fMix(x);
      mistakes.push({ value: U.fadd(F(w), flip(p)), msg: 'Change ' + text + ' to an improper fraction first (' + U.fImp(x) + '), then flip the whole thing.' });
    }
    var ans = flip(x);
    mistakes.push({ value: x, msg: 'That’s the same number. Flip it: the top goes to the bottom.' });
    return new U.Q({
      prompt: 'What is the reciprocal of ' + text + '?',
      fields: [{ label: 'Reciprocal', kind: 'frac', answer: U.fImp(ans), mistakes: mistakes }],
      success: (kind === 2 ? text + ' = ' + U.fImp(x) + ', so the' : kind === 1 ? text + ' = ' + text + '/1, so the' : 'The') + ' reciprocal is ' + U.fImp(ans) + '. Check: ' + U.fImp(x) + ' × ' + U.fImp(ans) + ' = 1.',
      hint: '<p>The reciprocal flips the fraction, so the number times its reciprocal is 1. ' +
        (kind === 1 ? 'Write the whole number over 1 first.' : kind === 2 ? 'Change the mixed number to an improper fraction first.' : '') + '</p>',
      solution: U.steps([(kind === 2 ? text + ' = ' : kind === 1 ? text + ' = ' : '') + U.fImp(x) + (kind === 1 ? '/1' : ''), 'Flip it: <strong>' + U.fImp(ans) + '</strong>'])
    });
  }

  function fracFracQ(name) {
    var x, y, ans;
    do {
      x = proper(U.randInt(2, 9)); y = proper(U.randInt(2, 9)); ans = U.fdiv(x, y);
    } while (U.feq(x, y) || x.n * y.d > 60 || x.d * y.n > 60);
    return new U.Q({
      prompt: 'Divide: ' + U.fImp(x) + ' ÷ ' + U.fImp(y),
      fields: [{ label: 'Quotient', kind: 'frac', answer: U.fImp(ans), mistakes: flipMistakes(x, y) }],
      success: 'Keep, change, flip: ' + kcf(x, y) + ' = ' + product(x, y) + '.',
      hint: '<p>Keep the first. Change ÷ to ×. Flip the second only: ' + U.fImp(x) + ' × ?</p>',
      solution: U.steps([U.fImp(x) + ' ÷ ' + U.fImp(y), '= ' + kcf(x, y), '= ' + product(x, y), 'Answer: <strong>' + U.fBoth(ans) + '</strong>'])
    });
  }

  function mixedQ() {
    var X, Y, ans;
    do {
      X = U.fadd(F(U.randInt(1, 4)), proper(U.randInt(2, 8)));
      Y = Math.random() < 0.5 ? proper(U.randInt(2, 8)) : U.fadd(F(U.randInt(1, 2)), proper(U.randInt(2, 4)));
      ans = U.fdiv(X, Y);
    } while (U.feq(X, Y) || X.n * Y.d > 80 || X.d * Y.n > 80);
    var Yt = U.fMix(Y);
    return new U.Q({
      prompt: 'Divide: ' + U.fMix(X) + ' ÷ ' + Yt,
      fields: [{ label: 'Quotient', kind: 'frac', answer: U.fMix(ans), mistakes: flipMistakes(X, Y) }],
      success: U.fImp(X) + ' ÷ ' + U.fImp(Y) + ' = ' + kcf(X, Y) + ' = ' + product(X, Y) + '.',
      hint: '<p>Change mixed numbers to improper fractions first: ' + U.fMix(X) + ' = ' + U.fImp(X) + (Yt !== U.fImp(Y) ? ' and ' + Yt + ' = ' + U.fImp(Y) : '') + '. Then keep, change, flip.</p>',
      solution: U.steps([U.fMix(X) + ' ÷ ' + Yt + ' = ' + U.fImp(X) + ' ÷ ' + U.fImp(Y), '= ' + kcf(X, Y), '= ' + product(X, Y), 'Answer: <strong>' + U.fBoth(ans) + '</strong>'])
    });
  }

  function biggerQ() {
    var N = U.pick([F(U.randInt(4, 30)), U.fadd(F(U.randInt(1, 4)), proper(U.pick([2, 3, 4]))), proper(U.pick([5, 6, 8]))]);
    var less = Math.random() < 0.6, m = less ? proper(U.randInt(2, 9)) : U.fadd(F(U.randInt(1, 3)), proper(U.randInt(2, 5)));
    var Nt = U.fMix(N);
    var opts = ['Bigger than ' + Nt, 'Smaller than ' + Nt];
    var why = less ? U.fImp(m) + ' is less than 1, so more than one ' + U.fImp(m) + ' fits in ' + Nt + ': the answer is bigger.'
      : U.fMix(m) + ' is more than 1, so dividing by it gives an answer smaller than ' + Nt + '.';
    return new U.Q({
      prompt: 'Don’t divide. Is ' + Nt + ' ÷ ' + U.fMix(m) + ' bigger or smaller than ' + Nt + '?',
      fields: [{ label: 'The quotient is…', kind: 'choice', options: opts, answer: less ? 0 : 1,
        mistakes: [{ test: function () { return true; }, msg: 'Compare ' + U.fMix(m) + ' with 1. Dividing asks “how many of these fit?”' }] }],
      success: why,
      hint: '<p>Dividing by a number less than 1 gives a bigger answer. Dividing by a number more than 1 gives a smaller answer.</p>',
      solution: '<p>' + why + '</p>'
    });
  }

  function punchQ(name) {
    var p, T, q, full, left;
    for (;;) {
      p = proper(U.randInt(2, 6));
      T = U.fadd(F(U.randInt(1, 4)), proper(U.randInt(2, 4)));
      q = U.fdiv(T, p);
      full = Math.floor(U.fval(q));
      left = U.fsub(T, U.fmul(F(full), p));
      if (full >= 2 && full <= 12 && left.n > 0) break;
    }
    var part = U.fsub(q, F(full)); // the leftover as a fraction of a pitcher
    return new U.Q({
      prompt: 'Sana has ' + U.fMix(T) + ' L of punch. Each small pitcher holds ' + U.fImp(p) + ' L. How many pitchers can ' + name + ' fill all the way, and how much punch is left over?',
      fields: [
        { label: 'Full pitchers', kind: 'num', answer: full,
          mistakes: [{ value: full + 1, msg: 'The last pitcher isn’t full. Count only the full ones.' }] },
        { label: 'Punch left over', kind: 'frac', answer: U.fImp(left), suffix: 'L',
          mistakes: [{ value: part, msg: U.fImp(part) + ' is the part of a PITCHER. In litres, that’s ' + U.fImp(part) + ' × ' + U.fImp(p) + ' L.' }] }
      ],
      success: U.fMix(T) + ' ÷ ' + U.fImp(p) + ' = ' + U.fBoth(q) + ', so ' + full + ' full pitchers. ' + full + ' × ' + U.fImp(p) + ' = ' + U.fMix(U.fmul(F(full), p)) + ' L, leaving ' + U.fImp(left) + ' L.',
      hint: '<p>Divide: ' + U.fMix(T) + ' ÷ ' + U.fImp(p) + '. The whole-number part is the full pitchers. For the leftover, subtract the punch in the full pitchers from ' + U.fMix(T) + ' L.</p>',
      solution: U.steps([U.fImp(T) + ' ÷ ' + U.fImp(p) + ' = ' + kcf(T, p) + ' = ' + U.fBoth(q),
        '<strong>' + full + ' full pitchers</strong>', full + ' × ' + U.fImp(p) + ' = ' + U.fMix(U.fmul(F(full), p)) + ' L used',
        U.fMix(T) + ' − ' + U.fMix(U.fmul(F(full), p)) + ' = <strong>' + U.fImp(left) + ' L left</strong> (that’s ' + U.fImp(part) + ' of a pitcher)'])
    });
  }

  var MAKERS = [
    function (n) { return ribbonQ(n()); },
    function () { return reciprocalQ(); },
    function (n) { return fracFracQ(n()); },
    function () { return mixedQ(); },
    function () { return biggerQ(); },
    function (n) { return punchQ(n()); }
  ];
  U.BANK.l3 = function (index, nextName) { return MAKERS[index](nextName); };
  U.BANK.l3.questions = MAKERS.length;
})();
