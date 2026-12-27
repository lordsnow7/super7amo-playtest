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

  // ---- fair checkpoints: no walking enemy within CLEAR tiles after one. It moves to the first good spot past that, or goes
  const CLEAR = 7;
  for (const w of [1, 2]) for (const L of window['WORLD' + w].LEVELS) { if (L.theme === 'sea' || L.cpK) continue;
    for (const c of L.cps) for (const p of L.pots.filter(q => !q.fly && q.row === L.GY - 1 && q.tx > c - 2 && q.tx <= c + CLEAR).sort((a, b) => a.tx - b.tx)) {
      const ok = x => [-1, 0, 1].every(d => L.grid[L.GY][x + d] === 'G' && !L.grid[L.GY - 1][x + d]) && !L.pots.some(q => q !== p && Math.abs(q.tx - x) < 3) && !(L.arena && x > L.arena.gateX - 6);
      const x = [1, 2, 3, 4].map(d => c + CLEAR + d).find(ok); if (x) p.tx = x; else L.pots.splice(L.pots.indexOf(p), 1); } }
})();
