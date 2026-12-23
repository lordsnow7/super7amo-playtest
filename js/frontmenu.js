// PROTOTYPE - NOT FOR PRODUCTION
// Front menu (owner 2026-12-18): title -> main menu -> 5 save files -> hero -> world -> map, plus options and extras.
// Drawn in code (HTML over the game canvas) until the owner's real art replaces it. The layout is always left-to-right;
// the English / Arabic switch changes only the words (owner rule). The game talks to it through window.FM and gives it
// window.G7 (save slots, options, world switch). Input comes from the game's own keys / touch pad / gamepad via FM.key().
(function () {
  const TX = {
    press: ['PRESS START', 'اضغط ابدأ'], cont: ['CONTINUE', 'استكمال'], play: ['PLAY', 'العب'], opts: ['OPTIONS', 'الإعدادات'], extras: ['EXTRAS', 'إضافات'], maker: ['7AMO MAKER', 'صانع حمو'], makerSoon: ['7AMO MAKER: build and share your own levels. Coming soon!', 'صانع حمو: اعمل مراحلك وشاركها. قريباً!'],
    files: ['SELECT A FILE', 'اختار ملف'], newg: ['NEW GAME', 'لعبة جديدة'], copy: ['COPY', 'نسخ'], erase: ['ERASE', 'مسح'], back: ['BACK', 'رجوع'], world: ['WORLD', 'العالم'],
    pickSrc: ['COPY: pick a file to copy', 'نسخ: اختار الملف اللي هتنسخه'], pickDst: ['COPY: pick an empty slot', 'نسخ: اختار خانة فاضية'], pickErase: ['ERASE: pick a file', 'مسح: اختار ملف'],
    sureErase: ['Erase file %? This cannot be undone.', 'تمسح ملف %؟ مش هينفع ترجعه.'], yes: ['YES', 'أيوه'], no: ['NO', 'لأ'], empty: ['pick an empty slot', 'اختار خانة فاضية'],
    chars: ['CHOOSE YOUR HERO', 'اختار البطل'], soon: ['COMING SOON', 'قريباً'], speed: ['SPEED', 'سرعة'], jump: ['JUMP', 'نط'], power: ['POWER', 'قوة'],
    charNote: ['You can change hero any time from the map', 'تقدر تغير البطل في أي وقت من الخريطة'],
    worlds: ['CHOOSE A WORLD', 'اختار العالم'], w1: ['WORLD 1 · CAIRO', 'العالم ١ · القاهرة'], w2: ['WORLD 2 · ALEXANDRIA', 'العالم ٢ · الإسكندرية'], w3: ['WORLD 3 · ???', 'العالم ٣ · ؟؟؟'],
    levels: ['% / 9 levels', '% / ٩ مراحل'], lock2: ['Clear World 1 to open', 'خلص العالم ١ عشان يفتح'], lock3: ['Clear World 2 to open', 'خلص العالم ٢ عشان يفتح'],
    sound: ['SOUND', 'الصوت'], controls: ['CONTROLS', 'التحكم'], display: ['DISPLAY', 'الشاشة'], help: ['HELP', 'مساعدة'], lang: ['LANGUAGE', 'اللغة'],
    music: ['Music', 'الموسيقى'], sfx: ['Sound effects', 'المؤثرات'], mute: ['Mute all', 'كتم الكل'], musicNote: ['Music comes later; the setting is kept for it.', 'الموسيقى جاية بعدين؛ الإعداد محفوظ لها.'],
    style: ['Controls style', 'طريقة التحكم'], new_: ['NEW', 'جديد'], old_: ['OLD', 'قديم'], padSize: ['Touch buttons size', 'حجم الأزرار'], padSee: ['Touch buttons see-through', 'شفافية الأزرار'],
    lefty: ['Left-handed (swap sides)', 'أعسر (بدّل الجهات)'], remap: ['Change keys / buttons', 'غيّر الأزرار'], fullscreen: ['Full screen', 'ملء الشاشة'],
    flash: ['Fewer flashes', 'تقليل الوميض'], hamoBlack: ['Hamo black outline', 'حدود حمو سودا'], on: ['ON', 'شغال'], off: ['OFF', 'مقفول'],
    helpLives: ['Extra lives at start', 'أرواح زيادة في البداية'], helpTime: ['Slower timer', 'وقت أبطأ'], helpPit: ['Pit rescue bubble', 'فقاعة إنقاذ من الحفر'],
    helpNote: ['Optional helpers for kids or new players. Off by default.', 'مساعدات اختيارية للأطفال أو اللي بيلعب لأول مرة. مقفولة من الأول.'],
    langNote: ['Menu text switches language.', 'كلام القوائم بيتغير.'],
    records: ['Records', 'الأرقام القياسية'], howto: ['How to play', 'إزاي تلعب'], credits: ['Credits', 'فريق العمل'], later: ['(this screen comes later)', '(الشاشة دي بعدين)'],
    select: ['SELECT', 'اختيار'],
  };
  const HAMO = 'assets/common/a1/hamo_run_outlined.png';
  const HEROES = [{ id: 'hamo', name: ['HAMO', 'حمو'], img: HAMO, st: [70, 65, 60] }, { lock: 1 }, { lock: 1 }, { lock: 1 }];
  const WORLDS = [{ n: 1, k: 'w1', img: 'assets/map/world1_map.jpg' }, { n: 2, k: 'w2', img: 'assets/map/world2_map.jpg' }, { n: 3, k: 'w3', lock: 1 }];
  const TOGGLES = ['mute', 'lefty', 'fullscreen', 'flash', 'hamoBlack', 'helpLives', 'helpTime', 'helpPit'], SLIDERS = ['music', 'sfx', 'padSize', 'padSee'];

  let open = false, from = 'title', scr = 'title', stack = [], focus = 0, modal = null;
  const cur = { world: 0, tab: 'sound', mode: '', src: 0 };
  const G = () => window.G7, O = () => G().opts, lang = () => O().lang ? 1 : 0;
  const t = (k, v) => (TX[k] ? TX[k][lang()] : k).replace('%', v ?? '');
  const n = v => lang() ? String(v).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : v;
  const coin = '<i class="fmcoin"></i>';
  let root = null;

  function build() {
    const st = document.createElement('style'); st.textContent = `
#fm{position:absolute;display:none;overflow:hidden;z-index:4;font-family:"Courier New",ui-monospace,monospace;color:#f6e7cf;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#fm.open{display:block}#fm .in{position:absolute;left:0;top:0;width:480px;height:270px;transform-origin:0 0}
#fm.ar .in{font-family:Tahoma,"Segoe UI",Arial,sans-serif}
#fm .bg{position:absolute;inset:0;background:linear-gradient(#2b7fcf,#77c0ea 60%,#f4d9a0 60.5%,#e9b96a)}
#fm.over .bg{background:rgba(10,8,6,.55)}#fm.over .sky,#fm.over .ground{display:none}
#fm .sky{position:absolute;left:0;right:0;bottom:108px;height:70px;opacity:.9;background:
 linear-gradient(#c79a5e,#c79a5e) 20px 30px/40px 40px no-repeat,linear-gradient(#c79a5e,#c79a5e) 70px 14px/26px 56px no-repeat,linear-gradient(#c79a5e,#c79a5e) 112px 38px/60px 32px no-repeat,
 linear-gradient(#b48650,#b48650) 180px 0/8px 70px no-repeat,radial-gradient(circle at 50% 100%,#b48650 70%,transparent 71%) 196px 20px/50px 50px no-repeat,linear-gradient(#c79a5e,#c79a5e) 260px 22px/46px 48px no-repeat,
 linear-gradient(#b48650,#b48650) 320px 6px/8px 64px no-repeat,linear-gradient(#c79a5e,#c79a5e) 340px 34px/70px 36px no-repeat,linear-gradient(#c79a5e,#c79a5e) 420px 18px/44px 52px no-repeat}
#fm .ground{position:absolute;left:0;right:0;bottom:0;height:24px;background:repeating-linear-gradient(90deg,#d77a35 0 14px,#b9622a 14px 16px);border-top:3px solid #f0a24f}
#fm .shade{position:absolute;inset:0;background:rgba(14,8,6,.55)}#fm.over .shade{display:none}
#fm .scr{position:absolute;inset:0;padding:10px 14px}
#fm h1{margin:0;font-size:15px;letter-spacing:.12em;color:#ffd36a;text-shadow:2px 2px 0 #5a2414}
#fm .sub{color:#9f8f7a;font-size:9px;margin-top:1px;min-height:11px}#fm .sub.mode{color:#ff7a6a}
#fm .panel{background:#2a1a12;border:2px solid #7a4a2c;box-shadow:inset 0 0 0 2px #1a0f0a,0 3px 0 #120a06;border-radius:4px}
#fm .it{cursor:pointer}#fm .it.f{box-shadow:0 0 0 2px #ffcf5a,0 0 10px rgba(255,207,90,.5)}#fm .it.f.panel{border-color:#ffcf5a}
#fm .btn{display:inline-block;padding:4px 10px;font-weight:700;font-size:11px;letter-spacing:.06em;background:#3a2418;border:2px solid #7a4a2c;border-radius:4px;color:#f6e7cf}#fm .btn.f{background:#5a3520;color:#fff}
#fm .hint{position:absolute;bottom:6px;left:14px;right:14px;display:flex;justify-content:space-between;font-size:9px;color:#9f8f7a}#fm .hint b{color:#ffd36a}
#fm .lock{filter:brightness(0) opacity(.55)}#fm img{image-rendering:pixelated}
#fm .toast{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);padding:8px 14px;font-size:11px;font-weight:700;z-index:9;width:max-content;max-width:380px;text-align:center;line-height:1.5}
#fm .fmcoin{display:inline-block;width:7px;height:8px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ffe9a0,#e8a92c 60%,#9a5a12);vertical-align:-1px;margin-inline-end:2px}
#fm .logo{position:absolute;top:34px;left:0;right:0;text-align:center}
#fm .logo .en{font:900 34px/1 Impact,"Arial Black",sans-serif;letter-spacing:.06em;color:#ffd36a;-webkit-text-stroke:2px #5a2414;text-shadow:3px 3px 0 #5a2414}
#fm .logo .ar{font:900 22px/1.2 Tahoma,Arial,sans-serif;color:#fff;text-shadow:2px 2px 0 #5a2414;margin-top:2px}
#fm .press{position:absolute;bottom:40px;left:0;right:0;text-align:center;font-weight:900;font-size:13px;color:#fff;text-shadow:2px 2px 0 #5a2414;animation:fmblink 1s steps(2) infinite}#fm .press.f{box-shadow:none}
@keyframes fmblink{50%{opacity:0}}
#fm .hamoT{position:absolute;bottom:24px;left:60px;width:36px;height:64px}
#fm .menu{position:absolute;top:70px;left:50%;transform:translateX(-50%);width:210px;display:flex;flex-direction:column;gap:4px}#fm .menu .btn{text-align:center;font-size:12px;padding:3px 5px}
#fm .cont{font-size:9px;color:#c9b79f;display:block;font-weight:400;margin-top:1px}
#fm .slots{display:flex;flex-direction:column;gap:4px;margin-top:4px}
#fm .slot{display:flex;align-items:center;gap:8px;height:33px;padding:0 8px;font-size:10px}
#fm .slot .n{font-size:16px;font-weight:900;color:#ffd36a;width:14px;text-align:center}#fm .slot img{width:12px;height:22px}
#fm .slot .w{font-weight:700;width:86px}#fm .slot .s{color:#9f8f7a;flex:1}#fm .slot .pc{width:40px;text-align:right;color:#7be38a;font-weight:700}
#fm .slot.new .w{color:#9f8f7a;font-style:italic}
#fm .bar{position:absolute;bottom:20px;left:14px;right:14px;display:flex;gap:6px;justify-content:center}
#fm .chars{display:flex;gap:8px;justify-content:center;margin-top:10px}
#fm .ch{width:100px;height:150px;display:flex;flex-direction:column;align-items:center;padding-top:8px;font-size:10px}
#fm .ch .stage{width:80px;height:78px;background:linear-gradient(#4a7fb0,#8fc3e0 70%,#d77a35 70%);border-radius:3px;position:relative;overflow:hidden}
#fm .ch .stage img{position:absolute;left:50%;bottom:23px;transform:translateX(-50%);width:27px;height:48px;animation:fmbob 1.2s steps(2) infinite}
@keyframes fmbob{50%{transform:translate(-50%,-1px)}}
#fm .ch .nm{font-weight:900;font-size:12px;margin-top:5px}
#fm .stat{display:flex;align-items:center;gap:4px;font-size:8px;color:#9f8f7a;margin-top:2px;width:84px}
#fm .stat i{flex:1;height:4px;background:#1a0f0a;position:relative}#fm .stat i::after{content:"";position:absolute;inset:0;width:var(--v);background:#d98a4e}
#fm .soon{color:#9f8f7a;margin-top:6px}
#fm .worlds{position:absolute;top:44px;left:0;right:0;height:170px}
#fm .wc{position:absolute;top:0;width:170px;height:165px;padding:6px;transition:left .18s,transform .18s,opacity .18s;font-size:10px}
#fm .wc .thumb{width:100%;height:92px;background-size:cover;background-position:center;border:2px solid #1a0f0a;display:flex;align-items:center;justify-content:center;font-size:30px}
#fm .wc .nm{font-weight:900;font-size:13px;margin-top:5px;color:#ffd36a}#fm .wc .pr{margin-top:3px;color:#9f8f7a}
#fm .wc .pb{height:5px;background:#1a0f0a;margin-top:4px}#fm .wc .pb b{display:block;height:100%;background:#7be38a}
#fm .arrow{position:absolute;top:110px;font-size:20px;color:#ffd36a;font-weight:900}
#fm .tabs{display:flex;gap:4px;margin-top:6px;flex-wrap:wrap}#fm .tabs .btn{font-size:10px;padding:3px 7px}#fm .tabs .btn.on{background:#7a4a2c;color:#fff}
#fm .fmrows{margin-top:6px;padding:6px 8px;height:170px}
#fm .fmrow{display:flex;align-items:center;justify-content:space-between;height:24px;padding:0 6px;font-size:11px;border-radius:3px}
#fm .fmrow .v{display:flex;align-items:center;gap:6px;font-weight:700;color:#ffd36a}
#fm .sl{width:110px;height:8px;background:#1a0f0a;border:1px solid #7a4a2c;position:relative}#fm .sl b{position:absolute;left:0;top:0;bottom:0;background:#d98a4e}
#fm .tg{min-width:44px;text-align:center;padding:1px 6px;border:1px solid #7a4a2c;border-radius:3px}#fm .tg.on{background:#2e5a2c;color:#7be38a}#fm .tg.off{color:#9f8f7a}
#fm .note{font-size:8px;color:#9f8f7a;margin:2px 6px 0}
#fm .modal{position:absolute;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:8}
#fm .modal .panel{padding:12px 16px;text-align:center;font-size:11px;width:260px}#fm .modal .q{margin-bottom:10px;line-height:1.5}
.lefty #pad{flex-direction:row-reverse}`;
    document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'fm'; d.innerHTML = '<div class="in"><div class="bg"></div><div class="sky"></div><div class="ground"></div><div class="root"></div></div>';
    document.getElementById('stage').appendChild(d); root = d.querySelector('.root');
    getComputedStyle(document.getElementById('stage')).position === 'static' && (document.getElementById('stage').style.position = 'relative');
  }
  // keep the menu exactly over the game picture
  function place() { const d = document.getElementById('fm'), cv = document.getElementById('c'), st = document.getElementById('stage'); if (!d) return;
    const r = cv.getBoundingClientRect(), s = st.getBoundingClientRect();
    Object.assign(d.style, { left: (r.left - s.left) + 'px', top: (r.top - s.top) + 'px', width: r.width + 'px', height: r.height + 'px' });
    d.querySelector('.in').style.transform = `scale(${r.width / 480},${r.height / 270})`; }

  const hint = () => `<div class="hint"><span><b>A</b> ${t('select')}</span><span><b>B</b> ${t('back')}</span></div>`;
  const slotWL = f => `${t('world')} ${n(f.w + '-' + f.l)}`;
  const S = {
    title: () => `<div class="logo"><div class="en">SUPER 7AMO</div><div class="ar">سوبر حمو</div></div><img class="hamoT" src="${HAMO}"><div class="press it" data-a="start">${t('press')}</div>`,
    main: () => { const f = G().slotInfo(G().lastSlot()); return `<div class="shade"></div><div class="logo" style="top:16px"><div class="en" style="font-size:26px">SUPER 7AMO</div></div>
      <div class="menu">${f ? `<div class="btn it" data-a="cont">${t('cont')}<span class="cont">${n(G().lastSlot())} · ${f.hero} · ${slotWL(f)} · ${coin}${n(f.coins)} · ♥${n(f.lives)}</span></div>` : ''}
      <div class="btn it" data-a="play">${t('play')}</div><div class="btn it" data-a="maker">${t('maker')} 🔒</div><div class="btn it" data-a="opts">${t('opts')}</div><div class="btn it" data-a="extras">${t('extras')}</div></div>${hint()}`; },
    files: () => `<div class="shade"></div><div class="scr"><h1>${t('files')}</h1><div class="sub ${cur.mode ? 'mode' : ''}">${cur.mode === 'copy1' ? t('pickSrc') : cur.mode === 'copy2' ? t('pickDst') : cur.mode === 'erase' ? t('pickErase') : ''}</div>
      <div class="slots">${[1, 2, 3, 4, 5].map(i => { const f = G().slotInfo(i); return f ? `<div class="slot panel it" data-a="slot" data-i="${i}"><span class="n">${n(i)}</span><img src="${HAMO}"><span class="w">${slotWL(f)}</span><span class="s">${coin}${n(f.coins)}  ♥${n(f.lives)}  ⏱${n(f.time)}</span><span class="pc">${n(f.pct)}%</span></div>`
        : `<div class="slot panel it new" data-a="slot" data-i="${i}"><span class="n">${n(i)}</span><span class="w">${t('newg')}</span><span class="s"></span></div>`; }).join('')}</div>
      <div class="bar"><div class="btn it" data-a="copy">${t('copy')}</div><div class="btn it" data-a="erase">${t('erase')}</div></div></div>${hint()}`,
    chars: () => `<div class="shade"></div><div class="scr"><h1>${t('chars')}</h1><div class="sub">${t('charNote')}</div><div class="chars">${HEROES.map((h, i) => `<div class="ch panel it" data-a="hero" data-i="${i}">
        <div class="stage"><img class="${h.lock ? 'lock' : ''}" src="${HAMO}"></div>${h.lock ? `<div class="nm">???</div><div class="soon">🔒 ${t('soon')}</div>`
        : `<div class="nm">${h.name[lang()]}</div>${['speed', 'jump', 'power'].map((k, j) => `<div class="stat"><span style="width:30px">${t(k)}</span><i style="--v:${h.st[j]}%"></i></div>`).join('')}`}</div>`).join('')}</div></div>${hint()}`,
    worlds: () => { const W = 170, gap = 16, mid = 480 / 2 - W / 2;
      return `<div class="shade"></div><div class="scr"><h1>${t('worlds')}</h1></div><div class="worlds">${WORLDS.map((w, i) => { const d = i - cur.world, x = mid + d * (W + gap), lk = isLocked(w), done = lk ? 0 : G().worldDone(w.n);
        return `<div class="wc panel it" data-a="world" data-i="${i}" style="left:${x}px;transform:scale(${d ? 0.86 : 1});opacity:${Math.abs(d) > 1 ? 0 : d ? .6 : 1}">
          <div class="thumb" style="${lk || !w.img ? 'background:#111' : `background-image:url(${w.img})`}">${lk ? '🔒' : ''}</div>
          <div class="nm">${t(w.k)}</div><div class="pr">${lk ? t(w.n === 2 ? 'lock2' : 'lock3') : t('levels', n(done))}</div>${lk ? '' : `<div class="pb"><b style="width:${done / 9 * 100}%"></b></div>`}</div>`; }).join('')}</div>
        <div class="arrow" style="left:8px">◀</div><div class="arrow" style="right:8px">▶</div>${hint()}`; },
    opts: () => { const o = O(), tabs = ['sound', 'controls', 'display', 'help', 'lang'], sl = k => `<div class="v"><div class="sl"><b style="width:${o[k] * 10}%"></b></div>${n(o[k])}</div>`,
        tg = k => `<div class="v"><span class="tg ${o[k] ? 'on' : 'off'}">${t(o[k] ? 'on' : 'off')}</span></div>`;
      const R = { sound: [['music', sl], ['sfx', sl], ['mute', tg]],
        controls: [['style', () => `<div class="v"><span class="tg on">${t(G().styleNew() ? 'new_' : 'old_')}</span></div>`]].concat(G().isTouch ? [['padSize', sl], ['padSee', sl], ['lefty', tg]] : []).concat([['remap', () => '<div class="v">›</div>']]),
        display: [['fullscreen', () => tg('fullscreen').replace(o.fullscreen ? 'on' : 'off', G().isFS() ? 'on' : 'off').replace(t(o.fullscreen ? 'on' : 'off'), t(G().isFS() ? 'on' : 'off'))], ['flash', tg], ['hamoBlack', tg]],
        help: [['helpLives', tg], ['helpTime', tg], ['helpPit', tg]], lang: [['lang', () => `<div class="v"><span class="tg ${lang() ? 'off' : 'on'}">English</span><span class="tg ${lang() ? 'on' : 'off'}">العربية</span></div>`]] };
      const note = { sound: 'musicNote', help: 'helpNote', lang: 'langNote' }[cur.tab];
      return `<div class="shade"></div><div class="scr"><h1>${t('opts')}</h1><div class="tabs">${tabs.map(k => `<div class="btn it ${cur.tab === k ? 'on' : ''}" data-a="tab" data-k="${k}">${t(k)}</div>`).join('')}</div>
        <div class="fmrows panel">${R[cur.tab].map(([k, f]) => `<div class="fmrow it" data-a="opt" data-k="${k}"><span>${t(k)}</span>${f(k)}</div>`).join('')}${note ? `<div class="note">${t(note)}</div>` : ''}</div></div>${hint()}`; },
    extras: () => `<div class="shade"></div><div class="scr"><h1>${t('extras')}</h1><div class="menu" style="top:60px">${['records', 'howto', 'credits'].map(k => `<div class="btn it" data-a="extra">${t(k)}</div>`).join('')}</div></div>${hint()}`,
  };
  const isLocked = w => w.lock || (w.n === 2 && !G().w2Open());
  const items = () => [...root.querySelectorAll(modal ? '.modal .it' : '.it')];
  function draw() { const d = document.getElementById('fm'); d.classList.toggle('ar', !!lang()); d.classList.toggle('over', from !== 'title');
    root.innerHTML = S[scr]();
    if (modal) root.insertAdjacentHTML('beforeend', `<div class="modal"><div class="panel"><div class="q">${modal.q}</div><span class="btn it" data-a="yes">${t('yes')}</span> &nbsp; <span class="btn it" data-a="no">${t('no')}</span></div></div>`);
    const its = items(); if (scr === 'worlds') focus = cur.world; focus = Math.max(0, Math.min(focus, its.length - 1)); if (modal) focus = its.length - 1;   // modal: NO is picked first
    its.forEach((e, i) => { e.classList.toggle('f', i === focus); e.onclick = ev => { ev.stopPropagation(); focus = i; act(e); }; }); }
  function toast(msg) { const d = document.createElement('div'); d.className = 'toast panel'; d.innerHTML = msg; root.appendChild(d); setTimeout(() => d.remove(), 1300); }
  function go(s) { stack.push([scr, focus]); scr = s; focus = 0; cur.mode = ''; if (s === 'worlds') cur.world = Math.max(0, G().world() - 1); G().sfx('select'); draw(); }
  function back() { G().sfx('select');
    if (modal) { modal = null; draw(); return; } if (cur.mode) { cur.mode = ''; draw(); return; }
    if (stack.length) { [scr, focus] = stack.pop(); draw(); return; }
    if (from !== 'title') close(); }
  function close() { open = false; document.getElementById('fm').classList.remove('open'); G().closed(from); }

  function act(e) { const a = e.dataset.a, i = +e.dataset.i, k = e.dataset.k, g = G();
    if (a === 'start') go('main');
    else if (a === 'cont') { g.loadSlot(g.lastSlot()); close(); g.toMap(); }
    else if (a === 'play') go('files'); else if (a === 'opts') go('opts'); else if (a === 'extras') go('extras');
    else if (a === 'extra') toast(t('later'));
    else if (a === 'maker') toast(t('makerSoon'));   // level maker + sharing: owner idea 2026-12-18, designed later
    else if (a === 'copy') { cur.mode = 'copy1'; draw(); } else if (a === 'erase') { cur.mode = 'erase'; draw(); }
    else if (a === 'slot') { const f = g.slotInfo(i);
      if (cur.mode === 'copy1') { if (!f) return; cur.src = i; cur.mode = 'copy2'; draw(); }
      else if (cur.mode === 'copy2') { if (f) return toast(t('empty')); g.copySlot(cur.src, i); cur.mode = ''; draw(); }
      else if (cur.mode === 'erase') { if (!f) return; modal = { q: t('sureErase', n(i)), yes: () => { g.eraseSlot(i); cur.mode = ''; } }; draw(); }
      else { g.loadSlot(i, true); go('chars'); } }
    else if (a === 'yes') { modal.yes(); modal = null; draw(); } else if (a === 'no') { modal = null; draw(); }
    else if (a === 'hero') { if (HEROES[i].lock) return toast('🔒 ' + t('soon')); g.setHero(HEROES[i].id); if (from === 'map') close(); else go('worlds'); }
    else if (a === 'world') { const w = WORLDS[i]; if (i !== cur.world) { cur.world = i; draw(); return; } if (isLocked(w)) return toast('🔒 ' + t(w.n === 2 ? 'lock2' : 'lock3')); g.setWorld(w.n); close(); g.toMap(); }
    else if (a === 'tab') { cur.tab = k; draw(); focus = items().findIndex(x => x.dataset.k === k); draw(); }
    else if (a === 'opt') { const o = O();
      if (k === 'lang') { o.lang = lang() ? 0 : 1; g.saveOpts(); const f = focus; draw(); focus = f; draw(); }
      else if (k === 'style') { g.setStyleNew(!g.styleNew()); draw(); }
      else if (k === 'remap') { close(); g.remap(); }
      else if (k === 'fullscreen') { g.toggleFS(); setTimeout(draw, 300); }
      else if (TOGGLES.includes(k)) { o[k] = o[k] ? 0 : 1; g.saveOpts(); draw(); } }
  }
  function move(dir) { const its = items(); if (!its.length) return; const c = its[focus];
    if (scr === 'worlds' && !modal && (dir === 'left' || dir === 'right')) { cur.world = Math.max(0, Math.min(WORLDS.length - 1, cur.world + (dir === 'right' ? 1 : -1))); G().sfx('select'); draw(); return; }
    if (c && c.dataset.a === 'opt' && (dir === 'left' || dir === 'right')) { const k = c.dataset.k, s = dir === 'right' ? 1 : -1;
      if (SLIDERS.includes(k)) { O()[k] = Math.max(0, Math.min(10, O()[k] + s)); G().saveOpts(); G().sfx('select'); draw(); return; }
      if (k === 'lang' || k === 'style') { act(c); return; } }
    const r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = -1, bd = 1e9;
    its.forEach((e, i) => { if (i === focus) return; const q = e.getBoundingClientRect(), x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy;
      if (!(dir === 'up' ? y < -2 : dir === 'down' ? y > 2 : dir === 'left' ? x < -2 : x > 2)) return;
      const d = (dir === 'up' || dir === 'down') ? Math.abs(y) + Math.abs(x) * 2 : Math.abs(x) + Math.abs(y) * 2; if (d < bd) { bd = d; best = i; } });
    if (best >= 0) { focus = best; its.forEach((e, i) => e.classList.toggle('f', i === focus)); G().sfx('select'); } }

  window.FM = {
    get open() { return open; }, get scr() { return scr; }, cur,
    // where: 'title' (start of the game) or 'map' / 'level' (opened from the in-game menu); screen: first screen to show
    show(where = 'title', screen) { if (!root) build(); from = where; stack = []; modal = null; cur.mode = ''; focus = 0; scr = screen || 'title'; if (scr === 'worlds') cur.world = Math.max(0, G().world() - 1);
      open = true; document.getElementById('fm').classList.add('open'); place(); draw(); },
    key(k) { if (!open) return; if (k === 'a') { const e = items()[focus]; if (e) act(e); } else if (k === 'b') back(); else move(k); },
    place, redraw: () => open && draw(),
  };
  addEventListener('resize', () => setTimeout(place, 50)); document.addEventListener('fullscreenchange', () => setTimeout(place, 50));
})();
