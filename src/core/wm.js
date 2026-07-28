/* ============================================================
   NenjacOS — WINDOW MANAGER
   Drag, resize, snap, focus, z-order, minimise, maximise, close.
   Owns nothing about apps; apps hand it content.
   ============================================================ */
(function (N) {
  'use strict';

  const U = N.util;
  let host = null;
  let snapPreview = null;
  const windows = [];              // live Window objects, creation order
  let zTop = 100;
  let focused = null;

  const SNAP_EDGE = 18;            // px from edge that triggers a snap

  function bounds() {
    return { w: window.innerWidth, h: window.innerHeight - getTaskbarH() };
  }
  function getTaskbarH() {
    const v = getComputedStyle(document.documentElement).getPropertyValue('--taskbar-h');
    return parseInt(v, 10) || 46;
  }

  /* ================= WINDOW ================= */
  function Win(opts) {
    const o = Object.assign({
      title: 'Untitled',
      icon: null,
      width: 640, height: 440,
      x: null, y: null,
      minWidth: 260, minHeight: 150,
      resizable: true, maximizable: true, minimizable: true, closable: true,
      appId: null, dialog: false, singleton: false
    }, opts || {});

    this.id = U.uid('win');
    this.opts = o;
    this.appId = o.appId;
    this.title = o.title;
    this.icon = o.icon;
    this.minimized = false;
    this.maximized = false;
    this._restore = null;
    this._closers = [];

    const b = bounds();
    const w = Math.min(o.width, b.w - 20);
    const h = Math.min(o.height, b.h - 20);

    // Cascade placement so stacked windows don't hide each other.
    let x = o.x, y = o.y;
    if (x === null || y === null) {
      const n = windows.filter(win => !win.closed).length;
      const step = 26;
      x = Math.round((b.w - w) / 2 + ((n % 6) - 2.5) * step);
      y = Math.round((b.h - h) / 2 + ((n % 6) - 2.5) * step * 0.7);
    }
    x = U.clamp(x, 0, Math.max(0, b.w - w));
    y = U.clamp(y, 0, Math.max(0, b.h - h));

    /* ---- DOM ---- */
    const el = U.el('div.nj-window' + (o.dialog ? '.dialog' : '') + '.opening');
    el.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + h + 'px;';
    el.dataset.win = this.id;

    const bar = U.el('div.nj-titlebar');
    const ticon = U.el('img.ticon', { src: o.icon || N.icon.text('?', ['#cfe0ee', '#8fa9c0']), alt: '' });
    ticon.onerror = function () { this.style.visibility = 'hidden'; };
    const ttitle = U.el('div.ttitle', { text: o.title });
    const tbtns = U.el('div.tbuttons');

    const mkBtn = (cls, path, label, fn) => {
      const b = U.el('div.nj-wbtn.' + cls, { title: label, role: 'button', 'aria-label': label });
      b.innerHTML = '<svg viewBox="0 0 10 10">' + path + '</svg>';
      b.addEventListener('mousedown', e => e.stopPropagation());
      b.addEventListener('click', e => { e.stopPropagation(); fn(); });
      return b;
    };
    if (o.minimizable) tbtns.appendChild(mkBtn('min', '<path d="M1.5 8h7"/>', 'Minimise', () => this.minimize()));
    if (o.maximizable) tbtns.appendChild(mkBtn('max', '<rect x="1.6" y="1.6" width="6.8" height="6.8" rx="1"/>', 'Maximise', () => this.toggleMax()));
    if (o.closable)   tbtns.appendChild(mkBtn('close', '<path d="M2 2l6 6M8 2l-6 6"/>', 'Close', () => this.close()));

    bar.appendChild(ticon); bar.appendChild(ttitle); bar.appendChild(tbtns);

    const body = U.el('div.nj-winbody');
    const content = U.el('div.nj-content');
    body.appendChild(content);

    el.appendChild(bar);
    el.appendChild(body);

    if (o.resizable) {
      ['n','s','w','e','nw','ne','sw','se'].forEach(dir => {
        el.appendChild(U.el('div.nj-resize.' + dir, { dataset: { dir } }));
      });
    }

    this.el = el;
    this.titlebar = bar;
    this.body = body;
    this.content = content;
    this._ticon = ticon;
    this._ttitle = ttitle;

    host.appendChild(el);
    setTimeout(() => el.classList.remove('opening'), 220);

    windows.push(this);
    this.focus();
    wireDrag(this);
    wireResize(this);

    // double-click titlebar = maximise toggle
    bar.addEventListener('dblclick', e => {
      if (e.target.closest('.nj-wbtn')) return;
      if (o.maximizable) this.toggleMax();
    });
    el.addEventListener('mousedown', () => this.focus(), true);

    N.emit('wm:open', this);
  }

  Win.prototype.setTitle = function (t) {
    this.title = t;
    this._ttitle.textContent = t;
    N.emit('wm:title', this);
  };
  Win.prototype.setIcon = function (src) {
    this.icon = src;
    this._ticon.src = src;
    this._ticon.style.visibility = '';
    N.emit('wm:title', this);
  };

  Win.prototype.focus = function () {
    if (this.closed) return;
    if (focused && focused !== this) focused.el.classList.remove('focused');
    focused = this;
    this.el.classList.add('focused');
    this.el.style.zIndex = ++zTop;
    if (this.minimized) this.restore();
    N.emit('wm:focus', this);
  };

  Win.prototype.minimize = function () {
    if (!this.opts.minimizable || this.minimized) return;
    this.minimized = true;
    this.el.classList.add('minimizing');
    setTimeout(() => { if (this.minimized) this.el.style.display = 'none'; this.el.classList.remove('minimizing'); }, 180);
    if (focused === this) { focused = null; this.el.classList.remove('focused'); }
    N.sound && N.sound.play('minimize');
    N.emit('wm:minimize', this);
    focusNext();
  };

  Win.prototype.restore = function () {
    if (!this.minimized) return;
    this.minimized = false;
    this.el.style.display = '';
    this.el.classList.add('opening');
    setTimeout(() => this.el.classList.remove('opening'), 200);
    N.emit('wm:restore', this);
  };

  Win.prototype.toggleMax = function () {
    if (!this.opts.maximizable) return;
    const b = bounds();
    if (this.maximized) {
      const r = this._restore;
      this.el.classList.add('snapping');
      this.el.classList.remove('maximized');
      if (r) Object.assign(this.el.style, { left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px' });
      this.maximized = false;
      setTimeout(() => this.el.classList.remove('snapping'), 220);
    } else {
      this._restore = this.rect();
      this.el.classList.add('snapping', 'maximized');
      Object.assign(this.el.style, { left: '0px', top: '0px', width: b.w + 'px', height: b.h + 'px' });
      this.maximized = true;
      setTimeout(() => this.el.classList.remove('snapping'), 220);
    }
    N.sound && N.sound.play('maximize');
    N.emit('wm:resize', this);
  };

  Win.prototype.rect = function () {
    return { x: parseInt(this.el.style.left, 10) || 0, y: parseInt(this.el.style.top, 10) || 0,
             w: this.el.offsetWidth, h: this.el.offsetHeight };
  };
  Win.prototype.setRect = function (r) {
    if (r.x !== undefined) this.el.style.left = Math.round(r.x) + 'px';
    if (r.y !== undefined) this.el.style.top = Math.round(r.y) + 'px';
    if (r.w !== undefined) this.el.style.width = Math.round(r.w) + 'px';
    if (r.h !== undefined) this.el.style.height = Math.round(r.h) + 'px';
    N.emit('wm:resize', this);
  };

  /** Register a callback to run when this window closes. */
  Win.prototype.onClose = function (fn) { this._closers.push(fn); return this; };

  Win.prototype.close = function () {
    if (this.closed) return;
    // allow an app to veto
    for (let i = 0; i < this._closers.length; i++) {
      try { if (this._closers[i](this) === false) return; }
      catch (e) { console.error(e); }
    }
    this.closed = true;
    this.el.classList.add('closing');
    N.sound && N.sound.play('close');
    setTimeout(() => { if (this.el.parentNode) this.el.parentNode.removeChild(this.el); }, 150);
    const i = windows.indexOf(this);
    if (i > -1) windows.splice(i, 1);
    if (focused === this) focused = null;
    N.emit('wm:close', this);
    focusNext();
  };

  function focusNext() {
    const live = windows.filter(w => !w.closed && !w.minimized);
    if (live.length) live[live.length - 1].focus();
  }

  /* ================= DRAG ================= */
  function wireDrag(win) {
    let start = null, snapTo = null;
    U.drag(win.titlebar, {
      ignore: '.nj-wbtn',
      start(p) {
        win.focus();
        start = win.rect();
        // Dragging a maximised window un-maximises it under the cursor.
        if (win.maximized) {
          const ratio = (p.x - start.x) / start.w;
          win.toggleMax();
          const r = win.rect();
          start = { x: p.x - r.w * ratio, y: p.y - 15, w: r.w, h: r.h };
          win.setRect({ x: start.x, y: start.y });
        }
        win.el.classList.add('dragging');
      },
      move(d, e) {
        if (!start) return;
        const b = bounds();
        let nx = start.x + d.dx, ny = start.y + d.dy;
        ny = U.clamp(ny, 0, b.h - 34);          // never drag titlebar off-screen
        nx = U.clamp(nx, -start.w + 90, b.w - 90);
        win.setRect({ x: nx, y: ny });

        // edge snap detection
        snapTo = null;
        const p = { x: e.clientX !== undefined ? e.clientX : d.x, y: e.clientY !== undefined ? e.clientY : d.y };
        if (p.y <= SNAP_EDGE) snapTo = { x: 0, y: 0, w: b.w, h: b.h, kind: 'max' };
        else if (p.x <= SNAP_EDGE) snapTo = { x: 0, y: 0, w: Math.round(b.w / 2), h: b.h, kind: 'left' };
        else if (p.x >= b.w - SNAP_EDGE) snapTo = { x: Math.round(b.w / 2), y: 0, w: Math.round(b.w / 2), h: b.h, kind: 'right' };
        showSnap(snapTo);
      },
      end() {
        win.el.classList.remove('dragging');
        hideSnap();
        if (snapTo) {
          win._restore = start;
          win.el.classList.add('snapping');
          if (snapTo.kind === 'max') { win.maximized = false; win.toggleMax(); }
          else win.setRect(snapTo);
          setTimeout(() => win.el.classList.remove('snapping'), 220);
          N.sound && N.sound.play('snap');
        }
        start = null; snapTo = null;
      }
    });
  }

  function showSnap(r) {
    if (!r) return hideSnap();
    if (!snapPreview) {
      snapPreview = U.el('div', { id: 'nj-snap-preview' });
      document.body.appendChild(snapPreview);
    }
    Object.assign(snapPreview.style, {
      display: 'block', left: r.x + 'px', top: r.y + 'px',
      width: r.w + 'px', height: r.h + 'px'
    });
  }
  function hideSnap() { if (snapPreview) snapPreview.style.display = 'none'; }

  /* ================= RESIZE ================= */
  function wireResize(win) {
    win.el.querySelectorAll('.nj-resize').forEach(h => {
      let start = null;
      const dir = h.dataset.dir;
      U.drag(h, {
        start() { win.focus(); start = win.rect(); win.el.classList.add('resizing'); },
        move(d) {
          if (!start) return;
          const o = win.opts, b = bounds();
          let { x, y, w, h: hh } = start;
          if (dir.indexOf('e') > -1) w = start.w + d.dx;
          if (dir.indexOf('s') > -1) hh = start.h + d.dy;
          if (dir.indexOf('w') > -1) { w = start.w - d.dx; x = start.x + d.dx; }
          if (dir.indexOf('n') > -1) { hh = start.h - d.dy; y = start.y + d.dy; }
          if (w < o.minWidth) { if (dir.indexOf('w') > -1) x -= (o.minWidth - w); w = o.minWidth; }
          if (hh < o.minHeight) { if (dir.indexOf('n') > -1) y -= (o.minHeight - hh); hh = o.minHeight; }
          if (y < 0) { hh += y; y = 0; }
          if (x < 0) { w += x; x = 0; }
          if (x + w > b.w) w = b.w - x;
          if (y + hh > b.h) hh = b.h - y;
          win.setRect({ x, y, w, h: hh });
        },
        end() { win.el.classList.remove('resizing'); start = null; }
      });
    });
  }

  /* ================= MANAGER ================= */
  const wm = {
    init(hostEl) {
      host = hostEl;
      window.addEventListener('resize', U.debounce(() => {
        const b = bounds();
        windows.forEach(w => {
          if (w.maximized) w.setRect({ x: 0, y: 0, w: b.w, h: b.h });
          else {
            const r = w.rect();
            if (r.x > b.w - 80) w.setRect({ x: Math.max(0, b.w - r.w) });
            if (r.y > b.h - 40) w.setRect({ y: Math.max(0, b.h - 60) });
          }
        });
      }, 140));
    },

    open(opts) { return new Win(opts); },
    list() { return windows.slice(); },
    focused() { return focused; },
    byId(id) { return windows.find(w => w.id === id) || null; },
    byApp(appId) { return windows.filter(w => w.appId === appId && !w.closed); },

    /** Minimise everything (Show Desktop). Toggles back on second call. */
    toggleShowDesktop() {
      const live = windows.filter(w => !w.closed);
      const anyVisible = live.some(w => !w.minimized);
      if (anyVisible) {
        this._hidden = live.filter(w => !w.minimized);
        this._hidden.forEach(w => w.minimize());
      } else if (this._hidden) {
        this._hidden.forEach(w => { w.restore(); w.focus(); });
        this._hidden = null;
      }
    },

    /** Cycle focus — Alt+Tab. */
    cycle(back) {
      const live = windows.filter(w => !w.closed);
      if (live.length < 2) return;
      const sorted = live.slice().sort((a, b) => (+a.el.style.zIndex || 0) - (+b.el.style.zIndex || 0));
      const target = back ? sorted[sorted.length - 2] : sorted[0];
      if (target) target.focus();
    },

    closeAll() { windows.slice().forEach(w => w.close()); },

    /** Cascade / tile helpers for the taskbar context menu. */
    cascade() {
      const b = bounds();
      let i = 0;
      windows.filter(w => !w.closed).forEach(w => {
        if (w.maximized) w.toggleMax();
        w.restore();
        w.el.classList.add('snapping');
        w.setRect({ x: 30 + i * 26, y: 24 + i * 26, w: Math.min(700, b.w - 120), h: Math.min(480, b.h - 120) });
        w.focus();
        setTimeout(() => w.el.classList.remove('snapping'), 220);
        i++;
      });
    },
    tile() {
      const live = windows.filter(w => !w.closed && !w.minimized);
      if (!live.length) return;
      const b = bounds();
      const cols = Math.ceil(Math.sqrt(live.length));
      const rows = Math.ceil(live.length / cols);
      live.forEach((w, i) => {
        if (w.maximized) { w.maximized = false; w.el.classList.remove('maximized'); }
        const cw = Math.floor(b.w / cols), ch = Math.floor(b.h / rows);
        w.el.classList.add('snapping');
        w.setRect({ x: (i % cols) * cw, y: Math.floor(i / cols) * ch, w: cw, h: ch });
        setTimeout(() => w.el.classList.remove('snapping'), 220);
      });
    }
  };

  N.wm = wm;

})(window.N = window.N || {});
