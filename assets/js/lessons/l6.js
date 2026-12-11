/*
 * Mira's Climb (Lesson 6: multiplying and dividing integers, B2.7)
 * Mira is a mountain guide. Base camp is 0 m, up is positive, down is negative.
 * Her helmet camera can rewind: time in the past is negative.
 * Key move: Same signs give a positive; different signs give a negative (for × and ÷).
 * Count the negatives: an even number of negatives gives a positive, an odd number gives a negative.
 * Traps from the lesson: the sign rule is not for + and −; 0 ÷ (−5) = 0; you can never divide by 0;
 * find the size first, then the sign.
 */
(function () {
  'use strict';
  var U = window.U2, f = U.fmt, br = U.br;

  var RULE = '<p>Same signs give a positive. Different signs give a negative. Find the size first, then the sign.</p>';
  function signWord(n) { return n > 0 ? 'positive' : 'negative'; }

  function mulQ() {
    var a = U.randInt(2, 12), b = U.randInt(2, 12), sa = U.pick([1, -1]), sb = sa > 0 ? -1 : U.pick([1, -1]);
    var x = sa * a, y = sb * b, ans = x * y;
    return new U.Q({
      prompt: 'Multiply: ' + br(x) + ' × ' + br(y),
      fields: [{ label: 'Product', kind: 'num', answer: ans,
        mistakes: [{ value: -ans, msg: (sa === sb ? 'Same signs give a positive.' : 'Different signs give a negative.') }] }],
      success: 'Size: ' + a + ' × ' + b + ' = ' + (a * b) + '. ' + (sa === sb ? 'Same signs: positive.' : 'Different signs: negative.') + ' So ' + f(ans) + '.',
      hint: RULE,
      solution: U.steps(['Size: ' + a + ' × ' + b + ' = ' + (a * b), 'Signs: ' + (sa === sb ? 'same, so positive' : 'different, so negative'), 'Answer: <strong>' + f(ans) + '</strong>'])
    });
  }

  function divQ() {
    var q = U.randInt(2, 12), b = U.randInt(2, 12), sq = U.pick([1, -1]), sb = U.pick([1, -1]);
    if (sq > 0 && sb > 0) sb = -1;
    var y = sb * b, ans = sq * q, x = ans * y;
    return new U.Q({
      prompt: 'Divide: ' + br(x) + ' ÷ ' + br(y),
      fields: [{ label: 'Quotient', kind: 'num', answer: ans,
        mistakes: [{ value: -ans, msg: (x * y > 0 ? 'Same signs give a positive.' : 'Different signs give a negative.') + ' The rule is the same for ÷ as for ×.' }] }],
      success: Math.abs(x) + ' ÷ ' + b + ' = ' + q + ', and ' + (x * y > 0 ? 'same signs give a positive' : 'different signs give a negative') + ': ' + f(ans) + '. Check: ' + br(ans) + ' × ' + br(y) + ' = ' + f(x) + '.',
      hint: RULE + '<p>Division undoes multiplication: what times ' + br(y) + ' gives ' + f(x) + '?</p>',
      solution: U.steps(['Size: ' + Math.abs(x) + ' ÷ ' + b + ' = ' + q, 'Signs: ' + (x * y > 0 ? 'same, so positive' : 'different, so negative'), 'Answer: <strong>' + f(ans) + '</strong> (check: ' + br(ans) + ' × ' + br(y) + ' = ' + f(x) + ')'])
    });
  }

  function countQ(name) {
    var k = U.randInt(3, 4), nums = [], neg = 0;
    for (var i = 0; i < k; i++) {
      var v = U.randInt(2, k === 4 ? 4 : 6) * (Math.random() < 0.6 ? -1 : 1);
      if (v < 0) neg++;
      nums.push(v);
    }
    if (neg === 0) { nums[0] = -nums[0]; neg = 1; }
    var ans = nums.reduce(function (p, n) { return p * n; }, 1), size = Math.abs(ans);
    return new U.Q({
      prompt: 'Multiply: ' + nums.map(function (n) { return '(' + f(n) + ')'; }).join(''),
      fields: [{ label: 'Product', kind: 'num', answer: ans,
        mistakes: [{ value: -ans, msg: 'Count the negatives: there ' + (neg === 1 ? 'is 1' : 'are ' + neg) + '. ' + (neg % 2 ? 'An odd number of negatives gives a negative.' : 'An even number of negatives gives a positive.') }] }],
      success: 'Size: ' + nums.map(Math.abs).join(' × ') + ' = ' + size + '. ' + neg + ' negative' + (neg > 1 ? 's' : '') + ' (' + (neg % 2 ? 'odd' : 'even') + '), so ' + f(ans) + '.',
      hint: '<p>Multiply the sizes first. Then count the negatives: even gives positive, odd gives negative.</p>',
      solution: U.steps(['Size: ' + nums.map(Math.abs).join(' × ') + ' = ' + size, 'Negatives: ' + neg + ' (' + (neg % 2 ? 'odd, so negative' : 'even, so positive') + ')', 'Answer: <strong>' + f(ans) + '</strong>'])
    });
  }

  function miraQ() {
    var rate = U.randInt(2, 9) * U.pick([1, -1]), t = U.randInt(2, 8) * U.pick([1, -1]), ans = rate * t;
    var moving = rate > 0 ? 'climbing up ' + rate + ' m every minute' : 'climbing down ' + Math.abs(rate) + ' m every minute';
    var when = t > 0 ? 'Where will she be in ' + t + ' minutes?' : 'Her helmet camera rewinds ' + Math.abs(t) + ' minutes. Where was she then?';
    return new U.Q({
      prompt: 'Mira the mountain guide is at base camp (0 m) right now. Up is positive and down is negative. She has been ' + moving + '. ' + when,
      fields: [{ label: 'Height', kind: 'num', answer: ans, suffix: 'm',
        mistakes: [{ value: -ans, msg: 'Use the signs: the rate is ' + f(rate) + ' m per minute and the time is ' + f(t) + ' minutes (' + (t < 0 ? 'the past is negative' : 'the future is positive') + ').' }] }],
      success: br(rate) + ' × ' + br(t) + ' = ' + f(ans) + ' m: ' + (ans > 0 ? Math.abs(ans) + ' m above base camp.' : Math.abs(ans) + ' m below base camp.'),
      hint: '<p>Height = rate × time. Down is negative. ' + (t < 0 ? 'Rewinding is going back in time, so the time is negative: ' + f(t) + '.' : 'The future is positive.') + '</p>' + RULE,
      solution: U.steps(['Rate: ' + f(rate) + ' m per minute. Time: ' + f(t) + ' minutes', br(rate) + ' × ' + br(t) + ' = ' + f(ans), 'Answer: <strong>' + f(ans) + ' m</strong> (' + (ans > 0 ? 'above' : 'below') + ' base camp)'])
    });
  }

  function missingQ() {
    var a = U.nonZero(-9, 9), b = U.nonZero(-9, 9);
    while (Math.abs(a) < 2) a = U.nonZero(-9, 9);
    while (Math.abs(b) < 2) b = U.nonZero(-9, 9);
    var p = a * b, divForm = Math.random() < 0.5;
    var prompt = divForm ? '? ÷ ' + br(a) + ' = ' + f(b) + '. What is the missing number?' : br(a) + ' × ? = ' + f(p) + '. What is the missing number?';
    var ans = divForm ? p : b;
    return new U.Q({
      prompt: prompt,
      fields: [{ label: 'Missing number', kind: 'num', answer: ans,
        mistakes: [{ value: -ans, msg: 'Check the sign by putting your number back in.' }] }],
      success: divForm ? f(p) + ' ÷ ' + br(a) + ' = ' + f(b) + ', because ' + br(b) + ' × ' + br(a) + ' = ' + f(p) + '.' : br(a) + ' × ' + br(b) + ' = ' + f(p) + '.',
      hint: divForm ? '<p>Division undoes multiplication: the missing number is ' + br(b) + ' × ' + br(a) + '.</p>' : '<p>Division undoes multiplication: the missing number is ' + f(p) + ' ÷ ' + br(a) + '.</p>',
      solution: U.steps([divForm ? '? = ' + br(b) + ' × ' + br(a) : '? = ' + f(p) + ' ÷ ' + br(a), '= <strong>' + f(ans) + '</strong>'])
    });
  }

  function lastQ(name) {
    var kind = U.randInt(0, 2);
    if (kind === 0) {
      var a = U.randInt(2, 6), b = -U.randInt(2, 9), c = U.randInt(2, 5), d = U.nonZero(-6, 6), ans = a * b + c * d;
      return new U.Q({
        prompt: 'Mira leads two groups. ' + a + ' hikers each go down ' + Math.abs(b) + ' m, and ' + c + ' hikers each go ' + (d > 0 ? 'up ' + d : 'down ' + Math.abs(d)) + ' m. Find ' + a + ' × ' + br(b) + ' + ' + c + ' × ' + br(d) + ', the total change for all the hikers.',
        fields: [{ label: 'Total', kind: 'num', answer: ans, suffix: 'm',
          mistakes: [{ value: (a * b + c) * d, msg: 'Multiply both parts first, then add.' }] }],
        success: a + ' × ' + br(b) + ' = ' + f(a * b) + ' and ' + c + ' × ' + br(d) + ' = ' + f(c * d) + ', so ' + f(a * b) + ' + ' + br(c * d) + ' = ' + f(ans) + ' m.',
        hint: '<p>Do each multiplication first, then add the two parts.</p>',
        solution: U.steps([a + ' × ' + br(b) + ' = ' + f(a * b), c + ' × ' + br(d) + ' = ' + f(c * d), f(a * b) + ' + ' + br(c * d) + ' = <strong>' + f(ans) + ' m</strong>'])
      });
    }
    if (kind === 1) {
      var n = U.randInt(3, 9), pos = U.randInt(0, 3);
      var neg = n, answer = neg % 2 ? 1 : 0;
      return new U.Q({
        prompt: name + ' multiplies ' + n + ' negative numbers and ' + pos + ' positive number' + (pos === 1 ? '' : 's') + '. None of them is 0. Is the product positive or negative?',
        fields: [{ label: 'The product is…', kind: 'choice', options: ['Positive', 'Negative'], answer: answer,
          mistakes: [{ test: function () { return true; }, msg: 'Only the negatives change the sign. Is ' + n + ' even or odd?' }] }],
        success: n + ' negatives is ' + (n % 2 ? 'odd, so the product is negative.' : 'even, so the product is positive.'),
        hint: '<p>Count the negatives. Each pair of negatives makes a positive. Even: positive. Odd: negative.</p>',
        solution: '<p>' + n + ' is ' + (n % 2 ? 'odd' : 'even') + ', so the product is <strong>' + (n % 2 ? 'negative' : 'positive') + '</strong>. The positives don’t change the sign.</p>'
      });
    }
    var z = -U.randInt(2, 12);
    return new U.Q({
      prompt: 'Divide: 0 ÷ ' + br(z),
      fields: [{ label: 'Quotient', kind: 'num', answer: 0,
        mistakes: [{ value: z, msg: 'Zero shared into any number of groups is still zero.' }] }],
      success: '0 ÷ ' + br(z) + ' = 0, because 0 × ' + br(z) + ' = 0. (But you can never divide BY 0.)',
      hint: '<p>What times ' + br(z) + ' gives 0?</p>',
      solution: U.steps(['? × ' + br(z) + ' = 0', 'So 0 ÷ ' + br(z) + ' = <strong>0</strong>. Zero is neither positive nor negative.'])
    });
  }

  var MAKERS = [
    function () { return mulQ(); },
    function () { return divQ(); },
    function (n) { return countQ(n()); },
    function () { return miraQ(); },
    function () { return missingQ(); },
    function (n) { return lastQ(n()); }
  ];
  U.BANK.l6 = function (index, nextName) { return MAKERS[index](nextName); };
  U.BANK.l6.questions = MAKERS.length;
})();
