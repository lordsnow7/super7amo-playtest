// PROTOTYPE - NOT FOR PRODUCTION
// Front menu (owner 2026-12-18): title -> main menu -> 5 save files -> hero -> world -> map, plus options and extras.
// Drawn in code (HTML over the game canvas) until the owner's real art replaces it. The layout is always left-to-right;
// the English / Arabic switch changes only the words (owner rule). The game talks to it through window.FM and gives it
// window.G7 (save slots, options, world switch). Input comes from the game's own keys / touch pad / gamepad via FM.key().
(function () {
  const TX = {
    press: ['PRESS START', 'اضغط ابدأ'], cont: ['CONTINUE', 'استكمال'], play: ['PLAY', 'العب'], opts: ['OPTIONS', 'الإعدادات'], maker: ['7AMO MAKER', 'صانع حمو'], makerSoon: ['7AMO MAKER: build and share your own levels. Coming soon!', 'صانع حمو: اعمل مراحلك وشاركها. قريباً!'],
    files: ['SELECT A FILE', 'اختار ملف'], newg: ['NEW GAME', 'لعبة جديدة'], copy: ['COPY', 'نسخ'], erase: ['ERASE', 'مسح'], back: ['BACK', 'رجوع'], cancel: ['CANCEL', 'إلغاء'], world: ['WORLD', 'العالم'],
    pickSrc: ['COPY: pick a file to copy', 'نسخ: اختار الملف اللي هتنسخه'], pickDst: ['COPY: pick an empty slot', 'نسخ: اختار خانة فاضية'], pickErase: ['ERASE: pick a file', 'مسح: اختار ملف'],
    sureErase: ['Erase file %? This cannot be undone.', 'تمسح ملف %؟ مش هينفع ترجعه.'], yes: ['YES', 'أيوه'], no: ['NO', 'لأ'], empty: ['pick an empty slot', 'اختار خانة فاضية'],
    chars: ['CHOOSE YOUR HERO', 'اختار البطل'], soon: ['COMING SOON', 'قريباً'], speed: ['SPEED', 'سرعة'], jump: ['JUMP', 'نط'], power: ['POWER', 'قوة'],
    charNote: ['You can change hero any time from the map', 'تقدر تغير البطل في أي وقت من الخريطة'],
    worlds: ['CHOOSE A WORLD', 'اختار العالم'], w1: ['WORLD 1 · CAIRO', 'العالم ١ · القاهرة'], w2: ['WORLD 2 · ALEXANDRIA', 'العالم ٢ · الإسكندرية'], w3: ['WORLD 3 · EGYPT', 'العالم ٣ · إيجيبت'],
    levels: ['% / 9 levels', '% / ٩ مراحل'], lock2: ['Clear World 1 to open', 'خلص العالم ١ عشان يفتح'], lock3: ['Clear World 2 to open', 'خلص العالم ٢ عشان يفتح'],
    sound: ['SOUND', 'الصوت'], controls: ['CONTROLS', 'التحكم'], display: ['DISPLAY', 'الشاشة'], help: ['HELP', 'مساعدة'], lang: ['LANGUAGE', 'اللغة'],
    music: ['Music', 'الموسيقى'], sfx: ['Sound effects', 'المؤثرات'], mute: ['Mute all', 'كتم الكل'], musicNote: ['The music slider also sets the short tunes.', 'شريط الموسيقى بيتحكم في النغمات القصيرة كمان.'],
    style: ['Controls style', 'طريقة التحكم'], new_: ['NEW', 'جديد'], old_: ['OLD', 'قديم'], padSize: ['Touch buttons size', 'حجم الأزرار'], padSee: ['Touch buttons visibility', 'وضوح الأزرار'], swapAB: ['Swap A and B', 'بدّل A و B'], padedit: ['Move and resize buttons', 'حرّك الأزرار وكبّرها'],
    keysT: ['CHANGE KEYS', 'غيّر الأزرار'], k_left: ['Left', 'شمال'], k_right: ['Right', 'يمين'], k_up: ['Up', 'فوق'], k_down: ['Down / crouch', 'تحت / يوطي'], k_jump: ['Jump', 'نط'], k_run: ['Run / fire', 'جري / نار'],
    pressKey: ['PRESS A KEY', 'دوس على زرار'], padset: ['Controller setup', 'ظبط الدراع'], keysReset: ['Default keys', 'رجّع زي الأول'], badKey: ['This key can\'t be used, pick another', 'الزرار ده مينفعش، اختار غيره'], keysNote: ['Pick a line, then press the new key. Esc = cancel.', 'اختار سطر ودوس الزرار الجديد. Esc = إلغاء.'],
    lefty: ['Left-handed (swap sides)', 'أعسر (بدّل الجهات)'], remap: ['Change keys', 'غيّر الأزرار'], fullscreen: ['Full screen', 'ملء الشاشة'],
    flash: ['Fewer flashes', 'تقليل الوميض'], on: ['ON', 'شغال'], off: ['OFF', 'مقفول'],
    helpLives: ['Extra lives at start', 'أرواح زيادة في البداية'], helpTime: ['Slower timer', 'وقت أبطأ'], helpPit: ['Pit rescue bubble', 'فقاعة إنقاذ من الحفر'],
    helpNote: ['Optional helpers for kids or new players. Off by default.', 'مساعدات اختيارية للأطفال أو اللي بيلعب لأول مرة. مقفولة من الأول.'],
    langNote: ['Menus, hints and the score card change. Hamo and the street always speak Egyptian.', 'القوائم والنصايح بتتغير. حمو والشارع بيتكلموا مصري على طول.'],
    howto: ['HOW TO PLAY', 'إزاي تلعب'], h_move: ['Move', 'امشي'], h_jump: ['Jump - hold: higher', 'نط (دوس أطول تعلى أكتر)'], h_run: ['Run - hold', 'اجري (خليك دايس)'], h_fire: ['Throw fire with the pack', 'ارمي نار بعلبة السجاير'], h_duck: ['Crouch when big', 'وطي وأنت كبير'], h_drop: ['Drop down a ledge', 'انزل من على الرف'], h_glide: ['Glide with the galabeya', 'طير بالجلابية (خليك دايس)'], h_menu: ['Pause and options', 'وقفة وإعدادات'],
    select: ['SELECT', 'اختيار'],
  };
  const LOGO = 'assets/common/logo/logo.png';   // the owner's logo, cut from the testers poster (owner 2026-12-23)
  const HAMO = 'assets/common/a1/hamo_run_black.png';
  const HEROES = [{ id: 'hamo', name: ['HAMO', 'حمو'], img: HAMO, st: [70, 65, 60] }, { lock: 1 }, { lock: 1 }, { lock: 1 }];
  const WORLDS = [{ n: 1, k: 'w1', img: 'assets/map/world1_map.jpg' }, { n: 2, k: 'w2', img: 'assets/map/world2_map.jpg' }, { n: 3, k: 'w3', img: 'assets/map/world3_map.jpg' }];
  const TOGGLES = ['mute', 'lefty', 'swapAB', 'fullscreen', 'flash', 'helpLives', 'helpTime', 'helpPit'], SLIDERS = ['music', 'sfx', 'padSize', 'padSee'];

  let open = false, from = 'title', scr = 'title', stack = [], focus = 0, modal = null;
  const cur = { world: 0, tab: 'sound', mode: '', src: 0 };
  const G = () => window.G7, O = () => G().opts, lang = () => O().lang ? 1 : 0;
  const t = (k, v) => (TX[k] ? TX[k][lang()] : k).replace('%', v ?? '');
  const n = v => lang() ? String(v).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]) : v;
  const coin = '<i class="fmcoin"></i>';
  const heart = '<svg class="pi" viewBox="0 0 7 6"><path fill="#ff8a8a" d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z"/></svg>', lock = '<svg class="pi" viewBox="0 0 7 8"><path fill="#e8c45a" d="M0 3h1V1h1V0h3v1h1v2h1v5H0zM2 3h3V1H2z"/></svg>';   // pixel pictures: phones draw their own glossy emoji
  let root = null;

  function build() {
    const st = document.createElement('style'); st.textContent = `
#fm{position:absolute;display:none;overflow:hidden;z-index:4;font-family:"Courier New",ui-monospace,monospace;color:#f6e7cf;user-select:none;-webkit-user-select:none;touch-action:manipulation}
#fm.open{display:block}#fm .in{position:absolute;left:0;top:0;width:480px;height:270px;transform-origin:0 0}
#fm.ar .in{font-family:Tahoma,"Segoe UI",Arial,sans-serif}
#fm.over .bg{position:absolute;inset:0;background:rgba(10,8,6,.55)}
#fm .shade{position:absolute;inset:0;background:rgba(14,8,6,.55)}#fm.over .shade{display:none}
#fm .scr{position:absolute;inset:0;padding:10px 14px}
#fm h1{margin:0;font-size:15px;letter-spacing:.12em;color:#ffd36a;text-shadow:2px 2px 0 #5a2414}
#fm .sub{color:#b9a98f;font-size:11px;margin-top:1px;min-height:13px}#fm .sub.mode{color:#ff7a6a}
#fm .panel{background:#2a1a12;border:2px solid #7a4a2c;box-shadow:inset 0 0 0 2px #1a0f0a,0 3px 0 #120a06;border-radius:4px}
#fm .it{cursor:pointer}#fm .it.f{box-shadow:0 0 0 2px #ffcf5a,0 0 10px rgba(255,207,90,.5)}#fm .it.f.panel{border-color:#ffcf5a}
#fm .btn{display:inline-block;padding:4px 10px;font-weight:700;font-size:11px;letter-spacing:.06em;background:#3a2418;border:2px solid #7a4a2c;border-radius:4px;color:#f6e7cf}#fm .btn.f{background:#5a3520;color:#fff}
#fm .hint{position:absolute;bottom:6px;left:14px;right:14px;display:flex;justify-content:space-between;font-size:11px;color:#b9a98f}#fm .hint b{color:#ffd36a}
#fm .lock{filter:brightness(0) opacity(.55)}#fm img{image-rendering:pixelated}
#fm .toast{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);padding:8px 14px;font-size:11px;font-weight:700;z-index:9;width:max-content;max-width:380px;text-align:center;line-height:1.5}
#fm .fmcoin{display:inline-block;width:7px;height:8px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ffe9a0,#e8a92c 60%,#9a5a12);vertical-align:-1px;margin-inline-end:2px}
#fm .logo{position:absolute;top:22px;left:0;right:0;text-align:center}#fm .logo img{width:215px;height:auto;image-rendering:auto}
#fm .logo.small{top:6px}#fm .logo.small img{width:112px}
#fm .press{position:absolute;bottom:40px;left:0;right:0;text-align:center;font-weight:900;font-size:13px;color:#fff;text-shadow:2px 2px 0 #5a2414;animation:fmblink 1s steps(2) infinite}#fm .press.f{box-shadow:none}
@keyframes fmblink{50%{opacity:0}}
#fm canvas.px{display:inline-block;background:none;vertical-align:middle;image-rendering:auto;pointer-events:none}
#fm .hint canvas.px{margin-left:5px}#fm svg.pi{height:.8em;width:auto;vertical-align:-.03em;shape-rendering:crispEdges;margin-inline-end:2px}#fm .langbtn{position:absolute;top:8px;right:34px}
#fm .btn.dim{opacity:.55;margin-top:5px}
#fm .how{display:grid;grid-template-columns:1fr 1fr;gap:5px 12px;margin-top:8px;padding:9px 10px}#fm .how .h{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:27px;padding:3px 7px;background:rgba(0,0,0,.22);border-radius:3px;font-size:11px}#fm .how .h span{line-height:1.25}#fm .how .keyz{display:flex;gap:3px;align-items:center;flex:none;font-weight:700;color:#ffd36a}
#fm .menu{position:absolute;top:70px;left:50%;transform:translateX(-50%);width:210px;display:flex;flex-direction:column;gap:4px}#fm .menu .btn{text-align:center;font-size:12px;padding:3px 5px}
#fm .cont{font-size:11px;color:#c9b79f;display:block;font-weight:400;margin-top:1px}
#fm .slots{display:flex;flex-direction:column;gap:4px;margin-top:4px}
#fm .slot{display:flex;align-items:center;gap:8px;height:29px;padding:0 8px;font-size:12px}
#fm .slot .n{font-size:16px;font-weight:900;color:#ffd36a;width:14px;text-align:center}#fm .slot img{width:12px;height:22.67px}
#fm .slot .w{font-weight:700;width:104px}#fm .slot .s{color:#b9a98f;flex:1;display:flex;gap:12px}#fm .slot .s b,#fm .cont b{font-weight:inherit;direction:ltr;unicode-bidi:isolate}#fm .slot .pc{width:40px;text-align:right;color:#7be38a;font-weight:700}
#fm .slot.new .w{color:#9f8f7a;font-style:italic}
#fm .btn.lit{background:#ffcf5a;color:#2a1a12}
#fm .bar{position:absolute;bottom:20px;left:14px;right:14px;display:flex;gap:6px;justify-content:center}
#fm .chars{display:flex;gap:8px;justify-content:center;margin-top:10px}
#fm .ch{width:100px;height:150px;display:flex;flex-direction:column;align-items:center;padding-top:8px;font-size:10px}
#fm .ch .stage{width:80px;height:78px;background:linear-gradient(#4a7fb0,#8fc3e0 70%,#d77a35 70%);border-radius:3px;position:relative;overflow:hidden}
#fm .ch .stage img{position:absolute;left:50%;bottom:23px;transform:translateX(-50%);width:27px;height:51px;animation:fmbob 1.2s steps(2) infinite}
@keyframes fmbob{50%{transform:translate(-50%,-1px)}}
#fm .ch .nm{font-weight:900;font-size:12px;margin-top:5px}
#fm .stat{display:flex;align-items:center;gap:4px;font-size:10px;color:#b9a98f;margin-top:2px;width:88px}
#fm .stat i{flex:1;height:4px;background:#1a0f0a;position:relative}#fm .stat i::after{content:"";position:absolute;inset:0;width:var(--v);background:#d98a4e}
#fm .soon{color:#9f8f7a;margin-top:6px}
#fm .worlds{position:absolute;top:44px;left:0;right:0;height:170px}
#fm .wc{position:absolute;top:0;width:170px;height:165px;padding:6px;transition:left .18s,transform .18s,opacity .18s;font-size:12px}
#fm .wc .thumb{width:100%;height:92px;background-size:cover;background-position:center;border:2px solid #1a0f0a;display:flex;align-items:center;justify-content:center;font-size:30px}
#fm .wc .nm{font-weight:900;font-size:13px;margin-top:5px;color:#ffd36a}#fm .wc .pr{margin-top:3px;color:#9f8f7a}
#fm .wc .pb{height:5px;background:#1a0f0a;margin-top:4px}#fm .wc .pb b{display:block;height:100%;background:#7be38a}
#fm .arrow{position:absolute;top:110px;font-size:20px;color:#ffd36a;font-weight:900}
#fm .tabs{display:flex;gap:4px;margin-top:6px;flex-wrap:wrap}#fm .tabs .btn{font-size:10px;padding:3px 7px}#fm .tabs .btn.on{background:#7a4a2c;color:#fff}
#fm .fmrows{margin-top:6px;padding:6px 8px;height:170px}
#fm .fmrow{display:flex;align-items:center;justify-content:space-between;height:24px;padding:0 6px;font-size:11px;border-radius:3px}
#fm .fmrow .v{display:flex;align-items:center;gap:6px;font-weight:700;color:#ffd36a}
#fm .keys{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;align-content:start}#fm .keys .fmrow{height:30px;background:rgba(0,0,0,.22)}#fm .keys .note{grid-column:1/-1}#fm .keys .btn{grid-column:1/-1;justify-self:center;font-size:11px;padding:4px 14px;margin-top:4px}
#fm kbd{font:700 11px "Courier New",ui-monospace,monospace;color:#2a1206;background:#f6e2b8;border-bottom:2px solid #b98a4a;border-radius:3px;padding:1px 6px}#fm .wait{color:#2a1206;background:#ffd36a;border-radius:3px;padding:1px 6px}
.touch #fm .fmrow{height:25px}#fm .sl::after{content:'';position:absolute;inset:-10px -4px}
#fm .sl{cursor:pointer;touch-action:none;width:110px;height:8px;background:#1a0f0a;border:1px solid #7a4a2c;position:relative}#fm .sl b{position:absolute;left:0;top:0;bottom:0;background:#d98a4e}
#fm .tg{min-width:44px;text-align:center;padding:1px 6px;border:1px solid #7a4a2c;border-radius:3px}#fm .tg.on{background:#2e5a2c;color:#7be38a}#fm .tg.off{color:#9f8f7a}
#fm .note{font-size:11px;line-height:1.3;color:#b9a98f;margin:2px 6px 0}
#fm .modal{position:absolute;inset:0;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;z-index:8}
#fm .modal .panel{padding:12px 16px;text-align:center;font-size:11px;width:260px}#fm .modal .q{margin-bottom:10px;line-height:1.5}
.lefty #pad{flex-direction:row-reverse}`;
    document.head.appendChild(st);
    const d = document.createElement('div'); d.id = 'fm'; d.innerHTML = '<div class="in"><div class="bg"></div><div class="root"></div></div>';
    document.getElementById('stage').appendChild(d); root = d.querySelector('.root');
    getComputedStyle(document.getElementById('stage')).position === 'static' && (document.getElementById('stage').style.position = 'relative');
  }
  // keep the menu exactly over the game picture
  function place() { const d = document.getElementById('fm'), cv = document.getElementById('c'), st = document.getElementById('stage'); if (!d) return;
    const r = cv.getBoundingClientRect(), s = st.getBoundingClientRect();
    Object.assign(d.style, { left: (r.left - s.left) + 'px', top: (r.top - s.top) + 'px', width: r.width + 'px', height: r.height + 'px' });
    d.querySelector('.in').style.transform = `scale(${r.width / 480},${r.height / 270})`; }

  const hint = (b = 'back') => `<div class="hint"><span><b>A</b> ${t('select')}</span><span><b>B</b> ${t(b)}</span></div>`;
  const slotWL = f => `${t('world')} ${n(f.w + '-' + f.l)}`;
  const S = {
    title: () => `<div class="logo"><img src="${BOOT.at(LOGO)}" alt="SUPER 7AMO"></div><div class="press it" data-a="start">${t('press')}</div><div class="btn it langbtn" data-a="lang">${lang() ? 'English' : 'العربية'}</div>`,
    main: () => { const f = G().slotInfo(G().lastSlot()); return `<div class="shade"></div><div class="logo small"><img src="${BOOT.at(LOGO)}" alt="SUPER 7AMO"></div>
      <div class="menu">${f ? `<div class="btn it" data-a="cont">${t('cont')}<span class="cont">${n(G().lastSlot())} · ${f.hero} · ${slotWL(f)} · <b>${coin}${n(f.coins)}</b> · <b>${heart}${n(f.lives)}</b></span></div>` : ''}
      <div class="btn it" data-a="play">${t('play')}</div><div class="btn it" data-a="opts">${t('opts')}</div><div class="btn it" data-a="howto">${t('howto')}</div><div class="btn it dim" data-a="maker">${t('maker')}<span> ${lock}</span></div></div>${hint()}`; },
    files: () => `<div class="shade"></div><div class="scr"><h1>${t('files')}</h1><div class="sub ${cur.mode ? 'mode' : ''}">${cur.mode === 'copy1' ? t('pickSrc') : cur.mode === 'copy2' ? t('pickDst') : cur.mode === 'erase' ? t('pickErase') : ''}</div>
      <div class="slots">${[1, 2, 3, 4, 5].map(i => { const f = G().slotInfo(i); return f ? `<div class="slot panel it" data-a="slot" data-i="${i}"><span class="n">${n(i)}</span><img src="${BOOT.at(HAMO)}"><span class="w">${slotWL(f)}</span><span class="s"><b>${coin}${n(f.coins)}</b><b>${heart}${n(f.lives)}</b><b>${n(f.time)}</b></span><span class="pc">${n(f.pct)}%</span></div>`
        : `<div class="slot panel it new" data-a="slot" data-i="${i}"><span class="n">${n(i)}</span><span class="w">${t('newg')}</span><span class="s"></span></div>`; }).join('')}</div>
      ${[1, 2, 3, 4, 5].some(i => G().slotInfo(i)) ? `<div class="bar"><div class="btn it ${/^copy/.test(cur.mode) ? 'lit' : ''}" data-a="copy">${t('copy')}</div><div class="btn it ${cur.mode === 'erase' ? 'lit' : ''}" data-a="erase">${t('erase')}</div></div>` : ''}</div>${hint(cur.mode ? 'cancel' : 'back')}`,
    chars: () => `<div class="shade"></div><div class="scr"><h1>${t('chars')}</h1><div class="sub">${t('charNote')}</div><div class="chars">${HEROES.map((h, i) => `<div class="ch panel it" data-a="hero" data-i="${i}">
        <div class="stage"><img class="${h.lock ? 'lock' : ''}" src="${BOOT.at(HAMO)}"></div>${h.lock ? `<div class="nm">???</div><div class="soon">${lock} ${t('soon')}</div>`
        : `<div class="nm">${h.name[lang()]}</div>${['speed', 'jump', 'power'].map((k, j) => `<div class="stat"><span style="width:36px">${t(k)}</span><i style="--v:${h.st[j]}%"></i></div>`).join('')}`}</div>`).join('')}</div></div>${hint()}`,
    worlds: () => { const W = 170, gap = 16, mid = 480 / 2 - W / 2;
      return `<div class="shade"></div><div class="scr"><h1>${t('worlds')}</h1></div><div class="worlds">${WORLDS.map((w, i) => { const d = i - cur.world, x = mid + d * (W + gap), lk = isLocked(w), done = lk ? 0 : G().worldDone(w.n);
        return `<div class="wc panel it" data-a="world" data-i="${i}" style="left:${x}px;transform:scale(${d ? 0.86 : 1});opacity:${Math.abs(d) > 1 ? 0 : d ? .6 : 1}">
          <div class="thumb" style="${lk || !w.img ? 'background:#111' : `background-image:url(${BOOT.at(w.img)})`}">${lk ? lock : ''}</div>
          <div class="nm">${t(w.k)}</div><div class="pr">${lk ? t(w.n === 2 ? 'lock2' : 'lock3') : t('levels', n(done))}</div>${lk ? '' : `<div class="pb"><b style="width:${done / 9 * 100}%"></b></div>`}</div>`; }).join('')}</div>
        <div class="arrow" style="left:8px">◀</div><div class="arrow" style="right:8px">▶</div>${hint()}`; },
    opts: () => { const o = O(), tabs = ['sound', 'controls', 'display', 'help', 'lang'], sl = k => `<div class="v"><div class="sl" data-s="${k}"><b style="width:${o[k] * 10}%"></b></div><span class="num">${n(o[k])}</span></div>`,
        tg = k => `<div class="v"><span class="tg ${o[k] ? 'on' : 'off'}">${t(o[k] ? 'on' : 'off')}</span></div>`;
      const R = { sound: [['music', sl], ['sfx', sl], ['mute', tg]],
        controls: [['style', () => `<div class="v"><span class="tg on">${t(G().styleNew() ? 'new_' : 'old_')}</span></div>`]].concat(G().isTouch ? [['padSize', sl], ['padSee', sl], ['lefty', tg], ['swapAB', tg], ['padedit', () => '<div class="v">›</div>']] : [['remap', () => '<div class="v">›</div>'], ['padset', () => '<div class="v">›</div>']]),
        display: [G().canFS && ['fullscreen', () => tg('fullscreen').replace(o.fullscreen ? 'on' : 'off', G().isFS() ? 'on' : 'off').replace(t(o.fullscreen ? 'on' : 'off'), t(G().isFS() ? 'on' : 'off'))], ['flash', tg]].filter(Boolean),
        help: [['helpLives', tg], ['helpTime', tg], ['helpPit', tg]], lang: [['lang', () => `<div class="v"><span class="tg ${lang() ? 'off' : 'on'}">English</span><span class="tg ${lang() ? 'on' : 'off'}">العربية</span></div>`]] };
      const note = { sound: 'musicNote', help: 'helpNote', lang: 'langNote' }[cur.tab];
      return `<div class="shade"></div><div class="scr"><h1>${t('opts')}</h1><div class="tabs">${tabs.map(k => `<div class="btn it ${cur.tab === k ? 'on' : ''}" data-a="tab" data-k="${k}">${t(k)}</div>`).join('')}</div>
        <div class="fmrows panel">${R[cur.tab].map(([k, f]) => `<div class="fmrow it" data-a="opt" data-k="${k}"><span dir="auto">${t(k)}</span>${f(k)}</div>`).join('')}${note ? `<div class="note">${t(note)}</div>` : ''}</div></div>${hint()}`; },
    keys: () => `<div class="shade"></div><div class="scr"><h1>${t('keysT')}</h1><div class="fmrows keys panel">${['left', 'right', 'up', 'down', 'jump', 'run'].map(k => `<div class="fmrow it" data-a="key" data-k="${k}"><span>${t('k_' + k)}</span><div class="v" dir="ltr">${cur.key === k ? `<span class="wait">${t('pressKey')}</span>` : G().keyNames(k).map(x => `<kbd>${x}</kbd>`).join('')}</div></div>`).join('')}<div class="btn it" data-a="keysReset">${t('keysReset')}</div><div class="note">${t('keysNote')}</div></div></div>${hint()}`,
    // one page with the player's own buttons (critique 2026-12-27: the controls were never taught). Records and Credits come back when they exist
    howto: () => { const T = G().isTouch, k = a => T ? `<kbd>${{ left: '◀', right: '▶', down: '▼', up: '▲', jump: 'A', run: 'B' }[a]}</kbd>` : `<kbd>${G().keyNames(a)[0]}</kbd>`, row = (txt, keys) => `<div class="h"><span dir="auto">${t(txt)}</span><div class="keyz" dir="ltr">${keys}</div></div>`;
      return `<div class="shade"></div><div class="scr"><h1>${t('howto')}</h1><div class="how panel">${row('h_move', k('left') + k('right'))}${row('h_jump', k('jump'))}${row('h_run', k('run'))}${row('h_fire', k('run'))}${row('h_duck', k('down'))}${row('h_drop', k('down') + '+' + k('jump'))}${row('h_glide', k('jump'))}${row('h_menu', T ? '<kbd>START</kbd>' : '<kbd>ENTER</kbd>')}</div></div>${hint()}`; },
  };
  const isLocked = w => w.lock || (w.n === 2 && !G().w2Open()) || (w.n === 3 && !G().w3Open());
  const items = () => [...root.querySelectorAll(modal ? '.modal .it' : '.it')];
  // English words in the big spots use the game's own pixel letters, each word line as a small canvas
  function pixels() { if (lang()) return; root.querySelectorAll('.btn, h1, .press, .nm, .slot .w, .hint span, .how .h span, .fmrow > span').forEach(el => [...el.childNodes].forEach(q => { if (q.nodeType !== 3 || !q.data.trim()) return; const cs = getComputedStyle(el), c = ART.label(q.data.trim().replace(/·/g, '-'), cs.color, '#1a0f0a'); if (!c) return; const px = parseFloat(cs.fontSize), z = px >= 13 ? 1.5 : 1; const v = document.createElement('canvas'); v.width = c.width; v.height = c.height; v.getContext('2d').drawImage(c, 0, 0); v.className = 'px'; v.setAttribute('role', 'img'); v.setAttribute('aria-label', q.data.trim()); v.style.width = c.width / 4 * z + 'px'; v.style.height = c.height / 4 * z + 'px'; el.replaceChild(v, q); })); }
  function draw() { const d = document.getElementById('fm'); d.classList.toggle('ar', !!lang()); d.classList.toggle('over', from !== 'title');
    root.innerHTML = S[scr]();
    if (modal) root.insertAdjacentHTML('beforeend', `<div class="modal"><div class="panel"><div class="q">${modal.q}</div><span class="btn it" data-a="yes">${t('yes')}</span> &nbsp; <span class="btn it" data-a="no">${t('no')}</span></div></div>`);
    pixels(); const its = items(); if (scr === 'worlds') focus = cur.world; focus = Math.max(0, Math.min(focus, its.length - 1)); if (modal) focus = its.length - 1;   // modal: NO is picked first
    its.forEach((e, i) => { e.classList.toggle('f', i === focus); e.onclick = ev => { ev.stopPropagation(); focus = i; its.forEach((x, j) => x.classList.toggle('f', j === i)); act(e); }; });
    // the bars: tap or drag them (before, only the arrows moved them, so on a phone they looked dead)
    root.querySelectorAll('.sl').forEach(s => { const k = s.dataset.s, set = ev => { const r = s.getBoundingClientRect(), v = Math.max(0, Math.min(10, Math.round((ev.clientX - r.left) / r.width * 10))); if (v === O()[k]) return; O()[k] = v; s.firstChild.style.width = v * 10 + '%'; s.nextSibling.textContent = n(v); G().saveOpts(k); G().sfx('select'); };
      s.onpointerdown = ev => { ev.preventDefault(); try { s.setPointerCapture(ev.pointerId); } catch (e) { } s.drag = true; set(ev); }; s.onpointermove = ev => { if (s.drag) set(ev); }; s.onpointerup = s.onpointercancel = () => { s.drag = false; }; }); }
  function toast(msg) { const d = document.createElement('div'); d.className = 'toast panel'; d.innerHTML = msg; root.appendChild(d); setTimeout(() => d.remove(), 1300); }
  function go(s) { stack.push([scr, focus]); scr = s; focus = 0; cur.mode = ''; if (s === 'worlds') cur.world = Math.max(0, G().world() - 1); G().sfx('select'); draw(); }
  function back() { G().sfx('select'); G().captureKey(null); cur.key = '';
    if (modal) { modal = null; draw(); return; } if (cur.mode) { cur.mode = ''; draw(); return; }
    if (stack.length) { [scr, focus] = stack.pop(); draw(); return; }
    if (from !== 'title') close(); }
  function close() { open = false; document.getElementById('fm').classList.remove('open'); G().closed(from); }

  function act(e) { const a = e.dataset.a, i = +e.dataset.i, k = e.dataset.k, g = G();
    if (a === 'start') go('main');
    else if (a === 'lang') { O().lang = lang() ? 0 : 1; g.saveOpts(); g.sfx('select'); draw(); }
    else if (a === 'cont') { g.loadSlot(g.lastSlot()); close(); g.toMap(); }
    else if (a === 'play') go('files'); else if (a === 'opts') go('opts'); else if (a === 'howto') go('howto');
    else if (a === 'maker') toast(t('makerSoon'));   // level maker + sharing: owner idea 2026-12-18, designed later
    else if (a === 'copy') { cur.mode = /^copy/.test(cur.mode) ? '' : 'copy1'; draw(); } else if (a === 'erase') { cur.mode = cur.mode === 'erase' ? '' : 'erase'; draw(); }
    else if (a === 'slot') { const f = g.slotInfo(i);
      if (!f && (cur.mode === 'copy1' || cur.mode === 'erase')) cur.mode = '';
      if (cur.mode === 'copy1') { cur.src = i; cur.mode = 'copy2'; draw(); }
      else if (cur.mode === 'copy2') { if (f) return toast(t('empty')); g.copySlot(cur.src, i); cur.mode = ''; draw(); }
      else if (cur.mode === 'erase') { modal = { q: t('sureErase', n(i)), yes: () => { g.eraseSlot(i); cur.mode = ''; } }; draw(); }
      else { g.loadSlot(i, true); if (!f && HEROES.filter(h => !h.lock).length === 1 && !g.w2Open()) { g.setHero(HEROES[0].id); g.setWorld(1); close(); g.toMap(); } else go('chars'); } }   // a new file: no screens with only one answer
    else if (a === 'yes') { modal.yes(); modal = null; draw(); } else if (a === 'no') { modal = null; draw(); }
    else if (a === 'hero') { if (HEROES[i].lock) return toast(lock + ' ' + t('soon')); g.setHero(HEROES[i].id); if (from === 'map') close(); else go('worlds'); }
    else if (a === 'world') { const w = WORLDS[i]; if (i !== cur.world) { cur.world = i; draw(); return; } if (isLocked(w)) return toast(lock + ' ' + t(w.n === 2 ? 'lock2' : 'lock3')); g.setWorld(w.n); close(); g.toMap(); }
    else if (a === 'key') { cur.key = k; draw(); g.captureKey(function got(c) { if (c === 'bad') { g.captureKey(got); return toast(t('badKey')); } cur.key = ''; if (c) { g.setKey(k, c); g.sfx('coin'); } if (open) draw(); }); }
    else if (a === 'keysReset') { g.resetKeys(); g.sfx('coin'); draw(); }
    else if (a === 'tab') { cur.tab = k; draw(); focus = items().findIndex(x => x.dataset.k === k); draw(); }
    else if (a === 'opt') { const o = O();
      if (k === 'lang') { o.lang = lang() ? 0 : 1; g.saveOpts(); const f = focus; draw(); focus = f; draw(); }
      else if (k === 'style') { g.setStyleNew(!g.styleNew()); draw(); }
      else if (k === 'remap') go('keys');
      else if (k === 'padedit' || k === 'padset') { const f = from; close(); g[k === 'padedit' ? 'padEdit' : 'padSetup'](f); }
      else if (k === 'fullscreen') { g.toggleFS(); setTimeout(draw, 300); }
      else if (TOGGLES.includes(k)) { o[k] = o[k] ? 0 : 1; g.saveOpts(); draw(); } }
  }
  function move(dir) { const its = items(); if (!its.length) return; const c = its[focus];
    if (scr === 'worlds' && !modal && (dir === 'left' || dir === 'right')) { cur.world = Math.max(0, Math.min(WORLDS.length - 1, cur.world + (dir === 'right' ? 1 : -1))); G().sfx('select'); draw(); return; }
    if (c && c.dataset.a === 'opt' && (dir === 'left' || dir === 'right')) { const k = c.dataset.k, s = dir === 'right' ? 1 : -1;
      if (SLIDERS.includes(k)) { O()[k] = Math.max(0, Math.min(10, O()[k] + s)); G().saveOpts(k); G().sfx('select'); draw(); return; }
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
    key(k) { if (!open) return; if (k === 'a') { const e = items()[focus], s = e && e.dataset.a === 'opt' && e.dataset.k;
      if (SLIDERS.includes(s)) { O()[s] = O()[s] >= 10 ? 0 : O()[s] + 1; G().saveOpts(s); G().sfx('select'); draw(); } else if (e) act(e); } else if (k === 'b') back(); else move(k); },
    place, redraw: () => open && draw(),
  };
  addEventListener('resize', () => setTimeout(place, 50)); document.addEventListener('fullscreenchange', () => setTimeout(place, 50));
})();
