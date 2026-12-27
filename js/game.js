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
  const WORLDS = [null, WORLD1.LEVELS, WORLD2.LEVELS];   // World 2 Alexandria (2026-12-18)
  let world = 1, LEVELS = WORLDS[1];
  const B = 16, W = VIEW.W, VH = VIEW.VH, DT = 1 / 60, NEVER = -1e9;
  const SMALL = { w: 10, h: 15 }, BIG = { w: 12, h: 30 };
  const cv = document.getElementById('c'); let g = cv.getContext('2d'), S = 2; R.g = g;

  // ------------------------------------------------------------------ save (localStorage)
  // five save files (owner 2026-12-18): file 1 keeps the old key, so the save from before the front menu is file 1.
  // s7_slot = the file in use (CONTINUE). Player options (front menu > OPTIONS) live in s7_opts, shared by all files.
  const skeyOf = i => i === 1 ? 's7_world1_v1' : 's7_world1_v1_s' + i;
  let slot = 1; try { slot = Math.min(5, Math.max(1, +localStorage.getItem('s7_slot') || 1)); } catch (e) { }
  const readSlot = i => { try { const s = JSON.parse(localStorage.getItem(skeyOf(i))); if (s && s.v === 1) return s; } catch (e) { } return null; };
  const OPTS = Object.assign({ music: 7, sfx: 8, mute: 0, padSize: 4, padSee: 4, lefty: 0, swapAB: 0, flash: 0, helpLives: 0, helpTime: 0, helpPit: 0, lang: 0 }, (() => { try { return JSON.parse(localStorage.getItem('s7_opts')) || {}; } catch (e) { return {}; } })());
  const startLives = () => C('lives') + (OPTS.helpLives ? 3 : 0);   // HELP: extra lives at start
  const fresh = () => ({ v: 1, unlocked: 1, done: {}, coins: 0, lives: startLives(), score: 0, node: 1, power: '' });   // power: '' | 'big' | 'gal' | 'pack', carried into the next level
  let save = readSlot(slot) || fresh();
  function persist() { try { localStorage.setItem(skeyOf(slot), JSON.stringify(save)); localStorage.setItem('s7_slot', slot); } catch (e) { } }
  // each world keeps its own progress: ws() = the current world's { unlocked, done, node } (World 1's live on save itself,
  // as before, so old saves keep working). World 2 opens once World 1 is cleared (or a test tool opens it)
  const ws = () => world === 1 ? save : (save.w2 = save.w2 || { unlocked: 1, done: {}, node: 1 });
  const w2Open = () => !!((save.done && save.done[9]) || save.w2);
  const skey = id => world === 1 ? id : world + '-' + id;   // per-level stats key
  if (save.world === 2 && w2Open()) { world = 2; LEVELS = WORLDS[2]; }

  // ------------------------------------------------------------------ input (keyboard, touch pad, gamepad)
  const held = {}, hit = {};
  // keyboard: read by the key's PLACE (e.code), so it also works while the computer types Arabic. The player can change the keys
  // (OPTIONS > CONTROLS, saved on this device); Enter and Esc always work in the menus (playtest 2026-12-24)
  const KEY_DEF = { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], jump: ['Space', 'KeyZ', 'KeyK'], run: ['ShiftLeft', 'ShiftRight', 'KeyX', 'KeyJ'], start: ['Enter', 'NumpadEnter', 'KeyP'], back: ['Escape', 'Backspace'] };
  let keyMap = JSON.parse(JSON.stringify(KEY_DEF)), keysOwn = false, capture = null;
  try { const s = JSON.parse(localStorage.getItem('s7_keys')); if (s) { for (const k in KEY_DEF) if (Array.isArray(s[k]) && s[k].length) keyMap[k] = s[k]; keysOwn = true; } } catch (e) { }
  const codeOf = e => e.code || (e.key === ' ' ? 'Space' : e.key === 'Shift' ? 'ShiftLeft' : /^[a-z]$/i.test(e.key) ? 'Key' + e.key.toUpperCase() : /^[0-9]$/.test(e.key) ? 'Digit' + e.key : e.key);
  const keysFor = code => { for (const k in keyMap) if (keyMap[k].includes(code)) return k === 'up' ? ['up', 'jup'] : [k]; return null; };
  const KEY_NAME = { ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'SPACE', ShiftLeft: 'SHIFT', ShiftRight: 'R SHIFT', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', CapsLock: 'CAPS' };
  const keyName = c => KEY_NAME[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'NUM ').toUpperCase();
  // one key does one thing: taking a key from another action gives that action this one's old key if it would be left with none
  function setKey(act, code) { const old = keyMap[act].find(c => c !== KEY_DEF[act][0] || !c.startsWith('Arrow')) || keyMap[act][0];
    for (const k in keyMap) if (k !== act) { keyMap[k] = keyMap[k].filter(c => c !== code); if (!keyMap[k].length) keyMap[k] = [old]; }
    const arrow = KEY_DEF[act][0], keep = arrow.startsWith('Arrow') && arrow !== code && !Object.keys(keyMap).some(k => k !== act && keyMap[k].includes(arrow));   // the arrows go on working beside the new key
    keyMap[act] = keep ? [arrow, code] : [code]; keysOwn = true; try { localStorage.setItem('s7_keys', JSON.stringify(keyMap)); } catch (e) { } }
  function resetKeys() { keyMap = JSON.parse(JSON.stringify(KEY_DEF)); keysOwn = false; try { localStorage.removeItem('s7_keys'); } catch (e) { } }
  // every word the game itself writes on the screen, [English, Arabic] (critique 2026-12-27: one language at a time, OPTIONS > LANGUAGE). {J} {R} = the player's
  // own jump and run buttons, {v} = a value. The start menu has its own table (frontmenu.js); speech bubbles and signs stay Egyptian in both languages
  const WORDS = { t_move: ['ARROWS MOVE, {J} JUMPS', 'الأسهم تمشي · {J} ينط'], t_ask: ['JUMP UNDER THE ? BLOCK', 'انط تحت علامة ؟'], t_stomp: ['JUMP ON THE POT TO BREAK IT', 'انط فوق القلة عشان تكسرها'], t_duck: ['BIG? HOLD DOWN TO CROUCH', 'كبير؟ دوس تحت عشان توطي'],
    t_run: ['HOLD {R} TO RUN, THEN JUMP THE PIT!', 'اجري (خليك دايس {R}) ونط فوق الحفرة!'], t_swim: ['PRESS {J} TO SWIM UP', 'دوس {J} عشان تعوم لفوق'], glide: ['HOLD {J} IN THE AIR TO GLIDE', 'خليك دايس على {J} عشان تطير'], fire: ['PRESS {R} TO THROW FIRE', 'دوس {R} عشان ترمي نار'],
    water: ['DIRTY WATER ON THE STREET: HAMO WILL SLIP!', 'خلي بالك مية وسخة واقعة في الشارع هتزحلق حمو'], cp: ['CHECKPOINT', 'نقطة حفظ'], level: ['WORLD {v}', 'العالم {v}'], up1: ['1UP', 'روح زيادة!'], rescued: ['RESCUED!', 'لحقناك!'], padReset: ['CONTROLLER RESET', 'الدراع رجع زي الأول'], setupOff: ['SETUP CANCELLED', 'الظبط اتلغى'],
    hamo: ['HAMO', 'حمو'], world: ['WORLD', 'العالم'], time: ['TIME', 'الوقت'], clear: ['STAGE CLEAR!', 'خلصت المرحلة!'], bonus: ['TIME BONUS {v}', 'نقط الوقت {v}'], done: ['TIME {v}', 'الوقت {v}'], deaths: ['DEATHS {v}', 'وقعت {v}'], score: ['SCORE {v}', 'النقط {v}'], newBest: ['NEW BEST!', 'رقم جديد!'], best: ['BEST {v}', 'أحسن رقم {v}'],
    paused: ['PAUSED', 'وقفة'], menu: ['MENU', 'القائمة'], back: ['BACK', 'رجوع'], resume: ['RESUME', 'كمل'], retry: ['RETRY FROM CHECKPOINT', 'عيد من نقطة الحفظ'], toMap: ['WORLD MAP', 'الخريطة'], title: ['TITLE SCREEN', 'الشاشة الأولى'], chWorld: ['CHANGE WORLD', 'غيّر العالم'], chHero: ['CHANGE HERO', 'غيّر البطل'], opts: ['OPTIONS', 'الإعدادات'],
    sndOn: ['SOUND: ON', 'الصوت: شغال'], sndOff: ['SOUND: OFF', 'الصوت: مقفول'], full: ['FULL SCREEN', 'ملء الشاشة'], padset: ['CONTROLLER SETUP', 'ظبط الدراع'], touch: ['TOUCH BUTTONS: SIZE + PLACE', 'أزرار اللمس: الحجم والمكان'], padDef: ['CONTROLLER: USE DEFAULT', 'الدراع: زي الأول'], tools: ['TEST TOOLS', 'أدوات التجربة'],
    locked: ['LOCKED: CLEAR {v} FIRST', 'مقفولة: خلص {v} الأول'], play: ['{J}: PLAY', '{J}: العب'], goIn: ['{J}: GO IN', '{J}: ادخل'], shop: ["THE GROCER'S SHOP", 'محل البقالة'], cleared: ['CLEAR', 'خلصت'], stat: ['BEST {a}  TIME {b}  DEATHS {c}', 'أحسن {a} · وقت {b} · وقعت {c}'], w1: ['CAIRO', 'القاهرة'], w2: ['ALEXANDRIA', 'الإسكندرية'],
    s_up: ['1UP  EXTRA LIFE', 'روح زيادة'], s_big: ['KOSHARY  - GROW BIG', 'كشري - تكبر'], s_gal: ['GALABEYA  - GLIDE', 'جلابية - تطير'], s_pack: ['CIGARETTE PACK  - FIRE', 'علبة سجاير - نار'], s_leave: ['LEAVE', 'اخرج'], has_big: ['BIG', 'كبير'], has_gal: ['HAS GALABEYA', 'معاه جلابية'], has_pack: ['HAS PACK', 'معاه علبة سجاير'],
    s_help: ['UP/DOWN CHOOSE  {J} BUY  {R} LEAVE', 'فوق/تحت اختار · {J} اشتري · {R} اخرج'], bigNow: ['HAMO IS BIG ALREADY', 'حمو كبير أصلاً'], haveIt: ['YOU HAVE IT ALREADY', 'معاك منها'], thanks: ['THANK YOU!', 'نورت يا معلم!'], poor: ['NOT ENOUGH COINS', 'فلوسك مش مكفية'],
    over: ['GAME OVER', 'خلصت اللعبة'], overBack: ['BACK TO THE MAP WITH {v} LIVES', 'رجوع للخريطة بـ {v} أرواح'], wclear: ['WORLD {v} CLEAR!', 'خلصت العالم {v}!'], next: ['NEXT STOP: ALEXANDRIA!', 'المحطة الجاية: إسكندرية!'], safe: ['THE BRIDE IS SAFE... FOR NOW', 'العروسة في أمان... لحد دلوقتي'], go: ['PRESS {J}', 'دوس {J}'] };
  const dg = s => OPTS.lang ? String(s).replace(/^0+(?=\d)/, '').replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : String(s);
  const btn = act => isTouch ? (act === 'jump' ? 'A' : 'B') : keysOwn ? keyName(keyMap[act][0]) : act === 'jump' ? 'Space' : 'Shift';
  function tx(k, v, lang = OPTS.lang ? 1 : 0) { let s = WORDS[k][lang]; if (v && typeof v === 'object') for (const q in v) s = s.replace('{' + q + '}', dg(v[q])); else s = s.replace('{v}', dg(v)); s = s.replace('{J}', btn('jump')).replace('{R}', btn('run')); return lang ? s : s.toUpperCase(); }
  const press = (k, on) => { if (on && !held[k]) hit[k] = true; held[k] = on; };
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return; const code = codeOf(e);
    if (capture) { e.preventDefault(); if (!e.repeat) { const f = capture; if (/^(Enter|NumpadEnter|Tab|Control|Alt|Meta|OS|ContextMenu|F\d)/.test(code) || (code === 'Backspace')) { f('bad'); return; } capture = null; f(code === 'Escape' ? '' : code); } return; }
    const m = keysFor(code); if (m) { m.forEach(k => press(k, true)); e.preventDefault(); }
    else if (code === 'KeyM') { muted = !muted; OPTS.mute = muted ? 1 : 0; saveOpts(); } else if (code === 'KeyG') setDebug(!debugOn); else if (code === 'KeyF') toggleFS(); unlockAudio(); });
  addEventListener('keyup', e => { const m = keysFor(codeOf(e)); if (m) m.forEach(k => press(k, false)); });
  // touch pad: the d-pad and the A/B pair are each ONE zone that follows the thumb, so a thumb can roll from left to
  // right, into diagonals, or from B onto A (both held in the middle) without lifting. Up on the pad does not jump.
  addEventListener('blur', () => { for (const k in held) held[k] = false; padPrev = {}; });   // no stuck keys after a tab switch
  let thumbDown = false;   // the thumb on the d-pad points more down than sideways (crouch)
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
      if (Math.hypot(dx, dy) < C('padDeadZone')) return k; const a = Math.atan2(dy, dx) * 180 / Math.PI; thumbDown = a > 48 && a < 132;   // 0 = right, 90 = down
      if (a > -67.5 && a < 67.5) k.push('right'); if (a > 112.5 || a < -112.5) k.push('left'); if (a > 22.5 && a < 157.5) k.push('down'); if (a < -22.5 && a > -157.5) k.push('up'); return k; }); }
    if (ab) { ab.dataset.keys = 'run,jump'; zone(ab, (x, y, r) => { const bA = ab.querySelector('.a').getBoundingClientRect(), bB = ab.querySelector('.b').getBoundingClientRect(), px = r.left + x * r.width, py = r.top + y * r.height;
      const dA = Math.hypot(px - (bA.left + bA.width / 2), py - (bA.top + bA.height / 2)), dB = Math.hypot(px - (bB.left + bB.width / 2), py - (bB.top + bB.height / 2));
      return Math.abs(dA - dB) < bA.width * C('padBothZone') ? ['run', 'jump'] : dA < dB ? ['jump'] : ['run']; }); }   // between the two = both
    document.querySelectorAll('#pad .mid button').forEach(b => { const on = v => e => { e.preventDefault(); press(b.dataset.k, v); b.classList.toggle('on', v); if (v) unlockAudio(); };
      b.addEventListener('pointerdown', on(true)); b.addEventListener('pointerup', on(false)); b.addEventListener('pointercancel', on(false)); b.addEventListener('pointerleave', on(false)); }); }
  // touch buttons editor (tester request 2026-12-17): menu > TOUCH BUTTONS lets a player drag the d-pad and the A/B pair,
  // and set their size and how see-through they are. Saved in localStorage s7_touch; places are kept per orientation.
  let padEditOn = false; const LAY0 = { ds: 1, as: 1, op: 0.5, land: {}, port: {} };
  let lay = (() => { try { return Object.assign({}, LAY0, JSON.parse(localStorage.getItem('s7_touch')) || {}); } catch (e) { return Object.assign({}, LAY0); } })();
  const orient = () => innerWidth > innerHeight ? 'land' : 'port';
  function applyLay() { const st = document.documentElement.style, o = lay[orient()] || {};
    // upright phone: big buttons share the width, so the arrows and A/B never overlap or leave the screen (not once the player has moved them)
    const w = innerWidth, need = 3 * Math.min(58, w * 0.14) * lay.ds + 2 * Math.min(74, w * 0.18) * lay.as, f = orient() === 'port' && !Object.values(o).some(v => v) ? Math.min(1, (Math.min(w, 560) - 46) / need) : 1;
    st.setProperty('--ds', lay.ds * f); st.setProperty('--as', lay.as * f); st.setProperty('--padop', lay.op);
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
    for (const [id, k] of sl) { const i = document.getElementById(id); if (i) i.addEventListener('input', () => { lay[k] = +i.value; applyLay(); saveLay(); padToOpts(); }); }
    const show = () => { for (const [id, k] of sl) { const i = document.getElementById(id); if (i) i.value = lay[k]; } };
    window.padEditOpen = () => { padEditOn = true; for (const k in held) held[k] = false; document.querySelectorAll('#pad button').forEach(b => b.classList.remove('on')); show(); document.body.classList.add('padedit'); if (pe) pe.classList.add('open'); };
    const close = () => { padEditOn = false; document.body.classList.remove('padedit'); if (pe) pe.classList.remove('open'); saveLay(); fmReturn(); };
    const bd = document.getElementById('peDone'), br = document.getElementById('peReset');
    if (bd) bd.addEventListener('click', close);
    if (br) br.addEventListener('click', () => { lay = JSON.parse(JSON.stringify(LAY0)); applyLay(); saveLay(); show(); padToOpts(); });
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
  function unlockAudio() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } else if (AC.state !== 'running' && !document.hidden) AC.resume(); }
  function tone(f0, f1, dur, type = 'square', vol = 0.06, delay = 0) { if (muted || !AC || !OPTS.sfx) return; vol *= OPTS.sfx / 8; const t = AC.currentTime + delay, o = AC.createOscillator(), v = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(v); v.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02); }
  const step = n => Math.pow(2, Math.min(8, Math.max(0, n || 0)) / 6);   // two semitones up for each hit of a chain
  const SFX = { jump: (low = 1) => { const m = low * (0.97 + Math.random() * 0.06); tone(260 * m, 620 * m, 0.12); },   // sound only, so not the seeded gameplay dice
     bigcoin: () => { [988, 1319, 1568, 1976, 2637].forEach((f, i) => tone(f, f, 0.14, 'square', 0.06, i * 0.07)); }, coin: () => { tone(988, 988, 0.05); tone(1319, 1319, 0.12, 'square', 0.06, 0.05); }, stomp: n => tone(220 * step(n), 70 * step(n), 0.12, 'triangle', 0.12),
    bump: () => tone(130, 90, 0.07), kick: () => { tone(1250, 900, 0.1, 'triangle', 0.09); tone(1880, 1500, 0.16, 'sine', 0.05, 0.02); }, spring: () => tone(200, 900, 0.18, 'triangle', 0.1), die: () => { tone(500, 120, 0.5, 'square', 0.07); }, crumble: () => tone(120, 60, 0.15, 'sawtooth', 0.04),
    clear: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.14, 'square', 0.06, i * 0.12)), cp: () => tone(660, 990, 0.15, 'triangle', 0.08), oneup: () => [660, 880, 1320].forEach((f, i) => tone(f, f, 0.1, 'square', 0.06, i * 0.08)),
    select: () => tone(700, 700, 0.05), brk: () => { tone(180, 60, 0.12, 'sawtooth', 0.07); tone(90, 40, 0.18, 'square', 0.05, 0.03); },
    crash: () => { tone(900, 200, 0.25, 'square', 0.06); tone(140, 50, 0.3, 'sawtooth', 0.07, 0.05); }, suck: () => { tone(240, 760, 0.75, 'sine', 0.06); tone(120, 300, 0.75, 'triangle', 0.05); }, gulp: () => { tone(300, 80, 0.16, 'sine', 0.12); tone(160, 420, 0.12, 'sine', 0.08, 0.17); }, lid: () => { tone(95, 70, 0.55, 'sawtooth', 0.07); tone(620, 480, 0.5, 'triangle', 0.03, 0.04); tone(180, 90, 0.12, 'square', 0.06, 0.55); }, rung: () => tone(520, 430, 0.05, 'triangle', 0.05), zip: () => tone(420, 1500, 1.3, 'sawtooth', 0.025), swish: () => tone(1300, 500, 0.09, 'triangle', 0.05), shake: () => tone(500, 520, 0.08, 'triangle', 0.04), sprout: () => tone(300, 700, 0.3, 'triangle', 0.08),
    fes: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.09, 'square', 0.05, i * 0.07)), grow: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.07, 'square', 0.05, i * 0.06)), shrink: () => [784, 523, 392, 262].forEach((f, i) => tone(f, f, 0.08, 'square', 0.05, i * 0.07)), buzz: () => tone(110, 100, 0.18, 'sawtooth', 0.05), boss: () => tone(90, 60, 0.4, 'sawtooth', 0.08), fire: () => tone(900, 300, 0.09, 'square', 0.05), swim: () => tone(420, 640, 0.08, 'sine', 0.05), beep: () => tone(1050, 1050, 0.13, 'square', 0.035), door: () => { tone(260, 150, 0.12, 'sawtooth', 0.05); tone(110, 70, 0.08, 'square', 0.06, 0.11); }, engine: () => { tone(60, 170, 0.9, 'sawtooth', 0.07); tone(90, 240, 0.9, 'square', 0.025, 0.05); }, chime: () => { tone(784, 784, 0.16, 'sine', 0.07); tone(622, 622, 0.24, 'sine', 0.07, 0.16); }, rumble: () => { tone(48, 62, 0.5, 'sawtooth', 0.045); tone(95, 80, 0.12, 'square', 0.03, 0.1); tone(95, 80, 0.12, 'square', 0.03, 0.24); }, brake: () => tone(1500, 700, 0.5, 'sine', 0.03), count: () => tone(1400, 1400, 0.03, 'square', 0.03) };
  // story scenes: voices without words, high and sharp for Mama, low and slow for Hamo
  const talk = (list, type, vol, gap) => list.forEach((f, i) => tone(f, f * 0.86, gap * 1.1, type, vol, i * gap));
  Object.assign(SFX, { mama: () => talk([420, 520, 390, 560, 460, 610], 'square', 0.045, 0.075), mamaSad: () => talk([430, 400, 460, 380, 340], 'square', 0.035, 0.12), hamo: () => talk([170, 190, 150, 205, 165], 'triangle', 0.14, 0.1),
    snore: () => { tone(70, 110, 0.55, 'sawtooth', 0.05); tone(520, 300, 0.4, 'sine', 0.03, 0.65); }, gasp: () => tone(300, 900, 0.16, 'triangle', 0.09), smack: () => { tone(700, 120, 0.09, 'square', 0.08); tone(140, 60, 0.14, 'triangle', 0.12, 0.01); },
    doorSlam: () => { tone(140, 40, 0.2, 'square', 0.12); tone(90, 32, 0.4, 'sawtooth', 0.1, 0.03); }, yell: () => tone(420, 820, 0.75, 'sawtooth', 0.05), fall: () => tone(1500, 260, 0.85, 'sine', 0.07), thud: () => { tone(110, 34, 0.35, 'square', 0.13); tone(60, 30, 0.5, 'triangle', 0.16, 0.02); [900, 1300, 700].forEach((f, i) => tone(f, f * 0.7, 0.1, 'triangle', 0.05, 0.16 + i * 0.11)); } });
  // die, a finished stage and game over have real tunes; without music (muted, still loading) the old blip plays
  const TUNE = { die: 'death', over: 'over', go: 'start' }; SFX.done = () => { if (MUSIC.now.k !== 'win') SFX.clear(); };
  SFX.lamp = () => { tone(1500, 1100, 0.04, 'square', 0.04); tone(240, 200, 0.12, 'triangle', 0.08, 0.01); }; SFX.creak = () => { tone(95, 150, 0.4, 'sawtooth', 0.05); tone(300, 420, 0.35, 'triangle', 0.03, 0.05); };
  const sfx = (k, v) => { MUSIC.duck(k); if (TUNE[k] && MUSIC.once(TUNE[k])) return; if (SFX[k]) SFX[k](v); };
  // short wordless voices under the bubbles: Hamo low, the sellers in the middle, the uncle and the groom rough, the bride high (critique 2026-12-27)
  Object.assign(SFX, { vHamo: () => talk([196, 165, 185], 'triangle', 0.1, 0.07), vShop: () => talk([330, 392, 294, 349], 'square', 0.03, 0.07), vUncle: () => talk([120, 104, 132], 'sawtooth', 0.05, 0.09), vBride: () => talk([660, 740, 620, 700], 'square', 0.028, 0.07) });
  const VOICE = { ana: 'vHamo', hamd: 'vHamo', satr: 'vHamo', abyad: 'vHamo', allah: 'vHamo', halawa: 'vHamo', goal: 'vHamo', waqt: 'vHamo', shokok: 'vShop', umbrella: 'vShop', gelato: 'vShop', aqbalek: 'vShop', emta: 'vShop', shebsheb: 'vUncle', taala: 'vUncle', groom: 'vUncle', lolo: 'vBride', qesma: 'vBride' };
  // what should be heard right now (owner 2026-12-25): the main theme on the streets and roofs, slowed down at sunset and night; the sewer
  // track in the sewers (the full part after a checkpoint), the metro, the sea and the castles; the groom's theme only in the boss rooms.
  // From the moment he touches what ends the level until the map: the victory chiptune
  const songOf = L => L.theme === 'street' ? (L.look === 'day' ? 'street' : 'night') : L.theme === 'bride' ? 'hall' : L.theme === 'metro' ? 'sewer2' : L.theme === 'sewer' ? (L.cpReached >= 0 ? 'sewer2' : 'sewer1') : L.theme;
  function musicWant() {
    if (window.FM && FM.open || state === 'title') return { k: 'menu', vol: C('musicMenu') };
    if (menu || padSetup || padEditOn) return null;
    if (state === 'story') return { k: 'map', vol: C('musicStory') };
    if (state === 'map' || state === 'shop') return { k: 'map', vol: C('musicMap') };
    if (['pole', 'bride', 'ride', 'iris', 'clear', 'won'].includes(state)) return { k: 'win', vol: C('musicTune'), now: true };
    if (state === 'bossin') return L.intro.music ? { k: 'castle', vol: 1, rate: C('musicBossRate'), now: true } : null;
    if (!L || !hero || hero.dead || state !== 'level') return null;
    if (hero.fes > 0) return { k: 'fes', vol: 1, rate: C('musicFesRate') };
    const b = L.bossO; return { k: b && b.active ? 'castle' : songOf(L), vol: 1, rate: b && b.active && !b.deadT ? C('musicBossRate') : 1 }; }
  const musicStep = () => MUSIC.step(AC, musicWant(), muted ? 0 : C('musicVol') * OPTS.music / 7);
  document.addEventListener('visibilitychange', () => { if (AC) document.hidden ? AC.suspend() : AC.resume(); });

  // ------------------------------------------------------------------ game state
  let state = 'title', tick = 0, stT = 0, menu = null; // menu = {items, sel} in-game menu over the level or the map           // stT = seconds in the current state
  let L = null, cur = 0, hero = null, camX = 0, cam = 0, camYf = 0, camY = 0, camVy = 0, camTY = 0, OY = 0, worldH = 0, time = 0, runScore = 0, paused = false, banner = '', bannerT = 0;
  let bubble = null, said = new Set(), bumps = [], pops = [], rnd = seeded(C('seed')), debugOn = false, runT = 0, runDeaths = 0, camLA = 0;
  const setState = s => { if (hero && hero.crouch) stand(hero); state = s; stT = 0; if (s !== 'story' && s !== 'title') free3(); if (s === 'map') prefetch(); };

  // ------------------------------------------------------------------ level setup
  // the coin is an Egyptian 1-pound coin (silver ring, gold centre, the 1 mark): 4 spin frames of 24x24 art px = 12x12 game px,
  // centred on the old 8x14 coin cell so pickups and layouts are unchanged
  const drawPound = (fr, x, y) => { const p = im['common/pound_spin']; if (!p || !p.width) return; g.imageSmoothingEnabled = 2 > R.S; g.drawImage(p, fr * 24, 0, 24, 24, Math.round(x) - 2, Math.round(y) + 1, 12, 12); g.imageSmoothingEnabled = false; };
  const SPIN = [0, 0, 1, 1, 2, 3, 3];
  // the picture of a platform: castles = cake (left, middles, right); 2 tiles = compressor (0 = still, dripping; then 3 frames of its spinning fan); other widths = scaffold plank.
  // The cream top keeps its full light under every tint, so the place to stand is always the brightest line
  const platKeep = {};
  function platImg(L, k) {
    const n = ART.platTiles(k), tf = L.cakes ? '' : L.platTF, id = (L.cakes ? 'cake' : 'deck') + n + tf; if (platKeep[id]) return platKeep[id];
    const build = names => { const h = Math.max(...names.map(q => im[q].height)), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = n * 64; c.height = h; c.den = 4; c.src = id + names[0]; let at = 0; for (const q of names) { x.drawImage(im[q], at, 0); at += im[q].width; }
      const lit = c, out = tf ? V(lit, tf) : lit; if (tf) out.getContext('2d').drawImage(lit, 0, 0, c.width, 5, 0, 0, c.width, 5); return out; };
    const mids = Array.from({ length: Math.max(0, n - 1) }, (_, i) => 'common/plank_' + (i % 2 ? 'b' : 'a'));
    return platKeep[id] = L.cakes ? [build(['bride/cake_l', ...Array(Math.max(0, n - 2)).fill('bride/cake_m'), 'bride/cake_r'])]
      : n === 2 ? [0, 3, 1, 2].map(i => build(['common/ac_' + i])) : [build(['common/plank_l', ...mids, 'common/plank_r'])]; }
  const spins = p => !!(p.ax || p.ay);
  // a small give under his feet when he lands: the platform's picture and his go down together, nothing else moves
  const platGive = p => p && p.dipT > 0 ? Math.sin(Math.PI * p.dipT / C('platDipTime')) * C('platDip') : 0;
  function drawPlats() { const f = Math.floor(tick * DT * C('platFanFps')), sw = [0, 1, 2, 1][f % 4];
    for (const p of L.P) { if (p.x + p.w < cam - 8 || p.x > cam + W + 8) continue; const y = p.y + platGive(p), x = p.x - cam, i = p.img[!spins(p) || p.img.length < 2 ? 0 : 1 + f % 3];
      if (!L.cakes && spins(p)) { const fi = im['common/fan_' + sw], [w] = size(fi), at = p.w < 40 ? [p.w / 2] : [14, p.w - 14], fy = y + (p.w === 32 ? AC_FLOOR : size(i)[1]) - 0.5; for (const a of at) D(fi, x + a - w / 2, fy); }
      D(i, x, y); } }
  const AC_FLOOR = 17.25;   // bottom of the compressor's box in its picture, px
  // which pictures are still missing: World 2 needs all, Cairo's streets and map only the first download
  let pend = null;
  const missing = theme => { const need = world === 2 ? ['cairo', 'alex'] : theme && theme !== 'street' ? ['cairo'] : []; return need.find(n => !ART.ready[n]); };
  const waitFor = () => pend ? missing(LEVELS[pend[0]].theme) : world === 2 && state !== 'title' ? missing() : '';
  // quiet downloads while he plays: the rest of Cairo first, Alexandria once it is near
  function prefetch() { if (state === 'title' && !G7.lastSlot()) scene3().catch(() => { }); load('cairo').then(() => { if (w2Open() || save.unlocked >= 6) load('alex'); if (world === 1 && save.unlocked >= 8 && !(save.story || {})[2]) files3(); }); }
  // ---- the story scenes' 3D pictures (js/story3d.js): a download group of their own, switched on for a scene and off right after it, so levels never share the graphics card with them
  const F3 = ['js/story3d.js', ...['models.json', 'models.txt', 'Lalezar-Regular.ttf', 'room.webp', 'street.webp', 'phone.webp', 'room2.webp', 'stop.webp', 'bus.webp', 'cl2.webp', 'helwa.png'].map(f => 'assets/story3d/' + f)], got3 = {};
  const file3 = u => got3[u] = got3[u] || BOOT.get(u, 's3d', b => b), files3 = () => { if (location.protocol !== 'file:') F3.forEach(file3); };
  let run3 = null, wait3 = null;
  /** the scene's 3D pictures, ready to draw. Rejects where 3D cannot run; the page then uses the old pixel panels */
  function scene3() { if (run3) return run3; if (location.protocol === 'file:') return Promise.reject(Error('no downloads from a file')); files3();
    return run3 = (async () => { const code = await (await file3(F3[0])).text(), s = document.createElement('script'); s.textContent = code; document.body.appendChild(s); s.remove(); const R = window.R3; window.R3 = null;
      try { await R.init(document.createElement('canvas'), async (u, use) => use(await file3('assets/story3d/' + u.split('/').pop()))); } catch (e) { console.warn('3D scene', e); try { R.free(); } catch (e2) { } throw e; } return R; })(); }
  function free3() { wait3 = null; window.R3 = null; const p = run3; run3 = null; if (p) p.then(R => R.free(), () => { }); }
  // keep = true when restarting the same attempt (after a death or a retry): the attempt's time and deaths carry on
  function startLevel(i, cpIdx = -1, keep = false) {
    if (missing(LEVELS[i].theme)) { pend = [i, cpIdx, keep]; return; } pend = null;   // its pictures are still coming: the loop waits, then starts it
    if (!keep) { runT = 0; runDeaths = 0; bossSeen = false; lined = new Set(); }
    cur = i; const src = LEVELS[i];
    L = Object.assign({}, src, { grid: src.grid.map(r => r.slice()), decor: [] });
    L.pits = []; for (let x = 0; x < L.w; x++) if (!L.vertical && L.grid[L.h - 1][x] === '') { const last = L.pits[L.pits.length - 1]; if (last && last[1] === x - 1) last[1] = x; else L.pits.push([x, x]); }
    L.platTF = L.theme === 'sewer' ? 'platSewer' : L.look === 'night' ? 'platNight' : L.look === 'dusk' ? 'platDusk' : '';
    THEMES[L.theme].prep(L); if (L.arena) { const clr = l => l && l.filter(p => { const x = p[0] * (p.length > 2 && p[0] > L.w ? 1 : B), k = L.img[p[p.length - 1]], w = k ? size(k)[0] : 16; return [0, 1].every(s => x + w < doorX(s) - DOORW / 2 - 3 || x > doorX(s) + DOORW / 2 + 3); }); L.decor = clr(L.decor); L.props = clr(L.props); } bubble = null; said = new Set();
    L.P = src.plats.map(p => { const w = ART.platTiles(p.k) * B; return Object.assign({}, p, { x0: p.tx * B, y0: p.row * B, x: p.tx * B, y: p.row * B, w, dx: 0, dy: 0, vx: 0, vy: 0, img: platImg(L, p.k) }); });
    movePlats(true);
    L.pots = src.pots.map(p => ({ x: p.tx * B, y: p.row * B, vx: -C('potSpeed') * (src.potMul || 1), vy: 0, dead: 0, plat: null, fly: p.fly || null, ft: 0, x0: p.tx * B, y0: p.row * B, mul: src.potMul || 1, dome: !!p.dome }));
    L.coins = src.coins.map(c => ({ x: c.tx * B + 4, y: c.row * B + 1, got: false })); L.items = [];
    // the block that hides a feseekh: the ? block nearest to the level's fes column (levels.js)
    L.fesAt = ''; if (src.fes) { let best = 1e9; L.grid.forEach((row, y) => row.forEach((t, x) => { const d = Math.abs(x - src.fes); if (t === 'Q' && d < best) { best = d; L.fesAt = x + ',' + y; } })); }
    L.bigc = src.big ? { x: (src.big.tx + 0.5) * B, y: (L.GY - src.big.up) * B, got: false, had: !!(save.big && save.big[skey(L.id)]) } : null;   // the secret big coin; had = already paid in this save file
    L.springs = src.springs.map(s => ({ x: s.tx * B, base: s.row * B, t: 0 }));
    L.debris = []; L.dust = []; quakeT = 0;
    L.chand = (L.chandeliers || []).map(x => ({ x, y: (L.ceil || 2) * B, st: 0, t: 0, vy: 0 }));
    // World 2's castle traps: stoves (jets) and leaping falafel (hops) run on the level clock, the same on every try; copper pots (slams) wait for Hamo
    L.jet = (src.jets || []).map(([x, ph]) => ({ x: x * B + 8, ph })); L.hop = (src.hops || []).map(([x, ph]) => ({ x: x * B + 8, ph }));
    L.slam = (src.slams || []).map(tx => { let r = L.ceil || 2; while (r < L.h && !L.grid[r][tx]) r++; const y0 = (L.ceil || 2) * B + 6; return { x: tx * B + 8, y0, y: y0, floor: r * B, st: 0, t: 0, vy: 0 }; });
    L.bars = (src.firebars || []).map(f => ({ cx: f.x * B + 8, cy: f.row * B + 8, n: f.n || 5, dir: f.dir || 1, ph: f.ph || 0 }));
    L.jel = (src.jellies || []).map(j => ({ x0: j.tx * B, y0: j.row * B, x: j.tx * B, y: j.row * B, vx: j.dx ? 14 : 0, vy: 0, dx: j.dx * B, t: (j.ph || 0) * 1.8, dead: 0 }));   // 2-3 jellyfish
    L.fish = (src.fishes || []).map(f => Object.assign({}, f, { x: 0, y: 0, face: 1, dead: 0, vy: 0 })); L.flow = src.flows || [];   // 2-3 fish and currents
    L.tk = 0; L.crumb = {}; L.fire = []; L.smoke = []; L.sparks = []; L.smokeT = 0; L.cps = src.cps.slice(); L.cpReached = cpIdx; L.goal = src.goal ? Object.assign({}, src.goal) : null;
    L.bossO = src.boss ? { x: src.boss.tx * B, y: src.boss.row * B, w: 28, h: 30, vx: 0, vy: 0, hp: C('bossHp'), inv: 0, active: false, deadT: 0, jumpT: 1.5, ground: false, face: -1 } : null;
    if (L.bossO && src.boss.kind === 'amm') Object.assign(L.bossO, { amm: true, w: 28, h: 42, x: src.boss.tx * B, y: L.GY * B - 42, st: 'walk', t: C('shebshebEvery') * 0.6, n: 0, two: false }); L.slip = [];
    // wedding levels have no sign pole: reaching the bride ends them (owner 2026-12-23). In 1-9 and 2-9 she comes after the boss
    if (L.theme === 'bride' && L.goal) { L.brideX = L.goal.x * B; L.goal = null; }
    if (L.goal && L.goal.pole) { setupPole(L.goal); if (L.theme === 'sewer') setupLadder(L.goal); }
    worldH = L.h * B; OY = Math.max(0, VH - worldH);
    let sx = src.start[0], sr = src.start[1];
    if (cpIdx >= 0) { sx = L.cps[cpIdx]; sr = cpRow(cpIdx); }
    hero = { x: sx * B + 3, y: sr * B - SMALL.h, w: SMALL.w, h: SMALL.h, big: false, flashT: 0, vx: 0, vy: 0, face: 1, ground: true, plat: null, slick: false, lastGround: tick, lastPress: NEVER, dropT: 0, chain: 0, dead: false, deadT: 0, inv: cpIdx >= 0 ? C('cpSafe') : 0, frz: 0 };
    camLA = C('camLookAhead') * B; camX = Math.max(0, Math.min(hero.x + camLA - W / 2, L.w * B - W)); cam = sp(camX);
    camTY = Math.round(hero.y) + hero.h - Math.round(VH * C('camGroundLine')); camVy = 0; camYf = Math.max(0, Math.min(camTY, worldH - VH)); camY = worldH > VH ? Math.round(camYf) : 0;
    time = C('levelTime') * (OPTS.helpTime ? 1.5 : 1); runScore = 0; L.safe = null; bumps = []; pops = []; paused = false; rnd = seeded(C('seed') + i);
    if (L.tips) for (const tp of L.tips) tp.shown = false;
    givePower(save.power);   /* Hamo starts with what he finished the last level with, or bought (owner 2026-12-17) */
    banner = cpIdx >= 0 ? '' : tx('level', world + '-' + L.id); bannerT = cpIdx >= 0 ? 0 : 2.2;
    MUSIC.reset(); if (!keep) sfx('go'); MUSIC.want(songOf(L)); if (L.bossO) MUSIC.want('castle'); if (L.theme === 'sewer') MUSIC.want('sewer2'); MUSIC.want('fes');
    setState('level');
  }
  const powerOf = h => !h || h.dead ? '' : h.fire ? 'pack' : h.cape ? 'gal' : h.big ? 'big' : '';
  function givePower(p) { if (!p) return; setSize(true); hero.cape = p === 'gal'; hero.fire = p === 'pack'; hero.flashT = 0; }
  const cpRow = i => L.cpK ? L.GY - L.cpK[i] : surfaceRow(L.cps[i]);   // the tower's checkpoints stand on balconies: x plus a height
  function surfaceRow(x) { if (L.water) { let y = L.GY; while (y > 2 && (solid(x, y - 1) || solid(x + 1, y - 1))) y--; return y; } for (let y = Math.max(1, L.ceil || 0); y < L.h; y++) if (solid(x, y) || solid(x + 1, y)) return y; return L.GY; }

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
    const y0 = Math.floor(o.y / B), y1 = Math.floor((o.y + o.h - 1) / B), cx = dx > 0 ? Math.floor((o.x + o.w - 0.001) / B) : Math.floor(o.x / B);   // -0.001 not -1: no 1 px creep into a wall, which made Hamo jitter while pushing it (owner 2026-12-18)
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
    for (const p of L.P) { if (p.dipT > 0) p.dipT -= DT; const a = 2 * Math.PI * (t + (p.ph || 0)) / (p.per || 1); const nx = p.x0 + (p.ax || 0) * Math.sin(a), ny = p.y0 + (p.circle ? (p.ay || 0) * Math.cos(a) : (p.ay || 0) * Math.sin(a));
      p.dx = init ? 0 : nx - p.x; p.dy = init ? 0 : ny - p.y; p.vx = p.dx / DT; p.vy = p.dy / DT; p.x = nx; p.y = ny; }
  }
  const slickUnder = h => { const r = Math.floor((h.y + h.h) / B); for (let cx = Math.floor(h.x / B); cx <= Math.floor((h.x + h.w - 1) / B); cx++) if (L.slick.has(cx + ',' + r)) return true; return false; };

  // ------------------------------------------------------------------ hero
  // big <-> small keeps the feet where they are
  // snap to the screen-pixel grid (1/S of a game px): slow movers (pots 0.4 px a tick) and the camera then step evenly
  // instead of jumping a whole game px (3-6 screen px) back and forth against each other
  const sp = v => Math.round(v * S) / S;
  function setSize(big) { const h = hero, s = big ? BIG : SMALL; if (!big) { h.cape = false; h.fire = false; } const bot = h.y + h.h, cx = h.x + h.w / 2; h.crouch = false; h.big = big; h.w = s.w; h.h = s.h; h.x = Math.round(cx - s.w / 2); h.y = bot - s.h; h.flashT = 0.6; }
  // a hit: big -> small with a flashing safe time, small -> lose a life
  // breakable bricks ('T', a brick pattern): big Hamo's head breaks them into four flying pieces. Solid stones ('X') never break
  function breakBrick(cx, cy) { const img = THEMES[L.theme].tile(L, 'T'); L.grid[cy][cx] = ''; points(C('brickScore'), cx * B + 2, cy * B - 4); sfx('brk'); spark(cx * B + 8, cy * B + 8);
    for (let i = 0; i < 4; i++) L.debris.push({ img, q: i, x: cx * B + (i % 2) * 8, y: cy * B + (i >> 1) * 8, vx: (i % 2 ? 1 : -1) * 60, vy: (i >> 1 ? -170 : -260), t: 0 }); }
  // crouch (owner 2026-12-24): big Hamo only. Feet stay where they are; under a low ceiling he stays down until there is room
  const roomUp = h => rectFree(h.x, h.y + h.h - BIG.h, h.w, BIG.h);
  function duck(h) { h.crouch = true; h.y += h.h - C('crouchH'); h.h = C('crouchH'); h.glide = false; }
  function stand(h) { h.crouch = false; h.y += h.h - BIG.h; h.h = BIG.h; }
  const downKey = document.querySelector('#pad .d');
  function crouchStep(h) { if (!h.big || L.water) return;
    // on the touch pad a thumb that only leans down while running must not duck him: it has to point more down than sideways
    const want = held.down && !(downKey && downKey.classList.contains('on') && !thumbDown);
    if (!h.crouch) { if ((want && h.ground) || !rectFree(h.x, h.y, h.w, h.h)) duck(h); } else if (!want && roomUp(h)) stand(h); }
  function hurt() { const h = hero; if (h.dead || h.inv > 0 || h.fes > 0 || state !== 'level') return; if (h.big) { setSize(false); h.inv = C('hurtInvuln'); h.hurtT = C('hurtShow'); sfx('shrink'); say('satr'); } else die(); }
  // speech bubbles (Egyptian gags): follow Hamo when x is null, else stay at a world spot; one at a time
  // look, font and lines live in js/bubbles.js. x, y = the speaker's mouth (tail tip); at() = a moving speaker; t = seconds (by text length if left out)
  function say(key, x = null, y = null, t = BUBBLES.readTime(key), at = null) { if (VOICE[key]) sfx(VOICE[key]); bubble = { key, x, y, t, t0: t, at: at || (x === null ? () => [hero.x + hero.w / 2, hero.y - 1 - (hero.hurtT > 0 ? 18 : 0)] : () => [x, y]), f: null }; }
  // Hamo's own remarks: each once per level, tries after a death included, and never over somebody else's words
  let lined = new Set(); const once = k => { if (lined.has(k) || (bubble && k !== 'abyad')) return; lined.add(k); say(k); };
  const overBoss = () => { const b = L.bossO; return [b.x + b.w / 2, b.y - 13]; };   // just above its health bar
  // what a bubble there would hide: blocks, the score line, a hint on screen, or its own words off screen
  const BANNER_Y = 30;   // hints sit under the score line, out of the play (critique 2026-12-27)
  function bubbleCost(x, y, w, h) { let n = 0; for (let r = Math.floor(y / B); r <= Math.floor((y + h) / B); r++) for (let c = Math.floor(x / B); c <= Math.floor((x + w) / B); c++) if (L.grid[r] && L.grid[r][c]) n += 2;
    const sx = x - cam, sy = y + OY - camY, my = BANNER_Y; if (sx < 4) n += (4 - sx) / 8; if (sx + w > W - 4) n += (sx + w - W + 4) / 8; if (sy < 30) n += 5; if (bannerT > 0 && banner && sy < my + 22 && sy + h > my - 2) n++; return n; }
  function die(pit) { const h = hero; if (h.dead || state !== 'level') return; runDeaths++; h.dead = true; save.power = ''; persist(); h.deadT = 0; h.pose = null; h.inv = 0; h.flashT = 0; h.hurtT = 0; h.pit = !!pit; h.dirty = h.pit && L.theme === 'sewer';   /* only the sewer water makes him green */ h.hang = C('pitHang'); h.vy = h.pit ? -C('pitPop') : -C('deathPop'); h.vx = 0; sfx('die'); if (pit) once('abyad'); }
  // add points and show the number where they were earned (owner 2026-12-23: every stomp, brick and boss hit shows its number)
  function points(n, x, y) { runScore += n; pops.push({ x, y: Math.round(y) - 5, t: 40, txt: String(n) }); }
  // a power-up: a new power pays powerScore; one Hamo already has pays repeatScore and some shop coins (owner 2026-12-23)
  function powerPoints(it, had) { points(C(had ? 'repeatScore' : 'powerScore'), it.x, it.y - 10); if (had) { save.coins += C('repeatCoins'); pops.push({ x: it.x - 2, y: it.y - 29, t: 40, coins: C('repeatCoins') }); sfx('coin'); } }
  // the secret big coin pays bigCoinValue coins once per save file; after that it only shows faded (owner 2026-12-23)
  function takeBig(b) { b.got = true; for (const [dx, dy] of [[0, 0], [-10, -8], [10, -8], [-10, 8], [10, 8]]) spark(b.x + dx, b.y + dy); if (b.had) { sfx('coin'); return; }
    (save.big = save.big || {})[skey(L.id)] = 1; const n = C('bigCoinValue'); save.coins += n; persist(); pops.push({ x: b.x - 14, y: Math.round(b.y) - 20, t: 70, coins: n }); sfx('bigcoin'); once('halawa'); }
  function addCoin(n = 1) { save.coins += n; runScore += 100 * n; sfx('coin'); }
  function heroStep() {
    const h = hero, jHeld = held.jump || held.jup, jHit = hit.jump || hit.jup; // keyboard Up/W also jumps; touch and gamepad Up never do
    if (h.dead) { if (h.deadT < C('deathHold') && !h.pit) { h.deadT += DT; return; }   // a short hurt look before he falls
      if (h.pit && h.vy >= 0 && h.hang > 0) { h.hang -= DT; h.deadT += DT; return; }   // out of a pit he hops back into view and hangs a moment at the top
      h.vy = Math.min(h.vy + C('gravityFall') * DT, C('maxFall')); h.y += h.vy * DT; h.deadT += DT; return; }
    crouchStep(h); if (h.fes > 0) fesStep(h);
    const dir = (held.right ? 1 : 0) - (held.left ? 1 : 0); if (held.run) h.lastRun = tick;   // like NES Mario, run speed lasts runKeep frames after B is let go
    const low = h.crouch && h.ground, walk = low ? C('crouchSpeed') : C('walkSpeed'), max = low ? walk : L.water && !h.ground ? C('swimSpeed') : tick - (h.lastRun ?? NEVER) <= C('runKeep') ? C('sprintSpeed') : walk;
    let acc = h.slick ? C('iceAccel') : C('groundAccel'), dec = h.slick ? C('iceDecel') : C('groundDecel'), racc = h.slick ? C('iceAccel') : C('runAccel'), skid = h.slick ? C('iceDecel') : C('skidDecel');
    if (!h.ground) { acc *= C('airControl'); racc *= C('airControl'); dec *= C('airControl') * 0.5; skid = Math.max(acc, dec); }
    if (low) { dec = h.slick ? Math.min(dec, C('crouchSlide')) : C('crouchSlide'); skid = dec * 3; }   // a running crouch slides
    const skidWas = h.skid; h.skid = !h.crouch && tick - h.lastGround <= 3 && dir !== 0 && h.vx * dir < 0 && Math.abs(h.vx) > C('skidMinSpeed'); if (h.skid && !skidWas) dust(h); if (h.skid) h.skidT = C('skidHold'); else if (h.skidT > 0) h.skidT -= DT; /* the skid pose stays a moment so it can be seen */ if (tick - h.lastGround <= 3) h.ph = (h.ph || 0) + Math.max(Math.abs(h.vx) / walk, 0.35) * C('runAnimFps') * DT; // run frames follow speed
    if (dir) { h.face = dir; if (h.vx * dir < 0) h.vx += dir * skid * DT; else if (Math.abs(h.vx) < max) h.vx = Math.min(max, Math.abs(h.vx) + (Math.abs(h.vx) < walk ? acc : racc) * DT) * dir; else h.vx = dir * Math.max(max, Math.abs(h.vx) - dec * DT); }
    else { const s = Math.sign(h.vx); h.vx = s * Math.max(0, Math.abs(h.vx) - dec * DT); }
    // jump: buffer + coyote counted in whole ticks
    if (h.ground && h.vy >= 0) h.lastGround = tick;
    if (jHit) h.lastPress = tick;
    const cT = Math.round(C('coyoteTime') * 60), bT = Math.round(C('jumpBuffer') * 60);
    if (L.water) { if (jHit) { h.vy = C('swimStroke'); h.ground = false; h.plat = null; h.lastPress = h.lastGround = NEVER; sfx('swim'); } }   // swimming: every press is a stroke up
    else if (jHit && held.down && h.ground && h.plat) { h.dropT = C('dropThrough'); h.plat = null; h.ground = false; h.lastPress = h.lastGround = NEVER; h.y += 2; }
    else if (tick - h.lastPress <= bT && tick - h.lastGround <= cT) {
      { const k = Math.max(0, Math.min(1, (Math.abs(h.vx) - C('walkSpeed')) / Math.max(1, C('sprintSpeed') - C('walkSpeed')))); h.vy = C('jumpVel') + (C('sprintJumpVel') - C('jumpVel')) * k; } // jump grows with run speed
      if (h.plat) { h.vx += h.plat.vx * C('platInheritX'); if (h.plat.vy < 0) h.vy += h.plat.vy * C('platInheritUp'); }
      h.lastPress = h.lastGround = NEVER; h.ground = false; h.plat = null; sfx('jump', h.big ? 0.85 : 1);
    }
    let gr = L.water ? C('swimGravity') : h.vy > 0 ? C('gravityFall') : C('gravityUp'); if (!L.water && h.vy < 0 && !jHeld) gr *= C('jumpCutMult');
    const fl = L.water && L.flow.find(f => h.x + h.w / 2 >= f.x0 * B && h.x + h.w / 2 < (f.x1 + 1) * B); if (fl) gr += fl.dir > 0 ? C('flowDown') : -C('flowUp');   // currents (2-3)
    const vOld = h.vy; h.vy = Math.min(h.vy + gr * DT, fl && fl.dir > 0 ? C('flowDownMax') : L.water ? C('swimMaxSink') : C('maxFall')); if (fl && fl.dir < 0 && h.vy < -C('flowUpMax')) h.vy = Math.min(-C('flowUpMax'), vOld);
    if (h.ground || jHit) h.glideWait = 0; else if (h.glideWait > 0) h.glideWait -= DT;   // set by a head bump: the press that hit the box is not a glide; a new press is (owner 2026-12-24)
    h.glide = h.cape && h.big && !h.crouch && !h.ground && h.vy > 0 && jHeld && !L.water && !(h.glideWait > 0); if (h.glide) h.vy = Math.min(h.vy, C('glideFall')); // galabeya cape: hold jump to glide
    const dyStep = (vOld + h.vy) / 2 * DT; // half-step: apex matches v^2/2g
    if (h.plat) { h.x += h.plat.dx; h.y += h.plat.dy; }
    const prevBottom = h.y + h.h, wasGround = h.ground;
    h.ground = false; h.hitX = false; h.head = null;
    collideX(h, h.vx * DT, true); if (h.hitX) h.vx = 0;
    collideY(h, dyStep, true);
    if (L.water) swimStep(h, jHit);
    if (L.water && h.y < L.waterTop * B) { h.y = L.waterTop * B; if (h.vy < 0) h.vy = 0; }   // the water's surface
    h.plat = null;
    if (h.dropT > 0) h.dropT -= DT; else if (!h.ground && h.vy >= 0) { const p = landPlat(h, prevBottom); if (p) { h.plat = p; if (!wasGround && !(p.dipT > 0)) p.dipT = C('platDipTime'); } }
    // springs
    for (const s of L.springs) { const top = s.base - 10; if (h.vy >= 0 && h.x + h.w > s.x + 2 && h.x < s.x + 14 && prevBottom <= top + 3 && h.y + h.h >= top) {
      h.y = top - h.h; h.vy = C('springVel') * (jHeld ? C('springHoldBoost') : 1); h.ground = false; h.plat = null; h.lastGround = NEVER; s.t = 0.25; h.chain = 0; h.springAt = tick; sfx('spring'); } }
    if (h.ground && !wasGround && vOld > C('dustFall')) dust(h);
    if (h.ground) { if (!wasGround) h.chain = 0; h.slick = !h.plat && slickUnder(h); }
    // crumble blocks start shaking when stood on
    if (h.ground && !h.plat) { const r = Math.floor((h.y + h.h) / B); for (let cx = Math.floor(h.x / B); cx <= Math.floor((h.x + h.w - 1) / B); cx++) if (L.grid[r] && L.grid[r][cx] === 'C') { const k = cx + ',' + r; if (!L.crumb[k] || L.crumb[k].st === 0) { L.crumb[k] = { st: 1, t: 0 }; sfx('crumble'); } } }
    // head bump
    if (h.head) { h.glideWait = C('glideBumpWait'); const [cx, cy] = h.head; for (const p of L.pots) if (!p.dead && Math.abs(p.x + 8 - (cx * B + 8)) < 14 && Math.abs(p.y + 16 - cy * B) < 5) { if (p.dome) knock(p, p.x + 8 < h.x + h.w / 2 ? -1 : 1); else p.dead = DT; stompScore(h, p); }
      if (L.grid[cy][cx] === 'T' && h.big && !L.water) { breakBrick(cx, cy); }   // no brick breaking under water (owner 2026-12-18)
      else { bumps.push({ x: cx, y: cy, t: 8 }); if (L.grid[cy][cx] === 'Q' && L.fesAt === cx + ',' + cy) { L.grid[cy][cx] = 'U'; L.items.push({ kind: 'fes', x: cx * B, y: cy * B, by: cy * B, rise: 14, vx: 0, vy: 0, t: 0, got: false }); sfx('sprout'); }
      else if (L.grid[cy][cx] === 'Q') { L.grid[cy][cx] = 'U'; addCoin(); runScore += 100; pops.push({ x: cx * B + 4, y: cy * B - 14, t: 24 }); }
      else if (L.grid[cy][cx] === 'M') { L.grid[cy][cx] = 'U'; const pk = L.midKind === 'pack', gal = !pk;   /* the power box always gives its level's power, small or big (owner 2026-12-17); picking it up makes small Hamo big too */ L.items.push(pk ? { kind: 'pack', x: cx * B + 1, y: cy * B, by: cy * B, rise: 16, got: false } : gal ? { kind: 'gal', x: cx * B, y: cy * B, by: cy * B, rise: 18, t: 0, bx: cx * B, got: false } : { kind: 'kosh', x: cx * B + 1, y: cy * B, by: cy * B, rise: 15, vx: 0, vy: 0, got: false }); sfx('sprout'); }
      else if (L.grid[cy][cx] === 'K') { L.grid[cy][cx] = 'U'; L.items.push({ kind: 'kosh', x: cx * B + 1, y: cy * B, by: cy * B, rise: 15, vx: 0, vy: 0, got: false }); sfx('sprout'); } else sfx('bump'); } }
    if (h.flashT > 0) h.flashT -= DT;
    if (h.hurtT > 0) h.hurtT -= DT;
    if (h.inv > 0) h.inv -= DT;
    if (h.x < 0) h.x = 0;
    // coins, checkpoints, goal, falling, time
    itemsStep();
    for (const c of L.coins) if (!c.got && h.x < c.x + 8 && h.x + h.w > c.x && h.y < c.y + 14 && h.y + h.h > c.y) { c.got = true; addCoin(); }
    if (L.bigc && !L.bigc.got && !h.dead) { const b = L.bigc; if (h.x < b.x + 12 && h.x + h.w > b.x - 12 && h.y < b.y + 12 && h.y + h.h > b.y - 12) takeBig(b); }
    if (L.tips) for (const tp of L.tips) if (!tp.shown && h.x >= tp.x * B && h.x < (tp.x + 6) * B) { tp.shown = true; banner = tx('t_' + tp.t); bannerT = C('tipTime'); }   /* level tips, reset in startLevel */
    // the first dirty water he ever meets (once per save, owner 2026-12-23): the warning shows a few tiles before the puddle
    if (!save.waterHint && L.slick.size && !h.dead) { const d = C('waterTipDist') * B; for (const q of L.slick) { const px = q.split(',')[0] * B; if (px > h.x - B && px < h.x + d) { save.waterHint = 1; banner = OPTS.lang ? tx('water') : [tx('water', '', 1), tx('water')];   /* the owner's own words always show; English adds a line under them */ bannerT = C('waterTipTime'); break; } } }
    for (let i = 0; i < L.cps.length; i++) if (i > L.cpReached && (L.cpK ? h.ground && h.y + h.h <= cpRow(i) * B + 2 : h.x >= L.cps[i] * B)) { L.cpReached = i; sfx('cp'); banner = tx('cp'); bannerT = C('cpBanner'); }
    if (L.brideX && !h.dead && (!L.bossO || L.bossO.deadT > 1.1)) { const bw = size(im['gags/bride_npc'])[0]; if (h.x + h.w >= L.brideX - 6 && h.x <= L.brideX + bw + 6) meetBride(h, bw); }
    if (L.goal && L.goal.zip) { const z = L.goal.zip, cx = h.x + h.w / 2, ly = zipY(cx), foot = h.y + h.h;   // the rooftops: touching the clothesline ends the level; at the roof's left edge he hops up to it by himself
      if (!h.dead && cx < z.ax - 4 && ((h.y <= ly + 3 && foot >= ly) || (cx <= L.goal.x * B + 6 && foot <= L.goal.base * B + 2))) zipStart(h); }
    else if (L.goal && L.goal.pole) { const gl = L.goal; if (!h.dead && h.x + h.w >= gl.px - 2 && h.x <= gl.px + 2 && h.y + h.h > gl.top * B && h.y < gl.base * B) poleGrab(h); }
    else if (L.goal && L.water) { const mx = L.goal.x * B + 16, my = L.goal.y * B, near = Math.hypot(h.x + h.w / 2 - mx, h.y + h.h / 2 - my) < C('suckRange');   // the sea: the pipe pulls him in when he comes close to its mouth or touches it
      if (!h.dead && (near || (h.x + h.w >= mx - 17 && h.x <= mx + 17 && h.y + h.h >= my - 1))) suckStart(h); }
    else if (L.goal && h.x + h.w >= L.goal.x * B - 1 && h.x <= L.goal.x * B + 33 && h.y + h.h >= L.goal.y * B - 1 && h.y <= (L.goal.y2 || L.goal.y + 2) * B) finish(); // touching the exit pipe (top or side) clears
    if (h.ground && !h.plat && !h.dead) L.safe = [h.x, h.y];   // last solid ground, for the pit rescue bubble
    if (h.y > worldH + 32 || (L.deadY && h.y + h.h > L.deadY + 4 && !L.grid[L.h - 1][Math.floor((h.x + h.w / 2) / B)])) {   // honey only fills real pits
      if (OPTS.helpPit && L.safe && !h.dead) { [h.x, h.y] = L.safe; h.vx = 0; h.vy = 0; h.inv = Math.max(h.inv, 1.5); sfx('spring'); banner = tx('rescued'); bannerT = 1; }   // HELP: back to the last ground, no life lost
      else die(true); }
  }
  // the koshary box: rises out of its block, then slides like a mushroom (turns at walls, falls into pits)
  function itemsStep() {
    const h = hero;
    for (const it of L.items) {
      if (it.got) continue;
      if (it.kind === 'gal') { galStep(it, h); continue; }
      if (it.kind === 'pack') { packStep(it, h); continue; }
      if (it.kind === 'fes') { fesItem(it, h); continue; }
      if (it.rise > 0) { const d = Math.min(it.rise, 30 * DT); it.y -= d; it.rise -= d; if (it.rise <= 0) it.vx = C('kosharySpeed');   /* always slides forward (playtest: it ran back to the start) */ }
      else { const o = { x: it.x, y: it.y, w: 14, h: 14, vy: 0, ground: false, hitX: false }, pb = o.y + o.h;
        it.vy = Math.min(it.vy + C('objGravity') * DT, C('objMaxFall'));
        collideX(o, it.vx * DT, false); if (o.hitX) it.vx *= -1; collideY(o, it.vy * DT, false);
        if (o.ground) it.vy = 0; else if (it.vy >= 0 && landPlat(o, pb)) it.vy = 0;
        it.x = o.x; it.y = o.y; if (it.y > worldH) { it.got = true; continue; } }
      if (!h.dead && it.rise <= 4 && h.x < it.x + 14 && h.x + h.w > it.x && h.y < it.y + 14 && h.y + h.h > it.y) {
        it.got = true; powerPoints(it, h.big);
        if (!h.big) { setSize(true); sfx('grow'); } say('hamd');
      }
    }
  }

  // the feseekh (owner 2026-12-24): a flopping salted fish that hops along like a star. It is not a power of its own: whatever Hamo
  // has or picks up stays. While it lasts nothing hurts him, enemies he touches are knocked out, and only pits still kill
  // the six recoloured sets are made one picture a frame while the fish comes out of its block, so picking it up never stutters
  const FES_PICS = ['run', 'idle', 'jump', 'skid', 'crouch'].map(a => 'hamo_big_' + a).concat(['run', 'idle', 'jump', 'skid'].map(a => 'hamo_small_' + a), ['runcape_', 'idlecape_', 'jumpcape_', 'glide_'].flatMap(a => [0, 1, 2, 3].map(i => a + i)), 'knot');
  function fesWarm(it) { const keep = tintK; if ((it.w = it.w || 0) < FES_PICS.length * 6) { tintK = 'fes' + it.w % 6; HI('common/' + FES_PICS[Math.floor(it.w / 6)]); it.w++; } tintK = keep; }
  function fesItem(it, h) { fesWarm(it); it.t += DT; if (it.rise <= 0 && (it.st = (it.st || 0) - DT) <= 0) { it.st = 0.22; (L.smell = L.smell || []).push({ x: it.x + 8 + (rnd() - 0.5) * 14, y: it.y + 4, vx: (rnd() - 0.5) * 8, t: 0, life: 0.9, f: false, own: true }); }
    if (it.rise > 0) { const d = Math.min(it.rise, 30 * DT); it.y -= d; it.rise -= d; if (it.rise <= 0) { it.vx = C('fesSpeed'); it.vy = -C('fesBounce') * 0.6; } }
    else { const o = { x: it.x, y: it.y, w: 16, h: 13, vy: 0, ground: false, hitX: false }, pb = o.y + o.h; it.vy = Math.min(it.vy + C('objGravity') * DT, C('objMaxFall')); o.vy = it.vy;
      collideX(o, it.vx * DT, false); if (o.hitX) it.vx *= -1; collideY(o, it.vy * DT, false);
      if (o.ground || (it.vy >= 0 && landPlat(o, pb))) it.vy = -C('fesBounce'); else if (o.vy === 0 && it.vy < 0) it.vy = 0;
      it.x = o.x; it.y = o.y; if (it.y > worldH) { it.got = true; return; } }
    if (!h.dead && it.rise <= 4 && h.x < it.x + 16 && h.x + h.w > it.x && h.y < it.y + 14 && h.y + h.h > it.y) { it.got = true; points(C(h.fes > 0 ? 'repeatScore' : 'powerScore'), it.x, it.y - 10); h.fes = C('fesTime'); sfx('fes'); } }
  function fesHit(h, x, y) { const pts = C('fesScore'); runScore += pts; pops.push({ x, y: y - 10, t: 30, txt: String(pts) }); spark(x + 8, y + 8); sfx('stomp'); }
  function fesStep(h) { const was = h.fes; h.fes = Math.max(0, h.fes - DT); if (h.fes < C('fesWarn') && Math.ceil(h.fes * 2) !== Math.ceil(was * 2)) sfx('select');
    if (state !== 'level') return; if (!h.fes) { sfx('shrink'); return; }
    const on = (q, w, t, b) => h.x < q.x + w && h.x + h.w > q.x + 2 && h.y < q.y + b && h.y + h.h > q.y + t;
    for (const p of L.pots) if (!p.dead && on(p, 14, 2, 16)) { knock(p, p.x + 8 < h.x + h.w / 2 ? -1 : 1); fesHit(h, p.x, p.y); }
    for (const j of L.jel.concat(L.fish)) if (!j.dead && on(j, 14, 2, 20)) { j.dead = DT; j.vy = 0; fesHit(h, j.x, j.y); } }
  // the smell: slow green wisps around him. The rainbow: he is drawn on a small layer of his own, tinted there, with his shape in rainbow light behind
  function smellStep() { const h = hero; L.smell = (L.smell || []).filter(s => (s.t += DT) < s.life); for (const s of L.smell) { s.x += (s.vx + (h.fes > 0 && !h.dead && !s.own ? h.vx * 0.85 : 0)) * DT; s.y += (h.fes > 0 && !h.dead && !s.own && !h.ground ? h.vy * 0.7 : 0) * DT - 9 * DT; }   // it stays around him
    if (h.fes > 0 && !h.dead && (L.smellT = (L.smellT || 0) - DT) <= 0) { L.smellT = 0.11; L.smell.push({ x: h.x + h.w / 2 + (rnd() - 0.5) * 26, y: h.y + h.h * (0.1 + rnd() * 0.85), vx: (rnd() - 0.5) * 12, t: 0, life: 0.9 + rnd() * 0.6, f: rnd() < 0.3 }); } }
  function drawSmell(front) { for (const s of L.smell || []) { if (s.f !== front) continue; const k = s.t / s.life, img = V('common/smoke_' + (k < 0.2 ? 's' : k < 0.6 ? 'm' : 'l'), 'stink'); if (!img || !img.width) continue; const [w, h] = size(img);
    g.globalAlpha = C('fesSmell') * (front ? 0.6 : 1) * Math.sin(Math.min(1, k * 1.1 + 0.08) * Math.PI); D(img, s.x - w / 2 - cam, s.y - h / 2); } g.globalAlpha = 1; }
  // retro (owner 2026-12-24: "less modern and more retro"): like an NES star, his flat colours jump from palette to palette (TF.fes0-5 in art.js) and a hard
  // one-pixel edge in the palette's bright colour goes round him. No blur, no gradient. Near the end his own colours flash in between
  const FES_EDGE = ['#f83800', '#fca044', '#f8d800', '#58d854', '#3cbcfc', '#d878f8'], GW = 104, GH = 84, glowA = document.createElement('canvas'), glowB = document.createElement('canvas');
  function drawGlowing(h, draw) { const n = Math.floor(tick / C('fesCycle') / (OPTS.flash ? 4 : 1)), own = h.fes < C('fesWarn') && n % 2, keep = tintK; if (own) { draw(); return; }
    const p = n % 6, main = g, ox = sp(h.x + h.w / 2 - cam) - GW / 2, oy = sp(h.y + h.h) - GH + 12, a = glowA.getContext('2d'), b = glowB.getContext('2d');
    for (const c of [glowA, glowB]) if (c.width !== GW * S) { c.width = GW * S; c.height = GH * S; }
    a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, glowA.width, glowA.height); a.setTransform(S, 0, 0, S, -ox * S, -oy * S); a.imageSmoothingEnabled = false; tintK = 'fes' + p; g = R.g = a; draw(); g = R.g = main; tintK = keep;
    b.globalCompositeOperation = 'copy'; b.drawImage(glowA, 0, 0); b.globalCompositeOperation = 'source-in'; b.fillStyle = FES_EDGE[p]; b.fillRect(0, 0, glowB.width, glowB.height);
    for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(glowB, ox + x, oy + y, GW, GH); g.drawImage(glowA, ox, oy, GW, GH); }

  // the galabeya: rises out of its block, then drifts down like a feather (slow fall, swaying side to side, tilting),
  // passes through the floor and out of the level, so a missed galabeya is lost. Touch it: cape on (and big if small)
  function galStep(it, h) {
    it.t += DT;
    if (it.rise > 0) { const d = Math.min(it.rise, 40 * DT); it.y -= d; it.rise -= d; if (it.rise <= 0) it.t = 0; }
    else { it.x = it.bx + Math.sin(it.t * C('featherSwaySpeed')) * C('featherSway'); it.y += C('featherFall') * DT; // passes through floors: miss it and it is gone
      if (it.y > worldH + 8) { it.got = true; return; } }
    if (!h.dead && it.rise <= 4 && h.x < it.x + 16 && h.x + h.w > it.x && h.y < it.y + 14 && h.y + h.h > it.y - 2) {
      it.got = true; powerPoints(it, h.big && h.cape);
      if (!h.big) setSize(true); h.cape = true; h.fire = false; h.flashT = 0.6; sfx('grow');   /* swaps with the pack */
      if (!save.glideHint) { save.glideHint = 1; banner = tx('glide'); bannerT = 2.2; } }   // one-time hint (playtest 2026-12-16)
  }
  // the cigarette pack (owner 2026-12-16): rises out of its block and stays on top of it, like a fire flower. Touch it:
  // big Hamo with the big cigarette, which throws bouncing fireballs (طفية السجارة) with B / run. It swaps with the
  // galabeya: taking one drops the other. One hit makes him small.
  function packStep(it, h) {
    if (it.rise > 0) { const d = Math.min(it.rise, 30 * DT); it.y -= d; it.rise -= d; }
    if (!h.dead && it.rise <= 4 && h.x < it.x + 14 && h.x + h.w > it.x && h.y < it.y + 16 && h.y + h.h > it.y) {
      it.got = true; powerPoints(it, h.big && h.fire);
      if (!h.big) setSize(true); h.cape = false; h.fire = true; h.flashT = 0.6; sfx('grow'); puff(h, 3);
      if (!save.fireHint) { save.fireHint = 1; banner = tx('fire'); bannerT = 2.2; } }
  }
  // the cigarette tip in game px from Hamo's feet centre (measured on the owner's big frames: ember at +15, -48 art px)
  // where Hamo's lips are in each of the owner's big frames: the ember of his own cigarette, in art px from the frame's
  // anchor (measured from the sheets: idle/run/jump ember at +15, skid at -15 because that sheet faces left), and the
  // stick is 7 art px long. The big cigarette starts at his lips and points out, the same way his own one does.
  const CIGT = { idle: [-48, -48, -48, -48, -48, -48, -49, -49, -49, -49, -49, -49, -49, -49, -48, -48], run: [-48, -48, -47, -47, -48, -49, -49, -50, -50, -49, -48, -48, -47, -47, -48, -49, -49, -50, -50, -49], skid: [-47], jump: [-50], crouch: Array.from({ length: 16 }, (_, i) => i > 5 && i < 14 ? -19 : -18), swimstart: [-50, -51, -51, -51, -51, -51, -51, -51], swimfloat: [-51, -51, -52, -52, -52, -51, -51, -51], swim: [-51, -51, -51, -51, -50, -50, -50, -50, -50, -49, -49, -49, -49, -49, -49, -48, -48, -48, -48, -48, -48, -48, -48, -48, -48, -49, -49, -49, -49, -49, -49, -50, -50, -50, -50, -50, -51, -51, -51, -51, -51, -51] };
  function cigPos(h) { const [an, fi] = heroAnim(h), face = an === 'skid' ? h.face : h.face, tx = an === 'skid' ? -15 : 15, ys = CIGT[an] || CIGT.idle, ty = ys[fi % ys.length];
    const flip = (face < 0 ? -1 : 1) !== (an === 'skid' && HAMO.big.skidFacesLeft ? -1 : 1), sx = flip ? -1 : 1, lip = tx - Math.sign(tx) * 7;
    return { x: h.x + h.w / 2 + sx * lip / 2, y: h.y + h.h + ty / 2, dir: sx * Math.sign(tx) }; }
  const CIG_LEN = 11.5, CIG_IN = 1, CIG_TOP = -1, CIG_DROP = 1;   // game px, measured on the owner's mock-up 2026-12-17: 11.5 long, 3 thick, filter 1 px past the mustache end, covering his own cigarette, lit end 1 px lower
  const tipOf = h => { const c = cigPos(h); return [c.x + c.dir * (CIG_LEN - CIG_IN), c.y + CIG_TOP + 1.5 + CIG_DROP]; };
  function puff(h, n) { const [tx, ty] = tipOf(h); for (let i = 0; i < n * C('smokePuffs'); i++) L.smoke.push({ x: tx + h.face * 2 + (rnd() - 0.5) * 6, y: ty - 2 - i * 2, vx: h.face * 6 + (rnd() - 0.5) * 10, t: 0, life: 1.4 + rnd() * 0.6 }); }
  function throwFire(h) { if (L.fire.length >= C('fireMax')) return; const [tx, ty] = tipOf(h);
    L.fire.push({ x: tx - 4, y: ty - 4, w: 8, h: 8, vx: h.face * C('fireSpeed'), vy: 60, t: 0 }); sfx('fire'); puff(h, 2); }
  function spark(x, y) { L.sparks.push({ x, y, t: 0 }); }
  /** Three puffs of dust at Hamo's feet. */
  function dust(h) { if (L.water) return; for (const d of [-1, 0, 1]) L.dust.push({ x: h.x + h.w / 2 + d * 5, y: h.y + h.h - 2, vx: d * 26, t: 0 }); }
  function drawDust() { const i = V('common/smoke_s', 'dust'), [w, h] = size(i); for (const d of L.dust) { g.globalAlpha = 0.7 * (1 - d.t / 0.35); D(i, d.x - w / 2 - cam, d.y - h / 2); } g.globalAlpha = 1; }
  const thump = x => { if (Math.abs(x - hero.x) < W * 0.6) quakeT = Math.max(quakeT, C('shakeTime')); };   // something heavy landed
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
        if (p.dome) knock(p, Math.sign(f.vx) || 1); else p.dead = DT; f.dead = true; runScore += C('firePotScore'); pops.push({ x: p.x, y: p.y - 10, t: 24, txt: String(C('firePotScore')) }); spark(p.x + 8, p.y + 8); sfx('stomp'); break; }
      if (!f.dead) for (const j of L.jel.concat(L.fish)) if (!j.dead && f.x < j.x + 14 && f.x + f.w > j.x + 2 && f.y < j.y + 20 && f.y + f.h > j.y + 2) {
        j.dead = DT; j.vy = 0; f.dead = true; runScore += C('firePotScore'); pops.push({ x: j.x, y: j.y - 10, t: 24, txt: String(C('firePotScore')) }); spark(j.x + 8, j.y + 8); sfx('stomp'); break; }
      const b = L.bossO; if (!f.dead && b && b.active && !b.deadT && f.x < b.x + b.w && f.x + f.w > b.x && f.y < b.y + b.h && f.y + f.h > b.y) {
        f.dead = true; spark(f.x + 4, f.y + 4); sfx('bump'); b.fireHits = (b.fireHits || 0) + 1; if (b.fireHits >= C('fireBossHits') && b.inv <= 0) { b.fireHits = 0; bossDamage(b); } } }
    L.fire = L.fire.filter(f => !f.dead);
    for (const s of L.smoke) { s.t += DT; s.x += s.vx * DT; s.y -= 14 * DT; } L.smoke = L.smoke.filter(s => s.t < s.life);
    for (const d of L.dust) { d.t += DT; d.x += d.vx * DT; d.y -= 10 * DT; } L.dust = L.dust.filter(d => d.t < 0.35); for (const s of L.sparks) s.t += DT; L.sparks = L.sparks.filter(s => s.t < 0.25);
  }
  function drawSmoke() {   // behind Hamo, so his own puffs never cover his face
    for (const s of L.smoke) { const k = s.t / s.life, img = im['common/smoke_' + (k < 0.15 ? 's' : k < 0.5 ? 'm' : 'l')]; if (!img || !img.width) continue; const [w, h] = size(img);
      g.globalAlpha = Math.max(0, C('smokeAlpha') * (1 - k * k));   /* thick: stays dense, fades late */ D(img, s.x - w / 2 - cam, s.y - h / 2); } g.globalAlpha = 1; }
  function drawFire() {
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
      else if (it.kind === 'fes') { const img = im['common/feseekh'], [w, fh] = size(img); g.translate(sp(it.x + 8 - cam), sp(it.y + 7));
        const R0 = 17 + Math.sin(it.t * 6) * 2, q = g.createRadialGradient(0, 0, 3, 0, 0, R0); q.addColorStop(0, 'rgba(255,250,190,0.75)'); q.addColorStop(0.5, 'rgba(255,240,140,0.3)'); q.addColorStop(1, 'rgba(255,240,140,0)'); g.fillStyle = q; g.fillRect(-R0, -R0, R0 * 2, R0 * 2);   // a soft light so he sees it on any background
        if (it.vx < 0) g.scale(-1, 1); g.rotate(it.rise > 0 ? 0 : Math.sin(it.t * 14) * 0.28); D(img, -w / 2, -fh / 2); }
      else if (it.kind === 'pack') { const img = im['common/pack_item'], [w, ph] = size(img); D(img, it.x + 7 - w / 2 - cam, it.y + 16 - ph); }
      else { const img = im['common/koshary_box']; D(img, it.x + 7 - 9.5 - cam, it.y + 14 - 25); }
      g.restore(); }
  }

  // ------------------------------------------------------------------ pots, boss, crumbles
  const CHAIN = [100, 200, 400, 800, 1000, 2000, 4000, 8000];
  const DOME_CHAIN = [500, 800, 1000, 2000, 4000, 5000, 8000];   // enemies hit one after another by a sliding dome (owner 2026-12-23)
  // goal pole points by grab height (fraction of the pole, bottom -> top); the very top pays 5000
  const POLE_PTS = [[0.95, 5000], [0.7, 2000], [0.45, 800], [0.2, 400], [0, 100]];
  // the goal street-sign pole: as tall as poleTiles, or up to just under whatever is above it (a ceiling)
  function setupPole(gl) { let free = 0; for (let r = gl.base - 1; r >= 0 && !L.grid[r][gl.x] && free < 20; r--) free++;
    gl.top = Math.max(3, gl.base - Math.max(4, Math.min(C('poleTiles'), free - 1))); /* never under the HUD at the top of the world */ gl.px = gl.x * B + 8; gl.signY = gl.top * B + 7; gl.got = 0; }
  function poleGrab(h) { const gl = L.goal, span = (gl.base - gl.top) * B, f = Math.max(0, Math.min(1, (gl.base * B - h.y) / span));   // measured where his hands grab (top of Hamo)
    const pts = POLE_PTS.find(p => f >= p[0])[1]; gl.got = pts; runScore += pts; pops.push({ x: gl.px + 4, y: Math.round(h.y), t: 30, txt: String(pts) });
    h.vx = 0; h.vy = 0; h.face = 1; h.glide = false; h.x = gl.px - 2 - h.w; sfx('cp'); banner = ''; bannerT = 0; setState('pole'); }
  // Hamo reaches the bride: he stops beside her, she says her line, then the stage is clear (state 'bride' in update)
  function meetBride(h, bw) { const left = h.x + h.w / 2 < L.brideX + bw / 2, pts = C('brideScore'); L.meetX = left ? L.brideX - 8 - h.w : L.brideX + bw + 8; h.vx = 0; h.glide = false; h.face = left ? 1 : -1;
    runScore += pts; pops.push({ x: h.x, y: Math.round(h.y) - 8, t: 30, txt: String(pts) }); say('qesma', L.brideX + bw / 2, L.GY * B - size(im['gags/bride_npc'])[1] - 1, C('brideTalk')); sfx('cp'); banner = ''; bannerT = 0; setState('bride'); }
  // ---- level endings (owner 2026-12-23): one per level type, then the same finish everywhere: a circle closes, the score card counts the time
  const finish = () => { banner = ''; bannerT = 0; setState('iris'); sfx('done'); };
  // metro: the train rolls in behind the platform edge from the left, he steps in, the doors close and it leaves to the right.
  // street levels: after the sign pole a microbus reverses in, Hamo walks to its door and hops in, and it drives off to the right
  const BUS = { w: 108, h: 52, door: 60.5, wheels: [22.25, 88.25], wheelY: 44 };   // game px, measured on the picture
  const TRAIN = { w: 507, door: 381.5, drop: 4.5, light: 500 };   // the front carriage; drop = its underframe, hidden behind the platform edge
  function rideStart() { const gl = L.goal, sw = size(im[L.sign || 'common/sign_' + L.id])[0], base = { v: 0, st: 'in', t: 0, open: false, inside: false, roll: 0 }; hero.vx = 0; hero.face = 1;
    if (L.theme === 'metro') { const from = L.w * B - W - TRAIN.w - 12; L.ride = { ...base, kind: 'metro', x: from, from, stop: gl.px + sw + 34 - TRAIN.door, door: TRAIN.door }; sfx('rumble'); }
    else L.ride = { ...base, kind: 'bus', x: L.w * B + 4, from: L.w * B + 4, stop: gl.px + sw + 8, door: BUS.door };
    setState('ride'); }
  // sewers: after the sign pole a cutscene (owner 2026-12-24): the manhole slides open, light beams down, Hamo walks to the ladder and climbs out
  function setupLadder(gl) { gl.lx = gl.px + 80; gl.open = 0; const end = L.w * B - W;
    L.wallX = 375 - (end * 0.5 + gl.lx - end);   // slides the wall picture so that none of its signs is behind the pole or the ladder
    if (L.props) L.props = L.props.filter(([x, , k]) => { const w = size(L.img[k])[0]; return x * B + w < gl.lx - 22 || x * B > gl.lx + 22; }); }
  function ladderStart() { L.ride = { kind: 'ladder', st: 'walk', t: 0, up: 0 }; hero.vx = 0; hero.face = 1; sfx('lid'); setState('ride'); }
  function ladderStep() { const r = L.ride, h = hero, gl = L.goal; r.t += DT; gl.open = Math.min(1, r.t / C('lidTime'));
    if (r.st === 'walk') { const far = gl.lx - h.w / 2 - h.x; h.y = gl.base * B - h.h; h.lastGround = tick; h.ground = true; h.vx = C('busWalk'); h.ph = (h.ph || 0) + 0.35 * C('runAnimFps') * DT; h.x += Math.min(far, h.vx * DT); if (far <= 1) { h.vx = 0; r.st = 'climb'; h.pose = 'climb1'; } }
    else { const d = C('ladderClimb') * DT, n = C('climbStep'); h.y -= d; if (Math.floor((r.up + d) / n) !== Math.floor(r.up / n)) sfx('rung'); r.up += d; h.pose = Math.floor(r.up / n) % 2 ? 'climb2' : 'climb1'; }   // the owner's two climbing frames, seen from behind
    if (h.y + h.h < 6 || (stT > 0.3 && hit.jump)) finish(); }
  function drawLadder() { const gl = L.goal; if (!gl || !gl.lx) return; const x = sp(gl.lx - cam); if (x < -40 || x > W + 40) return; const I = k => im['sewer/' + k], ch = (L.ceil || 2) * B, [sw, sh] = size(I('shaft')), [lw, lh] = size(I('ladder')), [cw] = size(I('lid')), half = 16.5, k = gl.open;
    g.save(); g.beginPath(); g.rect(x - half, 0, half * 2, ch); g.clip(); g.fillStyle = '#04100f'; g.fillRect(x - half, 0, half * 2, ch); g.restore();
    for (let y = gl.base * B - lh; y > -lh; y -= lh) D(I('ladder'), x - lw / 2, y);
    g.save(); g.beginPath(); g.rect(x - half, 0, half * 2, ch); g.clip(); D(I('lid'), x - cw / 2 + sp(k * (half * 2 + 4)), 7); g.restore();
    D(I('shaft'), x - sw / 2, ch - sh + 1.5); }
  // the light (behind Hamo, so his colours stay): thin rays through the holes of the shut lid, a beam straight down from the street once it is open
  function drawDaylight() { const gl = L.goal; if (!gl || !gl.lx) return; const x = gl.lx - cam; if (x < -90 || x > W + 90) return; const k = gl.open, y0 = (L.ceil || 2) * B, y1 = gl.base * B, h2 = 16.5, ray = (a, b, c, d, v) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, 'rgba(255,244,205,' + v + ')'); q.addColorStop(1, 'rgba(255,236,180,' + v * 0.3 + ')'); g.fillStyle = q; g.beginPath(); g.moveTo(a, y0); g.lineTo(b, y0); g.lineTo(d, y1); g.lineTo(c, y1); g.closePath(); g.fill(); };
    g.save(); g.globalCompositeOperation = 'lighter'; for (const o of [-7, 6]) ray(x + o - 1, x + o + 1, x + o * 2.2 - 3, x + o * 2.2 + 3, 0.2 * (1 - k));
    if (k > 0) { const q = g.createLinearGradient(0, 0, 0, y0); q.addColorStop(0, 'rgba(255,248,220,0.95)'); q.addColorStop(1, 'rgba(255,244,205,0.62)'); g.fillStyle = q; g.fillRect(x - h2, 0, h2 * 2 * k, y0);
      ray(x - h2, x - h2 + h2 * 2 * k, x - h2 - 20 * k, x - h2 + (h2 * 2 + 20) * k, 0.42); ray(x - 10, x - 10 + 20 * k, x - 10 - 8 * k, x - 10 + 28 * k, 0.2); } g.restore(); }
  // the sea (2-3): the pipe sucks him in: he is pulled in an arc over its mouth, spinning faster and faster, slips in feet first, and it gulps up a burst of bubbles
  function suckStart(h) { L.ride = { kind: 'suck', st: 'pull', t: 0, x0: h.x + h.w / 2, y0: h.y + h.h / 2, turn: 0, v: 0, gulp: 0 }; h.vx = 0; h.vy = 0; h.inv = 0; h.flashT = 0; h.hurtT = 0; h.ground = false; h.plat = null; h.lastGround = -99; h.swM = 'float'; h.swT = 0; points(C('suckScore'), h.x + h.w + 4, h.y - 8); sfx('suck'); banner = ''; bannerT = 0; setState('ride'); }
  function suckStep() { const r = L.ride, h = hero, mx = L.goal.x * B + 16, my = L.goal.y * B; r.t += DT; h.lastGround = -99; h.swT += DT;
    if (r.st !== 'in' && (r.turn -= DT) <= 0) { h.face = -h.face; r.turn = r.st === 'pull' ? Math.max(0.06, 0.2 - r.t * 0.18) : 0.06; }
    if (r.st === 'pull') { const k = Math.min(1, r.t / C('suckTime')), e = k * k * (3 - 2 * k), ty = my - h.h / 2 - 5, cy = Math.min(r.y0, ty) - 12, q = 1 - e;   // up and over, never through the pipe's side
      h.x = q * q * r.x0 + 2 * q * e * (r.x0 + (mx - r.x0) * 0.35) + e * e * mx - h.w / 2; h.y = q * q * r.y0 + 2 * q * e * cy + e * e * ty - h.h / 2; if (k >= 1) { r.st = 'sink'; r.t = 0; } }
    else if (r.st === 'sink') { r.v += 520 * DT; h.x = mx - h.w / 2; h.y += r.v * DT; if (h.y > my + 16) { h.y = my + 16; r.st = 'in'; r.t = 0; r.gulp = tick; sfx('gulp'); } }
    else if (r.t > 0.55) { finish(); return; }
    if (stT > 0.3 && hit.jump) { h.x = mx - h.w / 2; h.y = my + 16; r.st = 'in'; finish(); } }
  // bubbles always drift into the mouth, so the way out shows; more and faster while it pulls; a burst flies up after the gulp
  function drawSuck() { if (!L.water || !L.goal) return; const mx = L.goal.x * B + 16, my = L.goal.y * B + 2, r = L.ride && L.ride.kind === 'suck' ? L.ride : null; if (mx - cam < -80 || mx - cam > W + 80) return;
    const put = (s, x, y, a) => { const i = im['alex/r4/bub_' + s]; if (!i || !i.width) return; const [w, ih] = size(i); g.globalAlpha = Math.max(0, Math.min(1, a)); D(i, sp(x - cam - w / 2), sp(y - ih / 2)); g.globalAlpha = 1; };
    if (!r || r.st !== 'in') for (let n = r ? 18 : 8, i = 0; i < n; i++) { const p = (tick / (r ? 34 : 110) + i * 0.377) % 1, e = 1 - p * p, a = -Math.PI / 2 + Math.sin(i * 12.9) * 1.1 + (e - 0.5) * (r ? 0.9 : 0.35), d = e * (r ? 58 : 44); put(p > 0.75 || i % 3 === 1 ? 's' : i % 4 ? 'm' : 'l', mx + Math.cos(a) * d, my + Math.sin(a) * d, p * 5 * (r ? 1 : 0.85)); }
    if (r && r.gulp) { const q = (tick - r.gulp) / 60; for (let i = 0; i < 16; i++) { const sx = Math.sin(i * 7.3), v = 70 + (i * 37 % 60), t = q - (i % 4) * 0.05; if (t > 0) put(['l', 'm', 's'][i % 3], mx + sx * 10 + sx * 34 * (1 - Math.exp(-3 * t)) + Math.sin(t * 7 + i) * 2, my - v * t, 1.6 - t * 1.3); } } }
  // rooftops: Hamo grabs the clothesline by the hand he raises in his jump picture, slides to the next building and knocks the washing off on the way
  const HANG = { small: [18, 4], big: [34, 6.5] };   // his feet below the line and his hand in front of his middle, game px, measured on the jump pictures
  const WASH = [[0, 172], [2, 136], [4, 98], [1, 60], [5, 26], [3, -8], [0, -44]];   // which piece hangs where (x)
  const zipY = x => { const z = L.goal.zip, r = L.ride, u = (z.ax - x) / (z.ax - z.bx), y = z.ay + (z.by - z.ay) * u + 28 * u * (1 - u);   // the rope sags a little, and more where he hangs
    if (!r || r.kind !== 'zip' || r.st === 'drop' || r.st === 'land') return y; return y + 4 * (x > r.hx ? (z.ax - x) / Math.max(1, z.ax - r.hx) : (x - z.bx) / Math.max(1, r.hx - z.bx)); };
  function zipStart(h) { const [, off] = HANG[h.big ? 'big' : 'small'], z = L.goal.zip; L.ride = { kind: 'zip', st: 'grab', t: 0, v: 0, hx: Math.min(z.ax - 16, h.x + h.w / 2 - off), x0: h.x, y0: h.y, wash: WASH.map(([k, x]) => ({ k, x, y: 0, vx: 0, vy: 0, off: false })) };
    h.vx = 0; h.vy = 0; h.face = -1; h.glide = false; h.skid = false; h.skidT = 0; h.lastGround = -99; h.ground = false; points(C('zipScore'), h.x, h.y - 8); sfx('cp'); banner = ''; bannerT = 0; setState('ride'); }
  const washFly = r => { for (const c of r.wash) if (c.off) { c.vy = Math.min(46, c.vy + 190 * DT); c.vx *= 0.985; c.x += c.vx * DT; c.y += c.vy * DT; } };
  function zipStep() { const r = L.ride, h = hero, z = L.goal.zip, [hang, off] = HANG[h.big ? 'big' : 'small'], hold = () => { h.x = r.hx + off - h.w / 2; h.y = zipY(r.hx) + hang - h.h; }; r.t += DT;
    if (r.st === 'grab') { const k = Math.min(1, r.t / 0.18); hold(); h.x = r.x0 + (h.x - r.x0) * k; h.y = r.y0 + (h.y - r.y0) * k; if (k >= 1) { r.st = 'slide'; r.t = 0; sfx('zip'); } }
    else if (r.st === 'slide') { r.v = Math.min(C('zipSpeed'), r.v + C('zipAccel') * DT); r.hx -= r.v * DT; h.vx = -r.v; hold(); if (r.hx <= z.bx + 34) { r.st = 'drop'; h.vy = 0; } }
    else if (r.st === 'drop') { h.vx *= 0.95; h.x += h.vx * DT; h.vy += 900 * DT; h.y += h.vy * DT; if (h.y + h.h >= z.roof) { h.y = z.roof - h.h; h.vx = 0; h.vy = 0; h.ground = true; r.st = 'land'; r.t = 0; sfx('stomp'); } }
    else { h.lastGround = tick; if (r.t > 0.3) { finish(); return; } }
    for (const c of r.wash) { if (!c.off && r.st === 'slide' && r.hx < c.x + 9) { c.off = true; c.y = zipY(c.x); c.vx = -r.v * 0.75 - 20; c.vy = -95; sfx('swish'); }
    }
    washFly(r); if (stT > 0.3 && hit.jump) finish(); }
  // the posts, the rope and the washing. The washing sways a little on the line and flaps away when Hamo knocks it off
  function drawZip() { const z = L.goal && L.goal.zip; if (!z || camY > z.roof + 60) return; const I = k => im['roofs/' + k], post = I('line_post'), [pw, ph] = size(post), foot = L.goal.base * B, X = x => sp(x - cam);
    const prop = (k, x, y) => { const i = I(k), [w, h] = size(i); if (x - cam < W && x + w > cam) D(i, X(x), y - h + 0.5); };
    prop('dish', 316, foot); if (cam < 0) { prop('loft', z.left + 6, z.roof); prop('tank', z.left + 52, z.roof); D(post, X(z.bx - 7.5), z.roof - ph + 0.5); }
    g.save(); g.translate(X(z.ax + 7.5), foot - ph + 0.5); g.scale(-1, 1); D(post, 0, 0); g.restore();
    const r = L.ride && L.ride.kind === 'zip' ? L.ride : null, wash = r ? r.wash : WASH.map(([k, x]) => ({ k, x }));
    for (const [c, w, dy] of [['#3a2a2c', 1.5, 0.25], ['#e9e2cf', 0.75, 0]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let x = z.ax; x >= z.bx; x -= 4) { const q = x > z.ax - 0.1 ? 'moveTo' : 'lineTo'; g[q](x - cam, zipY(x) + dy); } g.stroke(); }
    for (const c of wash) { const i = I((c.off ? 'fly_' : 'wash_') + c.k), [w] = size(i), x = X(c.x - w / 2); if (x > W || x + w < 0) continue;
      if (c.off) D(i, x, sp(c.y + Math.sin(tick / 5 + c.k) * 1.5)); else { const a = Math.round(Math.sin(tick / 38 + c.k * 1.7) * 3) * 0.02; g.save(); g.translate(X(c.x), sp(zipY(c.x) - 1.5)); g.transform(1, 0, a, 1, 0, 0); D(i, -w / 2, 0); g.restore(); } } }
  function rideStep() { if (L.ride.kind === 'zip') { zipStep(); return; } if (L.ride.kind === 'ladder') { ladderStep(); return; } if (L.ride.kind === 'suck') { suckStep(); return; } const r = L.ride, h = hero, x0 = r.x, foot = L.goal.base * B, tr = r.kind === 'metro', every = s => Math.floor((r.t - DT) / s) !== Math.floor(r.t / s); r.t += DT; const go = st => { r.st = st; r.t = 0; };
    if (r.st === 'in') { const k = Math.min(1, r.t / C(tr ? 'trainIn' : 'busIn')), e = 1 - (1 - k) * (1 - k); r.x = r.from + (r.stop - r.from) * e; if (every(tr ? 0.4 : 0.32) && k < (tr ? 0.7 : 0.95)) sfx(tr ? 'rumble' : 'beep'); if (tr && k >= 0.7 && !r.braked) { r.braked = true; sfx('brake'); } if (k >= 1) { r.open = true; sfx(tr ? 'chime' : 'door'); go('board'); } }
    else if (r.st === 'board') { if (r.inside && r.t > 0.12) { r.open = false; sfx('door'); go('shut'); } }
    else if (r.st === 'shut') { if (r.t > 0.22) { sfx(tr ? 'rumble' : 'engine'); go('off'); } }
    else { r.v += C(tr ? 'trainAccel' : 'busAccel') * DT; r.x += r.v * DT; if (tr && every(0.4)) sfx('rumble'); if (tr ? r.x + r.door > L.w * B + 60 : r.x > L.w * B + 6) { finish(); return; } }
    r.roll += (r.x - x0) / 7.6;
    if (!r.inside) { const door = r.stop + r.door - h.w / 2;   // he lets go of the pole, walks past the sign and waits for the door
      if (tr && r.hop) { r.hop += DT; h.lastGround = tick; if (r.hop > 0.45) { r.inside = true; r.t = 0; } }   // stands in the doorway until the doors close on him
      else if (r.hop) { r.hop += DT; const k = Math.min(1, r.hop / 0.24); h.y = foot - h.h - Math.sin(k * Math.PI * 0.75) * 11; if (k >= 1) { r.inside = true; r.t = 0; } }
      else { h.y = foot - h.h; h.lastGround = tick; h.ground = true; const far = door - h.x; if (far > 1) { h.vx = C('busWalk'); h.x += Math.min(far, h.vx * DT); } else { h.vx = 0; if (r.open) { r.hop = DT; if (!tr) { h.lastGround = -99; sfx('jump'); } } } } }
    if (stT > 0.3 && hit.jump) { r.inside = true; finish(); } }
  function drawTrain() { const r = L.ride; if (!r || r.kind !== 'metro') return; const I = L.img, foot = L.goal.base * B + TRAIN.drop, pic = r.open ? I.train_open : I.train_shut, x = sp(r.x - cam), jolt = Math.abs(r.x - r.stop) > 1 && Math.floor(r.x / 40) % 5 === 0 ? 0.25 : 0;
    const [mw, mh] = size(I.train_mid); if (x > 0) D(I.train_mid, x - mw + 1, sp(foot - mh + jolt)); if (x < W) D(pic, x, sp(foot - size(pic)[1] + jolt));
    const hx = x + TRAIN.light, hy = foot - 12; if (hx > -60 && hx < W + 60) { const q = g.createRadialGradient(hx, hy, 1, hx, hy, 46); q.addColorStop(0, 'rgba(255,240,190,0.7)'); q.addColorStop(0.25, 'rgba(255,230,160,0.25)'); q.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = q; g.fillRect(hx - 46, hy - 46, 92, 92); } }
  function drawRide() { const r = L.ride; if (!r || r.kind !== 'bus') return; const I = L.img, foot = L.goal.base * B, bob = r.st === 'off' ? Math.sin(r.x / 6) * 0.5 : r.st === 'board' && r.inside ? 1 : tick % 8 < 4 ? 0.25 : 0, x = sp(r.x - cam), y = foot - BUS.h + bob; if (x > W) return;
    g.fillStyle = 'rgba(20,10,10,0.28)'; g.fillRect(x + 6, foot - 1, BUS.w - 12, 2.5); D(r.open ? I.bus_open : I.bus_shut, x, sp(y));
    const [ww, wh] = size(I.bus_wheel); for (const wx of BUS.wheels) { g.save(); g.translate(x + wx, foot - wh / 2); g.rotate(Math.round(r.roll / (Math.PI / 4)) * Math.PI / 4); D(I.bus_wheel, -ww / 2, -wh / 2); g.restore(); }
    if (L.look === 'night' || L.look === 'dusk') { const hx = x + BUS.w - 3, hy = y + 31, q = g.createRadialGradient(hx, hy, 1, hx, hy, 34); q.addColorStop(0, 'rgba(255,236,170,0.75)'); q.addColorStop(0.25, 'rgba(255,226,150,0.28)'); q.addColorStop(1, 'rgba(255,220,140,0)'); g.fillStyle = q; g.fillRect(hx - 34, hy - 34, 68, 68); } }
  // the closing circle, centred on Hamo (or on the microbus he left in)
  function drawIris() { const k = Math.min(1, stT / C('irisTime')), r = L.ride, cx = Math.max(30, Math.min(W - 30, (r && r.inside ? r.x + (r.kind === 'metro' ? r.door : BUS.w / 2) : hero.x + hero.w / 2) - cam)), cy = Math.max(40, Math.min(VH - 20, (r && r.inside ? L.goal.base * B - 26 : hero.y + hero.h / 2) + OY - camY)), R0 = Math.hypot(Math.max(cx, W - cx), Math.max(cy, VH - cy));
    g.fillStyle = '#0a0e1e'; g.beginPath(); g.rect(0, 0, W, VH); g.arc(cx, cy, Math.max(0, R0 * (1 - k)), 0, Math.PI * 2, true); g.fill(); }
  function stompScore(h, p) { h.chain++; if (h.chain === 5) once('allah'); if (h.chain > CHAIN.length) { save.lives++; sfx('oneup'); banner = tx('up1'); bannerT = 1; } else points(CHAIN[h.chain - 1], p.x, p.y - 10); }
  // winged pots (owner 2026-12-18): fly a fixed back-and-forth path, 'v' up and down or 'h' side to side, range tiles end to
  // end, one round trip every per seconds (scaled by flySpeed). A stomp knocks the wings off: it drops and walks like any pot.
  // Fire kills it outright (fireStep). Wings are drawn in code (drawWings)
  // the tray enemy (p.dome; which ones: domes() in levels.js) works like a turtle (owner 2026-12-23): a stomp makes it hide: a plain dome with no eyes or legs stays (p.tray).
  // Touching a still dome sends it sliding away; a sliding one knocks out enemies, bounces off walls, hurts Hamo if it comes
  // back, and stops when he lands on it. p.safe = Hamo just touched it, so nothing happens until he has moved clear
  function trayMake(p) { p.tray = true; p.vx = 0; p.safe = true; }
  function knock(p, dir) { p.dead = DT; p.fly = null; p.ko = { vx: dir * 70, vy: -190 }; spark(p.x + 8, p.y + 6); }
  function trayStep(p, h) {
    if (p.vx) { p.spin = (p.spin || 0) + DT;
      if (Math.abs(p.x - h.x) > W) { p.dead = 99; return; }   // slid far out of view: gone
      for (const q of L.pots) if (q !== p && !q.dead && Math.abs(q.x - p.x) < 14 && q.y < p.y + 14 && q.y + 16 > p.y + 6) { const dir = Math.sign(p.vx), pts = DOME_CHAIN[Math.min(p.chain++, DOME_CHAIN.length - 1)], both = q.tray && q.vx;
        knock(q, dir); runScore += pts; pops.push({ x: q.x, y: q.y - 34, t: 30, txt: String(pts) }); sfx('stomp', p.chain - 1); if (both) { knock(p, -dir); return; } } }
    if (h.dead || state !== 'level') return;
    if (!(h.x < p.x + 16 && h.x + h.w > p.x && h.y < p.y + 16 && h.y + h.h > p.y + 7)) { p.safe = false; return; }
    if (p.safe) return;
    if (!p.vx) { p.vx = C('traySpeed') * (h.x + h.w / 2 < p.x + 8 ? 1 : -1); p.safe = true; p.chain = 0; sfx('kick'); if (!p.kicked) { p.kicked = true; points(C('kickScore'), p.x, p.y - 10); once('goal'); } return; }   // the kick pays once per dome, so it can't be farmed
    if (h.vy > 0 && h.y + h.h - h.vy * DT <= p.y + 11) { p.vx = 0; p.safe = true; h.vy = (held.jump || held.jup) ? C('stompBounceHeld') : C('stompBounce'); h.ground = false; sfx('stomp'); return; }
    hurt();
  }
  function potsStep() {
    const h = hero;
    for (const p of L.pots) {
      if (p.dead) { p.dead += DT; if (p.ko) { p.ko.vy += 800 * DT; p.x += p.ko.vx * DT; p.y += p.ko.vy * DT; } continue; }
      if (Math.abs(p.x - h.x) > W + 64 || Math.abs(p.y - h.y) > VH + 64) continue;
      if (p.fly) { const f = p.fly; p.ft += DT * C('flySpeed'); const k = Math.sin((p.ft / f.per + (f.ph || 0)) * 2 * Math.PI) * f.range * B / 2, ox = p.x;
        if (f.kind === 'h') { p.x = p.x0 + k; p.vx = (p.x - ox) / DT || p.vx; } else p.y = p.y0 + k;
        if (h.dead || state !== 'level') continue;
        if (h.x < p.x + 14 && h.x + h.w > p.x + 2 && h.y < p.y + 16 && h.y + h.h > p.y + 2) { const feet = h.y + h.h;
          if ((h.vy > 0 && feet - h.vy * DT <= p.y + C('stompMargin') + 2) || (h.vy <= 0 && feet <= p.y + C('stompMargin') - 2)) {
            p.fly = null; p.vy = 0; p.vx = -C('potSpeed') * p.mul * (h.x + h.w / 2 < p.x + 8 ? -1 : 1); h.vy = (held.jump || held.jup) ? C('stompBounceHeld') : C('stompBounce'); h.ground = false;
            stompScore(h, p); sfx('stomp', h.chain - 1); spark(p.x + 8, p.y + 4); h.frz = C('hitStop'); }
          else hurt(); }
        continue; }
      const o = { x: p.x + 2, y: p.y + 3, w: 12, h: 13, vy: 0, ground: false, hitX: false };
      if (p.plat) { o.x += p.plat.dx; o.y += p.plat.dy; }
      const pb = o.y + o.h;
      p.vy = Math.min(p.vy + C('objGravity') * DT, C('objMaxFall')); o.vy = p.vy;
      collideX(o, p.vx * DT, false); if (o.hitX) { p.vx *= -1; if (p.tray && p.x > cam - 16 && p.x < cam + W) sfx('bump'); }
      collideY(o, p.vy * DT, false);
      p.plat = null; if (!o.ground && p.vy >= 0) { const pl = landPlat(o, pb); if (pl) p.plat = pl; }
      if (o.ground) p.vy = 0;
      if (p.plat && !p.tray && ((o.x < p.plat.x + 1 && p.vx < 0) || (o.x + o.w > p.plat.x + p.plat.w - 1 && p.vx > 0))) p.vx *= -1;
      // a live dome never walks into a pit (owner 2026-12-23): at the edge of a hole in the ground it turns round. A stomped, kicked one still falls in
      if (p.dome && !p.tray && o.ground) { const r = Math.floor((o.y + o.h + 1) / B), hole = px => { const c = Math.floor(px / B); return !solid(c, r) && !solid(c, L.GY); };
        if (p.vx < 0 && hole(o.x)) { p.vx *= -1; o.x = (Math.floor(o.x / B) + 1) * B; } else if (p.vx > 0 && hole(o.x + o.w - 0.001)) { p.vx *= -1; o.x = Math.floor((o.x + o.w - 0.001) / B) * B - o.w; } }
      p.x = o.x - 2; p.y = o.y - 3;
      if (p.y > worldH + 20) { p.dead = 99; continue; }
      if (p.tray) { trayStep(p, h); continue; }
      if (h.dead || state !== 'level') continue;
      if (h.x < p.x + 14 && h.x + h.w > p.x + 2 && h.y < p.y + 16 && h.y + h.h > p.y + 4) {
        // stomp box wins over the hurt box, generously: feet coming down into the pot's top (stompMargin), feet above the
        // pot while rising past it, or any touch just after a spring launch (a pot under a spring is squashed, never a death)
        const feet = h.y + h.h, fromSpring = (tick - (h.springAt ?? -1e9)) * DT < C('springSafe');
        if ((h.vy > 0 && feet - h.vy * DT <= p.y + C('stompMargin')) || (h.vy <= 0 && feet <= p.y + C('stompMargin') - 2) || fromSpring) { if (p.dome) trayMake(p); else p.dead = DT; if (h.vy > 0) { h.vy = (held.jump || held.jup) ? C('stompBounceHeld') : C('stompBounce'); h.ground = false; } stompScore(h, p); sfx('stomp', h.chain - 1); spark(p.x + 8, p.y + 4); h.frz = C('hitStop'); }
        else hurt();
      }
    }
  }
  // fire bars: n fireballs on a line turning around a pivot block; touching any ball hurts. Level time keeps the phase
  // the same on every attempt
  const barBalls = b => { const a = b.ph + b.dir * C('fireBarSpeed') * L.tk * DT, out = []; for (let j = 1; j <= b.n; j++) out.push([b.cx + Math.cos(a) * j * 8, b.cy + Math.sin(a) * j * 8]); return out; };
  function barsStep() { const h = hero; if (h.dead || state !== 'level' || !L.bars) return;
    for (const b of L.bars) for (const [x, y] of barBalls(b)) if (h.x < x + 3 && h.x + h.w > x - 3 && h.y < y + 3 && h.y + h.h > y - 3) { hurt(); return; } }
  // chandeliers: a chandelier shakes when Hamo comes near, then drops; it hurts while
  // falling and shatters on the floor. Pieces of broken bricks fly and fall
  function hazardStep() { const h = hero, live = !h.dead && state === 'level', fl = L.GY * B;
    for (const d of L.debris) { d.t += DT; d.vy += 900 * DT; d.x += d.vx * DT; d.y += d.vy * DT; } L.debris = L.debris.filter(d => d.y < worldH + 20);
    const [cw, chh] = size(im['bride/chandelier']);
    for (const c of L.chand) {
      if (c.st === 0) { const hc = h.x + h.w / 2, cc = c.x + cw / 2; if (live && hc > cc - C('chandelierTrigger') && hc < cc + 16) { c.st = 1; c.t = 0; sfx('shake'); } }
      else if (c.st === 1) { c.t += DT; if (c.t >= C('chandelierDelay')) { c.st = 2; c.vy = 0; } }
      else if (c.st === 2) { c.vy += C('chandelierGravity') * DT; c.y += c.vy * DT;
        if (live && h.x < c.x + cw - 8 && h.x + h.w > c.x + 8 && h.y < c.y + chh - 4 && h.y + h.h > c.y + chh * 0.45) hurt();
        const col = Math.floor((c.x + cw / 2) / B), floorY = L.grid[L.GY][col] ? fl : worldH + 60; if (c.y + chh >= floorY) { c.y = floorY - chh; c.st = 3; c.t = 0; sfx('crash'); thump(c.x); } }
      else if (c.st === 3) c.t += DT; } }
  // where a stove is in its cycle: 0 resting, 1 the small warning flame, 2 the big flame; k = its height, 0..1 (it grows and dies down fast)
  const jetNow = j => { const on = C('jetOn'), T = on + C('jetOff'), t = (L.tk * DT + j.ph * T) % T, off = C('jetOff'); return t < off - C('jetWarn') ? [0, 0] : t < off ? [1, 0] : [2, Math.min(1, (t - off) / 0.1, (T - t) / 0.12)]; };
  // a falafel's height above the honey (px), its direction and how long until it leaps
  const hopNow = p => { const T = C('hopEvery'), air = C('hopAir'), t = (L.tk * DT + p.ph * T) % T; if (t >= air) return { y: null, wait: T - t, ago: t - air }; const u = t / air, top = C('hopTiles') * B + 12; return { y: L.GY * B + 12 - 4 * top * u * (1 - u), up: u < 0.5, wait: 0, ago: 9 }; };
  const STOVE_X = 9.5;   // the burner's middle in the stove picture (its pump knob sticks out on the right), game px
  function trapStep() { const h = hero, live = !h.dead && state === 'level', hx = h.x + h.w / 2;
    for (const j of L.jet) { const [st, k] = jetNow(j); if (st === 2 && j.was !== 2 && Math.abs(j.x - hx) < W * 0.6) sfx('fire'); j.was = st; const top = L.GY * B - k * C('jetTiles') * B;   // the stove is sunk in the floor (owner 2026-12-23): only its flame hurts, walking over it is safe while it is off
      if (live && st === 2 && k > 0.4 && Math.abs(hx - j.x) < h.w / 2 + 4 && h.y + h.h > top + 4) hurt(); }
    for (const p of L.hop) { const q = hopNow(p); if (live && q.y !== null && Math.abs(hx - p.x) < h.w / 2 + 5 && h.y < q.y + 5 && h.y + h.h > q.y - 5) hurt(); }
    const [pw, ph] = size(im['bride/halla_calm']);
    for (const s of L.slam) { s.t += DT;
      if (s.st === 0) { if (live && Math.abs(hx - s.x) < C('slamTrigger') && h.y + h.h > s.y + ph) { s.st = 1; s.t = 0; sfx('shake'); } }
      else if (s.st === 1) { if (s.t >= C('slamShake')) { s.st = 2; s.vy = 0; } }
      else if (s.st === 2) { s.vy += C('slamGravity') * DT; s.y += s.vy * DT; if (s.y + ph >= s.floor) { s.y = s.floor - ph; s.st = 3; s.t = 0; sfx('crash'); thump(s.x); for (const d of [-1, 1]) spark(s.x + d * pw / 2, s.floor - 4); } }
      else if (s.st === 3) { if (s.t >= C('slamRest')) s.st = 4; }
      else { s.y -= C('slamRise') * DT; if (s.y <= s.y0) { s.y = s.y0; s.st = 0; } }
      if (live && Math.abs(hx - s.x) < h.w / 2 + pw / 2 - 5 && h.y < s.y + ph - 1 && h.y + h.h > s.y + 8) hurt(); } }
  const bossPoints = (b, n, dy) => points(n, b.x + b.w / 2 - cam > W / 2 ? b.x - 36 : b.x + b.w + 12, b.y + dy);   // beside the boss: his bubble is above him
  function bossDamage(b) { hero.frz = C('hitStopBoss'); b.hp--; b.inv = 1.0; if (b.amm) { b.inv = C('ammSafe'); b.st = 'hurt'; b.t = 0; b.two = false; if (b.hp <= 0) for (const s of L.slip) s.out = true; } bossPoints(b, 1000, 6); say('lolo', null, null, 1.2, overBoss);
    if (b.hp <= 0) { L.brideX = (L.goalAfterBoss.x - 4) * B; b.deadT = DT; bossPoints(b, 5000, -8); sfx('clear'); } }
  // the 2-9 boss (owner 2026-12-23): an old uncle who walks at Hamo, stops, lifts his shebsheb (the warning) and throws it: one straight
  // along the floor, the next in a high arc onto Hamo. On his last life he throws two in a row. Three stomps beat him, like the 1-9 boss
  function ammStep(b, h) { const lost = C('bossHp') - b.hp, go = (st) => { b.st = st; b.t = 0; }; b.t += DT; b.vx = 0;
    if (b.st !== 'throw' && b.st !== 'hurt') b.face = Math.sign(h.x + h.w / 2 - b.x - b.w / 2) || b.face;
    if (b.st === 'hurt') { if (b.t > 0.6) go('aim'); }   // he answers every hit with a throw
    else if (b.st === 'walk') { b.vx = b.face * C('ammSpeed') * (L.bossMul || 1) * (1 + lost * 0.25); if (b.t > C('shebshebEvery') * (1 - lost * 0.15) && !h.dead) go('aim'); }
    else if (b.st === 'aim') { if (b.t > (b.two ? 0.3 : C('shebshebAim'))) { slipThrow(b, h); go('throw'); } }
    else if (b.t > 0.35) { b.two = lost >= 2 && !b.two; go(b.two ? 'aim' : 'walk'); }
    b.vy = Math.min(b.vy + C('objGravity') * DT, C('objMaxFall')); b.ground = false; b.hitX = false; collideX(b, b.vx * DT, false); collideY(b, b.vy * DT, false); }
  function slipThrow(b, h) { const x = b.x + b.w / 2 + b.face * 22, y = b.y + 8, s = { x, y, vx: b.face * C('shebshebSpeed'), vy: 70, t: 0, lob: b.n++ % 2 === 1, out: false };
    if (s.lob) { const T = C('shebshebLob'), dx = h.x + h.w / 2 - x; s.vx = Math.max(-190, Math.min(190, dx / T)); s.g = 620; s.vy = (L.GY * B - 8 - y) / T - s.g * T / 2; }
    L.slip.push(s); sfx('fire'); if (!said.has('shebsheb')) { said.add('shebsheb'); say('shebsheb', null, null, 1.8, overBoss); } }
  function slipStep(h) { for (const s of L.slip) { s.t += DT; if (s.out || s.lob) s.vy += (s.g || 620) * DT; s.x += s.vx * DT; s.y += s.vy * DT;
      if (s.out) continue; if (!s.lob && s.y > L.GY * B - 13) { s.y = L.GY * B - 13; s.vy = 0; }
      const cx = Math.floor(s.x / B), cy = Math.floor(s.y / B); if (solid(cx, cy) || (s.lob && s.y > L.GY * B - 5)) { s.out = true; s.vx *= -0.3; s.vy = -150; spark(s.x, s.y); sfx('bump'); continue; }   // hit a wall or the floor: it bounces off, harmless
      for (const f of L.fire) if (!f.dead && Math.abs(f.x + 4 - s.x) < 11 && Math.abs(f.y + 4 - s.y) < 10) { f.dead = true; s.out = true; s.vx *= -0.3; s.vy = -150; spark(s.x, s.y); sfx('bump'); }
      if (!s.out && !h.dead && state === 'level' && h.x < s.x + 6 && h.x + h.w > s.x - 6 && h.y < s.y + 4 && h.y + h.h > s.y - 4) { s.out = true; s.vx *= -0.3; s.vy = -150; hurt(); } }
    L.slip = L.slip.filter(s => s.y < worldH + 20 && s.t < 6); }
  // ---- the way into a boss room (owner 2026-12-25). Outside: a great door at the end of the castle; Hamo walks in and the picture goes
  // black. Inside: the hall is dark, the door slams behind him, the lamps come on, the boss makes his entrance, his name and hearts
  // show, the groom's theme starts and so does the fight. After a lost try it is short. A press skips it once he is inside
  let bossSeen = false, quakeT = 0;
  const doorX = side => (L.arena.gateX + (side ? 4 : -3)) * B, DOORW = 69;   // middle of the door: 0 = outside, 1 = inside
  function bossDoor(h) { const mid = h.x + h.w / 2, d = doorX(0); if (!h.ground || h.dead || mid < d - 16 || mid > L.arena.gateX * B || h.y + h.h < L.GY * B - 2) return;
    h.glide = false; h.skid = false; h.vx = 0; bubble = null; banner = ''; bannerT = 0; L.fire = []; L.intro = { st: 'walk', t: 0, door: 0, side: 0, dark: 0, hole: 1, fade: 1, hp: 0, card: 0, short: bossSeen }; MUSIC.warm('castle'); setState('bossin'); }
  function bossInStep() { const I = L.intro, h = hero, b = L.bossO, q = I.short ? 0.55 : 1, go = st => { I.st = st; I.t = 0; }, step = (from, to, sec) => from + (to - from) * Math.min(1, I.t / sec); I.t += DT; L.tk++; h.lastGround = tick; h.ground = true;   /* he stands on his feet all the way */
    const walk = (x, v) => { const d = x - (h.x + h.w / 2); h.lastGround = tick; if (Math.abs(d) <= v * DT) { h.x += d; h.vx = 0; return true; } h.face = Math.sign(d); h.vx = h.face * v; h.x += h.vx * DT; return false; };
    if (['out', 'slam', 'light', 'boss', 'card'].includes(I.st) && I.t > 0.1 && (hit.jump || hit.start)) return bossFight();
    if (I.st === 'walk') { if (walk(doorX(0), 80)) { h.face = 1; go('open'); sfx('creak'); } }
    else if (I.st === 'open') { const T = C('bossDoorTime') * q; I.door = I.t < T * 0.35 ? 0 : I.t < T * 0.75 ? 1 : 2; if (I.t > T) { h.pose = 'back'; go('in'); } }
    else if (I.st === 'in') { I.fade = Math.ceil(step(1, 0, 0.4) * 4) / 4; if (I.t > 0.4) { h.pose = null; go('shut'); } }
    else if (I.st === 'shut') { I.door = I.t < 0.12 ? 1 : 0; if (I.t >= 0.12 && !I.shut) { I.shut = true; sfx('doorSlam'); } I.hole = step(1, 0, C('bossDarkTime') * q); if (I.t > C('bossDarkTime') * q + 0.25) {
        b.active = true; b.shown = true; h.x = doorX(1) - h.w / 2; h.y = L.GY * B - h.h; h.vy = 0; h.ground = true; h.face = 1; I.side = 1; I.door = 2; I.fade = 1; I.dark = C('bossDark'); I.x = b.x; b.y = L.GY * B - b.h;
        if (b.amm) b.x = (L.arena.gateX + 31) * B; else b.y = I.short ? 60 : -60; if (I.short) I.dark = 0.4; updateCamera(true); go('out'); } }
    else if (I.st === 'out') { I.hole = step(0, 1, 0.3); if (walk(doorX(1) + 58, I.short ? 130 : 75) && I.t > 0.3) { go('slam'); I.door = 0; h.face = -1; sfx('doorSlam'); quakeT = 0.3; } }
    else if (I.st === 'slam') { if (I.short) { h.face = 1; I.dark = 0; go('boss'); } else if (I.t > 0.55) { h.face = 1; go('light'); } }
    else if (I.st === 'light') { const n = Math.min(3, Math.floor(I.t / (0.22 * q)) + 1); if (n !== I.lamps) { I.lamps = n; sfx('lamp'); I.dark = C('bossDark') * [1, 0.62, 0.3, 0][n]; } if (I.t > 0.22 * q * 3 + 0.15) go('boss'); }
    else if (I.st === 'boss') { let here;
      if (b.amm) { b.face = -1; b.st = 'walk'; b.t += DT; b.x = Math.max(I.x, b.x - (I.short ? 200 : 90) * DT); here = b.x <= I.x; }
      else { b.vy = Math.min((b.vy || 0) + C('objGravity') * DT, C('objMaxFall')); b.y += b.vy * DT; here = b.y >= L.GY * B - b.h; if (here) { b.y = L.GY * B - b.h; b.vy = 0; sfx('thud'); quakeT = 0.35; for (let i = -1; i < 2; i++) spark(b.x + b.w / 2 + i * 16, L.GY * B - 3); } }
      if (here) { if (b.amm) { b.st = 'aim'; b.t = 0; } sfx('boss'); I.music = true; say(b.amm ? 'taala' : 'groom', null, null, I.short ? 1.2 : 2.4, overBoss); go('card'); } }
    else if (I.st === 'card') { const T = I.short ? 0.6 : C('bossCardTime'); I.card = I.short ? 0 : Math.min(1, I.t / 0.18, Math.max(0, (T - I.t) / 0.18)); const n = Math.min(b.hp, Math.floor(I.t / (I.short ? 0.12 : 0.3))); if (n > I.hp) { I.hp = n; sfx('count'); } if (I.t > T) return bossFight(); }
    if (bubble && (bubble.t -= DT) <= 0) bubble = null; updateCamera(); }
  // the fight itself starts here, also when the entrance is skipped
  function bossFight() { const I = L.intro, h = hero, b = L.bossO; bossSeen = true; L.intro = null; quakeT = 0; b.active = true; b.x = I.x; b.y = L.GY * B - b.h; b.vy = 0; b.t = 0; b.jumpT = 1.5; if (b.amm) b.st = 'walk';
    h.x = Math.max(h.x, doorX(1) + 58 - h.w / 2); h.vx = 0; h.face = 1; h.pose = null; h.lastPress = NEVER; setState('level'); }
  function drawBossDoors() { if (!L.arena) return; const I = L.intro; for (const side of [0, 1]) { const p = im['bride/door_' + (I && I.side === side ? I.door : 0)], [w, h2] = size(p), x = Math.round(doorX(side) - w / 2 - cam); if (x > -w && x < W) D(p, x, L.GY * B - h2); } }
  // over the hall: the dark with a soft hole round Hamo, and the black that closes and opens round the door
  function drawBossDark() { const I = L.intro, h = hero, cx = h.x + h.w / 2 - cam, cy = h.y + h.h / 2; if (I.dark > 0) { const q = g.createRadialGradient(cx, cy, 12, cx, cy, 90); q.addColorStop(0, 'rgba(8,4,18,' + I.dark * 0.35 + ')'); q.addColorStop(1, 'rgba(8,4,18,' + I.dark + ')'); g.fillStyle = q; g.fillRect(0, camY - OY, W, VH + 8); }
    if (I.hole < 1) { const x = doorX(I.side) - cam, y = L.GY * B - 36; g.fillStyle = '#0a0e1e'; g.beginPath(); g.rect(0, camY - OY - 8, W, VH + 16); g.arc(x, y, Math.max(0, I.hole * W), 0, Math.PI * 2, true); g.fill(); } }
  // his name on a band across the screen
  function drawBossCard() { const I = L.intro, k = I.card, y = Math.round(VH * 0.34), H2 = Math.round(23 * k), n = L.bossO.amm ? ['THE UNCLE', 'عم العروسة'] : ['BOSS TEA', 'المعلم شاي']; if (k <= 0) return; g.fillStyle = 'rgba(10,6,20,0.88)'; g.fillRect(0, y - H2, W, H2 * 2); g.fillStyle = '#e0a83a'; g.fillRect(0, y - H2, W, 1); g.fillRect(0, y + H2 - 1, W, 1);
    if (k < 1) return; if (OPTS.lang) { arT('زعيم العالم ' + (world === 1 ? '١' : '٢'), W / 2, y - 12, { align: 'c', size: 10 }); arT(n[1], W / 2, y + 6, { align: 'c', size: 20 }); } else { txt('WORLD ' + world + ' BOSS', W / 2, y - 16, { align: 'c', col: '#e0a83a' }); txt(n[0], W / 2, y - 3, { align: 'c', scale: 2 }); } }
  function bossStep() {
    const b = L.bossO, h = hero; if (!b) return; if (b.amm) slipStep(h);
    if (!b.active) { if (h.x > L.arena.gateX * B + 24) { b.active = true; sfx('boss'); } else bossDoor(h); return; }   // past the wall without the door only happens in tests
    if (b.deadT) { b.deadT += DT; if (b.amm && L.brideX && b.x > L.brideX - 56) b.x -= 70 * DT; return; }   // the beaten uncle shuffles out of the bride's way
    b.inv -= DT; b.jumpT -= DT;
    if (b.amm) ammStep(b, h); else {
    const dir = Math.sign(h.x - b.x) || b.face; b.face = dir; b.vx = dir * C('bossSpeed') * (L.bossMul || 1) * (1 + (C('bossHp') - b.hp) * 0.35);
    b.vy = Math.min(b.vy + C('objGravity') * DT, C('objMaxFall'));
    if (b.ground && b.jumpT <= 0) { b.vy = -330; b.jumpT = 1.4 + rnd() * 1.4; }
    b.ground = false; b.hitX = false; collideX(b, b.vx * DT, false); collideY(b, b.vy * DT, false); }
    if (h.dead || state !== 'level') return;
    if (h.x < b.x + b.w && h.x + h.w > b.x && h.y < b.y + b.h && h.y + h.h > b.y + 4) {
      if (h.vy > 0 && h.y + h.h - h.vy * DT <= b.y + 12) {
        h.vy = C('stompBounceHeld') * 1.1; h.ground = false; sfx('stomp');
        if (b.inv <= 0) bossDamage(b);
      } else if (b.inv <= 0.6) hurt();
    }
  }
  // jellyfish (2-3): a pulse lifts it, then it sinks slowly, inside its own band; some drift side to side. Touching it from
  // ANY side stings, stomping too (owner 2026-12-18); only Hamo's fireballs kill it (fireStep). Frame 4 = burnt, sinking
  function jellyStep() { const h = hero;
    for (const j of L.jel) { if (j.dead) { j.dead += DT; j.vy = Math.min(j.vy + 160 * DT, 70); j.y += j.vy * DT; continue; }
      j.t += DT; const ph = j.t % 1.8; if (ph < 0.3) j.vy = -C('jellyPulse'); else j.vy = Math.min(j.vy + 140 * DT, C('jellySink'));
      j.y = Math.max(j.y0 - 28, Math.min(j.y0 + 20, j.y + j.vy * DT));
      if (j.dx) { j.x += j.vx * DT; if (j.x > j.x0 + j.dx) j.vx = -Math.abs(j.vx); else if (j.x < j.x0 - j.dx) j.vx = Math.abs(j.vx); }
      if (!h.dead && state === 'level' && h.x < j.x + 14 && h.x + h.w > j.x + 2 && h.y < j.y + 20 && h.y + h.h > j.y + 2) hurt(); } }
  // fish (2-3): fixed paths timed by the level clock, the same on every try. Touching one hurts from any side; fire kills it
  function fishStep() { const h = hero, t = L.tk * DT;
    for (const f of L.fish) { if (f.dead) { f.dead += DT; f.y += 40 * DT; continue; }
      const a = (t / f.per + f.ph) * 2 * Math.PI, ox = f.x; f.x = (f.tx + 0.5) * B - 8 + (f.orbit ? Math.cos(a) * f.orbit[0] : Math.sin(a) * (f.h || 0)) * B; f.y = (f.row + 0.5) * B - 10 + (f.orbit ? Math.sin(a) * f.orbit[1] : Math.sin(a) * (f.v || 0)) * B + (f.h ? Math.sin(t * 3) * 3 : 0);
      if (f.v) f.face = h.x < f.x ? -1 : 1; else if (Math.abs(f.x - ox) > 0.05) f.face = Math.sign(f.x - ox);
      if (!h.dead && state === 'level' && h.x < f.x + 15 && h.x + h.w > f.x + 1 && h.y < f.y + 17 && h.y + h.h > f.y + 4) hurt(); } }
  // one swim pulse: closing, closed (the push), gliding, opening, wide, then resting until the next one
  const jellyFrame = j => { if (j.dead) return 'dead'; const ph = j.t % 1.8; return ph < 0.1 ? 1 : ph < 0.25 ? 2 : ph < 0.5 ? 3 : ph < 0.68 ? 4 : ph < 0.95 ? 5 : ph < 1.1 ? 4 : 0; };
  function crumbStep() {
    for (const [k, c] of Object.entries(L.crumb)) {
      c.t += DT;
      if (c.st === 1 && c.t >= C('crumbleShake')) { c.st = 2; c.t = 0; }
      else if (c.st === 2 && c.t >= C('crumbleGone')) { const [cx, cy] = k.split(',').map(Number); if (!(hero.x < (cx + 1) * B && hero.x + hero.w > cx * B && hero.y < (cy + 1) * B && hero.y + hero.h > cy * B)) { c.st = 0; c.t = 0; } }
    }
  }

  // ------------------------------------------------------------------ world map (owner's map; coordinates in a 2000 x 1125 frame)
  // World 2 (owner's Alexandria map, accepted 2026-12-17): nodes read off world2_map_v2 in the same 2000 x 1125 frame. A padlock on
  // the road between 5 and 7 stays shut until 6 (the sewer) is cleared
  const MAPS = { 2: { NODES: { 1: [395, 263], 2: [431, 614], 3: [302, 948], 4: [882, 963], 5: [1325, 967], 6: [1410, 617], 7: [1745, 882], 8: [1828, 607], 9: [1729, 296], shop: [998, 728] },
    EDGES: [[1, 2, [[503, 325], [557, 426], [495, 542]]], [2, 3, [[364, 696], [325, 867]]], [3, 4, [[464, 963]]], [4, 5, []], [5, 6, [[1325, 851], [1362, 743]]],
      [5, 7, [[1470, 967], [1605, 930], [1702, 890]]], [7, 8, [[1741, 820], [1780, 735], [1826, 681]]], [8, 9, [[1828, 503], [1780, 433], [1729, 364]]], [4, 'shop', [[1000, 880]]]], lock: [1605, 930, 7] } };
  let NODES = { 1: [222, 965], 2: [888, 965], 3: [488, 478], 4: [1133, 348], 5: [1413, 617], 6: [1328, 970], 7: [1750, 885], 8: [1832, 610], 9: [1733, 298], shop: [1012, 700] };
  let EDGES = [[1, 2, []], [2, 3, [[888, 760], [560, 745], [488, 700]]], [3, 4, [[600, 478], [650, 360], [740, 348]]], [4, 5, [[1360, 348], [1413, 420]]], [5, 6, [[1413, 790], [1330, 850]]],
    [6, 7, [[1560, 965], [1650, 890]]], [7, 8, [[1800, 800], [1840, 700]]], [8, 9, [[1800, 500], [1740, 420]]], [2, 'shop', [[930, 860], [1000, 780]]], [6, 'shop', [[1120, 860], [1040, 780]]]];
  MAPS[1] = { NODES, EDGES }; if (world === 2) ({ NODES, EDGES } = MAPS[2]);
  const MS = W / 2000;
  const map = { node: ws().node || 1, path: null, seg: 0, x: 0, y: 0, face: 1, msg: '', msgT: 0 };
  { const [x, y] = NODES[map.node] || NODES[1]; map.x = x; map.y = y; }
  const nodeOpen = n => n === 'shop' || n <= ws().unlocked;
  function setWorld(n, keep) { world = n; LEVELS = WORLDS[n]; ({ NODES, EDGES } = MAPS[n]); save.world = n; map.node = ws().node || 1; map.path = null; [map.x, map.y] = NODES[map.node] || NODES[1]; if (!keep) persist(); }
  function mapStep() {
    if (map.path) { // walk along the road
      if (hit.jump || hit.start) map.go = true;   // pressed on the way: enter on arrival
      let left = 520 * DT;
      while (left > 0 && map.path) { const [tx, ty] = map.path[map.seg], dx = tx - map.x, dy = ty - map.y, d = Math.hypot(dx, dy);
        if (dx) map.face = Math.sign(dx);
        if (d <= left) { map.x = tx; map.y = ty; left -= d; map.seg++; if (map.seg >= map.path.length) { map.path = null; ws().node = map.node; persist(); } }
        else { map.x += dx / d * left; map.y += dy / d * left; left = 0; } }
      return;
    }
    const go = map.go; map.go = false;
    const want = go ? null : hit.left ? [-1, 0] : hit.right ? [1, 0] : hit.up ? [0, -1] : hit.down ? [0, 1] : null;
    if (want) { let best = null, bs = 0.35;
      for (const [a, b, wp] of EDGES) { let to, pts; if (a === map.node) { to = b; pts = [...wp, NODES[b]]; } else if (b === map.node) { to = a; pts = [...wp].reverse().concat([NODES[a]]); } else continue;
        const [fx, fy] = pts[0], dx = fx - map.x, dy = fy - map.y, d = Math.hypot(dx, dy) || 1, s = (dx * want[0] + dy * want[1]) / d;
        if (s > bs) { bs = s; best = { to, pts }; } }
      if (best) { if (nodeOpen(best.to)) { map.node = best.to; map.path = best.pts; map.seg = 0; sfx('select'); } else { map.msg = tx('locked', best.to - 1); map.msgT = 1.5; sfx('buzz'); } }
    }
    if (go || hit.jump || hit.start) { if (map.node === 'shop') { setState('shop'); shop.sel = 0; shop.msg = ''; sfx('select'); } else { startLevel(map.node - 1); } }
    if (map.msgT > 0) map.msgT -= DT;
  }

  // ------------------------------------------------------------------ البقال shop
  const shop = { sel: 0, msg: '', msgT: 0 };
  const ITEMS = [{ name: 's_up', price: () => C('oneUpPrice'), buy: () => { save.lives++; sfx('oneup'); } },
    { name: 's_big', power: 'big', price: () => C('koshPrice'), buy: () => { save.power = 'big'; sfx('grow'); } },
    { name: 's_gal', power: 'gal', price: () => C('galPrice'), buy: () => { save.power = 'gal'; sfx('grow'); } },
    { name: 's_pack', power: 'pack', price: () => C('packPrice'), buy: () => { save.power = 'pack'; sfx('grow'); } }, { name: 's_leave', leave: true }];   /* a bought power replaces the one he has and starts the next level with him */
  function shopStep() {
    if (hit.down) { shop.sel = (shop.sel + 1) % ITEMS.length; sfx('select'); } if (hit.up) { shop.sel = (shop.sel + ITEMS.length - 1) % ITEMS.length; sfx('select'); }
    if (hit.back || hit.run) { setState('map'); return; }
    if (hit.jump || hit.start) { const it = ITEMS[shop.sel];
      if (it.leave) { setState('map'); return; }
      if (it.power === 'big' && save.power) { shop.msg = tx('bigNow'); shop.msgT = 1.5; sfx('buzz'); }
      else if (it.power && save.power === it.power) { shop.msg = tx('haveIt'); shop.msgT = 1.5; sfx('buzz'); }
      else if (save.coins >= it.price()) { save.coins -= it.price(); it.buy(); persist(); shop.msg = tx('thanks'); shop.msgT = 1.5; }
      else { shop.msg = tx('poor'); shop.msgT = 1.5; sfx('buzz'); } }
    if (shop.msgT > 0) shop.msgT -= DT;
  }

  // ------------------------------------------------------------------ main update (one fixed tick)
  function talkStep() { if (bubble && (bubble.t -= DT) <= 0) bubble = null; const th = THEMES[L.theme];
    if (!bubble && th.talk && !hero.dead) { const r = th.talk(L, hero); if (r && !said.has(r[3])) { said.add(r[3]); say(r[0], r[1], r[2]); } } }
  function update() {
    if (padSetup) { padSetupStep(); return; }
    if (padEditOn) return;   // game waits while the touch buttons are being moved
    if (menu) { menuStep(); return; }
    if (window.FM && FM.open) { fmInput(); return; }   // front menu on top: it takes the keys, the game waits
    stT += DT; if (state === 'map' || state === 'level') save.time = (save.time || 0) + DT;
    if (state === 'title') { if (window.FM) FM.show('title'); }
    else if (state === 'story') { if (wait3) return; /* still loading: a slow frame runs several ticks, and the next one used to end the scene before it began */ if (hit.run || hit.back) STORY.skip(); else { if (hit.jump || hit.start) STORY.next(); STORY.step(DT); } if (!STORY.on) endStory(); }
    else if (state === 'map') { if (hit.back) map.bk = true; if (map.bk && !map.path) { map.bk = map.go = false; openMenu('map'); return; } mapStep(); }
    else if (state === 'shop') shopStep();
    else if (state === 'level') {
      if (hit.start || hit.back) { openMenu('level'); return; }
      if (hero.dead) {   // the whole game stands still while he dies (owner 2026-12-24): enemies, platforms, coins, water, camera
        heroStep(); tick--; if (bubble && (bubble.t -= DT) <= 0) bubble = null;   // every picture runs on tick, and the loop adds one after each update
        if (hero.deadT > 2) { save.lives--; runScore = 0; persist(); /* points of a failed try don't count, coins are kept (owner 2026-12-23) */ if (save.lives <= 0) { setState('gameover'); sfx('over'); } else startLevel(cur, L.cpReached, true); }
        return; }
      // a hit holds the picture still for a few frames; a jump pressed in that moment counts afterwards
      if (hero.frz > 0) { hero.frz--; hero.late = hero.late || hit.jump || hit.jup; tick--; return; } if (hero.late) { hero.late = false; if (held.jump || held.jup) hit.jump = true; }
      if (quakeT > 0) quakeT -= DT;
      L.tk++; movePlats(); heroStep(); fireStep(); smellStep(); talkStep(); potsStep(); jellyStep(); fishStep(); bossStep(); barsStep(); hazardStep(); trapStep(); crumbStep();
      for (const s of L.springs) if (s.t > 0) s.t -= DT;
      for (const b of bumps) b.t--; bumps = bumps.filter(b => b.t > 0); for (const p of pops) p.t--; pops = pops.filter(p => p.t > 0);
      if (bannerT > 0) bannerT -= DT;
      if (!hero.dead) { runT += DT; const was = time; time -= DT; if (was > C('lowTime') && time <= C('lowTime')) { once('waqt'); sfx('beep'); } if (time <= 0) { time = 0; die(); } }
      updateCamera();
    }
    else if (state === 'bossin') { if (quakeT > 0) quakeT -= DT; bossInStep(); }
    else if (state === 'bride') { const h = hero, d = L.meetX - h.x, o = { x: h.x, y: h.y, w: h.w, h: h.h, vy: 0, ground: false };
      if (Math.abs(d) > 0.5) collideX(o, Math.sign(d) * Math.min(Math.abs(d), 90 * DT), false); h.vy = Math.min(h.vy + C('objGravity') * DT, C('objMaxFall')); o.vy = h.vy; collideY(o, h.vy * DT, false); h.x = o.x; h.y = o.y; h.vy = o.vy; h.ground = o.ground;
      for (const p of pops) p.t--; pops = pops.filter(p => p.t > 0); if (bubble && (bubble.t -= DT) <= 0) bubble = null;
      if (h.ground && (stT > C('brideTalk') || (stT > 0.8 && hit.jump))) { bubble = null; finish(); }
      L.tk++; movePlats(); updateCamera(); }
    else if (state === 'ride') { rideStep(); for (const p of pops) p.t--; pops = pops.filter(p => p.t > 0); L.tk++; movePlats(); const cx = camX; updateCamera(); camX = cx + ((L.ride.kind === 'zip' ? Math.max(L.goal.zip.left - 50, Math.min(cx, hero.x - W * 0.5)) : L.w * B - W) - cx) * 0.12; cam = sp(camX); }
    else if (state === 'iris') { bubble = null; if (L.ride && L.ride.kind === 'zip') { washFly(L.ride); if (L.ride.st === 'land') hero.lastGround = tick; }   // the washing keeps falling and he stays on his feet
      if (L.ride && L.ride.kind === 'metro' && L.ride.v) { L.ride.v += C('trainAccel') * DT; L.ride.x += L.ride.v * DT; }   // the train keeps leaving while the circle closes
      if (stT > C('irisTime') + 0.1) setState('clear'); L.tk++; movePlats(); }
    else if (state === 'pole') {   // Hamo and the street sign slide down the goal pole, then the stage is clear
      const gl = L.goal, h = hero, v = C('poleSlide') * DT, foot = gl.base * B, signBot = foot - size(im[L.sign || 'common/sign_' + L.id])[1] - 2;
      h.y = Math.min(foot - h.h, h.y + v); h.ground = h.y + h.h >= foot; gl.signY = Math.min(signBot, gl.signY + v);
      for (const p of pops) p.t--; pops = pops.filter(p => p.t > 0);
      if (h.ground && gl.signY >= signBot && stT > 0.55) { if (L.theme === 'street' || L.theme === 'metro') rideStart(); else if (gl.lx) ladderStart(); else finish(); }
      L.tk++; movePlats(); updateCamera();
    }
    else if (state === 'clear') {
      const bonus = Math.min(Math.ceil(time), 5); if (time > 0) { time -= bonus; runScore += bonus * C('timeScore'); if (tick % 4 === 0) sfx('count'); }
      if (stT <= DT * 1.5) { const st = (save.stats = save.stats || {})[skey(L.id)] || { best: 0, clears: 0, deaths: 0 }; st.best = st.best ? Math.min(st.best, runT) : runT; st.clears++; st.deaths += runDeaths; st.last = [+runT.toFixed(1), runDeaths]; save.stats[skey(L.id)] = st; persist(); }
      if (stT > C('clearTime')) { save.power = powerOf(hero); if (time > 0) { runScore += Math.ceil(time) * C('timeScore'); time = 0; }
        /* each level keeps its best score; the map's total grows only by what a better try adds (owner 2026-12-23) */ const st = save.stats[skey(L.id)]; if (runScore > (st.score || 0)) { save.score += runScore - (st.score || 0); st.score = runScore; } const wv = ws(); wv.done[L.id] = true; wv.unlocked = Math.max(wv.unlocked, Math.min(9, L.id + 1)); persist(); setState(L.id === 9 ? 'won' : 'map'); }
      L.tk++; movePlats();
    }
    else if (state === 'gameover') { if (stT > 3 || (stT > 0.6 && (hit.jump || hit.start))) { save.lives = startLives(); save.power = ''; persist(); setState('map'); } }
    else if (state === 'won') { if (stT > 2 && (hit.start || hit.jump)) { if (world === 1) { setWorld(2); toMap(); } else setState('map'); } }   // World 1 cleared: the second scene, then on to Alexandria
  }
  // the story scene before a world, once per file. Files that were already played before the story existed go straight to the map
  let storyN = 1; function playStory(n) { storyN = n; setState('story'); const me = wait3 = {}, go = R => { if (wait3 !== me) return; wait3 = null; window.R3 = R; if (R || n === 1) openStory(n); else endStory(); }; scene3().then(go, () => go(null)); }
  function endStory() { (save.story = save.story || {})[storyN] = 1; persist(); setState('map'); }
  function openStory(n) { STORY.play(n, { im, px: () => cv.clientWidth / W * Math.min(3, window.devicePixelRatio || 1), sfx, lang: () => OPTS.lang ? 1 : 0, calm: () => !!OPTS.flash, small: () => cv.clientWidth < 560, keys: () => isTouch ? ['A', 'B'] : [G7.keyNames('jump')[0], 'Esc'] }); }
  const storyDue = () => (save.story || {})[world] || (ws().unlocked || 1) > 1 || ndone(ws().done) ? 0 : world;   // 1 before Cairo, 2 before Alexandria
  const toMap = () => { const n = storyDue(); if (n) playStory(n); else setState('map'); };
  // front menu keys: d-pad moves, A (jump / start) picks, B (run / select) goes back
  function fmInput() { for (const k of ['up', 'down', 'left', 'right']) if (hit[k]) FM.key(k); if (hit.jump || hit.start) FM.key('a'); else if (hit.run || hit.back) FM.key('b'); }
  // in-game menu (START or SELECT in a level, SELECT on the map)
  const sndLabel = () => tx(muted ? 'sndOff' : 'sndOn');
  function openMenu(where) {
    const items = where === 'title' ? [[tx('back'), () => menu = null]] : where === 'level' ? [[tx('resume'), () => menu = null], [tx('retry'), () => { menu = null; startLevel(cur, L.cpReached, true); }], [tx('toMap'), () => { menu = null; save.power = powerOf(hero); persist(); setState('map'); }]]
      : [[tx('resume'), () => menu = null], [tx('title'), () => { menu = null; setState('title'); }]];
    if (where === 'map') items.push([tx('chWorld'), () => { menu = null; FM.show('map', 'worlds'); }], [tx('chHero'), () => { menu = null; FM.show('map', 'chars'); }]);
    items.push([tx('opts'), () => { menu = null; FM.show(where, 'opts'); }]);
    items.push([sndLabel, () => { muted = !muted; OPTS.mute = muted ? 1 : 0; saveOpts(); }], ...(canFS ? [[tx('full'), () => { toggleFS(); }]] : []), [tx('padset'), () => { menu = null; padSetupStart(); }]);
    if (isTouch) items.push([tx('touch'), () => { menu = null; window.padEditOpen(); }]);
    if (padMap) items.push([tx('padDef'), () => { padMap = null; try { localStorage.removeItem('s7_pad'); } catch (e) { } menu = null; banner = tx('padReset'); bannerT = 1.5; }]);
    items.push( [tx('tools'), () => { menu = null; document.getElementById('dev').classList.add('open'); }]);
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
    if (ps.done) { if ((ps.done -= DT) <= 0) { padSetup = null; fmReturn(); } return; }
    if (hit.back) { padSetup = null; banner = tx('setupOff'); bannerT = 1.2; fmReturn(); return; }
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
    wr(tx(menu.where === 'level' ? 'paused' : 'menu'), W / 2, y0 + 8, { align: 'c', col: '#ffd36a' });
    menu.items.forEach(([lab], i) => { const s = typeof lab === 'function' ? lab() : lab, y = y0 + 24 + i * 16, on = i === menu.sel;
      if (on) { g.fillStyle = 'rgba(255,211,106,0.18)'; g.fillRect(x0 + 6, y - 4, 164, 14); } if (on) txt('>', x0 + 14, y, { col: '#fff' }); wr(s, OPTS.lang ? x0 + 162 : x0 + 26, y, { align: OPTS.lang ? 'r' : 'l', col: on ? '#fff' : '#b8aaa0' }); });
  }
  // hybrid camera (adaptation guide): look-ahead of camLookAhead tiles eases toward the facing side, so Hamo sits
  // behind the centre; a dead zone of +-camDeadZone tiles ignores small moves. Vertically it frames the surface Hamo
  // stands on (feet at camGroundLine of the screen) and ignores jumps unless he nears the top or bottom edge.
  function updateCamera(snap) {
    const h = hero, minX = L.bossO && L.bossO.active ? L.arena.gateX * B : 0; if (h.dead && !snap) return;
    const laT = h.face * C('camLookAhead') * B * (Math.abs(h.vx) > 20 || snap ? 1 : 0.6); camLA += (laT - camLA) * (snap ? 1 : 0.04);
    const want = h.x + h.w / 2 + camLA - W / 2, dz = C('camDeadZone') * B;
    if (snap) camX = want; else if (want > camX + dz) camX += (want - dz - camX) * 0.2; else if (want < camX - dz) camX += (want + dz - camX) * 0.2;
    camX = Math.max(minX, Math.min(camX, (L.arena && !(L.bossO && L.bossO.active) ? (L.arena.gateX + 1) * B : L.w * B) - W));   /* nothing of the boss room shows before he is in it */ cam = sp(camX);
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
  function drawSpring(x, y, comp) { const i = im[comp ? 'common/spring_1' : 'common/spring_0'], [w, h] = size(i); D(i, x + 8 - w / 2, y - h); }
  // the checkpoint: a ful cart, dark until Hamo passes it, then its lamp lights up with a warm glow
  function drawCart(x, ground, on) { const cart = on ? im['street/ful_cart'] : V('street/ful_cart', 'night+dim'), [w, h] = size(cart), cx = x + 8 - w / 2;
    if (on) { const fl = 1 + Math.sin(tick * 0.15) * 0.06, rg = g.createRadialGradient(x + 8, ground - h * 0.7, 2, x + 8, ground - h * 0.7, 46 * fl);
      rg.addColorStop(0, 'rgba(255,214,130,0.55)'); rg.addColorStop(1, 'rgba(255,170,80,0)'); g.fillStyle = rg; g.fillRect(x + 8 - 50, ground - h * 0.7 - 50, 100, 100); }
    D(cart, cx, ground - h); ART.shadow(cart, cx, ground); }
  function drawFlag(x, ground, on) { g.fillStyle = '#5b4636'; g.fillRect(x + 7, ground - 28, 2, 28); g.fillStyle = on ? '#3fbf5a' : '#d0402e'; g.fillRect(x + 9, ground - 27, 9, 6); g.fillStyle = '#fff'; g.fillRect(x + 11, ground - 25, 2, 2); }
  // owner's Hamo animations (prototypes/hamo_anim_test): idle, run, skid, jump for big and small, 2 art px per game px,
  // with a black outline, 2 art px (common/bk2); the big run is 20 frames from the owner's video of 2026-12-27.
  // f = [x in sheet, anchor x, feet y] per frame; the big skid frame is drawn facing left.
  const HAMO = {"big":{"idle":{"w":36,"h":68,"f":[[0,18,68],[36,18,68],[72,18,68],[108,18,68],[144,18,68],[180,18,68],[216,18,68],[252,18,68],[288,18,68],[324,18,68],[360,18,68],[396,18,68],[432,18,68],[468,18,68],[504,18,68],[540,18,68]]},"run":{"w":46,"h":70,"f":[[0,23,70],[46,23,70],[92,23,70],[138,23,70],[184,23,70],[230,23,70],[276,23,70],[322,23,70],[368,23,70],[414,23,70],[460,23,70],[506,23,70],[552,23,70],[598,23,70],[644,23,70],[690,23,70],[736,23,70],[782,23,70],[828,23,70],[874,23,70]]},"skid":{"w":74,"h":70,"f":[[0,24,70]]},"jump":{"w":47,"h":75,"f":[[0,24,75]]},"skidFacesLeft":true},"small":{"idle":{"w":32,"h":38,"f":[[0,16,38],[32,16,38],[64,16,38],[96,16,38],[128,16,38],[160,16,38],[192,16,38],[224,16,38]]},"run":{"w":48,"h":42,"f":[[0,28,42],[48,28,42],[96,28,42],[144,28,42],[192,28,42],[240,28,42],[288,28,42],[336,28,42],[384,28,42],[432,28,42],[480,28,42],[528,28,42],[576,28,42],[624,28,42],[672,28,42],[720,28,42],[768,28,42],[816,28,42]]},"skid":{"w":52,"h":44,"f":[[0,28,44]]},"jump":{"w":32,"h":41,"f":[[0,16,41]]},"skidFacesLeft":false}};
  // swimming (owner's 2 videos, 2026-12-23): swimstart = standing to swimming, swimfloat = treading water, swim = one stroke
  const SWIMF = {"small":{"swimstart":{"w":51,"h":40,"f":[[0,30,38],[51,30,38],[102,30,38],[153,30,38],[204,30,38],[255,30,38],[306,30,37],[357,30,37],[408,30,36],[459,30,36]]},"swimfloat":{"w":51,"h":38,"f":[[0,30,36],[51,30,36],[102,30,36],[153,30,36],[204,30,36],[255,30,36]]},"swim":{"w":52,"h":41,"f":[[0,31,36],[52,31,37],[104,31,37],[156,31,37],[208,31,37],[260,31,38],[312,31,38],[364,31,38],[416,31,38],[468,31,38],[520,31,38],[572,31,39],[624,31,39],[676,31,39],[728,31,38],[780,31,38],[832,31,38],[884,31,38],[936,31,38],[988,31,37],[1040,31,37],[1092,31,37],[1144,31,37],[1196,31,36],[1248,31,36],[1300,31,36],[1352,31,36],[1404,31,36],[1456,31,36],[1508,31,36],[1560,31,36]]}},"big":{"swimstart":{"w":39,"h":69,"f":[[0,20,68],[39,20,69],[78,20,69],[117,20,69],[156,20,69],[195,20,69],[234,20,69],[273,20,69]]},"swimfloat":{"w":36,"h":68,"f":[[0,18,69],[36,18,69],[72,18,70],[108,18,70],[144,18,70],[180,18,69],[216,18,69],[252,18,69]]},"swim":{"w":58,"h":68,"f":[[0,27,69],[58,27,69],[116,27,69],[174,27,69],[232,27,68],[290,27,68],[348,27,68],[406,27,68],[464,27,68],[522,27,67],[580,27,67],[638,27,67],[696,27,67],[754,27,67],[812,27,67],[870,27,66],[928,27,66],[986,27,66],[1044,27,66],[1102,27,66],[1160,27,66],[1218,27,66],[1276,27,66],[1334,27,66],[1392,27,66],[1450,27,67],[1508,27,67],[1566,27,67],[1624,27,67],[1682,27,67],[1740,27,67],[1798,27,68],[1856,27,68],[1914,27,68],[1972,27,68],[2030,27,68],[2088,27,69],[2146,27,69],[2204,27,69],[2262,27,69],[2320,27,69],[2378,27,69]]}}}, SWIM_PULL = { small: 14, big: 21 };   // SWIM_PULL: how many stroke frames are the fast half
  HAMO.big.crouch = { w: 40, h: 38, f: Array.from({ length: 16 }, (_, i) => [i * 40, 20, 38]) };   // from his own idle frames (art/raw/hamo_crouch_v1)
  Object.assign(HAMO.small, SWIMF.small); Object.assign(HAMO.big, SWIMF.big);
  let tintK = '';   // 'hamoSea' while drawing Hamo under water (2-3, owner accepted 2026-12-18)
  const HI = k => tintK ? V(k, tintK) : im[k];   // Hamo has black outlines everywhere (owner 2026-12-27; the coloured outline and its menu switch are gone)
  function drawHamo(size, anim, i, cx, feet, face, dead) { const set = HAMO[size][anim], img = HI('common/hamo_' + size + '_' + anim); if (!img || !img.width) return; const [sx, ax, by] = set.f[i % set.f.length], flip = (face < 0 ? -1 : 1) !== (anim === 'skid' && HAMO[size].skidFacesLeft ? -1 : 1);
    g.save(); g.imageSmoothingEnabled = 2 > R.S; g.translate(sp(cx), sp(dead ? feet - by / 2 : feet)); g.scale(flip ? -0.5 : 0.5, dead ? -0.5 : 0.5); const fw = set.f.length === 1 ? img.width : set.w; g.drawImage(img, sx, 0, fw, set.h, -ax, dead ? -set.h : -by, fw, set.h); g.imageSmoothingEnabled = false; g.restore(); }
  function drawPose(size, pose, cx, feet) { const i = HI('common/hamo_' + size + '_' + pose); if (!i || !i.width) return; g.save(); g.imageSmoothingEnabled = 2 > R.S; g.translate(sp(cx), sp(feet)); g.drawImage(i, -i.width / 4, -i.height / 2, i.width / 2, i.height / 2); g.imageSmoothingEnabled = false; g.restore(); }
  // galabeya cape on big Hamo (art from _qa/cape_test, 2 art px per game px like Hamo): a cape layer behind the idle and
  // run frames, hung from each frame's back-of-neck anchor, a collar knot over him, a jump frame with the cape, and the
  // gliding pose while he glides
  const CAPE = {"run":[[12,27],[12,27],[12,28],[12,28],[12,27],[12,26],[12,26],[12,25],[12,25],[12,26],[12,27],[12,27],[12,28],[12,28],[12,27],[12,26],[12,26],[12,25],[12,25],[12,26]],"idle":[[7,25],[7,25],[7,25],[7,25],[7,25],[7,25],[7,24],[7,24],[7,24],[7,24],[7,24],[7,24],[7,24],[7,24],[7,25],[7,25]],
    off: { run: [9 - 40 - 23, 4 - 26], idle: [0 - 24 - 7, 2 - 25] }, knot: [1, -1], jumpKnot: [12, 29] };
  const SWIM_NECK = {"swimstart":[9,23],"swimfloat":[7,23],"swim":[16,23]};   // back of the neck in each swim sheet, where the cape hangs
  function drawCapeHamo(anim, i, cx, feet, face) {
    const t = tick / 60, c4 = Math.floor(t * (hero.glide ? 12 : anim === 'run' ? 12 : anim === 'idle' ? 5 : 10)) % 4, cimg = n => HI('common/' + n);
    g.save(); g.imageSmoothingEnabled = 2 > R.S; g.translate(sp(cx), sp(feet)); g.scale(face < 0 ? -0.5 : 0.5, 0.5);
    if (hero.glide) { const gi = cimg('glide_' + c4); if (gi.width) g.drawImage(gi, -Math.round(gi.width / 2) - 4, -gi.height - 1 + Math.round(Math.sin(t * 6))); }
    else if (anim === 'jump') { const ji = cimg('jumpcape_' + c4); if (ji.width) g.drawImage(ji, -24 - 40, -75); g.drawImage(cimg('knot'), -24 + CAPE.jumpKnot[0] + CAPE.knot[0], -75 + CAPE.jumpKnot[1] + CAPE.knot[1]); }
    else if (anim === 'skid') { const sk = HAMO.big.skid.f[0], im2 = HI('common/hamo_big_skid'), cp = cimg('runcape_' + c4), nx = 38, ny = 26;   // the skid picture faces left, so everything is mirrored with it
      g.scale(-1, 1); if (cp.width) { g.save(); g.translate(-sk[1] + nx, -sk[2] + ny); g.scale(-1, 1); g.drawImage(cp, CAPE.off.run[0], CAPE.off.run[1]); g.restore(); }
      g.drawImage(im2, -sk[1], -sk[2]); g.save(); g.translate(-sk[1] + nx, -sk[2] + ny); g.scale(-1, 1); g.drawImage(cimg('knot'), CAPE.knot[0], CAPE.knot[1]); g.restore(); }
    else { const sw = anim.startsWith('swim'), k = anim === 'run' || sw ? 'run' : 'idle', cr = anim === 'crouch', set = HAMO.big[sw || cr ? anim : k], f = i % set.f.length, [sx, ax, by] = set.f[f], a = sw ? SWIM_NECK[anim] : cr ? [CAPE.idle[f][0] + 2, CAPE.idle[f][1] - 2] : CAPE[k][f], ci = cimg(k + 'cape_' + c4);
      if (cr) { g.save(); g.beginPath(); g.rect(-80, -90, 160, 90); g.clip(); }   // crouched: the cape lies down to the floor and no further
      if (ci.width) g.drawImage(ci, -ax + a[0] + CAPE.off[k][0], -by + a[1] + CAPE.off[k][1]);
      if (cr) g.restore(); g.drawImage(HI('common/hamo_big_' + (sw || cr ? anim : k)), sx, 0, set.w, set.h, -ax, -by, set.w, set.h);
      g.drawImage(cimg('knot'), -ax + a[0] + CAPE.knot[0], -by + a[1] + CAPE.knot[1]); }
    g.imageSmoothingEnabled = false; g.restore();
  }
  const dirHeld = () => held.left || held.right;
  // wings for flying pots, drawn in code (owner 2026-12-18): three feathers rasterised on a half-game-pixel grid with an outline,
  // like the game's outlined sprites; 6 flap frames (the wing swings from up to down) cached as small canvases
  const WCOL = ['#2a1c1c', '#fbf6ea', '#c9bfb2'], WF = [], WR = [1, 17];   // root cell inside the 26 x 28 cell frame
  for (let k = 0; k < 6; k++) { const th = (25 + 45 * Math.cos(k / 6 * 2 * Math.PI)) * Math.PI / 180, cv = document.createElement('canvas'); cv.width = 26; cv.height = 28;
    const c2 = cv.getContext('2d'), F = [[th + 0.32, 17, 5], [th, 14.5, 4.6], [th - 0.36, 11, 4]], cell = (x, y) => { let v = 0;
      for (const [an, len, wd] of F) { const dx = x + 0.5 - WR[0], dy = WR[1] - (y + 0.5), u = dx * Math.cos(an) + dy * Math.sin(an), w = -dx * Math.sin(an) + dy * Math.cos(an);
        if (((u - len / 2) / (len / 2)) ** 2 + (w / (wd / 2)) ** 2 <= 1) v = Math.max(v, w < -wd * 0.12 ? 2 : 1); } return v; };
    for (let y = 0; y < 28; y++) for (let x = 0; x < 26; x++) { let v = cell(x, y);
      if (!v && (cell(x + 1, y) || cell(x - 1, y) || cell(x, y + 1) || cell(x, y - 1))) v = -1;
      if (v) { c2.fillStyle = WCOL[v < 0 ? 0 : v]; c2.fillRect(x, y, 1, 1); } }
    WF.push(cv); }
  const OBOX = new Map();   // the enemy image's visible body, in game px: [x0, y0, x1, y1]
  function obox(img) { if (OBOX.has(img)) return OBOX.get(img); let r = [0, 0, img.width, img.height];
    try { const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const c2 = cv.getContext('2d'); c2.drawImage(img, 0, 0);
      const d = c2.getImageData(0, 0, img.width, img.height).data; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
      for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) if (d[(y * img.width + x) * 4 + 3] > 100) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 >= 0) r = [x0, y0, x1 + 1, y1 + 1]; } catch (e) { }
    const dn = img.den || 1; r = r.map(v => v / dn); OBOX.set(img, r); return r; }
  // the 2-9 boss: body middle (px from the picture's left edge) per pose, so the pose changes never make him jump sideways
  const AMM_MID = { walk_0: 27, walk_1: 27, aim: 23.5, throw: 33, hurt: 18, down: 20 };
  function drawAmm(b) { const pose = b.deadT ? 'down' : b.st === 'walk' ? 'walk_' + (b.active ? Math.floor(b.t * 5) % 2 : 1) : b.st, pic = im['bride/amm_' + pose], [w, h2] = size(pic), cx = sp(b.x + b.w / 2 - cam), fy = b.y + b.h;
    if (!(b.inv > 0 && b.inv < 0.7 && !b.deadT && (tick >> 2) % 2)) { g.save(); g.translate(cx, sp(fy)); g.scale(b.face > 0 ? -1 : 1, 1); D(pic, -AMM_MID[pose], -h2); g.restore(); }
    if (b.active && !b.deadT) for (let i = 0; i < C('bossHp'); i++) { g.fillStyle = i < (L.intro ? L.intro.hp : b.hp) ? '#e83a2a' : '#40303a'; g.fillRect(cx - 13 + i * 9, b.y - 12, 7, 4); } }
  function drawWings(x, top, ew, eh, img) { const fr = WF[Math.floor(tick / 4) % 6], [bx0, by0, bx1, by1] = obox(img), ry = top + by0 + (by1 - by0) * 0.3, q = 0.5;
    g.imageSmoothingEnabled = false;
    g.drawImage(fr, x + bx1 - 2.5 - WR[0] * q, ry - WR[1] * q, 13, 14);
    g.save(); g.translate(x + bx0 + 2.5 + WR[0] * q, 0); g.scale(-1, 1); g.drawImage(fr, 0, ry - WR[1] * q, 13, 14); g.restore(); }
  // the walking enemies (Playtest 4). The pictures look left, so one that goes right is mirrored
  const WALK = { pot: [4, 7], dome: [2, 8], tea: [2, 9] };   // frames, ticks each
  function drawWalker(p) { if ((p.dead > 0.6 && !p.ko) || p.y > worldH) return; const x = sp(p.x - cam), py = sp(p.y); if (x < -24 || x > W + 8) return;
    const kind = p.dome || (L.theme === 'bride' && L.id !== 9) ? 'dome' : L.theme === 'bride' ? 'tea' : 'pot', dir = kind === 'tea' ? 'bride/' : 'common/';
    if (L.potSuf === undefined) { const s = (L.theme === 'metro' || L.theme === 'sewer' || L.look === 'night' ? '' : 'b') + (L.world === 2 ? 'a' : ''); L.potSuf = s && '_' + s; }   // burnt clay where the level is bright: the light clay has the sunset's own brightness
    const I = n => im[dir + kind + '_' + n + (kind === 'pot' ? L.potSuf : '')], face = (p.fly ? (p.fly.kind === 'h' ? p.vx : hero.x - p.x) : p.vx) > 0 ? -1 : 1;
    const put = (i, up) => { const [w, h] = size(i); g.save(); g.translate(x + 8, up ? py + 8 : py + 16.25); g.scale(p.tray ? 1 : face, up ? -1 : 1); D(i, -w / 2, up ? -h / 2 : -h); g.restore(); };
    if (p.tray) { if (p.vx) { const s = Math.sign(p.vx); g.fillStyle = 'rgba(255,250,235,0.75)'; for (const [d, y, l] of [[11, 5, 7], [13, 9, 10], [11, 13, 6]]) { const k = (tick >> 2) % 2 * 2; g.fillRect(s > 0 ? x + 8 - d - l + k : x + 8 + d - k, py + y, l, 0.75); } }   // speed lines: a sliding dome hurts
      put(im[p.vx ? 'common/shell_' + (Math.floor((p.spin || 0) * 14) % 3) : 'common/dome_lid'], !!p.ko); return; }
    if (p.ko) { put(kind === 'dome' ? im['common/dome_lid'] : I('ko'), true); return; }
    if (p.dead) { put(kind === 'dome' ? im['common/dome_lid'] : I('flat')); return; }
    const [n, every] = WALK[kind], i = I(p.fly ? 0 : Math.floor(tick / every) % n); if (p.fly) { const [w, h] = size(i); drawWings(x + 8 - w / 2, py + 16.25 - h, w, h, i); }
    put(i); }
  // the 1-9 boss: a real big tea glass (Playtest 4), body middle per pose so he never jumps sideways
  const TEA_MID = { 0: 18.1, 1: 14.8, hurt: 15.7, down: 16.2 };
  function drawTeaBoss(b) { const pose = b.deadT ? 'down' : b.inv > 0.5 ? 'hurt' : (tick / 10 | 0) % 2, i = im['bride/boss_' + pose], [, h] = size(i); g.save(); g.translate(sp(b.x + b.w / 2 - cam), sp(b.y + b.h) + 0.25); g.scale(b.face > 0 ? -1 : 1, 1); D(i, -TEA_MID[pose], -h); g.restore(); }
  // the jellyfish stings from every side: a small spark every second or so says so
  function drawSting(x, y, t) { const k = Math.floor(t * 60) % 70; if (k > 11) return; const s = k > 5 ? 1 : -1; g.fillStyle = k % 6 < 3 ? '#fff27a' : '#ffffff';
    for (const d of [-1, 1]) for (const [a, b] of [[0, 0], [1, 1], [0, 2], [1, 3], [2, 4]]) g.fillRect(x + 8 + d * (11 + a * 0.75) - 0.5, y + 8 + s * (b - 2) * 1.25, 1, 1.25); }
  // which swim frame: h.swM = start / float / stroke / land, h.swT = seconds in it. A press always strokes; from the seabed he first
  // lifts off into the swimming pose; when he lands he stands up again (or runs on at once)
  function swimStep(h, press) { const onG = tick - h.lastGround <= 3, sz = h.big ? 'big' : 'small', S = SWIMF[sz], t1 = S.swimstart.f.length / C('swimStartFps'), pull = C('swimPullTime'), back = C('swimReturnTime'); h.swT = (h.swT || 0) + DT;
    if (onG) { if (h.swM && h.swM !== 'land') { h.swM = 'land'; h.swT = 0; } if (h.swM && (h.swT >= t1 || Math.abs(h.vx) > 4)) h.swM = ''; return; }
    if (!h.swM || h.swM === 'land') { h.swM = 'start'; h.swT = 0; h.swGo = press; }
    else if (press) { if (h.swM === 'start') h.swGo = true; else if (h.swM === 'float') { h.swM = 'stroke'; h.swT = 0; }
      else if (h.swT > pull) h.swT = pull * Math.min(0.5, 1 - Math.min(1, (h.swT - pull) / back)); }   // stroke again before the arms are back: pull from where they are
    if (h.swM === 'start' && h.swT >= t1) { h.swM = h.swGo ? 'stroke' : 'float'; h.swT = 0; h.swGo = false; }
    if (h.swM === 'stroke' && h.swT >= pull + back) { h.swM = 'float'; h.swT = 0; } }
  function swimAnim(h, sz) { const S = SWIMF[sz], n = S.swimstart.f.length; if (h.swM === 'start' || h.swM === 'land') { const i = Math.min(n - 1, Math.floor(h.swT * C('swimStartFps'))); return ['swimstart', h.swM === 'land' ? n - 1 - i : i]; }
    if (h.swM === 'stroke') { const N = S.swim.f.length, a = SWIM_PULL[sz], pull = C('swimPullTime'); return ['swim', Math.min(N - 1, Math.floor(h.swT < pull ? h.swT / pull * a : a + (h.swT - pull) / C('swimReturnTime') * (N - a)))]; }
    const m = S.swimfloat.f.length, i = Math.floor(h.swT * C('swimFloatFps')) % (2 * m - 2); return ['swimfloat', i < m ? i : 2 * m - 2 - i]; }
  function heroAnim(h, sz) { if (L.water && h.swM && !h.dead) return swimAnim(h, sz || (h.big ? 'big' : 'small')); const onG = tick - h.lastGround <= 3; if (h.crouch && !h.dead && (sz || 'big') === 'big') return ['crouch', Math.floor(tick / 10)]; if (h.dead || !onG) return ['jump', 0]; if (h.skid || (h.skidT > 0 && dirHeld())) return ['skid', 0]; if (Math.abs(h.vx) > 4) return ['run', Math.floor(h.ph || 0)]; return ['idle', Math.floor(tick / 10)]; }
  function drawHero(x, y, face, flip, small) { const s = im[small ? 'common/hamo_small' : 'common/hamo_run_black']; g.save(); g.translate(Math.round(x) + (face < 0 ? s.width : 0), Math.round(y) + (flip ? s.height : 0)); g.scale(face < 0 ? -1 : 1, flip ? -1 : 1); g.drawImage(s, 0, 0); g.restore(); }
  function drawLevel() {
    const th = THEMES[L.theme]; Object.assign(R, { S, cam, camY, OY, tick, L, hero });
    g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false;
    th.bg(L);
    g.setTransform(S, 0, 0, S, 0, (OY - camY) * S);
    if (th.decor) th.decor(L); if (th.pits) th.pits(L); drawTrain();
    const c0 = Math.max(0, Math.floor(cam / B) - 1), c1 = Math.min(L.w - 1, c0 + W / B + 2), r0 = Math.max(0, Math.floor(camY / B) - 1), r1 = Math.min(L.h - 1, r0 + Math.ceil(VH / B) + 2);
    drawItems(); // drawn before the tiles: they rise out from behind their block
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
    }
    if (th.edges) th.edges(L); if (th.flows) th.flows(L);
    ART.puddles(L);   // slippery ground = dirty water spilled on it (owner 2026-12-23)
    ART.propShadows(L); drawBossDoors();
    drawPlats();
    for (const s of L.springs) drawSpring(s.x - cam, s.base, s.t > 0);
    const fl = L.GY * B;
    for (const c of L.chand) { const ci = im['bride/chandelier'], [cw, chh] = size(ci); if (c.x - cam < -cw || c.x - cam > W || (c.st === 3 && c.t > 0.5)) continue;
      if (c.st === 3) { g.globalAlpha = 1 - c.t / 0.5; g.drawImage(ci, c.x - cam - 4, c.y + chh * 0.4, cw + 8, chh * 0.6); g.globalAlpha = 1; continue; }
      D(ci, c.x - cam + (c.st === 1 ? ((tick >> 1) % 2 ? 1 : -1) : 0), c.y); }
    drawTraps();
    for (const d of L.debris) { const sw = d.img.width / 2, sh = d.img.height / 2; g.drawImage(d.img, (d.q % 2) * sw, (d.q >> 1) * sh, sw, sh, d.x - cam, d.y, 8, 8); }
    for (const b of L.bars || []) { if (b.cx < cam - 60 || b.cx > cam + W + 60) continue; barBalls(b).forEach(([x, y], j) => { const i = im['bride/fireball_' + ((tick >> 2) + j) % 3]; D(i, x - 4.5 - cam, y - 4.5); }); }
    L.cps.forEach((x, i) => { const sx = x * B - cam; if (sx > -60 && sx < W + 20) drawCart(sx, cpRow(i) * B, i <= L.cpReached); });
    const fr = (tick >> 3) % 4, spin = c => SPIN[((tick >> 2) + Math.round(c.x / B)) % SPIN.length];   // each column of coins turns a step later, and the thin edge shows half as long
    for (const c of L.coins) if (!c.got && c.x - cam > -8 && c.x - cam < W) drawPound(spin(c), c.x - cam, c.y);
    if (L.bigc && !L.bigc.got) { const b = L.bigc, i = im['common/big_' + [0, 1, 2, 3][(tick >> 3) % 4]], [w, h2] = size(i); if (b.had) g.globalAlpha = 0.35; D(i, b.x - w / 2 - cam, b.y - h2 / 2 + Math.sin(tick / 22) * 1.5); g.globalAlpha = 1; }
    for (const p of L.pots) drawWalker(p);
    for (const j of L.jel) { if (j.dead > 2) continue; const x = sp(j.x - cam); if (x < -20 || x > W) continue; const pic = im['alex/j4/jelly_' + jellyFrame(j)], [jw] = size(pic); D(pic, x + 8 - jw / 2, sp(j.y) - 2); if (!j.dead) drawSting(x, sp(j.y), j.t); }   // jellyfish
    for (const f of L.fish) { if (f.dead > 2) continue; const x = sp(f.x + 8 - cam), y = sp(f.y + 10); if (x < -20 || x > W + 20) continue; const pic = im['alex/r4/fish_' + (f.dead ? 2 : Math.floor(tick / 9) % 2)], [w, h2] = size(pic); g.save(); g.translate(x, y); g.scale(f.face, f.dead ? -1 : 1); D(pic, -w / 2, -h2 / 2); g.restore(); }
    if (L.bossO && L.bossO.amm) drawAmm(L.bossO);
    const b = L.bossO; if (b && !b.amm && !(b.deadT > 1.2)) { const x = b.x - cam - 2; if (!(b.inv > 0 && (tick >> 2) % 2)) drawTeaBoss(b);
      if (b.active && !b.deadT) for (let i = 0; i < C('bossHp'); i++) { g.fillStyle = i < (L.intro ? L.intro.hp : b.hp) ? '#e83a2a' : '#40303a'; g.fillRect(b.x - cam + 2 + i * 9, b.y - 10, 7, 4); } }
    for (const s of L.slip) { const p = im['bride/amm_shebsheb'], [w, h2] = size(p); g.save(); g.translate(sp(s.x - cam), sp(s.y)); g.rotate(Math.floor(s.t * 12) % 4 * Math.PI / 2); g.scale(s.vx > 0 ? -1 : 1, 1); D(p, -w / 2, -h2 / 2); g.restore(); }
    if (L.brideX) { const bi = im['gags/bride_npc'], [bw, bh] = size(bi); if (L.bossO) g.globalAlpha = Math.min(1, Math.max(0, (L.bossO.deadT - 0.6) * 2)); D(bi, Math.round(L.brideX - cam), L.GY * B - bh); g.globalAlpha = 1; }
    drawZip(); drawLadder(); drawDaylight(); drawSuck();
    if (L.goal && L.goal.pole) { const gl = L.goal, cap = im['common/pole_cap'], sh = im['common/pole_shaft'], bs = im['common/pole_base'], sg = im[L.sign || 'common/sign_' + L.id];
      const [cw, ch] = size(cap), [, shh] = size(sh), [, bh] = size(bs), x = Math.round(gl.px - cw / 2 - cam), top = gl.top * B, foot = gl.base * B;
      for (let y = top + ch; y < foot - bh; y += shh) D(sh, x, Math.min(y, foot - bh - shh)); D(cap, x, top); D(bs, x, foot - bh);
      if (sg && sg.width) D(sg, Math.round(gl.px + 2 - cam), Math.round(gl.signY)); }   // the sign hangs on the right of the pole like a flag
    tintK = L.water ? 'hamoSea' : '';
    drawRide(); drawSmoke();
    const h = hero; if (L.intro) g.globalAlpha = L.intro.fade; if (!(L.ride && L.ride.inside) && !(L.intro && !L.intro.fade) && !(h.inv > 0 && !(h.hurtT > 0) && (tick >> 2) % 2 && !OPTS.flash)) { const small = h.flashT > 0 && !OPTS.flash ? (tick >> 2) % 2 === (h.big ? 1 : 0) : !h.big;
      const size = small ? 'small' : 'big', [an, fi] = heroAnim(h, size), into = L.ride && L.ride.kind === 'bus' && L.ride.hop > 0.12;
      const down = L.ride && L.ride.kind === 'suck' && L.ride.st !== 'pull'; if (down) { g.save(); g.beginPath(); g.rect(0, camY - 40, W, L.goal.y * B + 3 - camY + 40); g.clip(); }   // the part of him inside the pipe is hidden
      if (into) { g.save(); g.beginPath(); g.rect(L.ride.x + 53.5 - cam, L.goal.base * B - BUS.h + 9, 14.5, 36); g.clip(); }   // half-way through the hop only the part in the doorway shows
      const pose = h.dead ? (h.dirty ? 'dirtydead' : (h.pit ? h.vy < 0 || h.hang > 0 : h.deadT < C('deathHold')) ? 'hurt' : 'dead') : h.hurtT > 0 ? 'hurt' : h.pose;   // the owner's front and back views (2026-12-24)
      const body = () => { g.save(); g.translate(0, platGive(h.plat)); if (pose) drawPose(h.hurtT > 0 ? 'big' : size, pose, h.x + h.w / 2 - cam, h.y + h.h); else if (size === 'big' && h.cape && !h.dead) drawCapeHamo(an, fi, h.x + h.w / 2 - cam, h.y + h.h, h.face); else drawHamo(size, an, fi, h.x + h.w / 2 - cam, h.y + h.h, an === 'skid' ? (size === 'big' ? h.face : -h.face) : h.face, h.dead);
      if (size === 'big' && h.fire && !pose) drawBigCig(h); g.restore(); }; drawSmell(false); if (h.fes > 0 && !h.dead) drawGlowing(h, body); else body(); drawSmell(true); if (into || down) g.restore(); } tintK = ''; g.globalAlpha = 1;
    drawDust(); drawFire(); if (L.intro) drawBossDark();
    if (debugOn) drawDebug();
    if (th.post) th.post(L);
    if (bubble) { const up = Math.min(1, (bubble.t0 - bubble.t) * 8), [ax, ay] = bubble.at(); if (bubble.f === null) bubble.f = BUBBLES.pick(bubble.key, ax, ay, bubbleCost);
      g.setTransform(S, 0, 0, S, 0, (OY - camY) * S); g.globalAlpha = Math.min(1, bubble.t * 4);
      BUBBLES.draw(g, bubble.key, ax - cam, ay + (1 - up) * 6, bubble.f, W); g.globalAlpha = 1; }
    g.setTransform(S, 0, 0, S, 0, (OY - camY) * S); g.globalAlpha = 1; drawPops(fr);
    g.setTransform(S, 0, 0, S, 0, 0);
    if (state === 'iris') drawIris(); if (L.intro) drawBossCard(); if (state === 'clear') { g.fillStyle = '#0a0e1e'; g.fillRect(0, 0, W, VH); }
    hud();
    if (bannerT > 0 && banner) drawBanner();
    if (state === 'clear') drawCard();
  }
  /** The game's own words: pixel letters for English, the system font for Arabic. (x, y) = where the pixel letters' top would be. */
  function wr(s, x, y, o = {}) { if (AR_RE.test(s)) arT(s, x, y + 3.5 * (o.scale || 1), { align: o.align || 'l', col: o.col, size: 10 * (o.scale || 1) }); else txt(s, x, y, o); }
  // hints: see-through black with white text (owner rule), one or two lines
  function drawBanner() { const lines = [].concat(banner); g.font = 'bold 12px Tahoma, "Segoe UI", Arial'; const bw = Math.max(...lines.map(s => AR_RE.test(s) ? g.measureText(s).width : s.length * 6)), hh = lines.length * 14 + 6;
    g.fillStyle = 'rgba(10,14,30,0.6)'; g.fillRect(Math.round(W / 2 - bw / 2 - 10), BANNER_Y, Math.ceil(bw + 20), hh);
    lines.forEach((s, i) => AR_RE.test(s) ? arT(s, W / 2, BANNER_Y + 10 + i * 14, { align: 'c', size: 12 }) : txt(s, W / 2, BANNER_Y + 7 + i * 14, { align: 'c' })); }
  // the score card: big Hamo beside what he brought home: time, coins, the secret coin, the score
  function drawCard() { const x0 = W / 2 - 132, y = 76, mid = W / 2 + 28, left = Math.max(0, Math.ceil(time)) * C('timeScore'), old = ((save.stats || {})[skey(L.id)] || {}).score || 0, got = L.coins.filter(c => c.got).length;
    g.fillStyle = 'rgba(30,18,12,0.96)'; g.fillRect(x0, y, 264, 118); g.strokeStyle = '#d9874a'; g.lineWidth = 1; g.strokeRect(x0 + 0.5, y + 0.5, 263, 117);
    g.fillStyle = 'rgba(255,211,106,0.12)'; g.fillRect(x0 + 10, y + 10, 62, 98); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x0 + 24, y + 93, 34, 3); drawHamo('big', 'idle', Math.floor(tick / 10), x0 + 41, y + 94, 1, false);
    wr(tx('clear'), mid, y + 10, { align: 'c', col: '#ffe08a' }); wr(tx('bonus', String(left).padStart(5, '0')), mid, y + 26, { align: 'c' });
    wr(tx('done', clock(runT)) + '   ' + tx('deaths', runDeaths), mid, y + 41, { align: 'c', col: '#9fe0ff' });
    const n = 'x' + got + '/' + L.coins.length, w = n.length * 6, bc = im['common/big_map'], [cw, ch] = size(bc), cx = Math.round(mid - (w + 14 + (L.bigc ? 20 + cw : 0)) / 2); drawPound(0, cx, y + 53); txt(n, cx + 13, y + 57);
    if (L.bigc) D(L.bigc.got || L.bigc.had ? bc : V('common/big_map', 'unfound'), cx + 13 + w + 14, y + 60.5 - ch / 2);   // the secret coin: gold once found, grey until then
    wr(tx('score', String(runScore).padStart(6, '0')), mid, y + 76, { align: 'c' });
    if (time <= 0 && runScore > old) wr(tx('newBest'), mid, y + 92, { align: 'c', col: '#9fe07a' }); else if (old) wr(tx('best', String(old).padStart(6, '0')), mid, y + 92, { align: 'c', col: '#cfd6ff' }); }
  // World 2's castle traps. The falafel and its splash are drawn over the honey; a pot hangs on the same chain as the cakes
  function drawTraps() { const on = x => x > cam - 40 && x < cam + W + 40, fl = L.GY * B, I = k => im['bride/' + k];
    for (const j of L.jet) { if (!on(j.x)) continue; const [st, k] = jetNow(j), sv = I('stove'), [w, h] = size(sv), x = sp(j.x - cam);
      g.fillStyle = '#17121f'; g.fillRect(x - STOVE_X - 1.5, fl, w + 3, h + 1.5); D(sv, x - STOVE_X, fl);   // it sits in a dark hole in the floor block, its top level with the ground
      if (st === 1) { const f = I('flame_s'), [fw, fh] = size(f); D(f, x - fw / 2 + ((tick >> 2) % 2 ? 0.25 : -0.25), fl - fh + 2); }
      if (st === 2) { const f = I('flame_' + (tick >> 2) % 3), [fw, fh] = size(f), hh = C('jetTiles') * B * k; g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0, f.width, f.height * Math.min(1, hh / fh), x - fw / 2, sp(fl + 2 - Math.min(hh, fh)), fw, Math.min(hh, fh)); } }
    for (const p of L.hop) { if (!on(p.x)) continue; const q = hopNow(p), x = sp(p.x - cam), sf = k => { const i = I('splash_' + k), [w, h] = size(i); D(i, x - w / 2, fl + 9 - h); };
      if (q.y !== null) { const i = I('falafel_' + (tick >> 2) % 2), [w, h] = size(i), y = sp(q.y); g.save(); g.beginPath(); g.rect(x - 40, -400, 80, fl + 10 + 400); g.clip(); g.translate(x, y); g.scale(1, q.up ? 1 : -1); D(i, -w / 2, -w / 2); g.restore(); if (L.GY * B + 12 - q.y < 26) sf(1); }
      else if (q.wait < 0.55) sf(0); else if (q.ago < 0.14) sf(1); }
    const [cw, chh] = size(im['bride/chain']), top = (L.ceil || 2) * B;
    for (const s of L.slam) { if (!on(s.x)) continue; const i = I(s.st === 1 || s.st === 2 || s.st === 3 ? 'halla_angry' : 'halla_calm'), [w, h] = size(i), x = sp(s.x - cam) + (s.st === 1 ? ((tick >> 1) % 2 ? 1 : -1) : 0), y = sp(s.y);
      g.save(); g.beginPath(); g.rect(x - 20, top - 1, 40, Math.max(0, y + 4 - top)); g.clip(); for (let q = y + 3 - chh; q > top - chh; q -= chh) D(im['bride/chain'], x - cw / 2, q); g.restore();
      if (s.st < 3) { g.fillStyle = s.st ? 'rgba(94,21,34,0.6)' : 'rgba(0,0,0,0.18)'; g.beginPath(); g.ellipse(x, s.floor + 1, w * 0.42, 2.5, 0, 0, 7); g.fill(); }   // its shadow shows where it lands: faint while it hangs, dark red once it shakes
      D(i, x - w / 2, y); } }
  // score numbers and block coins: drawn over Hamo, the enemies and the bubbles, with a dark edge so they read on anything
  function drawPops(fr) { for (const p of pops) { const x = Math.round(p.x - cam), y = Math.round(p.y - (30 - p.t) / 2);
    if (!p.txt && !p.coins) { drawPound(fr, x, p.y - (24 - p.t)); continue; }
    const s = p.txt || '+' + p.coins, tx = p.coins ? x + 13 : x, col = p.coins || +s >= 1000 ? '#ffe08a' : '#fff'; if (p.coins) drawPound(fr, x, y - 4);
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) txt(s, tx + a, y + b, { col: '#1a1020', shadow: false }); txt(s, tx, y, { col, shadow: false }); } }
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
    const t = String(Math.max(0, Math.ceil(time))).padStart(3, '0'), pts = String(runScore).padStart(6, '0'), n = 'x' + String(save.coins).padStart(2, '0'); g.fillStyle = 'rgba(10,14,30,0.35)'; g.fillRect(0, 0, W, 24);   // a thin dark strip, so the numbers read on any sky
    if (cv.clientWidth < 560) { const o = { scale: 1.5 };   // upright phone: the picture is small, so only the numbers, half as big again
      txt(pts, 10, 7, o); drawPound(0, 106, 5); txt(n, 120, 7, o); txt('#x' + save.lives, 206, 7, { scale: 1.5, col: '#ff8a8a' }); txt(world + '-' + L.id, 300, 7, o); txt(t, W - 12, 7, { scale: 1.5, align: 'r' }); return; }
    const q = W / 384; wr(tx('hamo'), 12, 4); txt(pts, 12, 13);   // this try's points; the total is on the map
    drawPound(0, Math.round(92 * q), 7); txt(n, Math.round(92 * q) + 10, 10); txt('#x' + save.lives, Math.round(150 * q), 10, { col: '#ff8a8a' });
    wr(tx('world'), Math.round(214 * q), 4); txt(world + '-' + L.id, Math.round(214 * q) + 6, 13); wr(tx('time'), W - 54, 4); txt(t, W - 48, 13);
  }
  function drawMapBg(dim) { g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(world === 2 && im.map2 ? im.map2 : im.map, 0, 0, W, VH); g.imageSmoothingEnabled = false; if (dim) { g.fillStyle = `rgba(8,10,24,${dim})`; g.fillRect(0, 0, W, VH); } }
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
    if (world === 1) { const [sx, sy, sw, sh] = SHOP_SIGN.map(v => v * MS);   // World 2's map has a readable sign of its own
    g.fillStyle = '#f4ead2'; g.fillRect(Math.round(sx), Math.round(sy), Math.round(sw), Math.round(sh)); g.strokeStyle = '#b8322a'; g.lineWidth = 1; g.strokeRect(Math.round(sx) + 0.5, Math.round(sy) + 0.5, Math.round(sw) - 1, Math.round(sh) - 1);
    let fz = Math.round(sh * 0.74); g.font = `bold ${fz}px Tahoma, "Segoe UI", Arial`; const tw = g.measureText('البقال').width; if (tw > sw * 0.86) { fz = Math.floor(fz * sw * 0.86 / tw); g.font = `bold ${fz}px Tahoma, "Segoe UI", Arial`; } g.fillStyle = '#b8322a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('البقال', sx + sw / 2, sy + sh / 2 + 0.5); }
    const fs = Math.max(5, Math.round(VH / 45));
    for (const [k, [x, y]] of Object.entries(NODES)) { if (k === 'shop') continue; const Lv = LEVELS[+k - 1], cx = x * MS, cy = y * MS;
      const r = 38 * MS, bc = im['common/big_map'], [bw, bh] = size(bc), below = cy + r + fs * 2 + bh < VH - 25, ly = below ? cy + r + fs * 0.9 : cy - r - 15 - bh - fs * 0.9;   // above: clear of Hamo standing on the node
      const lx = Math.max(30, Math.min(W - 30, cx)), found = !!(save.big && save.big[skey(+k)]);   // under each name: the level's big coin, gold once found, a dark empty coin until then (owner 2026-12-23)
      if (bw) D(found ? bc : V('common/big_map', 'unfound'), lx - bw / 2, Math.round(ly + fs * 1.05));
      plate(Lv.ar || Lv.name, lx, Math.round(ly), Math.round(fs * 1.4), nodeOpen(+k) ? '#fff3c4' : '#a9a9bc', 'rgba(20,14,30,0.82)', nodeOpen(+k) ? '#d9874a' : '#55556a', !!Lv.ar); }   /* Arabic level names, owner 2026-12-17 */
  }
  function drawMap() {
    drawMapBg(0);
    for (const [k, [x, y]] of Object.entries(NODES)) { if (k === 'shop') continue; const n = +k, sx = x * MS, sy = y * MS;
      if (!nodeOpen(n)) { g.fillStyle = 'rgba(10,12,30,0.62)'; g.beginPath(); g.arc(sx, sy, 7.5, 0, 7); g.fill(); g.fillStyle = '#c8c8d8'; g.fillRect(sx - 2, sy - 1, 5, 4); g.strokeStyle = '#c8c8d8'; g.lineWidth = 1; g.beginPath(); g.arc(sx + 0.5, sy - 2, 2, Math.PI, 0); g.stroke(); }
      else if (ws().done[n]) { g.strokeStyle = '#59e36a'; g.lineWidth = 1.5; g.beginPath(); g.arc(sx, sy, 8.5, 0, 7); g.stroke(); } }
    const lk = MAPS[world].lock; if (lk && !nodeOpen(lk[2])) { const sx = lk[0] * MS, sy = lk[1] * MS; g.fillStyle = 'rgba(10,12,30,0.72)'; g.beginPath(); g.arc(sx, sy, 7.5, 0, 7); g.fill(); g.fillStyle = '#e8c45a'; g.fillRect(sx - 3, sy - 1, 7, 5); g.strokeStyle = '#e8c45a'; g.lineWidth = 1.2; g.beginPath(); g.arc(sx + 0.5, sy - 2, 2.5, Math.PI, 0); g.stroke(); }   // the padlock on the road
    drawMapLabels();
    const bob = map.path ? ((tick >> 3) % 2) : 0; drawHamo('small', map.path ? 'run' : 'idle', map.path ? Math.floor(tick / 2.5) : Math.floor(tick / 10), map.x * MS, map.y * MS + 1, map.face, false);
    // panel
    g.fillStyle = 'rgba(12,10,28,0.78)'; g.fillRect(0, 0, W, 22); g.fillRect(0, VH - 26, W, 26);
    drawPound(0, 8, 4); txt('x' + String(save.coins).padStart(2, '0'), 18, 8); txt('#x' + save.lives, 60, 8, { col: '#ff8a8a' }); wr(tx('score', String(save.score).padStart(6, '0')), 110, 8); wr(tx('world') + ' ' + dg(world) + ' - ' + tx('w' + world), W - 8, 8, { align: 'r', col: '#ffe08a' });
    if (map.node === 'shop') { g.font = 'bold 12px Tahoma, "Segoe UI", Arial'; g.fillStyle = '#ffe08a'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText('البقال', 10, VH - 23); if (!OPTS.lang) txt(tx('shop'), 52, VH - 21); wr(tx('goIn'), W / 2, VH - 21, { align: 'c', col: '#9fe0ff' }); }
    else { const Lv = LEVELS[map.node - 1], st = save.stats && save.stats[skey(Lv.id)]; txt(world + '-' + Lv.id, 10, VH - 22, { col: '#ffe08a' }); g.font = 'bold 12px Tahoma, "Segoe UI", Arial'; g.fillStyle = '#ffe08a'; g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(Lv.ar || Lv.name, 34, VH - 25); const nw = Math.ceil(g.measureText(Lv.ar || Lv.name).width);
      if (ws().done[Lv.id]) wr(tx('cleared'), 42 + nw, VH - 22, { col: '#9fe07a' }); wr(tx('play'), W / 2, VH - 22, { align: 'c', col: '#9fe0ff' });
      if (OPTS.lang && Lv.teachAr) arT(Lv.teachAr, W - 8, VH - 7, { col: '#cfd6ff', size: 10 }); else txt(Lv.teach.toUpperCase().slice(0, Math.floor((W - 20) / 6)), 10, VH - 11, { col: '#cfd6ff' });
      if (st) wr(tx('stat', { a: st.score || 0, b: clock(st.best), c: st.deaths }), W - 8, VH - 22, { align: 'r', col: '#ffe08a' }); }
    if (map.msgT > 0) { g.fillStyle = 'rgba(80,10,10,0.8)'; g.fillRect(W / 2 - 80, 92, 160, 18); wr(map.msg, W / 2, 98, { align: 'c' }); }
  }
  function drawShop() {
    drawMapBg(0.55); g.setTransform(S, 0, 0, S, Math.round(W / 2 - 192) * S, Math.round((VH - 216) / 2) * S); const W0 = W; { const W = 384;
    g.fillStyle = 'rgba(40,24,14,0.94)'; g.fillRect(70, 24, 244, 168); g.strokeStyle = '#d9874a'; g.lineWidth = 2; g.strokeRect(71, 25, 242, 166);
    g.font = 'bold 22px Tahoma, "Segoe UI", Arial'; g.fillStyle = '#ffd36a'; g.textAlign = 'center'; g.textBaseline = 'top'; g.fillText('البقال', W / 2, 30);
    wr(tx('shop'), W / 2, 58, { align: 'c', col: '#f6dfb8' });
    drawPound(0, 236, 72); txt('x' + save.coins, 248, 76); txt('#x' + save.lives, 90, 76, { col: '#ff8a8a' }); if (save.power) wr(tx('has_' + save.power), W / 2, 76, { align: 'c', col: '#9fe07a' });
    ITEMS.forEach((it, i) => { const y = 96 + i * 16, on = i === shop.sel; if (on) { g.fillStyle = 'rgba(255,211,106,0.18)'; g.fillRect(80, y - 4, 224, 15); txt('>', 84, y, { col: '#ffd36a' }); }
      wr(tx(it.name), 94, y); if (it.price) wr(dg(it.price()), 296, y, { align: 'r', col: '#ffd36a' }); });
    wr(shop.msgT > 0 ? shop.msg : tx('s_help'), W / 2, 176, { align: 'c', col: shop.msgT > 0 ? '#9fe0ff' : '#cbb' }); } void W0;
  }
  // behind the start menu: big Hamo jogs along the real Cairo street, slowly (critique 2026-12-27: the menu looked like a stand-in)
  let street = null;
  function drawTitleScene() { if (!street) { street = LV.mk({ id: 1, theme: 'street', look: 'day', w: 420, h: 20 }); LV.ground(street, 0, 419); street.pits = []; street.L = null; THEMES.street.prep(street); }
    const x = 60 * B + (tick * 0.6) % (300 * B), gy = street.GY * B, top = street.h * B - VH; Object.assign(R, { S, cam: sp(x), camY: top, OY: 0, tick, L: street, hero: null }); g.setTransform(S, 0, 0, S, 0, 0); THEMES.street.bg(street); g.setTransform(S, 0, 0, S, 0, -top * S); THEMES.street.decor(street);
    for (let c = Math.floor(x / B); c <= (x + W) / B; c++) { D(street.img.G, c * B - R.cam, gy); D(street.img.F, c * B - R.cam, gy + B); } ART.propShadows(street); drawHamo('big', 'run', Math.floor(tick * 0.22), 78, gy, 1, false); }
  function render() {
    g.setTransform(S, 0, 0, S, 0, 0); g.imageSmoothingEnabled = false; R.S = S; R.g = g; R.tick = tick;
    g.fillStyle = '#000'; g.fillRect(0, 0, W, VH);   // clear every frame: art that failed to load must never leave old frames on screen
    if (state === 'title') drawTitleScene();   // the front menu (HTML) sits on top
    else if (state === 'story') STORY.draw(g, S);
    else if (state === 'map') drawMap();
    else if (state === 'shop') drawShop();
    else if (state === 'level' || state === 'clear' || ['pole', 'bride', 'ride', 'iris', 'bossin'].includes(state)) { const o = OY; if (quakeT > 0 && !OPTS.flash && (tick >> 1) % 2) OY += 2; drawLevel(); OY = o; }
    else if (state === 'gameover') { g.fillStyle = '#000'; g.fillRect(0, 0, W, VH); wr(tx('over'), W / 2, 96, { align: 'c', scale: 2 }); wr(tx('overBack', startLives()), W / 2, 124, { align: 'c', col: '#aab' }); }
    else if (state === 'won') { drawMapBg(0.6); wr(tx('wclear', world), W / 2, 70, { align: 'c', scale: 3, col: '#ffd36a' }); wr(tx(world === 1 ? 'next' : 'safe'), W / 2, 112, { align: 'c' }); wr(tx('score', save.score), W / 2, 132, { align: 'c', col: '#9fe0ff' }); wr(tx('go'), W / 2, 160, { align: 'c', col: '#aab' }); }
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
    S = C('renderScale'); const shown = k * (devicePixelRatio || 1) / S;   // canvas dots -> real screen dots
    cv.width = W * S; cv.height = VH * S; cv.style.width = Math.floor(W * k) + 'px'; cv.style.height = Math.floor(VH * k) + 'px';
    // whole-number zoom: hard pixels. Any other zoom: smooth, because hard scaling would make some pixels wider than others
    cv.style.imageRendering = shown >= 1 && Math.abs(shown - Math.round(shown)) < 0.01 ? 'pixelated' : 'auto'; g.imageSmoothingEnabled = false; if (window.FM) FM.place();
  }
  // some phones (iPhone) have no full screen for web pages: hide the button and the menu lines instead of a press that does nothing
  const canFS = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen); if (!canFS) document.getElementById('fs').style.display = 'none';
  function toggleFS() {
    const el = document.documentElement;
    try { if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else { const p = (el.requestFullscreen || el.webkitRequestFullscreen).call(el); if (p && p.then) p.then(() => screen.orientation?.lock?.('landscape').catch(() => { })).catch(() => { }); } } catch (e) { }
  }
  // a tap on a line of the pause menu picks it; in the shop the first tap chooses, a second tap on the same line buys
  cv.addEventListener('click', e => { if (padSetup || padEditOn || (window.FM && FM.open)) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * VH;
    if (menu) { const n = menu.items.length, y0 = Math.round((VH - 30 - n * 16) / 2), i = Math.floor((y - y0 - 20) / 16); if (Math.abs(x - W / 2) < 88 && i >= 0 && i < n) { menu.sel = i; menu.items[i][1](); } return; }
    if (state !== 'shop') return; const i = Math.floor((y - Math.round((VH - 216) / 2) - 92) / 16); if (Math.abs(x - W / 2) > 122 || i < 0 || i >= ITEMS.length) return;
    if (shop.sel === i || ITEMS[i].leave) { shop.sel = i; hit.jump = true; } else { shop.sel = i; sfx('select'); } });
  document.getElementById('fs').onclick = e => { e.currentTarget.blur(); toggleFS(); };
  cv.addEventListener('pointerdown', () => { unlockAudio(); if (state === 'story') STORY.next(); if (state === 'won') press('start', true), setTimeout(() => press('start', false), 60); });
  addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200)); document.addEventListener('fullscreenchange', fit); if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);
  let last = 0, acc = 0;
  function loop(t) { requestAnimationFrame(loop); try { if (wait3) { BOOT.show('s3d'); last = t; acc = 0; const skip = hit.run || hit.back; for (const k in hit) hit[k] = false; if (skip) endStory(); return; } const wf = waitFor(); if (wf) { load(wf); BOOT.show(wf); last = t; acc = 0; for (const k in hit) hit[k] = false; return; } if (BOOT.shown) BOOT.hide(); if (pend) startLevel(...pend);
    pollPad(); let dt = Math.min(100, t - last); last = t; if (Math.abs(dt - 1000 / 60) < 1.5) dt = 1000 / 60; acc += dt; if (window.T_HOLD) acc = 0; /* playtest harness drives the frames itself */ if (Math.abs(acc - 1000 / 60) < 1.5) acc = 1000 / 60; while (acc >= 1000 / 60) { update(); tick++; acc -= 1000 / 60; for (const k in hit) hit[k] = false; } musicStep(); render(); } catch (e) { console.error(e); acc = 0; } }

  // ------------------------------------------------------------------ dev panel: level select, tuning sliders, reset
  function devPanel() {
    const sel = document.getElementById('lvl'); sel.innerHTML = '<option value="">Play a level…</option>' + [1, 2].map(w => WORLDS[w].map((l, i) => `<option value="${w}:${i}">${w}-${l.id} ${l.ar || l.name}</option>`).join('')).join('');
    document.getElementById('devx').onclick = () => document.getElementById('dev').classList.remove('open');
    sel.onchange = e => { if (e.target.value === '') return; document.getElementById('dev').classList.remove('open'); const [wn, li] = e.target.value.split(':').map(Number); if (wn !== world) setWorld(wn); ws().unlocked = Math.max(ws().unlocked, li + 1); startLevel(li); e.target.value = ''; e.target.blur(); };
    document.getElementById('unlock').onclick = () => { save.unlocked = 9; (save.w2 = save.w2 || { unlocked: 1, done: {}, node: 1 }).unlocked = 9; persist(); };
    document.getElementById('story1').onclick = e => { document.getElementById('dev').classList.remove('open'); e.target.blur(); menu = null; L = null; playStory(1); };
    document.getElementById('story2').onclick = e => { document.getElementById('dev').classList.remove('open'); e.target.blur(); menu = null; L = null; playStory(2); };
    document.getElementById('wipe').onclick = () => { save = fresh(); setWorld(1); setState('title'); };
    const vs = document.getElementById('view'); vs.innerHTML = VIEW.list.map(([w, h], i) => `<option value="${i}" ${i === VIEW.i ? 'selected' : ''}>Screen ${w} x ${h}${i === 1 ? ' (guide default)' : ''}</option>`).join('');
    vs.onchange = e => { try { localStorage.setItem('s7_view', e.target.value); } catch (er) { } location.reload(); };
    document.getElementById('dbg').onclick = () => setDebug(!debugOn);
    const fe = document.getElementById('feel'); fe.value = FEEL;   // controls feel: switches the preset and the sliders now, remembered on this device
    fe.onchange = e => { const f = e.target.value; try { localStorage.setItem('s7_feel', f); } catch (er) { } window.FEEL = f; for (const k in FEEL_PRESETS[f]) { CONFIG[k].value = FEEL_PRESETS[f][k]; const r = document.getElementById('t_' + k); if (r) { r.value = CONFIG[k].value; document.getElementById('v_' + k).textContent = CONFIG[k].value; } } e.target.blur(); };
    const box = document.getElementById('tune'); box.innerHTML = Object.entries(CONFIG).filter(([k]) => k !== 'seed').map(([k, v]) => `<label class="row"><span>${k}</span><input type="range" id="t_${k}" min="${v.min}" max="${v.max}" step="${v.step}" value="${v.value}"><output id="v_${k}">${v.value}</output></label>`).join('');
    for (const k in CONFIG) { const r = document.getElementById('t_' + k); if (r) r.oninput = e => { CONFIG[k].value = +e.target.value; document.getElementById('v_' + k).textContent = e.target.value; }; }
  }

  // ------------------------------------------------------------------ front menu bridge (js/frontmenu.js)
  // only the bar that moved touches the buttons: any other option used to wipe what the player had set in the buttons editor
  function saveOpts(k) { if (k === 'padSize') lay.ds = lay.as = +(0.6 + OPTS.padSize * 0.1).toFixed(2); if (k === 'padSee') lay.op = Math.max(0.15, OPTS.padSee / 10); if (k) { applyLay(); saveLay(); } muted = !!OPTS.mute;
    document.body.classList.toggle('lefty', !!OPTS.lefty); document.body.classList.toggle('swapab', !!OPTS.swapAB); try { localStorage.setItem('s7_opts', JSON.stringify(OPTS)); } catch (e) { } }
  function padToOpts() { OPTS.padSize = Math.max(0, Math.min(10, Math.round((lay.ds - 0.6) * 10))); OPTS.padSee = Math.round(lay.op * 10); }   // the bars show what the buttons really are
  padToOpts(); document.body.classList.toggle('swapab', !!OPTS.swapAB);
  // after the buttons editor or the controller setup: back to the options page it was opened from
  let fmFrom = ''; function fmReturn() { const f = fmFrom; fmFrom = ''; if (f && window.FM) { FM.show(f, 'opts'); FM.cur.tab = 'controls'; FM.redraw(); } }
  muted = !!OPTS.mute; document.body.classList.toggle('lefty', !!OPTS.lefty);
  const hm = s => { s = Math.floor(s / 60); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const ndone = d => Object.keys(d || {}).length;
  window.G7 = { opts: OPTS, saveOpts, sfx: k => { unlockAudio(); sfx(k); }, get isTouch() { return isTouch; }, world: () => world, w2Open, toggleFS, canFS,
    isFS: () => !!(document.fullscreenElement || document.webkitFullscreenElement), worldDone: n => ndone(n === 1 ? save.done : (save.w2 || {}).done),
    lastSlot() { let i = 0; try { i = +localStorage.getItem('s7_slot'); } catch (e) { } if (i && readSlot(i)) return i; for (let j = 1; j <= 5; j++) if (readSlot(j)) return j; return 0; },   // CONTINUE: the last file played
    slotInfo(i) { const s = i === slot && readSlot(i) ? save : readSlot(i); if (!s) return null; const w = s.world === 2 && s.w2 ? 2 : 1, wv = w === 1 ? s : s.w2;
      return { hero: (s.hero || 'hamo') === 'hamo' ? 'Hamo' : s.hero, w, l: wv.unlocked || 1, coins: s.coins || 0, lives: s.lives, pct: Math.round((ndone(s.done) + ndone(s.w2 && s.w2.done)) / 18 * 100), time: hm(s.time || 0) }; },
    loadSlot(i) { slot = i; save = readSlot(i) || fresh(); setWorld(save.world === 2 && w2Open() ? 2 : 1, true); },
    copySlot(a, b) { try { localStorage.setItem(skeyOf(b), JSON.stringify(a === slot ? save : readSlot(a))); } catch (e) { } },
    eraseSlot(i) { try { localStorage.removeItem(skeyOf(i)); } catch (e) { } if (i === slot) { save = fresh(); setWorld(1, true); } },
    setHero(id) { save.hero = id; persist(); }, setWorld: n => setWorld(n), toMap, closed() { },
    styleNew: () => window.FEEL === 'mario',
    setStyleNew(on) { const f = on ? 'mario' : 'old'; try { localStorage.setItem('s7_feel', f); } catch (e) { } window.FEEL = f; for (const k in FEEL_PRESETS[f]) CONFIG[k].value = FEEL_PRESETS[f][k]; const fe = document.getElementById('feel'); if (fe) fe.value = f; },
    padEdit(f) { fmFrom = f; window.padEditOpen(); }, padSetup(f) { fmFrom = f; padSetupStart(); }, resetKeys, setKey,
    keyNames: act => keyMap[act].filter(c => c !== 'ShiftRight').map(keyName), captureKey(f) { capture = f; } };

  // ------------------------------------------------------------------ test hooks (used by the automated checks)
  window.T = { playStory, toMap, get menuN() { return menu ? menu.items.length : 0; }, get wait3() { return !!wait3; }, get run3() { return !!run3; }, musicWant, musicStep, get AC() { return AC; }, get bubble() { return bubble; }, get score() { return runScore; }, get pops() { return pops; },
    get state() { return state; }, get L() { return L; }, get hero() { return hero; }, get save() { return save; }, get cam() { return cam; }, get camY() { return camY; }, get map() { return map; },
    startLevel, setState, persist, held, hit, get LEVELS() { return LEVELS; }, get world() { return world; }, setWorld,
    run(n, keys) { for (let i = 0; i < n; i++) { if (keys) { const k = typeof keys === 'function' ? keys(i) : keys; for (const q of ['left', 'right', 'jump', 'run', 'down', 'up', 'jup']) { const v = !!(q === 'jup' ? k.up : k[q]); if (v && !held[q]) hit[q] = true; held[q] = v; } } update(); tick++; for (const q in hit) hit[q] = false; } },
    frame() { render(); },
    pad(n = 1) { for (let i = 0; i < n; i++) { pollPad(); update(); tick++; for (const q in hit) hit[q] = false; } },   // step with the real gamepad poll (tests)
    get padSetup() { return padSetup; }, get padMap() { return padMap; }, get menu() { return menu; },

    // snapshot / restore of the whole play state, for the route-finding check (planner in the QA script)
    snap() { const pi = p => p ? L.P.indexOf(p) : -1;
      return { held: Object.assign({}, held), tick, tk: L.tk, time, state, cur, grid: L.grid.map(r => r.slice()), P: L.P.map(p => [p.x, p.y, p.dx, p.dy, p.vx, p.vy]),
        pots: L.pots.map(p => Object.assign({}, p, { plat: pi(p.plat) })), coins: L.coins.map(c => c.got), springs: L.springs.map(s => s.t),
        crumb: JSON.parse(JSON.stringify(L.crumb)), cp: L.cpReached, goal: L.goal && Object.assign({}, L.goal), boss: L.bossO && Object.assign({}, L.bossO),
        hero: Object.assign({}, hero, { plat: pi(hero.plat), head: null }), lives: save.lives, camX, camYf, camVy, camTY, camLA, items: L.items.map(i => Object.assign({}, i)), slip: L.slip.map(i => Object.assign({}, i)), slam: L.slam.map(i => Object.assign({}, i)) }; },
    restore(s) { L.debris = []; L.chand.forEach(c => { c.st = 0; c.y = (L.ceil || 2) * B; c.vy = 0; }); for (const k in held) held[k] = false; Object.assign(held, s.held); tick = s.tick; L.tk = s.tk; time = s.time; state = s.state; L.grid = s.grid.map(r => r.slice());
      s.P.forEach((a, i) => { const p = L.P[i]; [p.x, p.y, p.dx, p.dy, p.vx, p.vy] = a; });
      L.pots = s.pots.map(p => Object.assign({}, p, { plat: p.plat >= 0 ? L.P[p.plat] : null })); L.coins.forEach((c, i) => c.got = s.coins[i]); L.springs.forEach((q, i) => q.t = s.springs[i]);
      L.crumb = JSON.parse(JSON.stringify(s.crumb)); L.cpReached = s.cp; L.goal = s.goal && Object.assign({}, s.goal); L.bossO = s.boss && Object.assign({}, s.boss);
      hero = Object.assign({}, s.hero, { plat: s.hero.plat >= 0 ? L.P[s.hero.plat] : null }); save.lives = s.lives; camX = s.camX; camYf = s.camYf; camVy = s.camVy || 0; camTY = s.camTY == null ? s.camYf : s.camTY; camLA = s.camLA; L.items = s.items.map(i => Object.assign({}, i)); L.slip = s.slip.map(i => Object.assign({}, i)); L.slam = s.slam.map(i => Object.assign({}, i)); },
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

  // the loading screen itself is in index.html (BOOT)
  fit();
  load('core').then(() => { devPanel(); setDebug(false); fit(); requestAnimationFrame(t => { last = t; loop(t); }); prefetch(); });
})();
