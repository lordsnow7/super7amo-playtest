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
  // ---- camera (tiles)
  camLookAhead:    { value: 4,     min: 0,    max: 8,    step: 0.5 },   // guide: 3-5 tiles of forward view
  camDeadZone:     { value: 1.5,   min: 0,    max: 5,    step: 0.25 },  // half-width of the horizontal dead zone
  camGroundLine:   { value: 0.74,  min: 0.5,  max: 0.9,  step: 0.01 },  // where Hamo's feet sit on screen after landing
  runAnimFps:      { value: 24,    min: 8,    max: 40,   step: 1 },     // Hamo run frames per second at walk speed (owner videos: 24)
  skidHold:        { value: 0.22,  min: 0,    max: 0.6,  step: 0.02 },  // the skid pose stays at least this long (s)
  skidMinSpeed:    { value: 60,    min: 10,   max: 200,  step: 5 },     // turning around faster than this shows the skid frame
  camSmoothY:      { value: 0.18,  min: 0.05, max: 0.6,  step: 0.01 },  // seconds the camera takes to glide to a new floor height
  // ---- power (koshary)
  glideFall:       { value: 45,    min: 10,   max: 200,  step: 5 },     // galabeya cape: fall speed while gliding (hold jump)
  featherFall:     { value: 22,    min: 5,    max: 80,   step: 1 },     // the galabeya item drifts down this fast (px/s)
  featherSway:     { value: 14,    min: 0,    max: 40,   step: 1 },     // ... swaying this far either side (px)
  featherSwaySpeed:{ value: 2.4,   min: 0.5,  max: 6,    step: 0.1 },
  kosharySpeed:    { value: 50,    min: 0,    max: 120,  step: 5 },     // the koshary box slides like a mushroom
  hurtInvuln:      { value: 2,     min: 0.5,  max: 4,    step: 0.1 },   // seconds of flashing after big -> small
  // ---- enemies
  brickScore:      { value: 50,    min: 0,    max: 500,  step: 10 },   // points for a brick broken by big Hamo
  poleTiles:       { value: 11,    min: 6,    max: 14,   step: 1 },    // goal street-sign pole height in tiles (shorter under a ceiling)
  fireSpeed:       { value: 200,   min: 80,   max: 400,  step: 10 },   // px/s a cigarette fireball flies sideways
  fireBounce:      { value: 180,   min: 80,   max: 400,  step: 10 },   // px/s upward kick each time a fireball hits the floor
  fireMax:         { value: 2,     min: 1,    max: 4,    step: 1 },    // fireballs on screen at once (Mario-like: 2)
  fireBossHits:    { value: 3,     min: 1,    max: 8,    step: 1 },    // fireballs per 1 boss damage
  firePotScore:    { value: 200,   min: 0,    max: 1000, step: 50 },   // points for a pot burnt by a fireball
  smokeEvery:      { value: 0.2,   min: 0.05, max: 1.5,  step: 0.01 }, // s between smoke puffs from the big cigarette
  tipTime:         { value: 3.5,   min: 1,    max: 8,    step: 0.5 },  // s an on-screen level tip stays up
  smokePuffs:      { value: 2,     min: 1,    max: 4,    step: 1 },    // puffs per release (thick smoke, owner 2026-12-17)
  smokeAlpha:      { value: 1,     min: 0.3,  max: 1,    step: 0.05 }, // smoke opacity when fresh
  poleSlide:       { value: 130,   min: 40,   max: 300,  step: 10 },   // px/s Hamo and the sign slide down the goal pole
  chandelierTrigger: { value: 56,  min: 16,   max: 120,  step: 4 },    // px before a chandelier's centre where Hamo makes it shake
  chandelierDelay: { value: 0.4,   min: 0.1,  max: 1.5,  step: 0.05 }, // seconds a chandelier shakes before it drops
  chandelierGravity: { value: 900, min: 300,  max: 2000, step: 50 },   // px/s^2 a falling chandelier accelerates
  fireBarSpeed:    { value: 2,     min: 0.5,  max: 5,    step: 0.1 },   // radians per second a fire bar turns (bride's house)
  potSpeed:        { value: 24,    min: 0,    max: 80,   step: 2 },
  stompBounce:     { value: -195,  min: -400, max: -100, step: 5 },
  stompMargin:     { value: 12,    min: 4,    max: 16,   step: 1 },     // px: feet this far into a pot's top still count as a stomp
  springSafe:      { value: 0.5,   min: 0,    max: 1.5,  step: 0.05 },  // s after a spring launch: any pot Hamo touches is squashed
  stompBounceHeld: { value: -254,  min: -450, max: -100, step: 5 },
  bossSpeed:       { value: 46,    min: 10,   max: 140,  step: 2 },
  bossHp:          { value: 3,     min: 1,    max: 8,    step: 1 },
  // ---- run rules
  lives:           { value: 3,     min: 1,    max: 9,    step: 1 },
  levelTime:       { value: 400,   min: 60,   max: 999,  step: 10 },
  oneUpPrice:      { value: 30,    min: 5,    max: 200,  step: 5 },     // البقال shop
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
