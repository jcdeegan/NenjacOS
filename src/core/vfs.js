/* ============================================================
   NenjacOS — VIRTUAL FILE SYSTEM
   A real, persistent, hierarchical filesystem in localStorage.
   ------------------------------------------------------------
   Paths are POSIX-ish with a drive letter: "C:/Users/You/Documents"
   Nodes: { type:'dir'|'file', name, children{}, content, mime,
            created, modified, size, locked?, hidden?, system? }
   ============================================================ */
(function (N) {
  'use strict';

  const U = N.util;
  const ROOTKEY = 'vfs';

  /* ---------- node constructors ---------- */
  function dir(name, extra) {
    return Object.assign({ type: 'dir', name: name, children: {},
      created: Date.now(), modified: Date.now() }, extra || {});
  }
  function file(name, content, mime, extra) {
    const c = content === undefined ? '' : content;
    return Object.assign({ type: 'file', name: name, content: c,
      mime: mime || 'text/plain', created: Date.now(), modified: Date.now(),
      size: typeof c === 'string' ? c.length : JSON.stringify(c).length }, extra || {});
  }

  /* ---------- path helpers ---------- */
  function norm(p) {
    if (!p) return 'C:/';
    p = String(p).replace(/\\/g, '/');
    if (!/^[A-Z]:/i.test(p)) p = 'C:' + (p[0] === '/' ? '' : '/') + p;
    const drive = p.slice(0, 2).toUpperCase();
    let rest = p.slice(2);
    const parts = [];
    rest.split('/').forEach(seg => {
      if (!seg || seg === '.') return;
      if (seg === '..') { parts.pop(); return; }
      parts.push(seg);
    });
    return drive + '/' + parts.join('/');
  }
  function split(p) {
    p = norm(p);
    const drive = p.slice(0, 2);
    const parts = p.slice(3).split('/').filter(Boolean);
    return { drive, parts };
  }
  function parentOf(p) {
    const s = split(p); s.parts.pop();
    return s.drive + '/' + s.parts.join('/');
  }
  function baseOf(p) { const s = split(p); return s.parts[s.parts.length - 1] || s.drive; }
  function join() {
    return norm(Array.prototype.slice.call(arguments).filter(Boolean).join('/'));
  }
  function ext(name) {
    const m = String(name).match(/\.([a-z0-9]+)$/i);
    return m ? m[1].toLowerCase() : '';
  }

  /* ---------- the tree ---------- */
  let TREE = null;

  function load() {
    const saved = N.store.get(ROOTKEY, null);
    if (saved && saved['C:']) { TREE = saved; return; }
    TREE = seed();
    save();
  }
  function save() {
    const ok = N.store.set(ROOTKEY, TREE);
    N.emit('vfs:changed', {});
    return ok;
  }

  function resolve(p) {
    const s = split(p);
    let node = TREE[s.drive];
    if (!node) return null;
    for (let i = 0; i < s.parts.length; i++) {
      if (node.type !== 'dir' || !node.children) return null;
      node = node.children[s.parts[i]];
      if (!node) return null;
    }
    return node;
  }

  /* ============================================================
     SEED CONTENT
     Everything preloaded on this machine tells you something about
     who used it. This is the OS's largest single piece of
     environmental storytelling.
     ============================================================ */
  function seed() {
    const T = {};

    /* ---- C: BLUEFIELD ---- */
    const C = dir('C:', { system: true });

    // --- Users/You ---
    const docs = dir('Documents');
    docs.children['Welcome to NenjacOS.txt'] = file('Welcome to NenjacOS.txt',
`WELCOME TO NENJACOS 7 "BLUEFIELD"
Molougney Microsystems — One Step Ahead.(tm)

Thank you for choosing NenjacOS, the operating system trusted by
dozens of Nenjac City residents and mandated for use by the
Nenjac City Police Department.

GETTING STARTED
  * Click the green orb in the corner to open the launcher.
  * Right-click almost anything. Most of it does something.
  * Drag windows to a screen edge to snap them.
  * Press F2 to take a screenshot. It saves to Pictures.
  * Press Ctrl+Alt+Delete to open Redwing Vitals.

A NOTE ON YOUR WARRANTY
Your Molougney Aerodesk 4400-XL is covered for ninety (90) days
against manufacturing defects. It is not covered against fire,
flood, theft, structural collapse, police action, mob action,
or "the thing that happened at the theater".

Molougney Microsystems does not offer telephone support.
Molougney Microsystems does not offer email support.
Molougney Microsystems wishes you the very best.`);

    docs.children['grocery list.txt'] = file('grocery list.txt',
`eggs
milk
bread
- ask starr if paper towels are weird to buy around him
- they are. do not buy paper towels.
batteries (AA)
duct tape (normal amount)
duct tape (the other amount)
lye????? no. no lye. we said no lye.
eggs (again, forgot i wrote it)`);

    docs.children['theater schedule.txt'] = file('theater schedule.txt',
`NENJAC THEATER — REHEARSAL SCHEDULE
posted by W. Outt (do not ask me to change it)

MON  4:00  Auditions. Do not be late. I will not wait.
TUE  4:00  Blocking. Bring your script. Bring a pencil.
WED  ----  CANCELLED (theater is being repaired again)
THU  4:00  Music. Emily has the solo. It is decided. Stop asking.
FRI  4:00  Full run. Travis: LEAVE IT IN THE TRUCK.
SAT  9:00  Cleanup. Attendance is "mandatory".

NOTES FROM THE DIRECTOR:
- Whoever keeps moving the ladder, stop moving the ladder.
- The thing in the prop closet is not mine and I am not moving it.
- Please stop asking me to be a role model. I have told you what I am.`);

    const dchild = dir('Deegs');
    dchild.children['ideas.txt'] = file('ideas.txt',
`things to do this week

- be normal at theater (achievable)
- return starr's charger
- sleep study????? (look into it) (actually don't)
- find out what happened tuesday night
- stop looking into what happened tuesday night
- watch the documentary starr recommended
- be normal at theater (again) (this keeps not working)`);
    dchild.children['DO NOT OPEN.txt'] = file('DO NOT OPEN.txt',
`you opened it

that's fine. that's totally fine.

it's just a grocery list. see?

  squid
  bonobo
  (crossed out) the other thing

anyway how's your day going`, 'text/plain', { hidden: false });
    docs.children['Deegs'] = dchild;

    const pictures = dir('Pictures');
    const wall = dir('Wallpapers');
    ['nenjac-theater-exterior.jpg','nenjac-high-school.jpg','downtown.jpg','downtown-sunset.jpg',
     'gym.jpg','sunshine-and-rainbows.jpg','theater-lobby.jpg','vault.jpg','alley.jpg']
      .forEach(f => { wall.children[f] = file(f, 'assets/backgrounds/' + f, 'image/jpeg', { external: true }); });
    pictures.children['Wallpapers'] = wall;

    const cast = dir('Cast Photos');
    ['deegs','starr','cas','spencer','elea','warren','dean','chief']
      .forEach(id => {
        const c = N.chars.get(id);
        if (c) cast.children[c.name + '.png'] = file(c.name + '.png', c.img, 'image/png', { external: true });
      });
    pictures.children['Cast Photos'] = cast;

    const music = dir('Music');
    music.children['Nenjac Theme.mp3'] = file('Nenjac Theme.mp3', 'assets/audio/theme.mp3', 'audio/mpeg', { external: true });
    music.children['Nenjac Theme (Outro).wav'] = file('Nenjac Theme (Outro).wav', 'assets/audio/outro.wav', 'audio/wav', { external: true });

    const videos = dir('Videos');
    videos.children['shoort.mp4'] = file('shoort.mp4', 'assets/audio/shoort.mp4', 'video/mp4', { external: true });

    const downloads = dir('Downloads');
    downloads.children['README FIRST.txt'] = file('README FIRST.txt',
`OREGANO NETWORKS SOFTWARE DISTRIBUTION
"Family Owned. Family Operated."

Thank you for downloading. Please note:

  * This software is free.
  * It will always be free.
  * We would never ask you for anything.
  * If we ever DO ask you for something, you will say yes.
  * That is not a condition of the licence. It is just what will happen.

Enjoy your software.
                                        - Oregano Networks`);
    downloads.children['setup_totallyfine.exe'] = file('setup_totallyfine.exe',
      'MZ\u0000\u0000 [binary] Oregano Networks Installer', 'application/x-executable');

    const desktopDir = dir('Desktop');

    const you = dir('You');
    you.children['Documents'] = docs;
    you.children['Pictures'] = pictures;
    you.children['Music'] = music;
    you.children['Videos'] = videos;
    you.children['Downloads'] = downloads;
    you.children['Desktop'] = desktopDir;

    const users = dir('Users', { system: true });
    users.children['You'] = you;

    // --- Program Files ---
    const pf = dir('Program Files', { system: true });
    ['Molougney Microsystems','Papercut Software','Rainbarrel Interactive',
     'Amp & Ash Audio','Redwing Diagnostics','Truncheon Digital','Quotient Labs']
      .forEach(n => { pf.children[n] = dir(n, { system: true }); });
    pf.children['Molougney Microsystems'].children['readme.txt'] = file('readme.txt',
      'Do not modify the contents of this directory.\nSeriously. The last person who did is fine, but do not.');

    // --- Windows-equivalent system dir ---
    const sys = dir('System', { system: true });
    sys.children['nenjac.sys'] = file('nenjac.sys', '[kernel image]', 'application/octet-stream', { locked: true, system: true });
    sys.children['truncheon.sys'] = file('truncheon.sys',
      '[watchdog image]\n\nThis file cannot be removed.\nThis file cannot be disabled.\nThis file is aware that you are reading it.',
      'application/octet-stream', { locked: true, system: true });
    sys.children['boot.log'] = file('boot.log',
`[0.000] MOLOUGNEY BIOS v4.71
[0.412] CORTEX-9 detected, 4 cores
[0.918] Memory OK (8192 MB)
[1.204] Disk BLUEFIELD mounted
[1.660] Disk ARCHIVE mounted (12 GB free — consider cleanup)
[2.001] truncheon.sys: watchdog already running (started before POST)
[2.001] truncheon.sys: this is normal
[2.002] truncheon.sys: stop asking
[2.440] Unknown Device on bus 0 slot 7 — no driver, no ID, present since factory
[2.441] Unknown Device: not responding to enumeration
[2.442] Unknown Device: responded anyway
[3.100] Shell start`, 'text/plain', { system: true });

    const logs = dir('Logs', { system: true });
    logs.children['incidents.log'] = file('incidents.log',
`NENJAC CITY MUNICIPAL INCIDENT FEED (cached)

03:14  Town square. Public address by Chief. Attendance mandatory.
03:41  Town square. One (1) citizen hospitalised. Routine.
07:02  Nenjac Theater. Structural damage reported. Fourth time this quarter.
07:03  Nenjac Theater. Director declined to comment. Director declined to move.
11:20  Downtown. Vehicle fire. Morelli-adjacent. Case closed at 11:21.
14:55  Nenjac High School. Chemistry incident. Mr. Chemistryman "expected this".
16:30  Rehab centre, 4th St. Reports of "target practice". Under investigation
       by the same department that scheduled it.
22:10  Residential. Noise complaint. Caller hung up. Caller called back.
       Caller hung up again.`, 'text/plain', { system: true });
    sys.children['Logs'] = logs;

    C.children['Users'] = users;
    C.children['Program Files'] = pf;
    C.children['System'] = sys;

    /* ---- D: ARCHIVE — the machine's memory of itself ---- */
    const D = dir('D:', { system: true });
    const old = dir('Old Drive Backup');
    old.children['sandbar_notes.txt'] = file('sandbar_notes.txt',
`recovered from a NenjacOS 95 "Sandbar" install
disk was in a box in the theater basement

  - this machine belonged to the theater
  - the previous user's account was named "W"
  - most of the files are rehearsal schedules
  - one of them is not

that's all i could get off it. the rest of the platter is scored.`);
    old.children['schedule_1996.txt'] = file('schedule_1996.txt',
`NENJAC THEATER 1996 SEASON
  Fall:   "A Night To Remember"   (cancelled)
  Winter: "A Night To Remember"   (cancelled)
  Spring: "A Night To Remember"   (performed once)
  Summer: theater closed for repairs

W.O.`);
    D.children['Old Drive Backup'] = old;
    D.children['Recycle Bin'] = dir('Recycle Bin', { system: true });

    T['C:'] = C;
    T['D:'] = D;
    return T;
  }

  /* ============================================================
     PUBLIC API
     ============================================================ */
  const vfs = {
    norm, split, parentOf, baseOf, join, ext,

    exists(p) { return !!resolve(p); },
    stat(p) {
      const n = resolve(p);
      if (!n) return null;
      return { path: norm(p), name: n.name, type: n.type, mime: n.mime,
        size: n.type === 'file' ? (n.size || 0) : Object.keys(n.children || {}).length,
        created: n.created, modified: n.modified, locked: !!n.locked,
        system: !!n.system, hidden: !!n.hidden, external: !!n.external };
    },
    isDir(p) { const n = resolve(p); return !!n && n.type === 'dir'; },

    /** List a directory. Returns [] for non-dirs. */
    list(p, opts) {
      const o = opts || {};
      const n = resolve(p);
      if (!n || n.type !== 'dir') return [];
      return Object.keys(n.children || {})
        .filter(k => o.showHidden || !n.children[k].hidden)
        .map(k => {
          const c = n.children[k];
          return { name: k, path: join(p, k), type: c.type, mime: c.mime,
            size: c.type === 'file' ? (c.size || 0) : Object.keys(c.children || {}).length,
            created: c.created, modified: c.modified, locked: !!c.locked,
            system: !!c.system, hidden: !!c.hidden, external: !!c.external,
            ext: c.type === 'file' ? ext(k) : '' };
        })
        .sort((a, b) => (a.type === b.type)
          ? a.name.localeCompare(b.name, undefined, { numeric: true })
          : (a.type === 'dir' ? -1 : 1));
    },

    read(p) { const n = resolve(p); return n && n.type === 'file' ? n.content : null; },

    /** Write a file, creating parent dirs as needed. */
    write(p, content, mime) {
      p = norm(p);
      const parent = parentOf(p), name = baseOf(p);
      if (!resolve(parent)) vfs.mkdir(parent);
      const pn = resolve(parent);
      if (!pn || pn.type !== 'dir') return false;
      const existing = pn.children[name];
      if (existing && existing.locked) return false;
      if (existing && existing.type === 'file') {
        existing.content = content;
        existing.modified = Date.now();
        existing.size = typeof content === 'string' ? content.length : JSON.stringify(content).length;
        if (mime) existing.mime = mime;
      } else {
        pn.children[name] = file(name, content, mime || mimeFor(name));
      }
      pn.modified = Date.now();
      save();
      return true;
    },

    mkdir(p) {
      const s = split(p);
      let node = TREE[s.drive];
      if (!node) return false;
      for (let i = 0; i < s.parts.length; i++) {
        const seg = s.parts[i];
        if (!node.children[seg]) node.children[seg] = dir(seg);
        else if (node.children[seg].type !== 'dir') return false;
        node = node.children[seg];
      }
      save();
      return true;
    },

    remove(p, opts) {
      const o = opts || {};
      p = norm(p);
      const n = resolve(p);
      if (!n) return false;
      if (n.locked && !o.force) return false;
      if (n.system && !o.force) return false;
      const pn = resolve(parentOf(p));
      if (!pn || !pn.children) return false;

      // Route deletions through the Recycle Bin unless purging.
      if (!o.permanent && p.indexOf('D:/Recycle Bin') !== 0) {
        const binPath = 'D:/Recycle Bin';
        if (!resolve(binPath)) vfs.mkdir(binPath);
        const bin = resolve(binPath);
        let target = baseOf(p), i = 2;
        while (bin.children[target]) target = baseOf(p).replace(/(\.[^.]+)?$/, ' (' + (i++) + ')$1');
        const moved = pn.children[baseOf(p)];
        moved.__origin = p;
        moved.__deleted = Date.now();
        bin.children[target] = moved;
      }
      delete pn.children[baseOf(p)];
      pn.modified = Date.now();
      save();
      return true;
    },

    rename(p, newName) {
      p = norm(p);
      const n = resolve(p);
      if (!n || n.locked || n.system) return false;
      const pn = resolve(parentOf(p));
      if (!pn || pn.children[newName]) return false;
      delete pn.children[baseOf(p)];
      n.name = newName;
      n.modified = Date.now();
      pn.children[newName] = n;
      save();
      return true;
    },

    move(from, toDir) {
      from = norm(from);
      const n = resolve(from);
      const dest = resolve(toDir);
      if (!n || !dest || dest.type !== 'dir' || n.locked || n.system) return false;
      if (norm(toDir).indexOf(from) === 0) return false;      // no dir into itself
      const pn = resolve(parentOf(from));
      let name = baseOf(from), i = 2;
      while (dest.children[name]) name = baseOf(from).replace(/(\.[^.]+)?$/, ' (' + (i++) + ')$1');
      delete pn.children[baseOf(from)];
      n.name = name;
      dest.children[name] = n;
      dest.modified = Date.now();
      save();
      return true;
    },

    copy(from, toDir) {
      const n = resolve(from);
      const dest = resolve(toDir);
      if (!n || !dest || dest.type !== 'dir') return false;
      let name = baseOf(from), i = 2;
      while (dest.children[name]) name = baseOf(from).replace(/(\.[^.]+)?$/, ' (' + (i++) + ')$1');
      const clone = JSON.parse(JSON.stringify(n));
      clone.name = name; clone.created = Date.now(); clone.modified = Date.now();
      delete clone.locked; delete clone.system;
      dest.children[name] = clone;
      save();
      return true;
    },

    /** Recursive search by name fragment. Powers the launcher search. */
    find(query, root, limit) {
      const q = String(query).toLowerCase();
      const out = [];
      const cap = limit || 60;
      (function walk(path) {
        if (out.length >= cap) return;
        const n = resolve(path);
        if (!n || n.type !== 'dir') return;
        Object.keys(n.children).forEach(k => {
          if (out.length >= cap) return;
          const c = n.children[k], p = join(path, k);
          if (k.toLowerCase().indexOf(q) > -1) {
            out.push({ name: k, path: p, type: c.type, ext: c.type === 'file' ? ext(k) : '' });
          }
          if (c.type === 'dir') walk(p);
        });
      })(root || 'C:/');
      return out;
    },

    /** Total bytes used, for the disk gauge. */
    usage(root) {
      let total = 0;
      (function walk(path) {
        const n = resolve(path);
        if (!n) return;
        if (n.type === 'file') { total += n.external ? 0 : (n.size || 0); return; }
        Object.keys(n.children || {}).forEach(k => walk(join(path, k)));
      })(root || 'C:/');
      return total;
    },

    drives() {
      return Object.keys(TREE).map(d => ({
        path: d + '/', name: d,
        label: d === 'C:' ? 'BLUEFIELD' : 'ARCHIVE'
      }));
    },

    emptyBin() {
      const bin = resolve('D:/Recycle Bin');
      if (!bin) return 0;
      const count = Object.keys(bin.children).length;
      bin.children = {};
      save();
      return count;
    },

    /** Reset to factory seed. Bezel > Restore. */
    reset() { TREE = seed(); save(); },

    /** Escape hatch for tools that need the raw tree (Backtalk, Vitals). */
    _tree: () => TREE
  };

  function mimeFor(name) {
    const e = ext(name);
    return ({
      txt: 'text/plain', md: 'text/plain', log: 'text/plain', ini: 'text/plain',
      rtf: 'application/x-papercut-doc', doc: 'application/x-papercut-doc',
      png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
      bmp: 'image/png', smg: 'image/x-rainbarrel',
      mp3: 'audio/mpeg', wav: 'audio/wav', mp4: 'video/mp4',
      exe: 'application/x-executable', sys: 'application/octet-stream',
      njp: 'application/x-nenjac-present'
    })[e] || 'application/octet-stream';
  }
  vfs.mimeFor = mimeFor;

  load();
  N.vfs = vfs;
  N.log('info', 'vfs', 'Filesystem mounted: C: BLUEFIELD, D: ARCHIVE');

})(window.N = window.N || {});
