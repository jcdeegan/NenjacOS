/* ============================================================
   NenjacOS — UI SERVICES
   Context menus, dialogs, notifications, tooltips, sound.
   Every app talks to the OS through these.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  /* ================= CONTEXT / DROPDOWN MENUS ================= */
  let openMenu = null;

  function closeMenu() {
    if (openMenu) {
      if (openMenu._sub && openMenu._sub.parentNode) openMenu._sub.remove();
      openMenu.remove();
      openMenu = null;
    }
    document.querySelectorAll('.nj-menu[data-submenu]').forEach(s => s.remove());
    document.querySelectorAll('.nj-menubar > .menu.open').forEach(m => m.classList.remove('open'));
  }

  /**
   * items: [{ label, icon, accel, disabled, checked, onClick, sub:[...] } | '-' ]
   */
  function menu(x, y, items, opts) {
    closeMenu();
    const o = opts || {};
    const m = U.el('div.nj-menu');
    if (o.width) m.style.minWidth = o.width + 'px';

    items.forEach(it => {
      if (it === '-' || it === null) { m.appendChild(U.el('div.sep')); return; }
      if (it.heading) { m.appendChild(U.el('div.heading', { text: it.heading })); return; }
      const row = U.el('div.item' + (it.disabled ? '.disabled' : ''));
      const ic = U.el('div.ic');
      if (it.checked) ic.textContent = '✓';
      else if (it.icon) {
        if (/^(data:|assets\/|https?:)/.test(it.icon)) {
          const img = U.el('img', { src: it.icon, alt: '' });
          img.onerror = function () { this.remove(); };
          ic.appendChild(img);
        } else ic.textContent = it.icon;
      }
      row.appendChild(ic);
      row.appendChild(U.el('div', { text: it.label, style: { flex: '1' } }));
      if (it.accel) row.appendChild(U.el('div.accel', { text: it.accel }));
      if (it.sub) row.appendChild(U.el('div.accel', { text: '▸' }));

      if (!it.disabled) {
        if (it.sub) {
          // Submenus open beside their parent and both stay alive until a
          // click lands outside either one.
          let subTimer, sub = null;
          const openSub = () => {
            if (sub && sub.parentNode) return;
            const r = row.getBoundingClientRect();
            sub = U.el('div.nj-menu');
            sub.dataset.submenu = '1';
            it.sub.forEach(si => {
              if (si === '-') { sub.appendChild(U.el('div.sep')); return; }
              const sr = U.el('div.item' + (si.disabled ? '.disabled' : ''));
              sr.appendChild(U.el('div.ic', { text: si.checked ? '✓' : (si.icon || '') }));
              sr.appendChild(U.el('div', { text: si.label, style: { flex: '1' } }));
              if (si.accel) sr.appendChild(U.el('div.accel', { text: si.accel }));
              if (!si.disabled) sr.addEventListener('click', ev => {
                ev.stopPropagation();
                closeMenu();
                if (si.onClick) si.onClick(ev);
              });
              sub.appendChild(sr);
            });
            document.body.appendChild(sub);
            const sr2 = sub.getBoundingClientRect();
            let sx = r.right - 4, sy = r.top - 4;
            if (sx + sr2.width > window.innerWidth - 6) sx = Math.max(4, r.left - sr2.width + 4);
            if (sy + sr2.height > window.innerHeight - 6) sy = Math.max(4, window.innerHeight - sr2.height - 6);
            sub.style.left = sx + 'px';
            sub.style.top = sy + 'px';
            m._sub = sub;
          };
          row.addEventListener('mouseenter', () => { clearTimeout(subTimer); subTimer = setTimeout(openSub, 160); });
          row.addEventListener('mouseleave', () => clearTimeout(subTimer));
          row.addEventListener('click', e => { e.stopPropagation(); clearTimeout(subTimer); openSub(); });
        } else {
          row.addEventListener('click', e => {
            e.stopPropagation();
            closeMenu();
            if (it.onClick) it.onClick(e);
          });
        }
      }
      m.appendChild(row);
    });

    document.body.appendChild(m);
    // keep on-screen
    const r = m.getBoundingClientRect();
    let nx = x, ny = y;
    if (nx + r.width > window.innerWidth - 6) nx = Math.max(4, x - r.width);
    if (ny + r.height > window.innerHeight - 6) ny = Math.max(4, window.innerHeight - r.height - 6);
    m.style.left = nx + 'px';
    m.style.top = ny + 'px';
    openMenu = m;
    return m;
  }

  document.addEventListener('mousedown', e => {
    if (openMenu && !e.target.closest('.nj-menu')) closeMenu();
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  window.addEventListener('blur', closeMenu);

  /* ================= MENUBAR helper ================= */
  /** defs: [{ label:'File', items:[...] }, ...] → returns a .nj-menubar element */
  function menubar(defs) {
    const bar = U.el('div.nj-menubar');
    defs.forEach(d => {
      const b = U.el('div.menu', { text: d.label });
      const show = () => {
        const r = b.getBoundingClientRect();
        closeMenu();
        b.classList.add('open');
        const items = typeof d.items === 'function' ? d.items() : d.items;
        const m = menu(r.left, r.bottom, items);
        const clean = () => b.classList.remove('open');
        m.addEventListener('mousedown', e => e.stopPropagation());
        setTimeout(() => {
          const off = () => { clean(); document.removeEventListener('mousedown', off, true); };
          document.addEventListener('mousedown', off, true);
        }, 0);
      };
      b.addEventListener('click', show);
      b.addEventListener('mouseenter', () => {
        if (bar.querySelector('.menu.open') && !b.classList.contains('open')) show();
      });
      bar.appendChild(b);
    });
    return bar;
  }

  /* ================= DIALOGS ================= */
  const DIALOG_ICONS = {
    info:    N.icon.text('i', ['#7ec0f0', '#1f6fbe'], { size: 38, y: 46 }),
    warn:    N.icon.text('!', ['#ffd76a', '#e08607'], { size: 38, y: 46 }),
    error:   N.icon.text('×', ['#f0685f', '#b3141c'], { size: 46, y: 48 }),
    ask:     N.icon.text('?', ['#b9a0ee', '#593aa8'], { size: 38, y: 46 }),
    success: N.icon.text('✓', ['#b6e86a', '#3c8a15'], { size: 34, y: 45 })
  };

  /**
   * dialog({ title, message, detail, kind, buttons:[{label,value,primary,danger}],
   *          input:{label,value,placeholder}, icon })
   * → Promise resolving to the chosen button's value (or input string).
   */
  function dialog(cfg) {
    const c = Object.assign({ title: 'NenjacOS', kind: 'info', buttons: [{ label: 'OK', value: true, primary: true }] }, cfg);
    return new Promise(resolve => {
      const win = N.wm.open({
        title: c.title,
        icon: c.icon || DIALOG_ICONS[c.kind] || DIALOG_ICONS.info,
        width: c.width || 430, height: c.height || (c.input ? 220 : 190),
        resizable: false, maximizable: false, minimizable: false,
        dialog: true, appId: 'system.dialog'
      });

      const wrap = U.el('div', { style: { display: 'flex', flexDirection: 'column', height: '100%' } });
      const bodyEl = U.el('div.nj-dialog-body');
      const dico = U.el('img.dico', { src: c.icon || DIALOG_ICONS[c.kind] || DIALOG_ICONS.info, alt: '' });
      const txt = U.el('div.dtext');
      if (c.heading) txt.appendChild(U.el('h3', { text: c.heading }));
      txt.appendChild(U.el('div', { html: U.esc(c.message || '').replace(/\n/g, '<br>') }));
      if (c.detail) txt.appendChild(U.el('div', {
        text: c.detail, style: { marginTop: '7px', fontSize: 'var(--fs-sm)', color: 'var(--nj-text-dim)' }
      }));

      let input;
      if (c.input) {
        input = U.el('input.nj-input', {
          type: 'text', value: c.input.value || '', placeholder: c.input.placeholder || '',
          style: { width: '100%', marginTop: '10px' }
        });
        txt.appendChild(input);
      }
      bodyEl.appendChild(dico); bodyEl.appendChild(txt);

      const foot = U.el('div.nj-dialog-foot');
      const done = v => { win._result = v; resolve(v); win.close(); };
      c.buttons.forEach(b => {
        const btn = U.el('button.nj-btn' + (b.primary ? '.primary' : '') + (b.danger ? '.danger' : ''), { text: b.label });
        btn.addEventListener('click', () => done(b.value !== undefined ? b.value : b.label));
        foot.appendChild(btn);
      });

      wrap.appendChild(bodyEl);
      wrap.appendChild(U.el('div', { style: { flex: '1' } }));
      wrap.appendChild(foot);
      win.content.appendChild(wrap);
      win.onClose(() => { if (win._result === undefined) resolve(c.input ? null : false); });

      setTimeout(() => {
        if (input) { input.focus(); input.select(); }
        else { const p = foot.querySelector('.primary') || foot.querySelector('.nj-btn'); if (p) p.focus(); }
      }, 60);

      wrap.addEventListener('keydown', e => {
        if (e.key === 'Enter' && input) {
          const pb = c.buttons.find(b => b.primary) || c.buttons[0];
          done(pb.value !== undefined ? pb.value : pb.label);
        }
      });

      N.sound && N.sound.play(c.kind === 'error' ? 'error' : c.kind === 'warn' ? 'warn' : 'dialog');
      if (c.input) input && setTimeout(() => input.focus(), 80);
      // expose input value on resolve
      if (c.input) {
        const orig = done;
        foot.querySelectorAll('.nj-btn').forEach((btn, i) => {
          btn.onclick = () => {
            const b = c.buttons[i];
            const v = (b.value !== undefined ? b.value : b.label);
            orig(v === false || v === null ? v : (input ? input.value : v));
          };
        });
      }
    });
  }

  const alert = (message, title, kind) =>
    dialog({ message, title: title || 'NenjacOS', kind: kind || 'info' });

  const confirm = (message, title, opts) =>
    dialog(Object.assign({
      message, title: title || 'Confirm', kind: 'ask',
      buttons: [{ label: 'Cancel', value: false }, { label: 'OK', value: true, primary: true }]
    }, opts || {}));

  const prompt = (message, defaultValue, title) =>
    dialog({
      message, title: title || 'NenjacOS', kind: 'ask',
      input: { value: defaultValue || '' },
      buttons: [{ label: 'Cancel', value: false }, { label: 'OK', value: true, primary: true }]
    });

  /* ================= NOTIFICATIONS ================= */
  let notifHost = null;
  const notifHistory = [];

  function notify(cfg) {
    const c = typeof cfg === 'string' ? { message: cfg } : (cfg || {});
    if (!notifHost) notifHost = document.getElementById('nj-notifications');
    if (!notifHost) return null;

    notifHistory.unshift({ t: Date.now(), title: c.title, message: c.message, source: c.source });
    if (notifHistory.length > 60) notifHistory.pop();

    if (N.settings && N.settings.get('doNotDisturb') && !c.force) {
      N.emit('notify:suppressed', c);
      return null;
    }

    const n = U.el('div.nj-notif');
    const ic = U.el('div.nic');
    const src = c.icon || (c.character && N.chars.img(c.character));
    if (src) {
      const img = U.el('img', { src, alt: '' });
      img.onerror = function () { this.remove(); };
      ic.appendChild(img);
    }
    const body = U.el('div.nbody');
    if (c.title) body.appendChild(U.el('div.nt', { text: c.title }));
    body.appendChild(U.el('div.nm', { html: U.esc(c.message || '').replace(/\n/g, '<br>') }));
    if (c.source) body.appendChild(U.el('div.nsrc', { text: c.source }));

    const close = U.el('div.nclose', { text: '×', title: 'Dismiss' });
    n.appendChild(ic); n.appendChild(body); n.appendChild(close);

    const dismiss = () => {
      if (n.dataset.gone) return;
      n.dataset.gone = '1';
      n.classList.add('leaving');
      setTimeout(() => n.remove(), 210);
    };
    close.addEventListener('click', e => { e.stopPropagation(); dismiss(); });
    if (c.onClick) n.addEventListener('click', () => { c.onClick(); dismiss(); });

    notifHost.appendChild(n);
    // cap visible stack
    while (notifHost.children.length > 4) notifHost.firstChild.remove();
    if (c.timeout !== 0) setTimeout(dismiss, c.timeout || 7000);
    N.sound && N.sound.play(c.sound || 'notify');
    N.emit('notify', c);
    return { dismiss };
  }
  notify.history = () => notifHistory.slice();
  notify.clear = () => { notifHistory.length = 0; };

  /* ================= TOOLTIPS ================= */
  let tip = null, tipTimer = null;
  function showTip(target, text, title) {
    hideTip();
    tipTimer = setTimeout(() => {
      tip = U.el('div.nj-tooltip');
      if (title) tip.appendChild(U.el('b', { text: title }));
      tip.appendChild(document.createTextNode(text));
      document.body.appendChild(tip);
      const r = target.getBoundingClientRect(), t = tip.getBoundingClientRect();
      let x = r.left, y = r.bottom + 7;
      if (x + t.width > window.innerWidth - 8) x = window.innerWidth - t.width - 8;
      if (y + t.height > window.innerHeight - 8) y = r.top - t.height - 7;
      tip.style.left = Math.max(4, x) + 'px';
      tip.style.top = Math.max(4, y) + 'px';
    }, 520);
  }
  function hideTip() { clearTimeout(tipTimer); if (tip) { tip.remove(); tip = null; } }

  /** Attach a tooltip declaratively: N.ui.tip(el, 'text', 'Title') */
  function attachTip(el, text, title) {
    el.addEventListener('mouseenter', () => showTip(el, text, title));
    el.addEventListener('mouseleave', hideTip);
    el.addEventListener('mousedown', hideTip);
    return el;
  }

  /* ================= SOUND =================
     Synthesised with WebAudio — no audio files needed for UI chirps,
     which keeps the whole OS self-contained. Real music assets are
     played by the media apps separately. */
  const SoundSystem = (function () {
    let ctx = null, master = null, ready = false;

    function ensure() {
      if (ctx) return ctx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0.5;
        master.connect(ctx.destination);
        ready = true;
      } catch (e) { return null; }
      return ctx;
    }

    /** A short additive blip. notes = [{f, t, d, type, g}] */
    function play(name, opts) {
      if (N.settings && N.settings.get('muted')) return;
      const recipe = RECIPES[name];
      if (!recipe) return;
      const c = ensure();
      if (!c) return;
      if (c.state === 'suspended') c.resume().catch(() => {});
      const vol = (N.settings ? N.settings.get('volume', 70) : 70) / 100;
      if (master) master.gain.value = 0.5 * vol;
      const t0 = c.currentTime + 0.005;
      recipe.forEach(v => {
        try {
          const osc = c.createOscillator();
          const g = c.createGain();
          osc.type = v.type || 'sine';
          osc.frequency.setValueAtTime(v.f, t0 + (v.t || 0));
          if (v.f2) osc.frequency.exponentialRampToValueAtTime(v.f2, t0 + (v.t || 0) + (v.d || 0.1));
          g.gain.setValueAtTime(0.0001, t0 + (v.t || 0));
          g.gain.exponentialRampToValueAtTime((v.g || 0.22) * (opts && opts.gain ? opts.gain : 1), t0 + (v.t || 0) + 0.012);
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + (v.t || 0) + (v.d || 0.1));
          osc.connect(g); g.connect(master);
          osc.start(t0 + (v.t || 0));
          osc.stop(t0 + (v.t || 0) + (v.d || 0.1) + 0.03);
        } catch (e) {}
      });
    }

    /* The NenjacOS sound palette. Bright, wet, major-key —
       an operating system that is happy to see you. */
    const RECIPES = {
      startup: [
        { f: 523.25, t: 0.00, d: 0.42, type: 'triangle', g: 0.20 },
        { f: 659.25, t: 0.11, d: 0.42, type: 'triangle', g: 0.19 },
        { f: 783.99, t: 0.22, d: 0.52, type: 'triangle', g: 0.20 },
        { f: 1046.5, t: 0.33, d: 0.85, type: 'sine',     g: 0.22 },
        { f: 1567.9, t: 0.36, d: 0.70, type: 'sine',     g: 0.07 }
      ],
      shutdown: [
        { f: 783.99, t: 0.00, d: 0.35, type: 'triangle', g: 0.19 },
        { f: 659.25, t: 0.13, d: 0.35, type: 'triangle', g: 0.18 },
        { f: 523.25, t: 0.26, d: 0.30, type: 'triangle', g: 0.17 },
        { f: 349.23, t: 0.38, d: 0.90, type: 'sine',     g: 0.20 }
      ],
      login:    [{ f: 880, d: 0.14, type: 'sine', g: 0.16 }, { f: 1318.5, t: 0.09, d: 0.30, type: 'sine', g: 0.16 }],
      notify:   [{ f: 1174.7, d: 0.10, type: 'sine', g: 0.15 }, { f: 1567.9, t: 0.07, d: 0.20, type: 'sine', g: 0.13 }],
      dialog:   [{ f: 987.8, d: 0.09, type: 'sine', g: 0.13 }, { f: 1318.5, t: 0.055, d: 0.16, type: 'sine', g: 0.11 }],
      error:    [{ f: 233.1, d: 0.16, type: 'square', g: 0.13 }, { f: 174.6, t: 0.13, d: 0.30, type: 'square', g: 0.13 }],
      warn:     [{ f: 622.3, d: 0.11, type: 'triangle', g: 0.15 }, { f: 466.2, t: 0.10, d: 0.22, type: 'triangle', g: 0.14 }],
      success:  [{ f: 659.25, d: 0.10, type: 'sine', g: 0.15 }, { f: 987.8, t: 0.07, d: 0.13, type: 'sine', g: 0.15 }, { f: 1318.5, t: 0.15, d: 0.26, type: 'sine', g: 0.15 }],
      click:    [{ f: 2200, d: 0.022, type: 'square', g: 0.045 }],
      open:     [{ f: 587.3, d: 0.07, type: 'sine', g: 0.10 }, { f: 880, t: 0.05, d: 0.13, type: 'sine', g: 0.10 }],
      close:    [{ f: 660, d: 0.07, type: 'sine', g: 0.09 }, { f: 440, t: 0.05, d: 0.12, type: 'sine', g: 0.09 }],
      minimize: [{ f: 700, f2: 320, d: 0.14, type: 'sine', g: 0.10 }],
      maximize: [{ f: 420, f2: 840, d: 0.14, type: 'sine', g: 0.10 }],
      snap:     [{ f: 1320, d: 0.05, type: 'sine', g: 0.10 }, { f: 1760, t: 0.035, d: 0.09, type: 'sine', g: 0.08 }],
      trash:    [{ f: 300, f2: 120, d: 0.26, type: 'sawtooth', g: 0.10 }, { f: 900, t: 0.02, d: 0.09, type: 'square', g: 0.05 }],
      install:  [{ f: 523.25, d: 0.09, type: 'sine', g: 0.13 }, { f: 659.25, t: 0.08, d: 0.09, type: 'sine', g: 0.13 },
                 { f: 783.99, t: 0.16, d: 0.09, type: 'sine', g: 0.13 }, { f: 1046.5, t: 0.24, d: 0.34, type: 'sine', g: 0.16 }],
      uninstall:[{ f: 784, d: 0.09, type: 'sine', g: 0.12 }, { f: 523, t: 0.08, d: 0.09, type: 'sine', g: 0.12 }, { f: 392, t: 0.16, d: 0.28, type: 'sine', g: 0.12 }],
      key:      [{ f: 1800, d: 0.014, type: 'square', g: 0.028 }],
      camera:   [{ f: 2400, d: 0.03, type: 'square', g: 0.09 }, { f: 1200, t: 0.04, d: 0.05, type: 'square', g: 0.07 }],
      bsod:     [{ f: 110, d: 1.2, type: 'sawtooth', g: 0.10 }, { f: 87, t: 0.1, d: 1.1, type: 'square', g: 0.06 }]
    };

    return {
      play,
      /** Called on first user gesture to satisfy autoplay policy. */
      unlock() { const c = ensure(); if (c && c.state === 'suspended') c.resume().catch(() => {}); },
      isReady: () => ready
    };
  })();

  /* ================= EXPORT ================= */
  N.ui = { menu, closeMenu, menubar, dialog, alert, confirm, prompt, notify, tip: attachTip, hideTip, DIALOG_ICONS };
  N.sound = SoundSystem;

})(window.N = window.N || {});
