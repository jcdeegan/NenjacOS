/* ============================================================
   NenjacOS — KERNEL
   Event bus, persistent storage, utilities, icon factory.
   Loaded before everything else. Owns no UI.
   ============================================================ */
(function (N) {
  'use strict';

  /* ================= EVENT BUS ================= */
  const listeners = Object.create(null);
  N.on = (evt, fn) => { (listeners[evt] = listeners[evt] || []).push(fn); return () => N.off(evt, fn); };
  N.off = (evt, fn) => { const a = listeners[evt]; if (a) { const i = a.indexOf(fn); if (i > -1) a.splice(i, 1); } };
  N.emit = (evt, data) => {
    (listeners[evt] || []).slice().forEach(fn => {
      try { fn(data); } catch (e) { console.error('[nenjac] listener failed for "' + evt + '"', e); }
    });
  };

  /* ================= PERSISTENT STORAGE =================
     One namespaced key per subsystem. Fails soft: if localStorage
     is unavailable (private mode, file:// quirks), fall back to an
     in-memory shim so the OS still boots — it just forgets. */
  const PREFIX = 'nenjacos.v7.';
  let backing;
  try {
    const probe = PREFIX + '__probe';
    window.localStorage.setItem(probe, '1');
    window.localStorage.removeItem(probe);
    backing = window.localStorage;
  } catch (e) {
    console.warn('[nenjac] persistent storage unavailable; session will not be saved.');
    const mem = Object.create(null);
    backing = {
      getItem: k => (k in mem ? mem[k] : null),
      setItem: (k, v) => { mem[k] = String(v); },
      removeItem: k => { delete mem[k]; },
      get length() { return Object.keys(mem).length; },
      key: i => Object.keys(mem)[i]
    };
    N.storageVolatile = true;
  }

  N.store = {
    get(key, fallback) {
      try {
        const raw = backing.getItem(PREFIX + key);
        if (raw === null || raw === undefined) return fallback;
        return JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { backing.setItem(PREFIX + key, JSON.stringify(value)); return true; }
      catch (e) {
        console.warn('[nenjac] write failed for "' + key + '" — disk may be full', e);
        N.emit('storage:full', { key });
        return false;
      }
    },
    remove(key) { try { backing.removeItem(PREFIX + key); } catch (e) {} },
    /** Nuke every NenjacOS key. Used by Bezel > Reset. */
    wipe() {
      try {
        const doomed = [];
        for (let i = 0; i < backing.length; i++) {
          const k = backing.key(i);
          if (k && k.indexOf(PREFIX) === 0) doomed.push(k);
        }
        doomed.forEach(k => backing.removeItem(k));
      } catch (e) {}
    },
    /** Rough footprint in KB, for the Vitals disk readout. */
    footprint() {
      let bytes = 0;
      try {
        for (let i = 0; i < backing.length; i++) {
          const k = backing.key(i);
          if (k && k.indexOf(PREFIX) === 0) bytes += k.length + (backing.getItem(k) || '').length;
        }
      } catch (e) {}
      return Math.round(bytes / 1024);
    }
  };

  /* ================= UTILITIES ================= */
  const U = N.util = {
    uid: (p) => (p || 'id') + '-' + Math.random().toString(36).slice(2, 9),

    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),

    /** Escape for safe insertion into innerHTML. Used everywhere. */
    esc(s) {
      return String(s === null || s === undefined ? '' : s)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },

    /** Element factory: el('div.cls#id', {attrs}, [children|string]) */
    el(spec, attrs, children) {
      let tag = 'div', cls = [], id = null;
      const m = String(spec).match(/^([a-z0-9]+)?((?:\.[^.#]+)*)?(?:#([^.#]+))?$/i);
      if (m) {
        if (m[1]) tag = m[1];
        if (m[2]) cls = m[2].split('.').filter(Boolean);
        if (m[3]) id = m[3];
      }
      const node = document.createElement(tag);
      if (cls.length) node.className = cls.join(' ');
      if (id) node.id = id;
      if (attrs) Object.keys(attrs).forEach(k => {
        const v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'dataset') Object.assign(node.dataset, v);
        else if (k.indexOf('on') === 0 && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
        else node.setAttribute(k, v === true ? '' : v);
      });
      if (children !== null && children !== undefined) {
        (Array.isArray(children) ? children : [children]).forEach(c => {
          if (c === null || c === undefined || c === false) return;
          node.appendChild(typeof c === 'string' || typeof c === 'number'
            ? document.createTextNode(String(c)) : c);
        });
      }
      return node;
    },

    /** Deterministic pseudo-random from a string — keeps generated
        lore stable across reloads without storing it. */
    hash(str) {
      let h = 2166136261;
      for (let i = 0; i < String(str).length; i++) {
        h ^= String(str).charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return Math.abs(h);
    },
    seeded(seed) {
      let s = U.hash(seed) || 1;
      return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
    },
    pick(arr, rnd) { return arr[Math.floor((rnd ? rnd() : Math.random()) * arr.length)]; },

    /** Human-readable byte sizes. */
    bytes(n) {
      if (n === null || n === undefined) return '—';
      if (n < 1024) return n + ' B';
      if (n < 1048576) return (n / 1024).toFixed(1) + ' KB';
      if (n < 1073741824) return (n / 1048576).toFixed(1) + ' MB';
      return (n / 1073741824).toFixed(2) + ' GB';
    },

    /** Relative time, Nenjac-flavoured. */
    ago(ts) {
      const s = Math.floor((Date.now() - ts) / 1000);
      if (s < 45) return 'just now';
      if (s < 3600) return Math.floor(s / 60) + 'm ago';
      if (s < 86400) return Math.floor(s / 3600) + 'h ago';
      if (s < 604800) return Math.floor(s / 86400) + 'd ago';
      return new Date(ts).toLocaleDateString();
    },

    fmtDate(ts) {
      return new Date(ts).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) +
             ' ' + new Date(ts).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
    },

    debounce(fn, ms) {
      let t; return function () { clearTimeout(t); const a = arguments, c = this; t = setTimeout(() => fn.apply(c, a), ms || 120); };
    },

    /** Load an <img> and report whether it actually resolved. */
    imgOk(src) {
      return new Promise(res => {
        const i = new Image();
        i.onload = () => res(true); i.onerror = () => res(false);
        i.src = src;
      });
    },

    /** Make an element draggable by a handle. Returns a teardown fn. */
    drag(handle, opts) {
      const o = opts || {};
      let active = false, sx = 0, sy = 0;
      function down(e) {
        if (e.button !== undefined && e.button !== 0) return;
        if (o.ignore && e.target.closest(o.ignore)) return;
        active = true;
        const p = pt(e); sx = p.x; sy = p.y;
        document.body.classList.add('nj-noselect');
        if (o.start) o.start(p, e);
        window.addEventListener('mousemove', move, { passive: false });
        window.addEventListener('mouseup', up);
        window.addEventListener('touchmove', move, { passive: false });
        window.addEventListener('touchend', up);
        e.preventDefault();
      }
      function move(e) {
        if (!active) return;
        const p = pt(e);
        if (o.move) o.move({ x: p.x, y: p.y, dx: p.x - sx, dy: p.y - sy }, e);
        e.preventDefault();
      }
      function up(e) {
        if (!active) return;
        active = false;
        document.body.classList.remove('nj-noselect');
        window.removeEventListener('mousemove', move);
        window.removeEventListener('mouseup', up);
        window.removeEventListener('touchmove', move);
        window.removeEventListener('touchend', up);
        if (o.end) o.end(pt(e), e);
      }
      function pt(e) {
        const t = (e.touches && e.touches[0]) || (e.changedTouches && e.changedTouches[0]) || e;
        return { x: t.clientX || 0, y: t.clientY || 0 };
      }
      handle.addEventListener('mousedown', down);
      handle.addEventListener('touchstart', down, { passive: false });
      return () => {
        handle.removeEventListener('mousedown', down);
        handle.removeEventListener('touchstart', down);
      };
    }
  };

  /* ================= ICON FACTORY =================
     NenjacOS icons are generated, not shipped as PNGs. Each is a
     glossy rounded tile with a light sweep, a glyph, and a bottom
     bounce — the Frutiger Aero recipe, in SVG so it scales.       */
  const ICONS = Object.create(null);

  N.icon = {
    /**
     * Build an SVG data-URI icon.
     * @param {string} glyph  inner SVG markup (path/text), drawn in a 64x64 box
     * @param {string[]} grad [light, dark] tile colours
     */
    make(glyph, grad, opts) {
      const o = opts || {};
      const key = glyph + '|' + grad.join(',') + '|' + JSON.stringify(o);
      if (ICONS[key]) return ICONS[key];
      const r = o.radius === undefined ? 13 : o.radius;
      const id = 'g' + U.hash(key).toString(36).slice(0, 6);
      const svg =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
        '<defs>' +
          '<linearGradient id="b' + id + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="' + grad[0] + '"/>' +
            '<stop offset="1" stop-color="' + grad[1] + '"/>' +
          '</linearGradient>' +
          '<linearGradient id="s' + id + '" x1="0" y1="0" x2="0" y2="1">' +
            '<stop offset="0" stop-color="#fff" stop-opacity=".78"/>' +
            '<stop offset="1" stop-color="#fff" stop-opacity=".08"/>' +
          '</linearGradient>' +
          '<radialGradient id="w' + id + '" cx=".5" cy="1.05" r=".62">' +
            '<stop offset="0" stop-color="#fff" stop-opacity=".40"/>' +
            '<stop offset="1" stop-color="#fff" stop-opacity="0"/>' +
          '</radialGradient>' +
        '</defs>' +
        (o.bare ? '' :
          '<rect x="3" y="3" width="58" height="58" rx="' + r + '" fill="url(#b' + id + ')"/>' +
          '<rect x="3" y="3" width="58" height="58" rx="' + r + '" fill="url(#w' + id + ')"/>' +
          '<path d="M3 ' + (3 + r) + 'a' + r + ' ' + r + ' 0 0 1 ' + r + '-' + r + 'h' + (58 - 2 * r) +
            'a' + r + ' ' + r + ' 0 0 1 ' + r + ' ' + r + 'v14c-10 7-48 7-58 0z" fill="url(#s' + id + ')"/>' +
          '<rect x="3.5" y="3.5" width="57" height="57" rx="' + r + '" fill="none" stroke="#fff" stroke-opacity=".55"/>' +
          '<rect x="2.5" y="2.5" width="59" height="59" rx="' + (r + 1) + '" fill="none" stroke="#000" stroke-opacity=".22"/>'
        ) +
        glyph +
        '</svg>';
      const uri = 'data:image/svg+xml;charset=utf8,' + encodeURIComponent(svg);
      ICONS[key] = uri;
      return uri;
    },

    /** Convenience: a centred emoji-ish text glyph. */
    text(ch, grad, opts) {
      const o = opts || {};
      const g = '<text x="32" y="' + (o.y || 44) + '" font-size="' + (o.size || 32) + '" text-anchor="middle" ' +
        'font-family="Segoe UI,Tahoma,sans-serif" font-weight="700" fill="' + (o.fill || '#fff') +
        '" opacity="' + (o.op || '.95') + '" style="paint-order:stroke;stroke:rgba(0,0,0,.22);stroke-width:1.2px">' +
        U.esc(ch) + '</text>';
      return N.icon.make(g, grad, o);
    },

    /** A character portrait framed as a glossy tile (used for people). */
    portrait(charId, grad) {
      const c = N.chars && N.chars.get(charId);
      return { tile: N.icon.make('', grad || ['#e8f2fb', '#9dc0dd']), photo: c ? c.img : null };
    }
  };

  /* ================= LOG =================
     Written to by the OS, readable in Backtalk via `dmesg`. */
  const LOG = [];
  N.log = (level, src, msg) => {
    const e = { t: Date.now(), level: level, src: src, msg: msg };
    LOG.push(e);
    if (LOG.length > 400) LOG.shift();
    return e;
  };
  N.getLog = () => LOG.slice();

  N.log('info', 'kernel', 'Kernel online. Build ' + (N.lore ? N.lore.SYSTEM.build : '?'));

})(window.N = window.N || {});
