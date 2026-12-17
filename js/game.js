// PROTOTYPE - NOT FOR PRODUCTION
// Super 7amo World 1: engine, world map, البقال shop, saving. Fixed 60 Hz tick, y points down, 16 px tiles.
// Physics follows the owner's Gemini mechanics lab (see config.js): coyote time, jump buffer, jump cut by extra
// gravity, sprint jump, corner nudge, foot clip, one-way drop-through, moving platform carry and inheritance,
// springs, crumble blocks, slick ground, stomp box over hurt box, stomp chains.
// Power: Hamo starts every level SMALL. The koshary ? block (K) near the start pops a koshary box that slides along
// the floor; touching it makes Hamo BIG. A hit makes big Hamo small (with a short flashing safe time); a hit on small
// Hamo loses a life.
// Mid-level power-up block (M): small Hamo gets a koshary box from it, big Hamo gets the white galabeya, which floats
// down like a feather. The galabeya gives a cape: hold jump while falling to glide. Any hit with the cape or big -> small. Screen: window.VIEW (480 x 270 by default). Camera: horizontal dead zone + look-ahead, vertical
// moves to the platform Hamo lands on and otherwise only when he nears the top or bottom of the screen.
(function () {
  const { im, load, V, R, D, size, THEMES, txt, seeded } = ART;
  const LEVELS = WORLD1.LEVELS;
  const B = 16, W = VIEW.W, VH = VIEW.VH, DT = 1 / 60, NEVER = -1e9;
  const SMALL = { w: 10, h: 15 }, BIG = { w: 12, h: 30 };
  const cv = document.getElementById('c'), g = cv.getContext('2d'); R.g = g; let S = 2;

  // ------------------------------------------------------------------ save (localStorage)
  const SAVE_KEY = 's7_world1_v1';
  const fresh = () => ({ v: 1, unlocked: 1, done: {}, coins: 0, lives: C('lives'), score: 0, node: 1 });
  let save = (() => { try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s && s.v === 1) return s; } catch (e) { } return fresh(); })();
  const hasSave = () => save.unlocked > 1 || save.coins > 0;
  function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } }

  // ------------------------------------------------------------------ input (keyboard, touch pad, gamepad)
  const held = {}, hit = {};
  const KM = { ArrowLeft: ['left'], a: ['left'], A: ['left'], ArrowRight: ['right'], d: ['right'], D: ['right'], ArrowUp: ['up', 'jup'], w: ['up', 'jup'], W: ['up', 'jup'],
    ArrowDown: ['down'], s: ['down'], S: ['down'], ' ': ['jump'], z: ['jump'], Z: ['jump'], k: ['jump'], K: ['jump'], Shift: ['run'], x: ['run'], X: ['run'], j: ['run'], J: ['run'],
    Enter: ['start'], Escape: ['back'], p: ['start'], P: ['start'], Backspace: ['back'] };
  const press = (k, on) => { if (on && !held[k]) hit[k] = true; held[k] = on; };
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return; const m = KM[e.key]; if (m) { m.forEach(k => press(k, true)); e.preventDefault(); }
    if (e.key === 'm' || e.key === 'M') { muted = !muted; } if (e.key === 'g' || e.key === 'G') setDebug(!debugOn); if (e.key === 'f' || e.key === 'F') toggleFS(); unlockAudio(); });
  addEventListener('keyup', e => { const m = KM[e.key]; if (m) m.forEach(k => press(k, false)); });
  // touch pad: the d-pad and the A/B pair are each ONE zone that follows the thumb, so a thumb can roll from left to
  // right, into diagonals, or from B onto A (both held in the middle) without lifting. Up on the pad does not jump.
  addEventListener('blur', () => { for (const k in held) held[k] = false; padPrev = {}; });   // no stuck keys after a tab switch
  function zone(el, keysAt) {
    const ptr = new Map(), btns = [...el.querySelectorAll('button')];
    const sync = () => { const on = new Set(); for (const ks of ptr.values()) ks.forEach(k => on.add(k));
      for (const k of el.dataset.keys.split(',')) if (on.has(k) !== !!held[k]) press(k, on.has(k));
      btns.forEach(b => b.classList.toggle('on', b.dataset.k.split(',').some(k => on.has(k)))); };
    const upd = e => { e.preventDefault(); const r = el.getBoundingClientRect(); ptr.set(e.pointerId, keysAt((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r)); sync(); };
    el.addEventListener('pointerdown', e => { unlockAudio(); try { el.setPointerCapture(e.pointerId); } catch (er) { } upd(e); });
    el.addEventListener('pointermove', e => { if (ptr.has(e.pointerId)) upd(e); });
    const end = e => { ptr.delete(e.pointerId); sync(); }; el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  }
  { const dp = document.querySelector('#pad .dpad'), ab = document.querySelector('#pad .ab');
    if (dp) { dp.dataset.keys = 'left,right,up,down'; zone(dp, (x, y) => { const dx = x - 0.5, dy = y - 0.5, k = [];   // 8 directions, small dead centre
      if (Math.hypot(dx, dy) < C('padDeadZone')) return k; const a = Math.atan2(dy, dx) * 180 / Math.PI;   // 0 = right, 90 = down
      if (a > -67.5 && a < 67.5) k.push('right'); if (a > 112.5 || a < -112.5) k.push('left'); if (a > 22.5 && a < 157.5) k.push('down'); if (a < -22.5 && a > -157.5) k.push('up'); return k; }); }
    if (ab) { ab.dataset.keys = 'run,jump'; zone(ab, (x, y, r) => { const bA = ab.querySelector('.a').getBoundingClientRect(), bB = ab.querySelector('.b').getBoundingClientRect(), px = r.left + x * r.width, py = r.top + y * r.height;
      const dA = Math.hypot(px - (bA.left + bA.width / 2), py - (bA.top + bA.height / 2)), dB = Math.hypot(px - (bB.left + bB.width / 2), py - (bB.top + bB.height / 2));
      return Math.abs(dA - dB) < bA.width * C('padBothZone') ? ['run', 'jump'] : dA < dB ? ['jump'] : ['run']; }); }   // between the two = both
    document.querySelectorAll('#pad .mid button').forEach(b => { const on = v => e => { e.preventDefault(); press(b.dataset.k, v); b.classList.toggle('on', v); if (v) unlockAudio(); };
      b.addEventListener('pointerdown', on(true)); b.addEventListener('pointerup', on(false)); b.addEventListener('pointercancel', on(false)); b.addEventListener('pointerleave', on(false)); }); }
  // touch buttons editor (tester request 2026-12-17): menu > TOUCH BUTTONS lets a player drag the d-pad and the A/B pair,
  // and set their size and how see-through they are. Saved in localStorage s7_touch; places are kept per orientation.
  let padEditOn = false; const LAY0 = { ds: 1, as: 1, op: 0.38, land: {}, port: {} };
  let lay = (() => { try { return Object.assign({}, LAY0, JSON.parse(localStorage.getItem('s7_touch')) || {}); } catch (e) { return Object.assign({}, LAY0); } })();
  const orient = () => innerWidth > innerHeight ? 'land' : 'port';
  function applyLay() { const st = document.documentElement.style, o = lay[orient()] || {};
    st.setProperty('--ds', lay.ds); st.setProperty('--as', lay.as); st.setProperty('--padop', lay.op);
    for (const k of ['dx', 'dy', 'ax', 'ay']) st.setProperty('--' + k, (o[k] || 0) + 'px'); }
  const saveLay = () => { try { localStorage.setItem('s7_touch', JSON.stringify(lay)); } catch (e) { } };
  function keepOnScreen(el, kx, ky) { const r = el.getBoundingClientRect(), o = lay[orient()], m = 4;   // pull a dragged group back inside the screen
    if (r.left < m) o[kx] += m - r.left; if (r.right > innerWidth - m) o[kx] -= r.right - innerWidth + m;
    if (r.top < m) o[ky] += m - r.top; if (r.bottom > innerHeight - m) o[ky] -= r.bottom - innerHeight + m; applyLay(); }
  function dragGroup(el, kx, ky) { let st = null; const stop = e => { if (!padEditOn) return false; e.stopImmediatePropagation(); e.preventDefault(); return true; };
    el.addEventListener('pointerdown', e => { if (!stop(e)) return; const o = lay[orient()] = lay[orient()] || {}; try { el.setPointerCapture(e.pointerId); } catch (er) { } st = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: o[kx] || 0, oy: o[ky] || 0 }; }, true);
    el.addEventListener('pointermove', e => { if (!stop(e) || !st || e.pointerId !== st.id) return; const o = lay[orient()]; o[kx] = st.ox + e.clientX - st.x; o[ky] = st.oy + e.clientY - st.y; applyLay(); }, true);
    const end = e => { if (!stop(e) || !st) return; st = null; keepOnScreen(el, kx, ky); saveLay(); }; el.addEventListener('pointerup', end, true); el.addEventListener('pointercancel', end, true); }
  { const dp = document.querySelector('#pad .dpad'), ab = document.querySelector('#pad .ab'), pe = document.getElementById('padEdit');
    if (dp) dragGroup(dp, 'dx', 'dy'); if (ab) dragGroup(ab, 'ax', 'ay');
    const sl = [['peD', 'ds'], ['peA', 'as'], ['peO', 'op']];
    for (const [id, k] of sl) { const i = document.getElementById(id); if (i) i.addEventListener('input', () => { lay[k] = +i.value; applyLay(); saveLay(); }); }
    const show = () => { for (const [id, k] of sl) { const i = document.getElementById(id); if (i) i.value = lay[k]; } };
    window.padEditOpen = () => { padEditOn = true; for (const k in held) held[k] = false; document.querySelectorAll('#pad button').forEach(b => b.classList.remove('on')); show(); document.body.classList.add('padedit'); if (pe) pe.classList.add('open'); };
    const close = () => { padEditOn = false; document.body.classList.remove('padedit'); if (pe) pe.classList.remove('open'); saveLay(); };
    const bd = document.getElementById('peDone'), br = document.getElementById('peReset');
    if (bd) bd.addEventListener('click', close);
    if (br) br.addEventListener('click', () => { lay = JSON.parse(JSON.stringify(LAY0)); applyLay(); saveLay(); show(); });
    addEventListener('resize', applyLay); applyLay(); }
  let padPrev = {};
  // gamepad: each action has a list of inputs, 'b3' = button 3, 'a0-' / 'a0+' = stick axis 0 pushed past half way,
  // 'a9=0.71' = an axis that must sit at that value (hat switches on non-standard controllers). The default list is the
  // browser's standard mapping; CONTROLLER SETUP (menu) records the tester's own buttons, saved on this device.
  const PAD_DEF = { up: ['a1-', 'b12'], down: ['a1+', 'b13'], left: ['a0-', 'b14'], right: ['a0+', 'b15'], jump: ['b0'], run: ['b2', 'b1'], start: ['b9'], back: ['b8'] };
  const PAD_ORDER = [['up', 'UP'], ['down', 'DOWN'], ['left', 'LEFT'], ['right', 'RIGHT'], ['jump', 'JUMP - A'], ['run', 'RUN / FIRE - B'], ['start', 'START / PAUSE'], ['back', 'SELECT / MENU']];
  let padMap = null; try { padMap = JSON.parse(localStorage.getItem('s7_pad')) || null; } catch (e) { }
  let padSetup = null;   // {i, base, wait, got, done} while CONTROLLER SETUP runs
  const padOn = (gp, src) => { if (src[0] === 'b') { const b = gp.buttons[+src.slice(1)]; return !!b && (b.pressed || b.value > 0.5); }
    const eq = src.indexOf('='), a = gp.axes[+src.slice(1, eq > 0 ? eq : -1)]; if (a === undefined) return false;
    return eq > 0 ? Math.abs(a - +src.slice(eq + 1)) < 0.15 : src.endsWith('-') ? a < -0.5 : a > 0.5; };
  const padPick = () => { const ps = [...navigator.getGamepads()].filter(p => p && p.connected !== false); return ps.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))[0] || null; };   // the controller used last
  function padCapture(gp) {   // first new input against the resting state -> one binding
    const ps = padSetup, bOn = b => b.pressed || b.value > 0.5;
    if (!ps.base || ps.base.id !== gp.id) { if (!gp.buttons.some(bOn)) ps.base = { id: gp.id, a: [...gp.axes] }; return; }   // resting axes, taken once every button is up
    const busy = gp.buttons.some(bOn) || gp.axes.some((a, i) => Math.abs(a - ps.base.a[i]) > 0.3);
    if (ps.wait) { if (!busy) ps.wait = false; return; }   // let go of the last button first
    let src = null; gp.buttons.forEach((b, i) => { if (!src && bOn(b)) src = 'b' + i; });
    if (!src) gp.axes.forEach((a, i) => { const r = ps.base.a[i]; if (src || Math.abs(a - r) < 0.5) return; src = Math.abs(r) < 0.2 && Math.abs(a) > 0.6 ? 'a' + i + (a < 0 ? '-' : '+') : 'a' + i + '=' + a.toFixed(2); });
    if (src) { ps.got[PAD_ORDER[ps.i][0]] = [src]; ps.wait = true; sfx('coin'); padNext(); } }
  function padNext() { const ps = padSetup; ps.i++; if (ps.i >= PAD_ORDER.length) { padMap = Object.assign({}, PAD_DEF, ps.got); try { localStorage.setItem('s7_pad', JSON.stringify(padMap)); } catch (e) { } ps.done = 1.6; sfx('clear'); } }
  document.getElementById('c').addEventListener('pointerdown', () => { if (padSetup) hit.tap = true; });
  function padSetupStart() { padSetup = { i: 0, base: null, wait: true, got: {}, done: 0 }; for (const k in held) held[k] = false; padPrev = {}; }
  let pollPad = function () {
    let gp = null; try { gp = navigator.getGamepads ? padPick() : null; } catch (e) { pollPad = () => { }; return; }
    if (padSetup) { if (gp && !padSetup.done) padCapture(gp); return; }
    if (!gp) return; const map = padMap || PAD_DEF, now = {};
    for (const k in PAD_DEF) now[k] = (map[k] || PAD_DEF[k]).some(src => padOn(gp, src));
    for (const k in now) if (now[k] !== !!padPrev[k]) press(k, now[k]);
    padPrev = now;
  };

  // ------------------------------------------------------------------ sound (tiny WebAudio blips; M mutes)
  let AC = null, muted = false;
  function unlockAudio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } }
  function tone(f0, f1, dur, type = 'square', vol = 0.06, delay = 0) { if (muted || !AC) return; const t = AC.currentTime + delay, o = AC.createOscillator(), v = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(v); v.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02); }
  const SFX = { jump: () => tone(260, 620, 0.12), coin: () => { tone(988, 988, 0.05); tone(1319, 1319, 0.12, 'square', 0.06, 0.05); }, stomp: () => tone(220, 70, 0.12, 'triangle', 0.12),
    bump: () => tone(130, 90, 0.07), spring: () => tone(200, 900, 0.18, 'triangle', 0.1), die: () => { tone(500, 120, 0.5, 'square', 0.07); }, crumble: () => tone(120, 60, 0.15, 'sawtooth', 0.04),
    clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.14, 'square', 0.06, i * 0.12)), cp: () => tone(660, 990, 0.15, 'triangle', 0.08), oneup: () => [660, 880, 1320].forEach((f, i) => tone(f, f, 0.1, 'square', 0.06, i * 0.08)),
    select: () => tone(700, 700, 0.05), brk: () => { tone(180, 60, 0.12, 'sawtooth', 0.07); tone(90, 40, 0.18, 'square', 0.05, 0.03); },
    crash: () => { tone(900, 200, 0.25, 'square', 0.06); tone(140, 50, 0.3, 'sawtooth', 0.07, 0.05); }, shake: () => tone(500, 520, 0.08, 'triangle', 0.04), sprout: () => tone(300, 700, 0.3, 'triangle', 0.08),
    grow: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.07, 'square', 0.05, i * 0.06)), shrink: () => [784, 523, 392, 262].forEach((f, i) => tone(f, f, 0.08, 'square', 0.05, i * 0.07)), buzz: () => tone(110, 100, 0.18, 'sawtooth', 0.05), boss: () => tone(90, 60, 0.4, 'sawtooth', 0.08), fire: () => tone(900, 300, 0.09, 'square', 0.05) };
  const sfx = k => SFX[k] && SFX[k]();

  // ------------------------------------------------------------------ game state
  let state = 'title', tick = 0, stT = 0, menu = null; // menu = {items, sel} in-game menu over the level or the map           // stT = seconds in the current state
  let L = null, cur = 0, hero = null, camX = 0, cam = 0, camYf = 0, camY = 0, camVy = 0, camTY = 0, OY = 0, worldH = 0, time = 0, runScore = 0, paused = false, banner = '', bannerT = 0;
  let bubble = null, said = new Set(), bumps = [], pops = [], rnd = seeded(C('seed')), debugOn = false, runT = 0, runDeaths = 0, camLA = 0;
  const setState = s => { state = s; stT = 0; };

  // ------------------------------------------------------------------ level setup
  // the coin is an Egyptian 1-pound coin (silver ring, gold centre, the 1 mark): 4 spin frames of 24x24 art px = 12x12 game px,
  // centred on the old 8x14 coin cell so pickups and layouts are unchanged
  const drawPound = (fr, x, y) => { const p = im['common/pound_spin']; if (!p || !p.width) return; g.imageSmoothingEnabled = 2 > R.S; g.drawImage(p, fr * 24, 0, 24, 24, Math.round(x) - 2, Math.round(y) + 1, 12, 12); g.imageSmoothingEnabled = false; };
  const platImg = (L, k) => { if (L.platMap) { const src = L.platMap.cake, [w] = size(im['common/' + k]), c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.getContext('2d').drawImage(src, 0, 0); c.den = src.width / w; return c; }
    return L.platTF ? V('common/' + k, L.platTF) : im['common/' + k]; };
  // keep = true when restarting the same attempt (after a death or a retry): the attempt's time and deaths carry on
  function startLevel(i, cpIdx = -1, keep = false) {
    if (!keep) { runT = 0; runDeaths = 0; }
    cur = i; const src = LEVELS[i];
    L = Object.assign({}, src, { grid: src.grid.map(r => r.slice()), decor: [] });
    L.pits = []; for (let x = 0; x < L.w; x++) if (!L.vertical && L.grid[L.h - 1][x] === '') { const last = L.pits[L.pits.length - 1]; if (last && last[1] === x - 1) last[1] = x; else L.pits.push([x, x]); }
    L.platTF = { metro: 'dim', sewer: 'teal' }[L.theme] || (L.look === 'night' ? 'nightPlay' : L.look === 'dusk' || L.look === 'evening' ? 'dusk' : '');
    THEMES[L.theme].prep(L); bubble = null; said = new Set();
    L.P = src.plats.map(p => { const [w] = size(im['common/' + p.k]); return Object.assign({}, p, { x0: p.tx * B, y0: p.row * B, x: p.tx * B, y: p.row * B, w, dx: 0, dy: 0, vx: 0, vy: 0, img: platImg(L, p.k) }); });
    movePlats(true);
    L.pots = src.pots.map(p => ({ x: p.tx * B, y: p.row * B, vx: -C('potSpeed') * (src.potMul || 1), vy: 0, dead: 0, plat: null }));
    L.coins = src.coins.map(c => ({ x: c.tx * B + 4, y: c.row * B + 1, got: false })); L.items = [];
    L.springs = src.springs.map(s => ({ x: s.tx * B, base: s.row * B, t: 0 }));
    L.debris = []; L.brz = (src.braziers || []).map(x => x * B);
    L.chand = (L.chandeliers || []).map(x => ({ x, y: (L.ceil || 2) * B, st: 0, t: 0, vy: 0 }));
    L.bars = (src.firebars || []).map(f => ({ cx: f.x * B + 8, cy: f.row * B + 8, n: f.n || 5, dir: f.dir || 1, ph: f.ph || 0 }));
    L.tk = 0; L.crumb = {}; L.fire = []; L.smoke = []; L.sparks = []; L.smokeT = 0; L.cps = src.cps.slice(); L.cpReached = cpIdx; L.goal = src.goal ? Object.assign({}, src.goal) : null;
    L.bossO = src.boss ? { x: src.boss.tx * B, y: src.boss.row * B, w: 28, h: 30, vx: 0, vy: 0, hp: C('bossHp'), inv: 0, active: false, deadT: 0, jumpT: 1.5, ground: false, face: -1 } : null;
    if (L.goal && L.goal.pole) setupPole(L.goal);
    worldH = L.h * B; OY = Math.max(0, VH - worldH);
    let sx = src.start[0], sr = src.start[1];
    if (cpIdx >= 0) { sx = L.cps[cpIdx]; sr = surfaceRow(sx); }
    hero = { x: sx * B + 3, y: sr * B - SMALL.h, w: SMALL.w, h: SMALL.h, big: false, flashT: 0, vx: 0, vy: 0, face: 1, ground: true, plat: null, slick: false, lastGround: tick, lastPress: NEVER, dropT: 0, chain: 0, dead: false, deadT: 0, inv: 0 };
    camLA = C('camLookAhead') * B; camX = Math.max(0, Math.min(hero.x + camLA - W / 2, L.w * B - W)); cam = sp(camX);
    camTY = Math.round(hero.y) + hero.h - Math.round(VH * C('camGroundLine')); camVy = 0; camYf = Math.max(0, Math.min(camTY, worldH - VH)); camY = worldH > VH ? Math.round(camYf) : 0;
    time = C('levelTime'); runScore = 0; bumps = []; pops = []; paused = false; rnd = seeded(C('seed') + i);
    if (L.tips) for (const tp of L.tips) tp.shown = false;
    banner = cpIdx >= 0 ? '' : 'WORLD 1-' + L.id; bannerT = cpIdx >= 0 ? 0 : 2.2;
    setState('level');
  }
  function surfaceRow(x) { for (let y = Math.max(1, L.ceil || 0); y < L.h; y++) if (solid(x, y) || solid(x + 1, y)) return y; return L.GY; }

  // ------------------------------------------------------------------ collision
  function solid(cx, cy) {
    if (cx < 0 || cx >= L.w) return true; if (cy < 0 || cy >= L.h) return false;
    const t = L.grid[cy][cx]; if (!t) return false;
    if (t === 'C') { const c = L.crumb[cx + ',' + cy]; return !(c && c.st === 2); }
    return true;
  }
  function rectFree(x, y, w, h) { for (let cy = Math.floor(y / B); cy <= Math.floor((y + h - 1) / B); cy++) for (let cx = Math.floor(x / B); cx <= Math.floor((x + w - 1) / B); cx++) if (solid(cx, cy)) return false; return true; }
  function collideX(o, dx, isHero) {
    o.x += dx; if (!dx) return;
    const y0 = Math.floor(o.y / B), y1 = Math.floor((o.y + o.h - 1) / B), cx = dx > 0 ? Math.floor((o.x + o.w - 1) / B) : Math.floor(o.x / B);
    let top = Infinity; for (let cy = y0; cy <= y1; cy++) if (solid(cx, cy)) top = Math.min(top, cy * B);
    if (top === Infinity) return;
    if (isHero) { const feet = o.y + o.h; // foot clip: a ledge only a few px above the feet catches the hero
      if (feet - top > 0 && feet - top <= C('footClip') && rectFree(o.x, top - o.h, o.w, o.h)) { o.y = top - o.h; return; } }
    o.x = dx > 0 ? cx * B - o.w : (cx + 1) * B; o.hitX = true;
  }
  function collideY(o, dy, isHero) {
    o.y += dy; if (!dy) return; // feet resting on a floor edge: any push down (even 0.1 px) counts as touching it, so ground is steady
    const x0 = Math.floor(o.x / B), x1 = Math.floor((o.x + o.w - 1) / B), cy = dy > 0 ? Math.floor((o.y + o.h - 0.001) / B) : Math.floor(o.y / B);
    const hits = []; for (let cx = x0; cx <= x1; cx++) if (solid(cx, cy)) hits.push(cx);
    if (!hits.length) return;
    if (dy > 0) { o.y = cy * B - o.h; o.vy = 0; o.ground = true; return; }
    if (isHero && hits.length === 1 && x0 !== x1) { // corner nudge: clipped a ceiling corner by a few px -> slide past it
      const n = C('cornerNudge'), hx = hits[0];
      if (hx === x0) { const p = (hx + 1) * B - o.x; if (p <= n && rectFree(o.x + p, o.y, o.w, o.h)) { o.x += p; return; } }
      if (hx === x1) { const p = o.x + o.w - hx * B; if (p <= n && rectFree(o.x - p, o.y, o.w, o.h)) { o.x -= p; return; } }
    }
    o.y = (cy + 1) * B; o.vy = 0;
    if (isHero) { const mid = Math.floor((o.x + o.w / 2) / B); o.head = [hits.includes(mid) ? mid : hits[0], cy]; }
  }
  // one-way platforms: solid only when falling onto their top
  function landPlat(o, prevBottom) {
    if (o.vy < 0) return null;
    for (const p of L.P) if (o.x + o.w > p.x + 2 && o.x < p.x + p.w - 2 && prevBottom <= Math.max(p.y, p.y - p.dy) + 1.5 && o.y + o.h >= p.y) { o.y = p.y - o.h; o.vy = 0; o.ground = true; return p; }
    return null;
  }
  function movePlats(init) {
    const t = (L.tk || 0) * DT; // level-local time: platforms start in the same phase on every attempt
    for (const p of L.P) { const a = 2 * Math.PI * (t + (p.ph || 0)) / (p.per || 1); const nx = p.x0 + (p.ax || 0) * Math.sin(a), ny = p.y0 + (p.circle ? (p.ay || 0) * Math.cos(a) : (p.ay || 0) * Math.sin(a));
      p.dx = init ? 0 : nx - p.x; p.dy = init ? 0 : ny - p.y; p.vx = p.dx / DT; p.vy = p.dy / DT; p.x = nx; p.y = ny; }
  }
  const slickUnder = h => { const r = Math.floor((h.y + h.h) / B); for (let cx = Math.floor(h.x / B); cx <= Math.floor((h.x + h.w - 1) / B); cx++) if (L.slick.has(cx + ',' + r)) return true; return false; };

  // ------------------------------------------------------------------ hero
  // big <-> small keeps the feet where they are
  // snap to the screen-pixel grid (1/S of a game px): slow movers (pots 0.4 px a tick) and the camera then step evenly
  // instead of jumping a whole game px (3-6 screen px) back and forth against each other
  const sp = v => Math.round(v * S) / S;
  function setSize(big) { const h = hero, s = big ? BIG : SMALL; if (!big) { h.cape = false; h.fire = false; } const bot = h.y + h.h, cx = h.x + h.w / 2; h.big = big; h.w = s.w; h.h = s.h; h.x = Math.round(cx - s.w / 2); h.y = bot - s.h; h.flashT = 0.6; }
  // a hit: big -> small with a flashing safe time, small -> lose a life
  // breakable bricks ('T', a brick pattern): big Hamo's head breaks them into four flying pieces. Solid stones ('X') never break
  function breakBrick(cx, cy) { const img = THEMES[L.theme].tile(L, 'T'); L.grid[cy][cx] = ''; runScore += C('brickScore'); sfx('brk');
    for (let i = 0; i < 4; i++) L.debris.push({ img, q: i, x: cx * B + (i % 2) * 8, y: cy * B + (i >> 1) * 8, vx: (i % 2 ? 1 : -1) * 60, vy: (i >> 1 ? -170 : -260), t: 0 }); }
  function hurt() { const h = hero; if (h.dead || h.inv > 0 || state !== 'level') return; if (h.big) { setSize(false); h.inv = C('hurtInvuln'); sfx('shrink'); say('bub_satr', null, null, 1.1); } else die(); }
  // speech bubbles (Egyptian gags): follow Hamo when x is null, else stay at a world spot; one at a time
  function say(key, x = null, y = null, t = 2.2, fn = null) { const i = im['gags/' + key]; if (i && i.width) bubble = { i, x, y, t, t0: t, fn }; }
  const overBoss = (bw, bh) => { const b = L.bossO; return [b.x + b.w / 2 - 8, b.y - 34 - bh]; };   // the boss is drawn twice its size: the bubble sits over its head
  function die() { const h = hero; if (h.dead || state !== 'level') return; runDeaths++; h.dead = true; h.deadT = 0; h.vy = -280; h.vx = 0; sfx('die'); }
  function addCoin(n = 1) { save.coins += n; runScore += 100 * n; sfx('coin'); }
  function heroStep() {
    const h = hero, jHeld = held.jump || held.jup, jHit = hit.jump || hit.jup; // keyboard Up/W also jumps; touch and gamepad Up never do
    if (h.dead) { h.vy = Math.min(h.vy + C('gravityFall') * DT, C('maxFall')); h.y += h.vy * DT; h.deadT += DT; return; }
    const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0); if (held.run) h.lastRun = tick;   // like NES Mario, run speed lasts runKeep frames after B is let go
    const walk = C('walkSpeed'), max = tick - (h.lastRun ?? NEVER) <= C('runKeep') ? C('sprintSpeed') : walk;
    let acc = h.slick ? C('iceAccel') : C('groundAccel'), dec = h.slick ? C('iceDecel') : C('groundDecel'), racc = h.slick ? C('iceAccel') : C('runAccel'), skid = h.slick ? C('iceDecel') : C('skidDecel');
    if (!h.ground) { acc *= C('airControl'); racc *= C('airControl'); dec *= C('airControl') * 0.5; skid = Math.max(acc, dec); }
    h.skid = tick - h.lastGround <= 3 && dir !== 0 && h.vx * dir < 0 && Math.abs(h.vx) > C('skidMinSpeed'); if (h.skid) h.skidT = C('skidHold'); else if (h.skidT > 0) h.skidT -= DT; /* the skid pose stays a moment so it can be seen */ if (tick - h.lastGround <= 3) h.ph = (h.ph || 0) + Math.max(Math.abs(h.vx) / walk, 0.35) * C('runAnimFps') * DT; // run frames follow speed
    if (dir) { h.face = dir; if (h.vx * dir < 0) h.vx += dir * skid * DT; else if (Math.abs(h.vx) < max) h.vx = Math.min(max, Math.abs(h.vx) + (Math.abs(h.vx) < walk ? acc : racc) * DT) * dir; else h.vx = dir * Math.max(max, Math.abs(h.vx) - dec * DT); }
    else { const s = Math.sign(h.vx); h.vx = s * Math.max(0, Math.abs(h.vx) - dec * DT); }
    // jump: buffer + coyote counted in whole ticks
    if (h.ground && h.vy >= 0) h.lastGround = tick;
    if (jHit) h.lastPress = tick;
    const cT = Math.round(C('coyoteTime') * 60), bT = Math.round(C('jumpBuffer') * 60);
    if (jHit && held.down && h.ground && h.plat) { h.dropT = C('dropThrough'); h.plat = null; h.ground = false; h.lastPress = h.lastGround = NEVER; h.y += 2; }
    else if (tick - h.lastPress <= bT && tick - h.lastGround <= cT) {
      { const k = Math.max(0, Math.min(1, (Math.abs(h.vx) - walk) / Math.max(1, C('sprintSpeed') - walk))); h.vy = C('jumpVel') + (C('sprintJumpVel') - C('jumpVel')) * k; } // jump grows with run speed
      if (h.plat) { h.vx += h.plat.vx * C('platInheritX'); if (h.plat.vy < 0) h.vy += h.plat.vy * C('platInheritUp'); }
      h.lastPress = h.lastGround = NEVER; h.ground = false; h.plat = null; sfx('jump');
    }
    let gr = h.vy > 0 ? C('gravityFall') : C('gravityUp'); if (h.vy < 0 && !jHeld) gr *= C('jumpCutMult');
    const vOld = h.vy; h.vy = Math.min(h.vy + gr * DT, C('maxFall'));
    h.glide = h.cape && h.big && !h.ground && h.vy > 0 && jHeld; if (h.glide) h.vy = Math.min(h.vy, C('glideFall')); // galabeya cape: hold jump to glide
    const dyStep = (vOld + h.vy) / 2 * DT; // half-step: apex matches v^2/2g
    if (h.plat) { h.x += h.plat.dx; h.y += h.plat.dy; }
    const prevBottom = h.y + h.h, wasGround = h.ground;
    h.ground = false; h.hitX = false; h.head = null;
    collideX(h, h.vx * DT, true); if (h.hitX) h.vx = 0;
    collideY(h, dyStep, true);
    h.plat = null;
    if (h.dropT > 0) h.dropT -= DT; else if (!h.ground && h.vy >= 0) { const p = landPlat(h, prevBottom); if (p) h.plat = p; }
    // springs
    for (const s of L.springs) { const top = s.base - 10; if (h.vy >= 0 && h.x + h.w > s.x + 2 && h.x < s.x + 14 && prevBottom <= top + 3 && h.y + h.h >= top) {
      h.y = top - h.h; h.vy = C('springVel') * (jHeld ? C('springHoldBoost') : 1); h.ground = false; h.plat = null; h.lastGround = NEVER; s.t = 0.25; h.chain = 0; h.springAt = tick; sfx('spring'); } }
    if (h.ground) { if (!wasGround) h.chain = 0; h.slick = !h.plat && slickUnder(h); }
    // crumble blocks start shaking when stood on
    if (h.ground && !h.plat) { const r = Math.floor((h.y + h.h) / B); for (let cx = Math.floor(h.x / B); cx <= Math.floor((h.x + h.w - 1) / B); cx++) if (L.grid[r] && L.grid[r][cx] === 'C') { const k = cx + ',' + r; if (!L.crumb[k] || L.crumb[k].st === 0) { L.crumb[k] = { st: 1, t: 0 }; sfx('crumble'); } } }
    // head bump
    if (h.head) { const [cx, cy] = h.head; for (const p of L.pots) if (!p.dead && Math.abs(p.x + 8 - (cx * B + 8)) < 14 && Math.abs(p.y + 16 - cy * B) < 5) { p.dead = DT; stompScore(h); }
      if (L.grid[cy][cx] === 'T' && h.big) { breakBrick(cx, cy); }
      else { bumps.push({ x: cx, y: cy, t: 8 }); if (L.grid[cy][cx] === 'Q') { L.grid[cy][cx] = 'U'; addCoin(); runScore += 100; pops.push({ x: cx * B + 4, y: cy * B - 14, t: 24 }); }
      else if (L.grid[cy][cx] === 'M') { L.grid[cy][cx] = 'U'; const pk = L.midKind === 'pack', gal = !pk;   /* the power box always gives its level's power, small or big (owner 2026-12-17); picking it up makes small Hamo big too */ L.items.push(pk ? { kind: 'pack', x: cx * B + 1, y: cy * B, by: cy * B, rise: 16, got: false } : gal ? { kind: 'gal', x: cx * B, y: cy * B, by: cy * B, rise: 18, t: 0, bx: cx * B, got: false } : { kind: 'kosh', x: cx * B + 1, y: cy * B, by: cy * B, rise: 15, vx: 0, vy: 0, got: false }); sfx('sprout'); }
      else if (L.grid[cy][cx] === 'K') { L.grid[cy][cx] = 'U'; L.items.push({ kind: 'kosh', x: cx * B + 1, y: cy * B, by: cy * B, rise: 15, vx: 0, vy: 0, got: false }); sfx('sprout'); } else sfx('bump'); } }
    if (h.flashT > 0) h.flashT -= DT;
    if (h.inv > 0) h.inv -= DT;
    if (h.x < 0) h.x = 0;
    // coins, checkpoints, goal, falling, time
    itemsStep();
    for (const c of L.coins) if (!c.got && h.x < c.x + 8 && h.x + h.w > c.x && h.y < c.y + 14 && h.y + h.h > c.y) { c.got = true; addCoin(); }
    if (L.tips) for (const tp of L.tips) if (!tp.shown && h.x >= tp.x * B && h.x < (tp.x + 6) * B) { tp.shown = true; banner = isTouch ? tp.touch : tp.key; bannerT = C('tipTime'); }   /* level tips, reset in startLevel */
    for (let i = 0; i < L.cps.length; i++) if (i > L.cpReached && h.x >= L.cps[i] * B) { L.cpReached = i; sfx('cp'); banner = 'CHECKPOINT'; bannerT = 1.2; }
    if (L.goal && L.goal.pole) { const gl = L.goal; if (!h.dead && h.x + h.w >= gl.px - 2 && h.x <= gl.px + 2 && h.y + h.h > gl.top * B && h.y < gl.base * B) poleGrab(h); }
    else if (L.goal && h.x + h.w >= L.goal.x * B - 1 && h.x <= L.goal.x * B + 33 && h.y + h.h >= L.goal.y * B - 1 && h.y <= (L.goal.y2 || L.goal.y + 2) * B) { setState('clear'); sfx('clear'); } // touching the exit pipe (top or side) clears
    if (h.y > worldH + 32 || (L.deadY && h.y + h.h > L.deadY + 4 && !L.grid[L.h - 1][Math.floor((h.x + h.w / 2) / B)])) die(); // honey only fills real pits
  }
  // the koshary box: rises out of its block, then slides like a mushroom (turns at walls, falls into pits)
  function itemsStep() {
    const h = hero;
    for (const it of L.items) {
      if (it.got) continue;
      if (it.kind === 'gal') { galStep(it, h); continue; }
      if (it.kind === 'pack') { packStep(it, h); continue; }
      if (it.rise > 0) { const d = Math.min(it.rise, 30 * DT); it.y -= d; it.rise -= d; if (it.rise <= 0) it.vx = C('kosharySpeed');   /* always slides forward (playtest: it ran back to the start) */ }
      else { const o = { x: it.x, y: it.y, w: 14, h: 14, vy: 0, ground: false, hitX: false }, pb = o.y + o.h;
        it.vy = Math.min(it.vy + C('objGravity') * DT, C('objMaxFall'));
        collideX(o, it.vx * DT, false); if (o.hitX) it.vx *= -1; collideY(o, it.vy * DT, false);
        if (o.ground) it.vy = 0; else if (it.vy >= 0 && landPlat(o, pb)) it.vy = 0;
        it.x = o.x; it.y = o.y; if (it.y > worldH) { it.got = true; continue; } }
      if (!h.dead && it.rise <= 4 && h.x < it.x + 14 && h.x + h.w > it.x && h.y < it.y + 14 && h.y + h.h > it.y) {
        it.got = true; runScore += 1000; pops.push({ x: it.x, y: it.y - 10, t: 30, txt: '1000' });
        if (!h.big) { setSize(true); sfx('grow'); } else sfx('coin'); say('bub_hamd');
      }
    }
  }

  // the galabeya: rises out of its block, then drifts down like a feather (slow fall, swaying side to side, tilting),
  // passes through the floor and out of the level, so a missed galabeya is lost. Touch it: cape on (and big if small)
  function galStep(it, h) {
    it.t += DT;
    if (it.rise > 0) { const d = Math.min(it.rise, 40 * DT); it.y -= d; it.rise -= d; if (it.rise <= 0) it.t = 0; }
    else { it.x = it.bx + Math.sin(it.t * C('featherSwaySpeed')) * C('featherSway'); it.y += C('featherFall') * DT; // passes through floors: miss it and it is gone
      if (it.y > worldH + 8) { it.got = true; return; } }
    if (!h.dead && it.rise <= 4 && h.x < it.x + 16 && h.x + h.w > it.x && h.y < it.y + 14 && h.y + h.h > it.y - 2) {
      it.got = true; runScore += 1000; pops.push({ x: it.x, y: it.y - 10, t: 30, txt: '1000' });
      if (!h.big) setSize(true); h.cape = true; h.fire = false; h.flashT = 0.6; sfx('grow');   /* swaps with the pack */
      if (!save.glideHint) { save.glideHint = 1; banner = isTouch ? 'خليك دايس A عشان تطير' : 'خليك دايس على النط عشان تطير'; bannerT = 2.2; } }   // one-time hint (playtest 2026-12-16)
  }
  // the cigarette pack (owner 2026-12-16): rises out of its block and stays on top of it, like a fire flower. Touch it:
  // big Hamo with the big cigarette, which throws bouncing fireballs (طفية السجارة) with B / run. It swaps with the
  // galabeya: taking one drops the other. One hit makes him small.
  function packStep(it, h) {
    if (it.rise > 0) { const d = Math.min(it.rise, 30 * DT); it.y -= d; it.rise -= d; }
    if (!h.dead && it.rise <= 4 && h.x < it.x + 14 && h.x + h.w > it.x && h.y < it.y + 16 && h.y + h.h > it.y) {
      it.got = true; runScore += 1000; pops.push({ x: it.x, y: it.y - 10, t: 30, txt: '1000' });
      if (!h.big) setSize(true); h.cape = false; h.fire = true; h.flashT = 0.6; sfx('grow'); puff(h, 3);
      if (!save.fireHint) { save.fireHint = 1; banner = isTouch ? 'دوس B عشان ترمي نار' : 'دوس Shift أو X عشان ترمي نار'; bannerT = 2.2; } }
  }
  // the cigarette tip in game px from Hamo's feet centre (measured on the owner's big frames: ember at +15, -48 art px)
  // where Hamo's lips are in each of the owner's big frames: the ember of his own cigarette, in art px from the frame's
  // anchor (measured from the sheets: idle/run/jump ember at +15, skid at -15 because that sheet faces left), and the
  // stick is 7 art px long. The big cigarette starts at his lips and points out, the same way his own one does.
  const CIGT = { idle: [-48, -48, -48, -48, -48, -48, -49, -49, -49, -49, -49, -49, -49, -49, -48, -48], run: [-48, -48, -48, -48, -48, -49, -49, -49, -49, -49, -48, -47, -47, -48, -48, -49, -49, -49, -49], skid: [-47], jump: [-50] };
  function cigPos(h) { const [an, fi] = heroAnim(h), face = an === 'skid' ? h.face : h.face, tx = an === 'skid' ? -15 : 15, ys = CIGT[an] || CIGT.idle, ty = ys[fi % ys.length];
    const flip = (face < 0 ? -1 : 1) !== (an === 'skid' && HAMO.big.skidFacesLeft ? -1 : 1), sx = flip ? -1 : 1, lip = tx - Math.sign(tx) * 7;
    return { x: h.x + h.w / 2 + sx * lip / 2, y: h.y + h.h + ty / 2, dir: sx * Math.sign(tx) }; }
  const CIG_LEN = 11.5, CIG_IN = 1, CIG_TOP = -1, CIG_DROP = 1;   // game px, measured on the owner's mock-up 2026-12-17: 11.5 long, 3 thick, filter 1 px past the mustache end, covering his own cigarette, lit end 1 px lower
  const tipOf = h => { const c = cigPos(h); return [c.x + c.dir * (CIG_LEN - CIG_IN), c.y + CIG_TOP + 1.5 + CIG_DROP]; };
  function puff(h, n) { const [tx, ty] = tipOf(h); for (let i = 0; i < n * C('smokePuffs'); i++) L.smoke.push({ x: tx + h.face * 2 + (rnd() - 0.5) * 6, y: ty - 2 - i * 2, vx: h.face * 6 + (rnd() - 0.5) * 10, t: 0, life: 1.4 + rnd() * 0.6 }); }
  function throwFire(h) { if (L.fire.length >= C('fireMax')) return; const [tx, ty] = tipOf(h);
    L.fire.push({ x: tx - 4, y: ty - 4, w: 8, h: 8, vx: h.face * C('fireSpeed'), vy: 60, t: 0 }); sfx('fire'); puff(h, 2); }
  function spark(x, y) { L.sparks.push({ x, y, t: 0 }); }
  function fireStep() {
    const h = hero;
    if (h.fire && !h.dead && hit.run) throwFire(h);
    if (h.fire && !h.dead && (L.smokeT = (L.smokeT || 0) - DT) <= 0) { L.smokeT = C('smokeEvery'); puff(h, 1); }
    for (const f of L.fire) { f.t += DT; f.vy = Math.min(f.vy + C('objGravity') * DT, C('objMaxFall'));
      const o = { x: f.x, y: f.y, w: f.w, h: f.h, vy: f.vy, ground: false, hitX: false }; collideX(o, f.vx * DT, false); collideY(o, f.vy * DT, false);
      f.x = o.x; f.y = o.y; if (o.ground) f.vy = -C('fireBounce'); else if (o.vy === 0 && f.vy < 0) f.vy = 0;   // ceiling: drop
      if (o.hitX) { f.dead = true; spark(f.x + 4, f.y + 4); sfx('bump'); continue; }
      if (f.x < cam - 24 || f.x > cam + W + 24 || f.y > worldH) { f.dead = true; continue; }
      for (const p of L.pots) if (!p.dead && f.x < p.x + 15 && f.x + f.w > p.x + 1 && f.y < p.y + 16 && f.y + f.h > p.y) {
        p.dead = DT; f.dead = true; runScore += C('firePotScore'); pops.push({ x: p.x, y: p.y - 10, t: 24, txt: String(C('firePotScore')) }); spark(p.x + 8, p.y + 8); sfx('stomp'); break; }
      const b = L.bossO; if (!f.dead && b && b.active && !b.deadT && f.x < b.x + b.w && f.x + f.w > b.x && f.y < b.y + b.h && f.y + f.h > b.y) {
        f.dead = true; spark(f.x + 4, f.y + 4); sfx('bump'); b.fireHits = (b.fireHits || 0) + 1; if (b.fireHits >= C('fireBossHits') && b.inv <= 0) { b.fireHits = 0; bossDamage(b); } } }
    L.fire = L.fire.filter(f => !f.dead);
    for (const s of L.smoke) { s.t += DT; s.x += s.vx * DT; s.y -= 14 * DT; } L.smoke = L.smoke.filter(s => s.t < s.life);
    for (const s of L.sparks) s.t += DT; L.sparks = L.sparks.filter(s => s.t < 0.25);
  }
  function drawFire() {
    for (const s of L.smoke) { const k = s.t / s.life, img = im['common/smoke_' + (k < 0.15 ? 's' : k < 0.5 ? 'm' : 'l')]; if (!img || !img.width) continue; const [w, h] = size(img);
      g.globalAlpha = Math.max(0, C('smokeAlpha') * (1 - k * k));   /* thick: stays dense, fades late */ D(img, s.x - w / 2 - cam, s.y - h / 2); } g.globalAlpha = 1;
    for (const f of L.fire) { const img = im['common/fire_' + (Math.floor(f.t * 16) % 4)]; if (!img || !img.width) continue; const [w, h] = size(img); D(img, f.x + 4 - w / 2 - cam, f.y + 4 - h / 2); }
    for (const s of L.sparks) { const img = im['common/spark_' + (s.t < 0.12 ? 0 : 1)]; if (!img || !img.width) continue; const [w, h] = size(img); D(img, s.x - w / 2 - cam, s.y - h / 2); }
  }
  // the big cigarette over Hamo's own (his art is untouched): its ember end sits on his ember, the rest over his mouth
  function drawBigCig(h) { const img = im['common/cig_big']; if (!img || !img.width || h.dead) return; const [, hh] = size(img), c = cigPos(h);
    g.save(); g.translate(sp(c.x - cam), sp(c.y)); g.scale(c.dir, 1); D(img, -CIG_IN, CIG_TOP); g.restore(); }   // filter at the end of his mustache, ember out
  // items are drawn before the tiles; while one rises it is clipped to above its block so it never shows below it
  function drawItems() {
    for (const it of L.items) { if (it.got) continue; g.save(); if (it.rise > 0) { g.beginPath(); g.rect(-1e4, -1e4, 2e4, it.by + 1e4); g.clip(); }
      if (it.kind === 'gal') { const img = im['common/galabeya_item'], tilt = it.rise > 0 || it.rest ? 0 : Math.cos(it.t * C('featherSwaySpeed')) * 0.35;
        g.translate(sp(it.x + 8 - cam), sp(it.y + 7)); g.rotate(tilt); D(img, -10, -9); }
      else if (it.kind === 'pack') { const img = im['common/pack_item'], [w, ph] = size(img); D(img, it.x + 7 - w / 2 - cam, it.y + 16 - ph); }
      else { const img = im['common/koshary_box']; D(img, it.x + 7 - 9.5 - cam, it.y + 14 - 25); }
      g.restore(); }
  }

  // ------------------------------------------------------------------ pots, boss, crumbles
  const CHAIN = [100, 200, 400, 800, 1000, 2000, 4000, 8000];
  // goal pole points by grab height (fraction of the pole, bottom -> top); the very top pays 5000
  const POLE_PTS = [[0.95, 5000], [0.7, 2000], [0.45, 800], [0.2, 400], [0, 100]];
  // the goal street-sign pole: as tall as poleTiles, or up to just under whatever is above it (a ceiling)
  function setupPole(gl) { let free = 0; for (let r = gl.base - 1; r >= 0 && !L.grid[r][gl.x] && free < 20; r--) free++;
    gl.top = Math.max(3, gl.base - Math.max(4, Math.min(C('poleTiles'), free - 1))); /* never under the HUD at the top of the world */ gl.px = gl.x * B + 8; gl.signY = gl.top * B + 7; gl.got = 0; }
  function poleGrab(h) { const gl = L.goal, span = (gl.base - gl.top) * B, f = Math.max(0, Math.min(1, (gl.base * B - h.y) / span));   // measured where his hands grab (top of Hamo)
    const pts = POLE_PTS.find(p => f >= p[0])[1]; gl.got = pts; runScore += pts; pops.push({ x: gl.px + 4, y: Math.round(h.y), t: 30, txt: String(pts) });
    h.vx = 0; h.vy = 0; h.face = 1; h.glide = false; h.x = gl.px - 2 - h.w; sfx('cp'); setState('pole'); }
  function stompScore(h) { h.chain++; if (h.chain > CHAIN.length) { save.lives++; sfx('oneup'); banner = '1UP'; bannerT = 1; } else runScore += CHAIN[h.chain - 1]; }
  function potsStep() {
    const h = hero;
    for (const p of L.pots) {
      if (p.dead) { p.dead += DT; continue; }
      if (Math.abs(p.x - h.x) > W + 64 || Math.abs(p.y - h.y) > VH + 64) continue;
      const o = { x: p.x + 2, y: p.y + 3, w: 12, h: 13, vy: 0, ground: false, hitX: false };
      if (p.plat) { o.x += p.plat.dx; o.y += p.plat.dy; }
      const pb = o.y + o.h;
      p.vy = Math.min(p.vy + C('objGravity') * DT, C('objMaxFall')); o.vy = p.vy;
      collideX(o, p.vx * DT, false); if (o.hitX) p.vx *= -1;
      collideY(o, p.vy * DT, false);
      p.plat = null; if (!o.ground && p.vy >= 0) { const pl = landPlat(o, pb); if (pl) p.plat = pl; }
      if (o.ground) p.vy = 0;
      if (p.plat && ((o.x < p.plat.x + 1 && p.vx < 0) || (o.x + o.w > p.plat.x + p.plat.w - 1 && p.vx > 0))) p.vx *= -1;
      p.x = o.x - 2; p.y = o.y - 3;
      if (p.y > worldH + 20) { p.dead = 99; continue; }
      if (h.dead || state !== 'level') continue;
      if (h.x < p.x + 14 && h.x + h.w > p.x + 2 && h.y < p.y + 16 && h.y + h.h > p.y + 4) {
        // stomp box wins over the hurt box, generously: feet coming down into the pot's top (stompMargin), feet above the
        // pot while rising past it, or any touch just after a spring launch (a pot under a spring is squashed, never a death)
        const feet = h.y + h.h, fromSpring = (tick - (h.springAt ?? -1e9)) * DT < C('springSafe');
        if ((h.vy > 0 && feet - h.vy * DT <= p.y + C('stompMargin')) || (h.vy <= 0 && feet <= p.y + C('stompMargin') - 2) || fromSpring) { p.dead = DT; if (h.vy > 0) { h.vy = (held.jump || held.jup) ? C('stompBounceHeld') : C('stompBounce'); h.ground = false; } stompScore(h); sfx('stomp'); }
        else hurt();
      }
    }
  }
  // fire bars: n fireballs on a line turning around a pivot block; touching any ball hurts. Level time keeps the phase
  // the same on every attempt
  const barBalls = b => { const a = b.ph + b.dir * C('fireBarSpeed') * L.tk * DT, out = []; for (let j = 1; j <= b.n; j++) out.push([b.cx + Math.cos(a) * j * 8, b.cy + Math.sin(a) * j * 8]); return out; };
  function barsStep() { const h = hero; if (h.dead || state !== 'level' || !L.bars) return;
    for (const b of L.bars) for (const [x, y] of barBalls(b)) if (h.x < x + 3 && h.x + h.w > x - 3 && h.y < y + 3 && h.y + h.h > y - 3) { hurt(); return; } }
  // braziers (touch = hurt) and chandeliers: a chandelier shakes when Hamo comes near, then drops; it hurts while
  // falling and shatters on the floor. Pieces of broken bricks fly and fall
  function hazardStep() { const h = hero, live = !h.dead && state === 'level', fl = L.GY * B;
    for (const d of L.debris) { d.t += DT; d.vy += 900 * DT; d.x += d.vx * DT; d.y += d.vy * DT; } L.debris = L.debris.filter(d => d.y < worldH + 20);
    if (live) for (const x of L.brz) if (h.x < x + 13 && h.x + h.w > x + 3 && h.y + h.h > fl - 10) hurt();
    const [cw, chh] = size(im['bride/chandelier']);
    for (const c of L.chand) {
      if (c.st === 0) { const hc = h.x + h.w / 2, cc = c.x + cw / 2; if (live && hc > cc - C('chandelierTrigger') && hc < cc + 16) { c.st = 1; c.t = 0; sfx('shake'); } }
      else if (c.st === 1) { c.t += DT; if (c.t >= C('chandelierDelay')) { c.st = 2; c.vy = 0; } }
      else if (c.st === 2) { c.vy += C('chandelierGravity') * DT; c.y += c.vy * DT;
        if (live && h.x < c.x + cw - 8 && h.x + h.w > c.x + 8 && h.y < c.y + chh - 4 && h.y + h.h > c.y + chh * 0.45) hurt();
        const col = Math.floor((c.x + cw / 2) / B), floorY = L.grid[L.GY][col] ? fl : worldH + 60; if (c.y + chh >= floorY) { c.y = floorY - chh; c.st = 3; c.t = 0; sfx('crash'); } }
      else if (c.st === 3) c.t += DT; } }
  function bossDamage(b) { b.hp--; b.inv = 1.0; runScore += 1000; say('bub_lolo', null, null, 1.2, overBoss);
    if (b.hp <= 0) { L.brideX = (L.goalAfterBoss.x - 4) * B; b.deadT = DT; runScore += 5000; sfx('clear'); const gq = L.goalAfterBoss, G = L.GY; L.goal = { x: gq.x, base: G, pole: true }; setupPole(L.goal); banner = 'THE WAY IS OPEN'; bannerT = 2; } }
  function bossStep() {
    const b = L.bossO, h = hero; if (!b) return;
    if (!b.active) { if (h.x > L.arena.gateX * B + 24) { b.active = true; for (let y = L.ceil || 0; y < L.GY; y++) L.grid[y][L.arena.gateX] = 'T'; banner = 'BOSS!'; bannerT = 1.6; sfx('boss'); say('bub_groom', null, null, 2.4, overBoss); } return; }
    if (b.deadT) { b.deadT += DT; return; }
    b.inv -= DT; b.jumpT -= DT;
    const dir = Math.sign(h.x - b.x) || b.face; b.face = dir; b.vx = dir * C('bossSpeed') * (1 + (C('bossHp') - b.hp) * 0.35);
    b.vy = Math.min(b.vy + C('objGravity') * DT, C('objMaxFall'));
    if (b.ground && b.jumpT <= 0) { b.vy = -330; b.jumpT = 1.4 + rnd() * 1.4; }
    const pb = b.y + b.h; b.ground = false; b.hitX = false; collideX(b, b.vx * DT, false); collideY(b, b.vy * DT, false); void pb;
    if (h.dead || state !== 'level') return;
    if (h.x < b.x + b.w && h.x + h.w > b.x && h.y < b.y + b.h && h.y + h.h > b.y + 4) {
      if (h.vy > 0 && h.y + h.h - h.vy * DT <= b.y + 12) {
        h.vy = C('stompBounceHeld') * 1.1; h.ground = false; sfx('stomp');
        if (b.inv <= 0) bossDamage(b);
      } else if (b.inv <= 0.6) hurt();
    }
  }
  function crumbStep() {
    for (const [k, c] of Object.entries(L.crumb)) {
      c.t += DT;
      if (c.st === 1 && c.t >= C('crumbleShake')) { c.st = 2; c.t = 0; }
      else if (c.st === 2 && c.t >= C('crumbleGone')) { const [cx, cy] = k.split(',').map(Number); if (!(hero.x < (cx + 1) * B && hero.x + hero.w > cx * B && hero.y < (cy + 1) * B && hero.y + hero.h > cy * B)) { c.st = 0; c.t = 0; } }
    }
  }

  // ------------------------------------------------------------------ world map (owner's map; coordinates in a 2000 x 1125 frame)
  const NODES = { 1: [222, 965], 2: [888, 965], 3: [488, 478], 4: [1133, 348], 5: [1413, 617], 6: [1328, 970], 7: [1750, 885], 8: [1832, 610], 9: [1733, 298], shop: [1012, 700] };
  const EDGES = [[1, 2, []], [2, 3, [[888, 760], [560, 745], [488, 700]]], [3, 4, [[600, 478], [650, 360], [740, 348]]], [4, 5, [[1360, 348], [1413, 420]]], [5, 6, [[1413, 790], [1330, 850]]],
    [6, 7, [[1560, 965], [1650, 890]]], [7, 8, [[1800, 800], [1840, 700]]], [8, 9, [[1800, 500], [1740, 420]]], [2, 'shop', [[930, 860], [1000, 780]]], [6, 'shop', [[1120, 860], [1040, 780]]]];
  const MS = W / 2000;
  const map = { node: save.node || 1, path: null, seg: 0, x: 0, y: 0, face: 1, msg: '', msgT: 0 };
  { const [x, y] = NODES[map.node] || NODES[1]; map.x = x; map.y = y; }
  const nodeOpen = n => n === 'shop' || n <= save.unlocked;
  function mapStep() {
    if (map.path) { // walk along the road
      let left = 520 * DT;
      while (left > 0 && map.path) { const [tx, ty] = map.path[map.seg], dx = tx - map.x, dy = ty - map.y, d = Math.hypot(dx, dy);
        if (dx) map.face = Math.sign(dx);
        if (d <= left) { map.x = tx; map.y = ty; left -= d; map.seg++; if (map.seg >= map.path.length) { map.path = null; save.node = map.node; persist(); } }
        else { map.x += dx / d * left; map.y += dy / d * left; left = 0; } }
      return;
    }
    const want = hit.left ? [-1, 0] : hit.right ? [1, 0] : hit.up ? [0, -1] : hit.down ? [0, 1] : null;
    if (want) { let best = null, bs = 0.35;
      for (const [a, b, wp] of EDGES) { let to, pts; if (a === map.node) { to = b; pts = [...wp, NODES[b]]; } else if (b === map.node) { to = a; pts = [...wp].reverse().concat([NODES[a]]); } else continue;
        const [fx, fy] = pts[0], dx = fx - map.x, dy = fy - map.y, d = Math.hypot(dx, dy) || 1, s = (dx * want[0] + dy * want[1]) / d;
        if (s > bs) { bs = s; best = { to, pts }; } }
      if (best) { if (nodeOpen(best.to)) { map.node = best.to; map.path = best.pts; map.seg = 0; sfx('select'); } else { map.msg = 'LOCKED: CLEAR ' + (best.to - 1) + ' FIRST'; map.msgT = 1.5; sfx('buzz'); } }
    }
    if (hit.jump || hit.start) { if (map.node === 'shop') { setState('shop'); shop.sel = 0; shop.msg = ''; sfx('select'); } else { startLevel(map.node - 1); } }
    if (map.msgT > 0) map.msgT -= DT;
  }

  // ------------------------------------------------------------------ البقال shop
  const shop = { sel: 0, msg: '', msgT: 0 };
  const ITEMS = [{ name: '1UP  EXTRA LIFE', price: () => C('oneUpPrice'), buy: () => { save.lives++; sfx('oneup'); } },
    { name: 'CAPE  - COMING SOON', soon: true }, { name: 'FUL POWER  - COMING SOON', soon: true }, { name: 'LEAVE', leave: true }];
  function shopStep() {
    if (hit.down) { shop.sel = (shop.sel + 1) % ITEMS.length; sfx('select'); } if (hit.up) { shop.sel = (shop.sel + ITEMS.length - 1) % ITEMS.length; sfx('select'); }
    if (hit.back || hit.run) { setState('map'); return; }
    if (hit.jump || hit.start) { const it = ITEMS[shop.sel];
      if (it.leave) { setState('map'); return; }
      if (it.soon) { shop.msg = 'SOON, YA BASHA!'; shop.msgT = 1.5; sfx('buzz'); }
      else if (save.coins >= it.price()) { save.coins -= it.price(); it.buy(); persist(); shop.msg = 'THANK YOU!'; shop.msgT = 1.5; }
      else { shop.msg = 'NOT ENOUGH COINS'; shop.msgT = 1.5; sfx('buzz'); } }
    if (shop.msgT > 0) shop.msgT -= DT;
  }

  // ------------------------------------------------------------------ main update (one fixed tick)
  function talkStep() { if (bubble && (bubble.t -= DT) <= 0) bubble = null; const th = THEMES[L.theme];
    // the bride, after the boss: "شكرًا يا حمو، بس كل حاجة قسمة ونصيب" (once, as Hamo walks up to her)
    if (L.brideX && !said.has('bride') && !hero.dead && Math.abs(hero.x + hero.w / 2 - L.brideX - 12) < 56) { said.add('bride'); const bi = im['gags/bride_npc'], [, bh0] = size(bi); say('bub_qesma', null, null, 5, (bw, bh) => [L.brideX + 18 - bw, L.GY * B - bh0 - bh - 2]); }
    if (!bubble && th.talk && !hero.dead) { const r = th.talk(L, hero); if (r && !said.has(r[3])) { said.add(r[3]); say(r[0], r[1], r[2]); } } }
  function update() {
    if (padSetup) { padSetupStep(); return; }
    if (padEditOn) return;   // game waits while the touch buttons are being moved
    if (menu) { menuStep(); return; }
    stT += DT;
    if (state === 'title') { if (hit.back) { openMenu('title'); return; } if ((hit.down || hit.up) && hasSave()) { titleSel = 1 - titleSel; sfx('select'); } if (hit.start || hit.jump) { if (titleSel === 1 && hasSave()) { save = fresh(); persist(); map.node = 1; [map.x, map.y] = NODES[1]; titleSel = 0; } setState('map'); sfx('select'); } }
    else if (state === 'map') { if (hit.back && !map.path) { openMenu('map'); return; } mapStep(); }
    else if (state === 'shop') shopStep();
    else if (state === 'level') {
      if (hit.start || hit.back) { openMenu('level'); return; }
      L.tk++; movePlats(); heroStep(); fireStep(); talkStep(); potsStep(); bossStep(); barsStep(); hazardStep(); crumbStep();
      for (const s of L.springs) if (s.t > 0) s.t -= DT;
      for (const b of bumps) b.t--; bumps = bumps.filter(b => b.t > 0); for (const p of pops) p.t--; pops = pops.filter(p => p.t > 0);
      if (bannerT > 0) bannerT -= DT;
      if (!hero.dead) { runT += DT; time -= DT; if (time <= 0) { time = 0; die(); } }
      if (hero.dead && hero.deadT > 2) { save.lives--; save.score += runScore; runScore = 0; persist(); /* score kept across deaths, like coins (playtest 2026-12-16) */ if (save.lives <= 0) { setState('gameover'); } else startLevel(cur, L.cpReached, true); }
      updateCamera();
    }
    else if (state === 'pole') {   // Hamo and the street sign slide down the goal pole, then the stage is clear
      const gl = L.goal, h = hero, v = C('poleSlide') * DT, foot = gl.base * B, signBot = foot - size(im['common/sign_' + L.id])[1] - 2;
      h.y = Math.min(foot - h.h, h.y + v); h.ground = h.y + h.h >= foot; gl.signY = Math.min(signBot, gl.signY + v);
      for (const p of pops) p.t--; pops = pops.filter(p => p.t > 0);
      if (h.ground && gl.signY >= signBot && stT > 0.55) { setState('clear'); sfx('clear'); }
      L.tk++; movePlats(); updateCamera();
    }
    else if (state === 'clear') {
      const bonus = Math.min(Math.ceil(time), 5); if (time > 0) { time -= bonus; runScore += bonus * 10; }
      if (stT <= DT * 1.5) { const st = (save.stats = save.stats || {})[L.id] || { best: 0, clears: 0, deaths: 0 }; st.best = st.best ? Math.min(st.best, runT) : runT; st.clears++; st.deaths += runDeaths; st.last = [+runT.toFixed(1), runDeaths]; save.stats[L.id] = st; persist(); }
      if (stT > 3.2) { save.score += runScore; save.done[L.id] = true; save.unlocked = Math.max(save.unlocked, Math.min(9, L.id + 1)); persist(); setState(L.id === 9 ? 'won' : 'map'); }
      L.tk++; movePlats();
    }
    else if (state === 'gameover') { if (stT > 3) { save.lives = C('lives'); persist(); setState('map'); } }
    else if (state === 'won') { if (stT > 2 && (hit.start || hit.jump)) setState('map'); }
  }
  let titleSel = 0;
  // in-game menu (START or SELECT in a level, SELECT on the map)
  const sndLabel = () => 'SOUND: ' + (muted ? 'OFF' : 'ON');
  function openMenu(where) {
    const items = where === 'title' ? [['BACK', () => menu = null]] : where === 'level' ? [['RESUME', () => menu = null], ['RETRY FROM CHECKPOINT', () => { menu = null; startLevel(cur, L.cpReached, true); }], ['WORLD MAP', () => { menu = null; setState('map'); }]]
      : [['RESUME', () => menu = null], ['TITLE SCREEN', () => { menu = null; setState('title'); }]];
    items.push([sndLabel, () => { muted = !muted; }], ['FULL SCREEN', () => { toggleFS(); }], ['CONTROLLER SETUP', () => { menu = null; padSetupStart(); }]);
    if (isTouch) items.push(['TOUCH BUTTONS: SIZE + PLACE', () => { menu = null; window.padEditOpen(); }]);
    if (padMap) items.push(['CONTROLLER: USE DEFAULT', () => { padMap = null; try { localStorage.removeItem('s7_pad'); } catch (e) { } menu = null; banner = 'CONTROLLER RESET'; bannerT = 1.5; }]);
    items.push( ['TEST TOOLS', () => { menu = null; document.getElementById('dev').classList.add('open'); }]);
    menu = { where, items, sel: 0 }; sfx('select');
  }
  function menuStep() {
    if (hit.down) { menu.sel = (menu.sel + 1) % menu.items.length; sfx('select'); }
    if (hit.up) { menu.sel = (menu.sel + menu.items.length - 1) % menu.items.length; sfx('select'); }
    if (hit.back || hit.run || (hit.start && menu.sel !== 0)) { menu = null; return; }
    if (hit.jump || hit.start) menu.items[menu.sel][1]();
  }
  // CONTROLLER SETUP: keyboard Enter / Space or a screen tap skips one action (keeps its default), Esc cancels
  function padSetupStep() { const ps = padSetup;
    if (ps.done) { if ((ps.done -= DT) <= 0) padSetup = null; return; }
    if (hit.back) { padSetup = null; banner = 'SETUP CANCELLED'; bannerT = 1.2; return; }
    if (hit.start || hit.jump || hit.tap) { sfx('select'); ps.wait = true; padNext(); } }
  function drawPadSetup() { const ps = padSetup;
    g.setTransform(S, 0, 0, S, 0, 0); g.fillStyle = '#0a0e1e'; g.fillRect(0, 0, W, VH);
    txt('CONTROLLER SETUP', W / 2, 16, { align: 'c', col: '#ffd36a' });
    const gp = (() => { try { return navigator.getGamepads ? padPick() : null; } catch (e) { return null; } })();
    txt(gp ? gp.id.slice(0, 52).toUpperCase() : 'NO CONTROLLER YET - PRESS ANY BUTTON ON IT', W / 2, 30, { align: 'c', col: gp ? '#8fd18f' : '#ff9a7a' });
    PAD_ORDER.forEach(([k, lab], i) => { const y = 50 + i * 16, on = i === ps.i && !ps.done, src = (ps.got[k] || (i < ps.i ? ['DEFAULT'] : null));
      if (on) { g.fillStyle = 'rgba(255,211,106,0.18)'; g.fillRect(W / 2 - 150, y - 4, 300, 14); }
      txt((on ? '> PRESS ' : '  ') + lab, W / 2 - 140, y, { col: on ? '#fff' : i < ps.i || ps.done ? '#b8aaa0' : '#667' });
      if (src) txt(src[0].toUpperCase().replace(/^B/, 'BUTTON ').replace(/^A(\d+)([-+])$/, 'STICK $1 $2').replace(/^A(\d+)=/, 'AXIS $1 AT '), W / 2 + 140, y, { align: 'r', col: '#8fd18f' }); });
    txt(ps.done ? 'SAVED ON THIS DEVICE' : 'ENTER OR TAP: SKIP, KEEP DEFAULT    ESC: CANCEL', W / 2, VH - 22, { align: 'c', col: ps.done ? '#ffd36a' : '#889' }); }
  function drawMenu() {
    g.setTransform(S, 0, 0, S, 0, 0); g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(0, 0, W, VH);
    const n = menu.items.length, h = 30 + n * 16, y0 = Math.round((VH - h) / 2);
    const x0 = Math.round(W / 2 - 88); g.fillStyle = 'rgba(30,18,12,0.96)'; g.fillRect(x0, y0, 176, h); g.strokeStyle = '#d9874a'; g.lineWidth = 1; g.strokeRect(x0 + 0.5, y0 + 0.5, 175, h - 1);
    txt(menu.where === 'level' ? 'PAUSED' : 'MENU', W / 2, y0 + 8, { align: 'c', col: '#ffd36a' });
    menu.items.forEach(([lab], i) => { const s = typeof lab === 'function' ? lab() : lab, y = y0 + 24 + i * 16, on = i === menu.sel;
      if (on) { g.fillStyle = 'rgba(255,211,106,0.18)'; g.fillRect(x0 + 6, y - 4, 164, 14); } txt((on ? '> ' : '  ') + s, x0 + 14, y, { col: on ? '#fff' : '#b8aaa0' }); });
  }
  // hybrid camera (adaptation guide): look-ahead of camLookAhead tiles eases toward the facing side, so Hamo sits
  // behind the centre; a dead zone of +-camDeadZone tiles ignores small moves. Vertically it frames the surface Hamo
  // stands on (feet at camGroundLine of the screen) and ignores jumps unless he nears the top or bottom edge.
  function updateCamera(snap) {
    const h = hero, minX = L.bossO && L.bossO.active ? L.arena.gateX * B : 0; if (h.dead && !snap) return;
    const laT = h.face * C('camLookAhead') * B * (Math.abs(h.vx) > 20 || snap ? 1 : 0.6); camLA += (laT - camLA) * (snap ? 1 : 0.04);
    const want = h.x + h.w / 2 + camLA - W / 2, dz = C('camDeadZone') * B;
    if (snap) camX = want; else if (want > camX + dz) camX += (want - dz - camX) * 0.2; else if (want < camX - dz) camX += (want + dz - camX) * 0.2;
    camX = Math.max(minX, Math.min(camX, L.w * B - W)); cam = sp(camX);
    // vertical: a smooth (critically damped) glide to the surface Hamo lands on, instead of a per-tick lerp that started
    // fast and crawled in 1 px steps. Near the top or bottom edge the camera locks to Hamo's whole-pixel position, so
    // the two move on the same tick and Hamo never wobbles by a pixel against the scenery.
    if (worldH > VH) { const hy = Math.round(h.y), feet = hy + h.h, maxY = worldH - VH;
      if (h.ground || snap) camTY = feet - Math.round(VH * C('camGroundLine'));          // landed: frame the new surface
      if (snap) { camYf = camTY; camVy = 0; }
      else { const st = Math.max(0.02, C('camSmoothY')), om = 2 / st, x = om / 60, ex = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
        const ch = camYf - camTY, tmp = (camVy + om * ch) / 60; camVy = (camVy - om * tmp) * ex; camYf = camTY + (ch + tmp) * ex;
        if (Math.abs(camYf - camTY) < 0.3 && Math.abs(camVy) < 3) { camYf = camTY; camVy = 0; } }
      const top = hy - Math.round(VH * 0.22), bot = feet - Math.round(VH * 0.86);   // keep Hamo inside this band
      if (camYf > top) { camVy = Math.min(camVy, 0); camYf = top; } else if (camYf < bot) { camVy = Math.max(camVy, 0); camYf = bot; }
      camYf = Math.max(0, Math.min(camYf, maxY)); camY = Math.round(camYf); }
  }

  // ------------------------------------------------------------------ drawing
  function drawSpring(x, y, comp) { const hgt = comp ? 6 : 10, top = y - hgt;
    g.fillStyle = '#3b3b48'; g.fillRect(x + 2, y - 2, 12, 2);
    g.fillStyle = '#c9ccd6'; for (let i = 0; i < 3; i++) { const yy = y - 2 - (i + 1) * (hgt - 4) / 3; g.fillRect(x + 4, Math.round(yy), 8, 1); g.fillRect(x + (i % 2 ? 4 : 11), Math.round(yy), 1, Math.ceil((hgt - 4) / 3)); }
    g.fillStyle = '#d83a2c'; g.fillRect(x + 1, top, 14, 3); g.fillStyle = '#ff8a6a'; g.fillRect(x + 2, top, 12, 1); }
  // the checkpoint: a ful cart, dark until Hamo passes it, then its lamp lights up with a warm glow
  function drawCart(x, ground, on) { const cart = on ? im['street/ful_cart'] : V('street/ful_cart', 'night+dim'), [w, h] = size(cart), cx = x + 8 - w / 2;
    if (on) { const fl = 1 + Math.sin(tick * 0.15) * 0.06, rg = g.createRadialGradient(x + 8, ground - h * 0.7, 2, x + 8, ground - h * 0.7, 46 * fl);
      rg.addColorStop(0, 'rgba(255,214,130,0.55)'); rg.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = rg; g.fillRect(x + 8 - 50, ground - h * 0.7 - 50, 100, 100); }
    D(cart, cx, ground - h + 1); }
  function drawFlag(x, ground, on) { g.fillStyle = '#5b4636'; g.fillRect(x + 7, ground - 28, 2, 28); g.fillStyle = on ? '#3fbf5a' : '#d0402e'; g.fillRect(x + 9, ground - 27, 9, 6); g.fillStyle = '#fff'; g.fillRect(x + 11, ground - 25, 2, 2); }
  // owner's Hamo animations (prototypes/hamo_anim_test): idle, run, skid, jump for big and small, 2 art px per game px,
  // with the in-game outline (2 art px, a darker shade of the colour it touches; common/o2, made by the outline script).
  // f = [x in sheet, anchor x, feet y] per frame; the big skid frame is drawn facing left.
  const HAMO = {"big":{"idle":{"w":36,"h":68,"f":[[0,18,68],[36,18,68],[72,18,68],[108,18,68],[144,18,68],[180,18,68],[216,18,68],[252,18,68],[288,18,68],[324,18,68],[360,18,68],[396,18,68],[432,18,68],[468,18,68],[504,18,68],[540,18,68]]},"run":{"w":62,"h":70,"f":[[0,34,70],[62,34,70],[124,34,70],[186,34,70],[248,34,70],[310,34,70],[372,34,70],[434,34,70],[496,34,70],[558,34,70],[620,34,70],[682,34,70],[744,34,70],[806,34,70],[868,34,70],[930,34,70],[992,34,70],[1054,34,70],[1116,34,70]]},"skid":{"w":74,"h":70,"f":[[0,24,70]]},"jump":{"w":47,"h":75,"f":[[0,24,75]]},"skidFacesLeft":true},"small":{"idle":{"w":32,"h":38,"f":[[0,16,38],[32,16,38],[64,16,38],[96,16,38],[128,16,38],[160,16,38],[192,16,38],[224,16,38]]},"run":{"w":48,"h":42,"f":[[0,28,42],[48,28,42],[96,28,42],[144,28,42],[192,28,42],[240,28,42],[288,28,42],[336,28,42],[384,28,42],[432,28,42],[480,28,42],[528,28,42],[576,28,42],[624,28,42],[672,28,42],[720,28,42],[768,28,42],[816,28,42]]},"skid":{"w":52,"h":44,"f":[[0,28,44]]},"jump":{"w":32,"h":41,"f":[[0,16,41]]},"skidFacesLeft":false}};
  function drawHamo(size, anim, i, cx, feet, face, dead) { const set = HAMO[size][anim], img = im['common/hamo_' + size + '_' + anim]; if (!img || !img.width) return; const [sx, ax, by] = set.f[i % set.f.length], flip = (face < 0 ? -1 : 1) !== (anim === 'skid' && HAMO[size].skidFacesLeft ? -1 : 1);
    g.save(); g.imageSmoothingEnabled = 2 > R.S; g.translate(sp(cx), sp(dead ? feet - by / 2 : feet)); g.scale(flip ? -0.5 : 0.5, dead ? -0.5 : 0.5); g.drawImage(img, sx, 0, set.w, set.h, -ax, dead ? -set.h : -by, set.w, set.h); g.imageSmoothingEnabled = false; g.restore(); }
  // galabeya cape on big Hamo (art from _qa/cape_test, 2 art px per game px like Hamo): a cape layer behind the idle and
  // run frames, hung from each frame's back-of-neck anchor, a collar knot over him, a jump frame with the cape, and the
  // gliding pose while he glides
  const CAPE = {"run":[[23,26],[23,26],[23,26],[23,26],[22,26],[22,25],[22,25],[22,25],[22,25],[23,25],[23,26],[22,27],[22,27],[22,26],[22,26],[22,25],[23,25],[23,25],[23,25]],"idle":[[7,25],[7,25],[7,25],[7,25],[7,25],[7,25],[7,24],[7,24],[7,24],[7,24],[7,24],[7,24],[7,24],[7,24],[7,25],[7,25]],
    off: { run: [9 - 40 - 23, 4 - 26], idle: [0 - 24 - 7, 2 - 25] }, knot: [1, -1], jumpKnot: [12, 29] };
  function drawCapeHamo(anim, i, cx, feet, face) {
    const t = tick / 60, c4 = Math.floor(t * (hero.glide ? 12 : anim === 'run' ? 12 : anim === 'idle' ? 5 : 10)) % 4, cimg = n => im['common/' + n];
    g.save(); g.imageSmoothingEnabled = 2 > R.S; g.translate(sp(cx), sp(feet)); g.scale(face < 0 ? -0.5 : 0.5, 0.5);
    if (hero.glide) { const gi = cimg('glide_' + c4); if (gi.width) g.drawImage(gi, -Math.round(gi.width / 2) - 4, -gi.height - 2 + Math.round(Math.sin(t * 6))); }
    else if (anim === 'jump') { const ji = cimg('jumpcape_' + c4); if (ji.width) g.drawImage(ji, -24 - 40, -75); g.drawImage(cimg('knot'), -24 + CAPE.jumpKnot[0] + CAPE.knot[0], -75 + CAPE.jumpKnot[1] + CAPE.knot[1]); }
    else { const k = anim === 'run' ? 'run' : 'idle', set = HAMO.big[k], f = i % set.f.length, [sx, ax, by] = set.f[f], a = CAPE[k][f], ci = cimg(k + 'cape_' + c4);
      if (ci.width) g.drawImage(ci, -ax + a[0] + CAPE.off[k][0], -by + a[1] + CAPE.off[k][1]);
      g.drawImage(im['common/hamo_big_' + k], sx, 0, set.w, set.h, -ax, -by, set.w, set.h);
      g.drawImage(cimg('knot'), -ax + a[0] + CAPE.knot[0], -by + a[1] + CAPE.knot[1]); }
    g.imageSmoothingEnabled = false; g.restore();
  }
  const dirHeld = () => held.left || held.right;
  function heroAnim(h) { const onG = tick - h.lastGround <= 3; if (h.dead || !onG) return ['jump', 0]; if (h.skid || (h.skidT > 0 && dirHeld())) return ['skid', 0]; if (Math.abs(h.vx) > 4) return ['run', Math.floor(h.ph || 0)]; return ['idle', Math.floor(tick / 10)]; }
  function drawHero(x, y, face, flip, small) { const s = im[small ? 'common/hamo_small' : 'common/hamo_run_outlined']; g.save(); g.translate(Math.round(x) + (face < 0 ? s.width : 0), Math.round(y) + (flip ? s.height : 0)); g.scale(face < 0 ? -1 : 1, flip ? -1 : 1); g.drawImage(s, 0, 0); g.restore(); }
  function drawLevel() {
    const th = THEMES[L.theme]; Object.assign(R, { S, cam, camY, OY, tick, L, hero });
    g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false;
    th.bg(L);
    g.setTransform(S, 0, 0, S, 0, (OY - camY) * S);
    if (th.decor) th.decor(L); if (th.pits) th.pits(L);
    const c0 = Math.max(0, Math.floor(cam / B) - 1), c1 = Math.min(L.w - 1, c0 + W / B + 2), r0 = Math.max(0, Math.floor(camY / B) - 1), r1 = Math.min(L.h - 1, r0 + Math.ceil(VH / B) + 2);
    drawItems();  // drawn before the tiles: they rise out from behind their block
    // a ceiling level shorter than the screen (17 rows on a 360-tall screen): the ceiling's top row continues up to the
    // screen's top edge, so there is no empty dark band above it
    if (OY > 0 && L.ceil) for (let k = 1; k <= Math.ceil(OY / B); k++) for (let x = c0; x <= c1; x++) {
      if (L.grid[0][x] !== 'c') continue; const px = x * B - cam, py = -k * B;
      if (!(th.drawTile && th.drawTile(L, 'c', x, -k, px, py))) { const img = th.tile(L, 'c'); if (img) D(img, px, py); } }
    for (let y = r0; y <= r1; y++) for (let x = c0; x <= c1; x++) {
      const t = L.grid[y][x]; if (!t || t === 'P') continue;
      const bp = bumps.find(q => q.x === x && q.y === y), by = bp ? -Math.round(Math.sin(bp.t / 8 * Math.PI) * 4) : 0; let px = x * B - cam, py = y * B + by;
      if (t === 'P0') { const it = L.img; D(it.pipe_top, px, py); let yy = y + 1; for (; yy < L.h && L.grid[yy][x] === 'P'; yy++) D(it.pipe_body, px + 2, yy * B); if (th.pipeDeco) th.pipeDeco(L, x, y, px, py, yy - y - 1); continue; }
      if (t === 'C') { const c = L.crumb[x + ',' + y]; if (c && c.st === 2) continue; if (c && c.st === 1) px += (tick >> 1) % 2 ? 1 : -1; }
      if (th.drawTile && th.drawTile(L, t, x, y, px, py)) { } else { const img = th.tile(L, t === 'K' || t === 'M' ? 'Q' : t); if (img) D(img, px, py); }
      if (L.slick.has(x + ',' + y)) { g.fillStyle = L.theme === 'sewer' ? 'rgba(90,200,70,0.45)' : 'rgba(10,10,30,0.45)'; g.fillRect(px, py, 16, 3); g.fillStyle = L.theme === 'sewer' ? 'rgba(190,255,150,0.6)' : 'rgba(190,210,255,0.6)'; g.fillRect(px + (x * 7) % 9, py + 1, 5, 1); }
    }
    for (const p of L.P) { if (p.x + p.w < cam || p.x > cam + W) continue; D(p.img, p.x - cam, p.y - (p.k === 'plat_carpet' ? 1 : 0)); }
    for (const s of L.springs) drawSpring(s.x - cam, s.base, s.t > 0);
    const fl = L.GY * B, bz = im['bride/brazier_' + ((tick >> 3) % 3)]; if (bz && bz.width) for (const x of L.brz) { if (x - cam < -20 || x - cam > W) continue; const [bw, bh] = size(bz), top = fl - Math.round(bh * 47 / 106), hd = Math.round(bh) - (fl - top), hx = x - cam - 2; g.fillStyle = '#140b08'; g.fillRect(hx, fl, 20, hd + 1); g.fillStyle = '#2a1812'; g.fillRect(hx, fl, 1, hd + 1); g.fillRect(hx + 19, fl, 1, hd + 1); g.fillRect(hx, fl + hd, 20, 1); D(bz, x + 8 - bw / 2 - cam, top); }   // a hole is cut in the floor around the stove: the bowl rim sits on the floor line, the stand and base stand in the hole
    for (const c of L.chand) { const ci = im['bride/chandelier'], [cw, chh] = size(ci); if (c.x - cam < -cw || c.x - cam > W || (c.st === 3 && c.t > 0.5)) continue;
      if (c.st === 3) { g.globalAlpha = 1 - c.t / 0.5; g.drawImage(ci, c.x - cam - 4, c.y + chh * 0.4, cw + 8, chh * 0.6); g.globalAlpha = 1; continue; }
      D(ci, c.x - cam + (c.st === 1 ? ((tick >> 1) % 2 ? 1 : -1) : 0), c.y); }
    for (const d of L.debris) { const sw = d.img.width / 2, sh = d.img.height / 2; g.drawImage(d.img, (d.q % 2) * sw, (d.q >> 1) * sh, sw, sh, d.x - cam, d.y, 8, 8); }
    for (const b of L.bars || []) { if (b.cx < cam - 60 || b.cx > cam + W + 60) continue; barBalls(b).forEach(([x, y], j) => { const i = im['bride/fireball_' + ((tick >> 2) + j) % 3]; D(i, x - 4.5 - cam, y - 4.5); }); }
    L.cps.forEach((x, i) => { const sx = x * B - cam; if (sx > -60 && sx < W + 20) drawCart(sx, surfaceRow(x) * B, i <= L.cpReached); });
    const fr = (tick >> 3) % 4;
    for (const c of L.coins) if (!c.got && c.x - cam > -8 && c.x - cam < W) drawPound(fr, c.x - cam, c.y);
    for (const p of pops) { if (p.txt) txt(p.txt, p.x - cam, p.y - (30 - p.t) / 2, { col: '#fff' }); else drawPound(fr, p.x - cam, p.y - (24 - p.t)); }
    for (const p of L.pots) { if (p.dead > 0.6 || p.y > worldH) continue; const x = sp(p.x - cam), py = sp(p.y); if (x < -20 || x > W) continue; const en = L.enemy; if (en) { const [ew, eh] = size(en); if (p.dead) g.drawImage(en, x, py + 16 - eh / 2, ew, eh / 2); else D(en, x, py + 16 - eh - ((tick >> 4) % 2)); }
      else if (p.dead) D(im['common/pot_squash'], x, py + 6); else D(im[(tick / 12 | 0) % 2 ? 'common/pot_a' : 'common/pot_b'], x, py); }
    const b = L.bossO; if (b && (b.active || true) && !(b.deadT > 1.2)) { const x = b.x - cam - 2; if (!(b.inv > 0 && (tick >> 2) % 2)) { const en = L.enemy; if (en) { const [ew, eh] = size(en), sq = b.deadT ? 0.5 : 1; g.drawImage(en, x, b.y + 30 - eh * 2 * sq, ew * 2, eh * 2 * sq); }
        else if (b.deadT) D(im['common/pot_squash'], x, b.y + 12, 2); else D(im[(tick / 10 | 0) % 2 ? 'common/pot_a' : 'common/pot_b'], x, b.y - 2, 2); }
      if (b.active && !b.deadT) for (let i = 0; i < C('bossHp'); i++) { g.fillStyle = i < b.hp ? '#e83a2a' : '#40303a'; g.fillRect(b.x - cam + 2 + i * 9, b.y - 10, 7, 4); } }
    if (L.brideX && L.bossO) { const bi = im['gags/bride_npc'], [bw, bh] = size(bi); g.globalAlpha = Math.min(1, Math.max(0, (L.bossO.deadT - 0.6) * 2)); D(bi, Math.round(L.brideX - cam), L.GY * B - bh); g.globalAlpha = 1; }
    if (L.goal && L.goal.pole) { const gl = L.goal, cap = im['common/pole_cap'], sh = im['common/pole_shaft'], bs = im['common/pole_base'], sg = im['common/sign_' + L.id];
      const [cw, ch] = size(cap), [, shh] = size(sh), [, bh] = size(bs), x = Math.round(gl.px - cw / 2 - cam), top = gl.top * B, foot = gl.base * B;
      for (let y = top + ch; y < foot - bh; y += shh) D(sh, x, Math.min(y, foot - bh - shh)); D(cap, x, top); D(bs, x, foot - bh);
      if (sg && sg.width) D(sg, Math.round(gl.px + 2 - cam), Math.round(gl.signY)); }   // the sign hangs on the right of the pole like a flag
    const h = hero; if (!(h.inv > 0 && (tick >> 2) % 2)) { const small = h.flashT > 0 ? (tick >> 2) % 2 === (h.big ? 1 : 0) : !h.big;
      const [an, fi] = heroAnim(h), size = small ? 'small' : 'big'; if (size === 'big' && h.cape && !h.dead && (an !== 'skid' || h.glide)) drawCapeHamo(an, fi, h.x + h.w / 2 - cam, h.y + h.h, h.face); else drawHamo(size, an, fi, h.x + h.w / 2 - cam, h.y + h.h, an === 'skid' ? (size === 'big' ? h.face : -h.face) : h.face, h.dead);
      if (size === 'big' && h.fire) drawBigCig(h); }
    drawFire();
    if (debugOn) drawDebug();
    if (th.post) th.post(L);
    if (bubble) { const [bw, bh] = size(bubble.i), up = Math.min(1, (bubble.t0 - bubble.t) * 8), fol = bubble.x === null && !bubble.fn;
      g.setTransform(S, 0, 0, S, 0, (OY - camY) * S); g.globalAlpha = Math.min(1, bubble.t * 4);
      const fp = bubble.fn ? bubble.fn(bw, bh) : null; D(bubble.i, Math.round(fp ? fp[0] - cam : fol ? hero.x + hero.w / 2 - 8 - cam : bubble.x - cam), Math.round((fp ? fp[1] : fol ? hero.y - bh - 2 : bubble.y) + (1 - up) * 6)); g.globalAlpha = 1; }
    g.setTransform(S, 0, 0, S, 0, 0);
    hud();
    const my = Math.round(VH / 2 - 20);
    if (bannerT > 0 && banner) { if (AR_RE.test(banner)) { g.font = 'bold 13px Tahoma, "Segoe UI", Arial'; const bw = g.measureText(banner).width; g.fillStyle = 'rgba(10,14,30,0.6)'; g.fillRect(Math.round(W / 2 - bw / 2 - 10), my, Math.ceil(bw + 20), 20); arT(banner, W / 2, my + 10, { align: 'c', size: 13 }); }
      else { g.fillStyle = 'rgba(10,14,30,0.6)'; g.fillRect(W / 2 - banner.length * 3 - 10, my, banner.length * 6 + 20, 20); txt(banner, W / 2, my + 7, { align: 'c' }); } }
    if (state === 'clear') { g.fillStyle = '#0a0e1e'; g.fillRect(W / 2 - 100, my - 8, 200, 54); txt('STAGE CLEAR!', W / 2, my, { align: 'c', col: '#ffe08a' }); txt('TIME BONUS ' + String(Math.ceil(time) * 10).padStart(4, '0'), W / 2, my + 14, { align: 'c' });
      txt('CLEARED IN ' + clock(runT) + '   DEATHS ' + runDeaths, W / 2, my + 28, { align: 'c', col: '#9fe0ff' }); }
  }
  const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  // debug overlay (G key or test tools): tile grid, collision boxes, camera numbers
  function drawDebug() {
    g.setTransform(S, 0, 0, S, 0, (OY - camY) * S); g.lineWidth = 1;
    g.strokeStyle = 'rgba(255,255,255,0.16)'; g.beginPath();
    for (let x = Math.floor(cam / B) * B; x < cam + W; x += B) { g.moveTo(x - cam + 0.5, camY); g.lineTo(x - cam + 0.5, camY + VH); }
    for (let y = Math.floor(camY / B) * B; y < camY + VH; y += B) { g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); } g.stroke();
    const box = (x, y, w, h, c) => { g.strokeStyle = c; g.strokeRect(Math.round(x - cam) + 0.5, Math.round(y) + 0.5, w - 1, h - 1); };
    box(hero.x, hero.y, hero.w, hero.h, '#ff3b3b');
    for (const p of L.pots) if (!p.dead) { box(p.x + 2, p.y + 4, 12, 12, '#ffb020'); box(p.x + 2, p.y, 12, 9, '#3bff6a'); }
    for (const p of L.P) box(p.x, p.y, p.w, 4, '#3bd0ff'); for (const it of L.items) if (!it.got) box(it.x, it.y, 14, 14, '#ff6af0');
    if (L.bossO) box(L.bossO.x, L.bossO.y, L.bossO.w, L.bossO.h, '#ff3b3b');
    g.setTransform(S, 0, 0, S, 0, 0); g.fillStyle = 'rgba(0,0,0,0.6)'; g.fillRect(0, VH - 12, W, 12);
    txt('X ' + (hero.x / B).toFixed(1) + '  Y ' + ((L.GY * B - hero.y - hero.h) / B).toFixed(1) + ' UP  ' + (hero.big ? 'BIG' : 'SMALL') + '  ' + W + 'X' + VH + '  LEVEL ' + L.w + 'X' + L.h + '  T ' + clock(runT) + '  DEATHS ' + runDeaths, 4, VH - 10, { col: '#9fe0ff', shadow: false });
  }
  function setDebug(on) { debugOn = on; const b = document.getElementById('dbg'); if (b) b.textContent = 'Debug overlay: ' + (on ? 'ON' : 'OFF'); }
  function hud() {
    const q = W / 384;
    txt('HAMO', 12, 4); txt(String(save.score + runScore).padStart(6, '0'), 12, 13);
    drawPound(0, Math.round(92 * q), 7); txt('x' + String(save.coins).padStart(2, '0'), Math.round(92 * q) + 10, 10);
    txt('#x' + save.lives, Math.round(150 * q), 10, { col: '#ff8a8a' });
    txt('WORLD', Math.round(214 * q), 4); txt('1-' + L.id, Math.round(214 * q) + 6, 13); txt('TIME', W - 54, 4); txt(String(Math.max(0, Math.ceil(time))).padStart(3, '0'), W - 48, 13);
  }
  function drawMapBg(dim) { g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(im.map, 0, 0, W, VH); g.imageSmoothingEnabled = false; if (dim) { g.fillStyle = `rgba(8,10,24,${dim})`; g.fillRect(0, 0, W, VH); } }
  // the map picture's own shop sign and words are unreadable, so the names are written in code: a fresh البقال sign over
  // the shop's painted one, and a small name plate by each level node (under it, or above it near the bottom panel)
  const SHOP_SIGN = [962, 532, 86, 50];                                   // the painted sign, in map units (2000 wide)
  // arT: Arabic text with the system font (the pixel font is Latin only). Tutorial words in Arabic, owner 2026-12-17.
  const AR_RE = /[\u0600-\u06FF]/;
  function arT(s, x, y, o = {}) { g.font = `bold ${o.size || 11}px Tahoma, "Segoe UI", Arial`; g.direction = 'rtl'; g.textAlign = o.align === 'c' ? 'center' : o.align === 'l' ? 'left' : 'right'; g.textBaseline = 'middle';
    if (o.sh !== false) { g.fillStyle = 'rgba(0,0,0,0.7)'; g.fillText(s, x + 1, y + 1); } g.fillStyle = o.col || '#fff'; g.fillText(s, x, y); g.direction = 'ltr'; return g.measureText(s).width; }
  function plate(text, cx, cy, size, fg, bg, edge, arabic) {
    g.font = `bold ${size}px ${arabic ? 'Tahoma, "Segoe UI", Arial' : '"Trebuchet MS", Verdana, Arial'}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = Math.ceil(g.measureText(text).width) + size, h = Math.ceil(size * 1.5), x = Math.round(cx - w / 2), y = Math.round(cy - h / 2);
    g.fillStyle = bg; g.fillRect(x, y, w, h); g.strokeStyle = edge; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    g.fillStyle = fg; g.fillText(text, cx, cy + 0.5); }
  function drawMapLabels() {
    const [sx, sy, sw, sh] = SHOP_SIGN.map(v => v * MS);
    g.fillStyle = '#f4ead2'; g.fillRect(Math.round(sx), Math.round(sy), Math.round(sw), Math.round(sh)); g.strokeStyle = '#b8322a'; g.lineWidth = 1; g.strokeRect(Math.round(sx) + 0.5, Math.round(sy) + 0.5, Math.round(sw) - 1, Math.round(sh) - 1);
    let fz = Math.round(sh * 0.74); g.font = `bold ${fz}px Tahoma, "Segoe UI", Arial`; const tw = g.measureText('البقال').width; if (tw > sw * 0.86) { fz = Math.floor(fz * sw * 0.86 / tw); g.font = `bold ${fz}px Tahoma, "Segoe UI", Arial`; } g.fillStyle = '#b8322a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('البقال', sx + sw / 2, sy + sh / 2 + 0.5);
    const fs = Math.max(5, Math.round(VH / 45));
    for (const [k, [x, y]] of Object.entries(NODES)) { if (k === 'shop') continue; const Lv = LEVELS[+k - 1], cx = x * MS, cy = y * MS;
      const r = 38 * MS, below = cy + r + fs * 2 < VH - 27, ly = below ? cy + r + fs * 0.9 : cy - r - 15 - fs * 0.9;   // above: clear of Hamo standing on the node
      plate(Lv.ar || Lv.name, Math.max(30, Math.min(W - 30, cx)), Math.round(ly), Math.round(fs * 1.4), nodeOpen(+k) ? '#fff3c4' : '#a9a9bc', 'rgba(20,14,30,0.82)', nodeOpen(+k) ? '#d9874a' : '#55556a', !!Lv.ar); }   /* Arabic level names, owner 2026-12-17 */
  }
  function drawMap() {
    drawMapBg(0);
    for (const [k, [x, y]] of Object.entries(NODES)) { if (k === 'shop') continue; const n = +k, sx = x * MS, sy = y * MS;
      if (!nodeOpen(n)) { g.fillStyle = 'rgba(10,12,30,0.62)'; g.beginPath(); g.arc(sx, sy, 7.5, 0, 7); g.fill(); g.fillStyle = '#c8c8d8'; g.fillRect(sx - 2, sy - 1, 5, 4); g.strokeStyle = '#c8c8d8'; g.lineWidth = 1; g.beginPath(); g.arc(sx + 0.5, sy - 2, 2, Math.PI, 0); g.stroke(); }
      else if (save.done[n]) { g.strokeStyle = '#59e36a'; g.lineWidth = 1.5; g.beginPath(); g.arc(sx, sy, 8.5, 0, 7); g.stroke(); } }
    drawMapLabels();
    const bob = map.path ? ((tick >> 3) % 2) : 0; drawHamo('small', map.path ? 'run' : 'idle', map.path ? Math.floor(tick / 2.5) : Math.floor(tick / 10), map.x * MS, map.y * MS + 1, map.face, false);
    // panel
    g.fillStyle = 'rgba(12,10,28,0.78)'; g.fillRect(0, 0, W, 22); g.fillRect(0, VH - 26, W, 26);
    drawPound(0, 8, 4); txt('x' + String(save.coins).padStart(2, '0'), 18, 8); txt('#x' + save.lives, 60, 8, { col: '#ff8a8a' }); txt('SCORE ' + String(save.score).padStart(6, '0'), 110, 8); txt('WORLD 1 - CAIRO', W - 8, 8, { align: 'r', col: '#ffe08a' });
    if (map.node === 'shop') { g.font = 'bold 12px Tahoma, "Segoe UI", Arial'; g.fillStyle = '#ffe08a'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('البقال', 10, VH - 23); txt("THE GROCER'S SHOP", 52, VH - 21); txt('A / ENTER: GO IN', W - 8, VH - 11, { align: 'r', col: '#9fe0ff' }); }
    else { const Lv = LEVELS[map.node - 1]; txt('1-' + Lv.id, 10, VH - 21, { col: '#ffe08a' }); g.font = 'bold 12px Tahoma, "Segoe UI", Arial'; g.fillStyle = '#ffe08a'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(Lv.ar || Lv.name, 34, VH - 24); if (save.done[Lv.id]) txt('CLEAR', 34 + Math.ceil(g.measureText(Lv.ar || Lv.name).width) + 8, VH - 21, { col: '#9fe07a' }); const st = save.stats && save.stats[Lv.id]; if (Lv.teachAr) arT(Lv.teachAr, W - 8, VH - 8, { col: '#cfd6ff', size: 10 }); else txt(Lv.teach.toUpperCase().slice(0, Math.floor((W - 120) / 6)), 10, VH - 11, { col: '#cfd6ff' }); if (st) txt('BEST ' + clock(st.best) + '  DEATHS ' + st.deaths, W - 62, VH - 21, { align: 'r', col: '#ffe08a' }); txt('A: PLAY', W - 8, VH - 21, { align: 'r', col: '#9fe0ff' }); }
    if (map.msgT > 0) { g.fillStyle = 'rgba(80,10,10,0.8)'; g.fillRect(W / 2 - 80, 92, 160, 18); txt(map.msg, W / 2, 98, { align: 'c' }); }
  }
  function drawShop() {
    drawMapBg(0.55); g.setTransform(S, 0, 0, S, Math.round(W / 2 - 192) * S, Math.round((VH - 216) / 2) * S); const W0 = W; { const W = 384;
    g.fillStyle = 'rgba(40,24,14,0.94)'; g.fillRect(70, 24, 244, 168); g.strokeStyle = '#d9874a'; g.lineWidth = 2; g.strokeRect(71, 25, 242, 166);
    g.font = 'bold 22px Tahoma, "Segoe UI", Arial'; g.fillStyle = '#ffd36a'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('البقال', W / 2, 30);
    txt("THE GROCER'S SHOP", W / 2, 58, { align: 'c', col: '#f6dfb8' });
    drawPound(0, 236, 72); txt('x' + save.coins, 248, 76); txt('#x' + save.lives, 90, 76, { col: '#ff8a8a' });
    ITEMS.forEach((it, i) => { const y = 98 + i * 18, on = i === shop.sel; if (on) { g.fillStyle = 'rgba(255,211,106,0.18)'; g.fillRect(80, y - 4, 224, 15); txt('>', 84, y, { col: '#ffd36a' }); }
      txt(it.name, 94, y, { col: it.soon ? '#9a8a7a' : '#fff' }); if (it.price) txt(String(it.price()), 296, y, { align: 'r', col: '#ffd36a' }); });
    txt(shop.msgT > 0 ? shop.msg : 'UP/DOWN CHOOSE  A BUY  B LEAVE', W / 2, 176, { align: 'c', col: shop.msgT > 0 ? '#9fe0ff' : '#cbb' }); } void W0;
  }
  function drawTitle() {
    drawMapBg(0.62); g.setTransform(S, 0, 0, S, 0, Math.round((VH - 216) / 2) * S);
    txt('SUPER 7AMO', W / 2, 46, { align: 'c', scale: 4, col: '#ffd36a', sh: '#5a2414' });
    txt('WORLD 1  -  CAIRO', W / 2, 92, { align: 'c', scale: 2, col: '#f6dfb8' });
    const opts = hasSave() ? ['CONTINUE', 'NEW GAME'] : ['START'];
    opts.forEach((o, i) => txt((i === titleSel ? '> ' : '  ') + o, W / 2, 126 + i * 14, { align: 'c', col: i === titleSel ? '#fff' : '#aab' }));
    if ((tick >> 5) % 2) txt(isTouch ? 'TAP OR PRESS START' : 'PRESS ENTER', W / 2, 166, { align: 'c', col: '#9fe0ff' });
    g.fillStyle = 'rgba(10,14,30,0.85)'; g.fillRect(0, 189, W, 15);   // dark strip so the hints don't sit on the map's level markers
    arT(isTouch ? 'A نط  ·  B جري  ·  تحت + A تنزل  ·  SELECT القائمة' : 'الأسهم مشي  ·  Shift جري  ·  Space نط  ·  تحت + نط تنزل  ·  Esc القائمة', W / 2, 197, { align: 'c', col: '#aab', size: 10 });
  }
  function render() {
    g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false; R.S = S; R.g = g; R.tick = tick;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, VH);   // clear every frame: art that failed to load must never leave old frames on screen
    if (state === 'title') drawTitle();
    else if (state === 'map') drawMap();
    else if (state === 'shop') drawShop();
    else if (state === 'level' || state === 'clear' || state === 'pole') drawLevel();
    else if (state === 'gameover') { g.fillStyle = '#000'; g.fillRect(0, 0, W, VH); txt('GAME OVER', W / 2, 96, { align: 'c', scale: 2 }); txt('BACK TO THE MAP WITH ' + C('lives') + ' LIVES', W / 2, 124, { align: 'c', col: '#aab' }); }
    else if (state === 'won') { drawMapBg(0.6); txt('WORLD 1 CLEAR!', W / 2, 70, { align: 'c', scale: 3, col: '#ffd36a' }); txt('THE BRIDE IS SAFE... FOR NOW', W / 2, 112, { align: 'c' }); txt('SCORE ' + save.score, W / 2, 132, { align: 'c', col: '#9fe0ff' }); txt('PRESS ENTER', W / 2, 160, { align: 'c', col: '#aab' }); }
    g.setTransform(S, 0, 0, S, 0, 0);
    if (menu) drawMenu();
    if (padSetup) drawPadSetup();
  }

  // ------------------------------------------------------------------ screen fit, full screen, loop
  const app = document.getElementById('app'), stage = document.getElementById('stage');
  const isTouch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window; if (isTouch) document.body.classList.add('touch');
  // scale the 384x216 screen to the biggest size that fits; draw at a whole-number scale, let the browser do the rest
  function fit() {
    const aw = stage.clientWidth, ah = stage.clientHeight, k = Math.max(0.5, Math.min(aw / W, ah / VH));
    S = Math.max(1, Math.min(6, Math.ceil(k * (devicePixelRatio || 1) - 0.05)));
    cv.width = W * S; cv.height = VH * S; cv.style.width = Math.floor(W * k) + 'px'; cv.style.height = Math.floor(VH * k) + 'px';
    cv.style.imageRendering = 'pixelated'; g.imageSmoothingEnabled = false;
  }
  function toggleFS() {
    const el = document.documentElement;
    try { if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else { const p = (el.requestFullscreen || el.webkitRequestFullscreen).call(el); if (p && p.then) p.then(() => screen.orientation?.lock?.('landscape').catch(() => { })).catch(() => { }); } } catch (e) { }
  }
  document.getElementById('fs').onclick = e => { e.currentTarget.blur(); toggleFS(); };
  cv.addEventListener('pointerdown', () => { unlockAudio(); if (state === 'title' || state === 'won') press('start', true), setTimeout(() => press('start', false), 60); });
  addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200)); document.addEventListener('fullscreenchange', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
  let last = 0, acc = 0;
  function loop(t) { requestAnimationFrame(loop); try { pollPad(); let dt = Math.min(100, t - last); last = t; if (Math.abs(dt - 1000 / 60) < 1.5) dt = 1000 / 60; acc += dt; if (window.T_HOLD) acc = 0; /* playtest harness drives the frames itself */ if (Math.abs(acc - 1000 / 60) < 1.5) acc = 1000 / 60; while (acc >= 1000 / 60) { update(); tick++; acc -= 1000 / 60; for (const k in hit) hit[k] = false; } render(); } catch (e) { console.error(e); acc = 0; } }

  // ------------------------------------------------------------------ dev panel: level select, tuning sliders, reset
  function devPanel() {
    const sel = document.getElementById('lvl'); sel.innerHTML = '<option value="">Play a level…</option>' + LEVELS.map((l, i) => `<option value="${i}">1-${l.id} ${l.ar || l.name}</option>`).join('');
    document.getElementById('devx').onclick = () => document.getElementById('dev').classList.remove('open');
    sel.onchange = e => { if (e.target.value === '') return; document.getElementById('dev').classList.remove('open'); save.unlocked = Math.max(save.unlocked, +e.target.value + 1); startLevel(+e.target.value); e.target.value = ''; e.target.blur(); };
    document.getElementById('unlock').onclick = () => { save.unlocked = 9; persist(); };
    document.getElementById('wipe').onclick = () => { save = fresh(); persist(); map.node = 1; [map.x, map.y] = NODES[1]; setState('title'); };
    const vs = document.getElementById('view'); vs.innerHTML = VIEW.list.map(([w, h], i) => `<option value="${i}" ${i === VIEW.i ? 'selected' : ''}>Screen ${w} x ${h}${i === 1 ? ' (guide default)' : ''}</option>`).join('');
    vs.onchange = e => { try { localStorage.setItem('s7_view', e.target.value); } catch (er) { } location.reload(); };
    document.getElementById('dbg').onclick = () => setDebug(!debugOn);
    const fe = document.getElementById('feel'); fe.value = FEEL;   // controls feel: switches the preset and the sliders now, remembered on this device
    fe.onchange = e => { const f = e.target.value; try { localStorage.setItem('s7_feel', f); } catch (er) { } window.FEEL = f; for (const k in FEEL_PRESETS[f]) { CONFIG[k].value = FEEL_PRESETS[f][k]; const r = document.getElementById('t_' + k); if (r) { r.value = CONFIG[k].value; document.getElementById('v_' + k).textContent = CONFIG[k].value; } } e.target.blur(); };
    const box = document.getElementById('tune'); box.innerHTML = Object.entries(CONFIG).filter(([k]) => k !== 'seed').map(([k, v]) => `<label class="row"><span>${k}</span><input type="range" id="t_${k}" min="${v.min}" max="${v.max}" step="${v.step}" value="${v.value}"><output id="v_${k}">${v.value}</output></label>`).join('');
    for (const k in CONFIG) { const r = document.getElementById('t_' + k); if (r) r.oninput = e => { CONFIG[k].value = +e.target.value; document.getElementById('v_' + k).textContent = e.target.value; }; }
  }

  // ------------------------------------------------------------------ test hooks (used by the automated checks)
  window.T = { get bubble() { return bubble; },
    get state() { return state; }, get L() { return L; }, get hero() { return hero; }, get save() { return save; }, get cam() { return cam; }, get camY() { return camY; }, get map() { return map; },
    startLevel, setState, persist, held, hit, LEVELS,
    run(n, keys) { for (let i = 0; i < n; i++) { if (keys) { const k = typeof keys === 'function' ? keys(i) : keys; for (const q of ['left', 'right', 'jump', 'run', 'down', 'up', 'jup']) { const v = !!(q === 'jup' ? k.up : k[q]); if (v && !held[q]) hit[q] = true; held[q] = v; } } update(); tick++; for (const q in hit) hit[q] = false; } },
    frame() { render(); },
    pad(n = 1) { for (let i = 0; i < n; i++) { pollPad(); update(); tick++; for (const q in hit) hit[q] = false; } },   // step with the real gamepad poll (tests)
    get padSetup() { return padSetup; }, get padMap() { return padMap; }, get menu() { return menu; },

    // snapshot / restore of the whole play state, for the route-finding check (planner in the QA script)
    snap() { const pi = p => p ? L.P.indexOf(p) : -1;
      return { held: Object.assign({}, held), tick, tk: L.tk, time, state, cur, grid: L.grid.map(r => r.slice()), P: L.P.map(p => [p.x, p.y, p.dx, p.dy, p.vx, p.vy]),
        pots: L.pots.map(p => Object.assign({}, p, { plat: pi(p.plat) })), coins: L.coins.map(c => c.got), springs: L.springs.map(s => s.t),
        crumb: JSON.parse(JSON.stringify(L.crumb)), cp: L.cpReached, goal: L.goal && Object.assign({}, L.goal), boss: L.bossO && Object.assign({}, L.bossO),
        hero: Object.assign({}, hero, { plat: pi(hero.plat), head: null }), lives: save.lives, camX, camYf, camVy, camTY, camLA, items: L.items.map(i => Object.assign({}, i)) }; },
    restore(s) { L.debris = []; L.chand.forEach(c => { c.st = 0; c.y = (L.ceil || 2) * B; c.vy = 0; }); for (const k in held) held[k] = false; Object.assign(held, s.held); tick = s.tick; L.tk = s.tk; time = s.time; state = s.state; L.grid = s.grid.map(r => r.slice());
      s.P.forEach((a, i) => { const p = L.P[i]; [p.x, p.y, p.dx, p.dy, p.vx, p.vy] = a; });
      L.pots = s.pots.map(p => Object.assign({}, p, { plat: p.plat >= 0 ? L.P[p.plat] : null })); L.coins.forEach((c, i) => c.got = s.coins[i]); L.springs.forEach((q, i) => q.t = s.springs[i]);
      L.crumb = JSON.parse(JSON.stringify(s.crumb)); L.cpReached = s.cp; L.goal = s.goal && Object.assign({}, s.goal); L.bossO = s.boss && Object.assign({}, s.boss);
      hero = Object.assign({}, s.hero, { plat: s.hero.plat >= 0 ? L.P[s.hero.plat] : null }); save.lives = s.lives; camX = s.camX; camYf = s.camYf; camVy = s.camVy || 0; camTY = s.camTY == null ? s.camYf : s.camTY; camLA = s.camLA; L.items = s.items.map(i => Object.assign({}, i)); },
    setSize, hurt, setDebug, VIEW,
    get tick() { return tick; },
    // measure the real jump on flat ground: returns apex height and horizontal distance in tiles, airtime in s
    // mode: 'stand' (no run-up), 'walk', 'sprint', 'tap' (walk + 1-tick press)
    measureJump(mode) { if (mode === true) mode = 'sprint'; if (!mode) mode = 'walk'; startLevel(0); const G = L.GY;
      for (let y = 0; y < L.h; y++) for (let x = 0; x < 80; x++) L.grid[y][x] = y === G ? 'G' : y > G ? 'F' : ''; L.springs = []; L.items = []; L.P = []; const h = hero; setSize(true); h.x = 40; h.y = G * B - h.h; for (const p of L.pots) p.dead = 99;
      const sprint = mode === 'sprint', mv = mode !== 'stand';
      this.run(70, { right: mv, run: sprint }); const x0 = h.x, y0 = h.y; let apex = 0, n = 0;
      this.run(1, { right: mv, run: sprint, jump: true });
      while (n < 200) { this.run(1, { right: mv, run: sprint, jump: mode !== 'tap' }); n++; apex = Math.max(apex, y0 - h.y); if (h.ground) break; }
      for (const k in held) held[k] = false; return { apex: +(apex / B).toFixed(2), dist: +((h.x - x0) / B).toFixed(2), air: +((n + 1) / 60).toFixed(3) }; },
  };

  // loading screen: drawn with the built-in pixel font (no images needed) while the art downloads
  let loadP = 0, loading = true;
  function drawLoading(t) { if (!loading) return; requestAnimationFrame(drawLoading); g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false; R.S = S; R.g = g;
    g.fillStyle = '#1c120c'; g.fillRect(0, 0, W, VH); g.setTransform(S, 0, 0, S, 0, Math.round((VH - 216) / 2) * S);
    txt('SUPER 7AMO', W / 2, 60, { align: 'c', scale: 4, col: '#ffd36a', sh: '#5a2414' }); txt('WORLD 1  -  CAIRO', W / 2, 106, { align: 'c', scale: 2, col: '#f6dfb8' });
    const bw = 160, bx = Math.round(W / 2 - bw / 2), by = 140; g.fillStyle = '#5a2414'; g.fillRect(bx - 2, by - 2, bw + 4, 12); g.fillStyle = '#2a1a10'; g.fillRect(bx, by, bw, 8);
    g.fillStyle = '#ffd36a'; g.fillRect(bx, by, Math.round(bw * loadP), 8); g.fillStyle = '#fff3c4'; g.fillRect(bx, by, Math.round(bw * loadP), 2);
    txt('LOADING' + '...'.slice(0, 1 + ((t / 400) | 0) % 3), bx, by + 18, { col: '#cbb' }); }
  fit(); requestAnimationFrame(drawLoading);
  load(() => { loading = false; devPanel(); setDebug(false); fit(); requestAnimationFrame(t => { last = t; loop(t); }); }, (n, tot) => { loadP = Math.min(1, n / tot); });
})();
