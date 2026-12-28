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
    'common/bc4': ['big_0', 'big_1', 'big_2', 'big_3', 'big_map'],   // the secret big coin and its small sign on the map (owner 2026-12-23)
    // Hamo = the owner's drawing with BLACK outlines (owner 2026-12-27, Playtest 4.2), big run from his video: art/raw/hamo_run_v5/black.cjs; cape and glide included
    'common/bk2': ['cig_big', 'runcape_0', 'runcape_1', 'runcape_2', 'runcape_3', 'idlecape_0', 'idlecape_1', 'idlecape_2', 'idlecape_3', 'jumpcape_0', 'jumpcape_1', 'jumpcape_2', 'jumpcape_3', 'glide_0', 'glide_1', 'glide_2', 'glide_3', 'knot', 'hamo_small_climb1', 'hamo_small_climb2', 'hamo_small_hurt', 'hamo_small_dead', 'hamo_small_dirtydead', 'hamo_big_climb1', 'hamo_big_climb2', 'hamo_big_hurt', 'hamo_big_dead', 'hamo_big_dirtydead', 'hamo_small_swimstart', 'hamo_small_swimfloat', 'hamo_small_swim', 'hamo_big_swimstart', 'hamo_big_swimfloat', 'hamo_big_swim', 'hamo_big_idle', 'hamo_big_run', 'hamo_big_skid', 'hamo_big_jump', 'hamo_small_idle', 'hamo_small_run', 'hamo_small_skid', 'hamo_small_jump', 'hamo_big_crouch'],
    'common/a1': ['coin_spin', 'hamo_small', 'koshary'],
    'common/k4': ['pack_item', 'fire_0', 'fire_1', 'fire_2', 'fire_3', 'smoke_s', 'smoke_m', 'smoke_l', 'spark_0', 'spark_1'],
    'common/s4': ['pole_cap', 'pole_shaft', 'pole_base', 'sign_1', 'sign_2', 'sign_3', 'sign_4', 'sign_5', 'sign_6', 'sign_7', 'sign_8', 'sign_9'],   // level-end street-sign pole, one sign per level (2026-12-16)
    'common/i4': ['koshary_tub', 'galabeya_item', 'feseekh', 'soda_can'],   // power-up items, crisp 4 art px per game px (owner: only Hamo is chunky)
    'common/w4': ['qblock', 'qblock_used', 'pipe_top', 'pipe_body', 'spring_0', 'spring_1', 'cloud_s', 'cloud_s2', 'cloud_m', 'cloud_m2', 'cloud_l', 'cloud_l2',
      'block_cracked', 'block_sand', 'block_brick', 'block_granite', 'block_lime'],   // modern fine pixels (owner 2026-12-22: only Hamo is retro)
    // the walking enemies, redrawn as one set (critic's pass, Playtest 4): one dark outline, big eyes that look left, 4-step pot walk.
    // pot: plain = light clay, _b = burnt clay for bright levels, _a = Alexandria's blue and white band; dome = on its crimson trolley, dome_lid = stomped, shell = sliding
    'common/e4': ['gas_0', 'gas_1', 'gas_2', 'gas_3', 'gas_ready', 'gas_aim', 'gas_throw', 'gas_flat', 'gas_ko', 'spanner', 'pot_0', 'pot_0_b', 'pot_0_a', 'pot_0_ba', 'pot_1', 'pot_1_b', 'pot_1_a', 'pot_1_ba', 'pot_2', 'pot_2_b', 'pot_2_a', 'pot_2_ba', 'pot_3', 'pot_3_b', 'pot_3_a', 'pot_3_ba', 'pot_flat', 'pot_flat_b', 'pot_flat_a', 'pot_flat_ba', 'pot_ko', 'pot_ko_b', 'pot_ko_a', 'pot_ko_ba',
      'dome_0', 'dome_1', 'dome_lid', 'shell_0', 'shell_1', 'shell_2'],
    'street/w4': ['brick_terra', 'far_270', 'mid_270', 'shrub_s', 'shrub_m', 'shrub_l', 'ful_cart', 'news_1', 'news_2', 'news_3', 'news_4'],   // backgrounds recut from the large originals at 4 px (2026-12-23)
    // the only platforms of the normal levels (owner 2026-12-27: fewer kinds, reused everywhere): 2 tiles = air-conditioner compressor,
    // 1, 3 and 4 tiles = scaffold plank (ends + middles). They float freely (owner 2026-12-27: no reason needed); fan = under the moving ones
    'common/pk4': ['plank_l', 'plank_r', 'plank_a', 'plank_b', 'fan_0', 'fan_1', 'fan_2', 'ac_0', 'ac_1', 'ac_2', 'ac_3',
      'brk_1_0', 'brk_1_1', 'brk_2_0', 'brk_2_1', 'brk_3_0', 'brk_3_1', 'brk_4_0', 'brk_4_1', 'brk_chips'],   // the falling platform: the same plank broken, with red caution tape (tiles_state), and its loose chips
    'bride/c4': ['cake_l', 'cake_m', 'cake_r'],   // the castle's cake platform in pieces: every width keeps the same pixel size
    'common/n2': ['crate_x', 'crate_fruit', 'boxes'],
    'common/h4': ['wet_l', 'wet_m', 'wet_r', 'bucket'],   // dirty water on every slippery stretch, and the bucket it came from (2026-12-23)
    'street/b4': ['microbus_shut', 'microbus_open', 'microbus_wheel'],   // the street ending: Hamo leaves in a microbus (owner 2026-12-23)
    'street/h4': ['pit_cairo'],   // the dug-up road inside Cairo's pits (2026-12-23)
    'street/f2': ['far', 'mid'],
    'street/g4': ['ground_top', 'ground_fill'],
    'street/n4': ['sign_0', 'sign_1', 'sign_2'],
    'gags/p4': ['kiosk', 'garage', 'moto_sign'],   // Cairo street props redrawn at full size, flat feet (2026-12-23)
    'pipe/u4': ['top', 'body'],   // the plum pipe (owner 2026-12-24); the copper one is only used far back on the sewer walls
    'stick/p4': ['ahly', 'zamalek', 'dalou3a', 'helwa', 'billiard', 'eye', 'plumber', 'akbar', 'lion'],   // pipe stickers (owner's words, 2026-12-24)
    'gags/g4': ['graffiti_bol', 'no_smoking', 'sewer_plaque', 'water_sign', 'manhole', 'aunt1', 'aunt2', 'bride_npc'],   // Egyptian street-sign gags (owner 2026-12-16)
    'metro/t4': ['train_shut', 'train_open', 'train_mid'],   // the metro ending: Hamo leaves on the train (owner 2026-12-23)
    'metro/m4': ['floor_top', 'floor_fill', 'brick', 'ceil_brick', 'hazard', 'cap_l', 'cap_r', 'shaft', 'base', 'wall', 'earth', 'lamp', 'sign_metro', 'sign_exit', 'bench', 'turnstile', 'bin', 'clock', 'pipe_run', 'wall_tall'],
    'sewer/e4': ['ladder', 'shaft', 'lid'],   // the sewer ending: the manhole opens and Hamo climbs out (owner 2026-12-24)
    'roofs/z4': ['wash_0', 'wash_1', 'wash_2', 'wash_3', 'wash_4', 'wash_5', 'fly_0', 'fly_1', 'fly_2', 'fly_3', 'fly_4', 'fly_5', 'line_post', 'dish', 'tank', 'loft'],   // the rooftop ending: the clothesline (owner 2026-12-23)
    'roofs/r4': ['skyline', 'roof', 'building', 'roof_stubs'],
    'sewer/s4': ['floor', 'brick', 'ceil', 'wall', 'wall_l', 'wall_r', 'wall_lr', 'water0', 'water1', 'chunk_a', 'chunk_b', 'chunk_c',
      'barrel', 'crate', 'trash', 'tyre', 'grate', 'chain', 'slime_big', 'slime_small', 'outlet', 'valve_pipe', 'wall_tall'],
    'bride/b4': ['wall', 'floor_top', 'floor_fill', 'block', 'block_crack', 'ceil', 'ceil_drape', 'ceil_beads', 'honey_0', 'honey_1', 'honey_2', 'honey_fill',
      'arch', 'banner', 'urn', 'lantern_hang', 'cabinet', 'sweets', 'gift_small', 'gift_big', 'chair', 'chandelier',
      'firebar_pivot', 'fireball_0', 'fireball_1', 'fireball_2', 'chain'],
    'bride/e4': ['boss_0', 'boss_1', 'boss_hurt', 'boss_down', 'falafel_0', 'falafel_1'],   // the tea glass boss (his small tea glasses went, owner 2026-12-28) and the darker falafel (Playtest 4)
    'bride/a4': ['amm_walk_0', 'amm_walk_1', 'amm_aim', 'amm_throw', 'amm_hurt', 'amm_down', 'amm_shebsheb'],   // the 2-9 boss, same drawing style as the bride (owner 2026-12-23); he faces left
    'bride/x4': ['stove', 'flame_s', 'flame_0', 'flame_1', 'flame_2', 'splash_0', 'splash_1', 'halla_calm', 'halla_angry', 'door_0', 'door_1', 'door_2'],   // the traps of World 2's castles (owner 2026-12-23)
    'bride/p4': ['cake', 'utensils'],   // both now stand on tables (2026-12-23)
    // World 2 Alexandria (2026-12-18). Keys keep the sub-folder ('alex/p1/far_270'); name@d = that file's own den
    'alex/m4': ['corniche_mid', 'tram_mid', 'sea_far', 'promenade'],   // Alexandria redrawn in fine pixels (2026-12-23): corniche 2-1, 2-5, 2-7, tram 2-2, shared sea, promenade floor
    'alex/u4': ['far_270', 'mid_270'],   // 2-3 backgrounds, fine pixels (2026-12-23)
    'alex/p3': ['floor@4'],   // 2-3 underwater
    'alex/j4': ['jelly_0', 'jelly_1', 'jelly_2', 'jelly_3', 'jelly_4', 'jelly_5', 'jelly_dead'],   // 2-3 jellyfish, redrawn upright: 6 swim frames and the burnt one (owner 2026-12-23)
    'story/c1': ['p1', 'p2', 'p3', 'street', 'hamo', 'slipper', 'cig'],   // the first story scene, 320x180 art px a panel (2026-12-25)
    'alex/r4': ['reef', 'reef_top', 'reef_under', 'reef_side', 'fish_0', 'fish_1', 'fish_2', 'bub_s', 'bub_m', 'bub_l', 'vent'],   // 2-3 reef rock, fish and bubbles (2026-12-23)
    'alex/p4': ['umbrella', 'gelato_cart', 'kiosk', 'tram_booth'],     // Alexandria's own street props (2026-12-23)
    'alex/h4': ['pit_wall', 'pit_water'],   // Alexandria's pits: a gap in the sea wall with water below (2026-12-23)
    'alex/s4': ['sewer_plaque_alex', 'welcome_bakabort', 'banner_alex'],                   // sewer + castle signs
    'alex/w4': ['w2sign_1', 'w2sign_2', 'w2sign_3', 'w2sign_4', 'w2sign_5'],               // goal-pole street signs
  };
  const im = {};
// what is downloaded when (index.html, BOOT): core before the title, cairo right behind it, alex when World 2 is near.
  // a picture enters `im` only when it is really there, so nothing can cache an empty one
  const groupOf = dir => dir.startsWith('alex/') ? 'alex' : /^(metro|roofs|sewer|bride)\//.test(dir) ? 'cairo' : 'core';
  const ready = {}, loads = {};
  function load(name) { return loads[name] = loads[name] || (async () => {
    // a built copy (tools/nes_test/pack_playtest.cjs) has the small pictures packed in sheets, listed in window.PACK; while developing every picture is its own file
    const PK = window.PACK, inSheet = {}, jobs = [];
    for (const [dir, list] of Object.entries(MAN)) { if (groupOf(dir) !== name) continue;
      const den = +dir.slice(-1), base = dir.split('/')[0];
      for (const n0 of list) { const [n, dd] = n0.split('@'), key = base === 'alex' ? dir + '/' + n : base + '/' + n + '', d = dd ? +dd : den;
        const at = PK && PK.at[dir + '/' + n]; if (at) { (inSheet[at[0]] = inSheet[at[0]] || []).push([key, d, dir + '/' + n, at]); continue; }
        jobs.push(BOOT.pic('assets/' + dir + '/' + n + (PK ? '.webp' : '.png'), name).then(i => { i.den = d; im[key] = i; })); } }
    for (const k in inSheet) jobs.push(BOOT.pic(PK.sheets[k], name).then(sh => { for (const [key, d, id, a] of inSheet[k]) { const c = document.createElement('canvas'); c.width = a[3]; c.height = a[4]; c.den = d; c.src = id; c.getContext('2d').drawImage(sh, a[1], a[2], a[3], a[4], 0, 0, a[3], a[4]); im[key] = c; } }));
    if (name === 'core') { jobs.push(BOOT.pic('assets/map/world1_map.jpg', name).then(i => { im.map = i; }), BOOT.pic('assets/map/shop.jpg', name).then(i => { im.shop = i; })); for (const f of ['logo/logo', 'a1/hamo_run_black']) jobs.push(BOOT.pic('assets/common/' + f + '.png', name)); }
    if (name === 'alex') jobs.push(BOOT.pic('assets/map/world2_map.jpg', name).then(i => { im.map2 = i; }));
    await Promise.all(jobs); ready[name] = true; })(); }

  // ---- colour transforms (per pixel). B = the accepted 1-1 grade "teal shade, golden light".
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; if (!s) return [l * 255, l * 255, l * 255]; const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]; }
  const mix = (c, t, k) => c.map((v, i) => v + (t[i] - v) * k);
  const TF = {
    rust: (r, g, b) => { const l = r * 0.3 + g * 0.6 + b * 0.1; return [l * 0.85 + 40, l * 0.6 + 22, l * 0.4 + 12]; },   // the water bucket: blue looked like the gas cylinder
    B: (r, g, b) => { let [h, s, l] = rgb2hsl(r, g, b); if (h >= 255 || (h < 12 && s < 0.45)) { h = 188; s *= 0.7; } else if (h < 35) { h += 8; s *= 0.88; } else if (h < 70) { h += 3; s *= 0.96; }
      let c = hsl2rgb(h, s, l); c = mix(c, [36, 104, 128], Math.max(0, 0.5 - l) * 0.6); return [c[0] - 1.2, c[1] + 0.8, c[2] + 4]; },
    dusk: (r, g, b) => { const c = mix([r, g, b], [r * 1.1, g * 0.82, b * 0.7], 0.7); return c.map(v => v * 0.92); },
    night: (r, g, b) => [r * 0.3 + 6, g * 0.36 + 10, b * 0.55 + 30],
    nightPlay: (r, g, b) => [r * 0.62 + 4, g * 0.66 + 8, b * 0.8 + 22],
    back: (r, g, b) => mix([r, g, b], [14, 52, 58], 0.4).map(v => v * 0.62),        // sewer background items
    metro: (r, g, b) => [r * 0.5, g * 0.5, b * 0.52],
    metroBack: (r, g, b) => mix([r, g, b], [30, 40, 92], 0.45).map(v => v * 0.48),
    nightWet: (r, g, b) => [r * 0.74 + 6, g * 0.76 + 8, b * 0.78 + 12],   // the puddles keep more light at night: they must be seen in time
    teal: (r, g, b) => mix([r, g, b], [40, 120, 128], 0.35).map(v => v * 0.85),
    far: (r, g, b) => mix([r, g, b], [205, 196, 178], CONFIG.propHaze.value).map(v => v * 0.9),   // street gags set back from the road
    dim: (r, g, b) => [r * 0.78, g * 0.78, b * 0.82],
    platDusk: (r, g, b) => [r, g * 0.93, b * 0.84],
    platNight: (r, g, b) => [r * 0.72 + 6, g * 0.78 + 8, b * 0.88 + 16], platSewer: (r, g, b) => mix([r, g, b], [70, 150, 150], 0.14).map(v => v * 0.94),   // light tints: a platform must be seen first
    // 2-3 underwater (owner accepted 2026-12-18): sea = stones and pipes under water, hamoSea = Hamo the same but lighter blue
    sea: (r, g, b) => { const c = mix([r, g, b], [34, 126, 146], 0.30); return [c[0] * 0.86, c[1] * 0.98, c[2] * 1.06]; },
    seaBlue: (r, g, b) => { let [h, s, l] = rgb2hsl(r, g, b); if (h < 75 || h > 260) { h = 206 + ((h > 260 ? h - 360 : h) - 30) * 0.3; s *= 0.62; l *= 0.8; } return hsl2rgb(h, s, l); },   // warm blocks turned blue, same maths as the accepted tiles (alex_w2/p23/tiles.cjs)
    seaQ: (r, g, b) => { let [h, s, l] = rgb2hsl(r, g, b); if (h < 75 || h > 260) { h = 208 + ((h > 260 ? h - 360 : h) - 40) * 0.3; s *= 0.72; l *= 0.86; } return hsl2rgb(h, s, l); },
    hamoSea: (r, g, b) => { const k = [0x6a431c, 0x623b18, 0x01004e, 0x231401, 0x0f0f0f, 0, 0x686868].includes((r << 16) + (g << 8) + b) ? 0.1 : 0.28, c = mix([r, g, b], [120, 182, 228], k);   /* his outline stays dark */ return [c[0] * 0.97, c[1], c[2] * 1.04]; },
  };
  // feseekh palettes (NES colours): Hamo's flat colours, and their 42% dark outlines, each swapped for another. [skin, trousers, vest, shoes]
  const HB = [[252, 160, 68], [0, 0, 188], [248, 248, 248], [80, 48, 0]], hex = h => [h >> 16, h >> 8 & 255, h & 255];
  [[0xfca894, 0xf83800, 0xf8d8b0, 0x881400], [0xfce0a8, 0xe45c10, 0xf8b800, 0x7c3c00], [0xfcf0a0, 0xac7c00, 0xfcfcfc, 0x503000], [0xd8f878, 0x00a800, 0xfcfcfc, 0x005800], [0xa4e4fc, 0x0058f8, 0xfcfcfc, 0x0000bc], [0xf8b8f8, 0x9440d8, 0xfcfcfc, 0x44189c]].forEach((P, i) => { const to = P.map(hex);
    const seen = new Map();   // he has only a few colours, so each is worked out once
    TF['fes' + i] = (r, g, b) => { const key = r << 16 | g << 8 | b, was = seen.get(key); if (was) return was; let best = 900, o = [r, g, b]; HB.forEach((c, k) => { for (const m of [1, 0.42]) { const d = (r - c[0] * m) ** 2 + (g - c[1] * m) ** 2 + (b - c[2] * m) ** 2; if (d < best) { best = d; o = to[k].map(v => v * m); } } }); seen.set(key, o); return o; }; });
  TF.stink = (r, g, b) => { const l = r * 0.3 + g * 0.6 + b * 0.1; return [l * 0.62 + 20, l * 0.82 + 24, l * 0.28]; };   // cigarette smoke turned into feseekh smell
  TF.dust = (r, g, b) => { const l = r * 0.3 + g * 0.6 + b * 0.1; return [l * 0.3 + 178, l * 0.3 + 158, l * 0.3 + 126]; };   // smoke turned into street dust
  TF.unfound = (r, g, b) => { const l = (r * 0.3 + g * 0.6 + b * 0.1) * 0.55; return [l + 26, l + 28, l + 42]; };   // the map's sign of a big coin not found yet: a grey empty coin
  // the halls and tunnels get a wall colour each (critique 2026-12-27): only the blue-green of the wall turns, its lamps stay warm
  const wallTo = (hue, sat, lit, warm = 1) => (r, g, b) => { const [h, s, l] = rgb2hsl(r, g, b); const to = hsl2rgb(hue, s * sat, l * lit); if (h >= 150 && h < 260) return to;
    return h > 50 && h < 150 ? mix(hsl2rgb(38, s * 0.7, l), to, (h - 50) / 100) : [r * warm, g * warm, b]; };   // the rim of the lamplight passes from warm to the new colour, never through green
  Object.assign(TF, { wBurg: wallTo(348, 0.75, 1.05), wNavy: wallTo(224, 0.8, 1.15), wPlum: wallTo(292, 0.6, 0.9, 1.12), wOlive: wallTo(62, 0.55, 0.95), wInk: wallTo(226, 0.55, 0.85) });
  const vcache = {};
  // V(key, 'B+night'): the image with the transforms applied in order, cached
  const CLOUDS = ['cloud_s', 'cloud_s2', 'cloud_m', 'cloud_m2', 'cloud_l', 'cloud_l2'];
  function V(key, tfs) {
    const src = typeof key === 'string' ? im[key] : key; if (!tfs || !src || !src.width) return src;
    const ck = (typeof key === 'string' ? key : key.src) + '|' + tfs; if (vcache[ck]) return vcache[ck];
    const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; c.den = src.den; c.src = ck;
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
  function strip(img, f, y, ox = 0) { if (!img || !img.width) return; const d = img.den || 1, w = img.width / d, h = img.height / d, g = R.g; const off = ((Math.round((R.cam * f + ox) * d) / d) % w + w) % w; g.imageSmoothingEnabled = d > R.S; for (let x = -off; x < W; x += w) g.drawImage(img, x, Math.round(y), w, h); g.imageSmoothingEnabled = false; }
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
  // how many tiles wide each platform of the level files is (their old names stay in the levels as sizes)
  const platTiles = k => ({ wood_stool: 1, wood_lid: 2, wood_shutter: 2, wood_trestle: 4 }[k] || 3);
  function propFits(L, px, py, w, h, floor) {
    const x0 = px - 2, x1 = px + w + 2, y0 = py - 2, y1 = py + h - (floor ? 1 : -2), hit = (ax, ay, aw, ah) => ax < x1 && ax + aw > x0 && ay < y1 && ay + ah > y0;
    for (let cy = Math.max(0, Math.floor(y0 / B)); cy <= Math.min(L.h - 1, Math.floor((y1 - 1) / B)); cy++) for (let cx = Math.max(0, Math.floor(x0 / B)); cx <= Math.min(L.w - 1, Math.floor((x1 - 1) / B)); cx++) {
      const c = L.grid[cy][cx]; if (c && c !== 'c' && !(floor && cy === L.GY)) return false; if (c && c.startsWith('P') && hit(cx * B - B, 0, 3 * B, L.h * B)) return false; }
    if (floor) for (let cx = Math.floor(px / B); cx <= Math.floor((px + w - 1) / B); cx++) if (L.grid[L.GY][cx] !== 'G') return false;
    for (const p of L.plats || []) { const iw = platTiles(p.k) * B; if (hit(p.tx * B - (p.ax || 0), p.row * B - (p.ay || 0) - 4, iw + 2 * (p.ax || 0), 20 + 2 * (p.ay || 0))) return false; }
    for (const s of L.springs || []) if (hit(s.tx * B, s.row * B - 20, 16, 20)) return false;
    for (const fb of L.firebars || []) { const rr = (fb.n || 5) * 8 + 6; if (hit(fb.x * B + 8 - rr, fb.row * B + 8 - rr, 2 * rr, 2 * rr)) return false; }
    for (const x of L.braziers || []) if (hit(x * B - 4, L.GY * B - 30, 24, 30)) return false;
    for (const x of L.cps || []) if (hit(x * B - 20, L.GY * B - 40, 56, 40)) return false;
    if (L.goal && hit(L.goal.x * B - B, 0, (L.theme === 'street' || L.theme === 'metro' ? 15 : 5) * B, L.h * B)) return false;
    if (L.start && hit(L.start[0] * B - B, 0, 3 * B, L.h * B)) return false;
    return true;
  }
  // contact shadow: a soft dark band on the ground's top edge under everything that stands on it, so nothing looks afloat.
  // baseSpan = where the picture really touches the ground (its lowest 1.5 px), so a pole gets a small shadow and a kiosk a wide one
  const spans = new Map();
  function baseSpan(img) { if (spans.has(img)) return spans.get(img); const d = img.den || 1; let r = [0, img.width / d];
    try { const c = document.createElement('canvas'), n = Math.max(1, Math.round(1.5 * d)); c.width = img.width; c.height = n; const x = c.getContext('2d'); x.drawImage(img, 0, n - img.height); const p = x.getImageData(0, 0, c.width, n).data; let a = 1e9, b = -1;
      for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 127) { const u = (i / 4) % c.width; a = Math.min(a, u); b = Math.max(b, u); } if (b >= 0) r = [a / d, (b + 1) / d]; } catch (e) { }
    spans.set(img, r); return r; }
  function shadow(img, x, y) { if (!img || !img.width) return; const [a, b] = baseSpan(img), g = R.g, x0 = x + a, w = b - a; g.fillStyle = 'rgba(38,20,40,0.2)';
    for (const [dy, h, o] of [[0, 1, 2], [0, 2, 1], [0, 3, -1]]) g.fillRect(x0 - o, y + dy, w + 2 * o, h); }
  function propShadows(L) { const fl = L.GY * B; for (const p of (L.decor && L.decor.length ? L.decor : L.props) || []) { const k = p[p.length - 1], y = p.length > 2 ? p[1] : 'floor'; if (y !== 'floor' && (y !== fl || L.theme !== 'bride')) continue; const i = L.img[k]; if (i && vis(p[0] * B, size(i)[0])) shadow(i, p[0] * B - R.cam, fl); } }

  // slippery ground: one long puddle per stretch (tapered ends, looping middle fixed to the ground), its drips running down
  // the front of the tiles, slow glints on the surface, a tipped bucket at the start where it fits, drops at Hamo's feet
  function wetRuns(L) { const runs = [], all = [...L.slick].map(s => s.split(',').map(Number)).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    for (const [x, y] of all) { const r = runs[runs.length - 1]; if (r && r.y === y && r.b === x - 1) r.b = x; else runs.push({ a: x, b: x, y }); }
    const [bw, bh] = size(im['common/bucket']), taken = (L.decor && L.decor.length ? L.decor : (L.props || []).filter(p => p[1] === 'floor' || p[1] === L.GY * B)).map(p => [p[0] * B, size(L.img[p[p.length - 1]])[0]]);
    for (const r of runs) if (r.y === L.GY) for (const x of [r.a * B - bw * 0.6, r.a * B - bw * 0.3, r.a * B + 4, r.a * B + 24, r.a * B + 44]) if (propFits(L, x, L.GY * B - bh, bw, bh, true) && !taken.some(([tx, tw]) => tx < x + bw + 4 && tx + tw > x - 4)) { r.bucket = x; break; }
    return runs; }
  function puddles(L) { if (!L.slick || !L.slick.size) return; const runs = L.wet || (L.wet = wetRuns(L)), g = R.g, tf = L.theme === 'sewer' ? 'teal' : L.look === 'night' ? 'nightWet' : '';
    const [l, m, r, bk] = ['wet_l', 'wet_m', 'wet_r', 'bucket'].map(k => V('common/' + k, k === 'bucket' ? (L.look === 'night' ? 'rust+nightPlay' : 'rust') : tf)), [cw, ph] = size(l), [mw] = size(m);
    for (const q of runs) { const x0 = q.a * B - R.cam, x1 = (q.b + 1) * B - R.cam, y = q.y * B - 1; if (x1 < -40 || x0 > W + 40) continue;
      if (q.bucket !== undefined) { D(bk, q.bucket - R.cam, q.y * B - size(bk)[1]); }
      g.save(); g.beginPath(); g.rect(x0 + cw, y, Math.max(0, x1 - x0 - 2 * cw), ph); g.clip(); for (let x = x0 + cw; x < x1 - cw; x += mw) D(m, x, y); g.restore(); D(l, x0, y); D(r, x1 - cw, y);
      for (let i = 0, n = Math.max(1, Math.round((q.b - q.a + 1) / 4)); i < n; i++) { const t = ((R.tick / 150 + i * 0.37) % 1), gx = x0 + 10 + (x1 - x0 - 28) * ((i + 0.2 + t * 0.6) / n); g.fillStyle = 'rgba(238,232,206,' + (0.75 * Math.sin(t * Math.PI)).toFixed(3) + ')'; g.fillRect(gx, y + 1.25, 7, 0.5); g.fillRect(gx + 2, y + 2, 3, 0.5); } }
    const h = R.hero; if (h && h.ground && h.slick && !h.dead && Math.abs(h.vx) > 25) { const s = Math.sign(h.vx), fx = h.x + h.w / 2 - R.cam - s * 5, fy = h.y + h.h; g.fillStyle = tf ? '#a39c80' : '#a8a084';
      for (let i = 0; i < 5; i++) { const t = ((R.tick + i * 3.4) % 17) / 17, z = i % 2 ? 1 : 0.75; g.fillRect(fx - s * (2 + t * (6 + i * 2)), fy - 1 - Math.sin(t * Math.PI) * (3 + (i * 7) % 5), z, z); } } }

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
  function gagDecor(L, keys, x0, step, loose) { const out = []; let n = 0;
    for (let x = x0; x < L.w - 8; x += step) for (let d = 0; d < 10; d++) { const k = keys[n % keys.length], [w, h] = size(L.img[k]);
      if (propFits(L, (x + d) * B, L.GY * B - h, w, h, true) && solidAround(L, x + d, w)) { out.push([x + d, k]); n++; break; } }
    // loose (Alexandria): the strict rule left whole streets empty, so fill the gaps with 1 solid tile on each side being enough
    if (loose) for (let x = x0; x < L.w - 8; x++) { const k = keys[n % keys.length], [w, h] = size(L.img[k]);
      if (out.every(([ox]) => Math.abs(ox - x) >= step) && propFits(L, x * B, L.GY * B - h, w, h, true) && solidAround(L, x, w, 1)) { out.push([x, k]); n++; } }
    return out; }
  const solidAround = (L, x, w, m = 5) => { for (let c = Math.floor(x) - m; c <= Math.ceil(x + w / B) + m; c++) if (!L.grid[L.GY] || L.grid[L.GY][c] !== 'G' || (L.pits || []).some(([a, b]) => c >= a && c <= b)) return false; return true; };
  const clear = (list, taken) => list.filter(([x, k]) => !taken.some(([tx, tk]) => x * B < tx * B + tkW(tk) + 8 && tx * B < x * B + 48));
  let tkW = () => 0;
  const noCoins = (L, px, py, w, h) => !(L.coins || []).some(c => { const cx = c.tx !== undefined ? c.tx * B : c.x, cy = c.row !== undefined ? c.row * B : c.y; return cx + 12 > px - 4 && cx < px + w + 4 && cy + 14 > py - 4 && cy < py + h + 4; }); // a gag's words stay readable

  // microbus-style stickers on the copper pipes ("عاش يا مصر", "يا جدع يا سواق", the evil eye, "على مهلك"): two pipes in three
  // get one, the biggest that fits the pipe's height, so every pipe tells a little joke
  // funny Egyptian street stickers, one shared set for both worlds (owner's words, 2026-12-24). Wide ones fit every pipe, tall ones need two rows of pipe.
  // Which pipe gets which is rolled once per visit: some pipes stay empty, and a sticker never repeats among the last three
  const ST = { wide: ['ahly', 'zamalek', 'dalou3a', 'helwa', 'billiard'], tall: ['eye', 'plumber', 'akbar', 'lion'] }, stRoll = {};
  function stickers(L, tint) { L.stT = tint; }
  function pipeDeco(L, x, y, px, py, rows) { const id = (L.world || 1) + '-' + L.id; let roll = stRoll[id];
    if (!roll) { roll = stRoll[id] = {}; const last = []; let blank = false; for (let cx = 0; cx < L.w; cx++) for (let cy = 0; cy < L.h; cy++) if (L.grid[cy][cx] === 'P0') { let n = 0; while (L.grid[cy + 1 + n] && L.grid[cy + 1 + n][cx] === 'P') n++;
      if (L.water && L.goal && cx === L.goal.x) continue;   // the pipe that sucks Hamo in is always empty, in every water level (owner 2026-12-24)
      if (!n || (!blank && Math.random() > CONFIG.stickerChance.value)) { blank = true; continue; } blank = false;   // looks only, so not the seeded gameplay dice
      const from = (n > 1 && Math.random() < 0.65 ? ST.tall : ST.wide).filter(k => !last.includes(k)), k = from[Math.floor(Math.random() * from.length)]; last.push(k); if (last.length > 3) last.shift(); roll[cx + ',' + cy] = k; } }
    const k = roll[x + ',' + y]; if (!k) return; const t = L.stT, i = t ? V('stick/' + k, t) : im['stick/' + k]; if (!i || !i.width) return; const [w, h] = size(i); D(i, px + 16 - w / 2, py + 15 + Math.max(0, Math.min(8, (rows * B - 1.5 - h) / 2)));   /* just under the rim, always 2.5+ px clear of the ground */ }

  // ======================================================================= themes
  const THEMES = {};

  // ---- STREET (1-1 Cairo Street, 1-6 at dusk, 1-7 after dark)
  THEMES.street = {
    prep(L) {
      const lk = L.look; // day | dusk | night
      const bgT = lk === 'night' ? 'night' : lk === 'dusk' ? 'dusk' : '';
      const itT = 'B' + (lk === 'night' ? '+nightPlay' : lk === 'dusk' ? '+dusk' : '');
      const gT = lk === 'night' ? 'nightPlay' : lk === 'dusk' ? 'dusk' : '';
      const AL = L.layers;   // World 2: 'p1' Alexandria corniche, 'p2' Stanley tram (same street tiles, new parallax)
      L.img = {
        far: V(AL ? 'alex/m4/sea_far' : TALL ? 'street/far_270' : 'street/far', bgT), mid: V(AL ? (AL === 'p2' ? 'alex/m4/tram_mid' : 'alex/m4/corniche_mid') : TALL ? 'street/mid_270' : 'street/mid', bgT), // _270: the 1.25x redraw for the 480 x 270 screen
        floor: AL ? V('alex/m4/promenade', gT) : null,   // Alexandria's own sandstone promenade
        pit: V(AL ? 'alex/h4/pit_wall' : 'street/pit_cairo', gT), pitWater: AL ? V('alex/h4/pit_water', gT) : null,
        G: V('street/ground_top', gT), F: V('street/ground_fill', gT), T: V('street/brick_terra', itT), X: V('common/block_sand', itT),
        C: V('common/block_cracked', itT), Q: V('common/qblock', lk === 'night' ? 'nightPlay' : ''), U: V('common/qblock_used', itT),
        pipe_top: V('pipe/top', gT), pipe_body: V('pipe/body', gT),
        shrub_s: V('street/shrub_s', itT), shrub_m: V('street/shrub_m', itT), shrub_l: V('street/shrub_l', itT),
        ful_cart: V('street/ful_cart', gT), bus_shut: V('street/microbus_shut', gT), bus_open: V('street/microbus_open', gT), bus_wheel: V('street/microbus_wheel', gT), garage: V('gags/garage', gT), moto_sign: V('gags/moto_sign', gT), kiosk: V(AL ? 'alex/p4/kiosk' : 'gags/kiosk', gT), sign_0: V('street/sign_0', gT), sign_1: V('street/sign_1', gT), sign_2: V('street/sign_2', gT),
        ...Object.fromEntries(CLOUDS.map(k => [k, V('common/' + k, bgT ? 'B+' + bgT : 'B')])),
      };
      L.midBase = baseColour(L.img.mid, lk === 'night' ? '#1b2238' : lk === 'dusk' ? '#c98458' : '#e0b46e');
      // gags: a kiosk with its "ممنوع الشكك" cardboard and a garage door "جراج خاص ممنوع الوقوف", taking turns along the street
      // Alexandria beach (2-1, 2-5, 2-7): the umbrella spot with its price, Azza's gelato cart and the blue kiosk; tram street (2-2): the ticket booth and the kiosk
      const beach = AL === 'p1'; if (AL) for (const k of ['umbrella', 'gelato_cart', 'tram_booth']) L.img[k] = V('alex/p4/' + k, gT);
      for (const k of ['kiosk', 'garage', 'moto_sign', 'umbrella', 'gelato_cart', 'tram_booth']) if (L.img[k]) L.img[k] = V(L.img[k], 'far');   // set back from the road: Hamo can't touch them (critique 2026-12-27)
      const gags = gagDecor(L, beach ? ['umbrella', 'gelato_cart', 'kiosk'] : AL ? ['tram_booth', 'kiosk'] : L.id % 2 ? ['kiosk', 'garage'] : ['garage', 'kiosk'], beach ? 12 : 14, AL ? 26 : 34, !!AL); tkW = k => size(L.img[k])[0];
      // next to each garage, the real metal plate "ممنوع مرور الموتوسيكلات" on its pole
      for (const want of AL ? [] : ['garage', 'kiosk']) { if (gags.some(([, k]) => k === 'moto_sign')) break; // beside a garage, else (no room there) beside a kiosk
      for (const [gx, gk] of gags.slice()) if (gk === want) { const [sw, h] = size(L.img.moto_sign);
        for (const x of [gx + size(L.img[want])[0] / B + 0.6, gx - sw / B - 0.6]) if (propFits(L, x * B, L.GY * B - h, sw, h, true) && solidAround(L, x, sw, 3) && !gags.some(([ox, ok]) => ok !== want && Math.abs(ox - x) < 5)) { gags.push([x, 'moto_sign']); break; } } }
      stickers(L, lk === 'night' ? 'nightPlay' : lk === 'dusk' ? 'dusk' : '');   // without the street's 'B' colour change: it turned the pink one blue
      // World 2: no Cairo street-name signs (sign_0..2 are Cairo streets, e.g. Al-Muizz)
      L.decor = gags.concat(clear(autoDecor(L, beach ? ['shrub_s', 'shrub_m'] : AL ? ['shrub_s', 'shrub_m', 'shrub_l', 'shrub_m'] : ['shrub_s', 'shrub_m', 'shrub_l', 'shrub_m', 'sign_0', 'shrub_l', 'sign_1', 'sign_2'], beach ? 16 : 7, beach ? 30 : 15, L.id * 97), gags));
      // every Cairo street keeps at least one street-name sign, even when the bigger props took its place
      if (!AL && !L.decor.some(([, k]) => k.startsWith('sign_'))) { const [w, h] = size(L.img.sign_0); for (let x = Math.floor(L.w * 0.4); x < L.w - 8; x++) if (propFits(L, x * B, L.GY * B - h, w, h, true) && !L.decor.some(([ox, k]) => x * B < ox * B + size(L.img[k])[0] + 24 && ox * B < x * B + w + 24)) { L.decor.push([x, 'sign_0']); break; } }
      const rnd = seeded(L.id * 13); L.clouds = []; for (let x = 0; x < 1600; x += 70 + rnd() * 90) L.clouds.push({ x, y: rnd() * 60, k: CLOUDS[Math.floor(rnd() * CLOUDS.length)] });
      L.stars = []; for (let i = 0; i < 80; i++) L.stars.push([rnd() * W, rnd() * VH * 0.6, rnd() < 0.2]);
    },
    bg(L) {
      const lk = L.look, g = R.g, { gs0, dy } = groundLine(L);
      if (lk === 'night') { sky([[0, '#060a1f'], [0.55, '#14204a'], [1, '#2b3566']]); g.fillStyle = '#cfd8ff'; for (const [x, y, big] of L.stars) if (y > 28 && ((R.tick >> 4) % 7 || !big)) g.fillRect(Math.round(x), Math.round(y + dy * 0.05), big ? 2 : 1, 1); }
      else if (lk === 'dusk') sky([[0, '#2c4f8f'], [0.45, '#d9826b'], [0.75, '#f4b46c'], [1, '#f7c98d']]);
      else sky([[0, 'rgb(30,132,214)'], [0.34, 'rgb(92,182,226)'], [0.68, 'rgb(176,226,232)'], [1, 'rgb(228,238,226)']]);
      const top = gs0 - (TALL ? 190 : 150);                    // clouds band sits above the skyline
      for (const c of L.clouds) { const i = L.img[c.k]; let x = Math.round(c.x - R.cam * 0.08 - R.tick * 0.04); x = ((x % 1600) + 1600) % 1600 - 80; D(i, x, top + c.y * (TALL ? 0.8 : 1) + dy * 0.15); }
      const fb = gs0 + (TALL ? 5 : 4) + dy * 0.3, mb = gs0 + (TALL ? 22 : 18) + dy * 0.55;
      strip(L.img.far, 0.15, fb - size(L.img.far)[1]);
      strip(L.img.mid, 0.4, mb - size(L.img.mid)[1]);
      g.fillStyle = L.midBase; g.fillRect(0, Math.round(mb) - 1, W, VH);
      // haze over the backdrop only, so Hamo, the blocks and the enemies stand out from the houses (critique 2026-12-27)
      if (lk !== 'night') { const [c, a] = lk === 'dusk' ? ['110,84,140', CONFIG.hazeDusk.value] : ['190,224,238', CONFIG.hazeDay.value], q = g.createLinearGradient(0, 70, 0, 130); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(1, `rgba(${c},${a})`); g.fillStyle = q; g.fillRect(0, 70, W, VH - 70); }
    },
    // every prop stands on the ground line at its real size; propShadows (called by the game after the tiles) grounds it
    decor(L) { toWorld(); for (const [x, k] of L.decor) { const i = L.img[k], [w, h] = size(i); if (vis(x * B, w)) D(i, x * B - R.cam, L.GY * B - h); } },
    // a pit is a real hole: its own back wall fixed to the ground, sea water in Alexandria, and shadow along the edges
    pits(L) { const g = R.g, y = L.GY * B, hb = (L.h - L.GY) * B, bob = Math.sin(R.tick / 38) * 0.75;
      const row = (img, x0, x1, off, yy) => { const [w] = size(img); for (let x = Math.floor((x0 + R.cam - off) / w) * w + off; x < x1 + R.cam; x += w) D(img, x - R.cam, yy); };
      for (const [a, b] of L.pits) { const x0 = a * B - R.cam, x1 = (b + 1) * B - R.cam; if (x1 < 0 || x0 > W) continue;
        g.save(); g.beginPath(); g.rect(x0, y, x1 - x0, hb); g.clip(); row(L.img.pit, x0, x1, 0, y);
        if (L.img.pitWater) { g.fillStyle = L.pitDeep || (L.pitDeep = baseColour(L.img.pitWater, '#083a72')); g.fillRect(x0, y + 26, x1 - x0, hb - 26); row(L.img.pitWater, x0, x1, (R.tick * 0.12) % 180, y + 9 + bob); }
        for (const [w, al] of [[5, 0.16], [3, 0.18], [1.5, 0.2]]) { g.fillStyle = `rgba(16,8,20,${al})`; g.fillRect(x0, y, w, hb); g.fillRect(x1 - w, y, w, hb); }
        g.restore(); } },
    tile(L, t) { return L.img[t]; },
    drawTile(L, t, x, y, px, py) { return L.img.floor ? THEMES.sewer.drawTile(L, t, x, y, px, py) : false; },
    pipeDeco,
    // the kiosk man calls out "مفيش شكك يا أستاذ!" the first time Hamo stands at his counter
    talk(L, h) { const cx = h.x + h.w / 2;
      // the beach: "الشمسية بـ ٢٠٠ جنيه يا باشا والكرسي لوحده!" at the umbrella, "جيلاتي يا باشا؟ مانجا ولا فراولة؟" at the cart
      for (const [x, k] of L.decor) { if (!h.ground || (k !== 'umbrella' && k !== 'gelato_cart')) continue; const [w, ih] = size(L.img[k]), x0 = x * B, top = L.GY * B - ih;
        if (cx > x0 && cx < x0 + w) return [k === 'umbrella' ? 'umbrella' : 'gelato', x0 + w / 2, top + 1, 'b' + x]; }
      for (const [x, k] of L.decor) { if (k !== 'kiosk') continue; const [w, ih] = size(L.img.kiosk), x0 = x * B, x1 = x0 + w;
      if (cx > x0 && cx < x1 && h.ground) return ['shokok', x0 + w * 0.4, L.GY * B - ih + 1, 'k' + x]; } },
  };

  // ---- METRO (1-2): earth above, tiled wall standing on the platform floor, ceiling rows in the grid
  THEMES.metro = {
    prep(L) {
      const bk = 'metroBack';
      L.img = { earth: V('metro/earth', 'metro'), wall: V('metro/wall_tall', 'metro'), G: V('metro/floor_top', 'dim'), F: V('metro/floor_fill', 'metro'), T: V('metro/brick', 'dim'), X: V('common/block_lime', 'dim'), c: V('metro/ceil_brick', 'metro'),
        C: V('common/block_cracked', 'dim'), Q: im['common/qblock'], U: im['common/qblock_used'], hazard: V('metro/hazard', 'dim'),
        pipe_top: V('pipe/top', 'dim'), pipe_body: V('pipe/body', 'dim'),
        train_shut: im['metro/train_shut'], train_open: im['metro/train_open'], train_mid: im['metro/train_mid'],
        lamp: im['metro/lamp'], sign_metro: V('metro/sign_metro', 'dim'), sign_exit: V('metro/sign_exit', 'dim'), bench: V('metro/bench', bk), turnstile: V('metro/turnstile', bk), bin: V('metro/bin', bk), clock: V('metro/clock', 'dim'), pipe_run: V('metro/pipe_run', bk), graffiti_bol: V('gags/graffiti_bol', 'dim'), no_smoking: V('gags/no_smoking', 'dim') }; stickers(L, 'dim');
      // wall_tall = the station wall built up to the ceiling with its own tiles (208 px: floor to the 2-row ceiling of a
      // one-screen-tall level); the ledge band of the original wall sits 128 px above the floor
      const wt = L.GY * B - 208, top = (L.ceil || 2) * B;
      const P = [[5.5, 'floor', 'turnstile'], [7, 'floor', 'turnstile']];
      for (const [x, k] of autoDecor(L, ['bench', 'bin', 'bench', 'bin'], 10, 18, L.id * 31)) P.push([x, 'floor', k]);
      for (let x = 3; x < L.w; x += 9) P.push([x, top, 'lamp']);                // lamps hang from the ceiling
      if (L.goal) { let x = L.goal.x - 5; while ((((x - 3) % 9) + 9) % 9 < 2.4 || ((x - 3) % 9 + 9) % 9 > 6) x -= 0.5; P.push([x, top, 'sign_exit']); }   // hangs from the ceiling between two lamps, clear of the goal pole
      // gags baked INTO the wall picture (two wall repeats), so they stay glued to the wall as it scrolls: sprayed "ممنوع التبول"
      // on the plain tiles right of an arch, the official no-smoking plate (fine 250 pounds) on the next repeat's plain tiles
      { const wl = L.img.wall, d = wl.den || 1, c = document.createElement('canvas'); c.width = wl.width * 2; c.height = wl.height; const x = c.getContext('2d');
        x.drawImage(wl, 0, 0); x.drawImage(wl, wl.width, 0);
        // the station clock and the metro name sign hang on the same wall, so they no longer slide over it
        for (const [k, cx, cy = 141] of [['graffiti_bol', 131], ['clock', 212, 124], ['sign_metro', 350 + 128, 134], ['no_smoking', 350 + 212]]) { const i = L.img[k], [w, h] = size(i); x.drawImage(i, Math.round((cx - w / 2) * d), Math.round((cy - h / 2) * d), Math.round(w * d), Math.round(h * d)); }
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
      for (const [c, id] of [[131, 'g'], [562, 's']]) if (m > c - 90 && m < c - 50) return ['ana', null, null, id + n]; },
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
    prep(L) { L.stTint = ''; L.img = { skyline: im['roofs/skyline'], roof: im['roofs/roof'], building: im['roofs/building'], roof_stubs: im['roofs/roof_stubs'], T: im['common/block_brick'], X: im['common/block_sand'], Q: im['common/qblock'], U: im['common/qblock_used'], C: im['common/block_cracked'], pipe_top: im['pipe/top'], pipe_body: im['pipe/body'], ...Object.fromEntries(CLOUDS.map(k => [k, im['common/' + k]])) };
      const rnd = seeded(31); L.clouds = []; for (let y = 0; y < 1100; y += 90 + rnd() * 60) L.clouds.push([rnd() * (W - 40), y, CLOUDS[Math.floor(rnd() * CLOUDS.length)]]); },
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
      // the next building, where the clothesline ends: seen only while Hamo slides over
      const z = L.goal && L.goal.zip; if (z && R.cam < 0) { const dy = z.roof - L.topRow * B, t2 = top + dy, x2 = z.left - R.cam;
        g.save(); g.beginPath(); g.rect(0, Math.max(0, t2), W, VH); g.clip(); for (let y = y0 + dy - bh; y < VH; y += bh) if (y + bh > t2) D(b, x2, Math.round(y)); g.restore(); D(L.img.roof_stubs, x2, t2 - 10); }
    },
    decor(L) { toWorld(); const r = L.img.roof, g = R.g; g.imageSmoothingEnabled = R.S < 4; for (let x = -R.cam % 384 - 384; x < W; x += 384) g.drawImage(r, 0, 0, r.width, r.height, x, L.GY * B, 384, 32); g.imageSmoothingEnabled = false; },
    tile(L, t) { return t === 'G' || t === 'R' ? null : L.img[t]; },
  };

  // ---- SEWER (1-5, 1-8): dark tunnel, arched walls standing on the floor, ceiling rows in the grid
  THEMES.sewer = {
    pipeDeco,
    prep(L) {
      L.img = { floor: im['sewer/floor'], T: im['sewer/brick'], X: V('common/block_granite', 'teal'), c: im['sewer/ceil'], C: V('common/block_cracked', 'teal'), Q: im['common/qblock'], U: im['common/qblock_used'],
        pipe_top: im['pipe/top'], pipe_body: im['pipe/body'], wall: im['sewer/wall'], wall_l: im['sewer/wall_l'], wall_r: im['sewer/wall_r'], wall_lr: im['sewer/wall_lr'],
        water0: im['sewer/water0'], water1: im['sewer/water1'], chunk_a: im['sewer/chunk_a'], chunk_b: im['sewer/chunk_b'], chunk_c: im['sewer/chunk_c'],
        bg_pipe_top: V('common/pipe_top', 'back'), bg_pipe_body: V('common/pipe_body', 'back') };
      for (const n of ['barrel', 'crate', 'trash', 'tyre', 'grate', 'chain', 'slime_big', 'slime_small', 'outlet', 'valve_pipe']) L.img[n] = V('sewer/' + n, 'back');
      const w2 = L.world === 2;   // World 2: 'الأسكندرية للصرف الصحي' and 'مرحبا بك في البكابورت' take the two sign places
      L.img.sewer_plaque = V(w2 ? 'alex/s4/sewer_plaque_alex' : 'gags/sewer_plaque', 'teal'); L.img.water_sign = V(w2 ? 'alex/s4/welcome_bakabort' : 'gags/water_sign', 'teal'); L.img.manhole = V('gags/manhole', 'back');
      const lean = [];
      L.props = clear(autoDecor(L, ['barrel', 'trash', 'tyre', 'crate', 'grate'], 8, 16, L.id * 53), lean).concat(lean).map(([x, k]) => [x, 'floor', k]);
      const rnd = seeded(L.id * 7), cb = (L.ceil || 2) * B; for (let x = 6; x < L.w; x += 9 + Math.floor(rnd() * 8)) { const k = ['slime_big', 'slime_small', 'chain'][Math.floor(rnd() * 3)], [w, h] = size(L.img[k]); if (propFits(L, x * B, cb, w, h)) L.props.push([x, cb, k]); }
      L.wallOn = L.wallOn || [1, 1, 1, 1, 1]; L.wt = L.GY * B - 128;
      // the gags and the wall outlet are baked INTO the arched wall picture (two repeats, 736 px), so they never slide
      // against it: the blue "الصرف الصحي" plaque above the first arches, then "مياه غير صالحة للشرب" hanging from its pipe
      // and the "صرف صحي" manhole cover leaning on the wall
      { const wl = w2 ? V('sewer/wall_tall', L.id === 8 ? 'wInk' : 'wOlive') : im['sewer/wall_tall'], d = wl.den || 1, c = document.createElement('canvas'); c.width = wl.width * 2; c.height = wl.height; const x = c.getContext('2d');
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
        strip(L.img.wall_tall, 0.5, L.GY * B - 208, L.wallX || 0); return; }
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
      for (const q of L.wet || []) for (let x = q.a + 1; x <= q.b; x += 3) hole(x * B + 8 - R.cam, sy(q.y * B + 2), 30, 0.55);   // the puddles shine a little in the dark
      if (L.goal && L.goal.lx) { hole(L.goal.px + 24 - R.cam, sy(L.goal.signY + 8), 44, 0.7); const x = L.goal.lx - R.cam, k = L.goal.open; for (let y = 40; y < fy; y += 36) hole(x, sy(y), 34 + 50 * k, 0.5 + 0.45 * k); hole(x, sy(12), 46, 0.6 + 0.4 * k); }   // the way out
      for (const p of L.P || []) hole(p.x + p.w / 2 - R.cam, sy(p.y + 5), 26, 0.5);   // neither is a platform
      for (const p of L.pots || []) if (!p.dead) hole(p.x + 8 - R.cam, sy(p.y + 8), 20, 0.62);   // a live enemy is never hidden by the dark (Playtest 4)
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
      L.img = { wall: V('bride/wall', (n ? 'dim+' : '') + (L.world === 2 ? (n ? 'wPlum' : 'wNavy') : n ? 'wBurg' : '') || ''), G: b('floor_top'), F: b('floor_fill'), T: V('common/block_brick', n ? 'nightPlay' : 'dusk'), X: b('block'), C: b('block_crack'), O: im['bride/firebar_pivot'],
        Q: im['common/qblock'], U: im['common/qblock_used'], pipe_top: im['pipe/top'], pipe_body: im['pipe/body'], chain: b('chain'),
        cr: [b('ceil'), b('ceil_drape'), b('ceil'), b('ceil_beads')], fill: b('floor_fill'), honey: [0, 1, 2].map(i => im['bride/honey_' + i]), honeyFill: im['bride/honey_fill'] };
      // background props are a step darker than the play layer and stand 3 px behind the floor edge (the floor tile covers
      // their feet), so they read as furniture against the wall, not as things Hamo can touch
      for (const k of ['arch', 'urn', 'lantern_hang', 'cabinet', 'sweets', 'cake', 'chair', 'utensils']) L.img[k] = V('bride/' + k, n || !['arch', 'urn', 'lantern_hang'].includes(k) ? 'dim+dim' : 'dim');   // furniture stays behind the play: bright red chairs read as enemies
      L.img.banner = V(L.world === 2 ? 'alex/s4/banner_alex' : 'bride/banner', n ? 'dim+dim' : 'dim');   // World 2: 'الحج سحبله واحدة اسكندراني'
      L.img.chandelier = b('chandelier'); L.img.aunt1 = n ? V('gags/aunt1', 'dim') : im['gags/aunt1']; L.img.aunt2 = n ? V('gags/aunt2', 'dim') : im['gags/aunt2'];
      L.cakes = true;   // every platform is a cake on chains
      L.deadY = L.GY * B + 10;                                   // the honey surface: touching it is fatal
      const fl = L.GY * B, rnd = seeded(L.id * 13), P = L.props = [];
      const floorOK = (x, w) => { for (let i = 0; i < w; i++) if (L.grid[L.GY][x + i] !== 'G' || L.grid[L.GY - 1][x + i]) return false; return true; };
      void floorOK; P.push([0.5, fl, 'arch'], [0.5, fl - 56, 'banner']);
      const items = ['cake', 'chair', 'sweets', 'urn', 'cabinet', 'chair', 'utensils'];
      // two aunties at their tables (one each, in the first half of the level, before any boss arena), placed first
      const end = L.arena ? L.arena.gateX - 8 : L.w - 10;
      for (const [k, x0] of []) { const [w, h] = size(L.img[k]); for (let d = 0; d < 40; d++) if (propFits(L, (x0 + d) * B, fl - h, w, h, true) && solidAround(L, x0 + d, w, 1)) { P.push([x0 + d, fl, k]); break; } }
      for (let x = 9, i = 0; x < L.w - 6; x += 7 + Math.floor(rnd() * 6)) { const k = items[i % items.length], [w, h] = size(L.img[k]); if (propFits(L, x * B, fl - h, w, h, true) && !P.some(([px, , pk]) => (pk === 'aunt1' || pk === 'aunt2') && Math.abs(px - x) < 5)) { P.push([x, fl, k]); i++; } }
      L.props = L.props.filter(([x, , k]) => { const [w] = size(L.img[k]); return !(L.jets || []).some(([j]) => j * B + 24 > x * B && j * B - 8 < x * B + w); });   // nothing stands behind a stove
      // hanging lanterns are decor; chandeliers are hazards (game.js drops them): one every ~30 tiles over a clear stretch
      // of floor (13 tiles solid, nothing between ceiling and floor), never over the start, a checkpoint or the exit
      const top = (L.ceil || 2) * B, [lw, lh] = size(L.img.lantern_hang), [cw, chh] = size(L.img.chandelier); L.chandeliers = [];
      for (let x = 5; x < L.w; x += 11) { if (propFits(L, x * B, top, lw, lh)) P.push([x, top, 'lantern_hang']); }
      for (let x = 20; x < L.w - 8; x++) { if (L.chandeliers.length && x - L.chandeliers[L.chandeliers.length - 1] < 30) continue;
        let ok = propFits(L, x * B + 8 - cw / 2, top, cw, L.GY * B - top - 6, false); for (let i = -6; i <= 6 && ok; i++) if (L.grid[L.GY][x + i] !== 'G') ok = false;   // 6 tiles of solid floor each side: room to stop or run
        if (ok && [...(L.slams || []), ...(L.jets || []).map(j => j[0])].some(q => Math.abs(q - x) < 7)) ok = false;   // clear of the other traps
        if (ok && !(L.arena && x >= L.arena.gateX - 2)) L.chandeliers.push(x); }
      if (L.chandAt) L.chandeliers = L.chandAt.slice();   // hung by hand (levels3.js)
      L.chandeliers = L.chandeliers.map(x => x * B + 8 - cw / 2);
    },
    bg(L) { const g = R.g; g.fillStyle = '#0e1a20'; g.fillRect(0, 0, W, VH); toWorld(); strip(L.img.wall, 0.5, L.GY * B - 208); },
    decor(L) {
      toWorld(); const fl = L.GY * B, t = R.tick, top = (L.ceil || 2) * B;
      // the banner over the door hangs from the ceiling on two chains
      const ch = L.img.chain, [cw, chh] = size(ch);
      for (const [x, y, k] of L.props) if (k === 'banner') { const [w, h] = size(L.img.banner), X = x * B - R.cam, dc = V(ch, 'dim'); if (X > -w && X < W) for (const cx of [X + 4, X + w - 4 - cw]) for (let q = y - h + 3 - chh; q > top - chh; q -= chh) D(dc, cx, Math.max(top, q)); }
      for (const [x, y, k] of L.props) { const i = L.img[k], [w, h] = size(i), X = x * B - R.cam; if (X > -w && X < W) D(i, X, k === 'lantern_hang' ? y : k === 'banner' ? y - h : y - h + 3); }
      // chains from the ceiling down to each cake platform
      for (const p of L.P || []) { if (p.x + p.w < R.cam || p.x > R.cam + W) continue; for (const cx of [p.x + 4, p.x + p.w - 4 - cw]) for (let y = p.y - chh; y > top - chh; y -= chh) D(ch, cx - R.cam, Math.max(top, y)); }
    },
    // wedding guests: each auntie at her table asks Hamo the eternal question, once, as he walks past
    // the guests' lines now come from the checkpoint ful carts: 1st cart "عقبالك يا حمو!", 2nd "إمتى نفرح بيك؟" (once each)
    talk(L, h) { const cx = h.x + h.w / 2, cart = im['street/ful_cart'], [cw, ch] = size(cart);
      for (let i = 0; i < Math.min(2, L.cps.length); i++) { const x = L.cps[i] * B + 8; if (Math.abs(cx - x) < 20) return [i ? 'emta' : 'aqbalek', x + cw / 2 - 8, L.GY * B - ch - 1, 'cp' + i]; } },
    pits(L) { // golden honey in every pit
      const fl = L.GY * B, c0 = Math.max(0, Math.floor(R.cam / B)), c1 = Math.min(L.w - 1, c0 + Math.ceil(W / B) + 1), hf = L.img.honey[Math.floor(R.tick / 10) % 3];
      for (let x = c0; x <= c1; x++) if (!L.grid[L.GY][x] && !L.grid[L.h - 1][x]) { const hi = L.img.honeyFill; if (hi && hi.width) { const k = hi.height / 64; R.g.drawImage(hi, 0, 24 * k, hi.width, 36 * k, x * B - R.cam, fl + 14, B, L.h * B - fl - 14); } D(hf, x * B - R.cam, fl + 4); }   // the fill uses only the solid body of honey_fill (its top rows are see-through), stretched to the bottom under the surface tile
    },
    drawTile(L, t, x, y, px, py) { if (t !== 'c') return false; D(y < (L.ceil || 2) - 1 ? L.img.fill : L.img.cr[x % 4], px, py); return true; },
    tile(L, t) { return L.img[t]; },
  };

  // ---- UNDER THE SEA (2-3, owner accepted 2026-12-18; Hamo swims, see game.js). The street's layout with the water
  // parallax, the sky darkened to deep water, the blue cobble floor (one seamless strip, drawn like the sewer's), bricks
  // and ? blocks recoloured blue, stones and pipes under a sea tint, faint light rays from the surface
  THEMES.sea = {
    pipeDeco,
    prep(L) { L.stTint = 'sea'; const P3 = 'alex/p3/';
      L.img = { far: im['alex/u4/far_270'], mid: im['alex/u4/mid_270'], floor: im[P3 + 'floor'], T: V('street/brick_terra', 'seaBlue'), Q: V('common/qblock', 'seaQ'), U: V('common/qblock_used', 'seaBlue'), C: V('common/block_cracked', 'seaBlue'),
        X: V('common/block_granite', 'sea'), pipe_top: V('pipe/top', 'sea'), pipe_body: V('pipe/body', 'sea') };
      L.midBase = 'rgb(118,150,140)'; },
    bg(L) { const g = R.g, { gs0, dy } = groundLine(L);
      sky([[0, '#072a4a'], [0.34, '#0b4466'], [0.68, '#15617d'], [1, '#267a8c']]);
      const fb = gs0 + (TALL ? 5 : 4) + dy * 0.3, mb = gs0 + (TALL ? 22 : 18) + dy * 0.55;
      strip(L.img.far, 0.15, fb - size(L.img.far)[1]); strip(L.img.mid, 0.4, mb - size(L.img.mid)[1]);
      g.fillStyle = L.midBase; g.fillRect(0, Math.round(mb) - 1, W, VH); },
    post(L) { const g = R.g, sp = 190, off = ((-R.cam * 0.1) % sp + sp) % sp; g.save(); g.setTransform(R.S, 0, 0, R.S, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.07; g.fillStyle = '#bfefff';
      for (let i = -2; i * sp + off < W + sp; i++) { const x = i * sp + off, k = Math.sin(R.tick / 90 + i * 1.7) * 6; g.beginPath(); g.moveTo(x + k, 0); g.lineTo(x + 37 + k, 0); g.lineTo(x + 120, VH); g.lineTo(x + 67, VH); g.fill(); }
      g.restore(); },
    // reef rock: one seamless picture fixed to the world, so blocks never show a grid; edges() then dresses the open sides
    drawTile(L, t, x, y, px, py) { if (t !== 'R') return THEMES.sewer.drawTile(L, t, x, y, px, py); const n = 64; R.g.drawImage(im['alex/r4/reef'], x % 8 * n, y % 8 * n, n, n, px, py, B, B); return true; },
    edges(L) { const g = R.g, at = (x, y) => y < 0 ? 'R' : x < 0 || x >= L.w || y >= L.h ? '' : L.grid[y][x], rock = (x, y) => at(x, y) === 'R', open = (x, y) => { const t = at(x, y); return !t; };
      const c0 = Math.max(0, Math.floor(R.cam / B) - 1), c1 = Math.min(L.w - 1, c0 + Math.ceil(W / B) + 2), top = im['alex/r4/reef_top'], und = im['alex/r4/reef_under'], side = im['alex/r4/reef_side'];
      const run = (y, test, fn) => { for (let x = c0; x <= c1; x++) if (test(x, y)) { const a = x; while (x < c1 && test(x + 1, y)) x++; fn(a, x + 1); } };
      const lay = (img, x0, x1, y, shift) => { const [w, h] = size(img); for (let u = x0 * B; u < x1 * B;) { const s = (u + shift) % w, n = Math.min(w - s, x1 * B - u); g.drawImage(img, s * 4, 0, n * 4, img.height, u - R.cam, y, n, h); u += n; } };
      for (let y = 0; y < L.GY; y++) {
        for (let x = c0; x <= c1; x++) if (rock(x, y)) for (const d of [1, -1]) if (open(x + d, y)) { const s = (y * B) % 37, px = d > 0 ? (x + 1) * B - 5 - R.cam : x * B + 5 - R.cam; g.save(); g.translate(px, y * B); g.scale(d, 1); const n = Math.min(B, 37 - s); g.drawImage(side, 0, s * 4, 38, n * 4, 0, 0, 9.5, n); if (n < B) g.drawImage(side, 0, 0, 38, (B - n) * 4, 0, n, 9.5, B - n); g.restore(); }
        run(y, (x, r) => rock(x, r) && open(x, r + 1), (a, b) => lay(und, a, b, (y + 1) * B - 7, y * 53));
        run(y, (x, r) => rock(x, r) && open(x, r - 1), (a, b) => lay(top, a, b, y * B + 5 - size(top)[1], y * 71)); }
    },
    // the drains: a dark hole in the seabed. Currents: bubbles and thin streaks that move the way the water pulls
    pits(L) { const g = R.g; for (const [a, b] of L.pits) { const x = a * B - R.cam, w = (b - a + 1) * B; if (x > W || x + w < 0) continue; const y = L.GY * B, q = g.createLinearGradient(0, y - 14, 0, y + 14); q.addColorStop(0, 'rgba(3,16,32,0)'); q.addColorStop(0.5, 'rgba(3,16,32,0.9)'); q.addColorStop(1, 'rgba(2,10,22,1)'); g.fillStyle = q; g.fillRect(x, y - 14, w, L.h * B - y + 14); } },
    flows(L) { const g = R.g, vent = im['alex/r4/vent']; for (const f of L.flow || []) { const x = f.x0 * B - R.cam, w = (f.x1 - f.x0 + 1) * B; if (x > W || x + w < 0) continue; const t = R.tick / 60, y0 = L.waterTop * B, y1 = (f.dir > 0 ? L.h : L.GY) * B, H = y1 - y0;
        if (f.dir < 0) { const [vw, vh] = size(vent); D(vent, x + w / 2 - vw / 2, y1 - vh + 3); }
        const n = Math.round(w / 16) * 3, rnd = i => { const v = Math.sin(i * 127.1 + f.x0 * 31.7) * 43758.5; return v - Math.floor(v); };
        for (let i = 0; i < n; i++) { const sp = f.dir * (55 + rnd(i) * 50), y = y0 + (((rnd(i + 40) * H + t * sp) % H) + H) % H, bx = x + 4 + rnd(i + 80) * (w - 8) + Math.sin(t * 2 + i) * 2, cy = Math.floor(y / B), cx = Math.floor((bx + R.cam) / B); if (L.grid[cy] && L.grid[cy][cx]) continue;
          g.globalAlpha = 0.28 * Math.min(1, (y - y0) / 20, (y1 - y) / 20 + 0.1); g.fillStyle = '#d8f6ff'; g.fillRect(Math.round(bx * 4) / 4 + 3, y - (f.dir > 0 ? 16 : -4), 0.75, 13); g.globalAlpha = 0.85; D(im['alex/r4/bub_' + 'sml'[i % 3]], bx, y); }
        g.globalAlpha = 1; } },
    tile(L, t) { return L.img[t]; },
  };

  // ---- pixel font (5 x 7) for the HUD and menus
  const F = { A: '01110100011000111111100011000110001', B: '11110100011000111110100011000111110', C: '01110100011000010000100001000101110', D: '11110100011000110001100011000111110', E: '11111100001000011110100001000011111',
    F: '11111100001000011110100001000010000', G: '01110100011000010111100011000101111', H: '10001100011000111111100011000110001', I: '01110001000010000100001000010001110', J: '00111000100001000010000101001001100',
    K: '10001100101010011000101001001010001', L: '10000100001000010000100001000011111', M: '10001110111111110101100011000110001', N: '10001100011100110101100111000110001', O: '01110100011000110001100011000101110',
    P: '11110100011000111110100001000010000', Q: '01110100011000110001101011001001101', R: '11110100011000111110101001001010001', S: '01111100001000001110000010000111110', T: '11111001000010000100001000010000100',
    U: '10001100011000110001100011000101110', V: '10001100011000110001100010101000100', W: '10001100011000110101101011010101010', X: '10001100010101000100010101000110001', Y: '10001100010101000100001000010000100',
    Z: '11111000010001000100010001000011111', 0: '01110100011000110001100011000101110', 1: '00100011000010000100001000010001110', 2: '01110100010000100110010001000011111', 3: '11110000010000101110000010000111110',
    4: '00010001100101010010111110001000010', 5: '11111100001111000001000011000101110', 6: '00110010001000011110100011000101110', 7: '11111000010001000100010000100001000', 8: '01110100011000101110100011000101110',
    9: '01110100011000101111000010001001100', x: '00000000001000101010001000101010001', '-': '00000000000000011111000000000000000', ':': '00000001000010000000001000010000000', '!': '00100001000010000100001000000000100',
    '.': '00000000000000000000000000000000100', '/': '00001000100001000100010000100010000', '?': '01110100010000100110001000000000100', '+': '00000001000010011111001000010000000', '>': '01000001000001000001000100010001000',
    '<': '00010001000100010000010000010000010', '#': '01010111111111111111011100010000000', "'": '00100001000100000000000000000000000', ',': '00000000000000000000001000010001000' };
  // the 5 x 7 letters are drawn 4 times finer: each doubling (like Scale2x) fills the stair-steps, so text has the world's fine pixels
  const FINE = 4, glyphs = {};
  const scale2x = (a, w, h) => { const o = new Uint8Array(w * h * 4), at = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : a[y * w + x];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = at(x, y), u = at(x, y - 1), r = at(x + 1, y), l = at(x - 1, y), d = at(x, y + 1), k = y * 4 * w + x * 2;
      // only FILL the inner corner of a stair-step, never cut a letter's own corner (that made D look like O)
      o[k] = p | (l & u & !d & !r); o[k + 1] = p | (u & r & !l & !d); o[k + w * 2] = p | (d & l & !r & !u); o[k + w * 2 + 1] = p | (r & d & !u & !l); }
    return o; };
  function glyph(ch, col) { const key = ch + col; if (glyphs[key]) return glyphs[key]; const f = F[ch] || F[ch.toUpperCase()]; if (!f) return null;
    let a = Uint8Array.from(f, Number), w = 5, h = 7; for (let n = 1; n < FINE; n *= 2) { a = scale2x(a, w, h); w *= 2; h *= 2; }
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.fillStyle = col; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[y * w + x]) q.fillRect(x, y, 1, 1);
    return glyphs[key] = c; }
  // txt: draw s at x,y (game px). opt: col, shadow, scale, align ('l' | 'c' | 'r')
  function txt(s, x, y, o = {}) { const g = R.g, sc = o.scale || 1, w = s.length * 6 * sc - sc; if (o.align === 'c') x -= w / 2; else if (o.align === 'r') x -= w;
    x = Math.round(x); y = Math.round(y); const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = R.S * sc < FINE;
    for (const [d, c] of (o.shadow === false ? [[0, o.col || '#fff']] : [[sc * 0.75, o.sh || '#281e3c'], [0, o.col || '#fff']])) { let cx = x + d; for (const ch of s) { const i = glyph(ch, c); if (i) g.drawImage(i, cx, y + d, 5 * sc, 7 * sc); cx += 6 * sc; } }
    g.imageSmoothingEnabled = sm; }

  /** A word in the game's own letters as a canvas (4 dots per game px), or null when a letter is missing. For the HTML menu. */
  function label(s, col = '#fff', sh = '#281e3c') { s = s.toUpperCase(); for (const ch of s) if (ch !== ' ' && !F[ch]) return null; const c = document.createElement('canvas'); c.width = (s.length * 6 + 1) * 4; c.height = 32; c.den = 4; const q = c.getContext('2d');
    for (const [d, k] of [[3, sh], [0, col]]) { let x = d; for (const ch of s) { const i = ch === ' ' ? null : glyph(ch, k); if (i) q.drawImage(i, x, d); x += 24; } } return c; }

  window.ART = { label, im, load, ready, V, R, D, size, strip, THEMES, txt, seeded, propFits, platTiles, shadow, propShadows, puddles };
})();
