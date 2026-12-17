// PROTOTYPE - NOT FOR PRODUCTION
// World 1 levels, sized to the owner's desktop adaptation guide (2026-12-15):
//   lengths  intro 100-140, standard 180-240, boss 100-160 tiles; heights street 18-22, rooftops 24-32 (here a
//   tower), sewers 20-28, castle/boss 22-28 tiles. Each level is a run of encounter zones
//   (intro -> obstacles -> enemies -> platforming -> harder -> secret/reward -> final) with upper routes.
// Units are tiles (16 px). Rows count down from the top; the ground's top row is L.GY = h - 2.
// Authoring uses HEIGHT ABOVE THE GROUND (k): k = 0 is the ground row itself, k = 1 the first cell above it.
// Reach (config.js, measured by T.measureJump): short hop 2, standing jump 4, running jump 5 tiles high;
//   walk jump ~6.5 tiles across, sprint jump ~10. Critical-path gaps: small 2-3, medium 4-5, hard 6-7 (with a runway).
// Every level opens with a koshary ? block ('K') near the start: it makes small Hamo big.
// Mid-level power-up block ('M', owner 2026-12-16): small Hamo gets koshary from it, big Hamo gets the galabeya cape.
// It is placed automatically near the middle of each level, 4 up over flat, clear ground (see midPower).
// Owner 2026-12-17: the power is PRE-DECIDED per level by what comes after the block: before a big wave of enemies (or
// the boss) big Hamo gets the cigarette pack (fireballs); before jumps and platform hazards he gets the galabeya (glide).
// The box gives that power even when Hamo is small (owner 2026-12-17: no koshary from it); the pickup makes him big too.
// A hit takes either power away and makes him small. See pickPower.
//
// Grid tiles: G ground top, F ground fill, T brick, X block, Q question block (coin), K question block (koshary),
//   U used block, C crumble block, c ceiling brick, P pipe (P0 = its top-left cell), R roof slab (rooftops).
// Objects: plats (one-way, optionally moving), springs, pots, coins, checkpoints, the goal pipe, the boss.
(function () {
  function mk(o) {
    const L = Object.assign({ h: 20, plats: [], springs: [], pots: [], coins: [], cps: [], decor: [], slick: new Set(), goal: null, boss: null }, o);
    L.GY = L.h - 2; if (!L.start) L.start = [3, L.GY];
    L.grid = [...Array(L.h)].map(() => Array(L.w).fill(''));
    return L;
  }
  const row = (L, k) => L.GY - k;
  const ground = (L, x0, x1) => { for (let x = x0; x <= x1; x++) { L.grid[L.GY][x] = 'G'; for (let y = L.GY + 1; y < L.h; y++) L.grid[y][x] = 'F'; } };
  // gap: a pit. shallow = a one-tile-deep ditch you can walk out of (a cheap place to fail)
  const gap = (L, x0, x1, shallow) => { for (let x = x0; x <= x1; x++) for (let y = 0; y < L.h; y++) if (L.grid[y][x] !== 'c') L.grid[y][x] = '';
    if (shallow) for (let x = x0; x <= x1; x++) L.grid[L.GY + 1][x] = 'G'; };
  const put = (L, x, k, s) => [...s].forEach((c, i) => { if (c !== '.') L.grid[row(L, k)][x + i] = c; });
  const stack = (L, x, n, ch = 'X') => { for (let k = 1; k <= n; k++) L.grid[row(L, k)][x] = ch; };
  const stairs = (L, x, n, dir, ch = 'X') => { for (let i = 0; i < n; i++) stack(L, x + i, dir > 0 ? i + 1 : n - i, ch); };
  // pipe: 2 tiles wide, n tall, on the ground. goal = the level exit (touch it)
  // goal = the level exit: a tall street-sign pole standing on the ground at x (2026-12-16, replaces the exit pipe)
  const pipe = (L, x, n, goal) => { if (goal) { L.goal = { x, base: L.GY, pole: true }; return; } for (let k = 1; k <= n; k++) { L.grid[row(L, k)][x] = 'P'; L.grid[row(L, k)][x + 1] = 'P'; } L.grid[row(L, n)][x] = 'P0'; if (goal) L.goal = { x, y: row(L, n), y2: L.GY }; };
  // one-way platform whose walkable top is k tiles above the ground. opt: ax/ay swing (px), per (s), ph (s), circle
  const plat = (L, x, k, kind, opt = {}) => L.plats.push(Object.assign({ k: kind, tx: x, row: row(L, k) }, opt));
  const spring = (L, x, k = 0) => L.springs.push({ tx: x, row: row(L, k) });            // stands on a surface k tiles up
  const pot = (L, x, k = 0) => L.pots.push({ tx: x, row: row(L, k) - 1 });               // walks on a surface k tiles up
  const coins = (L, x, k, n = 1, step = 1) => { for (let i = 0; i < n; i++) L.coins.push({ tx: x + i * step, row: row(L, k) }); };
  const cp = (L, x) => L.cps.push(x);
  const slick = (L, x0, x1, k = 0) => { for (let x = x0; x <= x1; x++) L.slick.add(x + ',' + row(L, k)); };
  const ceiling = (L, n = 2) => { L.ceil = n; for (let y = 0; y < n; y++) for (let x = 0; x < L.w; x++) L.grid[y][x] = 'c'; };
  const kosh = (L, x) => put(L, x - 1, 4, 'TKT');
  // fire bar: a brass pivot block k tiles up with n fireballs turning around it (bride's house). dir -1 turns the other way
  // brazier: a blue-flame stove standing on the floor at column x; touching it hurts (bride's house). Place it on flat
  // floor with at least 3 tiles of run-up on both sides, never on a landing spot or next to a checkpoint
  const brazier = (L, x) => (L.braziers = L.braziers || []).push(x);
  // widen: open n new tiles of floor (and ceiling) at column 'at' and move everything right of it along, so a level can
  // grow a new section in its middle (owner 2026-12-15: longer levels). The new section is authored at s = at.
  const widen = (L, at, n) => { L.w += n; const sh = x => x >= at ? x + n : x;
    for (let y = 0; y < L.h; y++) L.grid[y].splice(at, 0, ...Array(n).fill(y < (L.ceil || 0) ? 'c' : y === L.GY ? 'G' : y > L.GY ? 'F' : ''));
    for (const a of [L.plats, L.springs, L.pots, L.coins]) for (const o of a) o.tx = sh(o.tx);
    L.cps = L.cps.map(sh); if (L.braziers) L.braziers = L.braziers.map(sh); for (const b of L.firebars || []) b.x = sh(b.x);
    if (L.goal) L.goal.x = sh(L.goal.x); L.slick = new Set([...L.slick].map(q => { const [x, y] = q.split(','); return sh(+x) + ',' + y; }));
    if (L.boss) L.boss.tx = sh(L.boss.tx); if (L.arena) for (const k of ['gateX', 'x0', 'x1']) L.arena[k] = sh(L.arena[k]);
    if (L.goalAfterBoss) L.goalAfterBoss.x = sh(L.goalAfterBoss.x); return at; };
  const firebar = (L, x, k, n = 5, dir = 1, ph = 0) => { put(L, x, k, 'O'); (L.firebars = L.firebars || []).push({ x, row: row(L, k), n, dir, ph }); };                                        // the koshary block, 4 up

  const LEVELS = [];

  // ---------------------------------------------------------------- 1-1 Cairo Street: intro level (140 x 20)
  { const L = mk({ id: 1, name: 'CAIRO STREET', ar: 'شارع القاهرة', theme: 'street', look: 'day', w: 140, h: 20, teach: 'Walk, jump, stomp pots, get big on koshary', teachAr: 'امشي، انط، دوس على القلل، وكُل كشري عشان تكبر' });
    ground(L, 0, 139);
    // 1 intro (0-24): koshary, one pot on flat ground
    kosh(L, 10); coins(L, 15, 1, 3); pot(L, 21);
    // 2 first obstacles (25-50): pipes, a small and a medium gap
    pipe(L, 26, 2); coins(L, 26, 4, 2); gap(L, 31, 32); coins(L, 31, 4, 2); pipe(L, 37, 3); pot(L, 42); gap(L, 46, 48); coins(L, 46, 5, 3);
    // 3 enemies (50-70): a row of pots under ? blocks
    put(L, 55, 4, 'QTQ'); pot(L, 54); pot(L, 58); pot(L, 62); stairs(L, 66, 3, 1);
    // 4 platforming (70-95): a 4-gap with a bridge, an upper brick walk with a hidden ? above it
    gap(L, 70, 73); plat(L, 70, 3, 'wood_bridge'); stack(L, 76, 1); /* step block: big Hamo can get on top of the coin row */ put(L, 78, 4, 'TTTTTTTTTTTT'); coins(L, 79, 5, 10); put(L, 84, 8, 'Q'); pot(L, 82); pot(L, 87);
    cp(L, 94);
    // 5 harder (95-115): 4-gap, two pots, a tall pipe
    gap(L, 99, 102); coins(L, 99, 5, 4); pot(L, 106); pot(L, 109); pipe(L, 113, 3);
    // 6 secret / reward (115-125): a spring to a high coin shelf
    spring(L, 117, 0); put(L, 119, 8, 'TTTTTTT'); coins(L, 119, 9, 7); put(L, 123, 4, 'Q');
    // 7 finish (125-140): the staircase, a small gap, the goal pipe
    stairs(L, 126, 5, 1); gap(L, 131, 132); pipe(L, 134, 2, true);
    // 4b more street (40 tiles, after the first checkpoint): pipes, a ? row over pots, a bridged gap, a little staircase
    { const s = widen(L, 95, 40);
      pot(L, s + 3); pipe(L, s + 6, 2); gap(L, s + 10, s + 12); coins(L, s + 10, 4, 3);
      put(L, s + 16, 4, 'TQTQT'); pot(L, s + 17); pot(L, s + 21);
      gap(L, s + 25, s + 28); plat(L, s + 25, 3, 'wood_bridge'); coins(L, s + 25, 5, 4);
      stairs(L, s + 31, 3, 1); cp(L, s + 37); }
    LEVELS.push(L); }

  // underground levels are one screen tall (17 rows at 480 x 270): the ceiling always shows
  // ---------------------------------------------------------------- 1-2 Cairo Metro: one-way platforms, drop through, springs (200 x 20)
  { const L = mk({ id: 2, name: 'CAIRO METRO', ar: 'مترو القاهرة', theme: 'metro', w: 200, h: 17, teach: 'One-way platforms, drop through (Down + Jump), springs', teachAr: 'منصات تطلع عليها من تحت، انزل منها بـ تحت + نط، والسوست' });
    ground(L, 0, 199); ceiling(L);
    kosh(L, 10); pot(L, 18);
    // one-way tower with an upper route
    plat(L, 25, 3, 'wood_bridge'); plat(L, 30, 6, 'wood_lid'); coins(L, 30, 8, 2); plat(L, 34, 9, 'wood_bridge'); coins(L, 34, 10, 3); pot(L, 40);
    gap(L, 46, 49); plat(L, 47, 2, 'wood_lid');
    // first spring: up to a ledge
    spring(L, 54, 0); put(L, 56, 7, 'TTTTTT'); coins(L, 56, 8, 6); pot(L, 60); pot(L, 64); gap(L, 68, 70);
    // drop-through box: land on the planks, Down + Jump into the coins, jump out over the wall
    stack(L, 74, 3, 'X'); stack(L, 85, 3, 'X'); plat(L, 75, 3, 'wood_trestle'); plat(L, 79, 3, 'wood_trestle'); plat(L, 83, 3, 'wood_lid'); coins(L, 76, 1, 8);
    cp(L, 92);
    // spring over a wide pit
    spring(L, 99, 0); gap(L, 102, 108); coins(L, 102, 6, 7);
    // enemies
    put(L, 119, 4, 'QTQ'); pot(L, 115); pot(L, 119); pot(L, 123); pot(L, 127);
    // upper route over the platform drop
    plat(L, 136, 3, 'wood_shelf'); plat(L, 141, 6, 'wood_shutter'); plat(L, 145, 9, 'wood_bridge'); put(L, 149, 9, 'TTTTTTTT'); coins(L, 149, 10, 8);
    gap(L, 150, 153); pot(L, 157); pot(L, 161);
    cp(L, 164);
    plat(L, 168, 3, 'wood_bridge', { ay: 24, per: 3 }); put(L, 172, 4, 'TQQT'); pot(L, 175);
    stairs(L, 178, 4, 1, 'X'); gap(L, 182, 184); pipe(L, 190, 2, true);
    // second platform hall (60 tiles): a one-way stair, a swinging lid over a pit, a spring ledge, a drop-through box
    { const s = widen(L, 165, 60);
      pot(L, s + 3); plat(L, s + 6, 3, 'wood_bridge'); plat(L, s + 10, 6, 'wood_lid'); coins(L, s + 10, 8, 2);
      gap(L, s + 14, s + 18); plat(L, s + 15, 2, 'wood_lid', { ax: 16, per: 2.6 });
      spring(L, s + 22, 0); put(L, s + 24, 7, 'TTTTT'); coins(L, s + 24, 8, 5); pot(L, s + 26); pot(L, s + 30);
      gap(L, s + 34, s + 37); coins(L, s + 34, 5, 4); put(L, s + 40, 4, 'QTQ'); pot(L, s + 42);
      stack(L, s + 45, 3, 'X'); stack(L, s + 56, 3, 'X'); plat(L, s + 46, 3, 'wood_trestle'); plat(L, s + 50, 3, 'wood_trestle'); plat(L, s + 54, 3, 'wood_lid'); coins(L, s + 47, 1, 8);
      cp(L, s + 59); }
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 1-3 Cairo Rooftops: the vertical tower (40 x 72, special challenge)
  { const o = 8, L = mk({ id: 3, name: 'CAIRO ROOFTOPS', ar: 'سطوح القاهرة', theme: 'roofs', w: 40, h: 72, vertical: true, start: [3 + o, 70], teach: 'Climb: one-way ledges, moving ledges, a spring', teachAr: 'اطلع لفوق: حواف تطلع عليها، حواف بتتحرك، وسوستة' });
    const rp = (x, r, s) => put(L, x, L.GY - r, s), rk = r => L.GY - r;
    for (let x = 0; x < L.w; x++) { L.grid[70][x] = 'G'; L.grid[71][x] = 'G'; }
    L.topRow = 9; L.bx = 57 + o * 16; for (let x = 4 + o; x < 14 + o; x++) L.grid[9][x] = 'R';   // goal roof (the building's top slab)
    L.goal = { x: 5 + o, base: 9, pole: true };   // the street-sign pole stands on the roof slab
    put(L, 2, 4, 'TKT');                                                                   // koshary, left of the start
    const P = [[2, 67, 'wood_trestle'], [8, 64, 'wood_bridge'], [13, 61, 'wood_lid'], [17, 58, 'plat_scaffold'],
      [12, 55, 'wood_shelf', { ax: 20, per: 3 }], [6, 52, 'wood_bridge'], [1, 49, 'wood_lid'], [5, 46, 'wood_stool'],
      [8, 43, 'wood_bridge'], [17, 37, 'wood_trestle'], [12, 34, 'wood_lid', { ax: 24, per: 3.2 }], [6, 31, 'plat_carpet'],
      [2, 28, 'wood_bridge'], [7, 25, 'wood_shutter', { ay: 16, per: 2.5 }], [11, 22, 'wood_bridge'], [16, 19, 'plat_scaffold'],
      [20, 16, 'wood_lid'], [18, 13, 'wood_bridge'], [15, 11, 'wood_lid']];
    P.forEach(([x, r, k, opt]) => plat(L, x + o, rk(r), k, opt));
    rp(13 + o, 43, 'TTT'); spring(L, 14 + o, rk(43));                                     // spring up to row 37
    [[3, 65], [9, 62], [14, 59], [18, 56], [7, 50], [2, 47], [9, 41], [14, 39], [18, 35], [7, 29], [3, 26], [12, 20], [17, 17], [21, 14]]
      .forEach(([x, r]) => coins(L, x + o, rk(r)));
    // side ledges with coin rewards (the wider screen shows them)
    plat(L, 30, rk(60), 'wood_bridge'); coins(L, 31, rk(62), 3); plat(L, 0, rk(40), 'wood_lid'); coins(L, 0, rk(42), 2); plat(L, 31, rk(30), 'wood_lid', { ax: 16, per: 2.8 }); coins(L, 31, rk(32), 2);
    pot(L, 18 + o, rk(37)); pot(L, 3 + o, rk(28));
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 1-4 House of the Bride: sprint jumps, shuttles, orbit platforms, a lift (210 x 22)
  { const L = mk({ id: 4, name: 'HOUSE OF THE BRIDE', ar: 'بيت العروسة', theme: 'bride', look: 'evening', w: 210, h: 17, teach: 'Sprint jumps (hold B / Shift), moving shuttles, a lift, fire bars', teachAr: 'نط وانت بتجري (خليك دايس B أو Shift)، منصات رايحة جاية، أسانسير، وعواميد نار' });
    ground(L, 0, 209); ceiling(L);                                                          // indoor hall, one screen tall
    kosh(L, 10); pot(L, 15);
    coins(L, 19, 1, 10); brazier(L, 29);                                                    // first brazier: hop it at the end of the runway                                                                    // runway: coins pull you to sprint
    gap(L, 32, 38, true); coins(L, 32, 4, 7);                                               // shallow ditch: cheap first sprint gap
    firebar(L, 42, 6); pot(L, 47); cp(L, 50);                                               // first fire bar alone on safe floor; a checkpoint before the lava (playtest v7.18)
    gap(L, 54, 68); plat(L, 55, 2, 'wood_bridge', { ax: 24, per: 3 }); plat(L, 60, 3, 'wood_boat', { ax: 24, per: 3, ph: 1.5 }); plat(L, 65, 2, 'wood_bridge', { ax: 20, per: 2.6 }); coins(L, 60, 6, 3);
    cp(L, 74);
    gap(L, 80, 88); plat(L, 81, 2, 'wood_lid', { ax: 16, ay: 16, per: 3, circle: true }); plat(L, 85, 2, 'wood_lid', { ax: 16, ay: 16, per: 3, ph: 1.5, circle: true });
    coins(L, 92, 1, 9); firebar(L, 96, 6, 5, -1);                                           // second runway, a bar turning the other way
    gap(L, 102, 108); coins(L, 102, 5, 7);                                                  // real sprint gap: 7 tiles
    plat(L, 114, 2, 'wood_trestle', { ay: 40, per: 4 }); put(L, 119, 7, 'TTTTQ'); coins(L, 119, 8, 4);   // lift to a secret ledge
    put(L, 126, 4, 'QTQ'); pot(L, 130); pot(L, 134); pot(L, 138); brazier(L, 122);
    cp(L, 141);
    gap(L, 145, 153); plat(L, 146, 2, 'wood_shelf', { ax: 40, per: 4 });
    stairs(L, 158, 4, 1); put(L, 162, 4, 'TTTTTTTTTT'); coins(L, 162, 5, 10); pot(L, 164); pot(L, 168); pot(L, 172);
    gap(L, 176, 179); put(L, 181, 8, 'TQT');
    stairs(L, 186, 5, 1); gap(L, 191, 192); pipe(L, 196, 2, true); brazier(L, 184);
    // second hall (60 tiles): a stove on the runway, a shuttle over a pit, a fire bar between pots, a shallow sprint ditch, a lift
    { const s = widen(L, 142, 60);
      coins(L, s + 3, 1, 3); brazier(L, s + 7);
      gap(L, s + 15, s + 20); plat(L, s + 16, 2, 'wood_bridge', { ax: 20, per: 2.8 });
      pot(L, s + 24); firebar(L, s + 27, 6, 5, 1, 0.8); pot(L, s + 30);
      gap(L, s + 34, s + 39, true); coins(L, s + 34, 4, 6);
      put(L, s + 43, 4, 'QTQ'); pot(L, s + 46); plat(L, s + 50, 2, 'wood_trestle', { ay: 40, per: 4 }); put(L, s + 53, 7, 'TQT'); coins(L, s + 53, 8, 3);
      cp(L, s + 58); }
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 1-5 Cairo Sewers: crumble bridges (200 x 24)
  { const L = mk({ id: 5, name: 'CAIRO SEWERS', ar: 'مجاري القاهرة', theme: 'sewer', wallOn: [1, 0, 0, 1, 1], w: 200, h: 17, teach: 'Crumble bridges: keep moving', teachAr: 'الكباري بتقع: خليك ماشي' });
    ground(L, 0, 199); ceiling(L);
    kosh(L, 10); pot(L, 16);
    gap(L, 21, 23, true); put(L, 21, 0, 'CCC');                                               // first crumble over a shallow ditch
    pot(L, 30); pot(L, 33);
    gap(L, 38, 45); put(L, 38, 0, 'CCCCCCCC');
    put(L, 50, 4, 'TQT'); coins(L, 50, 6, 3);
    stack(L, 56, 2, 'X'); stack(L, 58, 3, 'X'); coins(L, 58, 4);
    gap(L, 64, 66);
    cp(L, 72);
    gap(L, 80, 90); put(L, 80, 0, 'CCCC'); put(L, 86, 0, 'CCCCC'); coins(L, 84, 3, 2);
    stack(L, 93, 2, 'X'); put(L, 95, 4, 'TQQT'); pot(L, 100); pot(L, 104);
    gap(L, 110, 113); plat(L, 111, 2, 'wood_lid');
    // upper route: crumble steps up to a reward shelf
    put(L, 118, 3, 'CC'); put(L, 121, 6, 'CC'); put(L, 124, 9, 'TTTTTT'); coins(L, 124, 10, 6); pot(L, 124); pot(L, 127);
    gap(L, 132, 140); put(L, 132, 1, 'CCC'); put(L, 135, 2, 'CCC'); put(L, 138, 1, 'CCC'); coins(L, 135, 5, 3);
    cp(L, 144);
    gap(L, 148, 151); plat(L, 149, 2, 'wood_lid', { ax: 12, per: 2.4 }); pot(L, 156); pot(L, 160); put(L, 158, 4, 'QTQ');
    gap(L, 166, 172); put(L, 166, 0, 'CCCCCCC');
    stairs(L, 180, 3, 1, 'X'); pipe(L, 190, 2, true);
    // deeper sewer (60 tiles): a long crumble bridge, steps over a pit, crumble stepping stones
    { const s = widen(L, 145, 60);
      pot(L, s + 3); gap(L, s + 7, s + 12); put(L, s + 7, 0, 'CCCCCC');
      put(L, s + 16, 4, 'TQT'); coins(L, s + 16, 6, 3); stack(L, s + 21, 2, 'X'); stack(L, s + 23, 3, 'X'); gap(L, s + 26, s + 28);
      pot(L, s + 32); pot(L, s + 35);
      gap(L, s + 39, s + 47); put(L, s + 39, 1, 'CCC'); put(L, s + 42, 2, 'CCC'); put(L, s + 45, 1, 'CCC'); coins(L, s + 42, 5, 3);
      cp(L, s + 53); }
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 1-6 Cairo Streets (dusk): stomp chains (220 x 20)
  { const L = mk({ id: 6, name: 'CAIRO STREETS', ar: 'شوارع القاهرة', theme: 'street', look: 'dusk', w: 220, h: 20, teach: 'Stomp chains: bounce pot to pot (hold jump to bounce higher)', teachAr: 'دوس ورا بعض: نط من قلة لقلة (خليك دايس نط عشان تعلى أكتر)' });
    ground(L, 0, 219);
    kosh(L, 10); pot(L, 15); pot(L, 18); pot(L, 21);
    gap(L, 26, 28);
    put(L, 34, 4, 'TTTTTTTT'); pot(L, 36, 4); pot(L, 39, 4); coins(L, 34, 2, 8);
    pot(L, 48); pot(L, 52);
    gap(L, 60, 64); plat(L, 61, 2, 'wood_bridge', { ax: 16, per: 2.5 });
    spring(L, 70, 0); put(L, 71, 7, 'TTQTT'); coins(L, 71, 8, 5);
    pot(L, 76); pot(L, 79); pot(L, 82); pot(L, 85);
    cp(L, 90);
    gap(L, 96, 99); coins(L, 96, 5, 4);
    put(L, 104, 4, 'TQTQT'); pot(L, 106); pot(L, 110);
    stairs(L, 114, 3, 1); put(L, 118, 4, 'TTTTTT'); pot(L, 119, 4); pot(L, 121, 4); pot(L, 123, 4);
    gap(L, 130, 134); plat(L, 131, 2, 'wood_lid', { ay: 16, per: 2 });
    pot(L, 140); pot(L, 144); put(L, 150, 4, 'QQQ');
    cp(L, 153);
    spring(L, 156, 0); put(L, 158, 8, 'TTTTTTTT'); coins(L, 158, 9, 8); pot(L, 160); pot(L, 163); pot(L, 166); pot(L, 169);
    gap(L, 176, 179); pot(L, 184); pot(L, 187); pot(L, 190); gap(L, 194, 197);
    stairs(L, 200, 5, 1); gap(L, 205, 206); pipe(L, 210, 2, true);
    // more stomp chains (60 tiles): a pot line, pots on a brick shelf, a swinging bridge
    { const s = widen(L, 154, 60);
      pot(L, s + 4); pot(L, s + 7); pot(L, s + 10); gap(L, s + 14, s + 16);
      put(L, s + 20, 4, 'TTTTTTTT'); pot(L, s + 22, 4); pot(L, s + 25, 4); coins(L, s + 20, 2, 8);
      pot(L, s + 32); pot(L, s + 35); pot(L, s + 38);
      gap(L, s + 42, s + 46); plat(L, s + 43, 2, 'wood_bridge', { ax: 16, per: 2.5 });
      put(L, s + 50, 4, 'QTQ'); pot(L, s + 52); cp(L, s + 57); }
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 1-7 Streets After Dark: slick oil (230 x 22)
  { const L = mk({ id: 7, name: 'STREETS AFTER DARK', ar: 'الشوارع بالليل', theme: 'street', look: 'night', w: 230, h: 22, teach: 'Spilled oil is slick: brake early', teachAr: 'الزيت المدلوق بيزحلق: فرمل بدري' });
    ground(L, 0, 229);
    kosh(L, 10);
    slick(L, 14, 29); put(L, 20, 4, 'TQT'); pot(L, 24); gap(L, 30, 34);
    pot(L, 40); pot(L, 44);
    slick(L, 46, 65); pipe(L, 54, 2); pot(L, 59);
    gap(L, 66, 69);
    cp(L, 76); put(L, 80, 4, 'QTQ');
    for (let x = 86; x <= 91; x++) L.grid[row(L, 3)][x] = 'X'; slick(L, 86, 91, 3); stack(L, 85, 1); coins(L, 86, 5, 6); pot(L, 89, 3);
    pot(L, 96); pot(L, 99);
    slick(L, 100, 103); gap(L, 104, 108); plat(L, 105, 2, 'wood_bridge', { ax: 20, per: 3 });
    put(L, 114, 4, 'TQQT'); pot(L, 118); pot(L, 122); pot(L, 126);
    slick(L, 128, 139); pot(L, 134); gap(L, 140, 144); coins(L, 140, 5, 4);
    cp(L, 146);
    stairs(L, 150, 4, 1); put(L, 154, 4, 'XXXXXXXX'); slick(L, 154, 161, 4); coins(L, 154, 5, 8); pot(L, 157); pot(L, 160);
    slick(L, 166, 175); gap(L, 176, 179); pot(L, 184); pot(L, 188); slick(L, 190, 199); gap(L, 200, 203);
    stairs(L, 208, 5, 1); gap(L, 213, 214); pipe(L, 220, 2, true);
    // the oily market lane (60 tiles): slick runs into gaps, a pipe on the oil
    { const s = widen(L, 147, 60);
      slick(L, s + 3, s + 13); put(L, s + 8, 4, 'TQT'); gap(L, s + 15, s + 18);
      pot(L, s + 22); pot(L, s + 26);
      slick(L, s + 28, s + 39); pipe(L, s + 34, 2); gap(L, s + 42, s + 45); coins(L, s + 42, 5, 4);
      put(L, s + 49, 4, 'QTQ'); pot(L, s + 51); cp(L, s + 56); }
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 1-8 Sewers Again: the gauntlet (240 x 26)
  { const L = mk({ id: 8, name: 'SEWERS AGAIN', ar: 'المجاري تاني', theme: 'sewer', wallOn: [0, 1, 0, 0, 1], w: 240, h: 17, teach: 'Everything together: slime, crumbles, shuttles, springs', teachAr: 'كله مع بعض: طين، كباري بتقع، منصات بتتحرك، وسوست' });
    ground(L, 0, 239); ceiling(L);
    kosh(L, 10);
    slick(L, 14, 19); gap(L, 20, 26); put(L, 20, 0, 'CCCCCCC');
    pot(L, 30); pot(L, 33); cp(L, 36);
    gap(L, 40, 48); plat(L, 41, 2, 'wood_bridge', { ax: 24, per: 2.6 }); plat(L, 45, 3, 'wood_lid', { ax: 16, ay: 12, per: 2.4, circle: true });
    put(L, 52, 4, 'TQT');
    spring(L, 58, 0); gap(L, 62, 70); put(L, 65, 1, 'CC'); plat(L, 68, 2, 'wood_lid'); coins(L, 62, 6, 3);
    cp(L, 76); pot(L, 78); pot(L, 81);
    gap(L, 86, 94); plat(L, 87, 2, 'wood_lid'); plat(L, 90, 4, 'wood_lid'); plat(L, 93, 2, 'wood_lid');
    slick(L, 98, 109); gap(L, 110, 118); put(L, 113, 1, 'CCC');
    stack(L, 120, 2, 'X'); put(L, 122, 4, 'TQQT'); pot(L, 126); pot(L, 129); pot(L, 132);
    gap(L, 136, 146); plat(L, 137, 2, 'wood_trestle', { ax: 48, per: 4 }); plat(L, 142, 3, 'wood_bridge', { ay: 20, per: 3 });
    cp(L, 150);
    // upper vertical: platforms up to a hidden shelf
    plat(L, 154, 3, 'wood_bridge'); plat(L, 158, 6, 'wood_lid'); plat(L, 161, 8, 'wood_bridge'); put(L, 165, 10, 'TTTTTTTT'); coins(L, 165, 11, 8); pot(L, 166); pot(L, 170);
    gap(L, 176, 184); put(L, 176, 0, 'CCC'); plat(L, 179, 2, 'wood_lid', { ax: 12, per: 2.2 }); put(L, 182, 0, 'CCC');
    slick(L, 188, 197); gap(L, 198, 202); pot(L, 206); pot(L, 209); pot(L, 212);
    stairs(L, 218, 4, 1, 'X'); pipe(L, 228, 2, true);
    // one more gauntlet (60 tiles): crumbles and a lid, a spring over a pit, slime, a ? row with pots
    { const s = widen(L, 151, 60);
      pot(L, s + 3); gap(L, s + 7, s + 15); put(L, s + 7, 0, 'CCC'); plat(L, s + 10, 2, 'wood_lid', { ax: 12, per: 2.2 }); put(L, s + 13, 0, 'CCC');
      spring(L, s + 20, 0); gap(L, s + 24, s + 32); put(L, s + 27, 1, 'CC'); coins(L, s + 24, 6, 3);
      slick(L, s + 36, s + 42); put(L, s + 45, 4, 'TQT'); pot(L, s + 47); pot(L, s + 50); cp(L, s + 56); }
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 1-9 House of Another Bride: final exam + boss (140 x 24)
  { const L = mk({ id: 9, name: 'ANOTHER BRIDE: BOSS', ar: 'عروسة تانية: الزعيم', theme: 'bride', look: 'night', w: 140, h: 17, teach: 'Final exam, then the boss: stomp it 3 times', teachAr: 'الامتحان الأخير، وبعدين الزعيم: دوس عليه ٣ مرات' });
    ground(L, 0, 139); ceiling(L);                                                          // indoor hall, one screen tall
    kosh(L, 10); brazier(L, 14);
    gap(L, 18, 22); put(L, 18, 0, 'CCCCC');
    spring(L, 28, 0); put(L, 29, 7, 'TTTQ'); coins(L, 29, 8, 3);
    gap(L, 34, 40); plat(L, 35, 2, 'wood_bridge', { ax: 24, per: 2.6 });
    cp(L, 46); slick(L, 44, 51);
    gap(L, 52, 58); plat(L, 54, 2, 'wood_lid', { ax: 12, ay: 12, per: 2.5, circle: true });
    firebar(L, 60, 6); pot(L, 62); pot(L, 66); put(L, 68, 4, 'QTQ');
    gap(L, 72, 75); put(L, 72, 0, 'CCCC'); stairs(L, 80, 3, 1); gap(L, 83, 85); stairs(L, 86, 3, -1); firebar(L, 84, 8, 4, 1, 1.5);
    cp(L, 94); brazier(L, 99);
    for (let y = L.ceil; y < L.GY; y++) L.grid[y][139] = 'X';                                     // arena right wall
    plat(L, 113, 3, 'wood_bridge'); plat(L, 124, 3, 'wood_bridge');
    L.arena = { gateX: 102, x0: 103, x1: 138 };
    L.boss = { tx: 128, row: L.GY - 2 };
    L.goalAfterBoss = { x: 134, h: 2 };
    // a longer final exam (50 tiles) before the boss: crumbles, a fire bar, a spring shelf, a shuttle, oil
    { const s = widen(L, 95, 50);
      gap(L, s + 4, s + 9); put(L, s + 4, 0, 'CCCCCC'); firebar(L, s + 14, 6); pot(L, s + 17);
      spring(L, s + 21, 0); put(L, s + 22, 7, 'TTQT'); coins(L, s + 22, 8, 4);
      gap(L, s + 28, s + 34); plat(L, s + 29, 2, 'wood_bridge', { ax: 24, per: 2.6 });
      slick(L, s + 37, s + 42); put(L, s + 40, 4, 'QTQ'); cp(L, s + 46); }
    LEVELS.push(L); }

  // midPower: the second power-up block, near the middle of the level, 4 up over flat ground (3 tiles either side),
  // nothing in the 5 rows above, no checkpoint, platform or spring close by, no coin in its row, before the boss arena.
  // Rooftops (a tall tower, no long ground) gets it 4 up over the platform nearest half-way up the climb.
  function midPower(L) {
    if (L.theme === 'roofs') { const want = L.GY - L.h / 2, p = L.plats.filter(q => !q.ax && !q.ay).sort((q, r) => Math.abs(q.row - want) - Math.abs(r.row - want))[0];
      if (p) { const x = p.tx + 1, y = p.row - 4; if (!L.grid[y][x]) { L.grid[y][x] = 'M'; L.midPower = x; } } return; }
    const end = L.arena ? L.arena.gateX - 6 : L.w - 12, mid = Math.min(Math.round(L.w * 0.5), end), near = (q, x, r) => q.some(o => Math.abs(o.tx - x) <= r);
    const ok = x => { for (let d = -3; d <= 3; d++) if (L.grid[L.GY][x + d] !== 'G') return false;
      for (let d = -1; d <= 1; d++) for (let k = 1; k <= 5; k++) if (L.grid[L.GY - k][x + d]) return false;
      if (L.cps.some(c => Math.abs(c - x) <= 2) || near(L.plats, x, 3) || near(L.springs, x, 2) || L.coins.some(c => c.row === L.GY - 4 && Math.abs(c.tx - x) <= 1)) return false;
      return x > 20 && x < end; };
    for (let r = 0; r < L.w / 2; r++) for (const x of [mid + r, mid - r]) if (ok(x)) { L.grid[L.GY - 4][x] = 'M'; L.midPower = x; return; }
  }
  // ---------------------------------------------------------------- difficulty ramp (v7.18, after the agent playtests)
  // Each level gets one more section near its end, harder level by level: 1-1 and 1-2 stay gentle, 1-4 to 1-6 are
  // medium, 1-7 to 1-9 are hard. potMul makes the pots walk faster in later levels.
  // seam: the nearest column at or left of 'from' with plain ground and nothing above or near it, safe to open up
  const seam = (L, from) => { for (let x = from; x > 12; x--) { let ok = true;
      for (let d = -2; d <= 2 && ok; d++) { if (L.grid[L.GY][x + d] !== 'G') ok = false; for (let y = L.ceil || 0; y < L.GY; y++) if (L.grid[y][x + d]) ok = false; }
      const objs = [...L.plats, ...L.springs, ...L.pots, ...L.coins].map(o => o.tx).concat(L.cps, L.braziers || [], (L.firebars || []).map(b => b.x));
      if (ok && !objs.some(t => Math.abs(t - x) <= 3)) return x; } return from; };
  const RAMP = {
    1: [0.9, 30, (L, s) => { pot(L, s + 3); put(L, s + 7, 4, 'TQT'); coins(L, s + 7, 6, 3); pipe(L, s + 12, 2); gap(L, s + 16, s + 18); coins(L, s + 16, 4, 3); pot(L, s + 22); pot(L, s + 25); }],
    2: [1, 40, (L, s) => { pot(L, s + 3); plat(L, s + 6, 3, 'wood_bridge'); plat(L, s + 10, 6, 'wood_lid'); coins(L, s + 10, 8, 3);
      gap(L, s + 14, s + 19); plat(L, s + 16, 2, 'wood_lid', { ax: 16, per: 2.4 }); spring(L, s + 23, 0); put(L, s + 25, 7, 'TTTT'); coins(L, s + 25, 8, 4);
      pot(L, s + 27); pot(L, s + 31); gap(L, s + 34, s + 36); cp(L, s + 38); }],
    3: [1, 0, null],
    4: [1.05, 40, (L, s) => { coins(L, s + 2, 1, 6); firebar(L, s + 9, 6, 5, -1); gap(L, s + 14, s + 21); plat(L, s + 15, 2, 'wood_bridge', { ax: 24, per: 2.8 });
      plat(L, s + 19, 3, 'wood_lid', { ax: 20, per: 2.8, ph: 1.4 }); pot(L, s + 25); pot(L, s + 28); brazier(L, s + 31); gap(L, s + 35, s + 37); }],
    5: [1.1, 50, (L, s) => { pot(L, s + 3); gap(L, s + 7, s + 14); put(L, s + 7, 0, 'CCCC'); put(L, s + 12, 1, 'CCC');
      put(L, s + 18, 4, 'TQT'); pot(L, s + 19); pot(L, s + 22); stack(L, s + 26, 2, 'X'); stack(L, s + 27, 3, 'X'); gap(L, s + 28, s + 32); coins(L, s + 28, 5, 5);
      cp(L, s + 36); gap(L, s + 40, s + 46); plat(L, s + 41, 2, 'wood_lid', { ax: 16, per: 2.4 }); put(L, s + 45, 0, 'CC'); }],
    6: [1.15, 50, (L, s) => { pot(L, s + 3); pot(L, s + 5); pot(L, s + 7); gap(L, s + 11, s + 14); plat(L, s + 12, 2, 'wood_bridge', { ax: 12, per: 2 });
      put(L, s + 18, 4, 'TTTTTT'); pot(L, s + 19, 4); pot(L, s + 22, 4); pot(L, s + 20); pot(L, s + 23); gap(L, s + 27, s + 31); coins(L, s + 27, 5, 5);
      cp(L, s + 34); spring(L, s + 38, 0); gap(L, s + 40, s + 46); plat(L, s + 43, 3, 'wood_lid'); coins(L, s + 40, 7, 7); }],
    7: [1.25, 60, (L, s) => { slick(L, s + 2, s + 10); gap(L, s + 11, s + 15); pot(L, s + 18); pot(L, s + 20); pot(L, s + 22);
      gap(L, s + 25, s + 32); plat(L, s + 26, 2, 'wood_bridge', { ax: 24, per: 2.4 }); plat(L, s + 30, 3, 'wood_lid', { ay: 20, per: 2.2 });
      cp(L, s + 35); slick(L, s + 37, s + 47); put(L, s + 41, 4, 'TQT'); pot(L, s + 43); pot(L, s + 46); gap(L, s + 48, s + 53); coins(L, s + 48, 5, 6); pot(L, s + 56); pot(L, s + 58); }],
    8: [1.3, 60, (L, s) => { pot(L, s + 3); pot(L, s + 6); gap(L, s + 9, s + 18); put(L, s + 9, 0, 'CC'); plat(L, s + 12, 2, 'wood_lid', { ax: 16, per: 2 }); put(L, s + 16, 0, 'CC');
      slick(L, s + 21, s + 28); gap(L, s + 29, s + 34); pot(L, s + 37); pot(L, s + 40);
      cp(L, s + 43); spring(L, s + 46, 0); gap(L, s + 48, s + 56); plat(L, s + 52, 3, 'wood_bridge', { ax: 20, per: 2.6 }); coins(L, s + 48, 7, 4); }],
    9: [1.35, 50, (L, s) => { pot(L, s + 3); pot(L, s + 6); firebar(L, s + 10, 6, 5, -1, 0.5); gap(L, s + 14, s + 21); put(L, s + 14, 0, 'CC');
      plat(L, s + 17, 2, 'wood_lid', { ax: 16, per: 2.2 }); put(L, s + 20, 0, 'CC'); brazier(L, s + 25); slick(L, s + 28, s + 33); gap(L, s + 34, s + 39);
      pot(L, s + 42); pot(L, s + 45); firebar(L, s + 44, 6, 5, 1, 1.2); }],
  };
  for (const L of LEVELS) { const [mul, n, add] = RAMP[L.id]; L.potMul = mul; if (!n) continue;
    const s = widen(L, seam(L, (L.arena ? L.arena.gateX : L.goal.x) - 12), n); add(L, s); L.rampAt = s; L.rampN = n; L.cps.sort((a, b) => a - b); }
  // pickPower: look at the AHEAD tiles after the block. A boss ahead, or WAVE or more pots there, = the pack; else the galabeya.
  const AHEAD = 45, WAVE = 4;
  function pickPower(L) { const m = L.midPower; if (m == null) return;
    const pots = L.pots.filter(p => p.tx >= m && p.tx < m + AHEAD).length;
    L.midKind = L.arena || pots >= WAVE ? 'pack' : 'gal'; }
  // on-screen tutorial tips (owner 2026-12-17): shown once per try when Hamo reaches tile x. key = keyboard text, touch = phone.
  const RUN_JUMP = { key: 'اجري (خليك دايس Shift) ونط فوق الحفرة!', touch: 'اجري (خليك دايس B) ونط فوق الحفرة!' };
  LEVELS[1].tips = [{ x: 39, ...RUN_JUMP }];   // 1-2: first metro gap at x46
  LEVELS[4].tips = [{ x: 31, key: 'اجري (خليك دايس Shift) ونط فوق الحفرة!', touch: 'اجري (خليك دايس B) ونط فوق الحفرة!' }];   // 1-5: first big gap, crumble bridge at x38
  for (const L of LEVELS) { midPower(L); pickPower(L); }   // 1-2, 1-6, 1-8, 1-9 -> pack; 1-1, 1-3, 1-4, 1-5, 1-7 -> galabeya
  window.WORLD1 = { LEVELS };
})();
