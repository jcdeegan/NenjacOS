/* ============================================================
   SMUDGE — Paint program
   Rainbarrel Interactive. "Make A Mess."
   Unlimited undo. It is a philosophy, not a feature.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  const PALETTE = [
    '#000000','#4d4d4d','#8c8c8c','#c9c9c9','#ffffff','#7d3c14','#b3141c','#e0392f',
    '#f5a623','#ffd23d','#a8d84a','#3c8a15','#12867a','#5fc8d8','#1f6fbe','#0d4f8b',
    '#593aa8','#8b63e8','#c01e5c','#e83f5b','#ff8fa0','#f0c8a0','#6f4a2a','#2a2a3a'
  ];

  N.apps.register('smudge', function (win, args) {
    let path = args.path || null;
    let dirty = false;
    let tool = 'pencil';
    let colour = '#000000';
    let colour2 = '#ffffff';
    let size = 3;
    const undoStack = [], redoStack = [];

    win.setRect({ w: Math.max(win.rect().w, 780), h: Math.max(win.rect().h, 560) });

    const root = U.el('div.app');
    win.content.appendChild(root);

    const canvas = U.el('canvas.sm-canvas');
    canvas.width = 640; canvas.height = 420;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    /* ---------- menus ---------- */
    root.appendChild(N.ui.menubar([
      { label: 'File', items: () => [
        { label: 'New', onClick: () => guard(newCanvas) },
        { label: 'Open…', onClick: () => guard(() => N.pickFile(win, 'Open', load, 'C:/Users/You/Pictures')) },
        '-',
        { label: 'Save', accel: 'Ctrl+S', onClick: save },
        { label: 'Save As…', onClick: saveAs },
        '-',
        { label: 'Set as Wallpaper', onClick: setWallpaper },
        { label: 'Close', onClick: () => win.close() }
      ] },
      { label: 'Edit', items: () => [
        { label: 'Undo', accel: 'Ctrl+Z', disabled: !undoStack.length, onClick: undo },
        { label: 'Redo', accel: 'Ctrl+Y', disabled: !redoStack.length, onClick: redo },
        '-',
        { label: 'Clear Canvas', onClick: () => { snapshot(); ctx.fillStyle = colour2; ctx.fillRect(0, 0, canvas.width, canvas.height); markDirty(); } },
        { label: 'Fill With Colour', onClick: () => { snapshot(); ctx.fillStyle = colour; ctx.fillRect(0, 0, canvas.width, canvas.height); markDirty(); } }
      ] },
      { label: 'Image', items: () => [
        { label: 'Resize Canvas…', onClick: resize },
        '-',
        { label: 'Flip Horizontal', onClick: () => flip(true) },
        { label: 'Flip Vertical', onClick: () => flip(false) },
        { label: 'Invert Colours', onClick: invert },
        { label: 'Greyscale', onClick: greyscale }
      ] },
      { label: 'Help', items: [
        { label: 'About Smudge', onClick: () => N.ui.dialog({
            title: 'About Smudge', kind: 'info', width: 470, height: 320,
            icon: N.apps.get('smudge').icon,
            heading: 'Smudge ' + N.apps.get('smudge').version,
            message: N.apps.get('smudge').desc,
            detail: '© Rainbarrel Interactive, Nenjac City Arts District. Make A Mess.',
            buttons: [{ label: 'Close', value: true, primary: true }]
          }) }
      ] }
    ]));

    /* ---------- toolbar ---------- */
    const tb = U.el('div.nj-toolbar');
    const undoB = U.el('button.nj-btn.small', { text: '↶ Undo' });
    const redoB = U.el('button.nj-btn.small', { text: '↷ Redo' });
    undoB.addEventListener('click', undo); redoB.addEventListener('click', redo);
    tb.appendChild(undoB); tb.appendChild(redoB);
    tb.appendChild(U.el('div.divider'));
    tb.appendChild(U.el('span', { text: 'Size', style: { fontSize: 'var(--fs-sm)' } }));
    const sizeR = U.el('input.nj-range', { type: 'range', min: '1', max: '48', value: '3', style: { width: '110px' } });
    const sizeL = U.el('span', { text: '3', style: { fontSize: 'var(--fs-sm)', width: '20px' } });
    sizeR.addEventListener('input', () => { size = +sizeR.value; sizeL.textContent = size; });
    tb.appendChild(sizeR); tb.appendChild(sizeL);
    tb.appendChild(U.el('div.divider'));
    const cPick = U.el('input', { type: 'color', value: '#000000',
      style: { width: '30px', height: '24px', padding: '0', border: '1px solid var(--nj-steel)',
               borderRadius: 'var(--r-sm)', cursor: 'pointer', background: 'none' } });
    cPick.addEventListener('input', () => { colour = cPick.value; paintSwatches(); });
    N.ui.tip(cPick, 'Custom colour');
    tb.appendChild(cPick);
    tb.appendChild(U.el('div.nj-spacer'));
    const saveB = U.el('button.nj-btn.small.primary', { text: 'Save' });
    saveB.addEventListener('click', save);
    tb.appendChild(saveB);
    root.appendChild(tb);

    /* ---------- body ---------- */
    const wrap = U.el('div.sm-wrap.grow');
    const tools = U.el('div.sm-tools');
    const cw = U.el('div.sm-canvaswrap');
    cw.appendChild(canvas);
    wrap.appendChild(tools); wrap.appendChild(cw);
    root.appendChild(wrap);

    const pal = U.el('div.sm-palette');
    root.appendChild(pal);
    const status = U.el('div.nj-statusbar');
    root.appendChild(status);

    const TOOLS = [
      { id: 'pencil', g: '✏', t: 'Pencil' },
      { id: 'brush', g: '🖌', t: 'Brush' },
      { id: 'eraser', g: '⌫', t: 'Eraser' },
      { id: 'line', g: '╱', t: 'Line' },
      { id: 'rect', g: '▭', t: 'Rectangle' },
      { id: 'frect', g: '▬', t: 'Filled rectangle' },
      { id: 'ellipse', g: '◯', t: 'Ellipse' },
      { id: 'fellipse', g: '⬤', t: 'Filled ellipse' },
      { id: 'fill', g: '🪣', t: 'Fill' },
      { id: 'picker', g: '💧', t: 'Colour picker' },
      { id: 'spray', g: '⁙', t: 'Spray' },
      { id: 'text', g: 'T', t: 'Text' }
    ];
    TOOLS.forEach(t => {
      const b = U.el('div.sm-tool' + (t.id === tool ? '.active' : ''), { text: t.g, dataset: { tool: t.id } });
      N.ui.tip(b, t.t);
      b.addEventListener('click', () => {
        tool = t.id;
        tools.querySelectorAll('.sm-tool').forEach(x => x.classList.toggle('active', x.dataset.tool === tool));
        canvas.style.cursor = tool === 'picker' ? 'copy' : tool === 'fill' ? 'cell' : 'crosshair';
      });
      tools.appendChild(b);
    });

    function paintSwatches() {
      pal.innerHTML = '';
      const cur = U.el('div', { style: {
        width: '30px', height: '30px', marginRight: '8px', borderRadius: 'var(--r-sm)',
        background: colour, border: '2px solid #fff', boxShadow: '0 0 0 1px var(--nj-steel), var(--sh-1)'
      } });
      N.ui.tip(cur, 'Current colour: ' + colour);
      pal.appendChild(cur);
      PALETTE.forEach(c => {
        const s = U.el('div.sm-sw' + (c === colour ? '.active' : ''), { style: { background: c } });
        s.addEventListener('click', () => { colour = c; cPick.value = c; paintSwatches(); });
        s.addEventListener('contextmenu', e => { e.preventDefault(); colour2 = c; paintSwatches(); });
        pal.appendChild(s);
      });
    }
    paintSwatches();

    /* ---------- undo ---------- */
    function snapshot() {
      try {
        undoStack.push(canvas.toDataURL());
        if (undoStack.length > 60) undoStack.shift();
        redoStack.length = 0;
      } catch (e) {}
      refreshUndo();
    }
    function refreshUndo() {
      undoB.disabled = !undoStack.length;
      redoB.disabled = !redoStack.length;
    }
    function restoreFrom(url) {
      const img = new Image();
      img.onload = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.drawImage(img, 0, 0); };
      img.src = url;
    }
    function undo() {
      if (!undoStack.length) return;
      redoStack.push(canvas.toDataURL());
      restoreFrom(undoStack.pop());
      refreshUndo(); markDirty();
    }
    function redo() {
      if (!redoStack.length) return;
      undoStack.push(canvas.toDataURL());
      restoreFrom(redoStack.pop());
      refreshUndo(); markDirty();
    }

    /* ---------- drawing ---------- */
    let drawing = false, sx = 0, sy = 0, before = null;

    function pos(e) {
      const r = canvas.getBoundingClientRect();
      const t = (e.touches && e.touches[0]) || e;
      return {
        x: Math.round((t.clientX - r.left) * (canvas.width / r.width)),
        y: Math.round((t.clientY - r.top) * (canvas.height / r.height))
      };
    }

    function start(e) {
      const p = pos(e);
      if (tool === 'picker') { pick(p); return; }
      if (tool === 'fill') { snapshot(); floodFill(p.x, p.y, colour); markDirty(); return; }
      if (tool === 'text') { snapshot(); addText(p); return; }
      snapshot();
      drawing = true; sx = p.x; sy = p.y;
      before = ctx.getImageData(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = colour; ctx.fillStyle = colour; ctx.lineWidth = size;
      if (tool === 'eraser') ctx.strokeStyle = colour2;
      if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 0.01, p.y); ctx.stroke();
      }
      if (tool === 'spray') spray(p);
      e.preventDefault();
    }
    function move(e) {
      const p = pos(e);
      status.querySelector('.coord').textContent = p.x + ', ' + p.y;
      if (!drawing) return;
      if (tool === 'pencil' || tool === 'brush' || tool === 'eraser') {
        ctx.globalAlpha = tool === 'brush' ? 0.55 : 1;
        ctx.lineTo(p.x, p.y); ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (tool === 'spray') spray(p);
      else {
        ctx.putImageData(before, 0, 0);
        ctx.strokeStyle = colour; ctx.fillStyle = colour; ctx.lineWidth = size;
        ctx.beginPath();
        if (tool === 'line') { ctx.moveTo(sx, sy); ctx.lineTo(p.x, p.y); ctx.stroke(); }
        else if (tool === 'rect') ctx.strokeRect(sx, sy, p.x - sx, p.y - sy);
        else if (tool === 'frect') ctx.fillRect(sx, sy, p.x - sx, p.y - sy);
        else if (tool === 'ellipse' || tool === 'fellipse') {
          const rx = Math.abs(p.x - sx) / 2, ry = Math.abs(p.y - sy) / 2;
          ctx.ellipse(Math.min(sx, p.x) + rx, Math.min(sy, p.y) + ry, rx, ry, 0, 0, 6.2832);
          tool === 'fellipse' ? ctx.fill() : ctx.stroke();
        }
      }
      e.preventDefault();
    }
    function end() { if (drawing) { drawing = false; before = null; markDirty(); } }

    function spray(p) {
      ctx.fillStyle = colour;
      for (let i = 0; i < size * 2; i++) {
        const a = Math.random() * 6.2832, r = Math.random() * size * 1.6;
        ctx.fillRect(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 1, 1);
      }
    }
    function pick(p) {
      const d = ctx.getImageData(p.x, p.y, 1, 1).data;
      colour = '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join('');
      cPick.value = colour;
      paintSwatches();
    }
    function addText(p) {
      N.ui.prompt('Text to place on the canvas:', '', 'Add Text').then(v => {
        if (!v || v === false) return;
        ctx.fillStyle = colour;
        ctx.font = '700 ' + Math.max(12, size * 5) + 'px Tahoma, sans-serif';
        ctx.fillText(v, p.x, p.y);
        markDirty();
      });
    }
    function floodFill(x, y, hex) {
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = img.data, W = canvas.width, H = canvas.height;
      const idx = (y * W + x) * 4;
      const tr = d[idx], tg = d[idx + 1], tb2 = d[idx + 2], ta = d[idx + 3];
      const nr = parseInt(hex.slice(1, 3), 16), ng = parseInt(hex.slice(3, 5), 16), nb = parseInt(hex.slice(5, 7), 16);
      if (tr === nr && tg === ng && tb2 === nb && ta === 255) return;
      const stack = [[x, y]];
      const seen = new Uint8Array(W * H);
      while (stack.length) {
        const [cx, cy] = stack.pop();
        if (cx < 0 || cy < 0 || cx >= W || cy >= H) continue;
        const li = cy * W + cx;
        if (seen[li]) continue;
        const i = li * 4;
        if (Math.abs(d[i] - tr) > 12 || Math.abs(d[i + 1] - tg) > 12 ||
            Math.abs(d[i + 2] - tb2) > 12 || Math.abs(d[i + 3] - ta) > 12) continue;
        seen[li] = 1;
        d[i] = nr; d[i + 1] = ng; d[i + 2] = nb; d[i + 3] = 255;
        stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
      }
      ctx.putImageData(img, 0, 0);
    }

    canvas.addEventListener('mousedown', start);
    canvas.addEventListener('touchstart', start, { passive: false });
    window.addEventListener('mousemove', move);
    canvas.addEventListener('touchmove', move, { passive: false });
    window.addEventListener('mouseup', end);
    window.addEventListener('touchend', end);
    win.onClose(() => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup', end);
    });

    /* ---------- image ops ---------- */
    function flip(horizontal) {
      snapshot();
      const tmp = document.createElement('canvas');
      tmp.width = canvas.width; tmp.height = canvas.height;
      tmp.getContext('2d').drawImage(canvas, 0, 0);
      ctx.save();
      ctx.setTransform(horizontal ? -1 : 1, 0, 0, horizontal ? 1 : -1,
        horizontal ? canvas.width : 0, horizontal ? 0 : canvas.height);
      ctx.drawImage(tmp, 0, 0);
      ctx.restore();
      markDirty();
    }
    function invert() {
      snapshot();
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height), d = img.data;
      for (let i = 0; i < d.length; i += 4) { d[i] = 255 - d[i]; d[i + 1] = 255 - d[i + 1]; d[i + 2] = 255 - d[i + 2]; }
      ctx.putImageData(img, 0, 0); markDirty();
    }
    function greyscale() {
      snapshot();
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height), d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        d[i] = d[i + 1] = d[i + 2] = v;
      }
      ctx.putImageData(img, 0, 0); markDirty();
    }
    function resize() {
      N.ui.prompt('New canvas size (width x height):', canvas.width + ' x ' + canvas.height, 'Resize Canvas').then(v => {
        if (!v || v === false) return;
        const m = String(v).match(/(\d+)\s*[x×,\s]\s*(\d+)/);
        if (!m) return N.ui.alert('Enter a size like 800 x 600.', 'Resize', 'warn');
        const w = U.clamp(+m[1], 16, 2000), h = U.clamp(+m[2], 16, 2000);
        const data = canvas.toDataURL();
        canvas.width = w; canvas.height = h;
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0);
        img.src = data;
        markDirty();
      });
    }
    function newCanvas() {
      undoStack.length = 0; redoStack.length = 0;
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      path = null; setDirty(false); refreshUndo();
    }

    /* ---------- persistence ---------- */
    function load(p) {
      const c = N.vfs.read(p);
      if (!c) return N.ui.alert('That image could not be opened.', 'Smudge', 'error');
      const img = new Image();
      img.onload = () => {
        canvas.width = img.naturalWidth || 640;
        canvas.height = img.naturalHeight || 420;
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        path = p; setDirty(false);
      };
      img.onerror = () => N.ui.alert('That file is not an image Smudge understands.', 'Smudge', 'error');
      img.src = c;
    }
    function save() {
      if (!path) return saveAs();
      if (!N.vfs.write(path, canvas.toDataURL('image/png'), 'image/png')) {
        return N.ui.alert('Could not save to that location.', 'Smudge', 'error');
      }
      setDirty(false); N.sound.play('success');
    }
    function saveAs() {
      N.ui.prompt('Save picture as:', path || 'C:/Users/You/Pictures/Untitled.png', 'Save As').then(v => {
        if (!v || v === false) return;
        const p = v.indexOf(':') > -1 ? v : 'C:/Users/You/Pictures/' + v;
        if (!N.vfs.write(p, canvas.toDataURL('image/png'), 'image/png')) {
          return N.ui.alert('Could not write there.', 'Smudge', 'error');
        }
        path = N.vfs.norm(p); setDirty(false); N.sound.play('success');
      });
    }
    function setWallpaper() {
      const data = canvas.toDataURL('image/png');
      const id = 'custom-' + Date.now();
      N.lore.WALLPAPERS.push({ id, name: 'My Picture', type: 'img', src: data, custom: true });
      N.settings.set('wallpaper', id);
      N.ui.notify({ title: 'Wallpaper changed', message: 'Your picture is now the desktop background.',
        source: 'Smudge', icon: N.apps.get('smudge').icon });
    }

    function markDirty() { if (!dirty) setDirty(true); }
    function setDirty(d) {
      dirty = d;
      win.setTitle((d ? '*' : '') + (path ? N.vfs.baseOf(path) : 'Untitled') + ' — Smudge');
      paintStatus();
    }
    function paintStatus() {
      status.innerHTML = '';
      status.appendChild(U.el('div.cell', { text: canvas.width + ' × ' + canvas.height }));
      status.appendChild(U.el('div.cell.coord', { text: '0, 0' }));
      status.appendChild(U.el('div', { style: { flex: '1' } }));
      status.appendChild(U.el('div', { text: 'Rainbarrel Interactive' }));
    }
    function guard(fn) {
      if (!dirty) return fn();
      N.ui.confirm('Discard unsaved changes to this picture?', 'Smudge').then(ok => { if (ok) fn(); });
    }

    win.el.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'Z'))) { e.preventDefault(); redo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); }
    });

    win.onClose(w => {
      if (!dirty) return true;
      N.ui.confirm('Save changes before closing?', 'Smudge').then(ok => {
        if (ok) save();
        dirty = false; w.close();
      });
      return false;
    });

    setDirty(false);
    refreshUndo();
    if (path) load(path);
  });

})(window.N = window.N || {});
