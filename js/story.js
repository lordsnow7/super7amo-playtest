// PROTOTYPE - NOT FOR PRODUCTION
// Story scenes between the worlds, told as a comic book page (owner 2026-12-25: every A press makes one thing happen, no zooming).
// The page starts empty; each press adds a panel, a line or a move, and nothing goes on by itself. A = next, B = skip.
// Arabic pages read right to left, English left to right. On a small screen (phone held upright) one panel fills the screen at a time.
// Script: art/raw/story_v1/script.md. Pictures: assets/story/, 320x180 art px a panel, drawn at whole steps (x3 on the page, x6 alone).
(() => {
  const W = 480, H = 270, GAP = 4, PAPER = '#f3e6c8', INK = '#17110e';
  // bubble lines: key, key_en. Written in Egyptian first, the English is adapted
  Object.assign(BUBBLES.TEXT, {
    s1a: ['قوم يا واد! الساعة خمسة!'], s1a_en: ["Get up, boy! It's five!"],
    s1b: ['خمسة الصبح؟', 'حد يصحّي حد دلوقتي؟'], s1b_en: ['Five in the morning?', 'Who wakes people now?'],
    s1c: ['خمسة المغرب يا عين أمك!'], s1c_en: ['Five in the evening!'],
    s1d: ['ابن خالتك اتجوز!'], s1d_en: ['Your cousin got married!'],
    s1e: ['يا عيني!', 'ده كان لسه كويس امبارح!'], s1e_en: ['Oh no! Poor guy!', 'He was fine yesterday!'],
    s1f: ['أنا نفسي أفرح بيك يا ابني!'], s1f_en: ['I just want to be happy for you!'],
    s1g: ['ما تفرحي يا ماما..', 'هو أنا ماسكك؟'], s1g_en: ['So be happy, Mama..', "Who's stopping you?"],
    s1h: ['مشوفش وشك غير بشغلانة', 'وعروسة.. وبخمسة جنيه عيش!'], s1h_en: ['Come back with a job,', 'a bride and some bread!'],
    s1i: ['بلدي ولا فينو؟!'], s1i_en: ['White', 'or brown?!'],
  });
  // where every line sits: c, y = middle and top of the bubble, x, t = the speaker's head; all in parts of the panel (en: another place for English)
  const SPOT = { s1a: { c: 0.7, y: 0.015, x: 0.72, t: 0.4, en: { c: 0.76 } }, s1b: { c: 0.2, y: 0.1, x: 0.145, t: 0.53 }, s1c: { c: 0.78, y: 0.185, x: 0.72, t: 0.41 },
    s1d: { c: 0.67, y: 0.05, x: 0.67, t: 0.41, en: { c: 0.74 } }, s1e: { c: 0.24, y: 0.17, x: 0.275, t: 0.42 }, s1f: { c: 0.7, y: 0.05, x: 0.72, t: 0.42 }, s1g: { c: 0.24, y: 0.19, x: 0.285, t: 0.45, en: { y: 0.215 } },
    s1h: { c: 0.71, y: 0.025, x: 0.3, t: 0.25 }, s1i: { c: 0.84, y: 0.29, x: 0.65, t: 0.43, en: { c: 0.89, y: 0.26 } } };
  const LAYERS = { slipper: [147, 61], cig: [204, 55], hamo: [157, 54] };   // the cut-outs of panel 4: their place in the panel, art px
  // one entry = one press. panel: a new panel lands, say: a line (after wait s), act: what the cut-outs do from now on, drop: a line that goes away, shake: game px
  const SCENES = { 1: { title: ['A JOB AND A BRIDE', 'شغلانة وعروسة'], pics: ['p1', 'p2', 'p3', 'street'], steps: [
    { title: 1, sfx: 'cp' },
    { panel: 0, sfx: 'snore' }, { say: 's1a', v: 'mama' }, { say: 's1b', v: 'hamo' }, { say: 's1c', v: 'mama' },
    { panel: 1, sfx: 'swish', say: 's1d', v: 'mama', wait: 0.45 }, { say: 's1e', v: 'hamo' },
    { panel: 2, sfx: 'swish', say: 's1f', v: 'mamaSad', wait: 0.45 }, { say: 's1g', v: 'hamo' },
    { panel: 3, sfx: 'doorSlam', act: 'fly', yell: 0.2, shake: 2 }, { say: 's1h', v: 'mama', act: 'hang' }, { say: 's1i', v: 'hamo', act: 'hang' },
    { act: 'fall', drop: 's1i', sfx: 'fall', thud: 0.75 } ] } };
  let sc = null, i = 0, t = 0, all = 0, env = null, said = false, out = 0;
  const key = k => env.lang() ? k : k + '_en', one = () => env.small();
  const enter = () => { t = 0; said = false; const s = sc.steps[i]; if (s.sfx) env.sfx(s.sfx); };
  const past = f => sc.steps.slice(0, i + 1).filter(f);
  function drawPanel(g, n, X, Y, k, crop) { const s = sc.steps[i], w = (320 - crop * 2) * k, h = (180 - crop * 2) * k, im = env.im['story/' + sc.pics[n]], cur = s.panel === n, land = cur ? Math.max(0, 1 - t / 0.14) : 0;
    let dx = 0, dy = -land * 8; const jolt = env.calm() ? 0 : s.shake && t < 0.25 && cur ? s.shake : s.thud && t > s.thud && t < s.thud + 0.25 ? 2 : 0; if (jolt) { dx = (Math.floor(t * 30) % 2 ? 1 : -1) * jolt / 2; dy += jolt / 2; }
    X += dx; Y += dy; g.save(); g.globalAlpha = 1 - land; g.fillStyle = INK; g.fillRect(X - 1, Y - 1, w + 2, h + 2); g.beginPath(); g.rect(X, Y, w, h); g.clip(); g.imageSmoothingEnabled = false;
    if (im && im.width) g.drawImage(im, X - crop * k, Y - crop * k, 320 * k, 180 * k);
    const act = n === 3 && past(q => q.act).pop(); if (act) for (const id in LAYERS) { const p = env.im['story/' + id]; if (!p || !p.width) continue; const [lx, ly] = LAYERS[id]; let x = lx + p.width / 2, y = ly + p.height / 2, r = 0, z = 1;
      if (act.act === 'fly') { const f = Math.min(1, Math.max(0, (t - { hamo: 0.2, cig: 0.3, slipper: 0.42 }[id]) / 0.5)); if (!f) continue; const e = 1 - (1 - f) ** 2; r = (1 - e) * (id === 'hamo' ? -5 : -14); z = 0.35 + 0.65 * e; x = 92 + (x - 92) * e; y = 58 + (y - 58) * e - Math.sin(e * Math.PI) * 26; }
      else if (act.act === 'hang') y += Math.round(Math.sin(all * 6 + lx));
      else { const f = Math.max(0, t - { hamo: 0.1, slipper: 0.25, cig: 0.3 }[id]); y += 520 * f * f; r = f * (id === 'hamo' ? 1.2 : 6); if (y > 260) continue; }
      if (r) { g.save(); g.translate(X + (x - crop) * k, Y + (y - crop) * k); g.rotate(r); g.drawImage(p, -p.width / 2 * k * z, -p.height / 2 * k * z, p.width * k * z, p.height * k * z); g.restore(); }
      else g.drawImage(p, X + (x - p.width / 2 - crop) * k, Y + (y - p.height / 2 - crop) * k, p.width * k, p.height * k); }
    g.restore();
    // its lines, oldest first
    let at = -1; sc.steps.forEach((q, j) => { if (q.panel !== undefined) at = q.panel; if (at !== n || !q.say || j > i || (j === i && !said) || past(d => d.drop === q.say).length) return;
      const p = { ...SPOT[q.say], ...(env.lang() ? {} : SPOT[q.say].en) }, P = f => [X + (f[0] * 320 - crop) * k, Y + (f[1] * 180 - crop) * k], [cx, top] = P([p.c, p.y]), [tx, ty] = P([p.x, p.t]);
      BUBBLES.drawFree(g, key(q.say), cx, top, tx, ty, [X + 2, Y + 2, w - 4, h - 4], one() ? 1.7 : 0.85, j === i ? Math.min(1, (t - (q.wait || 0)) / 0.07) : 1); }); }
  window.STORY = {
    SCENES, get on() { return !!sc; }, get at() { return i; },
    /** Opens scene n. e = {im, sfx, lang, calm, small, keys}: the game's pictures and sounds, 1 for Arabic, true for no shaking, true on a small screen, names of the next and skip buttons. */
    play(n, e) { env = e; sc = SCENES[n]; i = 0; all = 0; out = 0; enter(); },
    /** A: the next thing on the page; after the last one the page is turned. */
    next() { if (!sc || out) return; if (i + 1 < sc.steps.length) { i++; enter(); } else { out = 0.001; env.sfx('swish'); } },
    skip() { sc = null; },
    step(dt) { if (!sc) return; const s = sc.steps[i], b = t; t += dt; all += dt; for (const k of ['yell', 'thud']) if (s[k] && b < s[k] && t >= s[k]) env.sfx(k);
      if (s.say && !said && t >= (s.wait || 0)) { said = true; env.sfx(s.v); } if (out && (out += dt) > 0.4) sc = null; },
    draw(g, S) { g.setTransform(S, 0, 0, S, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, W, H); if (!sc) return; const ar = env.lang(), s = sc.steps[i], e = Math.min(1, out / 0.4), turn = Math.round(W * e * e * S) / S * (ar ? 1 : -1);   // the page slides away the way it is read
      g.save(); g.translate(turn, 0); g.fillStyle = PAPER; g.fillRect(0, 0, W, H);
      if (s.title) { g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = ar ? 'rtl' : 'ltr'; g.font = 'bold 34px Tahoma, "Segoe UI", Arial'; g.fillText(sc.title[ar ? 1 : 0], W / 2, H / 2 - 6); g.fillRect(W / 2 - 60, H / 2 + 20, 120, 3); }
      const seen = past(q => q.panel !== undefined).map(q => q.panel);
      if (one()) { if (seen.length) drawPanel(g, seen[seen.length - 1], 0, 0, 1.5, 0); }
      else for (const n of seen) { const col = ar ? 1 - n % 2 : n % 2; drawPanel(g, n, GAP + col * (234 + GAP), GAP + (n >> 1) * (129 + GAP), 0.75, 4); }
      g.restore();
      // the hint, in the game's hint look: see-through black with white text. The next button's name blinks when the page waits
      const [a, b] = env.keys(), T = ar ? [a + ' كمّل', b + ' تخطي'] : [a + ' next', b + ' skip'], wait = t > (s.wait || 0) + (s.act === 'fly' || s.act === 'fall' ? 1 : 0.35), z = one() ? 11 : 8; g.font = 'bold ' + z + 'px Tahoma, "Segoe UI", Arial'; g.direction = ar ? 'rtl' : 'ltr'; g.textBaseline = 'middle'; g.textAlign = 'center';
      const w = T.map(q => g.measureText(q).width + 10), x = (W - w[0] - w[1]) / 2, y = H - z - 7; g.fillStyle = 'rgba(0,0,0,.72)'; g.fillRect(x, y, w[0] + w[1], z + 6); const cx = ar ? [x + w[1] + w[0] / 2, x + w[1] / 2] : [x + w[0] / 2, x + w[0] + w[1] / 2];
      g.fillStyle = wait && (all * 2 | 0) % 2 ? '#ffd36a' : '#fff'; g.fillText(T[0], cx[0], y + z / 2 + 3); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillText(T[1], cx[1], y + z / 2 + 3); }
  };
})();
