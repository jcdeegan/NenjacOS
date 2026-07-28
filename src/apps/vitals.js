/* ============================================================
   REDWING VITALS — System monitor
   Redwing Diagnostics. "Know Your Machine."
   Every member of staff is medically over-caffeinated and the
   software reflects this.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  N.apps.register('vitals', function (win) {
    let tab = 'processes';
    let raf = null;
    const cpuHist = new Array(70).fill(8);
    const memHist = new Array(70).fill(34);

    win.setRect({ w: Math.max(win.rect().w, 700), h: Math.max(win.rect().h, 500) });

    const root = U.el('div.app');
    win.content.appendChild(root);

    const tabs = U.el('div.nj-tabs');
    [['processes', 'Processes'], ['performance', 'Performance'], ['startup', 'Startup'], ['disk', 'Disk']]
      .forEach(([id, label]) => {
        const t = U.el('div.tab' + (id === tab ? '.active' : ''), { text: label });
        t.addEventListener('click', () => { tab = id; paint(); });
        tabs.appendChild(t);
      });
    root.appendChild(tabs);

    const pane = U.el('div.app-pane.pad.grow');
    root.appendChild(pane);

    const status = U.el('div.nj-statusbar');
    root.appendChild(status);

    /* ---------- fake-but-consistent process table ---------- */
    function processes() {
      const rows = [];
      // real windows first
      N.wm.list().filter(w => !w.closed).forEach((w, i) => {
        const a = N.apps.get(w.appId);
        const seed = U.hash(w.id);
        rows.push({
          name: a ? a.name : (w.title || 'Window'),
          pid: 1400 + i * 7,
          cpu: ((seed % 30) / 10 + Math.random() * 1.4).toFixed(1),
          mem: 12 + (seed % 90),
          co: a ? a.companyName : 'Molougney Microsystems',
          real: true, win: w
        });
      });
      // system processes that are always there
      [
        ['nenjac.sys', 4, 0.2, 42, 'Molougney Microsystems'],
        ['shell.exe', 812, 1.1, 96, 'Molougney Microsystems'],
        ['truncheon.sys', 8, 6.4, 188, 'Truncheon Digital Division'],
        ['watchdog.exe', 12, 3.8, 71, 'Truncheon Digital Division'],
        ['aeroglass.exe', 940, 2.2, 134, 'Molougney Microsystems'],
        ['index.exe', 1188, 0.4, 58, 'Molougney Microsystems'],
        ['unknown', 7, 0.0, 0, '—']
      ].forEach(([name, pid, cpu, mem, co]) => {
        rows.push({ name, pid, cpu: (cpu + Math.random() * 0.6).toFixed(1), mem, co, system: true });
      });
      return rows;
    }

    function paintProcesses() {
      const rows = processes();
      const t = U.el('table.pf-table');
      const th = U.el('thead');
      const hr = U.el('tr');
      ['Name', 'PID', 'CPU', 'Memory', 'Publisher'].forEach(h => hr.appendChild(U.el('th', { text: h })));
      th.appendChild(hr); t.appendChild(th);
      const tb = U.el('tbody');
      rows.forEach(r => {
        const tr = U.el('tr');
        tr.appendChild(U.el('td', { text: r.name, style: { fontWeight: r.real ? '600' : '400' } }));
        tr.appendChild(U.el('td', { text: String(r.pid) }));
        tr.appendChild(U.el('td', { text: r.cpu + '%' }));
        tr.appendChild(U.el('td', { text: r.mem + ' MB' }));
        tr.appendChild(U.el('td', { text: r.co, style: { fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)' } }));
        tr.addEventListener('contextmenu', e => {
          e.preventDefault();
          N.ui.menu(e.clientX, e.clientY, [
            { label: 'End Task', onClick: () => endTask(r) },
            { label: 'Properties', disabled: true }
          ]);
        });
        tb.appendChild(tr);
      });
      t.appendChild(tb);
      pane.appendChild(t);

      const bar = U.el('div', { style: { display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end' } });
      const end = U.el('button.nj-btn.danger', { text: 'End Task' });
      end.addEventListener('click', () => {
        const f = N.wm.focused();
        if (f && f.appId !== 'vitals') endTask({ real: true, win: f, name: f.title });
        else N.ui.alert('Select a program first.', 'Vitals', 'warn');
      });
      bar.appendChild(end);
      pane.appendChild(bar);
    }

    function endTask(r) {
      if (r.name === 'truncheon.sys' || r.name === 'watchdog.exe') {
        N.sound.play('error');
        N.ui.dialog({
          title: 'Vitals', kind: 'error', heading: 'Access denied',
          message: 'This process cannot be ended.',
          detail: 'truncheon.sys started before the operating system did. Redwing Diagnostics has ' +
                  'investigated this and would prefer not to discuss what it found.',
          buttons: [{ label: 'OK', value: true, primary: true }]
        });
        N.settings.unlock('vitals_kill_truncheon');
        return;
      }
      if (r.name === 'unknown') {
        N.sound.play('error');
        N.ui.alert('There is no process to end.\n\nThe process list shows it. The kernel does not.',
          'Vitals', 'warn');
        N.settings.unlock('vitals_unknown_device');
        return;
      }
      if (r.name === 'nenjac.sys' || r.name === 'shell.exe') {
        N.ui.confirm('Ending this process will shut down NenjacOS.\n\nContinue?', 'Vitals').then(ok => {
          if (ok) N.bsod('CRITICAL_PROCESS_ENDED_BY_USER', '0x000000EF (0xSHELL, 0x00000000)');
        });
        return;
      }
      if (r.real && r.win) { r.win.close(); paint(); return; }
      N.ui.notify({ title: 'Vitals', message: r.name + ' was ended. It will be back.', source: 'Redwing Diagnostics' });
    }

    /* ---------- performance graphs ---------- */
    function paintPerformance() {
      const grid = U.el('div', { style: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' } });

      const mkGraph = (title, hist, colour, statFn) => {
        const box = U.el('fieldset.nj-group');
        box.appendChild(U.el('legend', { text: title }));
        const g = U.el('div.vt-graph');
        const cv = U.el('canvas');
        g.appendChild(cv);
        box.appendChild(g);
        const st = U.el('div', { style: { marginTop: '8px' } });
        box.appendChild(st);
        box._paint = () => {
          const w = cv.width = g.clientWidth || 300;
          const h = cv.height = g.clientHeight || 78;
          const c = cv.getContext('2d');
          c.clearRect(0, 0, w, h);
          // grid
          c.strokeStyle = 'rgba(120,190,255,.13)'; c.lineWidth = 1;
          for (let i = 1; i < 5; i++) {
            c.beginPath(); c.moveTo(0, h * i / 5); c.lineTo(w, h * i / 5); c.stroke();
          }
          // area
          c.beginPath();
          c.moveTo(0, h);
          hist.forEach((v, i) => c.lineTo((i / (hist.length - 1)) * w, h - (v / 100) * h));
          c.lineTo(w, h);
          c.closePath();
          const grd = c.createLinearGradient(0, 0, 0, h);
          grd.addColorStop(0, colour + 'aa'); grd.addColorStop(1, colour + '11');
          c.fillStyle = grd; c.fill();
          c.beginPath();
          hist.forEach((v, i) => {
            const x = (i / (hist.length - 1)) * w, y = h - (v / 100) * h;
            i ? c.lineTo(x, y) : c.moveTo(x, y);
          });
          c.strokeStyle = colour; c.lineWidth = 2; c.stroke();
          st.innerHTML = '';
          statFn().forEach(([k, v]) => {
            const r = U.el('div.vt-stat');
            r.appendChild(U.el('div.k', { text: k }));
            r.appendChild(U.el('div.v', { text: v }));
            st.appendChild(r);
          });
        };
        return box;
      };

      const cpuBox = mkGraph('Processor — CORTEX-9 Quad', cpuHist, '#4aa3e8', () => [
        ['Utilisation', cpuHist[cpuHist.length - 1].toFixed(0) + '%'],
        ['Speed', (2.4 + Math.random() * 0.3).toFixed(2) + ' GHz'],
        ['Processes', String(N.wm.list().filter(w => !w.closed).length + 7)],
        ['Threads', String(340 + Math.floor(Math.random() * 40))]
      ]);
      const memBox = mkGraph('Memory — 8.0 GB', memHist, '#6fbf2e', () => [
        ['In use', (memHist[memHist.length - 1] / 100 * 8).toFixed(1) + ' GB'],
        ['Available', (8 - memHist[memHist.length - 1] / 100 * 8).toFixed(1) + ' GB'],
        ['Committed', (memHist[memHist.length - 1] / 100 * 9.4).toFixed(1) + ' GB']
      ]);
      grid.appendChild(cpuBox); grid.appendChild(memBox);
      pane.appendChild(grid);

      const note = U.el('div.nj-panel', { style: { marginTop: '14px' } });
      note.appendChild(U.el('div', { text: '⚠ Redwing Diagnostics — Anomaly', style: { fontWeight: '700', marginBottom: '6px', color: 'var(--nj-warn)' } }));
      note.appendChild(U.el('div', { style: { fontSize: 'var(--fs-md)', lineHeight: '1.6' },
        text: 'Unknown Device (bus 0, slot 7) is reporting a temperature of 31°C. Unknown Device does not ' +
              'have a temperature sensor. Redwing has flagged this in every release since 2004 and ' +
              'Molougney has closed the ticket every time as "working as intended".' }));
      pane.appendChild(note);

      function tick() {
        const load = N.wm.list().filter(w => !w.closed).length;
        cpuHist.push(U.clamp(cpuHist[cpuHist.length - 1] + (Math.random() - 0.48) * 12 + load * 0.7, 3, 96));
        cpuHist.shift();
        memHist.push(U.clamp(memHist[memHist.length - 1] + (Math.random() - 0.5) * 3 + load * 0.25, 28, 88));
        memHist.shift();
        cpuBox._paint(); memBox._paint();
        raf = setTimeout(tick, 700);
      }
      tick();
    }

    /* ---------- startup ---------- */
    function paintStartup() {
      const list = U.el('div.nj-list');
      [
        ['Truncheon Kernel Watchdog', 'Truncheon Digital Division', 'High', true, true],
        ['Molougney Update Service', 'Molougney Microsystems', 'Low', true, false],
        ['Aeroglass Compositor', 'Molougney Microsystems', 'Medium', true, false],
        ['Redwing Sensor Daemon', 'Redwing Diagnostics', 'Low', true, false],
        ['Blabber Background Sync', 'Molougney Microsystems', 'Medium', N.apps.isInstalled('blabber'), false],
        ['Oregano Update Assistant', 'Oregano Networks', 'Not measured', true, false],
        ['SANDBAR.EXE', 'Unknown', 'Not measured', false, false]
      ].forEach(([name, co, impact, on, locked]) => {
        const r = U.el('div.row');
        const m = U.el('div', { style: { flex: '1' } });
        m.appendChild(U.el('div', { text: name, style: { fontWeight: '600' } }));
        m.appendChild(U.el('div.hint', { text: co }));
        r.appendChild(m);
        r.appendChild(U.el('span.hint', { text: impact, style: { width: '96px' } }));
        const b = U.el('button.nj-btn.small', { text: on ? 'Disable' : 'Enable' });
        b.addEventListener('click', () => {
          if (locked) {
            N.sound.play('error');
            N.ui.notify({ title: 'Truncheon Guard', character: 'chief', force: true,
              message: 'No.', source: 'Truncheon Digital Division' });
            N.settings.unlock('vitals_disable_watchdog');
            return;
          }
          N.ui.notify({ title: 'Vitals', message: name + (on ? ' disabled.' : ' enabled.') + ' Restart to apply.',
            source: 'Redwing Diagnostics' });
        });
        r.appendChild(b);
        list.appendChild(r);
      });
      pane.appendChild(U.el('p.muted', { text: 'Programs that start with NenjacOS.', style: { margin: '0 0 12px' } }));
      pane.appendChild(list);
    }

    /* ---------- disk ---------- */
    function paintDisk() {
      const hw = N.lore.HARDWARE;
      [hw.disk, hw.disk2].forEach((d, i) => {
        const used = d.total - d.free;
        const pct = Math.round((used / d.total) * 100);
        const box = U.el('fieldset.nj-group');
        box.appendChild(U.el('legend', { text: d.label + (i ? '' : ' (C:)') }));
        const bar = U.el('div.nj-progress', { style: { height: '20px' } });
        const inner = U.el('div.bar', { style: { width: pct + '%', animation: 'none' } });
        if (pct > 90) inner.style.backgroundImage = 'var(--gloss-top), linear-gradient(180deg,#ff8a80,#b3141c)';
        bar.appendChild(inner);
        box.appendChild(bar);
        box.appendChild(U.el('div.hint', { text: used + ' GB used of ' + d.total + ' GB · ' + d.free + ' GB free',
          style: { marginTop: '6px' } }));
        if (pct > 90) box.appendChild(U.el('div', {
          text: 'This disk is nearly full. It has been nearly full since it was installed. Nobody knows what is on it.',
          style: { marginTop: '6px', fontSize: 'var(--fs-sm)', color: 'var(--nj-danger)' } }));
        pane.appendChild(box);
      });

      const local = U.el('fieldset.nj-group');
      local.appendChild(U.el('legend', { text: 'NenjacOS stored data' }));
      local.appendChild(U.el('div.hint', {
        text: 'Your files, settings and progress occupy ' + N.store.footprint() + ' KB of browser storage. ' +
              'This survives restarting NenjacOS.' }));
      pane.appendChild(local);
    }

    /* ---------- paint ---------- */
    function paint() {
      clearTimeout(raf);
      tabs.querySelectorAll('.tab').forEach((t, i) =>
        t.classList.toggle('active', ['processes', 'performance', 'startup', 'disk'][i] === tab));
      pane.innerHTML = '';
      ({ processes: paintProcesses, performance: paintPerformance, startup: paintStartup, disk: paintDisk })[tab]();
      status.innerHTML = '';
      status.appendChild(U.el('div.cell', { text: 'Processes: ' + (N.wm.list().filter(w => !w.closed).length + 7) }));
      status.appendChild(U.el('div.cell', { text: 'CPU: ' + cpuHist[cpuHist.length - 1].toFixed(0) + '%' }));
      status.appendChild(U.el('div.cell', { text: 'Memory: ' + memHist[memHist.length - 1].toFixed(0) + '%' }));
      status.appendChild(U.el('div', { style: { flex: '1' } }));
      status.appendChild(U.el('div', { text: 'Redwing Diagnostics' }));
    }

    win.onClose(() => clearTimeout(raf));
    paint();
    const refresh = setInterval(() => { if (tab === 'processes' && !win.closed) paint(); }, 3000);
    win.onClose(() => clearInterval(refresh));
  });

})(window.N = window.N || {});
