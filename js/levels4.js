// PROTOTYPE - NOT FOR PRODUCTION
// World 3 Egypt / New Cairo (owner 2026-12-28): map A, compounds. Names are prototypes for later review. 3-1 the compound street, 3-2 the
// unfinished monorail, 3-3 the lagoon; 3-4 to 3-9 (owner 2026-12-28) are built from the art the game already has. Maps made harder level by level
// (owner 2026-12-28); 3-2 stands apart: a long fight on the roofs of a moving train. x = map column, k = tiles above the street. Props are placed by hand (L.place), because the big signs are the jokes.
(function () {
  const { mk, row, ground, gap, put, stairs, pipe, plat, spring, pot, flyPot, coins, cp, pickPower, busRoom, bigCoin, firebar, widen } = window.LV;
  const LEVELS = [];
  const W3 = o => mk(Object.assign({ world: 3, theme: 'street', look: 'day', layers: 'w3' }, o));
  const dome = (L, x, k = 0) => { pot(L, x, k); L.pots[L.pots.length - 1].dome = true; };
  const gas = (L, x) => L.pots.push({ tx: x, row: L.GY - 1, gas: true });
  /** A low tunnel, one tile high: big Hamo crouches through or climbs over it. */
  const low = (L, x, n = 4) => { put(L, x, 2, 'X'.repeat(n)); put(L, x, 3, 'X'.repeat(n)); coins(L, x, 1, n); };
  /** Full length (owner 2026-12-31: "full levels, same length as previous levels"): the level goes on for n more tiles past its old goal. Returns the old goal's column; the new goal is placed with pipe(). */
  const grow = (L, n) => { const s = L.goal.x, from = L.w; L.w = Math.max(L.w, s + n + 12); L.goal = null; for (let y = 0; y < L.h; y++) for (let x = from; x < L.w; x++) L.grid[y][x] = y < (L.ceil || 0) ? 'c' : y === L.GY ? 'G' : y > L.GY ? 'F' : ''; return s; };
  /** Coins in an arc from column a to b: they show the jump. k = height at both ends, up = how much higher the middle is. */
  const arc = (L, a, b, k = 3, up = 2.5) => { for (let x = a; x <= b; x++) { const u = b > a ? (x - a) / (b - a) : 0.5; coins(L, x, Math.round((k + up * 4 * u * (1 - u)) * 2) / 2); } };
  const drop = (L, x, k, n = 3) => plat(L, x, k, n === 2 ? 'wood_lid' : 'wood_bridge', { fall: true });

  // ---------------------------------------------------------------- 3-1 the compound street: empty pools for pits, one long lane to kick a dome along
  { const L = W3({ id: 1, name: 'NAKHLETEIN HILLS', ar: 'نخلتين هيلز', potMul: 1.5, w: 226, h: 20, teach: 'Welcome to the compound: mind the empty pools', teachAr: 'أهلاً بيك في الكومباوند: خلي بالك من حمامات السباحة الفاضية' });
    ground(L, 0, 225);
    gap(L, 12, 14); arc(L, 11, 15, 2, 2); put(L, 17, 4, 'TKT'); pot(L, 21); pot(L, 24);                 // the empty pool comes first: it is what the first line warns of
    pot(L, 43); dome(L, 47); put(L, 46, 4, 'TQTQT'); coins(L, 46, 5, 5);
    pipe(L, 54, 2); gap(L, 58, 61); coins(L, 58, 5, 4); flyPot(L, 59, 4, 'v', 4, 2.4); pipe(L, 64, 3);
    pot(L, 72); pot(L, 75); low(L, 79); pot(L, 86);
    cp(L, 92);
    stairs(L, 97, 4, 1); for (let k = 1; k < 5; k++) put(L, 101, k, 'X'); gap(L, 102, 105); coins(L, 102, 6, 4); stairs(L, 106, 4, -1);
    dome(L, 114); pot(L, 119); pot(L, 122);                                    // kick the dome: it knocks the two pots over
    spring(L, 126, 0); put(L, 128, 8, 'TTQTT'); coins(L, 128, 9, 5);
    gap(L, 136, 140); drop(L, 137, 2);
    put(L, 146, 4, 'M'); L.midPower = 146; pot(L, 151); dome(L, 157);
    cp(L, 163);
    gap(L, 169, 176); plat(L, 172, 2, 'wood_lid', { ax: 32, per: 3 }); coins(L, 171, 5, 4);
    put(L, 181, 4, 'TTQTT'); coins(L, 181, 5, 2); coins(L, 184, 5, 2); pot(L, 182); pot(L, 185); flyPot(L, 190, 3);
    gap(L, 195, 198); coins(L, 195, 5, 4); flyPot(L, 196, 4, 'v', 4, 2.2, 0.5); pot(L, 203); pot(L, 206);
    stairs(L, 210, 5, 1); for (let k = 1; k < 6; k++) put(L, 215, k, 'X'); gap(L, 216, 217); pipe(L, 222, 2, true);
    L.place = [[18, 'jeep'], [72.8, 'scoot'], [142, 'scoot'], [2.3, 'ball'], [4.9, 'gate'], [33.2, 'bed'], [27, 's_pay'], [38.5, 'booth'], [67.5, 's_grass'], [87.8, 'ball'], [110.8, 'bed'], [116, 's_kids'], [131.5, 'ball'], [148.5, 'fount'], [152.5, 's_view'], [166, 'ball'], [178, 'cart'], [187.2, 'flam'], [201, 's_garg'], [206.4, 'bed'], [219.2, 'fount']];
    bigCoin(L, [134, 13.1], { ledges: [[133, 12]] });                          // trampoline, the high bricks, then one more jump
    pot(L, 29); pot(L, 88); dome(L, 189); flyPot(L, 173, 5, 'v', 4, 2.4); cp(L, 51);
    // --- full length: over or under a roof, a lane to kick the dome, one wide pool
    { const s = grow(L, 110); cp(L, s + 3); put(L, s + 9, 4, 'TQT'); pot(L, s + 10); pot(L, s + 14);
      gap(L, s + 19, s + 23); arc(L, s + 19, s + 23, 4, 1.5);
      low(L, s + 28, 8); pot(L, s + 31, 3); pot(L, s + 34, 3); coins(L, s + 29, 5, 6);                          // on top: two pots and coins; below: a crawl with coins
      gap(L, s + 41, s + 44); arc(L, s + 41, s + 44, 4, 1); cp(L, s + 48);
      dome(L, s + 55); put(L, s + 58, 4, 'TTQTT'); coins(L, s + 58, 5, 5); pot(L, s + 60); pot(L, s + 63); pot(L, s + 66);
      gap(L, s + 71, s + 78); drop(L, s + 72, 2); flyPot(L, s + 77, 5, 'v', 4, 2.4); arc(L, s + 71, s + 78, 5, 1.5);
      spring(L, s + 84); put(L, s + 86, 8, 'TQQT'); coins(L, s + 86, 9, 4); pot(L, s + 92);
      stairs(L, s + 97, 4, 1); gap(L, s + 101, s + 103); arc(L, s + 101, s + 103, 6, 1); pipe(L, s + 110, 2, true);
      L.place.push([281.5, 'jeep'], [231.5, 'scoot'], [s + 5.5, 'cart'], [s + 15.4, 'ball'], [s + 24.3, 'bed'], [s + 37.4, 'flam'], [s + 51.6, 's_build'], [s + 67.5, 'cart'], [s + 80, 'ball'], [s + 88, 'bed'], [s + 105.3, 'flam']); }
    arc(L, 169, 176, 7, 1); arc(L, 136, 140, 4, 1); coins(L, 79, 5, 4); coins(L, 118, 1.5, 6, 1); put(L, 204, 4, 'TQT');
    put(L, 81, 7, 'Q'); L.soda = { x: 81, k: 7, dir: 1 };   // over the low roof: only for those who climb it
    LEVELS.push(L); }

  const wet = (L, a, b) => { for (let x = a; x <= b; x++) L.slick.add(x + ',' + L.GY); };
  /** The parts every monorail level shares. BK = height of the beam's top; the train's roof is at 9.5. */
  const BK = 7, ROOF = 9.5, rail = (L, a, b) => { gap(L, a, b); L.digs = [[a, b]]; L.pillars = []; L.ends = []; L.trains = []; L.cpK = []; L.rides = []; L.ghost = []; L.lows = []; },
    beamOn = (L, a, b) => { for (let x = a; x <= b; x++) { L.grid[row(L, BK)][x] = 'E'; L.grid[row(L, BK - 1)][x] = 'E'; } }, check = (L, x, k = 0) => { cp(L, x); L.cpK.push(k); };
  /** A height barrier over a moving train: big Hamo has to duck. The coins under it show how low. */
  const barrier = (L, x) => { for (let k = 12; k < 16; k++) for (let i = 0; i < 4; i++) L.grid[row(L, k)][x + i] = 'H'; L.lows.push([x]); coins(L, x, 10.5, 4); };
  const bob = (L, x, per = 2.4, ph = 0, k = 11, r = 4) => flyPot(L, x, k, 'v', r, per, ph);      // a winged pot in the way of a moving roof

  // ---------------------------------------------------------------- 3-2 the monorail (owner 2026-12-28: "the monorail moves and theres no ground, he has to
  // stay on monorail and dodges and kills enemies"). Three trains, each faster: 1 learns the ride (one winged pot, one barrier, one that climbs aboard), 2 loses
  // its rear carriages, 3 is the express. Stations with a checkpoint between them; the track ends in the air
  { const L = W3({ id: 2, name: 'MONORAIL, INSHALLAH', ar: 'مونوريل إن شاء الله', potMul: 1.5, w: 470, h: 24, teach: 'Stay on the roof of the train: there is no ground below', teachAr: 'خليك على سطح القطر: مفيش أرض تحت' });
    ground(L, 0, 469); rail(L, 34, 428);
    pot(L, 16); dome(L, 20); put(L, 11, 4, 'TKT'); stairs(L, 27, 7, 1); beamOn(L, 34, 52); pot(L, 41, BK); coins(L, 44, BK + 1, 4);
    // ride 1
    L.rides.push({ x: 46, cars: 2, go: 64, v: 72, riders: [[0, 9, 'pot'], [1, 7, 'pot']], boards: [[36, 6, 'pot'], [48, -6, 'pot']] });
    bob(L, 84, 2.6); coins(L, 88, 12, 3); barrier(L, 97); bob(L, 108, 2.4, 0.5); coins(L, 112, 12.5, 3); bob(L, 119, 2.4); L.ghost.push([53, 127]);
    beamOn(L, 128, 156); check(L, 143, BK); put(L, 147, BK + 4, 'M'); L.midPower = 147;
    // ride 2: the rear carriages come loose one after the other
    L.rides.push({ x: 150, cars: 3, go: 94, v: 86, loose: [[0, 24], [1, 62]], riders: [[0, 9, 'pot'], [1, 5, 'dome'], [1, 11, 'pot'], [2, 8, 'gas']], boards: [[36, 6, 'pot'], [47, -6, 'pot'], [72, 5, 'dome'], [80, -5, 'pot']] });
    bob(L, 206, 2.4); barrier(L, 216); bob(L, 227, 2.2, 0.5); coins(L, 231, 12.5, 3); barrier(L, 242); bob(L, 252, 2.2); bob(L, 257, 2.2, 0.5); barrier(L, 268); L.ghost.push([157, 278]);
    beamOn(L, 279, 304); check(L, 292, BK); pot(L, 300, BK);
    // ride 3: the express
    L.rides.push({ x: 298, cars: 2, go: 86, v: 112, riders: [[0, 8, 'dome'], [1, 6, 'pot']], boards: [[18, 6, 'pot'], [30, -6, 'pot'], [52, 6, 'dome'], [64, 6, 'pot']] });
    barrier(L, 338); barrier(L, 346); bob(L, 356, 2.2); bob(L, 361, 2.2, 0.5); barrier(L, 370); bob(L, 379, 2, 0.25); barrier(L, 387); bob(L, 396, 2); L.ghost.push([305, 400]);
    beamOn(L, 401, 415); L.ends.push(415); drop(L, 418, 6); drop(L, 422, 4); drop(L, 426, 2); coins(L, 419, 9); coins(L, 423, 7); coins(L, 427, 5);
    check(L, 432); pot(L, 441); pot(L, 444); put(L, 442, 4, 'TQT'); gap(L, 449, 452); coins(L, 449, 5, 4); gas(L, 458);
    pipe(L, 466, 2, true);
    for (let x = 39; x < 414; x += 15) L.pillars.push(x);
    L.tips = [{ x: 44, t: 'ride' }, { x: 76, t: 'low' }, { x: 152, t: 'loose' }];
    L.place = [[13, 'scoot'], [439.5, 'jeep'], [2, 's_build'], [7.5, 'ball'], [21.5, 's_tera'], [435.2, 'ball'], [453.5, 's_kafr'], [462, 'bed'], [413.6, 'mono_barr', BK]];
    bigCoin(L, [262, 14.3]);                                                    // over the second train: one well timed jump as it drives by
    put(L, 134, BK + 4, 'TQT'); put(L, 284, BK + 4, 'TQQT'); put(L, 294, BK + 4, 'TKT'); put(L, 405, BK + 4, 'QTQ');                      // the stations: boxes to breathe
    for (const x of [62, 72, 167, 178, 190, 312, 322, 332]) arc(L, x, x + 4, 12, 1.5);                       // coins to jump for from the moving roof
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 3-3 the compound's lagoon (owner: "a mix between a water level and a normal level").
  // One screen tall: the street in the middle, clear water below it. Falling in is safe. Planks over the water are the fast way, the water has the
  // coins; one wall reaches up out of the picture, so everybody has to dive once. The big coin lies in a cave under the street
  { const L = W3({ id: 3, name: 'THE CANAL', ar: 'ذا ترعة', look: 'dusk', potMul: 1.5, w: 228, h: 17, street: 9, teach: 'The lagoon is safe: fall in, swim, and jump out at the surface', teachAr: 'اللاجون أمان: انزل عوم براحتك، ونط من على وش المية' });
    ground(L, 0, 227); L.lags = [];
    const line = (x, y) => { if (L.grid[y][x]) L.grid[y][x] = 'Y'; };
    /** A lagoon: columns a to b, d tiles deep, lined with pale stone. */
    const lagoon = (a, b, d) => { for (let x = a; x <= b; x++) for (let y = L.GY; y < L.GY + d; y++) L.grid[y][x] = ''; for (let x = a - 1; x <= b + 1; x++) line(x, L.GY + d); for (let y = L.GY + 1; y < L.GY + d; y++) { line(a - 1, y); line(b + 1, y); } L.lags.push([a, b, d]); };
    const cave = (a, b, r0, d) => { for (let x = a; x <= b; x++) for (let y = L.GY + r0; y < L.GY + d; y++) L.grid[y][x] = ''; for (let x = a; x <= b + 1; x++) { line(x, L.GY + r0 - 1); line(x, L.GY + d); } for (let y = L.GY + r0; y < L.GY + d; y++) line(b + 1, y); L.lags.push([a, b, d, r0]); };
    const fish = (x, k, o) => (L.fishes = L.fishes || []).push(Object.assign({ tx: x, row: row(L, k), per: 5, ph: 0 }, o));
    const jelly = (x, k, dx = 0, ph = 0) => (L.jellies = L.jellies || []).push({ tx: x, row: row(L, k), dx, ph });
    const trail = (...q) => q.forEach(([x, k]) => coins(L, x, k));
    put(L, 13, 4, 'TKT'); pot(L, 19);
    L.tips = [{ x: 23, t: 'lag' }]; lagoon(26, 37, 3); trail([28, -1], [29, -2], [30, -2], [33, -2], [34, -2], [35, -1]);       // the first one: shallow, nothing in it
    pot(L, 43); dome(L, 47);
    lagoon(51, 77, 6);                                                          // planks above, one fish and two boxes below
    plat(L, 53, 1, 'wood_bridge'); plat(L, 59, 2, 'wood_lid'); plat(L, 64, 2, 'wood_bridge'); plat(L, 71, 1, 'wood_lid');
    put(L, 60, -2, 'YQYYQY'); fish(63, -4, { h: 6, per: 5 }); fish(74, -3, { v: 2, per: 4 }); trail([53, -2], [54, -3], [55, -4], [56, -5], [60, -5], [62, -5], [64, -5], [66, -5], [70, -4], [71, -3], [72, -2]); coins(L, 64, 5, 3); flyPot(L, 68, 3, 'v', 4, 2.4);
    cp(L, 81); put(L, 85, 4, 'TQT'); pot(L, 85); pot(L, 89);
    lagoon(94, 123, 6); plat(L, 97, 1, 'wood_bridge');                          // the dive: the 'No View Residence' wall goes from the sky down to three tiles above the bed
    for (let x = 106; x <= 109; x++) { for (let y = 0; y < L.GY + 3; y++) L.grid[y][x] = 'N'; }
    trail([101, -1], [102, -2], [103, -3], [104, -4], [106, -5], [108, -5], [110, -5], [111, -4], [112, -3]); jelly(115, -3); fish(103, -3, { v: 2, per: 4.4 }); fish(120, -3, { v: 2, per: 3.6 });
    cp(L, 127); put(L, 134, 4, 'M'); L.midPower = 134; pot(L, 138); pot(L, 144);
    lagoon(150, 187, 6);                                                        // the long one: falling planks above; below, two fish round a rock, a jellyfish and the cave
    drop(L, 152, 1); drop(L, 158, 2, 2); plat(L, 163, 2, 'wood_lid', { ax: 20, per: 3 }); drop(L, 169, 2); plat(L, 176, 1, 'wood_bridge'); plat(L, 182, 1, 'wood_lid');
    put(L, 160, -3, 'YYYYY'); fish(162, -3, { orbit: [4.5, 1.9], per: 6.5 }); fish(162, -3, { orbit: [4.5, 1.9], per: 6.5, ph: 0.5 }); coins(L, 160, -2, 5); coins(L, 153, -4, 4); jelly(173, -3, 1); fish(181, -3, { v: 2, per: 3.8 }); flyPot(L, 167, 4, 'v', 4, 2.2); flyPot(L, 180, 3, 'v', 4, 2.2, 0.5); coins(L, 176, -5, 5, 2); coins(L, 170, 5, 2);
    cave(188, 194, 3, 6); bigCoin(L, [193, -4.3], {});
    cp(L, 193); put(L, 198, 4, 'QTQ'); pot(L, 199); dome(L, 202); pot(L, 205);
    lagoon(208, 217, 4); plat(L, 212, 2, 'wood_lid'); coins(L, 210, -3, 6); fish(213, -2, { h: 5, per: 4 }); jelly(58, -2, 1); jelly(101, -3); jelly(111, -3, 0, 0.5); fish(156, -2, { h: 5, per: 4 }); jelly(168, -4, 1, 0.5); jelly(184, -2, 1); pot(L, 40); dome(L, 141); pot(L, 147); flyPot(L, 211, 4, 'v', 4, 2.2, 0.5); flyPot(L, 55, 4, 'v', 4, 2.4); flyPot(L, 99, 4, 'v', 4, 2.4); flyPot(L, 154, 5, 'v', 4, 2.2); flyPot(L, 216, 3, 'v', 2);
    pipe(L, 225, 2, true);
    L.ladders = [38, 78, 124, 188, 218]; L.plants = [31.5, 74, 95, 118, 155, 179]; L.sunk = [[55.5, -6], [181, -6]];
    L.place = [[44.3, 'scoot'], [2, 's_tera'], [9.9, 'flam'], [22.1, 'ball'], [39.6, 'booth'], [86.6, 'flam'], [90.4, 'bed'], [130, 'fount'], [140, 's_garg'], [189.8, 'flam'], [196.3, 'ball'], [219, 'cart'], [222, 'bed']];
    // --- full length: a second big lagoon with a sunken box row, then two walls to dive under one after the other
    { const s = grow(L, 112); cp(L, s + 3); put(L, s + 9, 4, 'TQT'); pot(L, s + 10); pot(L, s + 13);
      lagoon(s + 18, s + 45, 6); plat(L, s + 20, 1, 'wood_bridge'); drop(L, s + 25, 2); plat(L, s + 30, 2, 'wood_lid', { ax: 14, per: 3 }); plat(L, s + 35, 2, 'wood_bridge'); plat(L, s + 41, 1, 'wood_lid');
      put(L, s + 28, -3, 'YQYYQY'); fish(s + 31, -3, { orbit: [5, 1.9], per: 6.2 }); jelly(s + 22, -3, 0, 0.3); jelly(s + 41, -3, 1); coins(L, s + 28, -2, 6); coins(L, s + 21, -5, 4); coins(L, s + 28, -5, 6); trail([s + 37, -5], [s + 39, -4], [s + 41, -5], [s + 43, -3]);
      flyPot(L, s + 33, 5, 'v', 3, 2.2); arc(L, s + 25, s + 27, 4, 0.5); coins(L, s + 35, 4, 3);
      pot(L, s + 50); dome(L, s + 56); put(L, s + 60, 4, 'TQT'); cp(L, s + 64);
      lagoon(s + 69, s + 95, 6); plat(L, s + 71, 1, 'wood_bridge'); plat(L, s + 91, 1, 'wood_lid');
      for (const w of [s + 77, s + 86]) for (let x = w; x < w + 4; x++) for (let y = 0; y < L.GY + 3; y++) L.grid[y][x] = 'N';
      trail([s + 73, -1], [s + 74, -3], [s + 76, -5], [s + 78, -5], [s + 80, -5], [s + 82, -3], [s + 83, -2], [s + 84, -4], [s + 86, -5], [s + 88, -5], [s + 90, -4], [s + 92, -2]);
      fish(s + 82, -3, { v: 2, per: 4 }); jelly(s + 93, -4, 0, 0.5);
      dome(L, s + 101); pot(L, s + 105); pipe(L, s + 112, 2, true);
      L.ladders.push(s + 46, s + 96); L.plants.push(s + 23, s + 39, s + 73.5, s + 93.5); L.sunk.push([s + 37, -6]);
      L.place.push([200.5, 'scoot'], [281, 'jeep'], [s + 5.6, 'fount'], [s + 14.6, 'ball'], [s + 47.1, 'bed'], [s + 52, 'fount'], [s + 65.6, 'ball'], [s + 97.6, 'flam'], [s + 106.7, 'bed']); }
    LEVELS.push(L); }

  /** A copy of a finished World 2 level that can be changed on its own. */
  const copy = v => v instanceof Set ? new Set(v) : Array.isArray(v) ? v.map(copy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, copy(q)])) : v;
  const from2 = (id, o) => { const L = Object.assign(copy(window.WORLD2.LEVELS[id - 1]), { world: 3 }, o); delete L.tips; delete L.sign; return L; };
  /** A hall or a sewer of World 3: World 2's level gives the theme's settings, the map is new up to column 'upto'. */
  const fresh = (id, w, o, upto, more = 0) => { const L = from2(id, o); if (more) widen(L, upto, more); const end = (upto || w) + more; if (!upto) { L.w = w; for (let y = 0; y < L.h; y++) L.grid[y] = Array(w).fill(''); L.goal = null; }
    for (let x = 0; x < end; x++) for (let y = 0; y < L.h; y++) L.grid[y][x] = y < L.ceil ? 'c' : y === L.GY ? 'G' : y > L.GY ? 'F' : '';
    for (const k of ['plats', 'springs', 'pots', 'coins']) L[k] = L[k].filter(q => q.tx >= end); L.cps = L.cps.filter(x => x >= end); L.slick = new Set(); L.decor = [];
    for (const k of ['jets', 'hops', 'slams', 'firebars', 'chandAt', 'braziers']) L[k] = []; for (const k of ['soda', 'fes', 'big', 'midPower', 'midKind', 'longAt', 'longN']) delete L[k]; return L; };

  // ---------------------------------------------------------------- 3-4 the wedding hall: every trap of the halls, first one at a time, then in pairs
  { const L = fresh(4, 262, { name: 'A BRIDE FROM TAGAMO3', ar: 'عروسة من التجمع', potMul: 1.55, teach: 'Falling planks, stoves in pairs, pots from the ceiling', teachAr: 'ألواح بتقع، بوتاجازات مع بعض، وحلل من السقف' });
    put(L, 10, 4, 'TQT'); pot(L, 16); dome(L, 20); L.jets.push([27, 0]);
    gap(L, 33, 37); coins(L, 33, 5, 5); firebar(L, 42, 6); pot(L, 40); pot(L, 45); cp(L, 49);
    gap(L, 54, 68); plat(L, 55, 2, 'wood_bridge', { ax: 20, per: 2.8 }); plat(L, 60, 3, 'wood_lid'); plat(L, 64, 2, 'wood_bridge', { ax: 20, per: 2.6 }); L.hops.push([59, 0], [63, 0.5]); coins(L, 60, 6, 2);
    cp(L, 73); L.slams.push(82); L.jets.push([88, 0], [92, 0.5]); put(L, 96, 4, 'KTQ'); pot(L, 97);
    gap(L, 102, 109); put(L, 102, 0, 'CCCCCCCC'); flyPot(L, 106, 3, 'v', 4, 2.4);
    firebar(L, 115, 6); firebar(L, 121, 6, 5, -1, 1.5); pot(L, 118); put(L, 127, 4, 'M'); L.midPower = 127; cp(L, 131);
    gap(L, 136, 151); drop(L, 137, 2); plat(L, 142, 3, 'wood_lid', { ax: 16, per: 2.6 }); drop(L, 147, 2); L.hops.push([141, 0], [146, 0.4]); coins(L, 142, 6, 2);
    pot(L, 157); dome(L, 160); pot(L, 167); L.chandAt.push(24, 176); 
    stairs(L, 181, 4, 1); gap(L, 185, 188); stairs(L, 189, 4, -1); flyPot(L, 186, 6, 'v', 4, 2.2); cp(L, 197);
    gap(L, 202, 215); plat(L, 203, 2, 'wood_bridge', { ax: 8, ay: 12, per: 3, circle: true }); drop(L, 208, 2); plat(L, 212, 2, 'wood_bridge', { ax: 8, ay: 12, per: 3, ph: 1.5, circle: true }); L.hops.push([211, 0.7]);
    L.jets.push([221, 0], [225, 0.5]); L.slams.push(231); pot(L, 228); dome(L, 234); gap(L, 239, 242); flyPot(L, 240, 4, 'v', 4, 2.2, 0.5);
    stairs(L, 246, 3, 1); pipe(L, 255, 2, true);
    bigCoin(L, [111, 11.1], { ledges: [[106, 5], [110, 8]] });
    pot(L, 100); dome(L, 193);
    // --- full length: turning planks over the honey, two fire wheels with a pot between them, a row of three stoves
    { const s = grow(L, 100); cp(L, s + 3); L.slams.push(s + 11); put(L, s + 14, 4, 'TQTQT'); pot(L, s + 15); pot(L, s + 18);
      gap(L, s + 24, s + 38); plat(L, s + 25, 2, 'wood_bridge', { ax: 10, ay: 12, per: 3, circle: true }); drop(L, s + 30, 3); plat(L, s + 35, 2, 'wood_lid', { ax: 12, per: 2.6 }); L.hops.push([s + 29, 0], [s + 33, 0.5]); arc(L, s + 25, s + 37, 5, 2);
      cp(L, s + 43); firebar(L, s + 49, 6); pot(L, s + 52); firebar(L, s + 56, 6, 5, -1, 1.5); put(L, s + 60, 4, 'KTQ');
      L.jets.push([s + 65, 0], [s + 69, 0.33], [s + 73, 0.66]); coins(L, s + 66, 3, 2); coins(L, s + 70, 3, 2); gap(L, s + 78, s + 85); put(L, s + 78, 0, 'CCCCCCCC'); flyPot(L, s + 82, 3, 'v', 4, 2.4); arc(L, s + 78, s + 85, 3, 1.5);
      dome(L, s + 89); pot(L, s + 92); pipe(L, s + 100, 2, true); }
    arc(L, 55, 66, 5, 2); arc(L, 102, 109, 3, 1.5); arc(L, 185, 188, 6, 1); arc(L, 203, 214, 5, 2); coins(L, 18, 2, 4); put(L, 162, 4, 'TQT'); arc(L, 239, 242, 4, 1);
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 3-5 the big street by day: the compound, a short ride through two barriers, the compound
  { const L = W3({ id: 5, name: '90TH STREET', ar: 'شارع التسعين', potMul: 1.6, w: 248, h: 24, teach: 'The street and the monorail together', teachAr: 'الشارع والمونوريل مع بعض' });
    ground(L, 0, 247); rail(L, 90, 180);
    dome(L, 14); pot(L, 18); pot(L, 21); put(L, 23, 4, 'TKT'); gap(L, 29, 33); flyPot(L, 31, 4, 'v', 4, 2.2); pipe(L, 38, 3); pot(L, 44); gas(L, 50);
    gap(L, 57, 64); drop(L, 59, 2); flyPot(L, 63, 4, 'v', 4, 2.2, 0.5); check(L, 68); put(L, 72, 4, 'TQTQT'); pot(L, 74); dome(L, 77); stairs(L, 83, 7, 1);
    beamOn(L, 90, 106); pot(L, 95, BK); pot(L, 98, BK); check(L, 100, BK); 
    L.rides.push({ x: 100, cars: 2, go: 46, v: 92, loose: [[0, 34]], riders: [[0, 8, 'pot'], [1, 6, 'dome']], boards: [[14, 6, 'pot'], [26, -6, 'pot']] });
    bob(L, 136, 2.2); barrier(L, 143); bob(L, 150, 2.4, 0.5); barrier(L, 155); L.ghost.push([107, 164]); beamOn(L, 165, 180); L.ends.push(180);
    check(L, 186); put(L, 191, 4, 'M'); L.midPower = 191; pot(L, 195); gas(L, 200); gap(L, 206, 213); plat(L, 208, 2, 'wood_lid', { ax: 24, per: 2.6 }); flyPot(L, 211, 5, 'v', 4, 2.2); pot(L, 219); dome(L, 222); pot(L, 225); gap(L, 229, 233); coins(L, 229, 5, 5); flyPot(L, 231, 4, 'v', 4, 2);
    pipe(L, 242, 2, true);
    for (const x of [94, 109, 124, 139, 154, 169]) L.pillars.push(x);
    L.place = [[14.6, 'jeep'], [51.3, 'scoot'], [2, 's_pay'], [9.7, 'ball'], [25.4, 'flam'], [34.5, 'bed'], [46, 's_view'], [79, 'ball'], [183.7, 'ball'], [188.7, 'fount'], [196.2, 's_kids'], [203.4, 'ball'], [215, 'booth'], [226.2, 'bed'], [236, 'cart']];
    bigCoin(L, [148, 14.3]);
    pot(L, 26); pot(L, 36); wet(L, 52, 56); bob(L, 128, 2.2, 0.3); pot(L, 236); pot(L, 204); flyPot(L, 60, 6, 'h', 4, 2.6);
    // --- full length: a dome between two pipes (it comes back!), a terrace with a high and a low road, the last wide pool
    { const s = grow(L, 132); check(L, s + 3); pot(L, s + 10); pot(L, s + 13);
      gap(L, s + 18, s + 25); plat(L, s + 19, 2, 'wood_lid', { ay: 14, per: 2.6 }); drop(L, s + 23, 2, 2); flyPot(L, s + 22, 6, 'v', 4, 2.2); arc(L, s + 18, s + 25, 5, 1.5);
      pipe(L, s + 31, 2); dome(L, s + 36); put(L, s + 40, 4, 'TKT'); pot(L, s + 40); pot(L, s + 43); pipe(L, s + 48, 3); check(L, s + 54);
      wet(L, s + 59, s + 63); gap(L, s + 64, s + 67); flyPot(L, s + 66, 4, 'h', 5, 2.6); arc(L, s + 64, s + 67, 4, 1);
      stairs(L, s + 72, 4, 1); put(L, s + 76, 4, 'XXXXXXXXXX'); pot(L, s + 79, 4); L.pots.push({ tx: s + 83, row: row(L, 4) - 1, gas: true }); coins(L, s + 77, 6, 8); pot(L, s + 80); pot(L, s + 84); coins(L, s + 77, 1, 8);
      gap(L, s + 90, s + 97); drop(L, s + 91, 2); drop(L, s + 95, 3, 2); flyPot(L, s + 94, 6, 'v', 4, 2.2, 0.5); arc(L, s + 90, s + 97, 5, 1.5); check(L, s + 101);
      spring(L, s + 107); put(L, s + 109, 8, 'TQTTQT'); coins(L, s + 109, 9, 6); gas(L, s + 113); pot(L, s + 117); gap(L, s + 121, s + 124); arc(L, s + 121, s + 124, 4, 1); pipe(L, s + 132, 2, true);
      L.place.push([219.8, 'scoot'], [284.3, 'scoot'], [320.5, 'jeep'], [s + 5.6, 'fount'], [s + 14.4, 'flam'], [s + 27, 'ball'], [s + 37.6, 's_grass'], [s + 56.3, 'ball'], [s + 68.9, 'flam'], [s + 87, 'ball'], [s + 103.2, 'fount'], [s + 114, 's_build'], [s + 126.4, 'bed']); }
    arc(L, 29, 33, 4, 1.5); coins(L, 110, 12, 4); coins(L, 120, 12, 4); put(L, 217, 4, 'TQT');
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 3-6 the five star sewer: crumbling floors, wet runs that end in holes
  { const L = fresh(6, 270, { name: 'FIVE STAR SEWER', ar: 'مجاري خمس نجوم', potMul: 1.6, teach: 'The floor crumbles: never stand still', teachAr: 'الأرض بتقع: ماتقفش مكانك' });
    wet(L, 14, 18); pot(L, 21); dome(L, 24); gap(L, 28, 36); put(L, 28, 0, 'CCCCCCCCC'); flyPot(L, 33, 3, 'v', 3, 2.2);
    pot(L, 41); pot(L, 44); wet(L, 47, 51); gap(L, 52, 56); put(L, 60, 1, 'X'); put(L, 61, 1, 'X'); put(L, 61, 2, 'X'); gap(L, 62, 65); cp(L, 70);
    gap(L, 75, 90); put(L, 75, 0, 'CCC'); drop(L, 80, 2, 2); put(L, 84, 2, 'CC'); put(L, 88, 1, 'CC'); flyPot(L, 83, 5, 'v', 3, 2.2, 0.5);
    put(L, 95, 4, 'TKQT'); pot(L, 96); pot(L, 99); dome(L, 103); wet(L, 108, 115); gap(L, 116, 120); put(L, 117, 1, 'CC');
    cp(L, 125); put(L, 131, 4, 'M'); L.midPower = 131; gap(L, 137, 151); plat(L, 138, 2, 'wood_lid', { ay: 16, per: 2.4 }); put(L, 142, 3, 'CC'); drop(L, 146, 2, 2); put(L, 150, 1, 'CC');
    pot(L, 157); gas(L, 163); pot(L, 169); pot(L, 172); cp(L, 178);
    put(L, 184, 3, 'CC'); put(L, 187, 6, 'CC'); put(L, 190, 9, 'TTTTT'); coins(L, 190, 10, 5); pot(L, 188); pot(L, 192);
    gap(L, 198, 212); drop(L, 199, 2, 2); plat(L, 203, 3, 'wood_lid', { ax: 14, ay: 10, per: 2.4, circle: true }); put(L, 207, 2, 'CC'); put(L, 210, 1, 'CC'); flyPot(L, 206, 6, 'v', 3, 2);
    wet(L, 218, 224); gap(L, 225, 229); cp(L, 234); pot(L, 241); dome(L, 244); gap(L, 248, 252); put(L, 248, 1, 'CCC'); flyPot(L, 251, 4, 'v', 3, 1.9);
    pipe(L, 262, 2, true);
    bigCoin(L, [196, 11.1], {});
    pot(L, 106); flyPot(L, 54, 3, 'v', 3, 2.1); pot(L, 134); flyPot(L, 143, 6, 'v', 3, 2); pot(L, 175); pot(L, 216); flyPot(L, 227, 3, 'v', 3, 2, 0.5); dome(L, 256); pot(L, 49); flyPot(L, 213, 5, 'v', 3, 2);
    // --- full length: pillars that crumble, a climb to a hidden shelf, a last slide with a crumbling bridge
    { const s = grow(L, 122); cp(L, s + 3); put(L, s + 9, 4, 'TQQT'); pot(L, s + 10); pot(L, s + 13); dome(L, s + 17);
      wet(L, s + 21, s + 26); gap(L, s + 27, s + 35); put(L, s + 27, 0, 'CCCCCCCCC'); flyPot(L, s + 31, 3, 'v', 3, 2.2); arc(L, s + 27, s + 35, 3, 1.5);
      pot(L, s + 40); gas(L, s + 45); cp(L, s + 50);
      gap(L, s + 55, s + 69); plat(L, s + 56, 2, 'wood_lid', { ay: 14, per: 2.4 }); put(L, s + 60, 3, 'CC'); put(L, s + 64, 4, 'CC'); drop(L, s + 67, 2, 2); arc(L, s + 56, s + 68, 5, 2); flyPot(L, s + 63, 7, 'v', 3, 2.2);
      put(L, s + 74, 3, 'CC'); put(L, s + 77, 6, 'CC'); put(L, s + 80, 9, 'TTQTTT'); coins(L, s + 80, 10, 6); pot(L, s + 78); pot(L, s + 82); dome(L, s + 86);
      cp(L, s + 91); wet(L, s + 95, s + 99); gap(L, s + 100, s + 104); put(L, s + 101, 1, 'CCC'); flyPot(L, s + 104, 4, 'v', 3, 2); coins(L, s + 101, 3, 3); pot(L, s + 109); pot(L, s + 113); pipe(L, s + 122, 2, true); }
    arc(L, 28, 36, 3, 1.5); arc(L, 52, 56, 3, 1.5); arc(L, 62, 65, 4, 1); arc(L, 76, 88, 5, 1.5); arc(L, 116, 120, 3, 1.5); arc(L, 225, 229, 3, 1.5); put(L, 158, 4, 'TQT'); put(L, 240, 4, 'QTQ'); put(L, 336, 7, 'Q'); L.soda = { x: 336, k: 7, dir: 1 };   // over the first crumbling step
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 3-7 the big street at night: a gas cylinder on the roof of the parked train, then planks that fall
  { const L = W3({ id: 7, name: '90TH STREET AT NIGHT', ar: 'التسعين بالليل', look: 'night', potMul: 1.65, w: 252, h: 24, teach: 'The same street after dark', teachAr: 'نفس الشارع بس بالليل' });
    ground(L, 0, 251); rail(L, 96, 192);
    put(L, 10, 4, 'TQT'); pot(L, 16); gas(L, 22); dome(L, 27); gap(L, 32, 40); drop(L, 33, 2); drop(L, 37, 3, 2); flyPot(L, 36, 6, 'v', 4, 2.2); put(L, 44, 4, 'TKQTT'); pot(L, 45); pot(L, 48); pot(L, 51); check(L, 56);
    pipe(L, 61, 3); gas(L, 69); gap(L, 74, 82); drop(L, 77, 2); flyPot(L, 81, 5, 'v', 4, 2); pot(L, 85); stairs(L, 89, 7, 1);
    beamOn(L, 96, 108); pot(L, 102, BK); pot(L, 105, BK); L.ends.push(108); drop(L, 110, BK); flyPot(L, 112, BK + 3, 'v', 4, 2.2); beamOn(L, 115, 153); check(L, 117, BK); L.trains.push({ x: 121 });
    pot(L, 128, ROOF); L.pots.push({ tx: 137, row: row(L, ROOF) - 1, gas: true }); dome(L, 142, ROOF); bob(L, 133, 2.2, 0, 12); coins(L, 128, BK + 4, 6); pot(L, 132, BK); pot(L, 140, BK);
    put(L, 151, BK + 4, 'M'); L.midPower = 151; L.ends.push(153); plat(L, 156, BK, 'wood_lid', { ay: 24, per: 2.4 }); drop(L, 160, 8, 2); beamOn(L, 165, 181); pot(L, 171, BK); L.pots.push({ tx: 175, row: row(L, BK) - 1, gas: true }); flyPot(L, 163, BK + 4, 'v', 4, 2); L.ends.push(181);
    drop(L, 184, 5); drop(L, 189, 3); flyPot(L, 188, 7, 'v', 4, 2.2); check(L, 197);
    put(L, 203, 4, 'TQTQT'); pot(L, 206); pot(L, 209); gas(L, 214); gap(L, 220, 228); plat(L, 221, 2, 'wood_lid', { ay: 16, per: 2.2 }); drop(L, 225, 3, 2); dome(L, 231); gap(L, 236, 243); drop(L, 238, 2); flyPot(L, 242, 5, 'v', 4, 2); pipe(L, 247, 2, true);
    for (const x of [100, 119, 134, 149, 168, 178]) L.pillars.push(x);
    L.place = [[21.9, 'jeep'], [45, 'scoot'], [2, 's_garg'], [13.8, 'flam'], [18, 'fount'], [29, 'cart'], [41.4, 'ball'], [51.4, 'cart'], [66.2, 's_grass'], [87.2, 'ball'], [194.7, 'ball'], [199.4, 'flam'], [210.4, 's_view'], [217.2, 'fount'], [229.6, 'bed'], [233.4, 'ball']];
    bigCoin(L, [145, 14.1], { ledges: [[144, 13]] });
    dome(L, 59); flyPot(L, 34, 5, 'v', 4, 2.2, 0.5); pot(L, 99, BK); bob(L, 146, 2.2, 0.5, 12); flyPot(L, 158, BK + 4, 'v', 5, 2.2); flyPot(L, 192, 6, 'v', 4, 2.2, 0.5); flyPot(L, 222, 5, 'v', 4, 2.2); dome(L, 212); flyPot(L, 75, 5, 'v', 4, 2.2, 0.4); flyPot(L, 226, 6, 'v', 4, 2, 0.5);
    // --- full length: thrower on open ground, two pipes with a dome and a thrower between them, the longest row of planks, a last high road
    { const s = grow(L, 150); check(L, s + 3); put(L, s + 8, 4, 'Q'); pot(L, s + 10); pot(L, s + 13); pot(L, s + 16); gas(L, s + 21);
      gap(L, s + 26, s + 34); drop(L, s + 27, 2); drop(L, s + 31, 3, 2); flyPot(L, s + 30, 6, 'v', 4, 2.2); arc(L, s + 26, s + 34, 5, 1.5);
      put(L, s + 40, 4, 'TTKTT'); dome(L, s + 41); pot(L, s + 44); check(L, s + 50); pipe(L, s + 55, 3); dome(L, s + 60); gas(L, s + 65); pot(L, s + 68); pipe(L, s + 72, 3);
      gap(L, s + 78, s + 92); plat(L, s + 79, 2, 'wood_lid', { ax: 12, per: 2.6 }); drop(L, s + 83, 3); plat(L, s + 88, 2, 'wood_bridge', { ay: 16, per: 2.6 }); flyPot(L, s + 86, 7, 'v', 4, 2.2); arc(L, s + 79, s + 91, 5, 2); check(L, s + 97);
      wet(L, s + 101, s + 106); gap(L, s + 107, s + 111); flyPot(L, s + 109, 4, 'v', 4, 2.1); arc(L, s + 107, s + 111, 4, 1); pot(L, s + 116); pot(L, s + 119);
      spring(L, s + 123); put(L, s + 125, 8, 'TQTQT'); coins(L, s + 125, 9, 5); gas(L, s + 129); stairs(L, s + 134, 5, 1); gap(L, s + 139, s + 141); arc(L, s + 139, s + 141, 7, 1); pipe(L, s + 150, 2, true);
      L.place.push([204, 'scoot'], [256.4, 'jeep'], [313.5, 'scoot'], [s + 5.4, 'cart'], [s + 17.6, 'flam'], [s + 36.2, 'fount'], [s + 45.4, 'ball'], [s + 60.4, 's_pay'], [s + 75.3, 'flam'], [s + 94, 'ball'], [s + 112.6, 'cart'], [s + 117, 'fount'], [s + 131, 'ball'], [s + 143.5, 'bed']); }
    arc(L, 110, 113, BK + 3, 1); arc(L, 156, 164, BK + 4, 1); arc(L, 184, 191, 7, 0.5); coins(L, 167, BK + 2, 6); L.fes = 255;
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 3-8 the VIP sewer: the gauntlet, in the dark
  { const L = fresh(8, 296, { name: 'VIP SEWER', ar: 'مجاري VIP', potMul: 1.7, teach: 'Everything together, in the dark', teachAr: 'كله مع بعض، في الضلمة' });
    dome(L, 16); wet(L, 18, 23); gap(L, 27, 35); put(L, 28, 1, 'CC'); put(L, 31, 2, 'CC'); put(L, 34, 1, 'CC'); flyPot(L, 32, 6, 'v', 3, 2); put(L, 41, 4, 'TQT'); pot(L, 40); pot(L, 43); pot(L, 46); cp(L, 50);
    gap(L, 55, 70); drop(L, 56, 2); plat(L, 61, 3, 'wood_lid', { ax: 16, ay: 12, per: 2.2, circle: true }); drop(L, 65, 2, 2); put(L, 69, 1, 'CC'); flyPot(L, 64, 6, 'v', 3, 2);
    gas(L, 77); put(L, 83, 4, 'TQT'); pot(L, 84); dome(L, 87); wet(L, 90, 97); gap(L, 98, 102); flyPot(L, 100, 3, 'v', 3, 1.9); cp(L, 107);
    gap(L, 112, 126); put(L, 112, 1, 'CC'); put(L, 116, 3, 'CC'); put(L, 120, 5, 'CC'); put(L, 124, 3, 'CC'); flyPot(L, 119, 8, 'v', 3, 2, 0.5);
    pot(L, 131); pot(L, 134); gas(L, 140); put(L, 146, 4, 'KTQ'); pot(L, 147); cp(L, 152); put(L, 158, 4, 'M'); L.midPower = 158;
    gap(L, 164, 181); plat(L, 165, 2, 'wood_lid', { ay: 16, per: 2.2 }); drop(L, 169, 3, 2); plat(L, 173, 2, 'wood_lid', { ax: 16, per: 2.2 }); drop(L, 178, 2, 2); flyPot(L, 172, 6, 'v', 3, 1.9);
    wet(L, 186, 193); pot(L, 189); gap(L, 194, 198); cp(L, 203); pot(L, 210); pot(L, 213); pot(L, 216); dome(L, 219);
    put(L, 223, 3, 'CC'); put(L, 226, 6, 'CC'); put(L, 229, 9, 'TTTT'); coins(L, 229, 10, 4);
    gap(L, 236, 251); put(L, 236, 0, 'CCC'); drop(L, 241, 2, 2); put(L, 245, 3, 'CC'); plat(L, 248, 2, 'wood_lid', { ay: 14, per: 2 }); flyPot(L, 244, 6, 'v', 3, 1.9); flyPot(L, 251, 5, 'v', 3, 2, 0.5);
    cp(L, 256); gas(L, 265); gap(L, 271, 275); flyPot(L, 273, 3, 'v', 3, 1.8); pot(L, 280); stairs(L, 283, 3, 1); pipe(L, 292, 2, true);
    bigCoin(L, [234, 11.1], {});
    pot(L, 23); pot(L, 74); pot(L, 105); dome(L, 137); flyPot(L, 196, 4, 'h', 5, 2.4); pot(L, 268); wet(L, 266, 270); pot(L, 161); flyPot(L, 180, 5, 'v', 3, 2, 0.4); pot(L, 254); flyPot(L, 113, 4, 'v', 3, 2);
    // --- full length: everything once more, the pieces in new pairs
    { const s = grow(L, 126); cp(L, s + 3); put(L, s + 10, 4, 'TKT'); pot(L, s + 11); dome(L, s + 15); gas(L, s + 20);
      gap(L, s + 25, s + 40); drop(L, s + 26, 2); plat(L, s + 31, 3, 'wood_lid', { ax: 12, ay: 10, per: 2.6, circle: true }); put(L, s + 35, 2, 'CC'); plat(L, s + 39, 2, 'wood_lid', { ay: 12, per: 2.4 }); flyPot(L, s + 33, 7, 'v', 3, 2.1); arc(L, s + 26, s + 39, 5, 2);
      cp(L, s + 46); wet(L, s + 50, s + 57); pot(L, s + 53); gap(L, s + 58, s + 62); put(L, s + 59, 1, 'CC'); arc(L, s + 58, s + 62, 3, 1.5); pot(L, s + 67);
      spring(L, s + 70); put(L, s + 72, 8, 'TTTQT'); coins(L, s + 72, 9, 5); put(L, s + 78, 5, 'CC'); put(L, s + 81, 3, 'CC'); pot(L, s + 76); pot(L, s + 80);   // the other way round: up with the trampoline, down over the steps dome(L, s + 84); cp(L, s + 89);
      gap(L, s + 94, s + 108); put(L, s + 94, 0, 'CCC'); drop(L, s + 99, 2, 2); put(L, s + 103, 3, 'CC'); plat(L, s + 107, 2, 'wood_lid', { ay: 12, per: 2.2 }); flyPot(L, s + 102, 6, 'v', 3, 2); flyPot(L, s + 109, 6, 'v', 3, 2.1, 0.5);
      pot(L, s + 114); stairs(L, s + 117, 3, 1); pipe(L, s + 126, 2, true); }
    arc(L, 27, 35, 3, 1.5); arc(L, 98, 102, 3, 1.5); arc(L, 112, 125, 6, 2); arc(L, 194, 198, 3, 1.5); arc(L, 271, 275, 3, 1.5); put(L, 132, 4, 'TQT'); put(L, 211, 4, 'QTTQ'); put(L, 373, 7, 'Q'); L.soda = { x: 373, k: 7, dir: 1 };
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 3-9 the bride's palace: the hardest hall, then the QR manager: short laser rays that bounce, and laser waves where he lands
  { const L = fresh(9, 198, { name: 'PALACE OF THE BRIDE', ar: 'قصر العروسة', potMul: 1.7, bossMul: 1 }, 160, 96); L.boss.kind = 'qr';
    put(L, 10, 4, 'TQT'); L.jets.push([16, 0], [20, 0.5]); pot(L, 24); gap(L, 29, 37); put(L, 29, 0, 'CCCCCCCCC'); flyPot(L, 33, 4, 'v', 4, 2); L.hops.push([35, 0.3]);
    firebar(L, 43, 6); firebar(L, 48, 6, 5, -1, 1); pot(L, 45); L.slams.push(53); cp(L, 58);
    gap(L, 63, 79); drop(L, 64, 2); plat(L, 69, 3, 'wood_lid', { ax: 14, ay: 14, per: 2.4, circle: true }); drop(L, 73, 2); put(L, 78, 1, 'CC'); L.hops.push([68, 0], [72, 0.5], [77, 0.25]); flyPot(L, 71, 7, 'v', 4, 2.2);
    put(L, 84, 4, 'QTQ'); pot(L, 85); dome(L, 88); pot(L, 94); L.jets.push([100, 0], [104, 0.33], [108, 0.66]); cp(L, 112); put(L, 117, 4, 'M'); L.midPower = 117;
    gap(L, 122, 135); plat(L, 123, 2, 'wood_bridge', { ay: 12, per: 2.6 }); drop(L, 128, 2); plat(L, 132, 2, 'wood_bridge', { ay: 12, per: 2.6, ph: 1.3 });
    firebar(L, 141, 6, 5, 1, 0.6); pot(L, 143); L.slams.push(147); cp(L, 152);
    // his room has moving cakes (owner): two glide sideways against each other, the one between them goes up and down
    const hall = L.plats.filter(p => p.tx > L.arena.gateX); hall.forEach((p, i) => Object.assign(p, { ax: 36, per: 3.8, ph: i * 1.9 })); plat(L, Math.round((hall[0].tx + hall[1].tx) / 2), 6, 'wood_lid', { ay: 22, per: 3.2 });
    bigCoin(L, [76, 9.6]);
    pot(L, 26); pot(L, 40); dome(L, 97); flyPot(L, 131, 7, 'v', 4, 2.4); pot(L, 149);
    // --- full length (as long as 1-9): the last corridor of the palace, every trap in new pairs
    { const s = 160; L.slams.push(s + 5); put(L, s + 1, 4, 'TQT'); pot(L, s + 9);
      gap(L, s + 14, s + 28); plat(L, s + 15, 2, 'wood_bridge', { ax: 12, per: 2.8 }); drop(L, s + 20, 3, 2); plat(L, s + 24, 2, 'wood_bridge', { ax: 8, ay: 12, per: 3, circle: true }); L.hops.push([s + 19, 0], [s + 23, 0.5]); arc(L, s + 15, s + 27, 5, 2);
      cp(L, s + 33); firebar(L, s + 39, 6); dome(L, s + 42); firebar(L, s + 45, 6, 5, -1, 1.5); put(L, s + 49, 4, 'TQT'); dome(L, s + 53); L.jets.push([s + 58, 0], [s + 62, 0.33], [s + 66, 0.66]); coins(L, s + 59, 3, 2); coins(L, s + 63, 3, 2);
      cp(L, s + 71); gap(L, s + 75, s + 82); put(L, s + 75, 0, 'CCCCCCCC'); flyPot(L, s + 79, 3, 'v', 4, 2.2); arc(L, s + 75, s + 82, 3, 1.5); L.slams.push(s + 87); cp(L, s + 91); put(L, s + 95, 4, 'K'); }
    arc(L, 29, 37, 3, 1.5); arc(L, 64, 78, 5, 2); arc(L, 123, 134, 5, 2); coins(L, 101, 3, 2); coins(L, 105, 3, 2); put(L, 147, 4, 'TQT');
    LEVELS.push(L); }

  for (const L of LEVELS) if (L.soda && L.grid[row(L, L.soda.k)][L.soda.x] !== 'Q') throw Error('soda box 3-' + L.id);
  for (const L of LEVELS) { pickPower(L); busRoom(L); if (L.theme !== 'bride') L.sign = 'w3/pole_' + L.id; L.cps.sort((a, b) => a - b); }
  window.WORLD3 = { LEVELS };
  // the big boards (critic, P7.1): never over the painted "قريباً" shop behind them, and no enemy starts in front of the words. [level, board, where it stood, where it stands now, small props that make room]
  for (const [id, k, from, to, ...gone] of [[1, 's_pay', 27, 33, 'bed'], [1, 's_grass', 67.5, 67], [1, 's_kids', 116, 127, 'ball'], [1, 's_view', 152.5, 246, 'bed'], [1, 's_garg', 201, 152.5], [1, 's_build', 273.6, 301.1, 'ball'], [2, 's_kafr', 453.5, 461, 'bed'], [3, 's_garg', 140],
    [5, 's_view', 46, 53, 'scoot'], [5, 's_kids', 196.2, 238.2, 'cart'], [5, 's_grass', 279.6, 269.6, 'ball'], [5, 's_build', 356, 367, 'bed'], [7, 's_grass', 66.2, 63.7], [7, 's_view', 210.4, 244.4], [7, 's_pay', 307.4, 346.4]]) {
    const L = window.WORLD3.LEVELS[id - 1], p = L.place.find(q => q[1] === k && Math.abs(q[0] - from) < 0.2); if (!p) throw Error('levels4 3-' + id + ': no board ' + k + ' at ' + from);
    if (to === undefined) { L.place.splice(L.place.indexOf(p), 1); continue; } p[0] = to; for (const g of gone) { const j = L.place.findIndex(q => q[1] === g && Math.abs(q[0] - to) < 6); if (j < 0) throw Error('levels4 3-' + id + ': no ' + g + ' near ' + to); L.place.splice(j, 1); } }
})();
