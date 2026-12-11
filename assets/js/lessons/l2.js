/*
 * Brownie Pan (Lesson 2: multiplying fractions and mixed numbers, B2.6)
 * Key move: Tops × tops, bottoms × bottoms. Simplify before you multiply when you can.
 * Area model: columns × rows = the denominator, the overlap = the numerator.
 * Traps from the lesson: a whole number goes over 1 (4 = 4/1); don't multiply the wholes and the
 * fractions separately (2 1/2 × 1 1/3 is not 2 1/6, it's 3 1/3); × a number less than 1 makes it smaller.
 */
(function () {
  'use strict';
  var U = window.U2, F = U.F;

  function proper(d) {
    for (;;) { var a = U.randInt(1, d - 1); if (U.gcd(a, d) === 1) return F(a, d); }
  }
  function times(x, y) { return U.fImp(x) + ' × ' + U.fImp(y); }
  /** "3 × 5 / 4 × 6 = 15/24 = 5/8" */
  function topsBottoms(x, y) {
    var ans = U.fmul(x, y), r = U.raw(x.n * y.n, x.d * y.d);
    return '(' + x.n + ' × ' + y.n + ')/(' + x.d + ' × ' + y.d + ') = ' + r + (r === U.fImp(ans) ? '' : ' = ' + U.fBoth(ans));
  }
  function addMistake(x, y) {
    return [{ value: U.fadd(x, y), msg: 'That’s adding. “Of” means multiply: tops × tops, bottoms × bottoms.' },
      { value: U.fdiv(x, y), msg: 'That’s dividing. To multiply: tops × tops, bottoms × bottoms. No flipping.' }];
  }

  function areaQ(name) {
    var x = proper(U.randInt(2, 5)), y = proper(U.randInt(2, 6)), ans = U.fmul(x, y);
    return new U.Q({
      prompt: 'Brownie pan: ' + U.fImp(x) + ' of Sana’s pan of brownies is left after movie night. ' + name + ' takes ' + U.fImp(y) + ' of what is left. What fraction of the whole pan does ' + name + ' take?',
      fields: [{ label: 'Fraction of the pan', kind: 'frac', answer: U.fImp(ans), mistakes: addMistake(x, y) }],
      success: U.fImp(y) + ' of ' + U.fImp(x) + ' = ' + topsBottoms(y, x) + ' of the pan.',
      hint: '<p>“Of” means multiply. Area model: cut the pan into ' + x.d + ' columns and ' + y.d + ' rows, so ' + (x.d * y.d) + ' pieces in all. Shade ' + x.n + ' columns and ' + y.n + ' row' + (y.n > 1 ? 's' : '') + ': the overlap is ' + (x.n * y.n) + ' piece' + (x.n * y.n > 1 ? 's' : '') + '.</p>',
      solution: U.steps([U.fImp(y) + ' of ' + U.fImp(x) + ' = ' + times(y, x), '= ' + topsBottoms(y, x), 'Answer: <strong>' + U.fBoth(ans) + '</strong> of the pan'])
    });
  }

  function simplifyQ() {
    var x, y;
    for (;;) {
      x = proper(U.randInt(3, 12)); y = proper(U.randInt(3, 12));
      if ((U.gcd(x.n, y.d) > 1 || U.gcd(y.n, x.d) > 1) && x.n * y.n <= 60 && U.fmul(x, y).n < U.fmul(x, y).d) break;
    }
    var ans = U.fmul(x, y), g1 = U.gcd(x.n, y.d), g2 = U.gcd(y.n, x.d);
    var line = 'Simplify across first: ' + (g1 > 1 ? x.n + ' and ' + y.d + ' share ' + g1 : '') + (g1 > 1 && g2 > 1 ? '; ' : '') + (g2 > 1 ? y.n + ' and ' + x.d + ' share ' + g2 : '') + '.';
    return new U.Q({
      prompt: 'Multiply. Give your answer in lowest terms: ' + times(x, y),
      fields: [{ label: 'Product', kind: 'frac', answer: U.fImp(ans), mistakes: addMistake(x, y) }],
      success: line + ' Then ' + U.raw(x.n / g1, x.d / g2) + ' × ' + U.raw(y.n / g2, y.d / g1) + ' = ' + U.fBoth(ans) + '.',
      hint: '<p>Tops × tops, bottoms × bottoms. ' + line + ' Dividing first keeps the numbers small.</p>',
      solution: U.steps([times(x, y), line, '= ' + U.raw(x.n / g1, x.d / g2) + ' × ' + U.raw(y.n / g2, y.d / g1) + ' = <strong>' + U.fBoth(ans) + '</strong>'])
    });
  }

  function wholeQ(name) {
    var n = U.randInt(2, 9), x, ans;
    for (;;) { x = proper(U.randInt(2, 8)); ans = U.fmul(F(n), x); if (U.fval(ans) > 1) break; }
    return new U.Q({
      prompt: 'Each of the ' + n + ' movie-night helpers drinks ' + U.fImp(x) + ' L of punch. How much punch do they drink in all?',
      fields: [{ label: 'Punch', kind: 'frac', answer: U.fMix(ans), suffix: 'L',
        mistakes: [{ value: x, msg: 'Write ' + n + ' as ' + n + '/1. Only the top gets multiplied: ' + n + '/1 × ' + U.fImp(x) + '.' }] }],
      success: n + '/1 × ' + U.fImp(x) + ' = ' + U.raw(n * x.n, x.d) + (U.raw(n * x.n, x.d) === U.fImp(ans) ? '' : ' = ' + U.fImp(ans)) + ' = ' + U.fMix(ans) + ' L.',
      hint: '<p>A whole number goes over 1: ' + n + ' = ' + n + '/1. Then tops × tops, bottoms × bottoms.</p>',
      solution: U.steps([n + ' × ' + U.fImp(x) + ' = ' + n + '/1 × ' + U.fImp(x), '= ' + U.raw(n * x.n, x.d), '= <strong>' + U.fBoth(ans) + ' L</strong>'])
    });
  }

  function mixedQ(name) {
    var w1, w2, X, Y;
    do { // keep the numbers friendly for no calculator
      w1 = U.randInt(1, 3); w2 = U.randInt(1, 2);
      X = U.fadd(F(w1), proper(U.randInt(2, 5))); Y = U.fadd(F(w2), proper(U.randInt(2, 5)));
    } while (X.n * Y.n > 100);
    var ans = U.fmul(X, Y), fx = U.fsub(X, F(w1)), fy = U.fsub(Y, F(w2));
    var banner = Math.random() < 0.5;
    return new U.Q({
      prompt: banner
        ? 'Sana’s movie-night banner is ' + U.fMix(X) + ' m long and ' + U.fMix(Y) + ' m wide. What is its area?'
        : 'Multiply: ' + U.fMix(X) + ' × ' + U.fMix(Y),
      fields: [{ label: banner ? 'Area' : 'Product', kind: 'frac', answer: U.fMix(ans), suffix: banner ? 'm²' : '',
        mistakes: [{ value: U.fadd(F(w1 * w2), U.fmul(fx, fy)), msg: 'Don’t multiply the wholes and the fractions separately. Change both to improper fractions first.' }] }],
      success: U.fImp(X) + ' × ' + U.fImp(Y) + ' = ' + U.fBoth(ans) + (banner ? ' m².' : '.'),
      hint: '<p>Change each mixed number to an improper fraction: ' + U.fMix(X) + ' = ' + U.fImp(X) + ' and ' + U.fMix(Y) + ' = ' + U.fImp(Y) + '. Then tops × tops, bottoms × bottoms, and simplify.</p>',
      solution: U.steps([U.fMix(X) + ' × ' + U.fMix(Y) + ' = ' + times(X, Y), '= ' + topsBottoms(X, Y), 'Answer: <strong>' + U.fBoth(ans) + (banner ? ' m²' : '') + '</strong>'])
    });
  }

  function biggerQ() {
    var N = U.pick([F(U.randInt(6, 40)), U.fadd(F(U.randInt(1, 5)), proper(U.pick([2, 3, 4, 5]))), F(U.pick([5, 7, 9]), 4)]);
    var kind = U.pick([0, 0, 1, 1, 2]), m;
    if (kind === 0) m = proper(U.randInt(2, 9));
    else if (kind === 1) m = U.fadd(F(U.randInt(1, 3)), proper(U.randInt(2, 5)));
    else m = F(1);
    var Ntext = U.fMix(N);
    var opts = ['Bigger than ' + Ntext, 'Smaller than ' + Ntext, 'The same as ' + Ntext];
    var answer = kind === 0 ? 1 : kind === 1 ? 0 : 2;
    var why = kind === 0 ? U.fImp(m) + ' is less than 1, so you get only part of ' + Ntext + ': smaller.'
      : kind === 1 ? U.fMix(m) + ' is more than 1, so you get more than one ' + Ntext + ': bigger.'
        : '1 × any number is the same number.';
    return new U.Q({
      prompt: 'Don’t multiply. Is ' + U.fMix(m) + ' × ' + Ntext + ' bigger than, smaller than or the same as ' + Ntext + '?',
      fields: [{ label: 'The product is…', kind: 'choice', options: opts, answer: answer,
        mistakes: [{ test: function () { return true; }, msg: 'Compare the other factor, ' + U.fMix(m) + ', with 1.' }] }],
      success: why,
      hint: '<p>Multiplying by a number less than 1 makes it smaller. By 1, it stays the same. By more than 1, it gets bigger.</p>',
      solution: '<p>' + why + '</p>'
    });
  }

  function storyQ(name) {
    var pickOne = U.randInt(0, 1);
    if (pickOne === 0) {
      var x = U.pick([F(1, 2), F(2, 3), F(3, 4), F(1, 3), F(1, 4)]), y = U.pick([F(3, 4), F(2, 3), F(1, 2), F(3, 8), F(5, 6)]);
      var ans = U.fmul(x, y);
      return new U.Q({
        prompt: 'The popcorn-ball recipe needs ' + U.fImp(y) + ' cup of sugar. Sana makes only ' + U.fImp(x) + ' of the recipe. How much sugar does she need?',
        fields: [{ label: 'Sugar', kind: 'frac', answer: U.fImp(ans), suffix: 'cup', mistakes: addMistake(x, y) }],
        success: U.fImp(x) + ' of ' + U.fImp(y) + ' = ' + topsBottoms(x, y) + ' cup.',
        hint: '<p>“' + U.fImp(x) + ' of” means × ' + U.fImp(x) + '. Tops × tops, bottoms × bottoms, then simplify.</p>',
        solution: U.steps([U.fImp(x) + ' × ' + U.fImp(y), '= ' + topsBottoms(x, y), 'Answer: <strong>' + U.fBoth(ans) + ' cup</strong>'])
      });
    }
    // A ball bounces back 2/3 (or 1/2, 3/4) of its height each time.
    var r = U.pick([F(2, 3), F(1, 2), F(3, 4)]), k = U.randInt(2, 3);
    var H = Math.pow(r.d, k) * U.pick(r.d === 4 ? [1, 2] : [1, 2, 3]);
    var h = F(H), rows = [];
    for (var i = 1; i <= k; i++) { var nh = U.fmul(h, r); rows.push(U.fImp(r) + ' × ' + U.fMix(h) + ' = ' + U.fMix(nh) + ' m'); h = nh; }
    var once = U.fmul(F(H), r);
    return new U.Q({
      prompt: 'At recess before movie night, ' + name + ' drops a ball from ' + H + ' m. Each bounce goes back up ' + U.fImp(r) + ' of the height before it. How high does it bounce on bounce number ' + k + '?',
      fields: [{ label: 'Height', kind: 'frac', answer: U.fMix(h), suffix: 'm',
        mistakes: [{ value: once, msg: 'That’s the first bounce. Keep going: multiply by ' + U.fImp(r) + ' again for each bounce.' }] }],
      success: rows.join('; ') + '.',
      hint: '<p>Each bounce is ' + U.fImp(r) + ' of the one before: multiply by ' + U.fImp(r) + ', ' + k + ' times.</p>',
      solution: U.steps(rows.concat(['Answer: <strong>' + U.fMix(h) + ' m</strong>']))
    });
  }

  var MAKERS = [
    function (n) { return areaQ(n()); },
    function () { return simplifyQ(); },
    function (n) { return wholeQ(n()); },
    function (n) { return mixedQ(n()); },
    function () { return biggerQ(); },
    function (n) { return storyQ(n()); }
  ];
  U.BANK.l2 = function (index, nextName) { return MAKERS[index](nextName); };
  U.BANK.l2.questions = MAKERS.length;
})();
