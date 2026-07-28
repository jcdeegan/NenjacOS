/* ============================================================
   SOLITUDE — Sizzle Interactive
   Included in every NenjacOS bundle as a way of teaching people
   to use a mouse. It worked.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  const SUITS = [
    { s: '♠', c: 'black' }, { s: '♥', c: 'red' },
    { s: '♦', c: 'red' }, { s: '♣', c: 'black' }
  ];
  const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

  N.apps.register('solitude', function (win) {
    win.setRect({ w: 720, h: 600 });

    let stock, waste, foundations, tableau, moves, sel, startTs, timer;

    const root = U.el('div.gm-shell');
    win.content.appendChild(root);

    root.appendChild(N.ui.menubar([
      { label: 'Game', items: () => [
        { label: 'New Game', accel: 'F2', onClick: deal },
        { label: 'Auto-finish', onClick: autoFinish },
        '-',
        { label: 'About Solitude', onClick: () => N.ui.dialog({
            title: 'About Solitude', kind: 'info', width: 440, height: 280,
            icon: N.apps.get('solitude').icon,
            heading: 'Solitude ' + N.apps.get('solitude').version,
            message: N.apps.get('solitude').desc,
            detail: '© Sizzle Interactive.',
            buttons: [{ label: 'Close', value: true, primary: true }]
          }) }
      ] }
    ]));

    const bar = U.el('div.gm-bar');
    const movesEl = U.el('div', { text: 'Moves: 0', style: { fontSize: 'var(--fs-md)' } });
    const timeEl = U.el('div', { text: 'Time: 0:00', style: { fontSize: 'var(--fs-md)' } });
    const nb = U.el('button.nj-btn.small', { text: 'New Game' });
    nb.addEventListener('click', deal);
    bar.appendChild(nb);
    bar.appendChild(U.el('div', { style: { flex: '1' } }));
    bar.appendChild(movesEl); bar.appendChild(timeEl);
    root.appendChild(bar);

    const area = U.el('div.app-pane', { style: { padding: '14px', overflow: 'auto' } });
    root.appendChild(area);

    function makeDeck() {
      const d = [];
      SUITS.forEach((su, si) => RANKS.forEach((r, ri) =>
        d.push({ r, ri, s: su.s, c: su.c, si, up: false })));
      for (let i = d.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [d[i], d[j]] = [d[j], d[i]];
      }
      return d;
    }

    function deal() {
      const d = makeDeck();
      tableau = [[], [], [], [], [], [], []];
      foundations = [[], [], [], []];
      waste = [];
      moves = 0; sel = null; startTs = Date.now();
      clearInterval(timer);
      timer = setInterval(() => {
        if (win.closed) return clearInterval(timer);
        const s = Math.floor((Date.now() - startTs) / 1000);
        timeEl.textContent = 'Time: ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      }, 1000);
      for (let i = 0; i < 7; i++) {
        for (let j = 0; j <= i; j++) {
          const c = d.pop();
          c.up = (j === i);
          tableau[i].push(c);
        }
      }
      stock = d;
      paint();
    }

    function cardEl(c, faceUp) {
      if (!faceUp) {
        return U.el('div.sl-card.back');
      }
      const el = U.el('div.sl-card.' + c.c);
      el.appendChild(U.el('div.tl', { html: c.r + '<br>' + c.s }));
      el.appendChild(U.el('div.mid', { text: c.s }));
      el.appendChild(U.el('div.br', { html: c.r + '<br>' + c.s }));
      return el;
    }

    function canStack(card, onto) {
      if (!onto) return card.ri === 12;                  // only a King on an empty column
      return onto.c !== card.c && onto.ri === card.ri + 1;
    }
    function canFound(card, pile) {
      if (!pile.length) return card.ri === 0;            // Ace
      const top = pile[pile.length - 1];
      return top.si === card.si && card.ri === top.ri + 1;
    }

    function paint() {
      area.innerHTML = '';
      const table = U.el('div.sl-table');

      /* top row: stock, waste, foundations */
      const top = U.el('div', { style: { display: 'flex', gap: '10px', marginBottom: '18px' } });

      const stockEl = stock.length ? U.el('div.sl-card.back') : U.el('div.sl-slot');
      stockEl.addEventListener('click', drawCard);
      top.appendChild(stockEl);

      const wasteEl = waste.length ? cardEl(waste[waste.length - 1], true) : U.el('div.sl-slot');
      if (waste.length) {
        if (sel && sel.from === 'waste') wasteEl.classList.add('sel');
        wasteEl.addEventListener('click', () => pick('waste', 0, waste[waste.length - 1]));
      }
      top.appendChild(wasteEl);

      top.appendChild(U.el('div', { style: { width: '24px' } }));

      foundations.forEach(f => {
        const el = f.length ? cardEl(f[f.length - 1], true) : U.el('div.sl-slot');
        el.addEventListener('click', () => {
          if (!sel) return;
          // only ever a single top card can go to a foundation
          if (!isTopOfSource()) return;
          if (!canFound(sel.card, f)) return;
          f.push(takeFromSource());
          finishMove();
        });
        top.appendChild(el);
      });
      table.appendChild(top);

      /* tableau */
      const cols = U.el('div', { style: { display: 'flex', gap: '10px', alignItems: 'flex-start' } });
      tableau.forEach((col, ci) => {
        const colEl = U.el('div', { style: { position: 'relative', width: '58px',
          minHeight: '82px' } });
        if (!col.length) {
          const slot = U.el('div.sl-slot');
          slot.addEventListener('click', () => {
            if (sel && sel.card.ri === 12) { moveRunTo(ci); }   // Kings only
          });
          colEl.appendChild(slot);
        }
        col.forEach((c, i) => {
          const el = cardEl(c, c.up);
          el.style.position = 'absolute';
          el.style.top = (i * (c.up ? 20 : 7)) + 'px';
          el.style.zIndex = i;
          if (sel && sel.from === 'tableau' && sel.col === ci && sel.idx === i) el.classList.add('sel');
          el.addEventListener('click', e => {
            e.stopPropagation();
            if (!c.up) {
              if (i === col.length - 1) { c.up = true; moves++; paint(); }
              return;
            }
            if (sel && !(sel.from === 'tableau' && sel.col === ci)) {
              const target = col[col.length - 1];
              if (canStack(sel.card, target)) { moveRunTo(ci); return; }
            }
            pick('tableau', ci, c, i);
          });
          colEl.appendChild(el);
        });
        colEl.style.height = Math.max(82, col.reduce((h, c) => h + (c.up ? 20 : 7), 62)) + 'px';
        cols.appendChild(colEl);
      });
      table.appendChild(cols);
      area.appendChild(table);
      movesEl.textContent = 'Moves: ' + moves;

      if (foundations.every(f => f.length === 13)) winGame();
    }

    function pick(from, col, card, idx) {
      if (from === 'tableau') {
        // only pick a face-up card; a run below it moves with it
        if (!card.up) return;
        sel = { from, col, card, idx };
      } else sel = { from, col: 0, card, idx: 0 };
      N.sound.play('click');
      paint();
    }

    /* --- move primitives -------------------------------------------------
       Selection is either the top of the waste pile, or a face-up card in a
       tableau column (which carries every card below it as a run).          */

    function isTopOfSource() {
      if (sel.from === 'waste') return true;
      return sel.idx === tableau[sel.col].length - 1;
    }

    /** Remove the single selected card from its source and return it. */
    function takeFromSource() {
      if (sel.from === 'waste') return waste.pop();
      const src = tableau[sel.col];
      const card = src.pop();
      if (src.length && !src[src.length - 1].up) src[src.length - 1].up = true;
      return card;
    }

    /** Move the selected card (and any run beneath it) onto a tableau column. */
    function moveRunTo(targetCol) {
      if (!sel) return;
      if (sel.from === 'waste') {
        tableau[targetCol].push(waste.pop());
      } else {
        if (sel.col === targetCol) { sel = null; return paint(); }
        const src = tableau[sel.col];
        const run = src.splice(sel.idx);
        tableau[targetCol] = tableau[targetCol].concat(run);
        if (src.length && !src[src.length - 1].up) src[src.length - 1].up = true;
      }
      finishMove();
    }

    function finishMove() {
      moves++;
      sel = null;
      N.sound.play('click');
      paint();
    }

    function drawCard() {
      if (!stock.length) {
        if (!waste.length) return;
        stock = waste.reverse().map(c => { c.up = false; return c; });
        waste = [];
      } else {
        const c = stock.pop();
        c.up = true;
        waste.push(c);
      }
      moves++;
      sel = null;
      N.sound.play('click');
      paint();
    }

    function autoFinish() {
      let moved = true, guard = 0;
      while (moved && guard++ < 200) {
        moved = false;
        tableau.forEach(col => {
          if (!col.length) return;
          const c = col[col.length - 1];
          if (!c.up) return;
          foundations.forEach(f => {
            if (canFound(c, f)) { f.push(col.pop()); moved = true; moves++;
              if (col.length && !col[col.length - 1].up) col[col.length - 1].up = true; }
          });
        });
        if (waste.length) {
          const c = waste[waste.length - 1];
          foundations.forEach(f => { if (canFound(c, f)) { f.push(waste.pop()); moved = true; moves++; } });
        }
      }
      paint();
    }

    function winGame() {
      clearInterval(timer);
      N.sound.play('success');
      const s = Math.floor((Date.now() - startTs) / 1000);
      N.settings.unlock('solitude_win');
      N.ui.dialog({
        title: 'Solitude', kind: 'success', width: 420, height: 260,
        icon: N.apps.get('solitude').icon,
        heading: 'You win.',
        message: 'Cleared in ' + moves + ' moves and ' + Math.floor(s / 60) + ':' +
                 String(s % 60).padStart(2, '0') + '.',
        detail: 'Warren Outt has played four thousand hands of this during rehearsals. ' +
                'You are catching up.',
        buttons: [{ label: 'New Game', value: 'new', primary: true }, { label: 'Close', value: false }]
      }).then(r => { if (r === 'new') deal(); });
    }

    win.el.addEventListener('keydown', e => { if (e.key === 'F2') { e.preventDefault(); deal(); } });
    win.el.tabIndex = -1;
    win.onClose(() => clearInterval(timer));
    deal();
  });

})(window.N = window.N || {});
