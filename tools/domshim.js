/* Minimal DOM implementation — enough to boot and exercise NenjacOS in Node.
   Not a browser. Just faithful enough to catch real bugs. */
'use strict';

function parseSel(sel) {
  // supports: tag, .cls, #id, [attr], [attr="v"], combinations, comma lists
  return String(sel).split(',').map(s => s.trim()).filter(Boolean).map(part => {
    const last = part.split(/\s+/).pop();           // ignore descendant combinators
    const m = { tag: null, cls: [], id: null, attr: [] };
    let rest = last;
    rest = rest.replace(/\[([^\]=]+)(?:=["']?([^\]"']*)["']?)?\]/g, (_, k, v) => { m.attr.push([k, v]); return ''; });
    rest = rest.replace(/#([\w-]+)/g, (_, v) => { m.id = v; return ''; });
    rest = rest.replace(/\.([\w-]+)/g, (_, v) => { m.cls.push(v); return ''; });
    rest = rest.replace(/:[\w-]+(\([^)]*\))?/g, '');
    if (rest.trim()) m.tag = rest.trim().toUpperCase();
    return m;
  });
}

class ClassList {
  constructor(el) { this.el = el; }
  get _s() { return (this.el._attrs.class || '').split(/\s+/).filter(Boolean); }
  _set(a) { this.el._attrs.class = a.join(' '); }
  add(...c) { const s = this._s; c.forEach(x => { if (x && !s.includes(x)) s.push(x); }); this._set(s); }
  remove(...c) { this._set(this._s.filter(x => !c.includes(x))); }
  contains(c) { return this._s.includes(c); }
  toggle(c, f) {
    const has = this.contains(c);
    const want = f === undefined ? !has : !!f;
    want ? this.add(c) : this.remove(c);
    return want;
  }
  item(i) { return this._s[i]; }
  get length() { return this._s.length; }
}

class Style {
  constructor() { Object.defineProperty(this, '_p', { value: {}, enumerable: false }); }
  setProperty(k, v) { this[k] = v; }
  getPropertyValue(k) { return this[k] || ''; }
  get cssText() { return Object.keys(this).map(k => k + ':' + this[k]).join(';'); }
  set cssText(v) {
    String(v).split(';').forEach(d => {
      const i = d.indexOf(':');
      if (i > 0) this[d.slice(0, i).trim()] = d.slice(i + 1).trim();
    });
  }
}

let uid = 0;

class Node {
  constructor(doc) {
    this.ownerDocument = doc;
    this.childNodes = [];
    this.parentNode = null;
    this._uid = ++uid;
  }
  get children() { return this.childNodes.filter(n => n.nodeType === 1); }
  get firstChild() { return this.childNodes[0] || null; }
  get lastChild() { return this.childNodes[this.childNodes.length - 1] || null; }
  get nextSibling() {
    if (!this.parentNode) return null;
    const i = this.parentNode.childNodes.indexOf(this);
    return this.parentNode.childNodes[i + 1] || null;
  }
  appendChild(n) {
    if (!n) return n;
    if (n.parentNode) n.parentNode.removeChild(n);
    n.parentNode = this;
    this.childNodes.push(n);
    return n;
  }
  insertBefore(n, ref) {
    if (n.parentNode) n.parentNode.removeChild(n);
    n.parentNode = this;
    const i = ref ? this.childNodes.indexOf(ref) : -1;
    if (i < 0) this.childNodes.push(n); else this.childNodes.splice(i, 0, n);
    return n;
  }
  removeChild(n) {
    const i = this.childNodes.indexOf(n);
    if (i > -1) { this.childNodes.splice(i, 1); n.parentNode = null; }
    return n;
  }
  replaceWith(n) {
    if (!this.parentNode) return;
    this.parentNode.insertBefore(n, this);
    this.parentNode.removeChild(this);
  }
  remove() { if (this.parentNode) this.parentNode.removeChild(this); }
  contains(n) {
    while (n) { if (n === this) return true; n = n.parentNode; }
    return false;
  }
}

class TextNode extends Node {
  constructor(doc, text) { super(doc); this.nodeType = 3; this.data = String(text); }
  get textContent() { return this.data; }
  set textContent(v) { this.data = String(v); }
}

class Element extends Node {
  constructor(doc, tag) {
    super(doc);
    this.nodeType = 1;
    this.tagName = String(tag).toUpperCase();
    this._attrs = {};
    this._listeners = {};
    this.style = new Style();
    this.classList = new ClassList(this);
    this.dataset = new Proxy({}, {
      get: (t, k) => this._attrs['data-' + camelToDash(k)],
      set: (t, k, v) => { this._attrs['data-' + camelToDash(k)] = String(v); return true; },
      has: (t, k) => ('data-' + camelToDash(k)) in this._attrs,
      ownKeys: () => Object.keys(this._attrs).filter(a => a.startsWith('data-')).map(a => dashToCamel(a.slice(5))),
      getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true })
    });
    this.value = '';
    this.checked = false;
    this.disabled = false;
    this.selected = false;
    this.muted = false;
    this.paused = true;
    this.width = 300; this.height = 150;
    this.scrollTop = 0; this.scrollLeft = 0;
    this.scrollHeight = 400; this.scrollWidth = 400;
    this.offsetWidth = 300; this.offsetHeight = 200;
    this.clientWidth = 300; this.clientHeight = 200;
    this.selectionStart = 0; this.selectionEnd = 0;
    this.naturalWidth = 100; this.naturalHeight = 100;
    this.complete = true;
    this.tabIndex = -1;
  }
  get className() { return this._attrs.class || ''; }
  set className(v) { this._attrs.class = String(v); }
  get id() { return this._attrs.id || ''; }
  set id(v) { this._attrs.id = String(v); if (v) this.ownerDocument._ids[v] = this; }
  get src() { return this._attrs.src || ''; }
  set src(v) {
    this._attrs.src = String(v);
    // simulate async image load
    if (this.tagName === 'IMG') setTimeout(() => this._fire('load', {}), 0);
  }
  setAttribute(k, v) {
    this._attrs[k] = String(v);
    if (k === 'id' && v) this.ownerDocument._ids[v] = this;
  }
  getAttribute(k) { return k in this._attrs ? this._attrs[k] : null; }
  removeAttribute(k) { delete this._attrs[k]; }
  hasAttribute(k) { return k in this._attrs; }

  get textContent() {
    return this.childNodes.map(n => n.textContent).join('');
  }
  set textContent(v) {
    this.childNodes.forEach(n => n.parentNode = null);
    this.childNodes = [];
    if (v !== '' && v != null) this.appendChild(new TextNode(this.ownerDocument, v));
  }
  get innerText() { return this.textContent; }
  set innerText(v) { this.textContent = v; }

  get innerHTML() { return this._html || ''; }
  set innerHTML(v) {
    this._html = String(v);
    this.childNodes.forEach(n => n.parentNode = null);
    this.childNodes = [];
    // extremely crude: extract text so textContent still works
    const txt = String(v).replace(/<[^>]*>/g, '');
    if (txt.trim()) this.appendChild(new TextNode(this.ownerDocument, txt));
  }

  matches(sel) {
    return parseSel(sel).some(m => {
      if (m.tag && this.tagName !== m.tag) return false;
      if (m.id && this.id !== m.id) return false;
      if (m.cls.length && !m.cls.every(c => this.classList.contains(c))) return false;
      if (m.attr.length && !m.attr.every(([k, v]) => v === undefined ? this.hasAttribute(k) : this.getAttribute(k) === v)) return false;
      return true;
    });
  }
  closest(sel) {
    let n = this;
    while (n && n.nodeType === 1) { if (n.matches(sel)) return n; n = n.parentNode; }
    return null;
  }
  _walk(fn) {
    this.children.forEach(c => { fn(c); c._walk(fn); });
  }
  querySelector(sel) {
    let hit = null;
    this._walk(c => { if (!hit && c.matches(sel)) hit = c; });
    return hit;
  }
  querySelectorAll(sel) {
    const out = [];
    this._walk(c => { if (c.matches(sel)) out.push(c); });
    out.forEach = Array.prototype.forEach.bind(out);
    return out;
  }
  addEventListener(t, fn) { (this._listeners[t] = this._listeners[t] || []).push(fn); }
  removeEventListener(t, fn) {
    const a = this._listeners[t];
    if (a) { const i = a.indexOf(fn); if (i > -1) a.splice(i, 1); }
  }
  _fire(type, ev) {
    const e = Object.assign({
      type, target: this, currentTarget: this, preventDefault() {}, stopPropagation() {},
      clientX: 10, clientY: 10, button: 0, key: '', deltaY: 0, ctrlKey: false, metaKey: false,
      shiftKey: false, altKey: false, touches: null, changedTouches: null
    }, ev || {});
    (this._listeners[type] || []).slice().forEach(fn => fn.call(this, e));
    // bubble
    let p = this.parentNode;
    while (p) {
      (p._listeners && p._listeners[type] || []).slice().forEach(fn => fn.call(p, Object.assign({}, e, { currentTarget: p })));
      p = p.parentNode;
    }
    return e;
  }
  click() { this._fire('click', {}); }
  focus() {}
  blur() {}
  select() {}
  animate() { return { onfinish: null, cancel() {}, finished: Promise.resolve() }; }
  scrollIntoView() {}
  getBoundingClientRect() {
    return { left: 0, top: 0, right: 300, bottom: 200, width: 300, height: 200, x: 0, y: 0 };
  }
  getContext() { return makeCtx(); }
  toDataURL() { return 'data:image/png;base64,iVBORw0KGgo='; }
  play() { return Promise.resolve(); }
  pause() {}
  get isContentEditable() { return this.getAttribute('contenteditable') === 'true'; }
}

function camelToDash(s) { return String(s).replace(/[A-Z]/g, c => '-' + c.toLowerCase()); }
function dashToCamel(s) { return String(s).replace(/-(\w)/g, (_, c) => c.toUpperCase()); }

function makeCtx() {
  const noop = () => {};
  return new Proxy({ canvas: {} }, {
    get(t, k) {
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return () => ({ addColorStop: noop });
      if (k === 'getImageData') return (x, y, w, h) => ({ data: new Uint8ClampedArray(Math.max(1, (w || 1) * (h || 1)) * 4), width: w || 1, height: h || 1 });
      if (k === 'measureText') return () => ({ width: 10 });
      if (k in t) return t[k];
      return noop;
    },
    set(t, k, v) { t[k] = v; return true; }
  });
}

class Document extends Element {
  constructor() {
    super(null, 'document');
    this.ownerDocument = this;
    this._ids = {};
    this.nodeType = 9;
    this.documentElement = new Element(this, 'html');
    this.documentElement.ownerDocument = this;
    this.body = new Element(this, 'body');
    this.body.ownerDocument = this;
    this.head = new Element(this, 'head');
    this.appendChild(this.documentElement);
    this.documentElement.appendChild(this.head);
    this.documentElement.appendChild(this.body);
  }
  createElement(tag) { const e = new Element(this, tag); return e; }
  createTextNode(t) { return new TextNode(this, t); }
  getElementById(id) {
    if (this._ids[id] && this._ids[id].id === id) return this._ids[id];
    let hit = null;
    this.documentElement._walk(c => { if (!hit && c.id === id) hit = c; });
    if (hit) this._ids[id] = hit;
    return hit;
  }
  execCommand() { return true; }
  get activeElement() { return this.body; }
}

function makeWindow() {
  const document = new Document();
  const listeners = {};
  const win = {
    document,
    innerWidth: 1440, innerHeight: 900,
    devicePixelRatio: 1,
    location: { href: 'file:///index.html', reload() {} },
    navigator: { userAgent: 'NenjacOS-SmokeTest' },
    addEventListener(t, fn) { (listeners[t] = listeners[t] || []).push(fn); },
    removeEventListener(t, fn) { const a = listeners[t]; if (a) { const i = a.indexOf(fn); if (i > -1) a.splice(i, 1); } },
    dispatch(t, ev) { (listeners[t] || []).slice().forEach(fn => fn(Object.assign({ type: t, preventDefault() {} }, ev))); },
    getComputedStyle() { return { getPropertyValue: k => (k === '--taskbar-h' ? '46px' : ''), }; },
    requestAnimationFrame(cb) { return setTimeout(() => cb(Date.now()), 16); },
    cancelAnimationFrame(id) { clearTimeout(id); },
    setTimeout, clearTimeout, setInterval, clearInterval,
    getSelection: () => ({ toString: () => '' }),
    matchMedia: () => ({ matches: false, addListener() {}, removeListener() {} }),
    CSS: { escape: s => String(s).replace(/[^a-zA-Z0-9_\-]/g, c => '\\' + c) },
    Image: class { constructor() { this.complete = true; this.naturalWidth = 100; this.naturalHeight = 100;
      this.onload = null; this.onerror = null; }
      set src(v) { this._src = v; setTimeout(() => this.onload && this.onload(), 0); }
      get src() { return this._src; } },
    Audio: class { constructor(src) { this.src = src; this.volume = 1; this.paused = true;
      this.currentTime = 0; this.duration = 100; }
      play() { this.paused = false; return Promise.resolve(); }
      pause() { this.paused = true; }
      addEventListener() {} },
    AudioContext: function () {
      const node = () => ({
        connect() {}, start() {}, stop() {},
        frequency: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        gain: { value: 0, setValueAtTime() {}, exponentialRampToValueAtTime() {} },
        type: ''
      });
      return { currentTime: 0, state: 'running', destination: {},
               resume: () => Promise.resolve(), createOscillator: node, createGain: node };
    },
    localStorage: (() => {
      const m = Object.create(null);
      return {
        getItem: k => (k in m ? m[k] : null),
        setItem: (k, v) => { m[k] = String(v); },
        removeItem: k => { delete m[k]; },
        get length() { return Object.keys(m).length; },
        key: i => Object.keys(m)[i]
      };
    })(),
    console
  };
  win.window = win;
  win.self = win;
  win.globalThis = win;
  win.top = win;
  return win;
}

module.exports = { makeWindow, Element, Document };
