// PROTOTYPE - NOT FOR PRODUCTION
// Playtest 3 (2026-12-27): the second pass over the 18 levels after an outside critique. World 2 had grown out of World 1's plans, so
// each level gets ONE idea of its own here, and nothing waits for Hamo beside a checkpoint any more.
// Works on the finished maps of levels.js and levels2.js: x = the final map column, k = tiles above the ground.
// Every edit checks what it touches and throws when the map under it has changed.
(function () {
  const { row, put, plat, spring, pot, flyPot, coins } = window.LV;
  const at = (w, id) => window['WORLD' + w].LEVELS[id - 1], name = L => (L.world || 1) + '-' + L.id;
  const fail = (L, m) => { throw Error('levels3 ' + name(L) + ': ' + m); };
  const empty = (L, x, k) => { if (L.grid[row(L, k)][x]) fail(L, `x${x} k${k} is taken`); };
  /** Takes the enemy near column x away. */
  const noPot = (L, ...xs) => { for (const x of xs) { const i = L.pots.findIndex(p => p.tx === x); if (i < 0) fail(L, 'no pot at ' + x); L.pots.splice(i, 1); } };
  const dome = (L, x, on = true) => { const p = L.pots.find(q => q.tx === x); if (!p) fail(L, 'no pot at ' + x); p.dome = on; };
  const findPlat = (L, x, k) => { const p = L.plats.find(q => q.tx === x && q.row === row(L, k)); if (!p) fail(L, `no platform at ${x} k${k}`); return p; };
  const noPlat = (L, x, k) => { L.plats.splice(L.plats.indexOf(findPlat(L, x, k)), 1); };
  /** Gives a platform a new movement (none = it stands still). */
  const move = (L, x, k, o = {}) => { const p = findPlat(L, x, k); for (const q of ['ax', 'ay', 'per', 'ph', 'circle']) delete p[q]; Object.assign(p, o); return p; };
  const noBar = (L, x) => { const i = L.firebars.findIndex(b => b.x === x); if (i < 0) fail(L, 'no fire bar at ' + x); const [b] = L.firebars.splice(i, 1); L.grid[b.row][b.x] = ''; };
  const dry = (L, a = 0, b = 1e9) => { for (const q of [...L.slick]) { const x = +q.split(',')[0]; if (x >= a && x <= b) L.slick.delete(q); } };
  /** A low tunnel, one tile high: big Hamo has to crouch, small Hamo walks through, and anyone can climb over it. */
  const low = (L, x, n = 4) => { for (let i = 0; i < n; i++) { empty(L, x + i, 1); empty(L, x + i, 2); empty(L, x + i, 3); } put(L, x, 2, 'X'.repeat(n)); put(L, x, 3, 'X'.repeat(n)); coins(L, x, 1, n); };
  const swap = (L, x0, x1, k, from, to) => { for (let x = x0; x <= x1; x++) { if (L.grid[row(L, k)][x] !== from) fail(L, `x${x} k${k} is not ${from}`); L.grid[row(L, k)][x] = to; } };

  // ---- 1-1: the first screen teaches (tips), a tunnel shows the crouch, and one kicked dome knocks two pots over
  { const L = at(1, 1); low(L, 90); empty(L, 95, 1); put(L, 95, 1, 'X'); dome(L, 154); pot(L, 160);
    L.tips = [{ x: 4, t: 'move' }, { x: 9, t: 'ask' }, { x: 16, t: 'stomp' }, { x: 84, t: 'duck' }]; }
  // ---- 1-2: a high road over the platforms for whoever stays up
  { const L = at(1, 2); for (const x of [63, 67, 71]) { plat(L, x, 6, 'wood_bridge'); coins(L, x, 7, 3); } for (const x of [296, 300, 304]) { plat(L, x, 7, 'wood_bridge'); coins(L, x, 8, 3); } low(L, 241); }
  // ---- 1-3: two balconies catch a fall, each with a ful cart (a checkpoint by height); two of the steps move
  { const L = at(1, 3); plat(L, 13, 27, 'wood_bridge'); plat(L, 19, 27, 'wood_lid'); for (const x of [13, 16, 19]) plat(L, x, 50, 'wood_bridge');
    noPot(L, 23); pot(L, 20, 42); L.pots[L.pots.length - 1].dome = true; L.cps = [17, 15]; L.cpK = [27, 50];
    move(L, 24, 65, { ax: 16, per: 3 }); move(L, 26, 71, { ax: 16, per: 3, ph: 1.5 }); }
  // ---- 1-4: the hall of chandeliers: fewer fire wheels, more falling lamps
  { const L = at(1, 4); noBar(L, 163); noBar(L, 226); L.chandAt = [20, 131, 182, 198, 222]; L.tips = L.tips.map(p => ({ x: p.x, t: 'run' })); }
  { const L = at(1, 5); low(L, 263); }
  // ---- 1-6: five pots in a row to bounce along, with the coins on the bouncing path
  { const L = at(1, 6); noPot(L, 286, 289, 292, 295, 302, 304, 306); for (const x of [286, 290.5, 295, 299.5, 304]) pot(L, x); for (const x of [288, 293, 297, 302]) coins(L, x, 4); }
  // ---- 1-7: the only wet streets of World 1
  { const L = at(1, 7); low(L, 298); low(L, 323); }
  // ---- 1-8: only the dark: firm stones to jump between, from light to light
  { const L = at(1, 8); dry(L); for (const [a, b, k] of [[65, 66, 1], [113, 115, 1], [178, 179, 1], [298, 299, 1], [158, 160, 0], [164, 166, 0], [236, 238, 0], [242, 244, 0], [312, 316, 0], [336, 337, 0], [343, 344, 0]]) swap(L, a, b, k, 'C', 'X');
    spring(L, 106); L.teach = 'Dark and dirty: jump from light to light'; L.teachAr = 'ضلمة وسوست: نط من نور لنور'; }
  // ---- 1-9: only fire: the wheels turn against each other
  { const L = at(1, 9); dry(L); [...L.firebars].sort((a, b) => a.x - b.x).forEach((b, i) => b.dir = i % 2 ? -1 : 1); }

  // ---- 2-1: winged pots over the pipes
  { const L = at(2, 1); flyPot(L, 139, 6, 'v', 3, 2.6); flyPot(L, 146, 5, 'h', 4, 2.8, 0.5); low(L, 109); }
  // ---- 2-2: long tram roofs that slide over the pits: two pieces that move as one
  { const L = at(2, 2), tram = (x, o) => { for (const d of [0, 3]) plat(L, x + d, 2, 'wood_bridge', o); };
    noPlat(L, 52, 2); tram(52, { ax: 32, per: 4 }); noPlat(L, 131, 2); noPlat(L, 135, 2); tram(132, { ax: 48, per: 4.5 }); noPlat(L, 189, 2); tram(189, { ax: 32, per: 4 }); }
  // ---- 2-3 the sea: already the best level, left alone (its hint now comes from the word table in game.js)
  { const L = at(2, 3); L.tips = [{ x: 4, t: 'swim' }]; }
  // ---- 2-4: the kitchen: no fire wheels in the first half, falafel leaping between resting cakes
  { const L = at(2, 4); for (const x of [43, 49, 98]) noBar(L, x); move(L, 58, 2); move(L, 68, 2); noPlat(L, 63, 3); plat(L, 63, 2, 'wood_bridge');
    L.hops = L.hops.filter(h => h[0] !== 62).concat([[61.5, 0], [66.5, 0.5], [151.5, 0.3]]); }
  // ---- 2-5: pots with wings instead of moving platforms, and fewer on the ground
  { const L = at(2, 5); noPot(L, 35, 38, 41, 19, 50, 61, 95, 125, 149, 185, 212, 221, 239); [35, 38, 41].forEach((x, i) => flyPot(L, x, 6, 'v', 2, 2.4, i / 3));
    noPlat(L, 105, 2); noPlat(L, 227, 2); flyPot(L, 105, 3, 'v', 2, 2.4); flyPot(L, 108, 3, 'v', 2, 2.4, 0.5); flyPot(L, 228, 5, 'v', 3, 2.6); }
  // ---- 2-6: tight and crumbling: low tunnels, and a hole in the long crumble bridge
  { const L = at(2, 6); noPot(L, 204); pot(L, 210); low(L, 161, 3); low(L, 203, 3); swap(L, 34, 35, 0, 'C', ''); }
  // ---- 2-7: one dome, four pots in a line: kick it. The wet street comes only in the second half
  { const L = at(2, 7); dry(L, 14, 66); noPot(L, 134); dome(L, 170, false); pot(L, 164); dome(L, 164); low(L, 219); }
  // ---- 2-8: lifts in the dark
  { const L = at(2, 8); dry(L); move(L, 93, 2, { ay: 16, per: 2.6 }); move(L, 99, 2, { ay: 16, per: 2.6, ph: 1.3 }); move(L, 96, 4, { ax: 24, per: 2.6 }); swap(L, 170, 172, 1, 'C', ''); plat(L, 170, 2, 'wood_bridge', { ax: 24, per: 2.8 }); }
  // ---- 2-9: a second falafel in the honey, half a beat after the first
  { const L = at(2, 9); dry(L); L.hops = L.hops.concat([[37, 0.5], [101, 0.7]]); }

  // ---- the falling platform (owner 2026-12-28): the wooden plank, broken, with red caution tape. Taught in 1-3 where a fall is cheap (floor,
  // then the two balconies with their checkpoints), used over pits in 1-6 to 1-8, more often in World 2, two in a row in 2-7. Castles keep only
  // their cakes; the sea has none. Never the only thing to stand on for more than one walking jump (6.3 tiles measured, 4 used)
  { const drop = (L, x, k, n = 3) => { for (let i = 0; i < n; i++) empty(L, x + i, k); plat(L, x, k, n === 2 ? 'wood_lid' : 'wood_bridge', { fall: true }); };
    const turn = (L, x, k) => { const p = findPlat(L, x, k); if (p.ax || p.ay) fail(L, 'moves ' + x); p.fall = true; };
    { const L = at(1, 3); turn(L, 16, 6); turn(L, 14, 39); turn(L, 19, 62); }
    { const L = at(1, 6); drop(L, 327, 2); noPlat(L, 342, 3); drop(L, 341, 3); }
    { const L = at(1, 7); drop(L, 141, 2); drop(L, 376, 2); }
    { const L = at(1, 8); turn(L, 93, 2); turn(L, 266, 2); }
    { const L = at(2, 1); drop(L, 237, 2, 2); }
    { const L = at(2, 2); drop(L, 204, 2); drop(L, 252, 2); }
    { const L = at(2, 5); drop(L, 246, 2, 2); }
    { const L = at(2, 6); drop(L, 64, 2, 2); }
    { const L = at(2, 7); noPlat(L, 150, 2); drop(L, 150, 2, 2); drop(L, 153, 3, 2); drop(L, 256, 2); }
    { const L = at(2, 8); turn(L, 73, 2); drop(L, 140, 2); } }

  // ---- Playtest 5 (critique 2026-12-28): a second koshary late in each level, so a retry there is not played with one hit only
  { const late = (w, id, x) => { const L = at(w, id), r = row(L, 4); if (L.grid[r][x] && L.grid[r][x] !== 'Q') fail(L, `x${x} k4 is not a ? block`); for (let k = 1; !L.grid[r][x] && k < 4; k++) empty(L, x, k); L.grid[r][x] = 'K'; };
    for (const [w, id, x] of [[1, 2, 305], [1, 4, 289], [1, 5, 280], [1, 6, 272], [1, 7, 369], [1, 8, 290], [1, 9, 233], [2, 1, 208], [2, 2, 215], [2, 4, 209], [2, 5, 196], [2, 6, 208], [2, 7, 216], [2, 8, 227], [2, 9, 159]]) late(w, id, x);
    at(2, 3).midKind = 'pack';   // the sea: the cape does nothing under water, cigarettes do
    at(2, 6).midKind = at(2, 8).midKind = 'gal';   // wide pits come after these boxes
    at(2, 7).fes = 165;   // in the row above the four pots
    pot(at(1, 8), 216); pot(at(1, 8), 322); dome(at(1, 8), 322); pot(at(1, 7), 333);   // the long empty walks
    pot(at(1, 6), 308);   // a sixth pot in the row: six stomps without landing give a life
    for (const p of at(1, 6).pots) if ([142, 145, 148].includes(p.tx) && !p.fly) p.tx += 3; }   // room to land after the spring

  for (const c of at(1, 1).coins) if (c.row === row(at(1, 1), 1) && c.tx >= 15 && c.tx <= 17) c.tx += 6;   // clear of the kiosk, the first joke of the game (critic, P7.1)

  // ---- the green soda can (owner 2026-12-28): one life, in a high ? box that is already there. dir = the way it slides (left where a pit waits on the right)
  for (const [w, id, x, k, dir] of [[1, 1, 126, 8, 1], [1, 4, 298, 7, -1], [1, 6, 103, 8, 1], [1, 9, 119, 7, -1], [2, 2, 228, 7, -1], [2, 5, 118, 8, 1], [2, 9, 33, 7, -1]]) {
    const L = at(w, id); if (L.grid[row(L, k)][x] !== 'Q') fail(L, `x${x} k${k} is not a ? block`); L.soda = { x, k, dir }; }

  // ---- the gas cylinder that throws spanners (owner 2026-12-28): a hard enemy, so only in these levels, never in a level's first screen.
  // It takes the place of the walkers named after it, so a level does not get fuller. x = its place, on flat ground with open sky, so the spanner can fly
  for (const [w, id, x, gone] of [[1, 6, 106, [106, 109]], [1, 7, 130, [122, 126]], [1, 7, 231, [217, 220]], [1, 9, 174, [165]], [2, 2, 180, [176, 179]], [2, 5, 58, [59, 63]], [2, 5, 122, [121, 123]],
    [2, 7, 45, [43, 46]], [2, 7, 180, [173, 176]], [2, 7, 249, [244]], [2, 8, 160, [147, 150]], [2, 8, 274, [272, 275]], [2, 9, 145, [153]]]) {
    const L = at(w, id); for (const q of gone) { const i = L.pots.findIndex(p => !p.fly && p.tx === q); if (i < 0) fail(L, 'no walker at x' + q); L.pots.splice(i, 1); }
    for (let d = -5; d <= 5; d++) { if (!L.grid[L.GY][x + d] || L.grid[L.GY - 1][x + d]) fail(L, 'gas needs flat ground at x' + (x + d)); if (d <= 2) for (let k = 2; k < 8; k++) if (L.grid[L.GY - k][x + d]) fail(L, 'a block over the gas at x' + (x + d)); } L.pots.push({ tx: x, row: L.GY - 1, gas: true }); }

  // ---- no hole needs a running jump, except in 2-4 (owner 2026-12-28). A walking jump clears 5 tiles with ease (40 px of room for the
  // press), 6 only just (24 px), 7 in practice not (8 px). So every hole without a platform is 5 wide at most; the ground grows from the right
  const narrow = (L, x0, x1, n = 5) => { if (L.grid[L.GY][x0] || L.grid[L.GY][x1] || !L.grid[L.GY][x0 - 1] || !L.grid[L.GY][x1 + 1]) fail(L, `x${x0}-${x1} is not a hole`);
    for (let x = x0 + n; x <= x1; x++) for (let y = L.GY; y < L.h; y++) L.grid[y][x] = L.grid[y][x1 + 1]; };
  narrow(at(1, 2), 162, 168); for (const [a, b] of [[32, 38], [102, 108], [278, 283]]) narrow(at(1, 4), a, b); narrow(at(1, 8), 356, 361); narrow(at(1, 9), 214, 219);
  narrow(at(2, 5), 104, 109); narrow(at(2, 8), 260, 265); narrow(at(2, 8), 281, 286);
  // the run and jump lesson is in 2-4 now: first at the shallow ditch (x33, a fall costs nothing), then before the first real hole (x104, 7 tiles)
  { const L = at(1, 4); L.tips = [{ x: 13, t: 'chand' }]; L.teach = 'Moving shuttles, a lift, falling chandeliers'; L.teachAr = 'منصات رايحة جاية، أسانسير، ونجف بيقع';
    const K = at(2, 4); K.tips = [{ x: 22, t: 'run' }, { x: 91, t: 'run' }];
    if (K.jets[0][0] !== 28 || !K.hops.some(h => h[0] === 107)) fail(K, 'the stove or the falafel moved'); K.jets[0][0] = 9; K.chandAt = [13, 124, 134]; K.hops = K.hops.filter(h => h[0] !== 107);   // nothing in the way of the lesson
    K.teach = 'Hold {R} to run, then jump'; K.teachAr = 'اجري (خليك دايس {R}) ونط'; }

  // ---- Playtest 6 (three critiques 2026-12-28, design/critique/playtest5-*.md)
  { // the free koshary at x10 stays only where a world begins: elsewhere the first box pays a coin, so the shop's koshary is worth something
    for (const [w, id] of [[1, 5], [1, 6], [1, 7], [1, 8], [1, 9], [2, 2], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [2, 9]]) swap(at(w, id), 10, 10, 4, 'K', 'Q');
    const kosh = (L, x) => { if (!L.grid[L.GY][x] || L.grid[row(L, 4)][x]) fail(L, 'no place for a koshary at x' + x); for (let k = 1; k < 5; k++) empty(L, x, k); L.grid[row(L, 4)][x] = 'K'; };
    kosh(at(1, 5), 70); kosh(at(1, 6), 44); kosh(at(1, 7), 40); kosh(at(1, 8), 75); kosh(at(2, 5), 50);   // the first power, about a quarter of the way in
    kosh(at(1, 9), 49); kosh(at(2, 9), 58); swap(at(1, 9), 233, 233, 4, 'K', 'T'); kosh(at(1, 9), 243);   // in front of the last checkpoint, not behind it
    // 2-4: running is asked for again, and once more as an exam after the checkpoint, on a clear runway
    { const L = at(2, 4), dig = x => { for (let y = L.GY; y < L.h; y++) L.grid[y][x] = L.grid[y][x - 1]; }; if (L.grid[L.GY][195] || L.grid[L.GY][217] || !L.grid[L.GY][196] || !L.grid[L.GY][218]) fail(L, 'holes moved'); dig(196); noPlat(L, 214, 2); dig(218); dig(219);
      L.jets = L.jets.filter(j => j[0] !== 206); noPot(L, 210); }
    // 1-3: a plank and a checkpoint under the high coin, so one slip no longer costs the whole climb
    { const L = at(1, 3); plat(L, 33, 50, 'wood_bridge'); findPlat(L, 28, 68); L.cps.push(29); L.cpK.push(68); }
    // the long empty walks and the thin ends of both worlds
    const add = (w, id, x, d) => { const L = at(w, id); for (const q of [-1, 0, 1]) if (!L.grid[L.GY][x + q] || L.grid[L.GY - 1][x + q]) fail(L, 'no room for an enemy at x' + x); pot(L, x); L.pots[L.pots.length - 1].dome = !!d; };
    for (const [w, id, x, d] of [[1, 2, 28, 1], [1, 4, 158, 1], [1, 8, 56, 0], [1, 8, 102, 1], [1, 8, 190, 0], [2, 6, 108, 1], [2, 8, 148, 0], [2, 8, 256, 1], [2, 9, 79, 0], [2, 9, 117, 1], [2, 9, 131, 0]]) add(w, id, x, d);
    at(2, 3).teach = 'Swim: tap jump to go up. Fish and jellyfish sting'; at(2, 3).teachAr = 'عوم: دوس نط عشان تطلع. السمك والقناديل بيأذوا'; }
  // coins where there were almost none (they show the jump): arcs over the holes first, then lines on the platforms, then on the bare ground
  { const more = (L, n) => { const has = (a, b, k0, k1) => L.coins.some(c => c.tx >= a - 1 && c.tx <= b + 1 && L.GY - c.row >= k0 && L.GY - c.row <= k1), free = (x, k) => !L.grid[row(L, k)][x] && !L.plats.some(p => Math.abs(p.row - row(L, k)) < 1 && x >= p.tx - 2 && x < p.tx + 5), end = L.arena ? L.arena.gateX - 4 : L.w - 14, spots = [];
      for (let x = 14; x < end; x++) { if (L.grid[L.GY][x] || !L.grid[L.GY][x - 1]) continue; let b = x; while (b < end && !L.grid[L.GY][b]) b++; const m = Math.floor((x + b - 1) / 2), over = L.plats.some(p => p.tx < b && p.tx + 3 > x), k = over ? 5 : b - x > 5 ? 6 : 3;   /* a wide hole has a spring: the coins hang on its way, never on a walking jump into the hole */ spots.push([0, m, [-2, -1, 0, 1, 2].map((d, i) => [m + d, k + [0, 1, 1, 1, 0][i]])]); x = b; }
      for (let x = 20; x < end; x++) { let ok = 1; for (let d = -2; d < 7; d++) if (!L.grid[L.GY][x + d] || L.grid[L.GY - 1][x + d]) ok = 0; if (ok) { spots.push([1, x, [0, 1, 2, 3, 4].map(d => [x + d, 1])]); x += 13; } }
      let put = 0; for (const [, , cs] of spots.sort((a, b) => a[0] - b[0] || (a[1] * 7919) % 101 - (b[1] * 7919) % 101)) { if (put >= n) break; if (cs.every(([x, k]) => free(x, k)) && !has(cs[0][0], cs[4][0], 1, 7) && !L.pots.some(p => p.fly && Math.abs(p.tx - cs[2][0]) < 4)) { for (const [x, k] of cs) { coins(L, x, k); put++; } } }
      if (put < n * 0.7) fail(L, 'room for only ' + put + ' of ' + n + ' coins'); };
    for (const [w, id, n] of [[1, 5, 10], [1, 8, 30], [1, 9, 25], [2, 6, 15], [2, 7, 15], [2, 8, 20], [2, 9, 20]]) more(at(w, id), n); }

  // Playtest 7: 2-8 was easier than the levels before it
  { const L = at(2, 8); pot(L, 154); dome(L, 154); flyPot(L, 237, 3, 'v', 3, 2); }

  // ---- fair checkpoints: no walking enemy within CLEAR tiles after one. It moves to the first good spot past that, or goes
  const CLEAR = 7;
  for (const w of [1, 2]) for (const L of window['WORLD' + w].LEVELS) { if (L.theme === 'sea' || L.cpK) continue;
    for (const c of L.cps) for (const p of L.pots.filter(q => !q.fly && q.row === L.GY - 1 && q.tx > c - 2 && q.tx <= c + CLEAR).sort((a, b) => a.tx - b.tx)) {
      const ok = x => [-1, 0, 1].every(d => L.grid[L.GY][x + d] === 'G' && !L.grid[L.GY - 1][x + d]) && !L.pots.some(q => q !== p && Math.abs(q.tx - x) < 3) && !(L.arena && x > L.arena.gateX - 6);
      const x = [1, 2, 3, 4].map(d => c + CLEAR + d).find(ok); if (x) p.tx = x; else L.pots.splice(L.pots.indexOf(p), 1); } }
})();
