/*
 * Boss rounds. Each one mixes questions from the lesson games, plus "Which operation?" questions
 * (read the story, pick the operation). Load the lesson files a boss uses before this file.
 *
 * Intermission Boss: mid-unit review after Lesson 4 (fractions and adding integers).
 * Premiere Boss: unit review after Lesson 8, mixed like the Unit 2 test, ending with a
 * movie-night fund question like the test's last question.
 */
(function () {
  'use strict';
  var U = window.U2, f = U.fmt, F = U.F;

  function proper(d) {
    for (;;) { var a = U.randInt(1, d - 1); if (U.gcd(a, d) === 1) return F(a, d); }
  }
  function mixed() { return U.fMix(U.fadd(F(U.randInt(1, 4)), proper(U.pick([2, 3, 4, 8])))); }

  var SCENES = {
    'Add': [
      function () { return 'Sana mixes ' + U.fImp(proper(U.pick([3, 4]))) + ' cup of raisins with ' + U.fImp(proper(U.pick([2, 6, 8]))) + ' cup of nuts. How much trail mix is there in all?'; },
      function () { return 'The movie-night fund is at ' + f(-U.randInt(10, 40)) + ' dollars. Then $' + U.randInt(20, 60) + ' comes in from ticket sales. What is the fund now?'; },
      function () { return 'It is ' + f(-U.randInt(3, 12)) + '°C at dawn, then it warms up ' + U.randInt(4, 15) + ' degrees. What is the temperature?'; }
    ],
    'Subtract': [
      function () { return 'It was ' + f(-U.randInt(2, 10)) + '°C at 6 a.m. and ' + U.randInt(1, 9) + '°C at noon. What was the change in temperature?'; },
      function () { return 'A ribbon is ' + mixed() + ' m long. Sana cuts off ' + U.fImp(proper(U.pick([2, 3, 4]))) + ' m. How much ribbon is left?'; },
      function () { return 'A diver is at ' + f(-U.randInt(5, 30)) + ' m and a seabird is at ' + U.randInt(3, 20) + ' m. How far apart are they?'; }
    ],
    'Multiply': [
      function () { return 'The recipe needs ' + U.fImp(proper(U.pick([3, 4]))) + ' cup of sugar. Sana makes ' + U.fImp(proper(U.pick([2, 3]))) + ' of the recipe. How much sugar?'; },
      function () { return 'Kernels cost $' + (U.randInt(25, 45) / 10).toFixed(2) + ' per kilogram. Sana buys ' + U.pick(['1.5', '2.5', '0.5']) + ' kg. What does it cost?'; },
      function () { return 'Mira climbs down ' + U.randInt(2, 9) + ' m every minute for ' + U.randInt(3, 9) + ' minutes. What is her change in height?'; }
    ],
    'Divide': [
      function () { return 'How many ' + U.fImp(proper(U.pick([4, 8]))) + ' m pieces can Sana cut from ' + U.randInt(2, 6) + ' m of ribbon?'; },
      function () { return 'Each batch of popcorn uses ' + U.pick(['0.25', '0.5', '0.2']) + ' kg of kernels. How many batches from ' + U.pick(['1.5', '2', '3']) + ' kg?'; },
      function () { return 'Four friends share a $' + (4 * U.randInt(40, 120) / 10).toFixed(2) + ' pizza bill equally. How much does each pay?'; }
    ]
  };

  function opQ() {
    var op = U.pick(U.OPS);
    var scene = U.pick(SCENES[op])();
    var opts = U.OPS.slice();
    return new U.Q({
      prompt: 'Which operation? Read the story, then pick the operation you’d use. (You don’t need to solve it.)',
      before: '<p class="scene">' + scene + '</p>',
      fields: [{ label: 'Operation', kind: 'choice', options: opts, answer: opts.indexOf(op),
        mistakes: [{ test: function () { return true; }, msg: 'Look for the key words: ' + U.OP_CLUES[op] + '.' }] }],
      success: U.OP_CLUES[op] + '.',
      hint: '<p>Find the key words in the story:</p><ul>' +
        U.OPS.map(function (t) { return '<li><strong>' + t + ':</strong> ' + U.OP_CLUES[t] + '</li>'; }).join('') + '</ul>',
      solution: '<p><strong>' + op + '</strong>: ' + U.OP_CLUES[op] + '.</p>'
    });
  }

  /** Like the test's last question: the fund starts in debt, sells tickets, then spends a fraction. */
  function fundBossQ(name) {
    var D, n, p, b, a, bal, left, spend;
    for (;;) {
      D = 5 * U.randInt(3, 12); n = 4 * U.randInt(5, 15); p = U.pick([1.25, 1.5, 1.75, 2.25, 2.5, 2.75]);
      b = U.pick([3, 4, 5]); a = U.randInt(1, b - 1);
      bal = U.clean(-D + n * p);
      if (bal <= 0 || bal % b !== 0 || bal > 150) continue;
      spend = bal * a / b; left = bal - spend;
      break;
    }
    var screen = left + U.pick([-15, -10, -5, 5, 10, 15]);
    if (screen <= 0) screen = left + 10;
    var enough = left >= screen;
    return new U.Q({
      prompt: 'Boss question! The movie-night fund starts at ' + f(-D) + ' dollars (it owes $' + D + ' for the projector). ' + name + ' sells ' + n + ' tickets at ' + U.money(p) + ' each. Then the class spends ' + U.fImp(F(a, b)) + ' of the money on snacks. The screen rental costs $' + screen + '.',
      fields: [
        { label: 'Fund after tickets ($)', kind: 'num', answer: bal,
          mistakes: [{ value: U.clean(D + n * p), msg: 'The fund starts at ' + f(-D) + ': ' + f(-D) + ' + ' + n + ' × ' + f(p) + '.' },
            { value: U.clean((-D + n) * p), msg: 'Multiply first: ' + n + ' × ' + f(p) + ', then add ' + f(-D) + '.' }] },
        { label: 'Money left after snacks ($)', kind: 'num', answer: left,
          mistakes: [{ value: spend, msg: 'That’s what they SPEND. Subtract it from ' + f(bal) + '.' }] },
        { label: 'Enough for the screen?', kind: 'choice', options: ['Yes', 'No'], answer: enough ? 0 : 1 }
      ],
      success: f(-D) + ' + ' + n + ' × ' + f(p) + ' = ' + f(-D) + ' + ' + f(n * p) + ' = $' + f(bal) + '. ' + U.fImp(F(a, b)) + ' of ' + f(bal) + ' = $' + f(spend) + ', so $' + f(left) + ' is left: ' + (enough ? 'enough' : 'not enough') + ' for the $' + screen + ' screen.',
      hint: '<p>Order of operations: multiply first, then add the starting ' + f(-D) + '. Then find ' + U.fImp(F(a, b)) + ' of the fund (÷ ' + b + ', × ' + a + ') and subtract it.</p>',
      solution: U.steps([f(-D) + ' + ' + n + ' × ' + f(p) + ' = ' + f(-D) + ' + ' + f(n * p) + ' = <strong>$' + f(bal) + '</strong>',
        U.fImp(F(a, b)) + ' of ' + f(bal) + ' = ' + f(bal) + ' ÷ ' + b + ' × ' + a + ' = $' + f(spend) + ' spent',
        f(bal) + ' − ' + f(spend) + ' = <strong>$' + f(left) + ' left</strong>',
        '$' + f(left) + (enough ? ' ≥ ' : ' < ') + '$' + screen + ': <strong>' + (enough ? 'Yes' : 'No') + '</strong>'])
    });
  }

  function from(bank, idxs) { return function (nextName) { return U.BANK[bank](U.pick(idxs), nextName); }; }

  var INTERMISSION = [
    from('l1', [1, 3, 4]),
    from('l2', [0, 2, 3, 5]),
    from('l3', [2, 3, 5]),
    function () { return opQ(); },
    from('l4', [0, 1, 3]),
    from('l4', [2, 4, 5])
  ];
  var PREMIERE = [
    from('l1', [1, 2, 4]),
    from('l2', [1, 3]),
    from('l3', [2, 3, 5]),
    from('l4', [0, 3, 5]),
    from('l5', [0, 1, 5]),
    function () { return opQ(); },
    from('l6', [0, 1, 2]),
    from('l7', [2, 3]),
    from('l8', [0, 1, 2]),
    function (nextName) { return fundBossQ(nextName()); }
  ];

  U.BANK.intermission = function (index, nextName) { return INTERMISSION[index](nextName); };
  U.BANK.intermission.questions = INTERMISSION.length;
  U.BANK.premiere = function (index, nextName) { return PREMIERE[index](nextName); };
  U.BANK.premiere.questions = PREMIERE.length;
  U.opQ = opQ;
  U.fundBossQ = fundBossQ;
})();
