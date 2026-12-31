// PROTOTYPE - NOT FOR PRODUCTION
// World 2 Alexandria levels (owner 2026-12-18: "harder, getting harder, same rules and props and power-up placement as
// World 1"). Built with World 1's own helpers (window.LV from levels.js): the koshary block 4 up at x 10, the mid-level
// power block placed and chosen by midPower / pickPower, checkpoints every ~60 tiles, props placed by each theme's rules.
// Harder than World 1: faster pots (potMul 1.2 -> 1.55), wider gaps, more moving platforms and crumbles, longer levels.
// Level order from the accepted World 2 map: 1 corniche (day), 2 Stanley tram, 3 under the sea (pool), 4 the wedding
// house, 5 street (dusk), 6 sewer, 7 street (night), 8 sewer (dark, like 1-8), 9 the wedding house again + boss.
// Only two new things (owner rule): swimming (2-3, game.js) and the jellyfish (stomping stings, fire kills it).
(function () {
  const { mk, row, ground, gap, put, stack, stairs, pipe, plat, spring, pot, flyPot, coins, cp, slick, ceiling, kosh, brazier, firebar, midPower, pickPower, extend, domes, busRoom } = window.LV;
  const LEVELS = [];
  const W2 = (o) => mk(Object.assign({ world: 2 }, o));
  // goal-pole street signs (owner 2026-12-18): 1 المنشية, 2 ستانلي, 3 none (exit pipe), 4 ستانلي, 5 same as the bride's,
  // 6 سيدي بشر, 7 العصافرة المعهد الديني, 8 فيكتوريا, 9 same as the bride's
  const SIGN = { 1: 'alex/w4/w2sign_1', 2: 'alex/w4/w2sign_2', 4: 'common/sign_4', 5: 'alex/w4/w2sign_2', 6: 'alex/w4/w2sign_3', 7: 'alex/w4/w2sign_4', 8: 'alex/w4/w2sign_5', 9: 'common/sign_9' };
  // 2-3 only: a jellyfish k tiles up, drifting dx tiles either side (0 = it only bobs up and down)
  const jelly = (L, x, k, dx = 0, ph = 0) => (L.jellies = L.jellies || []).push({ tx: x, row: row(L, k), dx, ph });
  // 2-3 only: a coral stone column hanging from the water surface, n tiles down from k = 13
  // reef: rock columns from x on, given as [how many columns, floor rock up to k, hanging rock from k up to the top of the screen]; 0 = none
  const reef = (L, x, list) => { for (const [n, f, c] of list) for (let i = 0; i < n; i++, x++) { for (let k = 1; k <= f; k++) L.grid[row(L, k)][x] = 'R'; if (c) for (let k = c; k <= L.GY; k++) L.grid[row(L, k)][x] = 'R'; } };
  const slab = (L, x0, x1, k0, k1) => { for (let x = x0; x <= x1; x++) for (let k = k0; k <= k1; k++) L.grid[row(L, k)][x] = 'R'; };
  // fish: swims a fixed path round (x, k): h / v = tiles to each side, orbit = [tiles across, tiles up] round a rock; per = s per round trip
  const fish = (L, x, k, o) => (L.fishes = L.fishes || []).push(Object.assign({ tx: x, row: row(L, k), ph: 0 }, o));
  // flow: a current over columns x0..x1, dir 1 pulls down, -1 pushes up
  const flow = (L, x0, x1, dir) => (L.flows = L.flows || []).push({ x0, x1, dir });

  // ---------------------------------------------------------------- 2-1 El Mansheya corniche (220 x 20)
  { const L = W2({ id: 1, name: 'BAHARY TO MANSHEYA', ar: 'من بحري للمنشية', theme: 'street', look: 'day', layers: 'p1', potMul: 1.2, w: 220, h: 20, teach: 'Pots in pairs, pipe hops, a stair gap', teachAr: 'قلل ورا بعض، نط على المواسير، وحفرة بين سلمين' });
    ground(L, 0, 219);
    kosh(L, 10); pot(L, 16); pot(L, 19);
    gap(L, 24, 26); coins(L, 24, 4, 3);
    put(L, 30, 4, 'TQTQT'); pot(L, 31); pot(L, 34);
    pipe(L, 38, 3); gap(L, 42, 45); plat(L, 42, 3, 'wood_bridge', { ax: 16, per: 2.6 });
    pot(L, 49); pipe(L, 52, 2); pot(L, 56);
    stairs(L, 59, 4, 1); gap(L, 63, 66); stairs(L, 67, 4, -1);
    put(L, 74, 4, 'TTTTTTTT'); coins(L, 74, 5, 8); put(L, 78, 8, 'Q'); pot(L, 75); pot(L, 79);
    cp(L, 86);
    gap(L, 90, 94); coins(L, 90, 5, 5);
    pot(L, 98); pot(L, 100); pot(L, 102);
    spring(L, 106, 0); put(L, 108, 8, 'TTTTTT'); coins(L, 108, 9, 6);
    gap(L, 116, 120); plat(L, 117, 2, 'wood_lid', { ay: 16, per: 2.4 });
    put(L, 124, 4, 'QTQ'); pot(L, 123); pot(L, 127); pot(L, 130);
    pipe(L, 134, 3); gap(L, 137, 140); pipe(L, 141, 4);
    cp(L, 148);
    gap(L, 152, 157); plat(L, 153, 3, 'wood_bridge', { ax: 20, per: 2.4 });
    put(L, 162, 4, 'TTQTT'); pot(L, 161); pot(L, 164); pot(L, 167);
    stairs(L, 171, 4, 1); gap(L, 175, 178); coins(L, 175, 6, 4); stairs(L, 179, 4, -1);
    pot(L, 186); pot(L, 189); gap(L, 192, 195);
    stairs(L, 200, 6, 1); gap(L, 206, 207); pipe(L, 211, 2, true);
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 2-2 Stanley tram: one-way platforms, springs, shuttles (230 x 20)
  { const L = W2({ id: 2, name: 'RAML STATION', ar: 'محطة الرمل', theme: 'street', look: 'day', layers: 'p2', potMul: 1.25, w: 230, h: 20, teach: 'Platforms over the tram lines: one-way, moving, drop through', teachAr: 'منصات فوق قضبان الترام: بتطلع عليها من تحت، بتتحرك، وتنزل منها بـ تحت + نط' });
    ground(L, 0, 229);
    kosh(L, 10); pot(L, 16);
    plat(L, 21, 3, 'wood_bridge'); plat(L, 25, 6, 'wood_lid'); coins(L, 25, 8, 2); pot(L, 30); pot(L, 33);
    gap(L, 36, 41); plat(L, 37, 2, 'wood_bridge', { ax: 20, per: 2.6 });
    spring(L, 46, 0); put(L, 48, 7, 'TTTTT'); coins(L, 48, 8, 5); pot(L, 50); pot(L, 53);
    gap(L, 57, 60); coins(L, 57, 5, 4);
    stack(L, 64, 3, 'X'); stack(L, 75, 3, 'X'); plat(L, 65, 3, 'wood_trestle'); plat(L, 69, 3, 'wood_trestle'); plat(L, 73, 3, 'wood_lid'); coins(L, 66, 1, 8); pot(L, 70);
    cp(L, 80);
    gap(L, 84, 93); plat(L, 85, 2, 'wood_lid', { ax: 16, ay: 16, per: 2.8, circle: true }); plat(L, 89, 2, 'wood_lid', { ax: 16, ay: 16, per: 2.8, ph: 1.4, circle: true });
    put(L, 98, 4, 'QTQ'); pot(L, 97); pot(L, 100); pot(L, 103); pot(L, 106);
    gap(L, 122, 126); plat(L, 110, 3, 'wood_shelf'); plat(L, 114, 6, 'wood_shutter'); plat(L, 118, 9, 'wood_bridge'); put(L, 121, 9, 'TTTTTTT'); coins(L, 121, 10, 7); pot(L, 130); pot(L, 133);
    cp(L, 138);
    gap(L, 142, 149); plat(L, 143, 2, 'wood_trestle', { ax: 40, per: 3.6 });
    spring(L, 154, 0); gap(L, 157, 162); coins(L, 157, 6, 6);
    put(L, 167, 4, 'TTQTT'); pot(L, 166); pot(L, 169); pot(L, 172);
    plat(L, 177, 3, 'wood_bridge', { ay: 24, per: 2.6 }); put(L, 181, 7, 'TQT'); coins(L, 181, 8, 3);
    gap(L, 186, 190); plat(L, 187, 2, 'wood_lid', { ax: 12, per: 2 });
    cp(L, 195);
    pot(L, 199); pot(L, 201); gap(L, 205, 209); coins(L, 205, 5, 5);
    stairs(L, 213, 5, 1); gap(L, 218, 219); pipe(L, 223, 2, true);
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 2-3 Under the sea, redesigned (owner 2026-12-23: "we are not
  // using the whole screen"). Reef rock ('R') shapes the water from the top of the screen to the seabed, so there is no empty
  // lane to skip along. Open rooms and winding tunnels take turns, each part teaches one thing, coins draw the way (246 x 17):
  // bay (swim up) - tunnel (up and down) - island room (fish circle it) - drains (currents pull down into pits) - split path
  // (coins above, ? blocks below) - shafts (up and down currents) - fish gates - exit pipe
  { const L = W2({ id: 3, name: 'STANLEY BEACH', ar: 'شاطئ ستانلي', theme: 'sea', water: true, waterTop: 2, potMul: 1, w: 246, h: 17, teach: 'Swim: tap jump to stroke up. Currents pull you down or push you up. Jellyfish and fish hurt from every side; only fire kills them', teachAr: 'عوم: دوس نط عشان تطلع لفوق. التيار بيشدك لتحت أو يزقك لفوق. القناديل والسمك بيأذوا من كل ناحية، والنار بس اللي بتموتهم' });
    ground(L, 0, 245);
    // the bay: coins rise and fall to teach the stroke
    kosh(L, 10); [[15, 3], [17, 5], [19, 8], [21, 10], [23, 10], [25, 8]].forEach(([x, k]) => coins(L, x, k)); pot(L, 20);
    reef(L, 0, [[2, 1, 0], [20, 0, 0], [3, 0, 13], [3, 1, 12]]);
    // tunnel 1: up over the hump, down under the overhang
    reef(L, 28, [[3, 1, 12], [3, 2, 11], [4, 4, 11], [9, 5, 13], [3, 4, 11], [3, 2, 9], [6, 0, 7], [4, 0, 8], [3, 0, 10]]);
    [[32, 6], [36, 7], [39, 7], [43, 7], [47, 7], [50, 5], [53, 4], [56, 3], [59, 3]].forEach(([x, k]) => coins(L, x, k)); jelly(L, 42, 11); pot(L, 56);
    cp(L, 68);
    // the island room: over it or under it, two fish circle it
    reef(L, 72, [[2, 1, 13], [2, 4, 13], [2, 1, 13], [18, 0, 0], [2, 0, 12], [3, 0, 8], [2, 0, 12]]);
    slab(L, 82, 91, 5, 9); put(L, 85, 5, 'QRRQ'); coins(L, 83, 11, 8); coins(L, 84, 2, 6); pot(L, 82); pot(L, 90);
    fish(L, 87, 7, { orbit: [8.5, 4], per: 9 }); fish(L, 87, 7, { orbit: [8.5, 4], per: 9, ph: 0.5 }); coins(L, 74, 6, 2);
    // the drains: each hole in the seabed pulls the water down. Rest behind the rocks between them
    gap(L, 113, 115); gap(L, 120, 123); gap(L, 129, 134);
    reef(L, 116, [[1, 1, 11], [2, 3, 9], [1, 1, 11]]); reef(L, 124, [[1, 1, 11], [3, 4, 10], [1, 1, 12]]); reef(L, 135, [[2, 3, 11], [2, 1, 13]]);
    flow(L, 113, 115, 1); flow(L, 120, 123, 1); flow(L, 129, 134, 1);
    coins(L, 113, 9, 3); coins(L, 120, 5, 4); coins(L, 129, 10, 6); 
    cp(L, 142);
    // the split path: coins and patrolling fish above, blocks and seabed enemies below; a window in the middle to change lanes
    reef(L, 147, [[2, 1, 13]]); slab(L, 151, 160, 7, 8); slab(L, 165, 176, 7, 8); put(L, 155, 7, 'QQ'); put(L, 169, 7, 'QRQ');
    coins(L, 152, 10, 8); coins(L, 166, 11, 10); fish(L, 156, 11, { h: 4, per: 5 }); fish(L, 171, 11, { h: 5, per: 5, ph: 0.4 });
    pot(L, 154); pot(L, 159); pot(L, 168); pot(L, 173); jelly(L, 163, 10, 0, 0.5); reef(L, 161, [[1, 1, 0], [2, 2, 0], [1, 1, 0]]);
    // the shafts: over, under, over, under; bubbles lift you up the second, the third pulls you down
    reef(L, 181, [[1, 5, 0], [2, 8, 0]]); reef(L, 190, [[2, 0, 5], [1, 0, 7]]); reef(L, 198, [[1, 7, 0], [2, 8, 0]]); reef(L, 207, [[2, 0, 5], [1, 0, 7]]);
    jelly(L, 187, 8, 1); flow(L, 193, 197, -1); flow(L, 201, 206, 1); for (let k = 3; k <= 11; k += 2) coins(L, 195, k); for (let k = 10; k >= 4; k -= 2) coins(L, 203, k); pot(L, 186);
    cp(L, 213);
    // the fish gates: three swim up and down, wait for each to pass; then down to the pipe
    reef(L, 217, [[2, 2, 12]]); reef(L, 223, [[2, 2, 12]]); reef(L, 229, [[2, 2, 12]]); reef(L, 235, [[2, 0, 10], [4, 0, 8], [2, 0, 6], [3, 15, 0]]);
    fish(L, 221, 7, { v: 5, per: 4.4 }); fish(L, 227, 7, { v: 5, per: 4, ph: 0.3 }); fish(L, 233, 7, { v: 5, per: 3.6, ph: 0.6 }); [[219, 6], [225, 8], [231, 6], [236, 5]].forEach(([x, k]) => coins(L, x, k));
    pipe(L, 238, 3); L.goal = { x: 238, y: row(L, 3), y2: L.GY };                         // no sign: the level ends in a pipe (owner)
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 2-4 The wedding house: sprint gaps, fire bars, shuttles (220 x 17)
  { const L = W2({ id: 4, name: 'A BRIDE FROM ALEXANDRIA', ar: 'عروسة من اسكندرية', theme: 'bride', look: 'evening', potMul: 1.3, w: 220, h: 17, teach: 'Two fire bars at once, longer sprint gaps, shuttles in pairs', teachAr: 'عمودين نار مع بعض، نطات أطول وانت بتجري، ومنصات رايحة جاية' });
    ground(L, 0, 219); ceiling(L);
    kosh(L, 10); pot(L, 15); pot(L, 18);
    coins(L, 21, 1, 8); brazier(L, 30);
    gap(L, 33, 39, true); coins(L, 33, 4, 7);
    firebar(L, 43, 6); pot(L, 46); firebar(L, 49, 6, 5, -1, 1.5);
    cp(L, 53);
    gap(L, 57, 71); plat(L, 58, 2, 'wood_bridge', { ax: 24, per: 2.8 }); plat(L, 63, 3, 'wood_boat', { ax: 24, per: 2.8, ph: 1.4 }); plat(L, 68, 2, 'wood_bridge', { ax: 20, per: 2.4 }); coins(L, 63, 6, 3);
    cp(L, 76);
    gap(L, 80, 89); plat(L, 81, 2, 'wood_lid', { ax: 16, ay: 16, per: 2.8, circle: true }); plat(L, 86, 2, 'wood_lid', { ax: 16, ay: 16, per: 2.8, ph: 1.4, circle: true });
    coins(L, 93, 1, 8); firebar(L, 98, 6, 5, -1);
    gap(L, 104, 110); coins(L, 104, 5, 7);
    plat(L, 115, 2, 'wood_trestle', { ay: 40, per: 3.6 }); put(L, 120, 7, 'TTTQ'); coins(L, 120, 8, 4);
    brazier(L, 123); put(L, 127, 4, 'QTQ'); pot(L, 126); pot(L, 129); pot(L, 132); pot(L, 135);
    cp(L, 140);
    gap(L, 144, 153); plat(L, 145, 2, 'wood_shelf', { ax: 40, per: 3.6 });
    firebar(L, 158, 6); pot(L, 160); pot(L, 163); firebar(L, 166, 6, 5, -1, 0.8);
    gap(L, 170, 175, true); coins(L, 170, 4, 6);
    stairs(L, 180, 4, 1); put(L, 184, 4, 'TTTTTTTT'); coins(L, 184, 5, 8); pot(L, 186); pot(L, 189); pot(L, 192);
    gap(L, 196, 199);
    stairs(L, 203, 5, 1); gap(L, 208, 209); pipe(L, 213, 2, true);
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 2-5 Alexandria streets (dusk): long stomp chains (230 x 20)
  { const L = W2({ id: 5, name: 'ALEXANDRIA AT SUNSET', ar: 'اسكندرية المغربية', theme: 'street', look: 'dusk', layers: 'p1', potMul: 1.35, w: 230, h: 20, teach: 'Longer stomp chains: bounce pot to pot', teachAr: 'دوس ورا بعض أكتر: نط من قلة لقلة' });
    ground(L, 0, 229);
    kosh(L, 10); pot(L, 15); pot(L, 17); pot(L, 19); pot(L, 21);
    gap(L, 26, 29);
    put(L, 34, 4, 'TTTTTTTT'); pot(L, 35, 4); pot(L, 38, 4); pot(L, 41, 4); coins(L, 34, 2, 8);
    pot(L, 48); pot(L, 50); pot(L, 52);
    gap(L, 58, 63); plat(L, 59, 2, 'wood_bridge', { ax: 20, per: 2.4 });
    spring(L, 68, 0); put(L, 70, 8, 'TTQTT'); coins(L, 70, 9, 5);
    pot(L, 75); pot(L, 77); pot(L, 79); pot(L, 81); pot(L, 83);
    cp(L, 90);
    gap(L, 94, 98); coins(L, 94, 5, 5);
    put(L, 102, 4, 'TQTQT'); pot(L, 103); pot(L, 106); pot(L, 109);
    stairs(L, 113, 3, 1); put(L, 117, 4, 'TTTTTTTT'); pot(L, 118, 4); pot(L, 120, 4); pot(L, 122, 4); pot(L, 124, 4);
    gap(L, 129, 134); plat(L, 130, 2, 'wood_lid', { ay: 20, per: 2 });
    pot(L, 139); pot(L, 141); pot(L, 143); put(L, 148, 4, 'QQQ');
    cp(L, 153);
    gap(L, 157, 160); spring(L, 163, 0); put(L, 165, 8, 'TTTTTTTT'); coins(L, 165, 9, 8); pot(L, 166); pot(L, 169); pot(L, 172); pot(L, 175);
    gap(L, 180, 184); plat(L, 181, 2, 'wood_bridge', { ax: 16, per: 2.2 });
    pot(L, 189); pot(L, 191); pot(L, 193); pot(L, 195); gap(L, 199, 202);
    stairs(L, 206, 6, 1); gap(L, 212, 213); pipe(L, 217, 2, true);
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 2-6 Alexandria sewer: crumbles over sea water (230 x 17)
  { const L = W2({ id: 6, name: 'ALEX SEWER', ar: 'بكابورت اسكندرية', theme: 'sewer', wallOn: [1, 1, 0, 1, 0], potMul: 1.4, w: 230, h: 17, teach: 'Crumble bridges with gaps in them: keep moving', teachAr: 'كباري بتقع وفيها فتحات: خليك ماشي' });
    ground(L, 0, 229); ceiling(L);
    kosh(L, 10); pot(L, 16); pot(L, 19);
    gap(L, 23, 26, true); put(L, 23, 0, 'CCCC');
    gap(L, 31, 39); put(L, 31, 0, 'CCCCCCCCC');
    put(L, 43, 4, 'TQT'); coins(L, 43, 6, 3); pot(L, 44); pot(L, 47);
    gap(L, 52, 55); plat(L, 53, 2, 'wood_lid', { ax: 12, per: 2.2 });
    gap(L, 63, 66); stack(L, 60, 2, 'X'); stack(L, 62, 3, 'X');
    cp(L, 72);
    gap(L, 76, 88); put(L, 76, 0, 'CCCC'); put(L, 82, 1, 'CC'); put(L, 85, 0, 'CCCC');
    stack(L, 91, 2, 'X'); put(L, 93, 4, 'TQQT'); pot(L, 98); pot(L, 101); pot(L, 104);
    gap(L, 109, 113); plat(L, 110, 2, 'wood_lid');
    put(L, 118, 3, 'CC'); put(L, 121, 6, 'CC'); put(L, 124, 9, 'TTTTTT'); coins(L, 124, 10, 6); pot(L, 124); pot(L, 127);
    gap(L, 132, 141); put(L, 132, 1, 'CCC'); put(L, 135, 2, 'CCC'); put(L, 138, 1, 'CCC'); coins(L, 135, 5, 3);
    cp(L, 146);
    gap(L, 150, 154); plat(L, 151, 2, 'wood_lid', { ax: 12, per: 2 }); pot(L, 158); pot(L, 161); put(L, 160, 4, 'QTQ');
    gap(L, 166, 174); put(L, 166, 0, 'CCC'); plat(L, 169, 2, 'wood_lid', { ax: 12, per: 2.2 }); put(L, 172, 0, 'CCC');
    cp(L, 178);
    pot(L, 182); pot(L, 185); gap(L, 189, 196); put(L, 189, 1, 'CC'); put(L, 192, 2, 'CC'); put(L, 195, 1, 'CC');
    gap(L, 205, 207); stairs(L, 202, 3, 1); stairs(L, 208, 3, -1);
    pipe(L, 220, 2, true);
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 2-7 Alexandria at night: oil runways into gaps (240 x 22)
  { const L = W2({ id: 7, name: 'ASAFRA BAHARY', ar: 'العصافرة بحري', theme: 'street', look: 'night', layers: 'p1', potMul: 1.45, w: 240, h: 22, teach: 'Wet runways that end at gaps: brake early, jump late', teachAr: 'مية وسخة لحد الحفر: فرمل بدري ونط متأخر' });
    ground(L, 0, 239);
    kosh(L, 10);
    slick(L, 14, 30); put(L, 20, 4, 'TQT'); pot(L, 24); pot(L, 27); gap(L, 31, 35);
    pot(L, 40); pot(L, 43); pot(L, 46);
    slick(L, 48, 66); pipe(L, 55, 2); pot(L, 60); pot(L, 63);
    gap(L, 67, 71);
    cp(L, 77); put(L, 81, 4, 'QTQ');
    for (let x = 87; x <= 92; x++) L.grid[row(L, 3)][x] = 'X'; slick(L, 87, 92, 3); stack(L, 86, 1); coins(L, 87, 5, 6); pot(L, 90, 3);
    pot(L, 97); pot(L, 100);
    slick(L, 101, 105); gap(L, 106, 111); plat(L, 107, 2, 'wood_bridge', { ax: 24, per: 2.6 });
    put(L, 116, 4, 'TQQT'); pot(L, 119); pot(L, 122); pot(L, 125); pot(L, 128);
    slick(L, 130, 141); pot(L, 136); gap(L, 142, 146); coins(L, 142, 5, 5);
    cp(L, 150);
    stairs(L, 154, 4, 1); put(L, 158, 4, 'XXXXXXXX'); slick(L, 158, 165, 4); coins(L, 158, 5, 8); pot(L, 161); pot(L, 164);
    slick(L, 170, 180); gap(L, 181, 185); cp(L, 187); pot(L, 190); pot(L, 193); pot(L, 196); slick(L, 198, 206); gap(L, 207, 211);
    stairs(L, 218, 5, 1); gap(L, 223, 224); pipe(L, 229, 2, true);
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 2-8 Sewers by night (dark, like 1-8): the gauntlet (250 x 17)
  { const L = W2({ id: 8, name: 'SEWER AT NIGHT', ar: 'البكابورت بالليل', theme: 'sewer', wallOn: [0, 1, 1, 0, 1], potMul: 1.5, w: 250, h: 17, teach: 'Everything together, in the dark', teachAr: 'كله مع بعض، في الضلمة' });
    ground(L, 0, 249); ceiling(L);
    kosh(L, 10);
    slick(L, 14, 19); gap(L, 20, 27); put(L, 20, 0, 'CCCCCCCC');
    pot(L, 31); pot(L, 34); pot(L, 37); cp(L, 40);
    gap(L, 44, 53); plat(L, 45, 2, 'wood_bridge', { ax: 24, per: 2.4 }); plat(L, 50, 3, 'wood_lid', { ax: 16, ay: 12, per: 2.2, circle: true });
    put(L, 57, 4, 'TQT');
    spring(L, 63, 0); gap(L, 66, 75); put(L, 69, 1, 'CC'); plat(L, 73, 2, 'wood_lid'); coins(L, 66, 6, 3);
    cp(L, 80); pot(L, 82); pot(L, 85); pot(L, 88);
    gap(L, 92, 101); plat(L, 93, 2, 'wood_lid'); plat(L, 96, 4, 'wood_lid'); plat(L, 99, 2, 'wood_lid');
    slick(L, 105, 116); gap(L, 117, 125); put(L, 120, 1, 'CCC');
    stack(L, 127, 2, 'X'); put(L, 129, 4, 'TQQT'); pot(L, 133); pot(L, 136); pot(L, 139);
    gap(L, 143, 154); plat(L, 144, 2, 'wood_trestle', { ax: 48, per: 3.6 }); plat(L, 150, 3, 'wood_bridge', { ay: 20, per: 2.6 });
    cp(L, 158);
    plat(L, 162, 3, 'wood_bridge'); plat(L, 166, 6, 'wood_lid'); plat(L, 169, 8, 'wood_bridge'); put(L, 173, 10, 'TTTTTTTT'); coins(L, 173, 11, 8); pot(L, 174); pot(L, 178);
    gap(L, 184, 193); put(L, 184, 0, 'CCC'); plat(L, 187, 2, 'wood_lid', { ax: 12, per: 2 }); put(L, 191, 0, 'CCC');
    cp(L, 197);
    slick(L, 200, 209); gap(L, 210, 215); pot(L, 219); pot(L, 222); pot(L, 225);
    spring(L, 229, 0); gap(L, 231, 236); coins(L, 231, 6, 6);
    stairs(L, 239, 4, 1); pipe(L, 246, 2, true);
    LEVELS.push(L); }

  // ---------------------------------------------------------------- 2-9 The wedding house again: final exam + a faster boss (160 x 17)
  { const L = W2({ id: 9, name: 'THE BRIDE AGAIN', ar: 'العروسة تاني', theme: 'bride', look: 'night', potMul: 1.55, bossMul: 1.2, w: 160, h: 17, teach: 'Final exam, then a faster boss: stomp it 3 times', teachAr: 'الامتحان الأخير، وبعدين زعيم أسرع: دوس عليه ٣ مرات' });
    ground(L, 0, 159); ceiling(L);
    kosh(L, 10); brazier(L, 15);
    gap(L, 19, 24); put(L, 19, 0, 'CCCCCC');
    spring(L, 29, 0); put(L, 30, 7, 'TTTQ'); coins(L, 30, 8, 3);
    gap(L, 35, 42); plat(L, 36, 2, 'wood_bridge', { ax: 24, per: 2.4 });
    firebar(L, 46, 6); pot(L, 48); pot(L, 51);
    cp(L, 55); slick(L, 53, 60);
    gap(L, 61, 67); plat(L, 63, 2, 'wood_bridge');   // still: the falafel is the timing (critique 2026-12-31: it was 40 times harder than the rest)
    firebar(L, 70, 6, 5, -1); pot(L, 72); pot(L, 75); put(L, 77, 4, 'QTQ');
    gap(L, 81, 85); put(L, 81, 0, 'CCCCC'); stairs(L, 89, 3, 1); gap(L, 92, 94); stairs(L, 95, 3, -1); firebar(L, 93, 8, 4, 1, 1.5);
    cp(L, 101); brazier(L, 105);
    gap(L, 109, 114); put(L, 109, 0, 'CCCCCC'); firebar(L, 118, 6, 5, 1, 0.6); pot(L, 121);
    cp(L, 124);
    for (let y = L.ceil; y < L.GY; y++) L.grid[y][159] = 'X';                              // arena right wall
    plat(L, 139, 4, 'wood_bridge'); plat(L, 150, 4, 'wood_bridge');   // 4 up: clear of the boss's head
    L.arena = { gateX: 128, x0: 129, x1: 158 };
    L.boss = { tx: 152, row: L.GY - 2, kind: 'amm' };   // the uncle who throws his slippers (owner 2026-12-23)
    L.goalAfterBoss = { x: 155, h: 2 };
    LEVELS.push(L); }

  // winged pots (owner 2026-12-18): 'v' ones bob over pits (time the jump), 'h' ones patrol 3 tiles up (big Hamo walks under).
  // More of them each level; none under water. Sewers fly lower and shorter (low ceilings)
  const FLY = {
    1: L => { flyPot(L, 64, 4, 'v', 4, 2.6); flyPot(L, 92, 4, 'v', 5, 2.4, 0.5); },
    2: L => { flyPot(L, 58, 4, 'v', 4, 2.6); flyPot(L, 188, 4, 'v', 5, 2.4, 0.3); },
    4: L => { flyPot(L, 120, 3, 'h', 6, 3.2); flyPot(L, 165, 3, 'h', 6, 3, 0.5); flyPot(L, 197, 4, 'v', 4, 2.4); },
    5: L => { flyPot(L, 27, 4, 'v', 4, 2.4); flyPot(L, 96, 4, 'v', 5, 2.2, 0.5); flyPot(L, 158, 4, 'v', 4, 2.2, 0.25); },
    6: L => { flyPot(L, 53, 3, 'v', 3, 2.2); flyPot(L, 111, 3, 'v', 3, 2, 0.5); flyPot(L, 152, 3, 'v', 3, 2, 0.25); },
    7: L => { flyPot(L, 69, 4, 'v', 5, 2.2, 0.5); flyPot(L, 144, 4, 'v', 5, 2, 0.25); flyPot(L, 183, 4, 'v', 5, 2, 0.75); },
    8: L => { flyPot(L, 30, 3, 'h', 5, 2.8); flyPot(L, 160, 3, 'h', 5, 2.6, 0.5); flyPot(L, 212, 3, 'v', 3, 2); flyPot(L, 233, 3, 'v', 3, 1.9, 0.5); },
    9: L => { flyPot(L, 21, 4, 'v', 4, 2.2); flyPot(L, 83, 4, 'v', 4, 2, 0.5); },
  };
  for (const L of LEVELS) if (FLY[L.id]) FLY[L.id](L);
  // 20 % longer (owner 2026-12-23), same as World 1: one new section each, with a checkpoint (extend in levels.js)
  const LONG = {
    1: [145, 44, (L, s) => { pot(L, s + 4); pipe(L, s + 7, 2); gap(L, s + 10, s + 13); flyPot(L, s + 12, 4, 'v', 4, 2.4); pipe(L, s + 15, 3); cp(L, s + 20); put(L, s + 23, 4, 'TQTQT'); pot(L, s + 26); pot(L, s + 28);
      stairs(L, s + 30, 3, 1); gap(L, s + 33, s + 36); coins(L, s + 33, 5, 4); stairs(L, s + 37, 3, -1); }],
    2: [34, 46, (L, s) => { pot(L, s + 4); gap(L, s + 8, s + 15); plat(L, s + 9, 2, 'wood_trestle', { ax: 40, per: 3.4 }); cp(L, s + 19); plat(L, s + 22, 3, 'wood_bridge'); plat(L, s + 26, 6, 'wood_lid'); put(L, s + 29, 7, 'TTTTT'); coins(L, s + 29, 8, 5);
      pot(L, s + 25); pot(L, s + 30); gap(L, s + 36, s + 40); plat(L, s + 37, 2, 'wood_lid', { ay: 20, per: 2.4 }); }],
    // the pillars: over, under, over a rock, then two small islands with a fish round each
    3: [107, 49, (L, s) => { reef(L, s + 4, [[1, 3, 0], [2, 6, 0], [1, 3, 0]]); reef(L, s + 11, [[1, 0, 8], [2, 0, 5], [1, 0, 8]]); reef(L, s + 18, [[1, 4, 0], [2, 7, 0], [1, 4, 0]]);
      [[2, 5], [5, 9], [9, 6], [12, 3], [16, 6], [19, 10]].forEach(([d, k]) => coins(L, s + d, k)); pot(L, s + 15); cp(L, s + 24);
      slab(L, s + 29, s + 32, 5, 8); slab(L, s + 38, s + 41, 6, 9); put(L, s + 30, 5, 'QQ'); fish(L, s + 30, 6.5, { orbit: [4.2, 4], per: 6 }); fish(L, s + 39, 7.5, { orbit: [4.2, 4], per: 6, ph: 0.5 });
      coins(L, s + 29, 2, 4); coins(L, s + 38, 12, 4); coins(L, s + 35, 7); pot(L, s + 40); reef(L, s + 46, [[2, 1, 12]]); }],
    4: [177, 44, (L, s) => { pot(L, s + 4); firebar(L, s + 7, 6); gap(L, s + 13, s + 18); coins(L, s + 13, 5, 6); cp(L, s + 22); brazier(L, s + 27); put(L, s + 31, 4, 'TQT'); pot(L, s + 33);
      gap(L, s + 36, s + 40); plat(L, s + 37, 2, 'wood_lid', { ax: 12, ay: 12, per: 2.6, circle: true }); }],
    5: [55, 46, (L, s) => { pot(L, s + 4); pot(L, s + 6); pot(L, s + 8); gap(L, s + 12, s + 16); coins(L, s + 12, 5, 5); put(L, s + 20, 4, 'TTTTTTTT'); pot(L, s + 21, 4); pot(L, s + 23, 4); pot(L, s + 25, 4); coins(L, s + 20, 2, 8);
      cp(L, s + 31); spring(L, s + 34, 0); put(L, s + 36, 8, 'TTQT'); coins(L, s + 36, 9, 4); pot(L, s + 38); pot(L, s + 40); }],
    6: [107, 46, (L, s) => { pot(L, s + 4); gap(L, s + 8, s + 17); put(L, s + 8, 0, 'CCC'); plat(L, s + 12, 2, 'wood_lid', { ax: 8, per: 2.2 }); put(L, s + 15, 0, 'CCC'); cp(L, s + 20); put(L, s + 25, 4, 'TQT'); pot(L, s + 27); pot(L, s + 29);
      gap(L, s + 32, s + 39); put(L, s + 32, 1, 'CC'); put(L, s + 35, 2, 'CC'); put(L, s + 38, 1, 'CC'); }],
    7: [113, 48, (L, s) => { slick(L, s + 3, s + 11); gap(L, s + 12, s + 16); flyPot(L, s + 14, 4, 'v', 4, 2.2); pot(L, s + 19); pot(L, s + 21); cp(L, s + 24); pipe(L, s + 27, 3); slick(L, s + 30, s + 35); gap(L, s + 36, s + 41); plat(L, s + 37, 2, 'wood_bridge', { ax: 20, per: 2.4 }); }],
    8: [103, 50, (L, s) => { pot(L, s + 4); pot(L, s + 7); gap(L, s + 11, s + 19); plat(L, s + 12, 2, 'wood_lid', { ay: 12, per: 2.2 }); plat(L, s + 16, 3, 'wood_lid', { ax: 12, per: 2.2 }); cp(L, s + 23); slick(L, s + 26, s + 33); gap(L, s + 34, s + 38);
      pot(L, s + 42); pot(L, s + 45); }],
    9: [87, 32, (L, s) => { firebar(L, s + 5, 6); pot(L, s + 8); gap(L, s + 12, s + 18); plat(L, s + 13, 2, 'wood_bridge', { ax: 24, per: 2.4 }); cp(L, s + 21); brazier(L, s + 26); }],
  };
  for (const L of LEVELS) extend(L, ...LONG[L.id]);
  LEVELS[0].fes = 31;   // feseekh in the ? block nearest to this column (levels.js)
  for (const L of LEVELS) { if (SIGN[L.id]) L.sign = SIGN[L.id]; L.cps.sort((a, b) => a - b); midPower(L); pickPower(L); domes(L); busRoom(L); }
  LEVELS[2].tips = [{ x: 4, key: 'دوس نط عشان تعوم لفوق', touch: 'دوس A عشان تعوم لفوق' }];
  // castle traps (owner 2026-12-23: World 2's castles 10 percent harder, inspired by the castles of other platformers). jets = primus stoves sunk
  // in the floor that shoot a flame up ([x, start phase 0..1]), hops = burning falafel leaping out of the honey ([x, phase]), slams = copper pots that drop when Hamo
  // comes near and are pulled up again ([x]): walking straight under one is a hit, running past or waiting for it is safe. Each one is first met alone, with room to watch it, then again mixed with something else.
  // out = enemies taken away for them. Dangers counted: 2-4 34 -> 37, 2-9 23 -> 26
  const TRAPS = {
    4: { jets: [[28, 0], [202, 0], [206, 0.5]], hops: [[62, 0], [107, 0.3], [192, 0.6]], slams: [180, 231], out: [163, 181] },
    9: { jets: [[15, 0], [112, 0], [116, 0.5]], hops: [[40, 0], [66, 0.4], [104, 0.2]], slams: [74, 89], out: [51, 75] } };
  for (const L of LEVELS) L.braziers = [];   // no old blue-flame stoves (levels.js)
  for (const L of LEVELS) { const t = TRAPS[L.id]; if (!t) continue; L.jets = t.jets; L.hops = t.hops; L.slams = t.slams;
    L.pots = L.pots.filter(p => p.fly || !t.out.includes(p.tx));
    L.coins = L.coins.filter(c => c.row < L.GY - 2 || !t.jets.some(([x]) => c.tx === x)); }   // no coin inside a flame
  // the big coin of each level (rules in levels.js)
  const BIG = { 1: [[92, 9.4]],                                                                         // bounce off the winged pot over the water
    2: [[194, 8.1], { ledges: [[193, 7]] }],                                                            // back left over the water
    3: [[41, 12.9], { cave: [40, 41, 42].flatMap(x => [[x, 12], [x, 13], [x, 14]]) }],                  // a cave in the rock roof, behind the jellyfish
    4: [[112, 11.1], { ledges: [[111, 10]] }],                                                          // from the high bricks back left
    5: [[106, 16.1], { ledges: [[99, 11], [105, 15]] }],                                                // trampoline, then two ledges up
    6: [[182, 11.1], { ledges: [[181, 10]] }],                                                          // crumbling blocks, top bricks, jump right
    7: [[213, 12.4], { springs: [[213, 4]] }],                                                          // trampoline on the raised wall
    8: [[237, 11.1], { ledges: [[236, 10]] }],                                                          // from the top bricks into the dark
    9: [[125, 8.9]] };                                                                                  // on the fire wheel (big Hamo)
  for (const L of LEVELS) LV.bigCoin(L, ...BIG[L.id]);
  // the boss room (owner 2026-12-25: "an entrance animation"): 6 clear tiles before the wall for its great door, and the wall is closed from the start
  for (const L of LEVELS) if (L.arena) { LV.widen(L, L.arena.gateX, 6); for (let y = L.ceil || 0; y < L.GY; y++) L.grid[y][L.arena.gateX] = 'X'; }
  window.WORLD2 = { LEVELS };
})();
