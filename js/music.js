// PROTOTYPE - NOT FOR PRODUCTION
// Background music (owner 2026-12-25). The game says every frame what it wants to hear (game.js, musicWant); this file loads,
// loops, blends and dips it. Pieces are cut by tools/nes_test/cut_music.py; volumes and speeds are in config.js (music*).
window.MUSIC = (() => {
  // seconds of each loop (the file has PAD s more on both ends, so MP3's own silence is never heard). Tunes that play once: 0
  const LEN = { menu: 12.6306, map: 18.28, street: 36.56, night: 41.5246, roofs: 27.42, sewer1: 18.64, sewer2: 18.64, sea: 22.1905, hall: 27.96, castle: 36.92, win: 12, fes: 9.14, start: 0, death: 0, over: 0 };
  const PAD = 0.25, KEEP = 4, PAIR = { sewer1: 'sewer2', sewer2: 'sewer1' }, FILE = location.protocol === 'file:', C = k => CONFIG[k].value;
  const DUCK = new Set(['die', 'boss', 'crash', 'bigcoin', 'oneup', 'grow', 'shrink', 'fes', 'lid', 'thud', 'yell', 'doorSlam', 'clear', 'suck']);
  const files = {}, bufs = {}, fail = {}, pos = {}; let ac = null, bus = null, cur = null, tune = null, used = [], duckT = 0, level = 0, waitT = 0;
  const file = k => files[k] = files[k] || BOOT.get('assets/music/' + k + '.mp3', 'music', b => b.arrayBuffer());
  // decoded music is big, so only the short tunes and the last few loops stay ready; the small files are kept
  function ready(k) { if (FILE || !ac || fail[k]) return null; if (LEN[k]) { if (k !== 'win') used = [k, ...used.filter(u => u !== k)];   /* the victory tune must start on the touch, so it always stays ready */
     for (const u of used.splice(KEEP)) if (bufs[u] && !(cur && cur.k === u)) delete bufs[u]; }
    if (!bufs[k]) bufs[k] = { p: file(k).then(a => new Promise((ok, no) => ac.decodeAudioData(a.slice(0), ok, no))).then(b => { if (bufs[k]) bufs[k].b = b; }).catch(e => { console.warn('music', k, e && e.message); fail[k] = 1; }) };
    return bufs[k].b || null; }
  const at = c => { const n = LEN[c.k]; return (((c.off + (ac.currentTime - c.t) * c.rate) % n) + n) % n; };
  function fade(c, s) { const t = ac.currentTime; c.g.gain.cancelScheduledValues(t); c.g.gain.setTargetAtTime(0, t, s / 4); try { c.s.stop(t + s + 0.1); } catch (e) { } }
  function stop(s = C('musicFade')) { if (cur) { pos[cur.k] = at(cur); fade(cur, s); cur = null; } }
  function voice(k, b, vol) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = vol; s.connect(g); g.connect(bus); return { k, s, g, vol }; }
  function play(k, b, w) { const old = cur, off = old && PAIR[k] === old.k ? at(old) : pos[k] || 0;   // the two sewer parts swap in the middle of the tune, on the beat
    if (old) stop(w.now ? 0.08 : undefined); else if (tune && tune.k !== 'start') fade(tune, 0.6); const c = cur = voice(k, b, w.vol); c.off = off; c.rate = w.rate || 1; c.t = ac.currentTime;
    c.s.playbackRate.value = c.rate; c.s.loop = true; c.s.loopStart = PAD; c.s.loopEnd = PAD + LEN[k]; c.g.gain.setValueAtTime(0.0001, c.t); c.g.gain.setTargetAtTime(w.vol, c.t, w.now ? 0.003 : old ? C('musicFade') / 4 : 0.02); c.s.start(c.t, PAD + off); }
  // w = { k, vol, rate } what should be heard now, or null for silence
  function step(audio, w, vol) {
    if (!audio || FILE) return; if (!ac) { ac = audio; bus = ac.createGain(); bus.gain.value = 0; bus.connect(ac.destination); for (const k in LEN) if (!LEN[k] || k === 'win') ready(k); }
    const t = ac.currentTime, goal = (level = vol) * (t < duckT ? C('musicDuck') : 1); bus.gain.setTargetAtTime(goal, t, goal < bus.gain.value ? 0.03 : 0.15);
    if (!w || !vol) { if (cur) stop(0.15); return; }
    if (cur && cur.k === w.k) { if (cur.vol !== w.vol) { cur.vol = w.vol; cur.g.gain.setTargetAtTime(w.vol, t, 0.1); }
      if (cur.rate !== (w.rate || 1)) { cur.off = at(cur); cur.t = t; cur.rate = w.rate || 1; cur.s.playbackRate.setValueAtTime(cur.rate, t); } return; }
    if (t < waitT) return; const b = ready(w.k); if (b) play(w.k, b, w); else if (cur && PAIR[w.k] !== cur.k) stop(); }
  // a short tune over everything else. false = not possible now (muted, not loaded yet): the game plays its old blip instead
  function once(k) { if (!ac || !level) return false; const b = ready(k); if (!b) return false; stop(0.08); if (tune) fade(tune, 0.05);
    const c = tune = voice(k, b, C('musicTune')); c.s.onended = () => { if (tune === c) tune = null; }; c.s.start(); if (k === 'start') waitT = ac.currentTime + b.duration; return true; }
  return { step, once, LEN, duck: k => { if (ac && DUCK.has(k)) duckT = ac.currentTime + C('musicDuckTime'); }, reset: () => { stop(0.1); for (const k in pos) delete pos[k]; if (ac) waitT = 0; },
    warm: k => { ready(k); },   // unpack it now, so it can start at once later
    want: k => { if (!FILE) file(k).catch(() => { }); }, get now() { return { k: cur && cur.k, rate: cur && cur.rate, vol: cur && cur.vol, at: cur && ac ? at(cur) : 0, tune: tune && tune.k, bus: bus && bus.gain.value, fail: Object.keys(fail), ready: Object.keys(bufs).filter(k => bufs[k].b) }; } };
})();
