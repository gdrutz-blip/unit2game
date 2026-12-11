/*
 * Snack Mix (Lesson 1: adding and subtracting fractions and mixed numbers, B2.5)
 * Key move: Same-size pieces first. Add or subtract the numerators. The denominator stays.
 * Traps from the lesson: never add the denominators; change the numerator too (2/3 = 8/12, not 2/12);
 * estimate, convert, calculate, convert back, check.
 */
(function () {
  'use strict';
  var U = window.U2, F = U.F;

  /** A proper fraction a/d already in lowest terms. */
  function proper(d) {
    for (;;) { var a = U.randInt(1, d - 1); if (U.gcd(a, d) === 1) return F(a, d); }
  }
  /** "a/b = ?/L" for the common denominator step. */
  function up(x, L) { return U.fImp(x) + ' = ' + U.raw(x.n * L / x.d, L); }
  function lcd(x, y) { return U.lcm(x.d, y.d); }
  /** "9/12 = 3/4" when it simplifies, or just "5/12". */
  function tail(top, L, ans) {
    var r = U.raw(top, L);
    return r === U.fImp(ans) ? U.fBoth(ans) : r + ' = ' + U.fBoth(ans);
  }

  var PAIRS = [[2, 3], [3, 4], [2, 5], [4, 6], [3, 5], [4, 5], [5, 6], [6, 8], [3, 8], [4, 10], [6, 9], [2, 7], [3, 10], [8, 12], [6, 4], [9, 6], [5, 8], [10, 4]];

  function addDenMistake(x, y, sub) {
    var n = sub ? x.n - y.n : x.n + y.n, d = x.d + y.d;
    return n > 0 ? [{ value: F(n, d), msg: 'Never add the denominators. Make same-size pieces first, then add or subtract only the numerators.' }] : [];
  }
  function numeratorMistake(x, y, L, sub) {
    // changed the denominators to L but kept the old numerators
    var n = sub ? x.n - y.n : x.n + y.n;
    return n > 0 ? [{ value: F(n, L), msg: 'When you change the denominator, change the numerator too: ' + up(x, L) + '.' }] : [];
  }

  function sameFamilyQ(name) {
    var b = U.pick([2, 3, 4, 6]), k = U.pick(b <= 4 ? [2, 3] : [2]), x = proper(b), y = proper(b * k);
    var sub = Math.random() < 0.5 && U.fval(x) !== U.fval(y);
    if (sub && U.fval(x) < U.fval(y)) { var t = x; x = y; y = t; }
    var L = lcd(x, y), ans = sub ? U.fsub(x, y) : U.fadd(x, y);
    var prompt = sub
      ? 'Sana has ' + U.fImp(x) + ' cup of chocolate chips for the snack table and uses ' + U.fImp(y) + ' cup in the trail mix. How much is left?'
      : 'Sana’s snack scoops: ' + name + ' scoops ' + U.fImp(x) + ' cup of popcorn and ' + U.fImp(y) + ' cup of pretzels into a bag. How much snack mix is in the bag?';
    return new U.Q({
      prompt: prompt,
      fields: [{ label: sub ? 'Left' : 'Snack mix', kind: 'frac', answer: U.fImp(ans), suffix: 'cup',
        mistakes: addDenMistake(x, y, sub).concat(numeratorMistake(x, y, L, sub)) }],
      success: up(x.d === L ? y : x, L) + ', so ' + U.raw(x.n * L / x.d, L) + (sub ? ' − ' : ' + ') + U.raw(y.n * L / y.d, L) + ' = ' + tail(x.n * L / x.d + (sub ? -1 : 1) * y.n * L / y.d, L, ans) + ' cup.',
      hint: '<p>Same-size pieces first: change both to ' + L + 'ths. Then ' + (sub ? 'subtract' : 'add') + ' the numerators. The denominator stays.</p>',
      solution: U.steps([U.fImp(x) + (sub ? ' − ' : ' + ') + U.fImp(y), '= ' + U.raw(x.n * L / x.d, L) + (sub ? ' − ' : ' + ') + U.raw(y.n * L / y.d, L),
        '= ' + tail(x.n * L / x.d + (sub ? -1 : 1) * y.n * L / y.d, L, ans),
        'Answer: <strong>' + U.fBoth(ans) + ' cup</strong>'])
    });
  }

  function unlikeQ(name, wantOver) {
    var x, y, sum, sub;
    for (;;) {
      var p = U.pick(PAIRS);
      x = proper(p[0]); y = proper(p[1]);
      sub = !wantOver && Math.random() < 0.45;
      if (sub) { if (U.fval(x) <= U.fval(y)) continue; sum = U.fsub(x, y); break; }
      sum = U.fadd(x, y);
      if (wantOver ? U.fval(sum) > 1 && !U.isWhole(sum) : U.fval(sum) < 1) break;
    }
    var L = lcd(x, y), xn = x.n * L / x.d, yn = y.n * L / y.d, top = sub ? xn - yn : xn + yn;
    var op = sub ? ' − ' : ' + ';
    var prompt = wantOver
      ? 'Close to one? ' + name + ' adds ' + U.fImp(x) + op + U.fImp(y) + ' for the snack table. Find the sum. (Is it more than 1?)'
      : (sub ? 'Find the difference: ' + U.fImp(x) + op + U.fImp(y) + '.' : 'Find the sum: ' + U.fImp(x) + op + U.fImp(y) + '.');
    return new U.Q({
      prompt: prompt,
      fields: [{ label: sub ? 'Difference' : 'Sum', kind: 'frac', answer: U.fImp(sum),
        mistakes: addDenMistake(x, y, sub).concat(numeratorMistake(x, y, L, sub)) }],
      success: U.raw(xn, L) + op + U.raw(yn, L) + ' = ' + tail(top, L, sum) + (wantOver ? '. That’s more than 1.' : '.'),
      hint: '<p>Find a common denominator for ' + x.d + ' and ' + y.d + ': use ' + L + '. Change both fractions to ' + L + 'ths (top and bottom), then ' + (sub ? 'subtract' : 'add') + ' the numerators.</p>',
      solution: U.steps([up(x, L), up(y, L), U.raw(xn, L) + op + U.raw(yn, L) + ' = ' + tail(top, L, sum),
        'Answer: <strong>' + U.fBoth(sum) + '</strong>'])
    });
  }

  function mixedAddQ(name) {
    var x, y, w1 = U.randInt(1, 4), w2 = U.randInt(1, 3);
    var p = U.pick(PAIRS);
    x = proper(p[0]); y = proper(p[1]);
    var X = U.fadd(F(w1), x), Y = U.fadd(F(w2), y), ans = U.fadd(X, Y);
    var L = lcd(x, y);
    var est = Math.round(U.fval(X)) + Math.round(U.fval(Y));
    var wrongD = F(w1 + w2); // the wholes, plus the fractions with the denominators added
    return new U.Q({
      prompt: 'Movie-night punch: ' + name + ' pours ' + U.fMix(X) + ' L of juice and ' + U.fMix(Y) + ' L of sparkling water into the bowl. How much punch is there? (Estimate first: about ' + est + ' L.)',
      fields: [{ label: 'Punch', kind: 'frac', answer: U.fMix(ans), suffix: 'L',
        mistakes: [{ value: U.fadd(wrongD, F(x.n + y.n, x.d + y.d)), msg: 'Never add the denominators. Change to ' + L + 'ths first.' },
          { value: F(w1 + w2), msg: 'Don’t forget the fraction parts.' }] }],
      success: U.fMix(X) + ' + ' + U.fMix(Y) + ' = ' + U.fBoth(ans) + ' L, close to the estimate of ' + est + ' L.',
      hint: '<p>Estimate: about ' + est + ' L. Change each mixed number to an improper fraction (or add the wholes, then the fractions with a common denominator of ' + L + '). If the fractions add to more than 1, carry it to the wholes.</p>',
      solution: U.steps([U.fMix(X) + ' = ' + U.fImp(X) + ' and ' + U.fMix(Y) + ' = ' + U.fImp(Y),
        U.raw(X.n * L / X.d, L) + ' + ' + U.raw(Y.n * L / Y.d, L) + ' = ' + tail(ans.n * L / ans.d, L, ans),
        'Answer: <strong>' + U.fBoth(ans) + ' L</strong>, close to the estimate of ' + est + ' L'])
    });
  }

  function mixedSubQ(name) {
    var x, y, w1, w2;
    for (;;) {
      var p = U.pick(PAIRS);
      x = proper(p[0]); y = proper(p[1]);
      if (U.fval(x) < U.fval(y)) break; // needs regrouping, like 4 1/4 − 1 2/3
    }
    w1 = U.randInt(3, 6); w2 = U.randInt(1, w1 - 1);
    var X = U.fadd(F(w1), x), Y = U.fadd(F(w2), y), ans = U.fsub(X, Y), L = lcd(x, y);
    var backwards = U.fadd(F(w1 - w2), U.fsub(y, x));
    return new U.Q({
      prompt: 'Sana bought ' + U.fMix(X) + ' kg of popcorn kernels for movie night. ' + name + '’s group pops ' + U.fMix(Y) + ' kg. How much is left?',
      fields: [{ label: 'Kernels left', kind: 'frac', answer: U.fMix(ans), suffix: 'kg',
        mistakes: [{ value: backwards, msg: 'You can’t subtract ' + U.fImp(y) + ' − ' + U.fImp(x) + ' backwards. Change to improper fractions (or borrow 1 whole) first.' }] }],
      success: U.fImp(X) + ' − ' + U.fImp(Y) + ' = ' + U.fBoth(ans) + ' kg.',
      hint: '<p>' + U.fImp(x) + ' is smaller than ' + U.fImp(y) + ', so change both mixed numbers to improper fractions first. Then use a common denominator of ' + L + '.</p>',
      solution: U.steps([U.fMix(X) + ' = ' + U.fImp(X) + ' and ' + U.fMix(Y) + ' = ' + U.fImp(Y),
        U.raw(X.n * L / X.d, L) + ' − ' + U.raw(Y.n * L / Y.d, L) + ' = ' + tail(ans.n * L / ans.d, L, ans),
        'Answer: <strong>' + U.fBoth(ans) + ' kg</strong>'])
    });
  }

  function mistakeQ(name) {
    var x, y;
    for (;;) {
      var p = U.pick([[2, 3], [2, 5], [3, 4], [3, 5], [4, 5], [5, 6], [2, 7], [3, 8]]);
      x = proper(p[0]); y = proper(p[1]);
      if (U.fval(U.fadd(x, y)) < 1) break;
    }
    var bad = F(x.n + y.n, x.d + y.d), ans = U.fadd(x, y), L = lcd(x, y);
    return new U.Q({
      prompt: name + ' says ' + U.fImp(x) + ' + ' + U.fImp(y) + ' = ' + U.raw(x.n + y.n, x.d + y.d) + '. That’s a mistake. What is the right sum?',
      fields: [{ label: 'Right sum', kind: 'frac', answer: U.fImp(ans),
        mistakes: [{ value: bad, msg: 'That’s ' + name + '’s answer. They added the denominators, and that’s never allowed.' }] }],
      success: name + ' added the denominators. Same-size pieces first: ' + U.raw(x.n * L / x.d, L) + ' + ' + U.raw(y.n * L / y.d, L) + ' = ' + U.fBoth(ans) + '.',
      hint: '<p>Check: ' + U.fImp(x) + ' is already bigger than ' + U.raw(x.n + y.n, x.d + y.d) + ', so the sum can’t be that. Use a common denominator of ' + L + '.</p>',
      solution: U.steps([up(x, L), up(y, L), U.raw(x.n * L / x.d, L) + ' + ' + U.raw(y.n * L / y.d, L) + ' = ' + tail(x.n * L / x.d + y.n * L / y.d, L, ans), 'Answer: <strong>' + U.fBoth(ans) + '</strong>'])
    });
  }

  function flourQ(name) {
    var ds = U.pick([[4, 3, 4], [2, 3, 4], [4, 6, 2], [3, 4, 6], [2, 4, 8]]);
    var parts = ds.map(function (d) { return U.fadd(F(U.randInt(1, 2)), proper(d)); });
    var ans = parts.reduce(U.fadd);
    var L = parts.reduce(function (m, p) { return U.lcm(m, p.d); }, 1);
    return new U.Q({
      prompt: 'Sana is baking cookies for movie night. The three batches need ' + U.fMix(parts[0]) + ' cups, ' + U.fMix(parts[1]) + ' cups and ' + U.fMix(parts[2]) + ' cups of flour. How much flour is that altogether?',
      fields: [{ label: 'Flour', kind: 'frac', answer: U.fMix(ans), suffix: 'cups' }],
      success: parts.map(U.fMix).join(' + ') + ' = ' + U.fBoth(ans) + ' cups.',
      hint: '<p>Add the wholes, then add the fractions with a common denominator of ' + L + '. If the fractions make more than 1, carry it to the wholes.</p>',
      solution: U.steps([parts.map(U.fImp).join(' + '), '= ' + parts.map(function (p) { return U.raw(p.n * L / p.d, L); }).join(' + '),
        '= ' + tail(ans.n * L / ans.d, L, ans), 'Answer: <strong>' + U.fBoth(ans) + ' cups</strong>'])
    });
  }

  var MAKERS = [
    function (n) { return sameFamilyQ(n()); },
    function (n) { return unlikeQ(n(), false); },
    function (n) { return unlikeQ(n(), true); },
    function (n) { return mixedAddQ(n()); },
    function (n) { return mixedSubQ(n()); },
    function (n) { return Math.random() < 0.5 ? mistakeQ(n()) : flourQ(n()); }
  ];
  U.BANK.l1 = function (index, nextName) { return MAKERS[index](nextName); };
  U.BANK.l1.questions = MAKERS.length;
})();
