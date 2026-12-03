// Idle screensaver: after a minute without input (desktop only), the screen goes black and a pixel
// "pranav" wordmark bounces around like an old DVD logo, changing colour on every wall it hits.
// Also opens when you type "pranav", or long-press the footer copyright. Any input closes it.

const IDLE_MS = 60000, MIN_SHOWN_MS = 800, LONG_PRESS_MS = 700, FADE_MS = 600, SECRET = 'pranav';
const WORDS = ['LET\'S TALK?', 'ONE DEVELOPER', 'CREATIVE DEV'];
const ORDER = [0, 1, 0, 2, 0, 3];          // which sprite shows next: 0 is the logo
const HOLD = [4, 2.6, 2.6, 2.6];           // seconds a sprite stays before it may swap on a floor/ceiling hit
const COLORS = ['#d3ff43', '#f197ea', '#8a5cff', '#ed4025'];
const CELL = 8, SPEED_X = 340, SPEED_Y = 250;
const INPUTS = ['pointermove', 'pointerdown', 'keydown', 'wheel', 'scroll', 'touchstart'];
const FORM = 'input, textarea, select, [contenteditable="true"]';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const desktop = () => matchMedia('(pointer: fine) and (min-width: 1024px)').matches && !reduced();

const mix = (a, b, t) => {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
};

// rasterise text to a grid of on/off cells
function grid(text, font, px) {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  g.font = `${font.replace('{px}', px)}`;
  c.width = Math.ceil(g.measureText(text).width) + 4; c.height = Math.ceil(px * 1.4);
  g.font = `${font.replace('{px}', px)}`; g.fillStyle = '#fff'; g.textBaseline = 'middle';
  g.fillText(text, 2, c.height / 2);
  const d = g.getImageData(0, 0, c.width, c.height).data, rows = [];
  for (let y = 0; y < c.height; y++) {
    let r = '';
    for (let x = 0; x < c.width; x++) r += d[(y * c.width + x) * 4 + 3] > 110 ? '#' : '.';
    rows.push(r);
  }
  while (rows.length && !rows[0].includes('#')) rows.shift();
  while (rows.length && !rows.at(-1).includes('#')) rows.pop();
  let l = Infinity, r = 0;
  rows.forEach(row => { const a = row.indexOf('#'), b = row.lastIndexOf('#'); if (a >= 0) { l = Math.min(l, a); r = Math.max(r, b); } });
  return rows.map(row => row.slice(l, r + 1));
}

const sprite = rows => ({ rows, w: rows[0].length * CELL, h: rows.length * CELL, cache: new Map() });

// draw a sprite in one colour, each cell lit like an LED with warm/cool fringes on its edges
function paint(sp, color) {
  if (sp.cache.has(color)) return sp.cache.get(color);
  const c = document.createElement('canvas'); c.width = sp.w + 8; c.height = sp.h;
  const g = c.getContext('2d'), on = (x, y) => sp.rows[y]?.[x] === '#';
  const hi = mix(color, '#ffffff', .35), warm = mix(color, '#ff6a2b', .55), cool = mix(color, '#2f5bff', .6);
  for (let y = 0; y < sp.rows.length; y++) for (let x = 0; x < sp.rows[0].length; x++) {
    if (!on(x, y)) continue;
    const X = x * CELL + 4, Y = y * CELL;
    g.fillStyle = color; g.fillRect(X, Y, CELL, CELL);
    g.fillStyle = hi; g.fillRect(X, Y, 2, CELL); g.fillRect(X + 4, Y, 2, CELL);
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(X + 3, Y, 1, CELL); g.fillRect(X + 7, Y, 1, CELL);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.fillRect(X, Y + CELL - 1, CELL, 1);
    if (!on(x - 1, y)) { g.fillStyle = warm; g.fillRect(X - 2, Y, 4, CELL); }
    if (!on(x + 1, y)) { g.fillStyle = cool; g.fillRect(X + CELL - 2, Y, 4, CELL); }
  }
  sp.cache.set(color, c);
  return c;
}

let root = null, stopLoop = () => {};

function open() {
  if (root) return;
  const sprites = [
    sprite(grid('pranav', '400 {px}px "Caveat Brush", cursive', 26)),
    ...WORDS.map(w => sprite(grid(w, '800 {px}px "Hanken Grotesk", system-ui, sans-serif', 13))),
  ];
  root = document.createElement('div');
  root.className = 'ss'; root.setAttribute('aria-hidden', 'true');
  root.innerHTML = '<canvas class="ss__fx"></canvas><canvas class="ss__noise" width="480" height="270"></canvas><div class="ss__vig"></div>';
  document.body.append(root);
  requestAnimationFrame(() => root?.classList.add('is-on'));

  const fx = root.querySelector('.ss__fx'), g = fx.getContext('2d');
  const ng = root.querySelector('.ss__noise').getContext('2d'), noise = ng.createImageData(480, 270);
  const dpr = Math.min(2, devicePixelRatio || 1);
  let W = 0, H = 0, k = 1;
  const size = () => {
    W = innerWidth; H = innerHeight;
    const mw = Math.max(...sprites.map(s => s.w + 8)), mh = Math.max(...sprites.map(s => s.h));
    k = Math.min(Math.max(W, H) / 1920, W * .94 / mw, H * .94 / mh);
    fx.width = W * dpr; fx.height = H * dpr;
  };
  size(); addEventListener('resize', size);

  const dim = i => ({ w: sprites[i].w * k, h: sprites[i].h * k });
  const b = { x: 0, y: 0, vx: Math.random() < .5 ? -1 : 1, vy: Math.random() < .5 ? -1 : 1, slot: 0, color: 0, held: 0, flash: 0 };
  { const d = dim(0); b.x = Math.random() * (W - d.w); b.y = Math.random() * (H - d.h); }
  const trail = [];
  let last = performance.now(), frame = 0, seed = 1, alive = true;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  const tick = now => {
    if (!alive) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now; frame++;
    let d = dim(ORDER[b.slot]);
    b.held += dt; b.flash = Math.max(0, b.flash - dt);
    b.x += b.vx * SPEED_X * k * dt; b.y += b.vy * SPEED_Y * k * dt;
    let hitX = false, hitY = 0;
    if (b.x < 0) { b.x = 0; b.vx = 1; hitX = true; } else if (b.x > W - d.w) { b.x = W - d.w; b.vx = -1; hitX = true; }
    if (b.y < 0) { b.y = 0; b.vy = 1; hitY = -1; } else if (b.y > H - d.h) { b.y = H - d.h; b.vy = -1; hitY = 1; }
    if (hitX || hitY) b.color = (b.color + 1) % COLORS.length;
    if (hitX && hitY) b.flash = .18; // a perfect corner hit
    // swap to the next word on a floor/ceiling hit, keeping it centred where the old one was
    if (hitY && b.held >= HOLD[ORDER[b.slot]]) {
      const next = (b.slot + 1) % ORDER.length, nd = dim(ORDER[next]), cx = b.x + d.w / 2;
      if (cx - nd.w / 2 >= 0 && cx + nd.w / 2 <= W) { b.slot = next; b.held = 0; b.x = cx - nd.w / 2; b.y = hitY < 0 ? 0 : H - nd.h; d = nd; }
    }
    const color = b.flash > 0 ? '#ffffff' : COLORS[b.color];
    trail.unshift({ x: b.x, y: b.y, s: ORDER[b.slot], c: COLORS[b.color] }); trail.length = Math.min(trail.length, 8);

    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    for (const [i, a] of [[6, .08], [3, .16]]) { // blurred ghosts behind it
      const t = trail[i] ?? trail.at(-1), img = paint(sprites[t.s], t.c);
      g.save(); g.globalAlpha = a; g.filter = `blur(${5 * k}px)`;
      g.drawImage(img, t.x - 4 * k, t.y, img.width * k, img.height * k); g.restore();
    }
    const img = paint(sprites[ORDER[b.slot]], color);
    g.save(); g.shadowColor = color; g.shadowBlur = 22 * k;
    g.drawImage(img, b.x - 4 * k, b.y, img.width * k, img.height * k); g.restore();

    if (frame % 2 === 0) { // sparse film noise
      seed = 1 + frame % 997; const px = noise.data;
      for (let i = 0; i < px.length; i += 4) { px[i] = px[i + 1] = px[i + 2] = 255; px[i + 3] = rand() ** 6 * 40; }
      ng.putImageData(noise, 0, 0);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  stopLoop = () => { alive = false; removeEventListener('resize', size); };
}

function close() {
  const el = root; if (!el) return;
  root = null; const stop = stopLoop;
  el.classList.remove('is-on');
  setTimeout(() => { stop(); el.remove(); }, FADE_MS);
}

let installed = false;
export function installScreensaver() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  let timer = 0, showing = false, shownAt = 0;
  const arm = () => { clearTimeout(timer); timer = setTimeout(() => (desktop() && !document.hidden ? show() : arm()), IDLE_MS); };
  const show = () => { if (showing || reduced()) return; showing = true; shownAt = performance.now(); open(); };
  const activity = () => {
    if (showing) { if (performance.now() - shownAt < MIN_SHOWN_MS) return; showing = false; close(); }
    arm();
  };
  // typing the secret word opens it
  let typed = '';
  document.addEventListener('keydown', e => {
    if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || e.target?.closest?.(FORM)) return;
    typed = (typed + e.key.toLowerCase()).slice(-SECRET.length);
    if (typed === SECRET) { typed = ''; show(); }
  });
  // long-press on the footer copyright opens it
  let press = 0, at = [0, 0];
  const cancel = () => clearTimeout(press);
  document.addEventListener('pointerdown', e => { if (e.target?.closest?.('.foot__copy')) { at = [e.clientX, e.clientY]; cancel(); press = setTimeout(show, LONG_PRESS_MS); } });
  document.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - at[0], e.clientY - at[1]) > 10) cancel(); });
  document.addEventListener('pointerup', cancel);
  document.addEventListener('pointercancel', cancel);
  document.addEventListener('contextmenu', e => { if (e.target?.closest?.('.foot__copy')) e.preventDefault(); });
  for (const ev of INPUTS) addEventListener(ev, activity, { passive: true });
  arm();
}
