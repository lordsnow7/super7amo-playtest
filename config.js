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
  walkSpeed:       { value: 140,   min: 60,   max: 260,  step: 5 },     // lab 280
  sprintSpeed:     { value: 200,   min: 100,  max: 320,  step: 5 },     // lab 400 (B / Shift)
  groundAccel:     { value: 1300,  min: 300,  max: 4000, step: 50 },    // top walk speed in ~0.1 s
  groundDecel:     { value: 1500,  min: 300,  max: 4000, step: 50 },
  airControl:      { value: 0.65,  min: 0.2,  max: 1,    step: 0.05 },  // share of ground accel in the air
  iceAccel:        { value: 325,   min: 50,   max: 1500, step: 25 },    // lab 650 (slick oil / slime)
  iceDecel:        { value: 210,   min: 30,   max: 1500, step: 10 },    // lab 420
  // ---- jump (y points down, so jump speeds are negative)
  jumpVel:         { value: -315,  min: -500, max: -150, step: 0.25 },  // standing full jump: 4 tiles (64 px)
  sprintJumpVel:   { value: -352.3, min: -520, max: -150, step: 0.25 }, // running full jump: 5 tiles (80 px)
  gravityUp:       { value: 775.65,  min: 300, max: 2000, step: 0.05 }, // lab 1551.3
  gravityFall:     { value: 1163.5,  min: 300, max: 3000, step: 0.5 },  // lab 2327
  jumpCutMult:     { value: 2,     min: 1,    max: 6,    step: 0.25 },  // gravity x this while rising with jump released (tap = ~2 tiles)
  maxFall:         { value: 330,   min: 150,  max: 480,  step: 10 },    // stays under half a tile per tick
  coyoteTime:      { value: 0.1,   min: 0,    max: 0.25, step: 0.01 },
  jumpBuffer:      { value: 0.12,  min: 0,    max: 0.25, step: 0.01 },
  cornerNudge:     { value: 4,     min: 0,    max: 8,    step: 1 },     // lab 8 px head-bonk side nudge
  footClip:        { value: 3,     min: 0,    max: 6,    step: 1 },     // lab 6 px ledge catch
  // ---- surfaces and objects
  springVel:       { value: -390,  min: -600, max: -200, step: 5 },     // lab -780 (~6 tiles)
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
  skidMinSpeed:    { value: 60,    min: 10,   max: 200,  step: 5 },     // turning around faster than this shows the skid frame
  camSmoothY:      { value: 0.18,  min: 0.05, max: 0.6,  step: 0.01 },  // seconds the camera takes to glide to a new floor height
  // ---- power (koshary)
  kosharySpeed:    { value: 50,    min: 0,    max: 120,  step: 5 },     // the koshary box slides like a mushroom
  hurtInvuln:      { value: 2,     min: 0.5,  max: 4,    step: 0.1 },   // seconds of flashing after big -> small
  // ---- enemies
  brickScore:      { value: 50,    min: 0,    max: 500,  step: 10 },   // points for a brick broken by big Hamo
  chandelierTrigger: { value: 56,  min: 16,   max: 120,  step: 4 },    // px before a chandelier's centre where Hamo makes it shake
  chandelierDelay: { value: 0.4,   min: 0.1,  max: 1.5,  step: 0.05 }, // seconds a chandelier shakes before it drops
  chandelierGravity: { value: 900, min: 300,  max: 2000, step: 50 },   // px/s^2 a falling chandelier accelerates
  fireBarSpeed:    { value: 2,     min: 0.5,  max: 5,    step: 0.1 },   // radians per second a fire bar turns (bride's house)
  potSpeed:        { value: 24,    min: 0,    max: 80,   step: 2 },
  stompBounce:     { value: -230,  min: -400, max: -100, step: 5 },
  stompBounceHeld: { value: -300,  min: -450, max: -100, step: 5 },
  bossSpeed:       { value: 46,    min: 10,   max: 140,  step: 2 },
  bossHp:          { value: 3,     min: 1,    max: 8,    step: 1 },
  // ---- run rules
  lives:           { value: 3,     min: 1,    max: 9,    step: 1 },
  levelTime:       { value: 400,   min: 60,   max: 999,  step: 10 },
  oneUpPrice:      { value: 30,    min: 5,    max: 200,  step: 5 },     // البقال shop
};
window.C = k => window.CONFIG[k].value;
