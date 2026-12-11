/*
 * Shared code for every game at Sana's Movie Night (Grade 8 Unit 2).
 * - Random helpers and a rotating name list.
 * - Exact fractions: add, subtract, multiply, divide, lowest terms, mixed numbers.
 * - Answer checking for numbers, fractions (in lowest terms) and choices.
 * - A number line picture for integer hints.
 * - Progress saved in localStorage on this device only.
 * - A round engine: instant feedback, a hint after one wrong try,
 *   the worked solution after a second wrong try.
 */
(function () {
  'use strict';

  // ---------- Names ----------
  var NAMES = [
    'Amara', 'Priya', 'Mateo', 'Aiyana', 'Kenji', 'Fatima', 'Noah', 'Leila',
    'Diego', 'Mei', 'Omar', 'Sofia', 'Arjun', 'Chloé', 'Kwame', 'Ana',
    'Hiro', 'Nadia', 'Elena', 'Tariq', 'Grace', 'Samir', 'Yusuf', 'Maya',
    'Ravi', 'Isabelle', 'Dev', 'Zainab', 'Lucas', 'Talia', 'Jonah', 'Ayesha',
    'Felix', 'Lina', 'Owen', 'Esi', 'Gabriel', 'Calla', 'Riya', 'Wei'
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function pick(arr) { return arr[randInt(0, arr.length - 1)]; }
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = randInt(0, i);
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  /** Returns a function that hands out names with no repeats until the list runs out. */
  function namePicker() {
    var queue = [];
    return function () {
      if (!queue.length) queue = shuffle(NAMES);
      return queue.pop();
    };
  }
  /** A random whole number that isn't 0. */
  function nonZero(min, max) {
    for (;;) { var n = randInt(min, max); if (n) return n; }
  }

  // ---------- Numbers ----------
  /** Rounds away floating-point noise (0.1 + 0.2 → 0.3) without rounding real digits. */
  function clean(n) { return parseFloat(n.toFixed(9)); }

  /** A number for display, with a real minus sign: −3, 0.75, 12. */
  function fmt(n) {
    var s = String(clean(n));
    return s.charAt(0) === '-' ? '−' + s.slice(1) : s;
  }
  /** A number in brackets when it's negative: (−4). */
  function br(n) { return n < 0 ? '(' + fmt(n) + ')' : fmt(n); }
  /** Money with two decimals: $9.50. Negative money shows as −$12.00. */
  function money(n) {
    var v = clean(n);
    return (v < 0 ? '−' : '') + '$' + Math.abs(v).toFixed(2);
  }

  /** Common typing fixes: real minus signs, spaces. */
  function tidy(raw) {
    return String(raw == null ? '' : raw).toLowerCase()
      .replace(/[−–—]/g, '-').replace(/[⁄∕]/g, '/')
      .trim();
  }

  /**
   * Turns what a student typed into a number, or null if it isn't one.
   * Accepts: 12  −3  0.5  .5  1,5 (decimal comma)  7/2  3 1/2  $9.50  x = 5
   */
  function parseNum(raw) {
    var s = tidy(raw);
    if (!s) return null;
    s = s.replace(/^[a-z]+\s*=\s*/, '');                 // "x = 5" → "5"
    s = s.replace(/^(-?)\s*\$/, '$1');                    // $9.50, −$4
    var mixed = /^(-?)(\d+)\s+(\d+)\/(\d+)$/.exec(s);    // 3 1/2
    if (mixed) return +mixed[4] === 0 ? null : (mixed[1] ? -1 : 1) * (+mixed[2] + mixed[3] / mixed[4]);
    s = s.replace(/\s+/g, '');
    s = s.replace(/^(-?\d+),(\d{1,2})$/, '$1.$2');       // 1,5 → 1.5
    s = s.replace(/,(?=\d{3}(?:\D|$))/g, '');            // 1,200 → 1200
    var f = /^(-?)(\d+\.?\d*|\.\d+)\/(\d+\.?\d*)$/.exec(s);
    if (f) return +f[3] === 0 ? null : (f[1] ? -1 : 1) * (f[2] / f[3]);
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return null;
    return parseFloat(s);
  }

  /** Exact match (with a tiny floating-point tolerance), so 9 and 9.0 are the same. */
  function same(a, b) {
    return a != null && b != null && Math.abs(a - b) < 1e-6;
  }

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); return b ? gcd(b, a % b) : a; }
  function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }

  // ---------- Exact fractions ----------
  /** A fraction in lowest terms with a positive denominator: F(6, 8) → { n: 3, d: 4 }. */
  function F(n, d) {
    if (d == null) d = 1;
    if (d === 0) throw new Error('denominator 0');
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  /** A mixed number as a fraction: mixedF(2, 1, 4) → 9/4. Use a negative whole for a negative number. */
  function mixedF(w, a, b) { return F((Math.abs(w) * b + a) * (w < 0 ? -1 : 1), b); }
  function fadd(x, y) { return F(x.n * y.d + y.n * x.d, x.d * y.d); }
  function fsub(x, y) { return F(x.n * y.d - y.n * x.d, x.d * y.d); }
  function fmul(x, y) { return F(x.n * y.n, x.d * y.d); }
  function fdiv(x, y) { return F(x.n * y.d, x.d * y.n); }
  function fval(x) { return x.n / x.d; }
  function feq(x, y) { return x.n * y.d === y.n * x.d; }
  function isWhole(x) { return x.d === 1; }

  /** Improper form, as typed: 17/12, −5/6, 3. */
  function fImp(x) {
    var sign = x.n < 0 ? '−' : '';
    return sign + (x.d === 1 ? Math.abs(x.n) : Math.abs(x.n) + '/' + x.d);
  }
  /** Mixed form: 1 5/12, −2 7/12, 3/4, 6. */
  function fMix(x) {
    var sign = x.n < 0 ? '−' : '', a = Math.abs(x.n);
    if (x.d === 1) return sign + a;
    var w = Math.floor(a / x.d), r = a % x.d;
    return sign + (w ? w + ' ' : '') + r + '/' + x.d;
  }
  /** Both forms when they differ: "17/12 = 1 5/12". */
  function fBoth(x) {
    return Math.abs(x.n) > x.d && x.d !== 1 ? fImp(x) + ' = ' + fMix(x) : fMix(x);
  }
  /** A fraction with its own numerator and denominator, not reduced: "8/12". */
  function raw(n, d) { return (n < 0 ? '−' : '') + Math.abs(n) + '/' + d; }

  /**
   * Reads a typed fraction: 5/6, 17/12, 1 5/12, −2 7/12, 6.
   * Returns { n, d, lowest } (n/d already reduced, lowest = typed in lowest terms),
   * { decimal: true, value } for a decimal, or null.
   */
  function parseFrac(input) {
    var s = tidy(input).replace(/^[a-z]+\s*=\s*/, '');
    if (!s) return null;
    var m = /^(-?)\s*(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (m) {
      var w = +m[2], a = +m[3], b = +m[4];
      if (!b) return null;
      var fr = F((w * b + a) * (m[1] ? -1 : 1), b);
      fr.lowest = a > 0 && a < b && gcd(a, b) === 1;
      return fr;
    }
    m = /^(-?)\s*(\d+)\s*\/\s*(\d+)$/.exec(s);
    if (m) {
      if (!+m[3]) return null;
      var f2 = F(+m[2] * (m[1] ? -1 : 1), +m[3]);
      f2.lowest = gcd(+m[2], +m[3]) === 1 && +m[2] !== 0;
      return f2;
    }
    m = /^(-?)\s*(\d+)$/.exec(s);
    if (m) { var f3 = F(+m[2] * (m[1] ? -1 : 1), 1); f3.lowest = true; return f3; }
    var v = parseNum(s);
    return v === null ? null : { decimal: true, value: v };
  }

  // ---------- Progress (this device only) ----------
  var KEY = 'sanas-movie-night-u2-progress';
  function loadProgress() {
    try {
      var data = JSON.parse(window.localStorage.getItem(KEY));
      return data && typeof data === 'object' ? data : {};
    } catch (e) {
      return {};
    }
  }
  function saveResult(gameId, stars) {
    var data = loadProgress();
    var prev = data[gameId] || {};
    data[gameId] = {
      done: true,
      best: Math.max(prev.best || 0, stars),
      plays: (prev.plays || 0) + 1
    };
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { /* storage blocked: still playable */ }
    return data[gameId];
  }
  function resetProgress() {
    try { window.localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  }

  // ---------- Small DOM helpers ----------
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function starsText(n, max) {
    var s = '';
    for (var i = 0; i < max; i++) s += i < n ? '★' : '☆';
    return s;
  }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function disableAll(root) {
    Array.prototype.forEach.call(root.querySelectorAll('input, button, select'), function (e) { e.disabled = true; });
  }
  /** Shows ✓ or ✗ on an input and its mark span (if it has one). */
  function markInput(input, ok) {
    input.classList.toggle('right', ok);
    input.classList.toggle('wrong', !ok);
    var mark = input.id && document.getElementById('mark-' + input.id);
    if (mark) {
      mark.textContent = ok ? '✓ Right' : '✗ Check this one';
      mark.className = 'mark ' + (ok ? 'right' : 'wrong');
    }
  }

  // ---------- Pictures used in questions and hints ----------
  /** A table: heads = ['Day', 'Change'], rows = [['Mon', '+45'], …]. Cells can be HTML. */
  function table(heads, rows) {
    var html = '<table class="ratio-table"><thead><tr>' +
      heads.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr>' + r.map(function (c, j) { return j === 0 ? '<th scope="row">' + c + '</th>' : '<td>' + c + '</td>'; }).join('') + '</tr>';
    });
    return html + '</tbody></table>';
  }

  /**
   * An integer number line with jumps, for hints: hops = [start, after jump 1, after jump 2, …].
   * Positive is to the right, negative to the left. The line fits the numbers used.
   */
  function jumpLine(hops) {
    var lo = Math.min.apply(null, hops.concat([0])), hi = Math.max.apply(null, hops.concat([0]));
    var span = hi - lo || 1, step = span <= 20 ? 1 : span <= 50 ? 5 : span <= 100 ? 10 : span <= 250 ? 25 : Math.pow(10, Math.ceil(Math.log10(span / 10)));
    lo = Math.floor(lo / step) * step - step; hi = Math.ceil(hi / step) * step + step;
    var L = 20, R = 340, Y = 70;
    function X(v) { return +(L + 10 + ((v - lo) / (hi - lo)) * (R - L - 20)).toFixed(1); }
    var s = '<line class="nl-axis" x1="' + L + '" y1="' + Y + '" x2="' + R + '" y2="' + Y + '"/>' +
      '<path class="nl-axis-head" d="M' + R + ' ' + Y + ' l-9 -6 v12 z"/><path class="nl-axis-head" d="M' + L + ' ' + Y + ' l9 -6 v12 z"/>';
    var every = (hi - lo) / step > 12 ? 2 : 1;
    for (var v = lo, k = 0; v <= hi; v += step, k++) {
      s += '<line class="dnl-tick" x1="' + X(v) + '" y1="' + (Y - 6) + '" x2="' + X(v) + '" y2="' + (Y + 6) + '"/>';
      if (k % every === 0 || v === 0) s += '<text class="dnl-text' + (v === 0 ? ' zero' : '') + '" x="' + X(v) + '" y="' + (Y + 26) + '" text-anchor="middle">' + fmt(v) + '</text>';
    }
    for (var i = 1; i < hops.length; i++) {
      var a = X(hops[i - 1]), b = X(hops[i]), lift = 14 + 8 * ((i - 1) % 3), mid = (a + b) / 2;
      var d = hops[i] - hops[i - 1];
      s += '<path class="jump ' + (d < 0 ? 'down' : 'up') + '" d="M' + a + ' ' + (Y - 4) + ' Q' + mid + ' ' + (Y - 4 - 2 * lift) + ' ' + b + ' ' + (Y - 4) + '"/>' +
        '<text class="jump-label" x="' + mid + '" y="' + (Y - 8 - lift) + '" text-anchor="middle">' + (d < 0 ? fmt(d) : '+' + fmt(d)) + '</text>';
    }
    s += '<circle class="nl-dot closed" cx="' + X(hops[0]) + '" cy="' + Y + '" r="6"/>' +
      '<circle class="nl-dot end" cx="' + X(hops[hops.length - 1]) + '" cy="' + Y + '" r="7"/>';
    var label = 'Number line: start at ' + fmt(hops[0]) + hops.slice(1).map(function (h, j) {
      var d = h - hops[j]; return ', jump ' + (d < 0 ? fmt(d) + ' (left)' : '+' + fmt(d) + ' (right)') + ' to ' + fmt(h);
    }).join('');
    return '<figure class="dnl numline"><svg viewBox="0 0 360 110" role="img" aria-label="' + esc(label) + '">' + s + '</svg></figure>';
  }

  // ---------- A question made of answer boxes and choices ----------
  /**
   * o = {
   *   prompt: HTML, before: HTML under the prompt (a table or picture),
   *   fields: [{
   *     label: HTML, kind: 'num' | 'frac' | 'choice',
   *     answer: number | '17/12' (frac, in lowest terms) | index of the right option,
   *     options: ['…', '…'] (choice only),
   *     accept: [other answers that also count],
   *     mistakes: [{ value, msg } or { test(parsed), msg }]   // a spotted wrong answer gets its own feedback
   *     wrong: 'message when no mistake matched',
   *     prefix, suffix: text beside the box
   *   }],
   *   success: 'message', hint: HTML, solution: HTML
   * }
   * A 'frac' box takes 17/12 or 1 5/12 (either form), but only in lowest terms.
   */
  var KIND_HELP = {
    num: 'Type a number, like 12, −3 or 2.5.',
    frac: 'Type a fraction like 5/6, a mixed number like 1 1/4, or a whole number. Use a space between the whole number and the fraction.'
  };

  function Q(o) {
    this.o = o;
    // Parse the stored answers once, so checking is the same every time.
    o.fields.forEach(function (f) {
      f._ans = parseKind(f.kind, f.answer);
      f._accept = (f.accept || []).map(function (a) { return parseKind(f.kind, a); });
      (f.mistakes || []).forEach(function (m) { if (m.value != null) m._v = parseKind(f.kind, m.value); });
      // A "mistake" that happens to equal the right answer (like 0 = −0) would never show: drop it.
      f.mistakes = (f.mistakes || []).filter(function (m) { return m.value == null || !matches(f.kind, m._v, f._ans); });
    });
  }
  function parseKind(kind, v) {
    if (kind === 'choice') return v;
    if (kind === 'num') return typeof v === 'number' ? v : parseNum(v);
    if (kind === 'frac') {
      if (v && typeof v === 'object' && 'n' in v) { var c = F(v.n, v.d); c.lowest = true; return c; }
      return parseFrac(v);
    }
    return null;
  }
  function matches(kind, a, b) {
    if (a == null || b == null) return false;
    if (kind === 'choice') return a === b;
    if (kind === 'num') return same(a, b);
    if (kind === 'frac') return !a.decimal && !b.decimal && feq(a, b);
    return false;
  }
  Q.parseKind = parseKind;
  Q.matches = matches;

  Q.prototype.render = function (c) {
    var self = this, o = this.o;
    var html = '<p class="prompt">' + o.prompt + '</p>' + (o.before || '') + '<div class="answer-list">';
    o.fields.forEach(function (f, i) {
      var id = 'f-' + i;
      if (f.kind === 'choice') {
        html += '<div class="answer-line choice-line"><span class="choice-label" id="lbl-' + id + '">' + f.label + '</span>' +
          '<div class="options" role="group" aria-labelledby="lbl-' + id + '">' +
          f.options.map(function (opt, k) {
            return '<button type="button" class="option" data-field="' + i + '" data-k="' + k + '">' + opt + '</button>';
          }).join('') + '</div><span class="mark" id="mark-' + id + '"></span></div>';
        return;
      }
      html += '<div class="answer-line"><label for="' + id + '">' + f.label + '</label>' +
        '<div class="input-row">' + (f.prefix ? '<span class="affix">' + f.prefix + '</span>' : '') +
        '<input id="' + id + '" class="' + (f.kind === 'frac' ? 'mid' : '') + '" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false"' +
        (f.kind === 'frac' ? ' placeholder="like 1 3/4"' : '') + '>' +
        (f.suffix ? '<span class="affix">' + f.suffix + '</span>' : '') + '</div>' +
        '<span class="mark" id="mark-' + id + '"></span></div>';
    });
    html += '</div>';
    c.innerHTML = html;
    this.root = c;
    this.picks = {};
    Array.prototype.forEach.call(c.querySelectorAll('button.option'), function (btn) {
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', function () {
        var fi = btn.getAttribute('data-field');
        Array.prototype.forEach.call(c.querySelectorAll('button.option[data-field="' + fi + '"]'), function (b) {
          b.setAttribute('aria-pressed', String(b === btn));
        });
        self.picks[fi] = +btn.getAttribute('data-k');
      });
    });
  };

  /** Reads the boxes. Returns { values } or { incomplete }. */
  Q.prototype.read = function () {
    var self = this, values = [];
    for (var i = 0; i < this.o.fields.length; i++) {
      var f = this.o.fields[i];
      if (f.kind === 'choice') {
        if (self.picks[i] == null) return { incomplete: 'Pick an answer for every question before you check.' };
        values.push(self.picks[i]);
        continue;
      }
      var rawValue = document.getElementById('f-' + i).value;
      if (!rawValue.trim()) return { incomplete: 'Fill in every box before you check.' };
      values.push(rawValue);
    }
    return { values: values };
  };

  /**
   * Checks typed values (strings for boxes, indexes for choices).
   * Used by the game and by the automated tests. Returns { incomplete } or { ok, message, results }.
   */
  Q.prototype.checkValues = function (values) {
    var o = this.o, notes = [], results = [], allOk = true;
    for (var i = 0; i < o.fields.length; i++) {
      var f = o.fields[i], v = parseKind(f.kind, values[i]);
      if (v === null || v === undefined) return { incomplete: KIND_HELP[f.kind] || 'Check your answer.' };
      if (f.kind === 'frac' && v.decimal) return { incomplete: 'Write it as a fraction, like 5/6 or 1 1/4, not a decimal.' };
      var ok = matches(f.kind, v, f._ans) || f._accept.some(function (a) { return matches(f.kind, v, a); });
      var note = null;
      if (ok && f.kind === 'frac' && !v.lowest) {
        ok = false;
        note = 'That’s equal, but it isn’t in lowest terms yet. Divide the top and bottom by the same number.';
      }
      if (!ok && !note) {
        var hit = (f.mistakes || []).filter(function (m) {
          return m.test ? m.test(v) : matches(f.kind, v, m._v);
        })[0];
        note = hit ? hit.msg : (f.wrong || (o.fields.length > 1 ? 'Check ' + (f.label ? '“' + String(f.label).replace(/<[^>]+>/g, '') + '”' : 'that answer') + '.' : ''));
      }
      results.push(ok);
      if (!ok) { allOk = false; if (note && notes.indexOf(note) === -1) notes.push(note); }
    }
    return allOk ? { ok: true, message: o.success || '', results: results } : { ok: false, message: notes.join(' '), results: results };
  };

  Q.prototype.check = function () {
    var read = this.read();
    if (read.incomplete) return read;
    var r = this.checkValues(read.values);
    if (r.incomplete) return r;
    this.o.fields.forEach(function (f, i) {
      if (f.kind === 'choice') {
        var mark = document.getElementById('mark-f-' + i);
        mark.textContent = r.results[i] ? '✓ Right' : '✗ Check this one';
        mark.className = 'mark ' + (r.results[i] ? 'right' : 'wrong');
      } else {
        markInput(document.getElementById('f-' + i), r.results[i]);
      }
    });
    this.lastOk = r.ok;
    return r;
  };
  Q.prototype.hint = function () { return this.o.hint; };
  Q.prototype.solution = function () { return this.o.solution; };
  Q.prototype.lock = function () {
    var root = this.root;
    disableAll(root);
    this.o.fields.forEach(function (f, i) {
      if (f.kind !== 'choice') return;
      var btn = root.querySelector('button.option[data-field="' + i + '"][data-k="' + f.answer + '"]');
      if (btn) btn.classList.add('answer');
    });
  };
  /** The right answers as a student would type them (used by the automated tests). */
  Q.prototype.answers = function () {
    return this.o.fields.map(function (f) {
      if (f.kind === 'num') return String(f.answer);
      if (f.kind === 'frac') return String(f.answer).replace(/−/g, '-');
      return f.answer;
    });
  };

  /** A worked solution from a list of lines. */
  function steps(lines) {
    return '<ol>' + lines.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ol>';
  }

  // ---------- "Which operation?" for the boss rounds ----------
  var OPS = ['Add', 'Subtract', 'Multiply', 'Divide'];
  var OP_CLUES = {
    'Add': '“total”, “altogether”, “in all”, “then it rises”: add',
    'Subtract': '“how much more”, “how much is left”, “the change from … to …”, “difference”: subtract (change = final − start)',
    'Multiply': '“of” (2/3 of a cup), “each … for … days”, a price per kilogram for some kilograms: multiply',
    'Divide': '“how many … fit”, “how many pieces”, “share equally”, “per”: divide'
  };

  // ---------- Round engine ----------
  var PRAISE = ['Nice work!', 'Yes!', 'Correct!', 'You got it!', 'Great thinking!', 'Spot on!'];

  /**
   * cfg = {
   *   id: 'snack-mix', questions: 6,
   *   makeQuestion(index, nextName, practice) → a Q (render, check, hint, solution, lock)
   * }
   */
  function runRound(cfg) {
    var total = cfg.questions || 6;
    var $ = function (id) { return document.getElementById(id); };
    var els = {
      play: $('play'), summary: $('summary'), form: $('qform'),
      question: $('question'), feedback: $('feedback'),
      check: $('check'), next: $('next'),
      progress: $('progress'), progressLabel: $('progress-label'), score: $('score')
    };
    var index, points, tries, q, finished, firstTry, nextName, practice, sawSolution;

    // "Try a similar one": after a worked solution, a fresh question of the same kind, for practice (no points).
    var similar = document.createElement('button');
    similar.type = 'button';
    similar.className = 'btn';
    similar.id = 'similar';
    similar.textContent = 'Try a similar one';
    similar.hidden = true;
    els.next.parentNode.insertBefore(similar, els.next);

    function setFeedback(kind, html) {
      els.feedback.className = 'feedback ' + kind;
      els.feedback.innerHTML = html;
    }

    function updateScore() {
      els.score.textContent = 'Points: ' + points;
    }

    function start() {
      index = 0; points = 0; firstTry = 0;
      nextName = namePicker();
      els.summary.hidden = true;
      els.play.hidden = false;
      els.progress.max = total;
      updateScore();
      showQuestion();
    }

    function showQuestion(isPractice) {
      tries = 0; finished = false; sawSolution = false;
      practice = !!isPractice;
      q = cfg.makeQuestion(index, nextName, practice);
      U2.current = q; // lets automated tests read the question; the game does not use it
      els.question.innerHTML = '';
      q.render(els.question);
      setFeedback('', '');
      els.check.hidden = false;
      els.next.hidden = true;
      similar.hidden = true;
      els.progress.value = index;
      els.progressLabel.textContent = 'Question ' + (index + 1) + ' of ' + total + (practice ? ' · practice (no points)' : '');
      if (practice) els.question.insertAdjacentHTML('afterbegin', '<p class="practice-tag">Practice: same kind of question, new numbers. It doesn’t change your points.</p>');
      var first = els.question.querySelector('input, button, select');
      if (first && (index > 0 || practice)) first.focus({ preventScroll: true });
    }

    function onCheck(evt) {
      evt.preventDefault();
      if (finished) { goNext(); return; }
      var r = q.check();
      if (r.incomplete) {
        setFeedback('info', r.incomplete);
        return;
      }
      tries++;
      if (r.ok) {
        if (!practice) {
          points += tries === 1 ? 2 : 1;
          if (tries === 1) firstTry++;
        }
        setFeedback('good', '<p><strong>' + pick(PRAISE) + '</strong> ' + (r.message || '') + '</p>');
        endQuestion();
      } else if (tries === 1) {
        setFeedback('try',
          '<p><strong>Not quite.</strong> ' + (r.message || '') + '</p>' +
          '<div class="hint"><h2>Hint</h2>' + q.hint() + '</div>' +
          '<p class="small">Fix your answer and press Check again.</p>');
      } else {
        setFeedback('show',
          '<p><strong>Let’s look at it together.</strong></p>' +
          '<div class="solution"><h2>Worked solution</h2>' + q.solution() + '</div>' +
          '<p class="small">Want to try the method yourself? Press <strong>Try a similar one</strong> for new numbers, just for practice.</p>');
        sawSolution = true;
        endQuestion();
      }
    }

    function endQuestion() {
      finished = true;
      q.lock();
      updateScore();
      els.check.hidden = true;
      els.next.hidden = false;
      els.next.textContent = index + 1 >= total ? 'See my stars →' : 'Next →';
      similar.hidden = !sawSolution;
      els.next.focus({ preventScroll: true });
    }

    function goNext() {
      index++;
      if (index >= total) showSummary();
      else showQuestion();
    }

    function showSummary() {
      var max = total * 2;
      var stars = points >= Math.ceil(max * 0.8) ? 3 : points >= Math.ceil(max * 0.5) ? 2 : 1;
      var record = saveResult(cfg.id, stars);
      els.progress.value = total;
      els.play.hidden = true;
      els.summary.hidden = false;
      els.summary.innerHTML =
        '<h2>Round complete!</h2>' +
        '<p class="big-stars" role="img" aria-label="' + stars + ' out of 3 stars">' + starsText(stars, 3) + '</p>' +
        '<p>You scored <strong>' + points + ' of ' + max + '</strong> points. ' +
        firstTry + ' of ' + total + ' right on the first try.</p>' +
        (record.best > stars ? '<p class="small">Your best is ' + record.best + ' stars.</p>' : '') +
        '<p class="small">2 points for a first-try answer, 1 point for a second-try answer. Practice questions don’t change your points.</p>' +
        '<div class="actions">' +
        '<button type="button" class="btn primary" id="again">Play again</button>' +
        '<a class="btn" href="../">Back to the lobby</a></div>';
      document.getElementById('again').addEventListener('click', start);
      els.summary.querySelector('h2').setAttribute('tabindex', '-1');
      els.summary.querySelector('h2').focus();
    }

    els.form.addEventListener('submit', onCheck);
    els.next.addEventListener('click', goNext);
    similar.addEventListener('click', function () { showQuestion(true); });
    start();
  }

  /** Each lesson file adds its question maker here: U2.BANK['l1'] = function (index, nextName, practice) { … }. */
  var BANK = {};

  var U2 = window.U2 = {
    randInt: randInt, pick: pick, shuffle: shuffle, namePicker: namePicker, nonZero: nonZero,
    clean: clean, fmt: fmt, br: br, money: money, parseNum: parseNum, same: same, gcd: gcd, lcm: lcm,
    F: F, mixedF: mixedF, fadd: fadd, fsub: fsub, fmul: fmul, fdiv: fdiv, fval: fval, feq: feq, isWhole: isWhole,
    fImp: fImp, fMix: fMix, fBoth: fBoth, raw: raw, parseFrac: parseFrac,
    loadProgress: loadProgress, saveResult: saveResult, resetProgress: resetProgress,
    el: el, esc: esc, starsText: starsText, disableAll: disableAll, markInput: markInput,
    table: table, jumpLine: jumpLine,
    Q: Q, steps: steps, OPS: OPS, OP_CLUES: OP_CLUES,
    runRound: runRound, NAMES: NAMES, BANK: BANK
  };
})();
