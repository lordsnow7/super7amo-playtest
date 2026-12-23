// Speech bubbles: ONE fixed look for every bubble in the game, drawn in code (owner rule 2026-12-23: plain white, no pictures).
// To add a line: put its text in TEXT (one entry per row) and call say('key', ...) in game.js. Never draw a bubble another way.
// Hints and banners are NOT bubbles: they stay see-through black with white text (game.js).
(() => {
  const STYLE = { font: 'Tahoma, "Segoe UI", Arial', weight: 'bold', size: 10, line: 13, padX: 8, padY: 5, radius: 6, border: 0.75, tailW: 7, tailH: 6,
    fill: '#ffffff', edge: '#1a1a1a', text: '#111111', baseTime: 1.2, timePerLetter: 0.06 };   // sizes in game px, times in s
  const TEXT = {
    shokok: ['مفيش شكك يا أستاذ!'], ana: ['مش أنا!'], hamd: ['الحمد لله'], satr: ['يا ساتر!'],
    aqbalek: ['عقبالك يا حمو!'], emta: ['إمتى نفرح بيك؟'], groom: ['العريس وصل!'], lolo: ['لولولولي!'], shebsheb: ['خد الشبشب ده!'], taala: ['تعالى هنا يا واد!'], qesma: ['شكرًا يا حمو', 'بس كل حاجة قسمة ونصيب'],
    umbrella: ['الشمسية بـ ٢٠٠ جنيه يا باشا', 'والكرسي لوحده!'], gelato: ['جيلاتي يا باشا؟', 'مانجا ولا فراولة؟'] };
  const K = 4, sizes = {}, pics = new Map(), canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const font = () => `${STYLE.weight} ${STYLE.size * K}px ${STYLE.font}`;
  /** Size of a bubble's body in game px, without its tail. */
  function measure(key) { if (sizes[key]) return sizes[key]; const g = canvas(4, 4).getContext('2d'); g.font = font(); g.direction = 'rtl';
    const w = Math.max(...TEXT[key].map(t => g.measureText(t).width)) / K; return sizes[key] = [Math.ceil(w + STYLE.padX * 2), TEXT[key].length * STYLE.line + STYLE.padY * 2]; }
  /** How long a line stays up, by its length. */
  const readTime = key => STYLE.baseTime + STYLE.timePerLetter * TEXT[key].join(' ').length;
  /** The finished bubble picture with its tail tip at tx (game px from its left edge). */
  function picture(key, tx) { const [w, h] = measure(key), s = STYLE, lo = s.radius + s.tailW; tx = Math.round(Math.max(lo, Math.min(w - lo, tx))); const id = key + tx; if (pics.has(id)) return pics.get(id);
    const c = canvas((w + 2) * K, (h + s.tailH + 2) * K), g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(K, 0, 0, K, K, K);
    const r = s.radius, lean = tx < w / 2 ? 1 : -1, a = tx + (lean > 0 ? s.tailW : 0), b = tx + (lean > 0 ? 0 : -s.tailW);   // the tail leans towards the middle, its tip on the speaker
    g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.lineTo(a, h); g.lineTo(tx, h + s.tailH); g.lineTo(b, h); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.closePath();
    g.fillStyle = s.fill; g.fill(); g.lineWidth = s.border; g.lineJoin = 'round'; g.strokeStyle = s.edge; g.stroke();
    const d = g.getImageData(0, 0, c.width, c.height), p = d.data, hex = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)), F = hex(s.fill), E = hex(s.edge);   // hard pixel edges
    for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 128) { p[i + 3] = 0; continue; } const q = p[i] < 140 ? E : F; p[i] = q[0]; p[i + 1] = q[1]; p[i + 2] = q[2]; p[i + 3] = 255; } g.putImageData(d, 0, 0);
    g.setTransform(1, 0, 0, 1, K, K); g.font = font(); g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = s.text;
    TEXT[key].forEach((t, i) => g.fillText(t, w * K / 2, (s.padY + (i + 0.5) * s.line) * K)); pics.set(id, c); return c; }
  /** Where along the bubble its tail should sit: the first spot whose body is on screen and hides no block. cost(x, y, w, h) counts what it would cover. */
  function pick(key, ax, ay, cost) { const [w, h] = measure(key); let best = 0.25, low = Infinity; for (const f of [0.25, 0.75, 0.5, 0.1, 0.9]) { const n = cost(ax - w * f, ay - h - STYLE.tailH, w, h); if (n < low) { low = n; best = f; } } return best; }
  /** Draws the bubble with its tail tip at (ax, ay) on screen, kept inside the view; f comes from pick(). */
  function draw(g, key, ax, ay, f, viewW) { const [w, h] = measure(key), x = Math.max(4, Math.min(viewW - w - 4, ax - w * f)), c = picture(key, ax - x);
    g.drawImage(c, Math.round(x * K) / K - 1, Math.round((ay - h - STYLE.tailH) * K) / K - 1, c.width / K, c.height / K); }
  window.BUBBLES = { STYLE, TEXT, measure, readTime, pick, draw };
})();
