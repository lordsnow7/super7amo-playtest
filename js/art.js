// PROTOTYPE - NOT FOR PRODUCTION
// Art: image loading, colour variants (grade B, dusk, night, darkened backgrounds) and the 5 level themes.
// Street, metro, rooftops and sewers use the saved art of those levels. The two bride houses (1-4, 1-9) are an indoor
// wedding hall drawn with Codex from the owner's reference shots (assets/bride/b4).
// Every background is anchored to the level's ground line (L.GY) so levels can be any height and the camera can
// move vertically; the screen size comes from window.VIEW (480 x 270 by default, see config.js).
(function () {
  const B = 16, W = VIEW.W, VH = VIEW.VH, SC = VH / 216, TALL = VH >= 270; // SC: the 216-tall art scaled to this screen
  // ---- manifest: folder/den/name. den = art px per game px (1, 2 or 4)
  const MAN = {
    'common/p2': ['pound_spin'],
    'common/o2': ['hamo_big_idle', 'hamo_big_run', 'hamo_big_skid', 'hamo_big_jump', 'hamo_small_idle', 'hamo_small_run', 'hamo_small_skid', 'hamo_small_jump'],
    'common/a1': ['coin_spin', 'hamo_run_outlined', 'hamo_small', 'koshary'],
    'common/c2': ['runcape_0', 'runcape_1', 'runcape_2', 'runcape_3', 'idlecape_0', 'idlecape_1', 'idlecape_2', 'idlecape_3', 'jumpcape_0', 'jumpcape_1', 'jumpcape_2', 'jumpcape_3', 'glide_0', 'glide_1', 'glide_2', 'glide_3', 'knot'],   // galabeya cape (2026-12-16)
    'common/k4': ['pack_item', 'cig_big', 'fire_0', 'fire_1', 'fire_2', 'fire_3', 'smoke_s', 'smoke_m', 'smoke_l', 'spark_0', 'spark_1'],
    'common/s4': ['pole_cap', 'pole_shaft', 'pole_base', 'sign_1', 'sign_2', 'sign_3', 'sign_4', 'sign_5', 'sign_6', 'sign_7', 'sign_8', 'sign_9'],   // level-end street-sign pole, one sign per level (2026-12-16)
    'common/i4': ['koshary_box', 'galabeya_item'],   // power-up items, crisp 4 art px per game px (owner: only Hamo is chunky)
    'common/f2': ['qblock', 'qblock_used', 'pot_a', 'pot_b', 'pot_squash', 'pipe_top', 'pipe_body', 'cloud_s', 'cloud_m', 'cloud_l'],
    'common/m4': ['plat_scaffold', 'plat_carpet', 'wood_beam', 'wood_shelf', 'wood_bridge', 'wood_shutter', 'wood_boat', 'wood_lid', 'wood_trestle', 'wood_stool'],
    'common/n2': ['block_cracked', 'block_sand', 'block_brick', 'block_granite', 'block_lime', 'crate_x', 'crate_fruit', 'boxes'],
    'street/f2': ['far', 'mid', 'far_270', 'mid_270', 'brick_terra', 'shrub_s', 'shrub_m', 'shrub_l'],
    'street/g4': ['ground_top', 'ground_fill'],
    'street/n2': ['ful_cart', 'news_1', 'news_2', 'news_3', 'news_4'],
    'street/n4': ['sign_0', 'sign_1', 'sign_2'],
    'gags/g4': ['garage', 'kiosk', 'graffiti_bol', 'no_smoking', 'sewer_plaque', 'water_sign', 'manhole', 'moto_sign', 'st_masr', 'st_gada', 'st_eye', 'st_mahlak', 'bub_ana', 'bub_shokok', 'bub_hamd', 'bub_satr', 'aunt1', 'aunt2', 'bride_npc', 'bub_aqbalek', 'bub_emta', 'bub_groom', 'bub_lolo', 'bub_qesma'],   // Egyptian street-sign gags (owner 2026-12-16)
    'metro/m4': ['floor_top', 'floor_fill', 'brick', 'ceil_brick', 'hazard', 'cap_l', 'cap_r', 'shaft', 'base', 'wall', 'earth', 'lamp', 'sign_metro', 'sign_exit', 'bench', 'turnstile', 'bin', 'clock', 'pipe_run', 'wall_tall'],
    'roofs/r4': ['skyline', 'roof', 'building', 'roof_stubs'],
    'sewer/s4': ['floor', 'brick', 'ceil', 'wall', 'wall_l', 'wall_r', 'wall_lr', 'water0', 'water1', 'chunk_a', 'chunk_b', 'chunk_c',
      'barrel', 'crate', 'trash', 'tyre', 'grate', 'chain', 'slime_big', 'slime_small', 'outlet', 'valve_pipe', 'wall_tall'],
    'bride/b4': ['wall', 'floor_top', 'floor_fill', 'block', 'block_crack', 'ceil', 'ceil_drape', 'ceil_beads', 'honey_0', 'honey_1', 'honey_2', 'honey_fill',
      'arch', 'banner', 'urn', 'lantern_hang', 'cabinet', 'sweets', 'gift_small', 'gift_big', 'cake', 'chair', 'chandelier', 'brazier_0', 'brazier_1', 'brazier_2',
      'firebar_pivot', 'fireball_0', 'fireball_1', 'fireball_2', 'cake_plat', 'chain', 'dome', 'tea', 'utensils'],
  };
  const im = {};
  function load(done, prog) { // prog(loaded, total) drives the loading screen
    let left = 1, total = 1; const fin = () => { if (prog) prog(total - left + 1, total); if (--left === 0) done(); };
    for (const [dir, list] of Object.entries(MAN)) {
      const den = +dir.slice(-1), base = dir.split('/')[0];
      for (const n of list) { left++; total++; const i = new Image(), url = 'assets/' + dir + '/' + n + '.png'; let tries = 0; i.den = den; i.onload = fin;
        // a picture that fails (weak phone signal) is asked for again up to 3 times before the game gives up on it (playtest 2026-12-17: 1-3 sky missing)
        i.onerror = () => { if (++tries <= 3) setTimeout(() => { i.src = url + '?retry=' + tries; }, 400 * tries); else fin(); }; i.src = url; im[base + '/' + n] = i; }
    }
    left++; total++; const m = new Image(); m.onload = m.onerror = fin; m.src = 'assets/map/world1_map.jpg'; im.map = m;
    fin();
  }

  // ---- colour transforms (per pixel). B = the accepted 1-1 grade "teal shade, golden light".
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; if (!s) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
  const mix = (c, t, k) => c.map((v, i) => v + (t[i] - v) * k);
  const TF = {
    B: (r, g, b) => { let [h, s, l] = rgb2hsl(r, g, b); if (h >= 255 || (h < 12 && s < 0.45)) { h = 188; s *= 0.7; } else if (h < 35) { h += 8; s *= 0.88; } else if (h < 70) { h += 3; s *= 0.96; }
      let c = hsl2rgb(h, s, l); c = mix(c, [36, 104, 128], Math.max(0, 0.5 - l) * 0.6); return [c[0] - 1.2, c[1] + 0.8, c[2] + 4]; },
    dusk: (r, g, b) => { const c = mix([r, g, b], [r * 1.1, g * 0.82, b * 0.7], 0.7); return c.map(v => v * 0.92); },
    night: (r, g, b) => [r * 0.3 + 6, g * 0.36 + 10, b * 0.55 + 30],
    nightPlay: (r, g, b) => [r * 0.62 + 4, g * 0.66 + 8, b * 0.8 + 22],
    back: (r, g, b) => mix([r, g, b], [14, 52, 58], 0.4).map(v => v * 0.62),        // sewer background items
    metro: (r, g, b) => [r * 0.5, g * 0.5, b * 0.52],
    metroBack: (r, g, b) => mix([r, g, b], [30, 40, 92], 0.45).map(v => v * 0.48),
    teal: (r, g, b) => mix([r, g, b], [40, 120, 128], 0.35).map(v => v * 0.85),
    far: (r, g, b) => mix([r, g, b], [205, 196, 178], 0.16).map(v => v * 0.9),   // street gags set back from the road
    dim: (r, g, b) => [r * 0.78, g * 0.78, b * 0.82],
  };
  const vcache = {};
  // V(key, 'B+night'): the image with the transforms applied in order, cached
  function V(key, tfs) {
    const src = typeof key === 'string' ? im[key] : key; if (!tfs || !src || !src.width) return src;
    const ck = (typeof key === 'string' ? key : key.src) + '|' + tfs; if (vcache[ck]) return vcache[ck];
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.den = src.den;
    const x = c.getContext('2d'); x.drawImage(src, 0, 0); let d; try { d = x.getImageData(0, 0, c.width, c.height); } catch (e) { return vcache[ck] = src; } const p = d.data, fs = tfs.split('+').map(n => TF[n]);
    for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; let o = [p[i], p[i + 1], p[i + 2]]; for (const f of fs) o = f(o[0], o[1], o[2]); for (let j = 0; j < 3; j++) p[i + j] = Math.max(0, Math.min(255, Math.round(o[j]))); }
    x.putImageData(d, 0, 0); return vcache[ck] = c;
  }
  // average colour of an image's bottom rows (fills the space under a parallax strip when the camera rises)
  function baseColour(img, fallback) {
    try { const c = document.createElement('canvas'); c.width = img.width; c.height = 4; const x = c.getContext('2d'); x.drawImage(img, 0, img.height - 4, img.width, 4, 0, 0, img.width, 4);
      const p = x.getImageData(0, 0, img.width, 4).data; let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200) { r += p[i]; g += p[i + 1]; b += p[i + 2]; n++; }
      return n ? `rgb(${r / n | 0},${g / n | 0},${b / n | 0})` : fallback; } catch (e) { return fallback; }
  }

  // ---- drawing helpers (R = render context set by the game each frame: g, S, cam, camY, OY, tick, L)
  const R = {};
  function D(img, x, y, sc = 1) { if (!img || !img.width) return; const d = img.den || 1, g = R.g; const q = v => Math.round(v * R.S) / R.S; if (d === 1 && sc === 1) { g.drawImage(img, q(x), q(y)); return; } g.imageSmoothingEnabled = d > R.S * sc; g.drawImage(img, q(x), q(y), img.width / d * sc, img.height / d * sc); g.imageSmoothingEnabled = false; }
  const size = img => img && img.width ? [img.width / (img.den || 1), img.height / (img.den || 1)] : [0, 0];
  function strip(img, f, y) { if (!img || !img.width) return; const d = img.den || 1, w = img.width / d, h = img.height / d, g = R.g; const off = ((Math.round(R.cam * f * d) / d) % w + w) % w; g.imageSmoothingEnabled = d > R.S; for (let x = -off; x < W; x += w) g.drawImage(img, x, Math.round(y), w, h); g.imageSmoothingEnabled = false; }
  // a parallax strip drawn at scale sc with its bottom edge at yBottom (for art made for the 216-tall screen)
  function sstrip(img, f, yBottom, sc) { if (!img || !img.width) return; const d = img.den || 1, w = Math.round(img.width / d * sc), h = Math.round(img.height / d * sc), g = R.g;
    const off = ((Math.round(R.cam * f)) % w + w) % w; g.imageSmoothingEnabled = d / sc > R.S; for (let x = -off; x < W; x += w) g.drawImage(img, x, Math.round(yBottom - h), w, h); g.imageSmoothingEnabled = false; }
  function sky(stops, h = VH) { const g = R.g, gr = g.createLinearGradient(0, 0, 0, h); for (const [t, c] of stops) gr.addColorStop(t, c); g.fillStyle = gr; g.fillRect(0, 0, W, VH); }
  function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  // world x (px) is on screen if within the view plus a margin
  const vis = (x, w) => x + w > R.cam - 8 && x < R.cam + W + 8;
  // ground line on screen: gs = where the ground top is now, dy = how far the camera has risen above its lowest point
  function groundLine(L) { const camMax = Math.max(0, L.h * B - VH), gs = L.GY * B - R.camY + R.OY; return { gs, dy: camMax - R.camY, gs0: L.GY * B - camMax + R.OY }; }
  const toWorld = () => R.g.setTransform(R.S, 0, 0, R.S, 0, (R.OY - R.camY) * R.S);

  // ---- prop placement rules (every background prop, every theme). A prop at (px, py) with size w x h fits only when:
  //  1. no tile (block, brick, ? block, pipe, wall) overlaps its box, with 2 px of air around it
  //  2. no platform (at its rest position), spring, fire bar sweep, brazier or checkpoint cart overlaps it
  //  3. it keeps 1 tile clear of the exit pipe and of the level start
  //  4. a floor prop stands on solid floor ('G') across its whole width: never over a pit or a crumble bridge
  function propFits(L, px, py, w, h, floor) {
    const x0 = px - 2, x1 = px + w + 2, y0 = py - 2, y1 = py + h - (floor ? 1 : -2), hit = (ax, ay, aw, ah) => ax < x1 && ax + aw > x0 && ay < y1 && ay + ah > y0;
    for (let cy = Math.max(0, Math.floor(y0 / B)); cy <= Math.min(L.h - 1, Math.floor((y1 - 1) / B)); cy++) for (let cx = Math.max(0, Math.floor(x0 / B)); cx <= Math.min(L.w - 1, Math.floor((x1 - 1) / B)); cx++) {
      const c = L.grid[cy][cx]; if (c && c !== 'c' && !(floor && cy === L.GY)) return false; if (c && c.startsWith('P') && hit(cx * B - B, 0, 3 * B, L.h * B)) return false; }
    if (floor) for (let cx = Math.floor(px / B); cx <= Math.floor((px + w - 1) / B); cx++) if (L.grid[L.GY][cx] !== 'G') return false;
    for (const p of L.plats || []) { const iw = im['common/' + p.k] ? size(im['common/' + p.k])[0] : 32; if (hit(p.tx * B - (p.ax || 0), p.row * B - (p.ay || 0) - 4, iw + 2 * (p.ax || 0), 20 + 2 * (p.ay || 0))) return false; }
    for (const s of L.springs || []) if (hit(s.tx * B, s.row * B - 20, 16, 20)) return false;
    for (const fb of L.firebars || []) { const rr = (fb.n || 5) * 8 + 6; if (hit(fb.x * B + 8 - rr, fb.row * B + 8 - rr, 2 * rr, 2 * rr)) return false; }
    for (const x of L.braziers || []) if (hit(x * B - 4, L.GY * B - 30, 24, 30)) return false;
    for (const x of L.cps || []) if (hit(x * B - 20, L.GY * B - 40, 56, 40)) return false;
    if (L.goal && hit(L.goal.x * B - B, 0, 5 * B, L.h * B)) return false;
    if (L.start && hit(L.start[0] * B - B, 0, 3 * B, L.h * B)) return false;
    return true;
  }
  // decor placement: background items along the floor, kept to the rules above (sizes from L.img)
  function autoDecor(L, list, minGap, maxGap, seed) {
    const rnd = seeded(seed), out = [];
    for (let x = 2 + rnd() * minGap; x < L.w - 6; x += minGap + rnd() * (maxGap - minGap)) {
      const k = list[Math.floor(rnd() * list.length)], [w, h] = L.img && L.img[k] ? size(L.img[k]) : [48, 32];
      if (propFits(L, x * B, L.GY * B - h, w, h, true)) out.push([x, k]);
    }
    return out;
  }
  // gags: put the big Egyptian sign props first, every 'step' tiles from 'x0', where they fit; autoDecor then skips their spans
  function gagDecor(L, keys, x0, step) { const out = []; let n = 0;
    for (let x = x0; x < L.w - 8; x += step) for (let d = 0; d < 10; d++) { const k = keys[n % keys.length], [w, h] = size(L.img[k]);
      if (propFits(L, (x + d) * B, L.GY * B - h, w, h, true) && solidAround(L, x + d, w)) { out.push([x + d, k]); n++; break; } }
    return out; }
  const solidAround = (L, x, w, m = 5) => { for (let c = Math.floor(x) - m; c <= Math.ceil(x + w / B) + m; c++) if (!L.grid[L.GY] || L.grid[L.GY][c] !== 'G' || (L.pits || []).some(([a, b]) => c >= a && c <= b)) return false; return true; };
  const clear = (list, taken) => list.filter(([x, k]) => !taken.some(([tx, tk]) => x * B < tx * B + tkW(tk) + 8 && tx * B < x * B + 48));
  let tkW = () => 0;
  const noCoins = (L, px, py, w, h) => !(L.coins || []).some(c => { const cx = c.tx !== undefined ? c.tx * B : c.x, cy = c.row !== undefined ? c.row * B : c.y; return cx + 12 > px - 4 && cx < px + w + 4 && cy + 14 > py - 4 && cy < py + h + 4; }); // a gag's words stay readable

  // microbus-style stickers on the copper pipes ("عاش يا مصر", "يا جدع يا سواق", the evil eye, "على مهلك"): two pipes in three
  // get one, the biggest that fits the pipe's height, so every pipe tells a little joke
  function stickers(L, tint) { for (const k of ['st_masr', 'st_gada', 'st_eye', 'st_mahlak']) L.img[k] = tint ? V('gags/' + k, tint) : im['gags/' + k]; }
  function pipeDeco(L, x, y, px, py, rows) { if (!L.img.st_masr) stickers(L, L.stTint || (L.theme === 'sewer' ? 'teal' : '')); if ( (x * 7) % 3 === 0) return; const ks = ['st_masr', 'st_eye', 'st_gada', 'st_mahlak'], room = rows * B - 3;
    for (let j = 0; j < ks.length; j++) { const k = ks[(x + j) % ks.length], i = L.img[k], [w, h] = size(i); if (h <= room) { D(i, px + 16 - w / 2, py + B + 2 + Math.max(0, Math.min(6, (room - h) / 2))); return; } } }

  // ======================================================================= themes
  const THEMES = {};

  // ---- STREET (1-1 Cairo Street, 1-6 at dusk, 1-7 after dark)
  THEMES.street = {
    prep(L) {
      const lk = L.look; // day | dusk | night
      const bgT = lk === 'night' ? 'night' : lk === 'dusk' ? 'dusk' : '';
      const itT = 'B' + (lk === 'night' ? '+nightPlay' : lk === 'dusk' ? '+dusk' : '');
      const gT = lk === 'night' ? 'nightPlay' : lk === 'dusk' ? 'dusk' : '';
      L.img = {
        far: V(TALL ? 'street/far_270' : 'street/far', bgT), mid: V(TALL ? 'street/mid_270' : 'street/mid', bgT), // _270: the 1.25x redraw for the 480 x 270 screen
        G: V('street/ground_top', gT), F: V('street/ground_fill', gT), T: V('street/brick_terra', itT), X: V('common/block_sand', itT),
        C: V('common/block_cracked', itT), Q: V('common/qblock', lk === 'night' ? 'nightPlay' : ''), U: V('common/qblock_used', itT),
        pipe_top: V('common/pipe_top', itT), pipe_body: V('common/pipe_body', itT),
        shrub_s: V('street/shrub_s', itT), shrub_m: V('street/shrub_m', itT), shrub_l: V('street/shrub_l', itT),
        ful_cart: V('street/ful_cart', gT), garage: V('gags/garage', gT ? 'far+' + gT : 'far'), moto_sign: V('gags/moto_sign', gT ? 'far+' + gT : 'far'), kiosk: V('gags/kiosk', gT ? 'far+' + gT : 'far'), sign_0: V('street/sign_0', gT), sign_1: V('street/sign_1', gT), sign_2: V('street/sign_2', gT),
        cloud_s: V('common/cloud_s', bgT ? 'B+' + bgT : 'B'), cloud_m: V('common/cloud_m', bgT ? 'B+' + bgT : 'B'), cloud_l: V('common/cloud_l', bgT ? 'B+' + bgT : 'B'),
      };
      L.midBase = baseColour(L.img.mid, lk === 'night' ? '#1b2238' : lk === 'dusk' ? '#c98458' : '#e0b46e');
      // gags: a kiosk with its "ممنوع الشكك" cardboard and a garage door "جراج خاص ممنوع الوقوف", taking turns along the street
      const gags = gagDecor(L, L.id % 2 ? ['kiosk', 'garage'] : ['garage', 'kiosk'], 14, 34); tkW = k => size(L.img[k])[0];
      // next to each garage, the real metal plate "ممنوع مرور الموتوسيكلات" on its pole
      for (const want of ['garage', 'kiosk']) { if (gags.some(([, k]) => k === 'moto_sign')) break; // beside a garage, else (no room there) beside a kiosk
      for (const [gx, gk] of gags.slice()) if (gk === want) { const [w, h] = size(L.img.moto_sign), sw = w * 0.85;
        for (const x of [gx + size(L.img[want])[0] * 0.85 / B + 0.6, gx - sw / B - 0.6]) if (propFits(L, x * B, L.GY * B - h * 0.85 - 6, sw, h * 0.85, true) && solidAround(L, x, sw, 3) && !gags.some(([ox, ok]) => ok !== want && Math.abs(ox - x) < 5)) { gags.push([x, 'moto_sign']); break; } } }
      stickers(L, itT);
      L.decor = gags.concat(clear(autoDecor(L, ['shrub_s', 'shrub_m', 'shrub_l', 'shrub_m', 'sign_0', 'shrub_l', 'sign_1', 'sign_2'], 7, 15, L.id * 97), gags));
      const rnd = seeded(L.id * 13); L.clouds = []; for (let x = 0; x < 1600; x += 70 + rnd() * 90) L.clouds.push({ x, y: rnd() * 60, k: ['cloud_s', 'cloud_m', 'cloud_l'][Math.floor(rnd() * 3)] });
      L.stars = []; for (let i = 0; i < 80; i++) L.stars.push([rnd() * W, rnd() * VH * 0.6, rnd() < 0.2]);
    },
    bg(L) {
      const lk = L.look, g = R.g, { gs0, dy } = groundLine(L);
      if (lk === 'night') { sky([[0, '#060a1f'], [0.55, '#14204a'], [1, '#2b3566']]); g.fillStyle = '#cfd8ff'; for (const [x, y, big] of L.stars) if ((R.tick >> 4) % 7 || !big) g.fillRect(Math.round(x), Math.round(y + dy * 0.05), big ? 2 : 1, 1); }
      else if (lk === 'dusk') sky([[0, '#2c4f8f'], [0.45, '#d9826b'], [0.75, '#f4b46c'], [1, '#f7c98d']]);
      else sky([[0, 'rgb(30,132,214)'], [0.34, 'rgb(92,182,226)'], [0.68, 'rgb(176,226,232)'], [1, 'rgb(228,238,226)']]);
      const top = gs0 - (TALL ? 190 : 150);                    // clouds band sits above the skyline
      for (const c of L.clouds) { const i = L.img[c.k]; let x = Math.round(c.x - R.cam * 0.08 - R.tick * 0.04); x = ((x % 1600) + 1600) % 1600 - 80; D(i, x, top + c.y * (TALL ? 0.8 : 1) + dy * 0.15); }
      const fb = gs0 + (TALL ? 5 : 4) + dy * 0.3, mb = gs0 + (TALL ? 22 : 18) + dy * 0.55;
      strip(L.img.far, 0.15, fb - size(L.img.far)[1]);
      strip(L.img.mid, 0.4, mb - size(L.img.mid)[1]);
      g.fillStyle = L.midBase; g.fillRect(0, Math.round(mb) - 1, W, VH);
    },
    decor(L) { toWorld(); for (const [x, k] of L.decor) { const i = L.img[k], [w, h] = size(i), back = k === 'garage' || k === 'kiosk' || k === 'moto_sign', sc = back ? 0.85 : 1; // gag buildings stand set back on the sand
      if (vis(x * B, w)) D(i, x * B - R.cam, L.GY * B - h * sc - (back ? 6 : 0), sc); } },
    tile(L, t) { return L.img[t]; },
    pipeDeco,
    // the kiosk man calls out "مفيش شكك يا أستاذ!" the first time Hamo stands at his counter
    talk(L, h) { const cx = h.x + h.w / 2; for (const [x, k] of L.decor) { if (k !== 'kiosk') continue; const [w, ih] = size(L.img.kiosk), x0 = x * B, x1 = x0 + w * 0.85;
      if (cx > x0 && cx < x1 && h.ground) return ['bub_shokok', x0 + w * 0.85 * 0.55 - 52, L.GY * B - ih * 0.85 - 6 - 30, 'k' + x]; } },
  };

  // ---- METRO (1-2): earth above, tiled wall standing on the platform floor, ceiling rows in the grid
  THEMES.metro = {
    prep(L) {
      const bk = 'metroBack';
      L.img = { earth: V('metro/earth', 'metro'), wall: V('metro/wall_tall', 'metro'), G: V('metro/floor_top', 'dim'), F: V('metro/floor_fill', 'metro'), T: V('metro/brick', 'dim'), X: V('common/block_lime', 'dim'), c: V('metro/ceil_brick', 'metro'),
        C: V('common/block_cracked', 'dim'), Q: im['common/qblock'], U: im['common/qblock_used'], hazard: V('metro/hazard', 'dim'),
        pipe_top: V('common/pipe_top', 'dim'), pipe_body: V('common/pipe_body', 'dim'),
        lamp: im['metro/lamp'], sign_metro: V('metro/sign_metro', 'dim'), sign_exit: V('metro/sign_exit', 'dim'), bench: V('metro/bench', bk), turnstile: V('metro/turnstile', bk), bin: V('metro/bin', bk), clock: V('metro/clock', bk), pipe_run: V('metro/pipe_run', bk), graffiti_bol: V('gags/graffiti_bol', 'dim'), no_smoking: V('gags/no_smoking', 'dim') }; stickers(L, 'dim');
      // wall_tall = the station wall built up to the ceiling with its own tiles (208 px: floor to the 2-row ceiling of a
      // one-screen-tall level); the ledge band of the original wall sits 128 px above the floor
      const wt = L.GY * B - 208, ledge = L.GY * B - 128, top = (L.ceil || 2) * B;
      const P = [[1, ledge + 24, 'sign_metro'], [5.5, 'floor', 'turnstile'], [7, 'floor', 'turnstile']];
      for (const [x, k] of autoDecor(L, ['bench', 'bin', 'bench', 'bin'], 10, 18, L.id * 31)) P.push([x, 'floor', k]);
      for (let x = 14; x < L.w - 6; x += 37) { const [w, h] = size(L.img.clock); if (propFits(L, x * B, ledge + 20, w, h)) P.push([x, ledge + 20, 'clock']); }
      for (let x = 3; x < L.w; x += 9) P.push([x, top, 'lamp']);                // lamps hang from the ceiling
      if (L.goal) P.push([L.goal.x - 5, ledge + 18, 'sign_exit']);   // clear of the goal pole and its street sign
      // gags baked INTO the wall picture (two wall repeats), so they stay glued to the wall as it scrolls: sprayed "ممنوع التبول"
      // on the plain tiles right of an arch, the official no-smoking plate (fine 250 pounds) on the next repeat's plain tiles
      { const wl = L.img.wall, d = wl.den || 1, c = document.createElement('canvas'); c.width = wl.width * 2; c.height = wl.height; const x = c.getContext('2d');
        x.drawImage(wl, 0, 0); x.drawImage(wl, wl.width, 0);
        for (const [k, cx] of [['graffiti_bol', 131], ['no_smoking', 350 + 212]]) { const i = L.img[k], [w, h] = size(i); x.drawImage(i, Math.round((cx - w / 2) * d), Math.round((141 - h / 2) * d), Math.round(w * d), Math.round(h * d)); }
        c.den = d; L.img.wall = c; }
      L.props = P; L.wt = wt;
    },
    bg(L) {
      const g = R.g; g.fillStyle = '#0b0f20'; g.fillRect(0, 0, W, VH);
      toWorld();
      const eh = size(L.img.earth)[1], y0 = Math.floor(R.camY / eh) * eh;
      for (let y = y0; y < L.wt && y < R.camY + VH; y += eh) strip(L.img.earth, 1, y);   // packed earth behind the tunnel
      strip(L.img.wall, 0.5, L.wt);
    },
    decor(L) { toWorld(); for (const [x, y, k] of L.props) { const i = L.img[k], [w, h] = size(i); if (vis(x * B, w)) D(i, x * B - R.cam, y === 'floor' ? L.GY * B - h : y); } },
    pits(L) { for (const [a, b] of L.pits) for (let x = a; x <= b; x++) if (vis(x * B, B)) D(L.img.hazard, x * B - R.cam, L.GY * B + 8); },
    pipeDeco,
    // passing a "ممنوع التبول" or a no-smoking plate on the wall, Hamo (cigarette in mouth) says "مش أنا!" - once per sign
    talk(L, h) { const ww = size(L.img.wall)[0], u = h.x + h.w / 2 - R.cam + R.cam * 0.5, n = Math.floor(u / ww), m = u - n * ww;
      for (const [c, id] of [[131, 'g'], [562, 's']]) if (m > c - 90 && m < c - 50) return ['bub_ana', null, null, id + n]; },
    post(L) { // warm lamp light
      const g = R.g, fy = L.GY * B; g.save(); g.globalCompositeOperation = 'lighter';
      for (const [x, y, k] of L.props) { if (k !== 'lamp') continue; const cx = x * B - R.cam + 11, ty = y + 21; if (cx < -60 || cx > W + 60) continue; const fl = 0.92 + 0.08 * Math.sin(R.tick / 13 + x);
        const gr = g.createLinearGradient(0, ty, 0, fy); gr.addColorStop(0, `rgba(255,140,30,${0.26 * fl})`); gr.addColorStop(1, 'rgba(255,120,20,0)'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(cx - 8, ty); g.lineTo(cx + 8, ty); g.lineTo(cx + 34, fy); g.lineTo(cx - 34, fy); g.closePath(); g.fill(); }
      g.restore();
    },
    tile(L, t) { return L.img[t]; },
  };

  // ---- ROOFTOPS (1-3, vertical tower). The building is drawn at world x = L.bx (its top slab is the goal roof).
  THEMES.roofs = {
    pipeDeco,
    prep(L) { L.stTint = ''; L.img = { skyline: im['roofs/skyline'], roof: im['roofs/roof'], building: im['roofs/building'], roof_stubs: im['roofs/roof_stubs'], T: im['common/block_brick'], X: im['common/block_sand'], Q: im['common/qblock'], U: im['common/qblock_used'], C: im['common/block_cracked'], pipe_top: im['common/pipe_top'], pipe_body: im['common/pipe_body'], cloud_s: im['common/cloud_s'], cloud_m: im['common/cloud_m'], cloud_l: im['common/cloud_l'] };
      const rnd = seeded(31); L.clouds = []; for (let y = 0; y < 1100; y += 90 + rnd() * 60) L.clouds.push([rnd() * (W - 40), y, ['cloud_s', 'cloud_m', 'cloud_l'][Math.floor(rnd() * 3)]]); },
    bg(L) {
      const g = R.g, camMax = L.h * B - VH, up = camMax - R.camY, t = Math.min(1, up / camMax);
      const m = (a, b) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
      const skh = Math.round(188 * SC), bot = Math.round(VH - 28 + up * 0.25), sy = bot - skh, gr = g.createLinearGradient(0, 0, 0, Math.max(1, sy)); gr.addColorStop(0, m([58, 162, 239], [22, 96, 196])); gr.addColorStop(1, 'rgb(58,162,239)');
      g.fillStyle = 'rgb(58,162,239)'; g.fillRect(0, 0, W, VH); g.fillStyle = gr; g.fillRect(0, 0, W, sy + 1); sstrip(L.img.skyline, 0.2, bot, SC); g.fillStyle = 'rgb(128,135,170)'; g.fillRect(0, bot - 1, W, VH);
      for (const [x, y0, k] of L.clouds) { const y = ((y0 + up * 0.45) % 1100 + 1100) % 1100 - 60; if (y < VH) D(L.img[k], x - R.cam * 0.1, Math.round(y)); }
      // the brick building: near the top it scrolls with the world so its top slab is the goal roof
      const b = L.img.building, bh = b.height / 4, BC = 200, sh = R.camY <= BC ? R.camY : BC + (R.camY - BC) * 0.7, top = L.topRow * B - R.camY + R.OY, bx = L.bx - R.cam;
      const y0 = ((105 - sh) % bh + bh) % bh - bh;
      g.save(); g.beginPath(); g.rect(0, Math.max(0, top), W, VH); g.clip(); for (let y = y0; y < VH; y += bh) if (y + bh > top) D(b, bx, Math.round(y)); g.restore();
      if (top > -12 && top < VH) D(L.img.roof_stubs, bx, top - 10);
    },
    decor(L) { toWorld(); const r = L.img.roof, g = R.g; g.imageSmoothingEnabled = R.S < 4; for (let x = -R.cam % 384 - 384; x < W; x += 384) g.drawImage(r, 0, 0, r.width, r.height, x, L.GY * B, 384, 32); g.imageSmoothingEnabled = false; },
    tile(L, t) { return t === 'G' || t === 'R' ? null : L.img[t]; },
  };

  // ---- SEWER (1-5, 1-8): dark tunnel, arched walls standing on the floor, ceiling rows in the grid
  THEMES.sewer = {
    pipeDeco,
    prep(L) {
      L.img = { floor: im['sewer/floor'], T: im['sewer/brick'], X: V('common/block_granite', 'teal'), c: im['sewer/ceil'], C: V('common/block_cracked', 'teal'), Q: im['common/qblock'], U: im['common/qblock_used'],
        pipe_top: im['common/pipe_top'], pipe_body: im['common/pipe_body'], wall: im['sewer/wall'], wall_l: im['sewer/wall_l'], wall_r: im['sewer/wall_r'], wall_lr: im['sewer/wall_lr'],
        water0: im['sewer/water0'], water1: im['sewer/water1'], chunk_a: im['sewer/chunk_a'], chunk_b: im['sewer/chunk_b'], chunk_c: im['sewer/chunk_c'],
        bg_pipe_top: V('common/pipe_top', 'back'), bg_pipe_body: V('common/pipe_body', 'back') };
      for (const n of ['barrel', 'crate', 'trash', 'tyre', 'grate', 'chain', 'slime_big', 'slime_small', 'outlet', 'valve_pipe']) L.img[n] = V('sewer/' + n, 'back');
      L.img.sewer_plaque = V('gags/sewer_plaque', 'teal'); L.img.water_sign = V('gags/water_sign', 'teal'); L.img.manhole = V('gags/manhole', 'back');
      const lean = [];
      L.props = clear(autoDecor(L, ['barrel', 'trash', 'tyre', 'crate', 'grate'], 8, 16, L.id * 53), lean).concat(lean).map(([x, k]) => [x, 'floor', k]);
      const rnd = seeded(L.id * 7), cb = (L.ceil || 2) * B; for (let x = 6; x < L.w; x += 9 + Math.floor(rnd() * 8)) { const k = ['slime_big', 'slime_small', 'chain'][Math.floor(rnd() * 3)], [w, h] = size(L.img[k]); if (propFits(L, x * B, cb, w, h)) L.props.push([x, cb, k]); }
      L.wallOn = L.wallOn || [1, 1, 1, 1, 1]; L.wt = L.GY * B - 128;
      // the gags and the wall outlet are baked INTO the arched wall picture (two repeats, 736 px), so they never slide
      // against it: the blue "الصرف الصحي" plaque above the first arches, then "مياه غير صالحة للشرب" hanging from its pipe
      // and the "صرف صحي" manhole cover leaning on the wall
      { const wl = im['sewer/wall_tall'], d = wl.den || 1, c = document.createElement('canvas'); c.width = wl.width * 2; c.height = wl.height; const x = c.getContext('2d');
        x.drawImage(wl, 0, 0); x.drawImage(wl, wl.width, 0); const put = (k, cx, cy, bottom) => { const i = L.img[k], [w, h] = size(i); x.drawImage(i, Math.round((cx - w / 2) * d), Math.round((bottom ? cy - h : cy - h / 2) * d), Math.round(w * d), Math.round(h * d)); };
        put('outlet', 132, 122); put('outlet', 368 + 132, 122); put('sewer_plaque', 132, 82); put('water_sign', 368 + 250, 84); put('manhole', 368 + 132, 207, true);
        c.den = d; L.img.wall_tall = c; }
      // 1-8 SEWERS AGAIN is dark: only its hanging lamps, the toxic water, the checkpoint carts and Hamo's cigarette give light
      L.dark = L.id === 8;
      if (L.dark) { L.img.lamp = V('metro/lamp', 'teal'); const top = (L.ceil || 2) * B, [lw, lh] = size(L.img.lamp); for (let x = 7; x < L.w - 4; x += 12) if (propFits(L, x * B, top, lw, lh)) L.props.push([x, top, 'lamp']); }
    },
    bg(L) {
      const g = R.g; g.fillStyle = '#061416'; g.fillRect(0, 0, W, VH);
      toWorld();
      if (L.h * B - (L.ceil || 2) * B - 2 * B <= 208) { // one-screen tunnel: the arched wall built up to the ceiling with its own bricks
        strip(L.img.wall_tall, 0.5, L.GY * B - 208); return; }
      const WR = 368, f = 0.5, on = k => L.wallOn[((k % L.wallOn.length) + L.wallOn.length) % L.wallOn.length] ?? 1, wt = L.wt;
      const DARK = [[20, 0, 'chunk_a'], [110, 52, 'chunk_b'], [150, 4, 'hpipe', 3], [215, 20, 'chunk_c'], [250, 70, 'valve_pipe'], [300, 0, 'chunk_b'], [345, 4, 'hpipe', 2]];
      const darkSet = (x, y) => { for (const [wx, wy, n, len] of DARK) { if (n === 'hpipe') { for (let i = 0; i < len; i++) D(L.img.bg_pipe_body, x + wx + 2, y + wy + i * 16); g.save(); g.translate(0, y + wy + len * 16 + 16); g.scale(1, -1); D(L.img.bg_pipe_top, x + wx, 0); g.restore(); } else D(L.img[n], x + wx, y + wy); } };
      for (let k = Math.floor(R.cam * f / WR) - 1; k * WR - R.cam * f < W; k++) {
        const x = Math.round(k * WR - R.cam * f); if (x + WR < 0) continue;
        if (on(k)) { const pl = !on(k - 1), nx = !on(k + 1); D(pl && nx ? L.img.wall_lr : pl ? L.img.wall_l : nx ? L.img.wall_r : L.img.wall, x, wt); D(L.img.outlet, x + 120, wt + 30); }
        else darkSet(x, wt);
        for (let y = wt - 128; y > (L.ceil || 2) * B - 100; y -= 128) darkSet(x + ((k * 97 + y) % 120) - 60, y);   // tall tunnels: dark area above the walls
      }
    },
    decor(L) { toWorld(); for (const [x, y, k] of L.props) { const i = L.img[k], [w, h] = size(i); if (vis(x * B, w)) D(i, x * B - R.cam, y === 'floor' ? L.GY * B - h : y); } },
    post(L) { if (!L.dark) return; const g = R.g, t = R.tick, sy = y => y + R.OY - R.camY;
      const dk = L.dk || (L.dk = document.createElement('canvas')); if (dk.width !== W || dk.height !== VH) { dk.width = W; dk.height = VH; } const d = dk.getContext('2d');
      d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, W, VH); d.fillStyle = 'rgba(2,7,9,0.74)'; d.fillRect(0, 0, W, VH); d.globalCompositeOperation = 'destination-out';
      const hole = (x, y, r, a) => { if (x < -r || x > W + r) return; const gr = d.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(0.55, 'rgba(0,0,0,' + a * 0.6 + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); d.fillStyle = gr; d.fillRect(x - r, y - r, r * 2, r * 2); };
      const fy = L.GY * B, lit = [];
      for (const [x, y, k] of L.props) { if (k !== 'lamp') continue; const on = (x * 7) % 5 ? 1 : ((t >> 3) % 23 < 2 || (t >> 2) % 37 === 5 ? 0.25 : 1), cx = x * B - R.cam + 11; lit.push([cx, y + 21, on]);
        hole(cx, sy(y + 30), 40, 0.95 * on); hole(cx, sy(fy - 18), 64, 0.85 * on); }
      for (const [a, b] of L.pits) for (let x = a; x <= b; x++) hole(x * B + 8 - R.cam, sy(fy + 6), 30, 0.5 + 0.08 * Math.sin(t / 20 + x));
      for (const x of L.cps) hole(x * B + 8 - R.cam, sy(fy - 22), 62, 0.9);
      const h = R.hero; if (h) hole(h.x + h.w / 2 - R.cam, sy(h.y + h.h / 2), 84 + 3 * Math.sin(t / 9), 0.85);
      for (const p of L.P || []) hole(p.x + (p.w || 32) / 2 - R.cam, sy(p.y + 4), 34, 0.7);   // platforms and springs glow a little: the player can see where to land (playtest v7.18)
      for (const s of L.springs) hole(s.x + 8 - R.cam, sy(s.base - 8), 26, 0.7);
      g.save(); g.setTransform(R.S, 0, 0, R.S, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(dk, 0, 0, W, VH); g.imageSmoothingEnabled = false;
      g.globalCompositeOperation = 'lighter';
      for (const [cx, ty, on] of lit) { if (cx < -60 || cx > W + 60) continue; const y0 = sy(ty), y1 = sy(fy), gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(255,190,90,' + 0.24 * on + ')'); gr.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = gr;
        g.beginPath(); g.moveTo(cx - 8, y0); g.lineTo(cx + 8, y0); g.lineTo(cx + 36, y1); g.lineTo(cx - 36, y1); g.closePath(); g.fill(); }
      for (const [a, b] of L.pits) { const x0 = a * B - R.cam, x1 = (b + 1) * B - R.cam; if (x1 < 0 || x0 > W) continue; const y1 = sy(fy + 4), gr = g.createLinearGradient(0, y1 - 40, 0, y1); gr.addColorStop(0, 'rgba(80,255,60,0)'); gr.addColorStop(1, 'rgba(90,255,70,0.16)'); g.fillStyle = gr; g.fillRect(x0, y1 - 40, x1 - x0, 40); }
      g.restore(); },
    pits(L) { const wf = (R.tick >> 5) % 2 ? L.img.water1 : L.img.water0, ww = wf.width / 4, g = R.g;
      for (const [a, b] of L.pits) { const x0 = a * B - R.cam, x1 = (b + 1) * B - R.cam; if (x1 < 0 || x0 > W) continue; g.save(); g.beginPath(); g.rect(x0, L.GY * B, x1 - x0, 2 * B); g.clip(); for (let x = x0; x < x1; x += ww) D(wf, x, L.GY * B + 6); g.restore(); } },
    // the cobble floor is one seamless 4-tile strip: a ground cell draws its 16 px slice of it
    drawTile(L, t, x, y, px, py) { if (t !== 'G' && t !== 'F') return false; const f = L.img.floor, g = R.g; const sy = t === 'G' ? 0 : 64; g.imageSmoothingEnabled = R.S < 4; g.drawImage(f, (x * B % 64) * 4, sy, 64, 64, px, py, 16, 16); g.imageSmoothingEnabled = false; return true; },
    tile(L, t) { return L.img[t]; },
  };

  // ---- BRIDE HOUSES (1-4 evening, 1-9 night): stand-in art = rooftop building facade + street ground
  // ---- BRIDE'S HOUSE (1-4, 1-9): an indoor wedding hall, one screen tall. Damask wall with pillars and lanterns behind,
  // lavender stone floor and ceiling (drapes and bead strings hang from it), golden honey in every pit, cake platforms on
  // chains, serving-dome enemies (1-4) or tea glasses (1-9, the boss too), fire bars on brass pivot blocks ('O' tiles)
  THEMES.bride = {
    pipeDeco,
    prep(L) { L.stTint = L.look === 'night' ? 'dim' : '';
      const n = L.look === 'night', bt = n ? 'dim' : '', b = k => bt ? V('bride/' + k, bt) : im['bride/' + k];
      L.img = { wall: b('wall'), G: b('floor_top'), F: b('floor_fill'), T: V('common/block_brick', n ? 'nightPlay' : 'dusk'), X: b('block'), C: b('block_crack'), O: im['bride/firebar_pivot'],
        Q: im['common/qblock'], U: im['common/qblock_used'], pipe_top: im['common/pipe_top'], pipe_body: im['common/pipe_body'], chain: b('chain'),
        cr: [b('ceil'), b('ceil_drape'), b('ceil'), b('ceil_beads')], fill: b('floor_fill'), honey: [0, 1, 2].map(i => im['bride/honey_' + i]), honeyFill: im['bride/honey_fill'],
        brazier: [0, 1, 2].map(i => im['bride/brazier_' + i]) };
      // background props are a step darker than the play layer and stand 3 px behind the floor edge (the floor tile covers
      // their feet), so they read as furniture against the wall, not as things Hamo can touch
      for (const k of ['arch', 'banner', 'urn', 'lantern_hang', 'cabinet', 'sweets', 'cake', 'chair', 'utensils']) L.img[k] = V('bride/' + k, n ? 'dim+dim' : 'dim');
      L.img.chandelier = b('chandelier'); L.img.aunt1 = n ? V('gags/aunt1', 'dim') : im['gags/aunt1']; L.img.aunt2 = n ? V('gags/aunt2', 'dim') : im['gags/aunt2'];
      L.enemy = im[L.id === 9 ? 'bride/tea' : 'bride/dome'];
      L.platMap = { cake: im['bride/cake_plat'] };              // every platform is a cake on chains (game.js sizes it to the platform kind)
      L.deadY = L.GY * B + 10;                                   // the honey surface: touching it is fatal
      const fl = L.GY * B, rnd = seeded(L.id * 13), P = L.props = [];
      const floorOK = (x, w) => { for (let i = 0; i < w; i++) if (L.grid[L.GY][x + i] !== 'G' || L.grid[L.GY - 1][x + i]) return false; return true; };
      void floorOK; P.push([0.5, fl, 'arch'], [0.5, fl - 56, 'banner']);
      const items = ['cake', 'chair', 'sweets', 'urn', 'cabinet', 'chair', 'utensils'];
      // two aunties at their tables (one each, in the first half of the level, before any boss arena), placed first
      const end = L.arena ? L.arena.gateX - 8 : L.w - 10;
      for (const [k, x0] of []) { const [w, h] = size(L.img[k]); for (let d = 0; d < 40; d++) if (propFits(L, (x0 + d) * B, fl - h, w, h, true) && solidAround(L, x0 + d, w, 1)) { P.push([x0 + d, fl, k]); break; } }
      for (let x = 9, i = 0; x < L.w - 6; x += 7 + Math.floor(rnd() * 6)) { const k = items[i % items.length], [w, h] = size(L.img[k]); if (propFits(L, x * B, fl - h, w, h, true) && !P.some(([px, , pk]) => (pk === 'aunt1' || pk === 'aunt2') && Math.abs(px - x) < 5)) { P.push([x, fl, k]); i++; } }
      // hanging lanterns are decor; chandeliers are hazards (game.js drops them): one every ~30 tiles over a clear stretch
      // of floor (13 tiles solid, nothing between ceiling and floor), never over the start, a checkpoint or the exit
      const top = (L.ceil || 2) * B, [lw, lh] = size(L.img.lantern_hang), [cw, chh] = size(L.img.chandelier); L.chandeliers = [];
      for (let x = 5; x < L.w; x += 11) { if (propFits(L, x * B, top, lw, lh)) P.push([x, top, 'lantern_hang']); }
      for (let x = 20; x < L.w - 8; x++) { if (L.chandeliers.length && x - L.chandeliers[L.chandeliers.length - 1] < 30) continue;
        let ok = propFits(L, x * B + 8 - cw / 2, top, cw, L.GY * B - top - 6, false); for (let i = -6; i <= 6 && ok; i++) if (L.grid[L.GY][x + i] !== 'G') ok = false;   // 6 tiles of solid floor each side: room to stop or run
        if (ok && !(L.arena && x >= L.arena.gateX - 2)) L.chandeliers.push(x); }
      L.chandeliers = L.chandeliers.map(x => x * B + 8 - cw / 2);
    },
    bg(L) { const g = R.g; g.fillStyle = '#0e1a20'; g.fillRect(0, 0, W, VH); toWorld(); strip(L.img.wall, 0.5, L.GY * B - 208); },
    decor(L) {
      toWorld(); const fl = L.GY * B, t = R.tick, top = (L.ceil || 2) * B;
      for (const [x, y, k] of L.props) { const i = L.img[k], [w, h] = size(i), X = x * B - R.cam; if (X > -w && X < W) D(i, X, k === 'lantern_hang' ? y : k === 'banner' ? y - h : y - h + 3); }
      // chains from the ceiling down to each cake platform
      const ch = L.img.chain, [cw, chh] = size(ch);
      for (const p of L.P || []) { if (p.x + p.w < R.cam || p.x > R.cam + W) continue; for (const cx of [p.x + 4, p.x + p.w - 4 - cw]) for (let y = p.y - chh; y > top - chh; y -= chh) D(ch, cx - R.cam, Math.max(top, y)); }
    },
    // wedding guests: each auntie at her table asks Hamo the eternal question, once, as he walks past
    // the guests' lines now come from the checkpoint ful carts: 1st cart "عقبالك يا حمو!", 2nd "إمتى نفرح بيك؟" (once each)
    talk(L, h) { const cx = h.x + h.w / 2, cart = im['street/ful_cart'], [cw, ch] = size(cart);
      for (let i = 0; i < Math.min(2, L.cps.length); i++) { const x = L.cps[i] * B + 8; if (Math.abs(cx - x) < 20) { const k = i ? 'bub_emta' : 'bub_aqbalek';
        return [k, x + 6 - size(im['gags/' + k])[0], L.GY * B - ch - 26, 'cp' + i]; } } },
    pits(L) { // golden honey in every pit
      const fl = L.GY * B, c0 = Math.max(0, Math.floor(R.cam / B)), c1 = Math.min(L.w - 1, c0 + Math.ceil(W / B) + 1), hf = L.img.honey[Math.floor(R.tick / 10) % 3];
      for (let x = c0; x <= c1; x++) if (!L.grid[L.GY][x] && !L.grid[L.h - 1][x]) { const hi = L.img.honeyFill; if (hi && hi.width) { const k = hi.height / 64; R.g.drawImage(hi, 0, 24 * k, hi.width, 36 * k, x * B - R.cam, fl + 14, B, L.h * B - fl - 14); } D(hf, x * B - R.cam, fl + 4); }   // the fill uses only the solid body of honey_fill (its top rows are see-through), stretched to the bottom under the surface tile
    },
    drawTile(L, t, x, y, px, py) { if (t !== 'c') return false; D(y < (L.ceil || 2) - 1 ? L.img.fill : L.img.cr[x % 4], px, py); return true; },
    tile(L, t) { return L.img[t]; },
  };

  // ---- pixel font (5 x 7) for the HUD and menus
  const F = { A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01110100011000010000100001000101110', D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111',
    F: '11111100001000011110100001000010000', G: '01110100011000010111100011000101111', H: '10001100011000111111100011000110001', I: '01110001000010000100001000010001110', J: '00111000100001000010000101001001100',
    K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111', M: '10001110111010110101100011000110001', N: '10001100011100110101100111000110001', O: '01110100011000110001100011000101110',
    P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100',
    U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', W: '10001100011000110101101011010101010', X: '10001100010101000100010101000110001', Y: '10001100010101000100001000010000100',
    Z: '11111000010001000100010001000011111', 0: '01110100011001110101110011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100110010001000011111', 3: '11110000010000101110000010000111110',
    4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110',
    9: '01110100011000101111000010001001100', x: '00000000001000101010001000101010001', '-': '00000000000000011111000000000000000', ':': '00000001000010000000001000010000000', '!': '00100001000010000100001000000000100',
    '.': '00000000000000000000000000000000100', '/': '00001000100001000100010000100010000', '?': '01110100010000100110001000000000100', '+': '00000001000010011111001000010000000', '>': '01000001000001000001000100010001000',
    '<': '00010001000100010000010000010000010', '#': '01010111111111111111011100010000000', "'": '00100001000100000000000000000000000', ',': '00000000000000000000001000010001000' };
  // txt: draw s at x,y (game px). opt: col, shadow, scale, align ('l' | 'c' | 'r')
  function txt(s, x, y, o = {}) { const g = R.g, sc = o.scale || 1, w = s.length * 6 * sc - sc; if (o.align === 'c') x -= w / 2; else if (o.align === 'r') x -= w;
    x = Math.round(x); y = Math.round(y);
    for (const [dx, dy, c] of (o.shadow === false ? [[0, 0, o.col || '#fff']] : [[sc, sc, o.sh || '#281e3c'], [0, 0, o.col || '#fff']])) { g.fillStyle = c; let cx = x; for (const ch of s) { const f = F[ch] || F[ch.toUpperCase()]; if (f) for (let j = 0; j < 7; j++) for (let i = 0; i < 5; i++) if (f[j * 5 + i] === '1') g.fillRect(cx + i * sc + dx, y + j * sc + dy, sc, sc); cx += 6 * sc; } } }

  window.ART = { im, load, V, R, D, size, strip, THEMES, txt, seeded, propFits };
})();
