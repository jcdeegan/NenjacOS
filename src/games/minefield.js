/* ============================================================
   MINEFIELD — Sizzle Interactive
   The founder has never explained the theme.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  const LEVELS = {
    easy:   { w: 9,  h: 9,  m: 10, label: 'Beginner' },
    medium: { w: 16, h: 16, m: 40, label: 'Intermediate' },
    hard:   { w: 24, h: 16, m: 80, label: 'Expert' }
  };

  N.apps.register('minefield', function (win) {
    let level = N.store.get('minefield.level', 'easy');
    let grid, revealed, flagged, over, won, first, elapsed, timer;

    win.setRect({ w: 420, h: 460 });
    const root = U.el('div.gm-shell');
    win.content.appendChild(root);

    root.appendChild(N.ui.menubar([
      { label: 'Game', items: () => [
        { label: 'New Game', accel: 'F2', onClick: reset },
        '-',
        ...Object.keys(LEVELS).map(k => ({
          label: LEVELS[k].label, checked: level === k,
          onClick: () => { level = k; N.store.set('minefield.level', k); reset(); }
        })),
        '-',
        { label: 'Best Times', onClick: showBest }
      ] },
      { label: 'Help', items: [
        { label: 'How to Play', onClick: () => N.ui.dialog({
            title: 'Minefield', kind: 'info', width: 420, height: 280,
            heading: 'How to play',
            message: 'Left-click a square to reveal it.\nRight-click to place a flag.\n\n' +
                     'Numbers show how many mines touch that square. Reveal every square that is ' +
                     'not a mine to win.',
            detail: 'Sizzle Interactive has never explained the theme and considers the matter closed.',
            buttons: [{ label: 'Close', value: true, primary: true }]
          }) },
        { label: 'About Minefield', onClick: () => N.ui.dialog({
            title: 'About Minefield', kind: 'info', width: 440, height: 280,
            icon: N.apps.get('minefield').icon,
            heading: 'Minefield ' + N.apps.get('minefield').version,
            message: N.apps.get('minefield').desc,
            detail: '© Sizzle Interactive. Mail goes to a PO box.',
            buttons: [{ label: 'Close', value: true, primary: true }]
          }) }
      ] }
    ]));

    const bar = U.el('div.gm-bar');
    const mineCount = U.el('div.gm-stat', { text: '010' });
    const face = U.el('button.nj-btn', { text: '🙂', style: { fontSize: '18px', padding: '2px 10px' } });
    const clock = U.el('div.gm-stat', { text: '000' });
    face.addEventListener('click', reset);
    bar.appendChild(mineCount);
    bar.appendChild(U.el('div', { style: { flex: '1' } }));
    bar.appendChild(face);
    bar.appendChild(U.el('div', { style: { flex: '1' } }));
    bar.appendChild(clock);
    root.appendChild(bar);

    const area = U.el('div.gm-area');
    root.appendChild(area);

    function reset() {
      const L = LEVELS[level];
      grid = []; revealed = []; flagged = [];
      over = false; won = false; first = true; elapsed = 0;
      clearInterval(timer);
      clock.textContent = '000';
      face.textContent = '🙂';
      for (let y = 0; y < L.h; y++) {
        grid.push(new Array(L.w).fill(0));
        revealed.push(new Array(L.w).fill(false));
        flagged.push(new Array(L.w).fill(false));
      }
      mineCount.textContent = String(L.m).padStart(3, '0');
      win.setRect({ w: Math.max(360, L.w * 25 + 60), h: L.h * 25 + 170 });
      paint();
    }

    function plant(sx, sy) {
      const L = LEVELS[level];
      let placed = 0;
      while (placed < L.m) {
        const x = Math.floor(Math.random() * L.w), y = Math.floor(Math.random() * L.h);
        if (grid[y][x] === -1) continue;
        if (Math.abs(x - sx) <= 1 && Math.abs(y - sy) <= 1) continue;   // never on first click
        grid[y][x] = -1; placed++;
      }
      for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
        if (grid[y][x] === -1) continue;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const ny = y + dy, nx = x + dx;
          if (ny >= 0 && ny < L.h && nx >= 0 && nx < L.w && grid[ny][nx] === -1) n++;
        }
        grid[y][x] = n;
      }
    }

    function reveal(x, y) {
      const L = LEVELS[level];
      if (x < 0 || y < 0 || x >= L.w || y >= L.h) return;
      if (revealed[y][x] || flagged[y][x] || over) return;
      revealed[y][x] = true;
      if (grid[y][x] === -1) return boom();
      if (grid[y][x] === 0) {
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) reveal(x + dx, y + dy);
      }
    }

    function boom() {
      over = true;
      clearInterval(timer);
      face.textContent = '💀';
      N.sound.play('error');
      paint();
      setTimeout(() => {
        N.ui.notify({ title: 'Minefield', message: U.pick([
          'Stepped on one. It happens.',
          'That is a mine. That was always a mine.',
          'Sizzle Interactive regrets your loss.',
          'The Chief would like you to know he watched that.'
        ]), source: 'Sizzle Interactive', icon: N.apps.get('minefield').icon });
      }, 350);
    }

    function checkWin() {
      const L = LEVELS[level];
      let hidden = 0;
      for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (!revealed[y][x]) hidden++;
      if (hidden === L.m) {
        won = true; over = true;
        clearInterval(timer);
        face.textContent = '😎';
        N.sound.play('success');
        const best = N.store.get('minefield.best', {});
        if (!best[level] || elapsed < best[level]) {
          best[level] = elapsed;
          N.store.set('minefield.best', best);
          N.ui.notify({ title: 'New best time!', message: LEVELS[level].label + ' — ' + elapsed + ' seconds.',
            source: 'Minefield', icon: N.apps.get('minefield').icon });
          N.settings.unlock('minefield_win_' + level);
        } else {
          N.ui.notify({ title: 'Minefield', message: 'Cleared in ' + elapsed + ' seconds.',
            source: 'Sizzle Interactive', icon: N.apps.get('minefield').icon });
        }
      }
    }

    function showBest() {
      const best = N.store.get('minefield.best', {});
      N.ui.dialog({
        title: 'Best Times', kind: 'info', width: 360, height: 250,
        heading: 'Best Times',
        message: Object.keys(LEVELS).map(k =>
          LEVELS[k].label.padEnd(16) + (best[k] ? best[k] + ' seconds' : '—')).join('\n'),
        buttons: [{ label: 'Close', value: true, primary: true }]
      });
    }

    function paint() {
      const L = LEVELS[level];
      area.innerHTML = '';
      const g = U.el('div.mf-grid', { style: { gridTemplateColumns: 'repeat(' + L.w + ',24px)' } });
      let flags = 0;
      for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
        if (flagged[y][x]) flags++;
        const isMine = grid[y][x] === -1;
        const show = revealed[y][x];
        const cell = U.el('div.mf-cell' +
          (show ? '.open' : '') +
          (show && isMine ? '.mine' : '') +
          (flagged[y][x] ? '.flag' : '') +
          (show && !isMine && grid[y][x] > 0 ? '.n' + grid[y][x] : ''));
        if (flagged[y][x] && !show) cell.textContent = '⚑';
        else if (show && isMine) cell.textContent = '💣';
        else if (show && grid[y][x] > 0) cell.textContent = grid[y][x];
        else if (over && isMine && !flagged[y][x]) { cell.textContent = '💣'; cell.classList.add('open'); }

        cell.addEventListener('click', () => {
          if (over) return;
          if (first) { plant(x, y); first = false; startTimer(); }
          reveal(x, y);
          if (!over) checkWin();
          paint();
        });
        cell.addEventListener('contextmenu', e => {
          e.preventDefault();
          if (over || revealed[y][x]) return;
          flagged[y][x] = !flagged[y][x];
          N.sound.play('click');
          paint();
        });
        g.appendChild(cell);
      }
      area.appendChild(g);
      mineCount.textContent = String(Math.max(0, LEVELS[level].m - flags)).padStart(3, '0');
    }

    function startTimer() {
      timer = setInterval(() => {
        elapsed++;
        clock.textContent = String(Math.min(999, elapsed)).padStart(3, '0');
      }, 1000);
    }

    win.el.addEventListener('keydown', e => { if (e.key === 'F2') { e.preventDefault(); reset(); } });
    win.el.tabIndex = -1;
    win.onClose(() => clearInterval(timer));
    reset();
  });

})(window.N = window.N || {});
