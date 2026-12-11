/*
 * Fund Tracker (Lesson 4: adding integers, B2.4)
 * Sana keeps track of the Grade 8 movie-night fund. Money in is positive, money out (or owed) is negative.
 * Key move: Same signs: add, keep the sign. Different signs: find the difference,
 * take the sign of the number farther from zero.
 * Traps from the lesson: (−9) + 4 is −5, not −13; group the positives and the negatives.
 */
(function () {
  'use strict';
  var U = window.U2, f = U.fmt, br = U.br;

  function sumText(nums) { return nums.map(function (n, i) { return i === 0 ? f(n) : br(n); }).join(' + '); }
  function hops(nums) { var out = [nums[0]], t = nums[0]; for (var i = 1; i < nums.length; i++) { t += nums[i]; out.push(t); } return out; }
  var RULE = '<p>Same signs: add, keep the sign. Different signs: find the difference, take the sign of the number farther from zero.</p>';

  function diffSignQ() {
    var a, b;
    do { a = U.randInt(2, 25); b = U.randInt(2, 25); } while (a === b);
    var nums = Math.random() < 0.5 ? [-a, b] : [a, -b], ans = nums[0] + nums[1];
    var far = Math.abs(nums[0]) > Math.abs(nums[1]) ? nums[0] : nums[1];
    return new U.Q({
      prompt: 'Add: ' + f(nums[0]) + ' + ' + br(nums[1]),
      fields: [{ label: 'Sum', kind: 'num', answer: ans,
        mistakes: [{ value: (far < 0 ? -1 : 1) * (a + b), msg: 'Different signs: don’t add the sizes. Find the difference: ' + Math.max(a, b) + ' − ' + Math.min(a, b) + '.' },
          { value: -ans, msg: 'Check the sign. ' + f(far) + ' is farther from zero, so the answer is ' + (far < 0 ? 'negative' : 'positive') + '.' }] }],
      success: 'Different signs: ' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(ans) + ', and ' + f(far) + ' is farther from zero, so ' + f(ans) + '.',
      hint: RULE + U.jumpLine(hops(nums)),
      solution: U.steps(['Different signs, so find the difference: ' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(ans),
        f(far) + ' is farther from zero, so the sign is ' + (far < 0 ? '−' : '+'), 'Answer: <strong>' + f(ans) + '</strong>'])
    });
  }

  function sameSignQ(name) {
    var a = U.randInt(3, 40), b = U.randInt(3, 40), ans = -(a + b);
    return new U.Q({
      prompt: 'The fund owes $' + a + ' for the projector. Then ' + name + ' finds a bill for $' + b + ' more in snack costs. Add: ' + f(-a) + ' + ' + br(-b) + '. What is the fund now?',
      fields: [{ label: 'Fund ($)', kind: 'num', answer: ans,
        mistakes: [{ value: a + b, msg: 'Same signs: add the sizes and KEEP the sign. Both are negative, so the answer is negative.' },
          { value: -Math.abs(a - b), msg: 'Same signs: add the sizes (' + a + ' + ' + b + '), don’t subtract them.' }] }],
      success: 'Same signs: ' + a + ' + ' + b + ' = ' + (a + b) + ', keep the − sign: ' + f(ans) + '. The fund owes $' + (a + b) + '.',
      hint: RULE + U.jumpLine(hops([-a, -b])),
      solution: U.steps(['Both negative: same signs', 'Add the sizes: ' + a + ' + ' + b + ' = ' + (a + b), 'Keep the sign: <strong>' + f(ans) + '</strong>'])
    });
  }

  function tempQ(name) {
    var t = -U.randInt(2, 15), r = U.randInt(5, 20), s = U.randInt(3, 15), ans = t + r - s;
    return new U.Q({
      prompt: 'On movie-night morning it is ' + f(t) + '°C at 7 a.m. By noon it warms up ' + r + ' degrees. By the time the movie starts, it drops ' + s + ' degrees. What is the temperature then?',
      fields: [{ label: 'Temperature', kind: 'num', answer: ans, suffix: '°C',
        mistakes: [{ value: t + r + s, msg: 'A drop is negative: add ' + br(-s) + '.' }, { value: -t + r - s, msg: 'It starts below zero: ' + f(t) + '.' }] }],
      success: sumText([t, r, -s]) + ' = ' + f(t + r) + ' + ' + br(-s) + ' = ' + f(ans) + '°C.',
      hint: '<p>Write it as a sum: warming up is positive, dropping is negative.</p><p class="flow">' + sumText([t, r, -s]) + '</p>' + U.jumpLine([t, t + r, ans]),
      solution: U.steps([sumText([t, r, -s]), '= ' + f(t + r) + ' + ' + br(-s), '= <strong>' + f(ans) + '°C</strong>'])
    });
  }

  function groupQ() {
    var nums;
    do {
      nums = U.shuffle([U.randInt(3, 20), U.randInt(3, 20), -U.randInt(3, 20), -U.randInt(3, 20)]);
    } while ((nums[0] > 0 && Math.random() < 0.5) || nums.reduce(function (s, n) { return s + n; }, 0) === 0);
    var pos = nums.filter(function (n) { return n > 0; }), neg = nums.filter(function (n) { return n < 0; });
    var P = pos.reduce(function (s, n) { return s + n; }, 0), N = neg.reduce(function (s, n) { return s + n; }, 0), ans = P + N;
    return new U.Q({
      prompt: 'Add: ' + sumText(nums),
      fields: [{ label: 'Sum', kind: 'num', answer: ans,
        mistakes: [{ value: P - N, msg: 'The negatives take away: ' + f(P) + ' + ' + br(N) + '.' }, { value: -ans, msg: 'Check the sign: which total is farther from zero, ' + f(P) + ' or ' + f(N) + '?' }] }],
      success: 'Positives: ' + pos.join(' + ') + ' = ' + P + '. Negatives: ' + neg.map(br).join(' + ') + ' = ' + f(N) + '. ' + P + ' + ' + br(N) + ' = ' + f(ans) + '.',
      hint: '<p>Group them: add the positives, add the negatives, then combine the two totals.</p>',
      solution: U.steps(['Positives: ' + pos.join(' + ') + ' = ' + P, 'Negatives: ' + neg.map(br).join(' + ') + ' = ' + f(N), P + ' + ' + br(N) + ' = <strong>' + f(ans) + '</strong>'])
    });
  }

  function weekQ() {
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], ch, run, low, lowDay;
    for (;;) {
      ch = days.map(function (d, i) { return i % 2 === 0 ? U.randInt(15, 55) : -U.randInt(20, 70); });
      run = []; var t = 0; low = Infinity;
      ch.forEach(function (c, i) { t += c; run.push(t); if (t < low) { low = t; lowDay = i; } });
      if (low < 0 && run[4] !== low && Math.abs(run[4]) <= 80) break;
    }
    return new U.Q({
      prompt: 'Sana tracks the movie-night fund for one week. It starts at $0. Money in is positive and money out is negative. Find the balance on Friday and the lowest balance of the week.',
      before: U.table(['Day', 'Change ($)'], days.map(function (d, i) { return [d, ch[i] > 0 ? '+' + ch[i] : f(ch[i])]; })),
      fields: [
        { label: 'Balance on Friday ($)', kind: 'num', answer: run[4],
          mistakes: [{ value: ch.reduce(function (s, c) { return s + Math.abs(c); }, 0), msg: 'Money out is negative: subtract it (add the negative).' }] },
        { label: 'Lowest balance ($)', kind: 'num', answer: low,
          mistakes: [{ value: Math.min.apply(null, ch), msg: 'That’s the biggest single change. Find the running balance after each day.' }] }
      ],
      success: 'Running balance: ' + run.map(function (r, i) { return days[i] + ' ' + f(r); }).join(', ') + '. Lowest: ' + f(low) + ' on ' + days[lowDay] + '.',
      hint: '<p>Keep a running balance: start at 0 and add each change, one day at a time. The lowest balance is the smallest running total.</p>',
      solution: U.steps(run.map(function (r, i) { return days[i] + ': ' + (i ? f(run[i - 1]) : '0') + ' + ' + br(ch[i]) + ' = ' + f(r); })
        .concat(['Friday: <strong>' + f(run[4]) + '</strong>. Lowest: <strong>' + f(low) + '</strong> (' + days[lowDay] + ')']))
    });
  }

  function subOrMistakeQ(name) {
    if (Math.random() < 0.5) {
      var d = -10 * U.randInt(6, 20), up = 5 * U.randInt(3, 12), down = 5 * U.randInt(2, 10);
      if (down === up) down += 5;
      var ans = d + up - down;
      return new U.Q({
        prompt: 'For the movie, a submarine is at ' + f(d) + ' m. It rises ' + up + ' m, then dives ' + down + ' m. Where is it now?',
        fields: [{ label: 'Depth', kind: 'num', answer: ans, suffix: 'm',
          mistakes: [{ value: d - up + down, msg: 'Rising is positive (+' + up + '), diving is negative (' + f(-down) + ').' }] }],
        success: sumText([d, up, -down]) + ' = ' + f(ans) + ' m.',
        hint: '<p>Up is positive, down is negative. Write it as a sum.</p>' + U.jumpLine([d, d + up, ans]),
        solution: U.steps([sumText([d, up, -down]), '= ' + f(d + up) + ' + ' + br(-down), '= <strong>' + f(ans) + ' m</strong>'])
      });
    }
    var a = U.randInt(5, 15), b;
    do { b = U.randInt(2, 12); } while (b === a);
    var right = -a + b;
    return new U.Q({
      prompt: name + ' says ' + f(-a) + ' + ' + b + ' = ' + f(-(a + b)) + '. That’s a mistake. What is the right sum?',
      fields: [{ label: 'Right sum', kind: 'num', answer: right,
        mistakes: [{ value: -(a + b), msg: 'That’s ' + name + '’s answer. Different signs means find the difference, not add.' }] }],
      success: name + ' added the sizes. Different signs: ' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(right) + ', sign of ' + (a > b ? f(-a) : b) + ': ' + f(right) + '.',
      hint: RULE + U.jumpLine([-a, right]),
      solution: U.steps(['Different signs: ' + Math.max(a, b) + ' − ' + Math.min(a, b) + ' = ' + Math.abs(right), (a > b ? f(-a) : String(b)) + ' is farther from zero', 'Answer: <strong>' + f(right) + '</strong>'])
    });
  }

  var MAKERS = [
    function () { return diffSignQ(); },
    function (n) { return sameSignQ(n()); },
    function (n) { return tempQ(n()); },
    function () { return groupQ(); },
    function () { return weekQ(); },
    function (n) { return subOrMistakeQ(n()); }
  ];
  U.BANK.l4 = function (index, nextName) { return MAKERS[index](nextName); };
  U.BANK.l4.questions = MAKERS.length;
})();
