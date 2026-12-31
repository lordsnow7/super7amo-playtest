// Speech bubbles: ONE fixed look for every bubble in the game, drawn in code (owner rule 2026-12-23: plain white, no pictures).
// To add a line: put its text in TEXT (one entry per row) and call say('key', ...) in game.js. Never draw a bubble another way.
// Hints and banners are NOT bubbles: they stay see-through black with white text (game.js).
(() => {
  const STYLE = { font: 'Tahoma, "Segoe UI", Arial', weight: 'bold', size: 10, line: 13, padX: 8, padY: 5, radius: 6, border: 0.75, tailW: 7, tailH: 6,
    fill: '#ffffff', edge: '#1a1a1a', text: '#111111', baseTime: 1.2, timePerLetter: 0.06 };   // sizes in game px, times in s
  const TEXT = {
    shokok: ['مفيش شكك يا أستاذ!'], sh_in: ['نورت المحل يا حمو!'], sh_ask: ['متأكد؟ مفيش ترجيع!'], sh_gal: ['هتسيب الجلابية؟'], sh_pack: ['هتسيب السجاير؟'], sh_yum: ['بالهنا والشفا!'], sh_ok: ['تسلم إيدك!'], sh_have: ['ما هي معاك!'], sh_big: ['ما إنت كبير أصلاً!'], sh_full: ['سيب حاجة للزباين!'], ana: ['مش أنا!'], hamd: ['الحمد لله'], satr: ['يا ساتر!'],
    aqbalek: ['عقبالك يا حمو!'], emta: ['إمتى نفرح بيك؟'], groom: ['العريس وصل!'], lolo: ['لولولولي!'], dahr: ['آه يا ضهري!'], shebsheb: ['خد الشبشب ده!'], qrcode: ['الكود مش مقري!'], qr_min: ['إنت داخل لمين؟'], qr_amn1: ['اسمك في الكشف؟'], qr_amn2: ['معاك دعوة؟'], qr_amn3: ['فين سكرين شوت الكود؟'], qr_amn4: ['رقم الفيلا كام؟'], qr_amn5: ['بلّغت الأمن إنك جاي؟'], qr_amn6: ['ديليفري ولا ضيف؟'], qr_amn7: ['العروسة عارفة إنك جاي؟'], qr_amn8: ['داخل بالفانلة كده؟'], qr_amn9: ['حد يضمنك جوه؟'],   // the QR manager's security questions (owner 2026-12-28)
    taala: ['تعالى هنا يا واد!'], qesma: ['شكرًا يا حمو', 'بس كل حاجة قسمة ونصيب'],
    umbrella: ['الشمسية بـ ٢٠٠ جنيه يا باشا', 'والكرسي لوحده!'], gelato: ['جيلاتي يا باشا؟', 'مانجا ولا فراولة؟'],
    abyad: ['يا نهار أبيض!'], allah: ['الله عليك يا حمو!'], halawa: ['يا حلاوة!'], goal: ['جوووون!'], waqt: ['الوقت يا جدعان!'], mono: ['المحطة الجاية:', 'إن شاء الله!'] };   // Hamo, each once per level (critique 2026-12-27)
  const K = 4, sizes = {}, pics = new Map(), canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const dirOf = key => key.endsWith('_en') ? 'ltr' : 'rtl';   // story lines have an English copy, named key_en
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
    g.setTransform(1, 0, 0, 1, K, K); g.font = font(); g.direction = dirOf(key); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = s.text;
    TEXT[key].forEach((t, i) => g.fillText(t, w * K / 2, (s.padY + (i + 0.5) * s.line) * K)); pics.set(id, c); return c; }
  /** Comic page bubble: its body stays where the page wants it (middle cx, top y, kept inside box) and the tail reaches to (tx, ty). z = size, a = how far it has appeared. */
  function drawFree(g, key, cx, y, tx, ty, box, z, a) { const [w0, h0] = measure(key), s = STYLE, w = w0 * z, h = h0 * z, x = Math.max(box[0], Math.min(box[0] + box[2] - w, cx - w / 2)), r = s.radius * z, half = s.tailW * z / 2, id = [key, z, Math.round((tx - x) * K), Math.round((ty - y) * K)].join();
    let c = pics.get(id); const L = Math.min(0, tx - x) - 2, T = Math.min(0, ty - y) - 2;
    if (!c) { c = canvas(Math.ceil((Math.max(w, tx - x) - L + 2) * K), Math.ceil((Math.max(h, ty - y) - T + 2) * K)); const q = c.getContext('2d', { willReadFrequently: true }); q.setTransform(K, 0, 0, K, -L * K, -T * K);
      const X = tx - x, Y = ty - y, m = Math.max(r + half, Math.min(w - r - half, X)); q.beginPath(); q.roundRect(0, 0, w, h, r); const tail = new Path2D(); if (Y >= h) { tail.moveTo(m - half, h - 1); tail.lineTo(X, Y); tail.lineTo(m + half, h - 1); } else { const e = X < 0 ? 1 : w - 1, v = Math.max(r + half, Math.min(h - r - half, Y)); tail.moveTo(e, v - half); tail.lineTo(X, Y); tail.lineTo(e, v + half); }
      q.lineJoin = 'round'; q.strokeStyle = s.edge; q.fillStyle = s.fill; q.lineWidth = s.border * 2; q.stroke(); q.stroke(tail); q.fill(); q.fill(tail);
      const d = q.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 0; i < p.length; i += 4) { if (p[i + 3] < 128) { p[i + 3] = 0; continue; } const v = p[i] < 140 ? 26 : 255; p[i] = p[i + 1] = p[i + 2] = v; p[i + 3] = 255; } q.putImageData(d, 0, 0);   // hard pixel edges
      q.font = `${s.weight} ${s.size * z}px ${s.font}`; q.direction = dirOf(key); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = s.text; TEXT[key].forEach((t, i) => q.fillText(t, w / 2, (s.padY + (i + 0.5) * s.line) * z)); pics.set(id, c); }
    g.save(); g.globalAlpha = Math.max(0, a); g.drawImage(c, Math.round((x + L) * K) / K, Math.round((y + T) * K) / K, c.width / K, c.height / K); g.restore(); }
  /** Where along the bubble its tail should sit: the first spot whose body is on screen and hides no block. cost(x, y, w, h) counts what it would cover. */
  function pick(key, ax, ay, cost) { const [w, h] = measure(key); let best = 0.25, low = Infinity; for (const f of [0.25, 0.75, 0.5, 0.1, 0.9]) { const n = cost(ax - w * f, ay - h - STYLE.tailH, w, h); if (n < low) { low = n; best = f; } } return best; }
  /** Draws the bubble with its tail tip at (ax, ay) on screen, kept inside the view; f comes from pick(). */
  function draw(g, key, ax, ay, f, viewW) { const [w, h] = measure(key), x = Math.max(4, Math.min(viewW - w - 4, ax - w * f)), c = picture(key, ax - x);
    g.drawImage(c, Math.round(x * K) / K - 1, Math.round((ay - h - STYLE.tailH) * K) / K - 1, c.width / K, c.height / K); }
  window.BUBBLES = { STYLE, TEXT, measure, readTime, pick, draw, drawFree };
})();
