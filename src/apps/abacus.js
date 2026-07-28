/* ============================================================
   ABACUS 9 — Calculator
   Quotient Labs. "Correct, Regardless."
   Release notes for 9.0.0, in full:
     "It was already correct. I made it correct differently."
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  N.apps.register('abacus', function (win) {
    win.setRect({ w: 320, h: 440 });
    win.opts.minWidth = 280; win.opts.minHeight = 380;

    let display = '0';
    let expr = '';
    let acc = null, op = null, fresh = true;
    let memory = 0;
    const tape = [];

    const root = U.el('div.app');
    win.content.appendChild(root);

    root.appendChild(N.ui.menubar([
      { label: 'Edit', items: () => [
        { label: 'Copy Result', onClick: () => copy(display) },
        { label: 'Clear Tape', onClick: () => { tape.length = 0; N.ui.notify({ title: 'Abacus', message: 'Tape cleared.', source: 'Quotient Labs' }); } }
      ] },
      { label: 'View', items: () => [
        { label: 'Show Tape', onClick: showTape }
      ] },
      { label: 'Help', items: [
        { label: 'About Abacus', onClick: () => N.ui.dialog({
            title: 'About Abacus', kind: 'info', width: 460, height: 320,
            icon: N.apps.get('abacus').icon,
            heading: 'Abacus ' + N.apps.get('abacus').version,
            message: N.apps.get('abacus').desc,
            detail: '© Quotient Labs — Nenjac High School, room 114, after hours.',
            buttons: [{ label: 'Close', value: true, primary: true }]
          }) }
      ] }
    ]));

    const calc = U.el('div.calc.grow');
    const screen = U.el('div.calc-screen');
    const exprEl = U.el('div.expr');
    const valEl = U.el('div.val', { text: '0' });
    screen.appendChild(exprEl); screen.appendChild(valEl);
    calc.appendChild(screen);

    const pad = U.el('div.calc-pad');
    calc.appendChild(pad);
    root.appendChild(calc);

    const KEYS = [
      { l: 'MC', k: 'mc', c: 'fn' }, { l: 'MR', k: 'mr', c: 'fn' },
      { l: 'M+', k: 'mplus', c: 'fn' }, { l: 'C', k: 'clear', c: 'fn' },
      { l: '√', k: 'sqrt', c: 'op' }, { l: '%', k: 'pct', c: 'op' },
      { l: '±', k: 'neg', c: 'op' }, { l: '÷', k: '/', c: 'op' },
      { l: '7', k: '7' }, { l: '8', k: '8' }, { l: '9', k: '9' }, { l: '×', k: '*', c: 'op' },
      { l: '4', k: '4' }, { l: '5', k: '5' }, { l: '6', k: '6' }, { l: '−', k: '-', c: 'op' },
      { l: '1', k: '1' }, { l: '2', k: '2' }, { l: '3', k: '3' }, { l: '+', k: '+', c: 'op' },
      { l: '0', k: '0' }, { l: '.', k: '.' }, { l: '⌫', k: 'back', c: 'op' }, { l: '=', k: '=', c: 'eq' }
    ];
    KEYS.forEach(k => {
      const b = U.el('button.calc-key' + (k.c ? '.' + k.c : ''), { text: k.l, dataset: { key: k.k } });
      b.addEventListener('click', () => press(k.k));
      pad.appendChild(b);
    });

    function paint() {
      valEl.textContent = display.length > 16 ? (+display).toExponential(9) : display;
      exprEl.textContent = expr;
    }

    function press(k) {
      N.sound.play('key');
      if (/^[0-9]$/.test(k)) {
        display = (fresh || display === '0') ? k : display + k;
        fresh = false;
      } else if (k === '.') {
        if (fresh) { display = '0.'; fresh = false; }
        else if (display.indexOf('.') < 0) display += '.';
      } else if (k === 'back') {
        display = display.length > 1 ? display.slice(0, -1) : '0';
        if (display === '-') display = '0';
      } else if (k === 'clear') {
        display = '0'; expr = ''; acc = null; op = null; fresh = true;
      } else if (k === 'neg') {
        display = display[0] === '-' ? display.slice(1) : '-' + display;
      } else if (k === 'sqrt') {
        const v = parseFloat(display);
        if (v < 0) {
          display = 'Not a number';
          N.settings.unlock('abacus_negative_root');
          N.ui.notify({
            title: 'Abacus', source: 'Quotient Labs',
            message: 'The square root of a negative number is not real. This is not a bug. ' +
                     'I want that on the record.',
            icon: N.apps.get('abacus').icon
          });
        } else { display = fmt(Math.sqrt(v)); }
        fresh = true;
      } else if (k === 'pct') {
        display = fmt(parseFloat(display) / 100); fresh = true;
      } else if (k === 'mc') { memory = 0; }
      else if (k === 'mr') { display = fmt(memory); fresh = true; }
      else if (k === 'mplus') { memory += parseFloat(display) || 0; fresh = true; }
      else if (['+', '-', '*', '/'].indexOf(k) > -1) {
        if (op !== null && !fresh) resolve();
        else acc = parseFloat(display);
        op = k; fresh = true;
        expr = fmt(acc) + ' ' + sym(op);
      } else if (k === '=') {
        if (op !== null) { resolve(); op = null; }
        fresh = true;
      }
      paint();
    }

    function resolve() {
      const b = parseFloat(display);
      const a = acc === null ? b : acc;
      let r;
      switch (op) {
        case '+': r = a + b; break;
        case '-': r = a - b; break;
        case '*': r = a * b; break;
        case '/':
          if (b === 0) {
            display = 'Undefined';
            expr = fmt(a) + ' ÷ 0';
            acc = null;
            N.settings.unlock('abacus_div_zero');
            N.ui.notify({
              title: 'Abacus', source: 'Quotient Labs',
              message: 'Division by zero is undefined. I know you knew that. I am contractually ' +
                       'obligated to tell you anyway.',
              icon: N.apps.get('abacus').icon
            });
            return;
          }
          r = a / b; break;
        default: r = b;
      }
      tape.push(fmt(a) + ' ' + sym(op) + ' ' + fmt(b) + ' = ' + fmt(r));
      if (tape.length > 120) tape.shift();
      expr = fmt(a) + ' ' + sym(op) + ' ' + fmt(b) + ' =';
      acc = r;
      display = fmt(r);
    }

    function sym(o) { return { '+': '+', '-': '−', '*': '×', '/': '÷' }[o] || ''; }
    function fmt(v) {
      if (v === null || v === undefined || isNaN(v)) return '0';
      if (!isFinite(v)) return 'Infinity';
      const s = Math.abs(v) >= 1e15 || (Math.abs(v) < 1e-9 && v !== 0)
        ? v.toExponential(9)
        : String(parseFloat(v.toFixed(10)));
      return s;
    }
    function copy(t) {
      const sink = document.getElementById('nj-clipboard-sink');
      sink.value = t; sink.select();
      try { document.execCommand('copy'); } catch (e) {}
      N.clipboardText = t;
      N.ui.notify({ title: 'Abacus', message: 'Copied “' + t + '”.', source: 'Quotient Labs' });
    }
    function showTape() {
      N.ui.dialog({
        title: 'Abacus — Tape', kind: 'info', width: 420, height: 400,
        heading: 'Calculation Tape',
        message: tape.length ? tape.slice(-22).join('\n') : 'No calculations yet.',
        buttons: [{ label: 'Close', value: true, primary: true }]
      });
    }

    /* keyboard */
    win.el.tabIndex = -1;
    win.el.addEventListener('keydown', e => {
      const map = { Enter: '=', '=': '=', Escape: 'clear', Backspace: 'back', Delete: 'clear' };
      let k = null;
      if (/^[0-9.]$/.test(e.key)) k = e.key;
      else if (['+', '-', '*', '/'].indexOf(e.key) > -1) k = e.key;
      else if (map[e.key]) k = map[e.key];
      if (k) {
        e.preventDefault();
        press(k);
        const btn = pad.querySelector('[data-key="' + CSS.escape(k) + '"]');
        if (btn) { btn.style.filter = 'brightness(.86)'; setTimeout(() => btn.style.filter = '', 90); }
      }
    });
    setTimeout(() => win.el.focus(), 60);

    paint();
  });

})(window.N = window.N || {});
