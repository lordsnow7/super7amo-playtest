// PROTOTYPE - NOT FOR PRODUCTION
// Super 7amo World 1: every tuning value, each with value, min, max and step. The game reads them live (window.CONFIG).
// Movement numbers come from the owner's Gemini "Physics & Mechanics Greybox Lab" (Phases 1-4), which uses 32 px tiles.
// Our tile is 16 px, so every px value below is the lab value / 2.
// Jump HEIGHTS follow the owner's desktop adaptation guide (2026-12-15): short hop ~2 tiles, standing full jump
// ~4 tiles, running full jump ~5 tiles (jump speed grows with run speed between walk and sprint).
// Screen: logical 480 x 270 (30 x 16.9 tiles), 4x at 1080p. Test tools can switch to 384 x 216 or 640 x 360.
(function () { const V = [[384, 216], [480, 270], [640, 360]]; let i = 1; try { const s = localStorage.getItem('s7_view'); if (s !== null && V[+s]) i = +s; } catch (e) { }
  window.VIEW = { W: V[i][0], VH: V[i][1], i, list: V }; })();
window.CONFIG = {
  seed:            { value: 20261215, min: 1, max: 2147483646, step: 1 },
  renderScale:     { value: 4,     min: 2,    max: 8,    step: 2 },     // screen dots per game px. Even, so Hamo (2 art px) and the world (4 art px) both get equal-sized pixels
  // ---- run (px/s, px/s²)
  walkSpeed:       { value: 125,   min: 60,   max: 260,  step: 5 },     // lab 280
  sprintSpeed:     { value: 200,   min: 100,  max: 320,  step: 5 },     // lab 400 (B / Shift)
  groundAccel:     { value: 500,  min: 300,  max: 4000, step: 50 },    // top walk speed in ~0.1 s
  groundDecel:     { value: 625,  min: 300,  max: 4000, step: 50 },
  airControl:      { value: 0.8,  min: 0.2,  max: 1,    step: 0.05 },  // share of ground accel in the air
  runAccel:        { value: 215,   min: 50,   max: 4000, step: 5 },     // walk -> sprint speed-up while B is held (~0.35 s), like Mario's run ramp
  skidDecel:       { value: 650,   min: 200,  max: 4000, step: 10 },    // turning around on the ground (Mario skids ~0.3-0.4 s)
  runKeep:         { value: 10,    min: 0,    max: 30,   step: 1 },     // frames the run speed is kept after B is let go (NES Mario: 10)
  objGravity:      { value: 1163.5, min: 300, max: 3000, step: 0.5 },  // pots, items, boss (not Hamo)
  objMaxFall:      { value: 330,   min: 150,  max: 480,  step: 10 },
  iceAccel:        { value: 325,   min: 50,   max: 1500, step: 25 },    // lab 650 (slick oil / slime)
  iceDecel:        { value: 210,   min: 30,   max: 1500, step: 10 },    // lab 420
  // ---- jump (y points down, so jump speeds are negative)
  jumpVel:         { value: -266.7,  min: -500, max: -150, step: 0.25 },  // standing full jump: 4 tiles (64 px), 0.48 s up
  sprintJumpVel:   { value: -298.1, min: -520, max: -150, step: 0.25 }, // running full jump: 5 tiles (80 px)
  gravityUp:       { value: 555.6,  min: 300, max: 2000, step: 0.05 }, // lab 1551.3
  gravityFall:     { value: 1666.7,  min: 300, max: 3000, step: 0.5 },  // lab 2327
  jumpCutMult:     { value: 2,     min: 1,    max: 6,    step: 0.25 },  // gravity x this while rising with jump released (tap = ~2 tiles)
  maxFall:         { value: 300,   min: 150,  max: 480,  step: 10 },    // stays under half a tile per tick
  coyoteTime:      { value: 0.1,   min: 0,    max: 0.25, step: 0.01 },
  jumpBuffer:      { value: 0.12,  min: 0,    max: 0.25, step: 0.01 },
  cornerNudge:     { value: 4,     min: 0,    max: 8,    step: 1 },     // lab 8 px head-bonk side nudge
  footClip:        { value: 3,     min: 0,    max: 6,    step: 1 },     // lab 6 px ledge catch
  // ---- touch pad
  padDeadZone:     { value: 0.1,   min: 0,    max: 0.3,  step: 0.01 },  // centre of the d-pad that presses nothing (share of its size)
  padBothZone:     { value: 0.22,  min: 0,    max: 0.5,  step: 0.01 },  // thumb between B and A presses both (share of a button)
  // ---- surfaces and objects
  springVel:       { value: -330,  min: -600, max: -200, step: 5 },     // lab -780 (~6 tiles)
  springHoldBoost: { value: 1.15,  min: 1,    max: 1.5,  step: 0.05 },  // holding jump on a spring
  dropThrough:     { value: 0.15,  min: 0.05, max: 0.4,  step: 0.01 },  // Down + Jump on a one-way platform
  platInheritX:    { value: 0.75,  min: 0,    max: 1,    step: 0.05 },  // platform speed kept when jumping off
  platInheritUp:   { value: 0.5,   min: 0,    max: 1,    step: 0.05 },
  crumbleShake:    { value: 0.45,  min: 0.1,  max: 1.5,  step: 0.05 },
  crumbleGone:     { value: 1.2,   min: 0.3,  max: 4,    step: 0.05 },
  platDip:         { value: 1.5,   min: 0,    max: 4,    step: 0.25 }, // how far a platform gives when Hamo lands on it, px (picture only)
  platDipTime:     { value: 0.16,  min: 0.05, max: 0.5,  step: 0.01 },
  platFanFps:      { value: 20,    min: 4,    max: 40,   step: 1 },    // the fans that carry moving platforms
  // the broken wooden platform with red caution tape (owner 2026-12-28): shakes, drops, comes back
  fallShake:       { value: 0.5,   min: 0.2,  max: 1.5,  step: 0.05 }, // seconds from his landing to the drop
  fallGravity:     { value: 420,   min: 100,  max: 1200, step: 20 },   // slow start, so he can still jump off
  fallMax:         { value: 230,   min: 80,   max: 290,  step: 10 },   // never faster than Hamo falls
  fallFar:         { value: 16,    min: 8,    max: 40,   step: 1 },    // tiles it falls before it is gone (about a screen)
  fallBack:        { value: 2.5,   min: 0.5,  max: 8,    step: 0.25 }, // seconds until it is back
  fallBlink:       { value: 0.45,  min: 0,    max: 1.5,  step: 0.05 }, // it blinks this long before it is solid again
  // ---- camera (tiles)
  camLookAhead:    { value: 4,     min: 0,    max: 8,    step: 0.5 },   // guide: 3-5 tiles of forward view
  camDeadZone:     { value: 1.5,   min: 0,    max: 5,    step: 0.25 },  // half-width of the horizontal dead zone
  camGroundLine:   { value: 0.74,  min: 0.5,  max: 0.9,  step: 0.01 },  // where Hamo's feet sit on screen after landing
  runAnimFps:      { value: 24,    min: 8,    max: 40,   step: 1 },     // Hamo run frames per second at walk speed (owner videos: 24)
  skidHold:        { value: 0.22,  min: 0,    max: 0.6,  step: 0.02 },  // the skid pose stays at least this long (s)
  skidMinSpeed:    { value: 60,    min: 10,   max: 200,  step: 5 },     // turning around faster than this shows the skid frame
  camSmoothY:      { value: 0.18,  min: 0.05, max: 0.6,  step: 0.01 },  // seconds the camera takes to glide to a new floor height
  // ---- crouch, big Hamo only (owner 2026-12-24)
  crouchH:         { value: 15,    min: 12,   max: 24,   step: 1 },     // his height while crouched: 15 fits through a one-block gap
  crouchSpeed:     { value: 65,    min: 0,    max: 90,   step: 5 },     // shuffling along while crouched
  crouchSlide:     { value: 320,   min: 40,   max: 900,  step: 10 },    // how fast a running crouch loses speed: smaller = a longer slide
  // ---- feseekh: a star, on top of any other power (owner 2026-12-24)
  fesTime:         { value: 10,    min: 3,    max: 25,   step: 0.5 },   // seconds nothing can hurt him (pits still do)
  fesScore:        { value: 200,   min: 0,    max: 2000, step: 50 },    // points for each enemy he knocks out with it: flat, so it can't flood the score
  fesWarn:         { value: 2,     min: 0.5,  max: 5,    step: 0.1 },   // his own colours flash in between this long before it ends
  fesSpeed:        { value: 62,    min: 20,   max: 140,  step: 2 },     // the fish hops along at this speed ...
  fesBounce:       { value: 250,   min: 100,  max: 420,  step: 10 },    // ... this strongly
  fesCycle:        { value: 5,     min: 2,    max: 30,   step: 1 },     // his colours change every so many frames (60 a second), like an old star
  fesSmell:        { value: 0.42,  min: 0,    max: 1,    step: 0.02 },  // how strong the smell cloud looks
  // ---- Playtest 3 (critique 2026-12-27)
  // ---- the soda can: one life (owner 2026-12-28)
  canWait:         { value: 0.3,   min: 0,    max: 1.5,  step: 0.05 },  // seconds it stands on its box before it slides off
  canSpeed:        { value: 65,    min: 0,    max: 120,  step: 5 },     // px/s it slides, a little faster than the koshary
  musicLowRate:    { value: 1.12,  min: 1,    max: 1.5,  step: 0.01 },  // the level's music when the time runs low (lowTime)
  shopHintAt:      { value: 80,    min: 0,    max: 500,  step: 10 },    // the first time he has this many coins on the map, the shop tag jumps
  phoneText:       { value: 1.5,   min: 1,    max: 2,    step: 0.1 },   // hints and map words on an upright phone, times their normal size
  lifeJump:        { value: 0.6,   min: 0,    max: 2,    step: 0.1 },   // seconds the lives counter jumps after a can
  // ---- Playtest 5 (critique 2026-12-28)
  stompWide:       { value: 3,     min: 0,    max: 6,    step: 0.5 },   // px a stomp reaches past the hurt area on each side and at the top
  wingWait:        { value: 0.35,  min: 0,    max: 1,    step: 0.05 },  // seconds a pot that just lost its wings touches nothing
  platLip:         { value: 0.5,   min: 0,    max: 4,    step: 0.5 },   // px of him that must be over a platform to stand on it (blocks: 0.5 to 1)
  springFree:      { value: 0.75,  min: 0,    max: 1.5,  step: 0.05 },  // seconds after a spring in which letting go of jump does not cut the flight
  bossCrouch:      { value: 0.35,  min: 0,    max: 1,    step: 0.05 },  // seconds the 1-9 boss stands still before each jump (the warning)
  deathSkip:       { value: 0.8,   min: 0.3,  max: 2,    step: 0.1 },   // seconds after a death from which a press starts the next try
  chainLife:       { value: 6,     min: 3,    max: 12,   step: 1 },     // enemies stomped without landing that give a life (once per level try)
  cpSafe:          { value: 2,     min: 0,    max: 5,    step: 0.1 },   // seconds nothing hurts Hamo after he comes back at a checkpoint
  cpBanner:        { value: 0.8,   min: 0.2,  max: 3,    step: 0.1 },   // seconds the word CHECKPOINT stays
  hitStop:         { value: 3,     min: 0,    max: 10,   step: 1 },     // frames the picture holds still on a stomp ...
  hitStopBoss:     { value: 5,     min: 0,    max: 15,   step: 1 },     // ... and on a boss hit
  dustFall:        { value: 250,   min: 50,   max: 300,  step: 10 },    // landing faster than this (px/s) kicks up dust
  shakeTime:       { value: 0.12,  min: 0,    max: 0.6,  step: 0.02 },  // seconds the picture shakes when something heavy lands (off with Fewer flashes)
  lowTime:         { value: 60,    min: 0,    max: 200,  step: 5 },     // seconds left when Hamo complains about the time
  hazeDay:         { value: 0.38,  min: 0,    max: 0.8,  step: 0.02 },  // haze over the street backdrop by day ...
  hazeDusk:        { value: 0.28,  min: 0,    max: 0.8,  step: 0.02 },  // ... and at sunset
  propHaze:        { value: 0.28,  min: 0,    max: 0.6,  step: 0.02 },  // kiosks, garages and carts: how far they fade back (reload to see)
  // ---- power (koshary)
  glideFall:       { value: 45,    min: 10,   max: 200,  step: 5 },     // galabeya cape: fall speed while gliding (hold jump)
  glideBumpWait:   { value: 0.45,  min: 0,    max: 1,    step: 0.05 },  // after his head hits a box, holding jump glides only after this long (s); a new press glides at once
  featherFall:     { value: 22,    min: 5,    max: 80,   step: 1 },     // the galabeya item drifts down this fast (px/s)
  featherSway:     { value: 14,    min: 0,    max: 40,   step: 1 },     // ... swaying this far either side (px)
  featherSwaySpeed:{ value: 2.4,   min: 0.5,  max: 6,    step: 0.1 },
  kosharySpeed:    { value: 50,    min: 0,    max: 120,  step: 5 },     // the koshary box slides like a mushroom
  hurtInvuln:      { value: 2,     min: 0.5,  max: 4,    step: 0.1 },   // seconds of flashing after big -> small
  // ---- enemies
  powerScore:      { value: 1000,  min: 0,    max: 5000, step: 100 },   // points for a new power-up
  repeatScore:     { value: 2000,  min: 0,    max: 9000, step: 100 },   // points for a power-up Hamo already has ...
  repeatCoins:     { value: 5,     min: 0,    max: 50,   step: 1 },   // ... and the shop coins that come with it
  kickScore:       { value: 400,   min: 0,    max: 2000, step: 50 },   // points for the first kick of a dome
  timeScore:       { value: 50,    min: 0,    max: 200,  step: 5 },   // points for each second left at the end of a level
  bigCoinValue:    { value: 50,     min: 5,    max: 200,  step: 5 },    // shop coins for a level's secret big coin (once per save file)
  brickScore:      { value: 50,    min: 0,    max: 500,  step: 10 },   // points for a brick broken by big Hamo
  stickerChance:   { value: 0.75,  min: 0,    max: 1,    step: 0.05 },  // how many pipes carry a sticker (the rest stay clean)
  poleTiles:       { value: 11,    min: 6,    max: 14,   step: 1 },    // goal street-sign pole height in tiles (shorter under a ceiling)
  fireSpeed:       { value: 200,   min: 80,   max: 400,  step: 10 },   // px/s a cigarette fireball flies sideways
  fireBounce:      { value: 180,   min: 80,   max: 400,  step: 10 },   // px/s upward kick each time a fireball hits the floor
  fireMax:         { value: 2,     min: 1,    max: 4,    step: 1 },    // fireballs on screen at once (Mario-like: 2)
  fireBossHits:    { value: 5,     min: 1,    max: 8,    step: 1 },    // fireballs per 1 boss damage
  firePotScore:    { value: 200,   min: 0,    max: 1000, step: 50 },   // points for a pot burnt by a fireball
  smokeEvery:      { value: 0.2,   min: 0.05, max: 1.5,  step: 0.01 }, // s between smoke puffs from the big cigarette
  tipTime:         { value: 3.5,   min: 1,    max: 8,    step: 0.5 },  // s an on-screen level tip stays up
  waterTipTime:    { value: 4.5,   min: 1,    max: 10,   step: 0.5 },   // seconds the one-time dirty-water warning stays
  waterTipDist:    { value: 8,     min: 2,    max: 15,   step: 1 },     // tiles before the first puddle where it appears
  smokePuffs:      { value: 2,     min: 1,    max: 4,    step: 1 },    // puffs per release (thick smoke, owner 2026-12-17)
  smokeAlpha:      { value: 1,     min: 0.3,  max: 1,    step: 0.05 }, // smoke opacity when fresh
  brideTalk:       { value: 2.2,   min: 1,    max: 8,    step: 0.2 },  // s the bride talks to Hamo before the stage is clear (jump skips it)
  brideScore:      { value: 2000,  min: 0,    max: 9000, step: 100 },  // points for reaching the bride (wedding levels have no sign pole)
  busIn:           { value: 0.8,   min: 0.4,  max: 3,    step: 0.1 },  // street ending: s the microbus takes to reverse in
  trainIn:         { value: 1.1,   min: 0.5,  max: 4,    step: 0.1 },  // metro ending: s the train takes to roll in and stop
  trainAccel:      { value: 330,   min: 80,   max: 1200, step: 10 },   // metro ending: how fast it leaves, px/s²
  busWalk:         { value: 115,   min: 50,   max: 220,  step: 5 },    // street ending: Hamo's walk to the door, px/s
  monoSpeed:       { value: 105,   min: 40,   max: 240,  step: 5 },    // 3-2: how fast the monorail drives with Hamo on its roof, px/s
  trainCarry:      { value: 1,     min: 0,    max: 1,    step: 1 },    // the moving train is Hamo's floor in the air too: a jump keeps its place over the roof (0 = the old drifting jump)
  trainNoseOff:    { value: 64,    min: 0,    max: 300,  step: 4 },    // px before the last stop from where Hamo may jump off the front of the train; before that the nose holds him
  monoWarn:        { value: 1.3,   min: 0.4,  max: 4,    step: 0.1 },  // 3-2: s the coupling flashes red before a carriage comes loose
  monoHang:        { value: 1.0,   min: 0.2,  max: 4,    step: 0.1 },  // s a loose carriage stands shaking before it falls
  monoAccel:       { value: 60,    min: 20,   max: 300,  step: 5 },    // how softly it starts and brakes, px/s²
  monoWait:        { value: 0.7,   min: 0,    max: 3,    step: 0.1 },  // from standing on the roof to driving off, s
  busAccel:        { value: 430,   min: 100,  max: 1200, step: 10 },   // street ending: how fast it drives off, px/s²
  ladderClimb:     { value: 120,   min: 40,   max: 300,  step: 5 },    // sewer ending: how fast Hamo climbs the ladder, px/s
  climbStep:       { value: 11,    min: 4,    max: 30,   step: 1 },     // sewer ending: px climbed per hand
  bossDoorTime:    { value: 0.7,   min: 0.2,  max: 2,    step: 0.05 },  // boss room: seconds the great door takes to open
  bossDarkTime:    { value: 0.5,   min: 0.1,  max: 2,    step: 0.05 },  // seconds until the picture is black after he went in
  hallDark:        { value: 0.84,  min: 0,    max: 1,    step: 0.02 },  // 3-4 and 3-9: how dark the wedding hall is away from its lamps
  hallLamp:        { value: 104,   min: 40,   max: 200,  step: 4 },     // how far a wall lantern shines, px
  hallHero:        { value: 0.85,  min: 0,    max: 1,    step: 0.02 },  // light on Hamo in the dark halls (owner 2026-12-31)
  rewardLight:     { value: 0.55,  min: 0,    max: 1,    step: 0.05 },  // light on coins and ? blocks in the dark levels
  signLight:       { value: 0.4,   min: 0,    max: 1,    step: 0.05 },  // light on the wall signs of 3-6 and 3-8
  lampWarm:        { value: 0.6,   min: 0,    max: 1.5,  step: 0.05 },  // lamplight in the halls that are not dark (1 = as strong as 3-9)
  lampCone:        { value: 0.3,   min: 0,    max: 1,    step: 0.02 },  // light cone under the metro and sewer lamps
  bossBubble:      { value: 1.7,   min: 0.5,  max: 4,    step: 0.1 },   // seconds of the boss's first words; his name comes after them
  bossDark:        { value: 0.86,  min: 0,    max: 1,    step: 0.02 },  // how dark the hall is before the lamps come on
  bossCardTime:    { value: 2,     min: 0.5,  max: 5,    step: 0.1 },   // seconds the boss's name stays
  musicVol:        { value: 0.3,   min: 0,    max: 1,    step: 0.02 },  // music loudness when the player's Music slider is at 7
  musicMenu:       { value: 0.8,   min: 0,    max: 1.5,  step: 0.05 },  // start menu, next to a level's music (1)
  musicMap:        { value: 0.7,   min: 0,    max: 1.5,  step: 0.05 },  // map and shop
  musicStory:      { value: 0.35,  min: 0,    max: 1.5,  step: 0.05 },  // under the voices of a story page
  musicTune:       { value: 1,     min: 0,    max: 2,    step: 0.05 },  // start, death, clear and game over tunes
  musicDuck:       { value: 0.45,  min: 0,    max: 1,    step: 0.05 },  // how far the music dips under a big sound
  musicDuckTime:   { value: 0.45,  min: 0,    max: 2,    step: 0.05 },  // seconds it stays down
  musicFade:       { value: 0.5,   min: 0.05, max: 3,    step: 0.05 },  // seconds from one piece to the next
  musicBossRate:   { value: 1.12,  min: 1,    max: 1.5,  step: 0.01 },  // the groom's theme while a boss fights
  musicTrain:      { value: 0.05,  min: 0,    max: 0.2,  step: 0.01 },  // 3-2: the music gets this much faster with every new train
  musicFesRate:    { value: 1.2,   min: 1,    max: 1.6,  step: 0.01 },  // the main theme's phrase while the feseekh works
  deathHold:       { value: 0.7,   min: 0,    max: 1,    step: 0.05 },  // seconds Hamo stands hurt before he falls off the screen
  deathPop:        { value: 400,   min: 200,  max: 800,  step: 10 },    // how high he hops when an enemy gets him (px/s)
  pitHang:         { value: 0.35,  min: 0,    max: 1,    step: 0.05 },  // seconds he hangs at the top of the hop out of a pit
  hurtShow:        { value: 0.4,   min: 0,    max: 1,    step: 0.05 },  // seconds big Hamo's hurt picture shows when a hit makes him small
  pitPop:          { value: 710,   min: 200,  max: 1000, step: 10 },    // how hard he pops back up out of a pit (px/s); green only from the sewer water
  lidTime:         { value: 0.6,   min: 0.1,  max: 2,    step: 0.05 },  // sewer ending: seconds the manhole cover takes to slide open
  suckRange:       { value: 40,    min: 16,   max: 90,   step: 2 },     // sea ending: how close to the pipe's mouth Hamo gets pulled in, px
  suckTime:        { value: 0.85,  min: 0.3,  max: 2,    step: 0.05 },  // sea ending: seconds the pull over the mouth takes
  suckScore:       { value: 2000,  min: 0,    max: 9000, step: 100 },   // sea ending: points for reaching the pipe
  zipScore:        { value: 2000,  min: 0,    max: 9000, step: 100 },  // rooftop ending: points for grabbing the clothesline
  zipAccel:        { value: 320,   min: 80,   max: 1200, step: 10 },   // rooftop ending: how fast Hamo picks up speed on the line, px/s²
  zipSpeed:        { value: 290,   min: 80,   max: 600,  step: 10 },   // rooftop ending: his top speed on the line, px/s
  clearTime:       { value: 1.7,   min: 0.5,  max: 6,    step: 0.1 },  // every ending: s the score card stays before the map
  irisTime:        { value: 0.45,  min: 0.2,  max: 2,    step: 0.05 }, // every ending: s the circle takes to close
  poleSlide:       { value: 130,   min: 40,   max: 300,  step: 10 },   // px/s Hamo and the sign slide down the goal pole
  chandelierTrigger: { value: 112, min: 16,   max: 120,  step: 4 },    // px before a chandelier's centre where Hamo makes it shake
  chandelierDelay: { value: 0.4,   min: 0.1,  max: 1.5,  step: 0.05 }, // seconds a chandelier shakes before it drops
  chandelierGravity: { value: 900, min: 300,  max: 2000, step: 50 },   // px/s^2 a falling chandelier accelerates
  // ---- castle traps of World 2 (2-4 and 2-9, owner 2026-12-23)
  jetOn:           { value: 1.1,   min: 0.3,  max: 4,    step: 0.1 },   // primus stove: seconds the flame shoots up
  jetOff:          { value: 1.7,   min: 0.5,  max: 5,    step: 0.1 },   // ... and seconds it rests, the small warning flame included
  jetWarn:         { value: 0.55,  min: 0.1,  max: 2,    step: 0.05 },   // seconds the small flame warns before the big one
  jetTiles:        { value: 3.2,   min: 1,    max: 8,    step: 0.1 },   // height of the flame in tiles
  hopTiles:        { value: 6,     min: 2,    max: 11,   step: 0.25 },   // burning falafel: how high above the floor it leaps, in tiles
  hopEvery:        { value: 2.7,   min: 1.2,  max: 6,    step: 0.1 },   // seconds from one leap to the next
  hopAir:          { value: 1.35,  min: 0.6,  max: 3,    step: 0.05 },   // seconds it stays in the air
  slamTrigger:     { value: 96,    min: 16,   max: 160,  step: 4 },   // copper pot: px from its centre where Hamo wakes it. 96 = it lands on a walker; running past or waiting is safe
  slamShake:       { value: 0.42,  min: 0.1,  max: 1.5,  step: 0.02 },   // seconds it shakes before it drops
  slamGravity:     { value: 1500,  min: 400,  max: 3000, step: 50 },   // how fast it falls, px/s²
  slamRest:        { value: 0.55,  min: 0.1,  max: 3,    step: 0.05 },   // seconds it stays on the floor
  slamRise:        { value: 62,    min: 10,   max: 300,  step: 2 },   // how fast the chain pulls it back up, px/s
  fireBarSpeed:    { value: 2,     min: 0.5,  max: 5,    step: 0.1 },   // radians per second a fire bar turns (bride's house)
  // the gas cylinder that throws spanners (owner 2026-12-28)
  gasSpeed:        { value: 20,    min: 0,    max: 80,   step: 2 },     // px/s while it paces
  gasRoam:         { value: 24,    min: 0,    max: 96,   step: 4 },     // it paces this far to each side of its place, px
  gasEvery:        { value: 1.5,   min: 0.3,  max: 6,    step: 0.1 },   // s of pacing between two throws
  gasAfterCp:      { value: 1.5,   min: 0,    max: 6,    step: 0.1 },   // extra wait before its first throw when a try starts at a checkpoint
  cpClear:         { value: 8,     min: 0,    max: 20,   step: 1 },     // when a try starts at a checkpoint, walkers this many tiles behind it are left out
  gasFirst:        { value: 0.5,   min: 0,    max: 6,    step: 0.1 },   // ... but only this long before its first throw
  gasAim:          { value: 0.6,   min: 0.2,  max: 2,    step: 0.05 },  // s the arm goes up first (the warning)
  gasAfter:        { value: 0.35,  min: 0.1,  max: 2,    step: 0.05 },  // s it stands after the throw
  gasLob:          { value: 1.0,   min: 0.5,  max: 2,    step: 0.05 },  // s the spanner is in the air
  gasNear:         { value: 56,    min: 0,    max: 120,  step: 4 },     // closer than this it cannot throw, px
  gasFar:          { value: 200,   min: 60,   max: 400,  step: 10 },    // farther than this it does not throw, px
  wakeMargin:      { value: 16,    min: 0,    max: 400,  step: 8 },     // a walking enemy starts moving this many px outside the picture (critique 2026-12-28)
  pitTurn:         { value: 40,    min: 0,    max: 96,   step: 4 },     // ... and turns round this many px before a pit, so the landing place stays free
  potSpeed:        { value: 24,    min: 0,    max: 80,   step: 2 },
  traySpeed:       { value: 230,   min: 120,  max: 320,  step: 10 },   // px/s of the empty tray after Hamo kicks it (faster than his sprint)
  stompBounce:     { value: -195,  min: -400, max: -100, step: 5 },
  stompMargin:     { value: 12,    min: 4,    max: 16,   step: 1 },     // px: feet this far into a pot's top still count as a stomp
  springSafe:      { value: 0.5,   min: 0,    max: 1.5,  step: 0.05 },  // s after a spring launch: any pot Hamo touches is squashed
  stompBounceHeld: { value: -254,  min: -450, max: -100, step: 5 },
  bossSpeed:       { value: 46,    min: 10,   max: 140,  step: 2 },
  bossHp:          { value: 3,     min: 1,    max: 8,    step: 1 },
  ammSpeed:        { value: 32,    min: 0,    max: 120,  step: 2 },     // 2-9 boss (the uncle): walking speed
  ammSafe:         { value: 1.7,   min: 0.6,  max: 4,    step: 0.1 },   // s after a hit when he cannot be hit again (he throws in that time)
  shebshebEvery:   { value: 1.4,   min: 0.5,  max: 6,    step: 0.1 },   // s of walking between two throws (shorter after each hit)
  shebshebAim:     { value: 0.6,   min: 0.2,  max: 2,    step: 0.05 },  // s he holds the slipper up before throwing (the warning)
  shebshebSpeed:   { value: 140,   min: 60,   max: 300,  step: 5 },     // the straight throw, px/s
  shebshebLob:     { value: 1.0,   min: 0.5,  max: 2,    step: 0.05 },  // s the high throw is in the air
  qrSpeed:         { value: 40,    min: 0,    max: 140,  step: 2 },     // 3-9 boss (the QR code): walking speed
  qrEvery:         { value: 1.0,   min: 0.3,  max: 4,    step: 0.1 },   // s of walking between two attacks (shorter after each hit)
  qrBubble:        { value: 150,   min: 60,   max: 180,  step: 5 },     // px above the floor of the QR boss's bubble: over the highest cake
  qrNear:          { value: 48,    min: 0,    max: 120,  step: 4 },     // px: no ray upwards while Hamo is in the air this close, coming down on him
  qrArm:           { value: 0.08,  min: 0,    max: 0.5,  step: 0.02 },  // s before a new ray can hurt
  qrAim:           { value: 0.65,  min: 0.2,  max: 2,    step: 0.05 },  // s his eyes glow red before he shoots (the warning)
  qrRaySpeed:      { value: 150,   min: 60,   max: 320,  step: 5 },     // his short laser rays, px/s
  qrRays:          { value: 5,     min: 1,    max: 16,   step: 1 },     // never more rays than this in the room: the oldest goes out
  qrWaveUp:        { value: 0.22,  min: 0,    max: 1,    step: 0.02 },  // s a laser wave needs to rise before it runs and hurts
  qrBounces:       { value: 3,     min: 0,    max: 12,   step: 1 },     // how often a ray bounces off walls, floor and ceiling before it goes out
  qrSafe:          { value: 2.4,   min: 0.6,  max: 6,    step: 0.1 },   // s after a hit when he cannot be hit again: time for his answer, a jump and then a shot
  qrCrouch:        { value: 0.4,   min: 0.1,  max: 1.5,  step: 0.05 },  // s he ducks before he jumps (the warning)
  qrJump:          { value: 400,   min: 200,  max: 520,  step: 10 },    // his jump, px/s up
  qrWave:          { value: 150,   min: 60,   max: 320,  step: 5 },     // the two laser waves that run along the floor when he lands, px/s
  // ---- World 2: swimming (2-3) and the jellyfish (owner 2026-12-18)
  swimStroke:      { value: -150,  min: -320, max: -60,  step: 10 },    // px/s up per press of jump under water
  swimGravity:     { value: 300,   min: 80,   max: 900,  step: 20 },    // px/s² sinking pull
  swimMaxSink:     { value: 70,    min: 20,   max: 200,  step: 5 },     // px/s top sinking speed
  swimStartFps:    { value: 40,    min: 10,   max: 90,   step: 5 },     // frames/s from standing to swimming (and back when he lands)
  swimFloatFps:    { value: 8,     min: 2,    max: 30,   step: 1 },     // frames/s while he only floats
  swimPullTime:    { value: 0.18,  min: 0.05, max: 0.6,  step: 0.01 },  // s for the fast half of a stroke
  swimReturnTime:  { value: 0.42,  min: 0.1,  max: 1.2,  step: 0.02 },  // s for the arms to come back
  lagSurf:         { value: 6,     min: 0,    max: 14,   step: 1 },     // 3-3: how far the lagoon's water lies below the street, px
  lagHop:          { value: 0.92,  min: 0.6,  max: 1.2,  step: 0.02 },  // 3-3: jump out of the water, times a normal jump
  lagHopNear:      { value: 12,    min: 4,    max: 30,   step: 1 },     // 3-3: how close to the surface his middle must be to jump out, px
  lagDrag:         { value: 1100,  min: 200,  max: 4000, step: 50 },    // 3-3: how fast the water stops a fall, px/s²
  lagPlant:        { value: 0.75,  min: 0.3,  max: 1,    step: 0.05 },  // how much of a floating plant stands above the water
  swimSpeed:       { value: 90,    min: 40,   max: 200,  step: 5 },     // px/s top side speed while swimming
  flowDown:        { value: 260,   min: 0,    max: 700,  step: 20 },    // px/s² extra pull of a downward current (over the drains)
  flowDownMax:     { value: 130,   min: 60,   max: 260,  step: 5 },     // px/s top sinking speed inside it
  flowUp:          { value: 440,   min: 300,  max: 900,  step: 20 },    // px/s² push of an upward current (must beat swimGravity)
  flowUpMax:       { value: 105,   min: 40,   max: 220,  step: 5 },     // px/s top rising speed inside it
  jellyPulse:      { value: 55,    min: 10,   max: 140,  step: 5 },     // px/s up during a jellyfish pulse
  jellySink:       { value: 16,    min: 4,    max: 60,   step: 2 },     // px/s drift down between pulses
  flySpeed:        { value: 1,     min: 0.3,  max: 3,    step: 0.1 },   // winged pots: 1 = each one keeps its own round-trip time
  // ---- run rules
  lives:           { value: 3,     min: 1,    max: 9,    step: 1 },
  levelTime:       { value: 400,   min: 60,   max: 999,  step: 10 },
  oneUpPrice:      { value: 200,   min: 5,    max: 500,  step: 5 },     // البقال shop
  koshPrice:       { value: 80,    min: 5,    max: 500,  step: 5 },     // koshary in the shop: makes Hamo big
  galPrice:        { value: 150,   min: 10,   max: 500,  step: 10 },    // galabeya in the shop (owner 2026-12-17)
  packPrice:       { value: 150,   min: 10,   max: 500,  step: 10 },    // cigarette pack in the shop
  shopMaxLives:    { value: 9,     min: 3,    max: 99,   step: 1 },     // the shop sells no more lives from here on (critique 2026-12-28)
  mapGuard:        { value: 0.4,   min: 0,    max: 2,    step: 0.1 },   // seconds B and START do nothing after the map opens (people still mash them)
  buyGuard:        { value: 0.35,  min: 0,    max: 1,    step: 0.05 },  // seconds between two presses that count in the shop
  autoWalkWait:    { value: 0.6,   min: 0,    max: 3,    step: 0.1 },   // after a first clear Hamo waits this long, then walks to the next level
};
window.C = k => window.CONFIG[k].value;

// Controls feel presets (owner 2026-12-16, after comparing NES / SNES / Game Boy / modern Mario):
// 'mario' = weight like Mario (0.25 s to walk speed, little slide, hang then fall 3x harder, run kept 10 frames),
// same 4 / 5 tile jump heights and about the same jump length. 'old' = the v7.7 numbers. The test tools switch them.
window.FEEL_PRESETS = {
  mario: {},
  old: { walkSpeed: 140, groundAccel: 1300, groundDecel: 1500, airControl: 0.65, runAccel: 1300, skidDecel: 1500, runKeep: 0,
    jumpVel: -315, sprintJumpVel: -352.3, gravityUp: 775.65, gravityFall: 1163.5, maxFall: 330, springVel: -390, stompBounce: -230, stompBounceHeld: -300 },
};
for (const k in FEEL_PRESETS.old) FEEL_PRESETS.mario[k] = CONFIG[k].value;
(function () { let f = 'mario'; try { f = localStorage.getItem('s7_feel') || 'mario'; } catch (e) { } if (!FEEL_PRESETS[f]) f = 'mario';
  window.FEEL = f; for (const k in FEEL_PRESETS[f]) CONFIG[k].value = FEEL_PRESETS[f][k]; })();
