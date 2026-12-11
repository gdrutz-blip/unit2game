/*
 * Make the Target (Lesson 8: order of operations with integers, decimals and fractions, B2.1)
 * Key move: Brackets, exponents, then × and ÷ from left to right, then + and − from left to right.
 * An exponent applies only to what is right beside it: (−3)² = 9 but −3² = −9.
 * Traps from the lesson: 2 × 5² is 50, not 100; 12 ÷ 3 × 2 is 8 (left to right), 10 − 4 + 3 is 9.
 */
(function () {
  'use strict';
  var U = window.U2, f = U.fmt, br = U.br, c = U.clean, F = U.F;

  var ORDER = '<p>Brackets, exponents, then × and ÷ from left to right, then + and − from left to right.</p>';

  function plusTimesQ() {
    var a = U.nonZero(-10, 12), b = U.randInt(2, 9), cc = U.nonZero(-9, 9), minus = Math.random() < 0.4;
    while (Math.abs(cc) < 2) cc = U.nonZero(-9, 9);
    var ans = minus ? a - b * cc : a + b * cc;
    var text = f(a) + (minus ? ' − ' : ' + ') + b + ' × ' + br(cc);
    var ltr = minus ? (a - b) * cc : (a + b) * cc;
    return new U.Q({
      prompt: 'Evaluate: ' + text,
      fields: [{ label: 'Value', kind: 'num', answer: ans,
        mistakes: ltr !== ans ? [{ value: ltr, msg: 'Don’t work left to right. Multiply first: ' + b + ' × ' + br(cc) + '.' }] : [] }],
      success: b + ' × ' + br(cc) + ' = ' + f(b * cc) + ' first, then ' + f(a) + (minus ? ' − ' : ' + ') + br(b * cc) + ' = ' + f(ans) + '.',
      hint: ORDER,
      solution: U.steps([text, '= ' + f(a) + (minus ? ' − ' : ' + ') + br(b * cc) + '   (multiply first)', '= <strong>' + f(ans) + '</strong>'])
    });
  }

  function exponentQ() {
    var a = U.randInt(2, 20), b = U.randInt(2, 5), x = U.randInt(2, 4), neg = Math.random() < 0.5;
    var base = neg ? '(' + f(-x) + ')²' : x + '²', sq = x * x, ans = a - b * sq;
    var text = a + ' − ' + b + ' × ' + base;
    return new U.Q({
      prompt: 'Evaluate: ' + text,
      fields: [{ label: 'Value', kind: 'num', answer: ans,
        mistakes: [{ value: (a - b) * sq, msg: 'Don’t subtract first. Exponents, then multiply, then subtract.' },
          { value: a - (b * x) * (b * x), msg: 'The exponent applies only to what is right beside it: ' + base + ', not (' + b + ' × ' + (neg ? f(-x) : x) + ')².' },
          { value: a - b * 2 * x, msg: 'Squaring is not doubling: ' + base + ' = ' + sq + '.' },
          { value: a + b * sq, msg: 'It’s minus ' + b + ' × ' + sq + '.' }] }],
      success: base + ' = ' + sq + ', then ' + b + ' × ' + sq + ' = ' + (b * sq) + ', then ' + a + ' − ' + (b * sq) + ' = ' + f(ans) + '.',
      hint: ORDER + (neg ? '<p>(' + f(-x) + ')² = (' + f(-x) + ') × (' + f(-x) + '), which is positive.</p>' : ''),
      solution: U.steps([text, '= ' + a + ' − ' + b + ' × ' + sq + '   (exponent)', '= ' + a + ' − ' + (b * sq) + '   (multiply)', '= <strong>' + f(ans) + '</strong>'])
    });
  }

  function negSquareQ() {
    var x = U.randInt(2, 6);
    if (Math.random() < 0.5) {
      var b = U.randInt(1, 15), ans = -x * x + b;
      return new U.Q({
        prompt: 'Evaluate: −' + x + '² + ' + b,
        fields: [{ label: 'Value', kind: 'num', answer: ans,
          mistakes: [{ value: x * x + b, msg: 'The exponent applies only to the ' + x + ': −' + x + '² = −(' + x + ' × ' + x + ') = ' + f(-x * x) + '.' }] }],
        success: '−' + x + '² = ' + f(-x * x) + ' (no brackets, so the square is only on the ' + x + '). ' + f(-x * x) + ' + ' + b + ' = ' + f(ans) + '.',
        hint: '<p>An exponent applies only to what is right beside it. (−3)² = 9, but −3² = −(3 × 3) = −9. Here there are no brackets, so −' + x + '² means −(' + x + ' × ' + x + ').</p>',
        solution: U.steps(['−' + x + '² = −(' + x + ' × ' + x + ') = ' + f(-x * x), f(-x * x) + ' + ' + b + ' = <strong>' + f(ans) + '</strong>'])
      });
    }
    var p = U.randInt(2, 5), q = U.randInt(2, 6), ans2 = x * x - p * q;
    return new U.Q({
      prompt: 'Evaluate: (' + f(-x) + ')² − ' + p + ' × ' + q,
      fields: [{ label: 'Value', kind: 'num', answer: ans2,
        mistakes: [{ value: -x * x - p * q, msg: '(' + f(-x) + ')² = (' + f(-x) + ') × (' + f(-x) + ') = ' + (x * x) + ', a positive.' },
          { value: (x * x - p) * q, msg: 'Multiply before you subtract.' }] }],
      success: '(' + f(-x) + ')² = ' + (x * x) + ' and ' + p + ' × ' + q + ' = ' + (p * q) + ', so ' + (x * x) + ' − ' + (p * q) + ' = ' + f(ans2) + '.',
      hint: ORDER + '<p>With brackets, the square is on the whole (' + f(-x) + ').</p>',
      solution: U.steps(['(' + f(-x) + ')² = ' + (x * x), p + ' × ' + q + ' = ' + (p * q), (x * x) + ' − ' + (p * q) + ' = <strong>' + f(ans2) + '</strong>'])
    });
  }

  function tiesQ() {
    if (Math.random() < 0.5) {
      var b = U.randInt(2, 6), cc = U.randInt(2, 5), q = U.randInt(2, 8), a = b * q, ans = q * cc;
      var wrong = a / (b * cc);
      return new U.Q({
        prompt: 'Evaluate: ' + a + ' ÷ ' + b + ' × ' + cc,
        fields: [{ label: 'Value', kind: 'num', answer: ans,
          mistakes: [{ test: function (v) { return U.same(v, wrong); }, msg: '× and ÷ are a tie: work from left to right. Divide first here.' }] }],
        success: 'Left to right: ' + a + ' ÷ ' + b + ' = ' + q + ', then ' + q + ' × ' + cc + ' = ' + ans + '.',
        hint: '<p>× and ÷ are done in the order they appear, from left to right.</p>',
        solution: U.steps([a + ' ÷ ' + b + ' × ' + cc, '= ' + q + ' × ' + cc + '   (left to right)', '= <strong>' + ans + '</strong>'])
      });
    }
    var A = U.randInt(5, 20), B = U.randInt(2, 9), C = U.randInt(2, 9), ans2 = A - B + C;
    return new U.Q({
      prompt: 'Evaluate: ' + A + ' − ' + B + ' + ' + C,
      fields: [{ label: 'Value', kind: 'num', answer: ans2,
        mistakes: [{ value: A - (B + C), msg: '+ and − are a tie: work from left to right. Subtract first here.' }] }],
      success: 'Left to right: ' + A + ' − ' + B + ' = ' + (A - B) + ', then ' + (A - B) + ' + ' + C + ' = ' + ans2 + '.',
      hint: '<p>+ and − are done in the order they appear, from left to right.</p>',
      solution: U.steps([A + ' − ' + B + ' + ' + C, '= ' + f(A - B) + ' + ' + C + '   (left to right)', '= <strong>' + f(ans2) + '</strong>'])
    });
  }

  function fractionQ() {
    var kind = U.randInt(0, 2), x, y, ans, text, steps, mistakes = [];
    var halves = [F(1, 2), F(1, 3), F(1, 4), F(2, 3), F(3, 4), F(1, 6), F(5, 6)];
    if (kind === 0) {
      do { x = U.pick(halves); y = U.pick(halves); } while (U.feq(x, y));
      var n = U.lcm(x.d, y.d) * U.randInt(1, 2), s = U.fadd(x, y);
      ans = U.fmul(s, F(n));
      text = '(' + U.fImp(x) + ' + ' + U.fImp(y) + ') × ' + n;
      mistakes.push({ value: U.fadd(x, U.fmul(y, F(n))), msg: 'Brackets first: add ' + U.fImp(x) + ' + ' + U.fImp(y) + ' before you multiply.' });
      steps = [text, '= ' + U.fBoth(s) + ' × ' + n + '   (brackets)', '= <strong>' + U.fBoth(ans) + '</strong>'];
    } else if (kind === 1) {
      do { x = U.pick(halves); y = U.pick(halves); } while (U.feq(x, y));
      var z = U.randInt(2, 4), yz = U.fmul(y, F(z));
      ans = U.fadd(x, yz);
      text = U.fImp(x) + ' + ' + U.fImp(y) + ' × ' + z;
      mistakes.push({ value: U.fmul(U.fadd(x, y), F(z)), msg: 'Don’t work left to right. Multiply first: ' + U.fImp(y) + ' × ' + z + '.' });
      steps = [text, '= ' + U.fImp(x) + ' + ' + U.fBoth(yz) + '   (multiply first)', '= <strong>' + U.fBoth(ans) + '</strong>'];
    } else {
      x = U.pick([F(1, 2), F(1, 3), F(2, 3), F(3, 4), F(1, 4)]);
      y = U.pick([F(1, 2), F(3, 4), F(1, 4), F(5, 6), F(1, 3), F(2, 3)]);
      var sq = U.fmul(x, x);
      ans = U.fadd(sq, y);
      text = '(' + U.fImp(x) + ')² + ' + U.fImp(y);
      mistakes.push({ value: U.fadd(U.fmul(x, F(2)), y), msg: 'Squaring is not doubling: (' + U.fImp(x) + ')² = ' + U.fImp(x) + ' × ' + U.fImp(x) + '.' });
      steps = [text, '= ' + U.fImp(sq) + ' + ' + U.fImp(y) + '   (exponent: ' + U.fImp(x) + ' × ' + U.fImp(x) + ')', '= <strong>' + U.fBoth(ans) + '</strong>'];
    }
    return new U.Q({
      prompt: 'Evaluate: ' + text,
      fields: [{ label: 'Value', kind: 'frac', answer: U.fImp(ans), mistakes: mistakes }],
      success: (text + ' ' + steps.slice(1).join(' ')).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ') + '.',
      hint: ORDER + '<p>Use your fraction moves: a common denominator to add, tops × tops to multiply.</p>',
      solution: U.steps(steps)
    });
  }

  function targetQ(name) {
    var a, b, cc, d, exprs, vals, ok;
    do {
      a = U.randInt(5, 20); b = U.randInt(2, 6); cc = U.randInt(2, 6); d = U.randInt(1, 5);
      exprs = [a + ' − ' + b + ' × ' + cc + ' + ' + d, '(' + a + ' − ' + b + ') × ' + cc + ' + ' + d,
        a + ' − ' + b + ' × (' + cc + ' + ' + d + ')', '(' + a + ' − ' + b + ') × (' + cc + ' + ' + d + ')'];
      vals = [a - b * cc + d, (a - b) * cc + d, a - b * (cc + d), (a - b) * (cc + d)];
      ok = vals.every(function (v, i) { return vals.indexOf(v) === i; });
    } while (!ok);
    var k = U.randInt(0, 3), target = vals[k];
    var order = U.shuffle([0, 1, 2, 3]);
    return new U.Q({
      prompt: 'Make the target! ' + name + ' uses ' + a + ', ' + b + ', ' + cc + ' and ' + d + ' with − × +. Which one makes exactly ' + f(target) + '?',
      fields: [{ label: 'Target ' + f(target), kind: 'choice', options: order.map(function (i) { return exprs[i]; }), answer: order.indexOf(k),
        mistakes: [{ test: function () { return true; }, msg: 'Work out each one in order: brackets, then ×, then + and − from left to right.' }] }],
      success: exprs[k] + ' = ' + f(target) + '.',
      hint: ORDER + '<p>Try each one. Brackets change which operation happens first.</p>',
      solution: '<ul>' + order.map(function (i) { return '<li>' + exprs[i] + ' = ' + f(vals[i]) + (i === k ? ' ✓' : '') + '</li>'; }).join('') + '</ul>'
    });
  }

  function changeQ(name) {
    var n = U.randInt(2, 4), p = U.pick([1.25, 1.5, 2.5, 1.75, 2.25]), q = c(U.randInt(12, 42) / 10);
    var spent = c(n * p + q), ans = c(20 - spent);
    return new U.Q({
      prompt: name + ' pays with a $20 bill for ' + n + ' bags of popcorn at ' + U.money(p) + ' each and a drink for ' + U.money(q) + '. The change is 20 − (' + n + ' × ' + p.toFixed(2) + ' + ' + q.toFixed(2) + '). How much change?',
      fields: [{ label: 'Change', kind: 'num', answer: ans, prefix: '$',
        mistakes: [{ value: c(20 - n * p + q), msg: 'Brackets first: the drink is part of what they spend.' },
          { value: c(20 - (n + 1) * p), msg: 'The drink costs ' + U.money(q) + '.' }] }],
      success: n + ' × ' + U.money(p) + ' = ' + U.money(n * p) + ', plus ' + U.money(q) + ' = ' + U.money(spent) + '. $20 − ' + U.money(spent) + ' = ' + U.money(ans) + '.',
      hint: ORDER + '<p>Inside the brackets, multiply first, then add. Then subtract from 20.</p>',
      solution: U.steps(['20 − (' + n + ' × ' + p.toFixed(2) + ' + ' + q.toFixed(2) + ')', '= 20 − (' + c(n * p).toFixed(2) + ' + ' + q.toFixed(2) + ')', '= 20 − ' + spent.toFixed(2), '= <strong>' + U.money(ans) + '</strong>'])
    });
  }

  var MAKERS = [
    function () { return plusTimesQ(); },
    function () { return exponentQ(); },
    function () { return negSquareQ(); },
    function () { return tiesQ(); },
    function () { return fractionQ(); },
    function (n) { return Math.random() < 0.65 ? targetQ(n()) : changeQ(n()); }
  ];
  U.BANK.l8 = function (index, nextName) { return MAKERS[index](nextName); };
  U.BANK.l8.questions = MAKERS.length;
})();
