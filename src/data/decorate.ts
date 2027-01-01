// 화면 꾸미기 완성 파일(바탕화면 PNG, 바탕화면 만들기·위젯·시작 페이지 HTML)과 화면 문구.
import type { Lang } from '../i18n';

type L<T = string> = Record<Lang, T>;

// ───────────── 바탕화면 ─────────────
export interface Palette {
  id: 'mint' | 'sunset' | 'night';
  name: L;
  from: string;
  to: string;
  blob1: string;
  blob2: string;
}

export const PALETTES: Palette[] = [
  { id: 'mint', name: { ko: '민트 숲', en: 'Mint forest' }, from: '#0f766e', to: '#073b38', blob1: '#5eead4', blob2: '#fcd34d' },
  { id: 'sunset', name: { ko: '노을', en: 'Sunset' }, from: '#f97316', to: '#7c2d12', blob1: '#fde68a', blob2: '#fb7185' },
  { id: 'night', name: { ko: '밤하늘', en: 'Night sky' }, from: '#1e1b4b', to: '#020617', blob1: '#818cf8', blob2: '#38bdf8' },
];

export const WALLPAPER_SIZES = {
  desktop: { w: 1920, h: 1080 },
  phone: { w: 1080, h: 2340 },
  /** 화면 미리 보기용 작은 그림 (내려받기 목록에는 넣지 않는다) */
  thumb: { w: 640, h: 360 },
} as const;
export type WallpaperKind = keyof typeof WALLPAPER_SIZES;

/** 도형만으로 그린 바탕화면 SVG (글자 없음 → 폰트 없이도 같은 결과). */
export function wallpaperSvg(p: Palette, w: number, h: number): string {
  const m = Math.min(w, h);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.from}"/><stop offset="1" stop-color="${p.to}"/></linearGradient>
<filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${Math.round(m * 0.09)}"/></filter>
<pattern id="d" width="48" height="48" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#fff" fill-opacity=".14"/></pattern>
</defs>
<rect width="${w}" height="${h}" fill="url(#g)"/>
<circle cx="${Math.round(w * 0.78)}" cy="${Math.round(h * 0.22)}" r="${Math.round(m * 0.34)}" fill="${p.blob1}" fill-opacity=".55" filter="url(#b)"/>
<circle cx="${Math.round(w * 0.2)}" cy="${Math.round(h * 0.82)}" r="${Math.round(m * 0.3)}" fill="${p.blob2}" fill-opacity=".4" filter="url(#b)"/>
<rect width="${w}" height="${h}" fill="url(#d)"/>
</svg>`;
}

// ───────────── HTML 완성 파일 ─────────────
// 내려받아 브라우저에서 여는 단독 파일이라 사이트 페이지처럼 색인하지 않는다(noindex).
// 파일마다 다른 설명을 두어 빈 설명·중복 설명이 생기지 않게 한다.
const HEAD = (title: string, description: string) =>
  `<!doctype html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><meta name="description" content="${description}"><meta name="robots" content="noindex, follow">`;

/** 오늘 위젯: 시계·날짜·D-day·할 일 3개(이 브라우저에만 저장). */
export const TODAY_WIDGET_HTML = `${HEAD('Today widget', '브라우저에서 여는 오늘 위젯 HTML 파일 — 시계·날짜·D-day·할 일 3개를 이 브라우저에만 저장합니다.')}
<style>
:root{--bg:#0f1b22;--card:#16262e;--fg:#e8f3f1;--accent:#5eead4}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:var(--bg);color:var(--fg);font-family:system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}
.w{width:min(92vw,380px);padding:24px;border-radius:24px;background:var(--card)}
#time{font-size:3.4rem;font-weight:800;letter-spacing:-.02em;line-height:1.1}
#date{margin-top:4px;opacity:.8}
#dday{margin:16px 0;padding:10px 14px;border-radius:14px;background:rgba(94,234,212,.14);color:var(--accent);font-weight:700}
ul{list-style:none;margin:0;padding:0}
li{display:flex;gap:10px;align-items:center;padding:8px 0}
li input[type=text]{flex:1;min-width:0;background:transparent;border:0;border-bottom:1px solid #ffffff2b;color:inherit;font:inherit;padding:4px 0}
li input[type=text]:focus{outline:2px solid var(--accent);outline-offset:2px}
li input.done{text-decoration:line-through;opacity:.55}
input[type=checkbox]{width:20px;height:20px;accent-color:var(--accent)}
</style></head><body>
<main class="w">
<div id="time" aria-live="off"></div><div id="date"></div>
<div id="dday" hidden></div>
<ul id="todo"></ul>
</main>
<script>
// ===== 여기만 바꾸면 돼요 / Edit only this block =====
const SETTINGS = {
  ddayName: '',      // 예: '여행' / e.g. 'Trip'
  ddayDate: '',      // 예: '2027-01-15' (비우면 숨김 / leave empty to hide)
  todoCount: 3,      // 할 일 칸 수 / number of to-do rows
};
// ===================================================
const ko = (navigator.language || '').startsWith('ko');
const $ = (id) => document.getElementById(id);
const pad = (n) => String(n).padStart(2, '0');
function tick() {
  const d = new Date();
  $('time').textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
  $('date').textContent = d.toLocaleDateString(ko ? 'ko-KR' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  if (SETTINGS.ddayDate) {
    const t = new Date(SETTINGS.ddayDate + 'T00:00:00');
    const days = Math.round((t - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000);
    const label = days === 0 ? 'D-Day' : days > 0 ? 'D-' + days : 'D+' + -days;
    $('dday').hidden = Number.isNaN(days);
    $('dday').textContent = (SETTINGS.ddayName ? SETTINGS.ddayName + ' · ' : '') + label;
  }
}
tick(); setInterval(tick, 20000);
const KEY = 'today-widget-v1';
let saved = [];
try { saved = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { saved = []; }
function persist() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} }
for (let i = 0; i < SETTINGS.todoCount; i++) {
  const item = saved[i] || { text: '', done: false };
  saved[i] = item;
  const li = document.createElement('li');
  const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = item.done; cb.setAttribute('aria-label', (ko ? '완료 ' : 'Done ') + (i + 1));
  const tx = document.createElement('input'); tx.type = 'text'; tx.value = item.text; tx.maxLength = 80; tx.placeholder = ko ? '할 일 ' + (i + 1) : 'To-do ' + (i + 1);
  tx.setAttribute('aria-label', tx.placeholder);
  const paint = () => tx.classList.toggle('done', cb.checked);
  cb.onchange = () => { item.done = cb.checked; paint(); persist(); };
  tx.oninput = () => { item.text = tx.value; persist(); };
  paint(); li.append(cb, tx); $('todo').append(li);
}
</script></body></html>
`;

/** 시작 페이지: 인사말·검색창·바로가기. */
export const START_PAGE_HTML = `${HEAD('Start page', '브라우저 시작 페이지로 쓰는 HTML 파일 — 인사말·검색창·바로가기를 파일 맨 위 설정에서 바꿀 수 있습니다.')}
<style>
:root{--bg:#effaf7;--fg:#073b38;--accent:#0f766e}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;grid-template-columns:minmax(0,560px);justify-content:center;align-content:center;padding:24px;background:var(--bg);color:var(--fg);font-family:system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}
main{width:100%;text-align:center}
h1{margin:0;font-size:clamp(1.6rem,6vw,2.4rem)}
#clock{margin:6px 0 20px;opacity:.7}
form{display:flex;gap:8px}
input[type=search]{flex:1;min-width:0;min-height:48px;padding:0 16px;border:2px solid #cfe9e3;border-radius:999px;font:inherit}
button{min-height:48px;padding:0 20px;border:0;border-radius:999px;background:var(--accent);color:#fff;font:inherit;font-weight:700;cursor:pointer}
nav{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin-top:24px}
nav a{display:flex;align-items:center;justify-content:center;min-height:48px;padding:8px;border-radius:14px;background:#fff;color:var(--fg);font-weight:700;text-decoration:none;box-shadow:0 1px 3px #0001}
nav a:hover{outline:2px solid var(--accent)}
</style></head><body>
<main>
<h1 id="hello"></h1><div id="clock"></div>
<form id="f"><input id="q" type="search" autocomplete="off"><button id="go" type="submit"></button></form>
<nav id="links"></nav>
</main>
<script>
// ===== 여기만 바꾸면 돼요 / Edit only this block =====
const NAME = '';   // 내 이름(비우면 인사만) / your name (leave empty for a plain greeting)
const SEARCH_URL = 'https://www.google.com/search?q=';   // 검색 주소 / search engine address
const LINKS = [    // 바로가기: [이름, 주소] / quick links: [label, address]
  ['Mail', 'https://mail.google.com'],
  ['Calendar', 'https://calendar.google.com'],
  ['Drive', 'https://drive.google.com'],
  ['Maps', 'https://maps.google.com'],
];
// ===================================================
const ko = (navigator.language || '').startsWith('ko');
const h = new Date().getHours();
const greet = ko ? (h < 6 ? '늦은 밤이에요' : h < 12 ? '좋은 아침이에요' : h < 18 ? '좋은 오후예요' : '좋은 저녁이에요')
                 : (h < 6 ? 'Up late?' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');
document.getElementById('hello').textContent = greet + (NAME ? ', ' + NAME : '');
document.getElementById('clock').textContent = new Date().toLocaleDateString(ko ? 'ko-KR' : 'en-US', { month: 'long', day: 'numeric', weekday: 'long' });
document.getElementById('q').placeholder = ko ? '검색어를 입력하세요' : 'Search the web';
document.getElementById('q').setAttribute('aria-label', document.getElementById('q').placeholder);
document.getElementById('go').textContent = ko ? '검색' : 'Search';
document.getElementById('f').onsubmit = (e) => { e.preventDefault(); const q = document.getElementById('q').value.trim(); if (q) location.href = SEARCH_URL + encodeURIComponent(q); };
for (const [label, url] of LINKS) { const a = document.createElement('a'); a.textContent = label; a.href = url; a.rel = 'noopener'; document.getElementById('links').append(a); }
</script></body></html>
`;

/** 바탕화면 만들기: 색·무늬·크기를 고르고 PNG 로 저장. */
export const WALLPAPER_MAKER_HTML = `${HEAD('Wallpaper maker', '바탕화면 색을 골라 데스크톱·휴대폰용 배경 PNG를 만드는 HTML 파일 — 입력값은 서버로 전송되지 않습니다.')}
<style>
*{box-sizing:border-box}
body{margin:0;padding:20px;font-family:system-ui,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;color:#16212a}
main{max-width:720px;margin:auto}
.row{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin:12px 0}
label{display:flex;gap:6px;align-items:center;font-weight:600}
input[type=color]{width:48px;height:40px;border:1px solid #cbd5d9;border-radius:8px;padding:2px}
select,button{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid #cbd5d9;font:inherit;background:#fff}
button{background:#0f766e;color:#fff;border:0;font-weight:700;cursor:pointer}
canvas{width:100%;height:auto;border-radius:14px;border:1px solid #dbe4e8;background:#eee}
</style></head><body>
<main>
<h1 id="title"></h1>
<div class="row">
<label><span id="l1"></span><input id="c1" type="color" value="#0f766e"></label>
<label><span id="l2"></span><input id="c2" type="color" value="#073b38"></label>
<label><span id="l3"></span><select id="pat"><option value="dots"></option><option value="rings"></option><option value="none"></option></select></label>
<label><span id="l4"></span><select id="size"><option value="1920x1080"></option><option value="1080x2340"></option></select></label>
<button id="dl" type="button"></button>
</div>
<canvas id="cv"></canvas>
</main>
<script>
// ===== 여기만 바꾸면 돼요 / Edit only this block =====
const DEFAULTS = { c1: '#0f766e', c2: '#073b38', pattern: 'dots', size: '1920x1080' };
// ===================================================
const ko = (navigator.language || '').startsWith('ko');
const T = ko ? { title: '바탕화면 만들기', l1: '색 1', l2: '색 2', l3: '무늬', l4: '크기', dl: 'PNG로 저장', dots: '점', rings: '동그라미', none: '없음', d: '컴퓨터 1920×1080', p: '폰 1080×2340' }
             : { title: 'Wallpaper maker', l1: 'Color 1', l2: 'Color 2', l3: 'Pattern', l4: 'Size', dl: 'Save as PNG', dots: 'Dots', rings: 'Rings', none: 'None', d: 'Desktop 1920×1080', p: 'Phone 1080×2340' };
const $ = (id) => document.getElementById(id);
$('title').textContent = T.title; $('l1').textContent = T.l1; $('l2').textContent = T.l2; $('l3').textContent = T.l3; $('l4').textContent = T.l4; $('dl').textContent = T.dl;
[...$('pat').options].forEach((o) => (o.textContent = T[o.value]));
[...$('size').options].forEach((o, i) => (o.textContent = i ? T.p : T.d));
$('c1').value = DEFAULTS.c1; $('c2').value = DEFAULTS.c2; $('pat').value = DEFAULTS.pattern; $('size').value = DEFAULTS.size;
function draw() {
  const [w, h] = $('size').value.split('x').map(Number);
  const cv = $('cv'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  const grad = g.createLinearGradient(0, 0, w, h); grad.addColorStop(0, $('c1').value); grad.addColorStop(1, $('c2').value);
  g.fillStyle = grad; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.14)'; g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 3;
  if ($('pat').value === 'dots') for (let x = 0; x < w; x += 48) for (let y = 0; y < h; y += 48) { g.beginPath(); g.arc(x + 2, y + 2, 1.6, 0, 7); g.fill(); }
  if ($('pat').value === 'rings') for (let r = 120; r < Math.max(w, h) * 1.2; r += 120) { g.beginPath(); g.arc(w * 0.8, h * 0.2, r, 0, 7); g.stroke(); }
}
['c1', 'c2', 'pat', 'size'].forEach((id) => $(id).addEventListener('input', draw));
$('dl').onclick = () => { const a = document.createElement('a'); a.download = 'wallpaper-' + $('size').value + '.png'; a.href = $('cv').toDataURL('image/png'); a.click(); };
draw();
</script></body></html>
`;

// ───────────── 화면 문구 ─────────────
export interface DecorateItem {
  id: 'wallpaper' | 'widget' | 'startpage';
  icon: string;
  title: L;
  summary: L;
  /** 이 파일로 할 수 있는 일 (3줄) */
  uses: L<string[]>;
  /** 적용 방법 단계 */
  steps: L<string[]>;
  /** 적용 프롬프트에서 바꾸고 싶은 점 예시 */
  wish: L;
  goal: L;
  payloadLabel: L;
  caution: L;
}

export const DECORATE_ITEMS: DecorateItem[] = [
  {
    id: 'wallpaper',
    icon: '🖼️',
    title: { ko: '바탕화면·폰 배경 팩', en: 'Wallpaper pack for desktop and phone' },
    summary: {
      ko: '민트·노을·밤하늘 세 가지 분위기를 컴퓨터(1920×1080)와 폰(1080×2340) 크기로 준비했어요. 내 색으로 직접 만들 수 있는 “바탕화면 만들기” 파일도 들어 있어요.',
      en: 'Three moods (mint, sunset, night) in desktop (1920×1080) and phone (1080×2340) sizes, plus a “wallpaper maker” file to build your own colors.',
    },
    uses: {
      ko: ['PNG 파일을 받아 바로 바탕화면으로 설정', '“바탕화면 만들기” HTML을 열어 색·무늬·크기를 고르고 PNG로 저장', '마음에 안 들면 아래 적용 프롬프트로 AI에게 색·무늬를 바꿔 달라고 요청'],
      en: ['Download a PNG and set it as your wallpaper right away', 'Open the “wallpaper maker” HTML, pick colors, pattern and size, and save a PNG', 'Not quite right? Use the apply prompt below to ask your AI for new colors or patterns'],
    },
    steps: {
      ko: ['원하는 분위기의 PNG를 내려받으세요.', 'PC: 파일을 마우스 오른쪽으로 눌러 “바탕 화면으로 설정”(Windows) 또는 시스템 설정의 배경화면에서 추가(Mac)하세요.', '폰: 사진 앱에서 파일을 열고 “배경화면으로 설정”을 고르세요. 메뉴 이름은 기기마다 달라요.', '내 색으로 만들고 싶다면 “바탕화면 만들기”를 브라우저로 열어 저장하세요.'],
      en: ['Download the PNG in the mood you like.', 'PC: right-click the file and choose “Set as desktop background” (Windows), or add it under Wallpaper in System Settings (Mac).', 'Phone: open the file in your photos app and choose “Set as wallpaper”. Menu names differ by device.', 'To use your own colors, open “wallpaper maker” in a browser and save.'],
    },
    wish: { ko: '예: 파란색 계열로 바꾸고, 점 무늬 대신 물결 무늬를 넣어 줘', en: 'e.g. Switch to blue tones and use waves instead of dots' },
    goal: { ko: '내 취향에 맞는 바탕화면 만들기 파일 고치기', en: 'Customize the wallpaper maker file to my taste' },
    payloadLabel: { ko: '바탕화면 만들기 파일', en: 'Wallpaper maker file' },
    caution: { ko: '폰·PC마다 해상도가 달라요. 잘리면 다른 크기로 다시 저장해 보세요.', en: 'Screens differ in resolution. If it gets cropped, save another size.' },
  },
  {
    id: 'widget',
    icon: '🕒',
    title: { ko: '오늘 위젯 (시계·날짜·D-day·할 일)', en: 'Today widget (clock, date, countdown, to-dos)' },
    summary: {
      ko: '브라우저에서 열면 보이는 작은 카드예요. 시계와 날짜, 원하는 날까지 남은 일수, 할 일 3개를 보여 줘요. 할 일은 이 기기의 브라우저에만 저장돼요.',
      en: 'A small card that opens in your browser: clock, date, days left until a date you choose, and three to-dos. To-dos are saved only in this browser.',
    },
    uses: {
      ko: ['PC: 파일을 더블클릭해 열고, 창을 한쪽에 두거나 즐겨찾기에 추가', '폰: 파일을 폰 브라우저에서 열고 “홈 화면에 추가”(가능한 브라우저에서)', '“D-day 이름”과 날짜는 파일 맨 위 설정만 고치면 돼요'],
      en: ['PC: double-click to open, keep the window to one side or bookmark it', 'Phone: open it in your phone browser and “Add to Home screen” (where supported)', 'Edit only the settings block at the top for the countdown name and date'],
    },
    steps: {
      ko: ['“오늘 위젯” HTML을 내려받아 폴더에 저장하세요.', '더블클릭해서 브라우저로 열어 보세요.', 'D-day를 쓰려면 파일을 메모장으로 열어 맨 위 SETTINGS의 ddayName, ddayDate를 채우고 저장하세요.', '더 바꾸고 싶으면 아래 적용 프롬프트를 복사해 내 AI에게 붙여넣으세요.'],
      en: ['Download the “Today widget” HTML and save it in a folder.', 'Double-click to open it in your browser.', 'For a countdown, open the file in a text editor, fill ddayName and ddayDate in SETTINGS at the top, and save.', 'For more changes, copy the apply prompt below and paste it into your AI.'],
    },
    wish: { ko: '예: 글자를 크게, 배경을 밝은 베이지색으로, 할 일을 5개로 늘려 줘', en: 'e.g. Bigger text, a light beige background, and five to-dos' },
    goal: { ko: '오늘 위젯 파일을 내 취향에 맞게 바꾸기', en: 'Customize the Today widget file to my taste' },
    payloadLabel: { ko: '오늘 위젯 파일', en: 'Today widget file' },
    caution: { ko: '브라우저 데이터를 지우면 할 일이 사라져요. 중요한 일정은 다른 곳에도 적어 두세요.', en: 'Clearing browser data erases the to-dos. Keep important plans somewhere else too.' },
  },
  {
    id: 'startpage',
    icon: '🏠',
    title: { ko: '시작 페이지 (인사말·검색·바로가기)', en: 'Start page (greeting, search, quick links)' },
    summary: {
      ko: '브라우저를 열면 처음 보이게 할 수 있는 화면이에요. 시간대에 맞는 인사말, 검색창, 자주 가는 사이트 바로가기를 담았어요.',
      en: 'A page you can make your browser open first: a time-of-day greeting, a search box and shortcuts to the sites you visit most.',
    },
    uses: {
      ko: ['브라우저의 “시작 페이지(홈페이지)”로 지정해 열 때마다 보기', '이름과 바로가기 사이트는 파일 맨 위 설정에서 바꾸기', '검색 엔진 주소도 설정에서 다른 곳으로 바꿀 수 있어요'],
      en: ['Set it as your browser’s home page so it shows each time', 'Change your name and shortcut sites in the settings block at the top', 'The search engine address can be changed there too'],
    },
    steps: {
      ko: ['“시작 페이지” HTML을 내려받아 오래 둘 폴더에 저장하세요.', '브라우저 설정의 시작 그룹/홈페이지 항목에서 이 파일 주소를 입력하세요. 파일을 브라우저로 끌어다 놓으면 주소창에 주소가 나와요.', '맨 위 NAME과 LINKS를 내 것으로 바꾸고 저장하세요.', '디자인을 바꾸고 싶으면 아래 적용 프롬프트를 쓰세요.'],
      en: ['Download the “Start page” HTML and save it in a folder you will keep.', 'In your browser settings, find the startup or home page option and enter this file’s address. Drag the file into the browser to see the address.', 'Replace NAME and LINKS at the top with yours and save.', 'To change the design, use the apply prompt below.'],
    },
    wish: { ko: '예: 어두운 테마로 바꾸고, 바로가기를 8개로 늘리고, 인사말에 오늘 날짜를 크게 보여 줘', en: 'e.g. A dark theme, eight shortcuts, and today’s date shown large in the greeting' },
    goal: { ko: '시작 페이지 파일을 내 취향에 맞게 바꾸기', en: 'Customize the start page file to my taste' },
    payloadLabel: { ko: '시작 페이지 파일', en: 'Start page file' },
    caution: { ko: '검색창은 입력한 검색어를 검색 사이트로 보내요. 이 파일 자체는 다른 데이터를 보내지 않아요.', en: 'The search box sends what you type to your search site. The file itself sends nothing else.' },
  },
];

export const HTML_FILES: Record<'wallpaper' | 'widget' | 'startpage', string> = {
  wallpaper: WALLPAPER_MAKER_HTML,
  widget: TODAY_WIDGET_HTML,
  startpage: START_PAGE_HTML,
};

/** 다운로드 파일 이름 (public 경로 /downloads/<이름>). */
export const HTML_FILE_NAMES: Record<'wallpaper' | 'widget' | 'startpage', string> = {
  wallpaper: 'wallpaper-maker.html',
  widget: 'today-widget.html',
  startpage: 'start-page.html',
};

export function wallpaperFileName(p: Palette, kind: WallpaperKind): string {
  return `wallpaper-${p.id}-${kind}.png`;
}
