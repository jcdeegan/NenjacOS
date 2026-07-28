/* ============================================================
   BURGER RUN — Sizzle Interactive
   Sizzle's only licensed title, starring a local cheeseburger
   who the marketing materials describe as "normal".
   ------------------------------------------------------------
   Also contains COP TAG, published by Truncheon Digital Division
   as part of a community outreach initiative that no member of
   the community requested.
   ============================================================ */
(function (N) {
  'use strict';
  const U = N.util;

  /* ============ BURGER RUN ============ */
  N.apps.register('burgerrun', function (win) {
    win.setRect({ w: 700, h: 470 });
    const W = 640, H = 300;

    const root = U.el('div.gm-shell');
    win.content.appendChild(root);

    const bar = U.el('div.gm-bar');
    const scoreEl = U.el('div', { text: 'Score: 0', style: { fontWeight: '700' } });
    const bestEl = U.el('div.muted', { text: 'Best: ' + N.store.get('burgerrun.best', 0) });
    bar.appendChild(scoreEl);
    bar.appendChild(U.el('div', { style: { flex: '1' } }));
    bar.appendChild(bestEl);
    root.appendChild(bar);

    const area = U.el('div.gm-area');
    const stage = U.el('div.br-stage');
    const cv = U.el('canvas', { width: W, height: H, style: { width: W + 'px', height: H + 'px' } });
    stage.appendChild(cv);
    area.appendChild(stage);
    root.appendChild(area);

    const help = U.el('div.nj-statusbar');
    help.appendChild(U.el('div.cell', { text: 'SPACE / ↑ to jump' }));
    help.appendChild(U.el('div.cell', { text: 'Do not get caught' }));
    help.appendChild(U.el('div', { style: { flex: '1' } }));
    help.appendChild(U.el('div', { text: 'Sizzle Interactive' }));
    root.appendChild(help);

    const ctx = cv.getContext('2d');
    const sprites = {};
    ['deegs', 'chief', 'truncheon'].forEach(id => {
      const img = new Image();
      img.src = id === 'truncheon' ? 'assets/props/truncheon.png' : N.chars.img(id);
      sprites[id] = img;
    });

    let player, obstacles, speed, score, best, running, gameOver, groundY, raf, spawnT;

    function reset() {
      groundY = H - 52;
      player = { x: 70, y: groundY, vy: 0, w: 44, h: 44, onGround: true };
      obstacles = [];
      speed = 4.4;
      score = 0;
      best = N.store.get('burgerrun.best', 0);
      running = true; gameOver = false;
      spawnT = 0;
      loop();
    }

    function jump() {
      if (gameOver) { reset(); return; }
      if (player.onGround) {
        player.vy = -11.6;
        player.onGround = false;
        N.sound.play('click');
      }
    }

    function loop() {
      if (!running) return;
      // physics
      player.vy += 0.58;
      player.y += player.vy;
      if (player.y >= groundY) { player.y = groundY; player.vy = 0; player.onGround = true; }

      spawnT--;
      if (spawnT <= 0) {
        const kind = Math.random() < 0.32 ? 'chief' : 'truncheon';
        obstacles.push({ x: W + 20, kind, w: kind === 'chief' ? 40 : 30, h: kind === 'chief' ? 46 : 34 });
        spawnT = Math.max(46, 108 - score * 0.18) + Math.random() * 40;
      }

      obstacles.forEach(o => { o.x -= speed; });
      obstacles = obstacles.filter(o => o.x > -60);

      // collision
      obstacles.forEach(o => {
        const oy = groundY + 44 - o.h;
        if (player.x + player.w - 10 > o.x && player.x + 10 < o.x + o.w &&
            player.y + player.h - 8 > oy) {
          end();
        }
      });

      score += 0.15;
      speed += 0.0016;
      scoreEl.textContent = 'Score: ' + Math.floor(score);

      draw();
      raf = requestAnimationFrame(loop);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      // sky + ground
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#bfe8ff'); sky.addColorStop(0.6, '#6fbdf0');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.62);
      const grass = ctx.createLinearGradient(0, H * 0.62, 0, H);
      grass.addColorStop(0, '#9fd85f'); grass.addColorStop(1, '#3c8a15');
      ctx.fillStyle = grass; ctx.fillRect(0, H * 0.62, W, H * 0.38);

      // scrolling ground line
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2;
      const off = (Date.now() * speed * 0.06) % 40;
      ctx.beginPath();
      for (let x = -off; x < W; x += 40) { ctx.moveTo(x, groundY + 48); ctx.lineTo(x + 20, groundY + 48); }
      ctx.stroke();

      // clouds
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      for (let i = 0; i < 3; i++) {
        const cx = ((Date.now() * 0.02 + i * 260) % (W + 200)) - 100;
        ctx.beginPath();
        ctx.arc(cx, 46 + i * 22, 17, 0, 6.28);
        ctx.arc(cx + 20, 46 + i * 22, 22, 0, 6.28);
        ctx.arc(cx + 44, 46 + i * 22, 15, 0, 6.28);
        ctx.fill();
      }

      // player
      const bob = player.onGround ? Math.sin(Date.now() / 90) * 2 : 0;
      drawSprite(sprites.deegs, player.x, player.y + bob, player.w, player.h);

      // obstacles
      obstacles.forEach(o => {
        drawSprite(sprites[o.kind], o.x, groundY + 44 - o.h, o.w, o.h);
      });

      if (gameOver) {
        ctx.fillStyle = 'rgba(6,32,58,.72)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 30px Trebuchet MS, sans-serif';
        ctx.fillText('CAUGHT', W / 2, H / 2 - 14);
        ctx.font = '15px Tahoma, sans-serif';
        ctx.fillText('Score: ' + Math.floor(score) + '   ·   Best: ' + best, W / 2, H / 2 + 14);
        ctx.font = '13px Tahoma, sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,.75)';
        ctx.fillText('Press SPACE to run again', W / 2, H / 2 + 42);
        ctx.textAlign = 'left';
      }
    }

    function drawSprite(img, x, y, w, h) {
      if (img && img.complete && img.naturalWidth) {
        const ar = img.naturalWidth / img.naturalHeight;
        const dw = ar >= 1 ? w : h * ar;
        const dh = ar >= 1 ? w / ar : h;
        ctx.drawImage(img, x, y + (h - dh), dw, dh);
      } else {
        ctx.fillStyle = '#e8a35c';
        ctx.fillRect(x, y, w, h);
      }
    }

    function end() {
      running = false; gameOver = true;
      cancelAnimationFrame(raf);
      N.sound.play('error');
      const s = Math.floor(score);
      if (s > best) {
        best = s;
        N.store.set('burgerrun.best', s);
        bestEl.textContent = 'Best: ' + s;
        if (s > 40) N.settings.unlock('burgerrun_40');
        N.ui.notify({ title: 'Burger Run', message: 'New best: ' + s + '.',
          source: 'Sizzle Interactive', character: 'deegs' });
      }
      draw();
    }

    const key = e => {
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); jump(); }
    };
    win.el.tabIndex = -1;
    win.el.addEventListener('keydown', key);
    cv.addEventListener('mousedown', jump);
    setTimeout(() => win.el.focus(), 70);
    win.onClose(() => { running = false; cancelAnimationFrame(raf); });

    reset();
  });

  /* ============ COP TAG ============ */
  N.apps.register('coptag', function (win) {
    win.setRect({ w: 680, h: 560 });
    const W = 600, H = 400;

    const root = U.el('div.gm-shell');
    win.content.appendChild(root);

    const bar = U.el('div.gm-bar');
    const timeEl = U.el('div.gm-stat', { text: '0.0' });
    const lvlEl = U.el('div', { text: 'Round 1', style: { fontWeight: '700' } });
    bar.appendChild(lvlEl);
    bar.appendChild(U.el('div', { style: { flex: '1' } }));
    bar.appendChild(U.el('span', { text: 'Survived', style: { fontSize: 'var(--fs-sm)' } }));
    bar.appendChild(timeEl);
    root.appendChild(bar);

    const area = U.el('div.gm-area');
    const cv = U.el('canvas', { width: W, height: H,
      style: { width: W + 'px', height: H + 'px', borderRadius: 'var(--r-md)', boxShadow: 'var(--sh-3)', cursor: 'none' } });
    area.appendChild(cv);
    root.appendChild(area);

    const st = U.el('div.nj-statusbar');
    st.appendChild(U.el('div.cell', { text: 'Move with the mouse. You are not "it".' }));
    st.appendChild(U.el('div', { style: { flex: '1' } }));
    st.appendChild(U.el('div', { text: 'Truncheon Digital Division' }));
    root.appendChild(st);

    const ctx = cv.getContext('2d');
    const you = new Image(); you.src = N.chars.img('monoleg');
    const chief = new Image(); chief.src = N.chars.img('chief');

    let px = W / 2, py = H / 2, chasers, t0, running, raf, round;

    function reset() {
      px = W / 2; py = H - 60;
      round = 1;
      chasers = [{ x: 60, y: 60, sp: 1.35 }];
      t0 = Date.now();
      running = true;
      loop();
    }

    function loop() {
      if (!running) return;
      const elapsed = (Date.now() - t0) / 1000;
      timeEl.textContent = elapsed.toFixed(1);

      // difficulty ramps: a new Chief every 10 seconds
      const want = 1 + Math.floor(elapsed / 10);
      if (want > chasers.length && chasers.length < 7) {
        chasers.push({ x: Math.random() * W, y: Math.random() * 60, sp: 1.3 + chasers.length * 0.14 });
        round = chasers.length;
        lvlEl.textContent = 'Round ' + round;
        N.sound.play('warn');
      }

      chasers.forEach(c => {
        const dx = px - c.x, dy = py - c.y;
        const d = Math.hypot(dx, dy) || 1;
        c.x += (dx / d) * c.sp;
        c.y += (dy / d) * c.sp;
        if (d < 26) end(elapsed);
      });

      draw(elapsed);
      raf = requestAnimationFrame(loop);
    }

    function draw(elapsed) {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#cfe3f4'); g.addColorStop(1, '#8fb0c8');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      // grid "pavement"
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      chasers.forEach(c => {
        // menace glow
        ctx.fillStyle = 'rgba(200,20,25,.18)';
        ctx.beginPath(); ctx.arc(c.x, c.y, 30, 0, 6.28); ctx.fill();
        sprite(chief, c.x, c.y, 44);
      });
      sprite(you, px, py, 40);

      ctx.fillStyle = 'rgba(11,42,70,.55)';
      ctx.font = '12px Tahoma, sans-serif';
      ctx.fillText('You are not "it".', 10, H - 10);
    }

    function sprite(img, cx, cy, size) {
      if (img.complete && img.naturalWidth) {
        const ar = img.naturalWidth / img.naturalHeight;
        const w = ar >= 1 ? size : size * ar, h = ar >= 1 ? size / ar : size;
        ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
      } else { ctx.fillStyle = '#1c4f9c'; ctx.fillRect(cx - 15, cy - 15, 30, 30); }
    }

    function end(elapsed) {
      running = false;
      cancelAnimationFrame(raf);
      N.sound.play('error');
      const best = N.store.get('coptag.best', 0);
      const s = +elapsed.toFixed(1);
      if (s > best) N.store.set('coptag.best', s);
      if (s > 30) N.settings.unlock('coptag_30');

      ctx.fillStyle = 'rgba(120,10,15,.78)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      ctx.font = 'bold 34px Trebuchet MS, sans-serif';
      ctx.fillText('TAGGED', W / 2, H / 2 - 20);
      ctx.font = '15px Tahoma, sans-serif';
      ctx.fillText('Survived ' + s + ' seconds  ·  Best ' + Math.max(best, s), W / 2, H / 2 + 8);
      ctx.font = '13px Tahoma, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.fillText('Click to play again', W / 2, H / 2 + 36);
      ctx.textAlign = 'left';

      setTimeout(() => N.ui.notify({
        title: 'The Chief', character: 'chief', source: 'Cop Tag',
        message: U.pick([
          'Tagged. That is how the game works.',
          'Good hustle. Genuinely.',
          'You lasted ' + s + ' seconds. Monoleg averages four.',
          'Again. We are doing this again.'
        ])
      }), 400);
    }

    cv.addEventListener('mousemove', e => {
      const r = cv.getBoundingClientRect();
      px = U.clamp((e.clientX - r.left) * (W / r.width), 14, W - 14);
      py = U.clamp((e.clientY - r.top) * (H / r.height), 14, H - 14);
    });
    cv.addEventListener('click', () => { if (!running) reset(); });
    win.onClose(() => { running = false; cancelAnimationFrame(raf); });

    reset();
  });

})(window.N = window.N || {});
