// App screens drawn at 390 x 844 points, the way the app looks on an iPhone.
const ICON_FILE = require('path').resolve(__dirname, '../../../assets/icon.png');
const XMAS_ICON_FILE = require('path').resolve(__dirname, '../../../assets/icon-christmas.png');

const css = `
.scr{--bg:#F2F2F7;--cell:#fff;--label:#000;--sec:rgba(60,60,67,.6);--ter:rgba(60,60,67,.3);--sep:rgba(60,60,67,.18);--fill:rgba(120,120,128,.12);--acc:#1E9E68;--bar:rgba(249,249,249,.94);
 width:390px;height:844px;position:relative;overflow:hidden;background:var(--bg);color:var(--label);font-family:-apple-system,"SF Pro Text","Helvetica Neue",Arial,sans-serif;font-size:17px;line-height:1.25}
.scr.dark{--bg:#000;--cell:#1C1C1E;--label:#fff;--sec:rgba(235,235,245,.6);--ter:rgba(235,235,245,.3);--sep:rgba(84,84,88,.6);--fill:rgba(120,120,128,.24);--acc:#4ACE90;--bar:rgba(28,28,30,.94)}
.scr *{box-sizing:border-box}
.st{height:54px;display:flex;justify-content:space-between;align-items:flex-end;padding:0 34px 9px 40px;font-weight:600;font-size:16px;position:relative;z-index:3}
.st i{display:flex;gap:6px;align-items:center}
.bat{width:26px;height:13px;border:1.5px solid var(--label);border-radius:4px;position:relative;opacity:.9}.bat:after{content:"";position:absolute;inset:1.5px;background:var(--label);border-radius:2px}
.nav{height:48px;display:flex;align-items:center;justify-content:space-between;padding:0 16px;position:relative;z-index:2}
.nav b{font-size:17px;font-weight:600;position:absolute;left:0;right:0;text-align:center}
.nav .l,.nav .r{position:relative;z-index:1;display:flex;align-items:center;gap:8px}
.orb{width:34px;height:34px;border-radius:50%}
.av{border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none}
.pill{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 13px;border-radius:16px;background:rgba(255,255,255,.7);font-weight:600;font-size:15px;margin:14px 0 8px 16px}
.pill small{font-weight:600;color:var(--sec);font-size:14px}
.card{margin:0 16px;background:var(--cell);border-radius:16px;overflow:hidden}
.row{display:flex;align-items:center;gap:12px;padding:11px 14px;min-height:58px;border-top:.5px solid var(--sep)}.row:first-child{border-top:0}
.chk{width:26px;height:26px;border-radius:50%;border:2px solid var(--ter);flex:none}
.chk.on{background:var(--acc);border-color:var(--acc);display:flex;align-items:center;justify-content:center}
.nm{font-size:17px;font-weight:500}.nm em{font-style:normal;color:var(--sec);font-weight:400;margin-left:6px}
.mt{font-size:12px;color:var(--sec);margin-top:2px}
.tabs{position:absolute;left:0;right:0;bottom:0;height:84px;background:var(--bar);border-top:.5px solid var(--sep);display:flex;padding:8px 6px 0;z-index:4}
.tab{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10px;color:var(--sec)}.tab.on{color:var(--acc)}
.home{position:absolute;bottom:8px;left:50%;margin-left:-67px;width:134px;height:5px;border-radius:3px;background:var(--label);z-index:5}
.addbar{position:absolute;left:0;right:0;background:var(--bar);border-top:.5px solid var(--sep);padding:10px 0;z-index:3}
.field{margin:0 16px;height:44px;border-radius:22px;background:var(--fill);display:flex;align-items:center;gap:10px;padding:0 14px;font-size:17px}
.ph{color:var(--ter)}
.chip{display:inline-flex;align-items:center;gap:5px;height:32px;padding:0 12px;border-radius:16px;background:rgba(30,158,104,.15);font-size:15px;white-space:nowrap}
.hdr{font-size:13px;color:var(--sec);text-transform:uppercase;margin:18px 32px 7px;letter-spacing:.2px}
.btn{height:50px;border-radius:14px;background:var(--acc);color:#fff;font-weight:600;display:flex;align-items:center;justify-content:center;font-size:17px}
.kb{position:absolute;left:0;right:0;bottom:0;height:300px;background:#D1D3D9;padding:10px 4px;z-index:6}
.kb .r{display:flex;justify-content:center;gap:5px;margin-bottom:11px}
.kb .k{width:34px;height:44px;border-radius:6px;background:#fff;box-shadow:0 1px 0 rgba(0,0,0,.3);display:flex;align-items:center;justify-content:center;font-size:22px}
.kb .k.d{background:#ABB0BA;width:46px}.kb .sp{width:190px}.kb .go{width:92px;background:#1E9E68;color:#fff;font-size:17px;font-weight:600}
`;

const svg = (d, s = 24, c = 'currentColor', w = 2) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  list: (c) => svg('<path d="M4 6l1.5 1.5L8 5M4 12l1.5 1.5L8 11M4 18l1.5 1.5L8 17M11 6h9M11 12h9M11 18h9"/>', 26, c),
  spark: (c) => svg('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>', 26, c),
  clock: (c) => svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 26, c),
  people: (c) => svg('<circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.4 3-5 6-5s5.4 1.6 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M17.5 14c2.2.2 3.5 1.6 3.9 4.2"/>', 26, c),
  check: (c = '#fff') => svg('<path d="M5 12.5l4.2 4.2L19 7"/>', 16, c, 3),
  scan: (c) => svg('<path d="M4 8V6a2 2 0 012-2h2M16 4h2a2 2 0 012 2v2M20 16v2a2 2 0 01-2 2h-2M8 20H6a2 2 0 01-2-2v-2M8 9h8M8 12.5h8M8 16h5"/>', 26, c),
  up: (c) => `<svg width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="15" fill="${c}"/><path d="M15 22V9M9.5 14.5L15 9l5.5 5.5" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  chev: (c = 'rgba(60,60,67,.3)') => svg('<path d="M9 5l7 7-7 7"/>', 16, c, 2.6),
  bell: (c) => svg('<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20.5h4"/>', 22, c),
};

const status = () => `<div class="st"><span>9:41</span><i><svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><svg width="17" height="12" viewBox="0 0 17 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 4.2a10 10 0 0115 0M3.6 7a6.4 6.4 0 019.8 0M8.5 10.3v.1"/></svg><span class="bat"></span></i></div>`;
const av = (emoji, hex, size = 32) => `<div class="av" style="width:${size}px;height:${size}px;background:${hex};font-size:${Math.round(size * 0.55)}px">${emoji}</div>`;
const tabs = (on) => `<div class="tabs">${[['list', 'List', I.list], ['sug', 'Suggestions', I.spark], ['act', 'Activity', I.clock], ['hh', 'Household', I.people]]
  .map(([k, l, f]) => `<div class="tab ${on === k ? 'on' : ''}">${f('currentColor')}<span>${l}</span></div>`).join('')}</div><div class="home"></div>`;

const TONES = { ada: ['👩🏾', 'rgba(255,149,0,.25)'], kofi: ['👨🏿', 'rgba(52,120,246,.22)'], mei: ['👩🏻', 'rgba(255,45,85,.2)'], sam: ['🧑🏽', 'rgba(175,82,222,.22)'], nana: ['👵🏾', 'rgba(52,199,89,.25)'], leo: ['👦🏼', 'rgba(255,204,0,.3)'] };
const person = (k, s = 32) => av(TONES[k][0], TONES[k][1], s);

const item = (e, name, qty, meta, who, last) => `<div class="row"><div class="chk"></div><div style="flex:1"><div class="nm">${e} ${name}${qty ? `<em>${qty}</em>` : ''}</div><div class="mt">${meta}</div></div>${person(who, 30)}</div>`;
const section = (e, title, n, rows) => `<div class="pill">${e} ${title} <small>${n}</small></div><div class="card">${rows.join('')}</div>`;

const wrap = (inner, cls = '') => `<div class="scr ${cls}">${inner}</div>`;
const moodBg = (a, b) => `<div style="position:absolute;inset:0;background:linear-gradient(170deg,${a},${b})"></div>`;

const screens = {
  list: () => wrap(`${moodBg('#BFE8D2', '#F2F2F7 70%')}${status()}
    <div class="nav"><div class="l"><div class="orb" style="background:radial-gradient(circle at 35% 30%,#8BE0B0,#1E9E68)"></div></div><b>List</b><div class="r">${person('ada', 34)}</div></div>
    <div style="position:relative">
    ${section('🥛', 'Dairy & eggs', 3, [item('', 'Whole milk', '×2', 'Added by Ada 2 hours ago', 'ada'), item('', 'Free-range eggs', '12', 'Added by Kofi yesterday', 'kofi'), item('', 'Greek yogurt', '500 g', 'Added by Mei yesterday', 'mei')])}
    ${section('🥦', 'Produce', 3, [item('', 'Baby spinach', '200 g', 'Added by Ada 2 hours ago', 'ada'), item('', 'Avocados', '×3', 'Added by Sam yesterday', 'sam'), item('', 'Bananas', '', 'Added by Kofi, last bought 6 days ago', 'kofi')])}
    ${section('🧻', 'Household', 2, [item('', 'Hand soap', '', 'Added by Mei 3 days ago', 'mei'), item('', 'Toilet paper', '×6', 'Added by Nana 3 days ago', 'nana')])}
    </div>
    <div class="addbar" style="bottom:84px"><div class="field">${I.spark('#1E9E68')}<span class="ph" style="flex:1">Add items, e.g. 2 kg rice, milk x2</span>${I.scan('#1E9E68')}</div></div>
    ${tabs('list')}`),

  add: () => wrap(`${moodBg('#FFE9A8', '#F2F2F7 70%')}${status()}
    <div class="nav"><div class="l"><div class="orb" style="background:radial-gradient(circle at 35% 30%,#FFD86B,#FF9F0A)"></div></div><b>List</b><div class="r">${person('ada', 34)}</div></div>
    <div style="position:relative">
    ${section('🥛', 'Dairy & eggs', 2, [item('', 'Whole milk', '×2', 'Added by Ada now', 'ada'), item('', 'Free-range eggs', '12', 'Added by Ada now', 'ada')])}
    ${section('🍚', 'Pantry', 1, [item('', 'Rice', '2 kg', 'Added by Ada now', 'ada')])}
    </div>
    <div class="addbar" style="bottom:300px">
      <div style="display:flex;gap:8px;padding:0 16px 8px;overflow:hidden"><span class="chip">${svg('<path d="M12 5v14M5 12h14"/>', 13, '#1E9E68', 2.6)} Rice cakes</span><span class="chip" style="background:rgba(30,158,104,.08)">${I.check('#1E9E68').replace('width="16" height="16"', 'width="13" height="13"')} Rice</span><span class="chip">${svg('<path d="M12 5v14M5 12h14"/>', 13, '#1E9E68', 2.6)} Rice vinegar</span></div>
      <div style="font-size:12px;color:var(--sec);padding:0 24px 7px">🍚 2 kg Rice &nbsp;&nbsp; 🥛 ×2 Milk &nbsp;&nbsp; 🥚 ×12 Eggs</div>
      <div class="field">${I.spark('#1E9E68')}<span style="flex:1">2 kg rice, milk x2, a dozen eggs<span style="display:inline-block;width:2px;height:21px;background:#1E9E68;vertical-align:-4px;margin-left:1px"></span></span>${I.up('#1E9E68')}</div>
    </div>
    <div class="kb">${['qwertyuiop', 'asdfghjkl', 'zxcvbnm'].map((r, i) => `<div class="r">${i === 2 ? '<div class="k d">⇧</div>' : ''}${[...r].map((c) => `<div class="k">${c}</div>`).join('')}${i === 2 ? '<div class="k d">⌫</div>' : ''}</div>`).join('')}
      <div class="r"><div class="k d">123</div><div class="k sp"></div><div class="k go">return</div></div></div>`),

  receipt: () => wrap(`${moodBg('#F2F2F7', '#F2F2F7')}${status()}
    <div class="nav"><div class="l" style="color:#1E9E68;font-size:17px">Cancel</div><b>Review receipt</b><div class="r" style="color:#1E9E68;font-weight:600">Confirm</div></div>
    <div class="hdr" style="margin-top:6px">Total</div>
    <div class="card"><div class="row"><span style="font-size:22px;color:var(--sec)">€</span><span style="font-size:24px;font-weight:600">42.30</span></div><div class="row"><span>Albert Heijn</span></div></div>
    <div class="hdr">8 items on the receipt</div>
    <div class="card">${[
      ['🥛', '2 × Whole milk', 'Ticks off Whole milk', '2,38', 1],
      ['🥚', 'Free-range eggs', 'Ticks off Free-range eggs', '3,29', 1],
      ['🥑', '3 × Avocados', 'Ticks off Avocados', '4,47', 1],
      ['🍞', 'Sourdough loaf', 'Not on your list · added as new', '3,15', 0],
      ['🥬', 'Baby spinach', 'Ticks off Baby spinach', '1,99', 1],
      ['🍫', 'Dark chocolate', 'Not on your list · added as new', '2,49', 0],
    ].map(([e, n, m, p, on]) => `<div class="row" style="min-height:54px;padding:8px 14px"><div class="chk on" style="width:24px;height:24px">${I.check()}</div><div style="flex:1"><div style="font-size:16px">${e} ${n}</div><div class="mt" style="color:${on ? '#1E9E68' : 'rgba(60,60,67,.6)'}">${m}</div></div><span style="color:var(--sec);font-size:16px">€${p}</span></div>`).join('')}</div>
    <div class="hdr">Add an item</div>
    <div class="card"><div style="padding:10px 0"><div style="font-size:12px;color:var(--sec);padding:0 14px 6px">🥛 ×1 Oat milk</div><div class="field" style="margin:0 12px;height:40px">${I.spark('#1E9E68')}<span style="flex:1">oat milk</span>${I.up('#1E9E68')}</div></div></div>
    ${tabs('list')}`),

  invite: (qr) => wrap(`${moodBg('#F2F2F7', '#F2F2F7')}${status()}
    <div class="nav"><div class="l" style="color:#1E9E68">Close</div><b>Invite people</b><div class="r"></div></div>
    <div style="margin:14px 16px 0;background:#fff;border-radius:22px;padding:24px 24px 20px;text-align:center">
      <div style="font-size:20px;font-weight:700">Join The Mensah home</div>
      <div style="font-size:14px;color:var(--sec);margin:4px 0 16px">Scan with a phone camera, or enter the code</div>
      <div style="width:250px;height:250px;margin:0 auto;position:relative">${qr}<div style="position:absolute;left:50%;top:50%;width:58px;height:58px;margin:-29px;background:#fff;border-radius:14px;display:flex;align-items:center;justify-content:center"><img src="file://${ICON_FILE}" style="width:48px;height:48px;border-radius:11px"></div></div>
      <div style="margin-top:18px;font-size:12px;letter-spacing:1.2px;color:var(--sec)">INVITE CODE</div>
      <div style="font-size:32px;font-weight:700;letter-spacing:4px;font-family:ui-monospace,Menlo,monospace;margin-top:2px">K7M2 QX4P</div>
    </div>
    <div style="margin:16px 16px 0;display:flex;flex-direction:column;gap:12px"><div class="btn">${svg('<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>', 20, '#fff')}&nbsp; Share invite link</div><div class="btn" style="background:rgba(30,158,104,.14);color:#1E9E68">Copy code</div></div>
    <div style="text-align:center;font-size:13px;color:var(--sec);margin:16px 40px 0">The code works for 7 days. Anyone with it can join.</div>
    ${tabs('hh')}`),

  suggestions: () => wrap(`${moodBg('#FFD9B8', '#F2F2F7 65%')}${status()}
    <div class="nav"><div class="l"><div class="orb" style="background:radial-gradient(circle at 35% 30%,#FFB26B,#FF7A1A)"></div></div><b>Suggestions</b><div class="r">${person('ada', 34)}</div></div>
    <div style="position:relative">
    <div class="hdr" style="margin-top:12px">Probably running out</div>
    <div class="card">${[['🥛', 'Whole milk', 'Usually bought weekly, last bought 11 days ago'], ['🍌', 'Bananas', 'Usually bought every 5 days, last bought 8 days ago'], ['🧻', 'Toilet paper', 'Usually bought every 3 weeks, last bought 20 days ago']]
      .map(([e, n, r]) => `<div class="row" style="min-height:76px"><div style="font-size:30px">${e}</div><div style="flex:1"><div class="nm">${n}</div><div class="mt" style="font-size:13px">${r}</div></div><div style="height:34px;padding:0 14px;border-radius:17px;background:#1E9E68;color:#fff;font-size:15px;font-weight:600;display:flex;align-items:center">Add</div></div>`).join('')}</div>
    <div class="hdr">Due about now</div>
    <div class="card">${[['🥚', 'Free-range eggs', 'Usually bought every 10 days, last bought 9 days ago'], ['🧴', 'Hand soap', 'Usually bought monthly, last bought 27 days ago']]
      .map(([e, n, r]) => `<div class="row" style="min-height:76px"><div style="font-size:30px">${e}</div><div style="flex:1"><div class="nm">${n}</div><div class="mt" style="font-size:13px">${r}</div></div><div style="height:34px;padding:0 14px;border-radius:17px;background:rgba(30,158,104,.14);color:#1E9E68;font-size:15px;font-weight:600;display:flex;align-items:center">Add</div></div>`).join('')}</div>
    <div class="hdr">Not bought in a while</div>
    <div class="card"><div class="row" style="min-height:70px"><div style="font-size:30px">🍯</div><div style="flex:1"><div class="nm">Honey</div><div class="mt" style="font-size:13px">Last bought 6 weeks ago</div></div><div style="height:34px;padding:0 14px;border-radius:17px;background:rgba(30,158,104,.14);color:#1E9E68;font-size:15px;font-weight:600;display:flex;align-items:center">Add</div></div></div>
    </div>${tabs('sug')}`),

  activity: () => wrap(`${status()}
    <div class="nav"><div class="l"><div class="orb" style="background:radial-gradient(circle at 35% 30%,#6C7BFF,#2A2F8F)"></div></div><b>Activity</b><div class="r">${person('ada', 34)}</div></div>
    <div class="hdr" style="margin-top:10px">Today</div>
    <div class="card"><div style="padding:14px;display:flex;gap:12px;align-items:center">${person('ada', 40)}<div style="flex:1"><div style="font-weight:600">Ada went shopping</div><div class="mt" style="font-size:13px">6 items · Albert Heijn · 10:42</div></div><div style="font-weight:700;font-size:19px;color:#4ACE90">€42.30</div></div>
      ${[['🥛', 'Whole milk', '×2'], ['🥚', 'Free-range eggs', '12'], ['🥑', 'Avocados', '×3'], ['🥬', 'Baby spinach', '200 g']].map(([e, n, q]) => `<div class="row" style="min-height:44px;padding:8px 14px 8px 66px"><span style="flex:1;font-size:16px">${e} ${n}</span><span style="color:var(--sec);font-size:15px">${q}</span></div>`).join('')}</div>
    <div class="card" style="margin-top:12px">${[['kofi', 'Kofi added Greek yogurt', '9:12'], ['mei', 'Mei added Hand soap', '8:40'], ['sam', 'Sam ticked off Bananas', '8:05']].map(([k, t, tm]) => `<div class="row" style="min-height:56px">${person(k, 34)}<span style="flex:1;font-size:16px">${t}</span><span style="color:var(--sec);font-size:14px">${tm}</span></div>`).join('')}</div>
    <div class="hdr">Yesterday</div>
    <div class="card"><div style="padding:14px;display:flex;gap:12px;align-items:center">${person('kofi', 40)}<div style="flex:1"><div style="font-weight:600">Kofi went shopping</div><div class="mt" style="font-size:13px">9 items · Lidl · 18:20</div></div><div style="font-weight:700;font-size:19px;color:#4ACE90">€58.90</div></div></div>
    ${tabs('act')}`, 'dark'),

  profile: () => {
    const rows = ['👩🏾', '👨🏾', '🧑🏾', '👵🏾', '👴🏾', '👧🏾', '👦🏾', '👶🏾', '🧕🏾', '👳🏾', '🤴🏾', '👸🏾', '🦸🏾', '🧙🏾', '🧚🏾', '🧛🏾', '🙋🏾', '💁🏾', '🤷🏾', '💃🏾', '🕺🏾', '🧘🏾', '👩🏾‍🦱', '👨🏾‍🦱', '👩🏾‍🦳', '👨🏾‍🦲', '👩🏾‍🍳', '👨🏾‍🎤', '👩🏾‍🚀', '👨🏾‍⚕️', '👩🏾‍🏫', '👩🏾‍💻'];
    const tones = ['#FFCC22', '#F7DECE', '#F3D2A2', '#D5AB88', '#AF7E57', '#7C533E'];
    return wrap(`${status()}
    <div class="nav"><div class="l" style="color:#1E9E68">Cancel</div><b>Your profile</b><div class="r" style="color:#1E9E68;font-weight:600">Save</div></div>
    <div class="card" style="margin-top:8px"><div class="row" style="gap:14px;padding:12px 14px">${av('👩🏾', 'rgba(255,149,0,.25)', 56)}<span style="font-size:21px">Ada</span></div></div>
    <div class="hdr">Avatar</div>
    <div class="card"><div style="display:flex;padding:6px 4px;border-bottom:.5px solid var(--sep)">${['😀', '😢', '😺', '🧑', '👍', '👩‍💻', '🐶', '🌿', '🍎'].map((e, i) => `<div style="flex:1;height:36px;border-radius:18px;display:flex;align-items:center;justify-content:center;font-size:19px;${i === 3 ? 'background:rgba(30,158,104,.18)' : ''}">${e}</div>`).join('')}</div>
      <div style="display:flex;justify-content:space-between;padding:10px 20px 2px">${tones.map((c, i) => `<div style="width:30px;height:30px;border-radius:15px;background:${c};border:3px solid ${i === 4 ? '#1E9E68' : 'transparent'}"></div>`).join('')}</div>
      <div style="display:flex;flex-wrap:wrap;padding:6px">${rows.map((e, i) => `<div style="width:12.5%;height:44px;border-radius:22px;display:flex;align-items:center;justify-content:center;font-size:26px;${i === 0 ? 'background:rgba(30,158,104,.18)' : ''}">${e}</div>`).join('')}</div></div>
    <div class="hdr">Colour</div>
    <div class="card"><div style="display:flex;padding:14px 8px">${['#FF9500', '#3478F6', '#FF2D55', '#AF52DE', '#34C759', '#FFCC00', '#5AC8FA', '#8E8E93'].map((c, i) => `<div style="flex:1;display:flex;justify-content:center"><div style="width:30px;height:30px;border-radius:15px;background:${c};display:flex;align-items:center;justify-content:center">${i === 0 ? I.check() : ''}</div></div>`).join('')}</div></div>`);
  },

  notifications: () => {
    const notif = (title, body, when, extra = '') => `<div style="margin:0 12px 10px;background:rgba(255,255,255,.72);backdrop-filter:blur(30px);border-radius:24px;padding:14px;display:flex;gap:12px;color:#000"><img src="file://${ICON_FILE}" style="width:42px;height:42px;border-radius:10px;flex:none"><div style="flex:1"><div style="display:flex;justify-content:space-between"><b style="font-size:15px">${title}</b><span style="font-size:13px;opacity:.55">${when}</span></div><div style="font-size:15px;line-height:1.25;margin-top:1px">${body}</div>${extra}</div></div>`;
    return wrap(`<div style="position:absolute;inset:0;background:radial-gradient(120% 80% at 80% 10%,#2FB67C 0%,#0E5E43 45%,#06241B 100%)"></div>
      <div style="position:relative;color:#fff;text-align:center;padding-top:96px"><div style="font-size:19px;font-weight:600;opacity:.9">Friday 11 December</div><div style="font-size:92px;font-weight:600;letter-spacing:-1px;line-height:1.05">9:41</div></div>
      <div style="position:absolute;left:0;right:0;top:300px">
        ${notif('Ada went shopping · 6 items · €42.30', 'Whole milk, free-range eggs, avocados and 3 more', '10:42')}
        ${notif('Restock reminder', 'Whole milk. Usually bought weekly, last bought 11 days ago.', '9:00', '<div style="margin-top:10px;height:36px;border-radius:12px;background:rgba(0,0,0,.08);display:flex;align-items:center;justify-content:center;font-weight:600;font-size:15px;color:#0E7A52">Add to list</div>')}
        ${notif('Kofi joined The Mensah home', 'Your household now has 4 members.', 'Yesterday')}
      </div>
      <div style="position:absolute;bottom:46px;left:44px;width:50px;height:50px;border-radius:25px;background:rgba(0,0,0,.35)"></div><div style="position:absolute;bottom:46px;right:44px;width:50px;height:50px;border-radius:25px;background:rgba(0,0,0,.35)"></div><div class="home" style="background:#fff"></div>`);
  },
};

module.exports = { css, screens, ICON_FILE, XMAS_ICON_FILE, person, av, I };
