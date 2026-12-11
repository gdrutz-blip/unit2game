/*
 * Calculator-free reference tools for the game pages (Unit 2 is a no-calculator unit).
 * A "Tools" button in the top bar opens a small panel with three tabs:
 *   - a 12 × 12 multiplication chart (tap a cell to light up its row and column),
 *   - fraction strips (1 whole, halves, thirds, quarters, fifths, sixths, eighths, tenths, twelfths),
 *   - an integer number line from −20 to 20.
 * Nothing here does the math for the student.
 *
 * TO TURN THE TOOLS OFF FOR THE WHOLE SITE (for example during a quiz):
 * change ENABLED to false below, commit, and push. GitHub Pages updates within a few minutes.
 */
(function () {
  'use strict';
  var ENABLED = true;

  var bar = document.querySelector('.topbar');
  if (!ENABLED || !bar || document.body.classList.contains('teacher-page')) return;

  function minus(n) { return n < 0 ? '−' + Math.abs(n) : String(n); }

  // ---------- 12 × 12 multiplication chart ----------
  function chart() {
    var h = '<table class="mult-chart"><caption class="sr-only">Multiplication chart from 1 × 1 to 12 × 12</caption><thead><tr><th scope="col">×</th>';
    for (var c = 1; c <= 12; c++) h += '<th scope="col">' + c + '</th>';
    h += '</tr></thead><tbody>';
    for (var r = 1; r <= 12; r++) {
      h += '<tr><th scope="row">' + r + '</th>';
      for (var k = 1; k <= 12; k++) h += '<td data-r="' + r + '" data-c="' + k + '">' + r * k + '</td>';
      h += '</tr>';
    }
    return h + '</tbody></table><p class="tools-note">Tap a number to light up its row and column.</p>';
  }

  // ---------- Fraction strips ----------
  function strips() {
    var dens = [1, 2, 3, 4, 5, 6, 8, 10, 12], h = '<div class="strips" role="img" aria-label="Fraction strips: one whole, then halves, thirds, quarters, fifths, sixths, eighths, tenths and twelfths, all the same length">';
    dens.forEach(function (d) {
      h += '<div class="strip">';
      for (var i = 0; i < d; i++) h += '<span>' + (d === 1 ? '1' : '1/' + d) + '</span>';
      h += '</div>';
    });
    return h + '</div><p class="tools-note">Every strip is 1 whole. Line them up to compare or to find same-size pieces.</p>';
  }

  // ---------- Integer number line ----------
  function line() {
    var lo = -20, hi = 20, L = 14, R = 586, Y = 40;
    function X(v) { return +(L + 8 + ((v - lo) / (hi - lo)) * (R - L - 16)).toFixed(1); }
    var s = '<line class="nl-axis" x1="' + L + '" y1="' + Y + '" x2="' + R + '" y2="' + Y + '"/>' +
      '<path class="nl-axis-head" d="M' + R + ' ' + Y + ' l-9 -6 v12 z"/><path class="nl-axis-head" d="M' + L + ' ' + Y + ' l9 -6 v12 z"/>';
    for (var v = lo; v <= hi; v++) {
      var big = v % 5 === 0;
      s += '<line class="dnl-tick" x1="' + X(v) + '" y1="' + (Y - (big ? 9 : 5)) + '" x2="' + X(v) + '" y2="' + (Y + (big ? 9 : 5)) + '"/>';
      if (big) s += '<text class="dnl-text' + (v === 0 ? ' zero' : '') + '" x="' + X(v) + '" y="' + (Y + 28) + '" text-anchor="middle">' + minus(v) + '</text>';
    }
    return '<figure class="tools-line"><svg viewBox="0 0 600 80" role="img" aria-label="Number line from −20 to 20, with a mark at every whole number">' + s + '</svg></figure>' +
      '<p class="tools-note">Positive is to the right of 0, negative is to the left. Adding a positive moves right; adding a negative moves left.</p>';
  }

  var TABS = [['chart', '× Chart', chart], ['strips', 'Fraction strips', strips], ['line', 'Number line', line]];

  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'tools-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'tools-panel');
  toggle.innerHTML = '<span aria-hidden="true">📏</span><span class="tools-toggle-text"> Tools</span>';
  toggle.setAttribute('aria-label', 'Reference tools');
  bar.insertBefore(toggle, bar.querySelector('.score'));

  var panel = document.createElement('section');
  panel.id = 'tools-panel';
  panel.className = 'tools-panel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-modal', 'false');
  panel.setAttribute('aria-label', 'Reference tools');
  panel.innerHTML =
    '<div class="tools-head"><span class="tools-title">Reference tools · no calculator</span>' +
    '<button type="button" class="tools-close" aria-label="Close the tools">✕</button></div>' +
    '<div class="tools-tabs" role="tablist">' + TABS.map(function (t, i) {
      return '<button type="button" role="tab" class="tools-tab" id="tab-' + t[0] + '" aria-controls="pane-' + t[0] + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + t[1] + '</button>';
    }).join('') + '</div>' +
    TABS.map(function (t, i) {
      return '<div class="tools-pane" role="tabpanel" id="pane-' + t[0] + '" aria-labelledby="tab-' + t[0] + '"' + (i ? ' hidden' : '') + '>' + t[2]() + '</div>';
    }).join('');
  document.body.appendChild(panel);

  function open() {
    panel.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.classList.add('on');
    // Leave room so the question can scroll up above the panel (it covers the bottom of the screen).
    document.body.style.paddingBottom = (panel.offsetHeight + 16) + 'px';
    panel.querySelector('.tools-tab[aria-selected="true"]').focus({ preventScroll: true });
  }
  function close() {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.classList.remove('on');
    document.body.style.paddingBottom = '';
    toggle.focus({ preventScroll: true });
  }
  function choose(tab) {
    Array.prototype.forEach.call(panel.querySelectorAll('.tools-tab'), function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    document.body.style.paddingBottom = (panel.offsetHeight + 16) + 'px';
  }

  toggle.addEventListener('click', function () { if (panel.hidden) open(); else close(); });
  panel.querySelector('.tools-close').addEventListener('click', close);
  panel.querySelector('.tools-tabs').addEventListener('click', function (e) {
    var t = e.target.closest('.tools-tab');
    if (t) choose(t);
  });
  panel.querySelector('.tools-tabs').addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    var tabs = Array.prototype.slice.call(panel.querySelectorAll('.tools-tab'));
    var at = tabs.indexOf(document.activeElement);
    if (at < 0) return;
    var next = tabs[(at + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
    choose(next);
    next.focus();
    e.preventDefault();
  });
  panel.querySelector('.mult-chart').addEventListener('click', function (e) {
    var td = e.target.closest('td');
    if (!td) return;
    var r = td.getAttribute('data-r'), c = td.getAttribute('data-c');
    Array.prototype.forEach.call(panel.querySelectorAll('.mult-chart td'), function (cell) {
      cell.classList.toggle('lit', cell.getAttribute('data-r') === r || cell.getAttribute('data-c') === c);
      cell.classList.toggle('pick', cell === td);
    });
  });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
})();
