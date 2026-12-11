/*
 * Rise and Drop (Lesson 5: subtracting integers, B2.4)
 * Key move: Subtracting a number is the same as adding its opposite.
 * Keep the first number. Change − to +. Change the sign of the second.
 * Change = final − start (a rise is positive, a drop is negative). The distance between two numbers is
 * the bigger one minus the smaller one.
 * Traps from the lesson: 4 − (−6) is 10, not −2; only the second number's sign changes.
 */
(function () {
  'use strict';
  var U = window.U2, f = U.fmt, br = U.br;

  function kcc(a, b) { return f(a) + ' − ' + br(b) + ' = ' + f(a) + ' + ' + br(-b); }
  var RULE = '<p>Keep the first number. Change − to +. Change the sign of the second. Then add.</p>';

  function minusNegQ() {
    var a = Math.random() < 0.5 ? U.randInt(2, 20) : -U.randInt(2, 20), b = -U.randInt(2, 20);
    if (a === b) b -= 1;
    var ans = a - b;
    return new U.Q({
      prompt: 'Subtract: ' + f(a) + ' − ' + br(b),
      fields: [{ label: 'Difference', kind: 'num', answer: ans,
        mistakes: [{ value: a + b, msg: 'Subtracting a negative is adding its opposite: − ' + br(b) + ' becomes + ' + f(-b) + '.' },
          { value: -ans, msg: 'Keep the first number’s sign. Change only the second.' }] }],
      success: kcc(a, b) + ' = ' + f(ans) + '.',
      hint: RULE + '<p class="flow">' + f(a) + ' − ' + br(b) + ' = ' + f(a) + ' + ?</p>',
      solution: U.steps([kcc(a, b), '= <strong>' + f(ans) + '</strong>'])
    });
  }

  function negMinusPosQ() {
    var a = -U.randInt(2, 25), b = U.randInt(2, 25), ans = a - b;
    return new U.Q({
      prompt: 'Subtract: ' + f(a) + ' − ' + b,
      fields: [{ label: 'Difference', kind: 'num', answer: ans,
        mistakes: [{ value: a + b, msg: 'Change − to + AND change the sign of ' + b + ': ' + f(a) + ' + ' + br(-b) + '.' },
          { value: -ans, msg: 'Both numbers end up negative, so the answer is negative.' }] }],
      success: kcc(a, b) + ' = ' + f(ans) + '. Same signs: add, keep the sign.',
      hint: RULE + U.jumpLine([a, ans]),
      solution: U.steps([kcc(a, b), 'Same signs: ' + Math.abs(a) + ' + ' + b + ' = ' + (Math.abs(a) + b) + ', keep the −', 'Answer: <strong>' + f(ans) + '</strong>'])
    });
  }

  function changeQ(name) {
    var s, e;
    do {
      s = U.randInt(-15, 12); e = U.randInt(-15, 12);
    } while (s === e || (s >= 0 && e >= 0) || Math.abs(e - s) < 4);
    var ans = e - s, rise = ans > 0;
    return new U.Q({
      prompt: 'Movie night is outside on the field. At 6 p.m. it is ' + f(s) + '°C. When the movie ends it is ' + f(e) + '°C. What is the change in temperature? (Use + for a rise and − for a drop.)',
      fields: [{ label: 'Change', kind: 'num', answer: ans, suffix: '°C',
        mistakes: [{ value: s - e, msg: 'Change = final − start: ' + f(e) + ' − ' + br(s) + '. Did it go up or down?' },
          { value: e + s, msg: 'Change = final − start, so subtract: ' + f(e) + ' − ' + br(s) + '.' }] }],
      success: f(e) + ' − ' + br(s) + ' = ' + f(e) + ' + ' + br(-s) + ' = ' + (rise ? '+' : '') + f(ans) + '°C, a ' + (rise ? 'rise' : 'drop') + ' of ' + Math.abs(ans) + ' degrees.',
      hint: '<p>Change = final − start. Then keep, change, change.</p>' + U.jumpLine([s, e]),
      solution: U.steps(['Change = final − start = ' + f(e) + ' − ' + br(s), '= ' + f(e) + ' + ' + br(-s), '= <strong>' + (rise ? '+' : '') + f(ans) + '°C</strong> (a ' + (rise ? 'rise' : 'drop') + ')'])
    });
  }

  function distanceQ(name) {
    var pickOne = U.randInt(0, 2), lo, hi, text;
    if (pickOne === 0) {
      lo = -U.randInt(5, 30); hi = U.randInt(3, 25);
      text = 'In the movie, a diver is at ' + f(lo) + ' m and a seabird flies at ' + hi + ' m above the water. How far apart are they?';
    } else if (pickOne === 1) {
      lo = -10 * U.randInt(15, 60); hi = 100 * U.randInt(40, 110);
      text = 'In the movie, a submarine is at ' + f(lo) + ' m and a plane flies at ' + hi + ' m. How far apart are they, up and down?';
    } else {
      lo = -86; hi = 5959;
      text = 'Death Valley is 86 m below sea level (' + f(lo) + ' m). Mount Logan, Canada’s highest mountain, is ' + hi + ' m. What is the difference in height?';
    }
    var ans = hi - lo;
    return new U.Q({
      prompt: text,
      fields: [{ label: 'Distance', kind: 'num', answer: ans, suffix: 'm',
        mistakes: [{ value: hi + lo, msg: 'Subtract: ' + hi + ' − ' + br(lo) + '. Subtracting a negative adds.' }, { value: lo - hi, msg: 'A distance is positive: bigger − smaller.' }] }],
      success: hi + ' − ' + br(lo) + ' = ' + hi + ' + ' + f(-lo) + ' = ' + ans + ' m.',
      hint: '<p>Distance between two numbers = bigger − smaller. Then keep, change, change.</p>',
      solution: U.steps([hi + ' − ' + br(lo), '= ' + hi + ' + ' + f(-lo), '= <strong>' + ans + ' m</strong>'])
    });
  }

  function mixedQ() {
    var a = U.nonZero(-12, 12), b = U.nonZero(-12, 12), c = -U.randInt(2, 12);
    var ans = a + b - c;
    return new U.Q({
      prompt: 'Simplify: ' + f(a) + ' + ' + br(b) + ' − ' + br(c),
      fields: [{ label: 'Answer', kind: 'num', answer: ans,
        mistakes: [{ value: a + b + c, msg: '− ' + br(c) + ' becomes + ' + f(-c) + '.' }] }],
      success: f(a) + ' + ' + br(b) + ' + ' + f(-c) + ' = ' + f(ans) + '.',
      hint: '<p>Change the subtraction first: − ' + br(c) + ' is + ' + f(-c) + '. Then add left to right.</p>',
      solution: U.steps([f(a) + ' + ' + br(b) + ' − ' + br(c), '= ' + f(a) + ' + ' + br(b) + ' + ' + f(-c), '= ' + f(a + b) + ' + ' + f(-c), '= <strong>' + f(ans) + '</strong>'])
    });
  }

  function mistakeQ(name) {
    var useNeg = Math.random() < 0.5, a, b, bad;
    if (useNeg) { // like (−4) − (−9): the student writes −13
      a = -U.randInt(2, 12); do { b = -U.randInt(2, 15); } while (b === a); bad = a + b;
    } else {      // like 4 − (−6): the student writes −2
      a = U.randInt(2, 12); do { b = -U.randInt(2, 15); } while (-b === a); bad = a + b;
    }
    var right = a - b;
    return new U.Q({
      prompt: name + ' says ' + f(a) + ' − ' + br(b) + ' = ' + f(bad) + '. That’s a mistake. What is the right answer?',
      fields: [{ label: 'Right answer', kind: 'num', answer: right,
        mistakes: [{ value: bad, msg: 'That’s ' + name + '’s answer. They didn’t change the sign of the second number.' }] }],
      success: name + ' forgot to change the sign. ' + kcc(a, b) + ' = ' + f(right) + '.',
      hint: RULE,
      solution: U.steps([kcc(a, b), '= <strong>' + f(right) + '</strong>'])
    });
  }

  var MAKERS = [
    function () { return minusNegQ(); },
    function () { return negMinusPosQ(); },
    function (n) { return changeQ(n()); },
    function (n) { return distanceQ(n()); },
    function () { return mixedQ(); },
    function (n) { return mistakeQ(n()); }
  ];
  U.BANK.l5 = function (index, nextName) { return MAKERS[index](nextName); };
  U.BANK.l5.questions = MAKERS.length;
})();
