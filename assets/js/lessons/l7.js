/*
 * Popcorn Stand (Lesson 7: multiplying and dividing decimals, B2.1)
 * Sana runs the popcorn stand at movie night.
 * Key move: Multiply as whole numbers. The answer has as many decimal places as the factors together.
 * Estimate to check. To divide by a decimal, multiply both numbers by the same power of ten
 * so you divide by a whole number.
 * Traps from the lesson: 0.4 × 0.3 = 0.12 (not 1.2); × 0.01 is the same as ÷ 100;
 * × a number less than 1 makes it smaller, ÷ a number less than 1 makes it bigger.
 * No calculators: the numbers come from facts students know (6 × 7 = 42 and its family).
 */
(function () {
  'use strict';
  var U = window.U2, f = U.fmt, c = U.clean;

  function places(x) { var s = String(c(x)); return s.indexOf('.') < 0 ? 0 : s.length - s.indexOf('.') - 1; }
  function shift(n, p) { return c(n / Math.pow(10, p)); }

  function powersQ() {
    var v = U.pick([0.07, 3.5, 4.2, 0.6, 12.5, 0.38, 2.75, 45, 9.1, 0.004, 6.03, 150]);
    var op = U.pick([['×', 10], ['×', 100], ['×', 1000], ['÷', 10], ['÷', 100], ['×', 0.1], ['×', 0.01]]);
    var ans = op[0] === '×' ? c(v * op[1]) : c(v / op[1]);
    var bigger = ans > v;
    var other = op[0] === '×' ? c(v / op[1]) : c(v * op[1]);
    var same = op[1] < 1 ? ' (× ' + f(op[1]) + ' is the same as ÷ ' + f(1 / op[1]) + ')' : '';
    var moves = Math.round(Math.abs(Math.log10(op[1])));
    return new U.Q({
      prompt: 'Sana’s popcorn math: ' + f(v) + ' ' + op[0] + ' ' + f(op[1]) + ' = ?',
      fields: [{ label: 'Answer', kind: 'num', answer: ans,
        mistakes: [{ value: other, msg: 'The point moved the wrong way. ' + (bigger ? 'The answer should be bigger.' : 'The answer should be smaller.') + same }] }],
      success: 'The decimal point moves ' + moves + ' place' + (moves > 1 ? 's' : '') + ' to the ' + (bigger ? 'right' : 'left') + same + ': ' + f(ans) + '.',
      hint: '<p>' + (bigger ? 'The answer gets bigger' : 'The answer gets smaller') + same + '. Move the decimal point ' + moves + ' place' + (moves > 1 ? 's' : '') + '.</p>',
      solution: U.steps([f(v) + ' ' + op[0] + ' ' + f(op[1]) + same, 'Move the point ' + moves + ' to the ' + (bigger ? 'right' : 'left'), '= <strong>' + f(ans) + '</strong>'])
    });
  }

  function tenthsQ(name) {
    var a = U.randInt(2, 9), b = U.randInt(2, 9), pb = U.pick([1, 1, 2]), x = shift(a, 1), y = shift(b, pb), ans = shift(a * b, 1 + pb);
    return new U.Q({
      prompt: 'Multiply: ' + f(x) + ' × ' + f(y),
      fields: [{ label: 'Product', kind: 'num', answer: ans,
        mistakes: [{ value: shift(a * b, pb), msg: 'Count the decimal places in BOTH factors: ' + (1 + pb) + ' altogether.' },
          { value: shift(a * b, 2 + pb), msg: 'Too many decimal places. ' + f(x) + ' has 1 and ' + f(y) + ' has ' + pb + '.' }] }],
      success: a + ' × ' + b + ' = ' + (a * b) + ', with ' + (1 + pb) + ' decimal places: ' + f(ans) + '.',
      hint: '<p>Multiply as whole numbers: ' + a + ' × ' + b + '. Then count the decimal places in both factors together.</p>',
      solution: U.steps([a + ' × ' + b + ' = ' + (a * b), f(x) + ' has 1 decimal place and ' + f(y) + ' has ' + pb + ': ' + (1 + pb) + ' altogether', 'Answer: <strong>' + f(ans) + '</strong>'])
    });
  }

  function multiplyQ() {
    var A, B;
    do { A = U.randInt(11, 35); B = U.randInt(2, 15); } while (A % 10 === 0 || B % 10 === 0);
    var pa = 1, pb = U.pick([1, 2]), x = shift(A, pa), y = shift(B, pb), ans = shift(A * B, pa + pb);
    var est = Math.round(x) * (y < 1 ? y : Math.round(y));
    return new U.Q({
      prompt: 'Multiply without a calculator: ' + f(x) + ' × ' + f(y),
      fields: [{ label: 'Product', kind: 'num', answer: ans,
        mistakes: [{ value: shift(A * B, pa + pb - 1), msg: 'Count the decimal places in both factors: ' + (pa + pb) + '.' },
          { value: shift(A * B, pa + pb + 1), msg: 'Count again: ' + (pa + pb) + ' decimal places altogether.' }] }],
      success: A + ' × ' + B + ' = ' + (A * B) + ', with ' + (pa + pb) + ' decimal places: ' + f(ans) + '.',
      hint: '<p>Multiply as whole numbers: ' + A + ' × ' + B + '. Then put in ' + (pa + pb) + ' decimal places. Estimate to check: ' + f(x) + ' is about ' + Math.round(x) + '.</p>',
      solution: U.steps([A + ' × ' + B + ' = ' + (A * B), 'Decimal places: ' + pa + ' + ' + pb + ' = ' + (pa + pb), 'Answer: <strong>' + f(ans) + '</strong>'])
    });
  }

  function divideQ() {
    var d, q, k;
    var kind = U.randInt(0, 2);
    if (kind === 0) { k = U.randInt(2, 9); d = shift(k, 1); q = U.randInt(2, 12); }
    else if (kind === 1) { k = U.pick([25, 5, 4, 8, 12, 15]); d = shift(k, 2); q = U.randInt(2, 12) * (k === 25 ? 1 : U.pick([1, 10])); }
    else { k = U.randInt(11, 15); d = shift(k, 1); q = shift(U.randInt(2, 9) * 10 + U.randInt(1, 9), 1); }
    var x = c(d * q), p = places(d), m = Math.pow(10, p);
    var xs = c(x * m), ds = c(d * m);
    return new U.Q({
      prompt: 'Divide: ' + f(x) + ' ÷ ' + f(d),
      fields: [{ label: 'Quotient', kind: 'num', answer: q,
        mistakes: [{ value: c(q / 10), msg: 'Multiply BOTH numbers by ' + m + ': ' + f(xs) + ' ÷ ' + f(ds) + '. The quotient doesn’t change.' },
          { value: c(q * 10), msg: 'Too big: multiply both numbers by the same power of ten, ' + m + '.' }] }],
      success: f(x) + ' ÷ ' + f(d) + ' = ' + f(xs) + ' ÷ ' + f(ds) + ' = ' + f(q) + '.',
      hint: '<p>Make the divisor a whole number: multiply both numbers by ' + m + '. Then divide by ' + f(ds) + '.</p>',
      solution: U.steps([f(x) + ' ÷ ' + f(d), 'Multiply both by ' + m + ': ' + f(xs) + ' ÷ ' + f(ds), '= <strong>' + f(q) + '</strong> (check: ' + f(q) + ' × ' + f(d) + ' = ' + f(x) + ')'])
    });
  }

  function moneyQ(name) {
    var cents = 10 * U.randInt(12, 48), kg = U.pick([0.5, 1.5, 2, 2.5, 3]), costCents = cents * kg, ans = c(costCents / 100);
    return new U.Q({
      prompt: 'Popcorn kernels cost ' + U.money(cents / 100) + ' per kilogram. Sana buys ' + f(kg) + ' kg for the popcorn stand. What does it cost?',
      fields: [{ label: 'Cost', kind: 'num', answer: ans, prefix: '$',
        mistakes: [{ value: c(ans * 10), msg: 'Check the decimal point: estimate ' + U.money(Math.round(cents / 100)) + ' × ' + f(kg) + '.' },
          { value: c(ans / 10), msg: 'Check the decimal point: estimate ' + U.money(Math.round(cents / 100)) + ' × ' + f(kg) + '.' }] }],
      success: U.money(cents / 100) + ' × ' + f(kg) + ' = ' + U.money(ans) + '.',
      hint: '<p>Cost = price × kilograms. Multiply as whole numbers, then count the decimal places. Estimate: about ' + U.money(Math.round(cents / 100)) + ' × ' + f(kg) + '.</p>',
      solution: U.steps([U.money(cents / 100) + ' × ' + f(kg), (cents / 10) + ' × ' + (kg * 10) + ' = ' + (cents / 10 * kg * 10) + ', with 2 decimal places', '= <strong>' + U.money(ans) + '</strong>'])
    });
  }

  function lastQ(name) {
    if (Math.random() < 0.6) {
      var b = U.pick([0.25, 0.5, 0.2, 0.4, 0.3, 0.75]), n = U.randInt(3, 12), A = c(b * n);
      var m = places(b) === 1 ? 10 : 100;
      return new U.Q({
        prompt: 'Each batch of popcorn uses ' + f(b) + ' kg of kernels. ' + name + ' has ' + f(A) + ' kg. How many batches can they make?',
        fields: [{ label: 'Batches', kind: 'num', answer: n,
          mistakes: [{ test: function (v) { return v < A; }, msg: 'Dividing by a number less than 1 gives a bigger answer.' }] }],
        success: f(A) + ' ÷ ' + f(b) + ' = ' + f(c(A * m)) + ' ÷ ' + f(c(b * m)) + ' = ' + n + ' batches.',
        hint: '<p>Divide: ' + f(A) + ' ÷ ' + f(b) + '. Multiply both numbers by ' + m + ' first.</p>',
        solution: U.steps([f(A) + ' ÷ ' + f(b), '= ' + f(c(A * m)) + ' ÷ ' + f(c(b * m)), '= <strong>' + n + ' batches</strong>'])
      });
    }
    var N = c(U.randInt(12, 95) / 10), m2 = U.pick([0.3, 0.5, 0.8, 0.25, 1.5, 2.4, 0.9]), op = U.pick(['×', '÷']);
    var bigger = op === '×' ? m2 > 1 : m2 < 1;
    var why = op === '×' ? (m2 < 1 ? '× a number less than 1 makes it smaller.' : '× a number more than 1 makes it bigger.')
      : (m2 < 1 ? '÷ a number less than 1 makes it bigger.' : '÷ a number more than 1 makes it smaller.');
    return new U.Q({
      prompt: 'Don’t calculate. Is ' + f(N) + ' ' + op + ' ' + f(m2) + ' bigger or smaller than ' + f(N) + '?',
      fields: [{ label: 'The answer is…', kind: 'choice', options: ['Bigger than ' + f(N), 'Smaller than ' + f(N)], answer: bigger ? 0 : 1,
        mistakes: [{ test: function () { return true; }, msg: 'Compare ' + f(m2) + ' with 1, and think about ' + (op === '×' ? 'multiplying' : 'dividing') + '.' }] }],
      success: why,
      hint: '<p>× a number less than 1 makes it smaller. ÷ a number less than 1 makes it bigger.</p>',
      solution: '<p>' + f(m2) + ' is ' + (m2 < 1 ? 'less' : 'more') + ' than 1, and ' + why + '</p>'
    });
  }

  var MAKERS = [
    function () { return powersQ(); },
    function (n) { return tenthsQ(n()); },
    function () { return multiplyQ(); },
    function () { return divideQ(); },
    function (n) { return moneyQ(n()); },
    function (n) { return lastQ(n()); }
  ];
  U.BANK.l7 = function (index, nextName) { return MAKERS[index](nextName); };
  U.BANK.l7.questions = MAKERS.length;
})();
