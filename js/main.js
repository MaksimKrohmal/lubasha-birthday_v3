/* ═══════════════════════════════════════════════════════
   ЛЮБА · 29.05.2026 — main.js
   ═══════════════════════════════════════════════════════ */

/* ── UTILS ── */
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => Math.random() * (b - a) + a;
function plural(n, one, few, many) {
  const a = Math.abs(n) % 100, m = a % 10;
  if (a > 10 && a < 20) return many;
  if (m === 1) return one;
  if (m >= 2 && m <= 4) return few;
  return many;
}

/* ── AUDIO ── */
const mainAudio = new Audio('audio/main-bg.mp3');
const quizAudio = new Audio('audio/quiz-bg.mp3');
mainAudio.loop = true; mainAudio.volume = 0.3;
quizAudio.loop = true; quizAudio.volume = 0.38;
let audioPlaying = false;
const audioBtn = $('audio-btn');

function setAudioState(playing) {
  audioPlaying = playing;
  audioBtn?.classList.toggle('playing', playing);
}
audioBtn?.addEventListener('click', () => {
  if (audioPlaying) { mainAudio.pause(); quizAudio.pause(); setAudioState(false); }
  else { mainAudio.play().catch(() => {}); setAudioState(true); }
});

/* ── OPENING SCREEN ── */
const opening = $('act-opening');
const mainEl  = $('main');
const openBtn = $('open-btn');

function launch() {
  opening.classList.add('gone');
  mainEl.classList.add('visible');
  mainAudio.play().catch(() => {});
  setAudioState(true);
  launchConfetti(4000);
  initReveal();
  initHeroSlider();
  initCounter();
  initTimeline();
  initStarMap();
}
openBtn?.addEventListener('click', launch);
opening?.addEventListener('click', e => { if (e.target === opening) launch(); });

/* ── HERO SLIDER ── */
function initHeroSlider() {
  const slides = $$('.hero-slide');
  let cur = 0;
  function next() {
    slides[cur].classList.remove('active');
    cur = (cur + 1) % slides.length;
    slides[cur].classList.add('active');
  }
  if (slides.length > 1) setInterval(next, 8000);
}

/* ── SCROLL REVEAL ── */
function initReveal() {
  const els = $$('.reveal');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } });
  }, { threshold: 0.1 });
  els.forEach(el => io.observe(el));
}

/* ── COUNTER ── */
const pf = {
  years:  n => plural(n, 'год', 'года', 'лет'),
  months: n => plural(n, 'месяц', 'месяца', 'месяцев'),
  days:   n => plural(n, 'день', 'дня', 'дней'),
  hours:  n => plural(n, 'час', 'часа', 'часов'),
  mins:   n => plural(n, 'минута', 'минуты', 'минут'),
  secs:   n => plural(n, 'секунда', 'секунды', 'секунд'),
};

function getAge() {
  const b = new Date(1989, 4, 29, 13, 30, 0);
  const diff = Date.now() - b.getTime();
  const ts = Math.floor(diff / 1000), tm = Math.floor(ts / 60),
        th = Math.floor(tm / 60),    td = Math.floor(th / 24);
  return {
    years:  Math.floor(td / 365.25),
    months: Math.floor((td % 365.25) / 30.44),
    days:   Math.floor((td % 365.25) % 30.44),
    hours:  th % 24, mins: tm % 60, secs: ts % 60,
  };
}

function initCounter() {
  const cEls = { years:$('cnt-years'),months:$('cnt-months'),days:$('cnt-days'),hours:$('cnt-hours'),mins:$('cnt-mins'),secs:$('cnt-secs') };
  const lEls = { years:$('lbl-years'),months:$('lbl-months'),days:$('lbl-days'),hours:$('lbl-hours'),mins:$('lbl-mins'),secs:$('lbl-secs') };
  const pad  = n => String(n).padStart(2, '0');
  let animated = false;

  function animSlot(el, lbl, key, from, to, dur) {
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / dur, 1);
      const ease = 1 - Math.pow(1 - t, 4);
      const val = Math.round(from + (to - from) * ease);
      if (el) el.textContent = key === 'years' ? String(val) : pad(val);
      if (lbl) lbl.textContent = pf[key](val);
      if (t < 1) requestAnimationFrame(tick);
      else { if (el) el.textContent = key==='years' ? String(to) : pad(to); if (lbl) lbl.textContent = pf[key](to); }
    }
    requestAnimationFrame(tick);
  }

  function startAnim() {
    if (animated) return; animated = true;
    const v = getAge();
    animSlot(cEls.years,  lEls.years,  'years',  0, v.years,  1400);
    animSlot(cEls.months, lEls.months, 'months', 0, v.months, 1200);
    animSlot(cEls.days,   lEls.days,   'days',   0, v.days,   1000);
    animSlot(cEls.hours,  lEls.hours,  'hours',  0, v.hours,   800);
    animSlot(cEls.mins,   lEls.mins,   'mins',   0, v.mins,    600);
    animSlot(cEls.secs,   lEls.secs,   'secs',   0, v.secs,    400);
  }

  function updateLive() {
    if (!animated) return;
    const v = getAge();
    if (cEls.years)  { cEls.years.textContent  = v.years;      if (lEls.years)  lEls.years.textContent  = pf.years(v.years); }
    if (cEls.months) { cEls.months.textContent = pad(v.months); if (lEls.months) lEls.months.textContent = pf.months(v.months); }
    if (cEls.days)   { cEls.days.textContent   = pad(v.days);   if (lEls.days)   lEls.days.textContent   = pf.days(v.days); }
    if (cEls.hours)  { cEls.hours.textContent  = pad(v.hours);  if (lEls.hours)  lEls.hours.textContent  = pf.hours(v.hours); }
    if (cEls.mins)   { cEls.mins.textContent   = pad(v.mins);   if (lEls.mins)   lEls.mins.textContent   = pf.mins(v.mins); }
    if (cEls.secs)   { cEls.secs.textContent   = pad(v.secs);   if (lEls.secs)   lEls.secs.textContent   = pf.secs(v.secs); }
  }
  setInterval(updateLive, 1000);

  const grid = $('counter-grid');
  if (grid) {
    const io = new IntersectionObserver(e => { if (e[0].isIntersecting) { startAnim(); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(grid);
  }
}

/* ── TYPEWRITER LETTER ── */
const letterParagraphs = [
  'Зайка, ты сейчас далеко — в солнечной Валенсии, и между нами километры, моря и пара часовых поясов.',
  'Сегодня тебе исполняется 37. Но для меня ты всё та же родная, удивительная девочка, которая искренне верит в чудеса. Моя невероятная трудяжка — способная опоздать на самолёт, но ни за что не бросить недоделанную работу.',
  'Мне нравится в тебе всё. Даже то, что иногда бесит до потери речи. Особенно то, что бесит.',
  'Знаешь, что самое странное? Каждый день я обнаруживаю в тебе что-то новое. Это либо магия, либо ты бесконечна. Наверное, и то и другое.',
  'С днём рождения, мой самый важный человек. Жду. Скучаю. Люблю — безмерно.',
];

async function startTypewriter() {
  const ids = ['letter-p1','letter-p2','letter-p3','letter-p4','letter-p5'];
  for (let i = 0; i < letterParagraphs.length; i++) {
    const el = $(ids[i]); if (!el) continue;
    el.style.display = '';
    const tw = el.querySelector('.tw-text');
    const cur = el.querySelector('.tw-cursor');
    if (!tw) continue;
    if (cur) cur.style.display = 'inline';
    for (const ch of letterParagraphs[i]) {
      tw.textContent += ch;
      await sleep(rand(14, 28));
    }
    await sleep(600);
    if (cur && i < letterParagraphs.length - 1) cur.style.display = 'none';
  }
  await sleep(700);
  const sig = $('letter-sig');
  if (sig) sig.classList.add('on');
}

const letterSec = $('letter');
if (letterSec) {
  let started = false;
  const io = new IntersectionObserver(e => {
    if (e[0].isIntersecting && !started) { started = true; startTypewriter(); io.disconnect(); }
  }, { threshold: 0.25 });
  io.observe(letterSec);
}

/* ── TIMELINE LINE ── */
function initTimeline() {
  const fill = $('tl-fill');
  const sec  = $('timeline');
  if (!fill || !sec) return;
  window.addEventListener('scroll', () => {
    const r = sec.getBoundingClientRect();
    const scrolled = Math.max(0, window.innerHeight - r.top);
    fill.style.height = Math.min(100, (scrolled / (r.height + window.innerHeight)) * 180) + '%';
  }, { passive: true });
}

/* ── STAR MAP GALLERY ── */
const STARS = [
  { img:'photos/gallery-1.jpg',  cap:'Кофе + море', x:18, y:28 },
  { img:'photos/gallery-2.jpg',  cap:'Момент покоя', x:35, y:55 },
  { img:'photos/gallery-3.jpg',  cap:'Львов', x:52, y:22 },
  { img:'photos/gallery-4.jpg',  cap:'Зима не остановит', x:65, y:48 },
  { img:'photos/gallery-5.jpg',  cap:'Когда дарят цветы', x:78, y:18 },
  { img:'photos/gallery-6.jpg',  cap:'37 — это уровень', x:25, y:72 },
  { img:'photos/gallery-7.jpg',  cap:'Красивая', x:44, y:38 },
  { img:'photos/gallery-8.jpg',  cap:'В своей стихии', x:60, y:65 },
  { img:'photos/gallery-9.jpg',  cap:'Только я знаю', x:72, y:78 },
  { img:'photos/gallery-10.jpg', cap:'Непредсказуемая', x:15, y:45 },
  { img:'photos/gallery-11.jpg', cap:'Она и не знает', x:84, y:35 },
  { img:'photos/gallery-12.jpg', cap:'За это я влюбился', x:38, y:80 },
  { img:'photos/gallery-13.jpg', cap:'Улыбка на весь мир', x:55, y:90 },
  { img:'photos/gallery-14.jpg', cap:'Лучший вид', x:80, y:60 },
  { img:'photos/gallery-15.jpg', cap:'С каждым годом лучше', x:90, y:82 },
];

/* background micro-stars for atmosphere */
const BG_STARS = Array.from({length: 120}, () => ({
  x: rand(0, 100), y: rand(0, 100),
  r: rand(.5, 2.2), op: rand(.06, .22),
}));

function initStarMap() {
  const wrap  = $('star-field-wrap');
  const field = $('star-field');
  const cvs   = $('star-canvas');
  if (!wrap || !field || !cvs) return;

  /* draw bg stars + constellation lines on canvas */
  const ctx = cvs.getContext('2d');
  function resizeCvs() { cvs.width = wrap.offsetWidth; cvs.height = wrap.offsetHeight; drawCvs(); }
  function drawCvs() {
    const W = cvs.width, H = cvs.height;
    ctx.clearRect(0, 0, W, H);
    /* bg stars */
    BG_STARS.forEach(s => {
      ctx.beginPath();
      ctx.arc(s.x / 100 * W, s.y / 100 * H, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(242,236,224,${s.op})`;
      ctx.fill();
    });
    /* constellation lines between photo-stars */
    ctx.strokeStyle = 'rgba(184,115,51,0.07)';
    ctx.lineWidth = 1;
    const pairs = [[0,6],[6,2],[2,7],[7,3],[3,4],[4,10],[10,5],[5,0],[1,6],[8,7],[9,5],[11,12],[12,13],[13,14]];
    pairs.forEach(([a,b]) => {
      const A = STARS[a], B = STARS[b];
      if (!A || !B) return;
      ctx.beginPath();
      ctx.moveTo(A.x / 100 * W, A.y / 100 * H);
      ctx.lineTo(B.x / 100 * W, B.y / 100 * H);
      ctx.stroke();
    });
  }
  resizeCvs();
  window.addEventListener('resize', resizeCvs, { passive: true });

  /* create star nodes */
  let openStar = null;
  STARS.forEach((s, i) => {
    const node = document.createElement('div');
    node.className = 'star';
    node.style.left = s.x + '%';
    node.style.top  = s.y + '%';
    node.innerHTML = `
      <div class="star-dot"></div>
      <div class="star-photo">
        <img src="${s.img}" alt="${s.cap}" loading="lazy" onerror="this.closest('.star').style.display='none'"/>
        <p class="star-photo-cap">${s.cap}</p>
      </div>`;
    node.querySelector('.star-dot').addEventListener('click', e => {
      e.stopPropagation();
      if (openStar && openStar !== node) openStar.classList.remove('open');
      node.classList.toggle('open');
      openStar = node.classList.contains('open') ? node : null;
    });
    field.appendChild(node);
  });

  /* drag pan */
  let isDragging = false, startX = 0, startY = 0;
  let panX = 0, panY = 0, velX = 0, velY = 0;
  const fieldW = field.offsetWidth, fieldH = field.offsetHeight;
  const wrapW  = () => wrap.offsetWidth,  wrapH  = () => wrap.offsetHeight;
  const clamp  = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function applyPan() {
    const mX = clamp(panX, -(fieldW - wrapW()) / 2, (fieldW - wrapW()) / 2);
    const mY = clamp(panY, -(fieldH - wrapH()) / 2, (fieldH - wrapH()) / 2);
    field.style.transform = `translate(${mX}px, ${mY}px)`;
  }

  wrap.addEventListener('mousedown', e => { isDragging = true; startX = e.clientX - panX; startY = e.clientY - panY; wrap.classList.add('dragging'); });
  window.addEventListener('mouseup',   () => { isDragging = false; wrap.classList.remove('dragging'); });
  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    velX = e.clientX - startX - panX; velY = e.clientY - startY - panY;
    panX = e.clientX - startX; panY = e.clientY - startY; applyPan();
  });
  wrap.addEventListener('touchstart', e => { const t = e.touches[0]; startX = t.clientX - panX; startY = t.clientY - panY; }, { passive:true });
  wrap.addEventListener('touchmove',  e => { const t = e.touches[0]; panX = t.clientX - startX; panY = t.clientY - startY; applyPan(); }, { passive:true });

  /* close on outside click */
  wrap.addEventListener('click', () => { if (openStar) { openStar.classList.remove('open'); openStar = null; } });
}

/* ── 37 REASONS ── */
const reasons = [
  {n:1,  text:'Потому что ты умеешь любить так глубоко и искренне, как никто другой на этой планете.'},
  {n:2,  text:'За твою упрямость — это невероятная сила, которая меняет реальность вокруг тебя.'},
  {n:3,  text:'За то, что твоё «потом-потом» в итоге всегда превращается в шедевр.'},
  {n:4,  text:'Потому что рядом с тобой не бывает серых будней.'},
  {n:5,  text:'За то, как загораются твои глаза, когда видишь охапку свежих цветов 🌹'},
  {n:6,  text:'Потому что твоя целеустремлённость восхищает меня каждый день.'},
  {n:7,  text:'Потому что ты способна превратить любое блюдо в кулинарный праздник.'},
  {n:8,  text:'За твою трогательную заботу, которую ты проявляешь даже в незаметных мелочах.'},
  {n:9,  text:'Потому что ты бываешь невероятно нежной и хрупкой.'},
  {n:10, text:'За то, с каким трепетом ты создавала нашу свадьбу — до последней искорки в декоре.'},
  {n:11, text:'За «всруся, но не покорюся» — лучший жизненный устав из всех возможных.'},
  {n:12, text:'Потому что рядом с тобой мир обретает яркие краски и глубокий смысл.'},
  {n:13, text:'За то, с каким удовольствием ты делаешь первый глоток утреннего кофе.'},
  {n:14, text:'Потому что ты умеешь искренне радоваться простым вещам.'},
  {n:15, text:'Потому что твои болградские корни подарили тебе этот уникальный колорит.'},
  {n:16, text:'Потому что даже когда вредничаешь — ты остаёшься моей самой любимой девочкой.'},
  {n:17, text:'За твой трудоголизм. Ты горишь своим делом так ярко, что авиация тихо отдыхает.'},
  {n:18, text:'Потому что ты создаёшь уют и тепло везде, где бы ни находилась.'},
  {n:19, text:'Потому что твоя улыбка — лучшее зрелище, которое я видел в своей жизни.'},
  {n:20, text:'Потому что мы прошли вместе 8 лет, а я влюбляюсь в тебя всё сильнее.'},
  {n:21, text:'За то, что ты выбрала меня. Это до сих пор кажется мне невероятной удачей.'},
  {n:22, text:'За твою стойкость — умение держать удар и оставаться королевой.'},
  {n:23, text:'Потому что ты — острое, солёное, пряное и безумно притягательное пламя.'},
  {n:24, text:'За то, что ты умеешь находить вазы, которые магически делают дом особенным.'},
  {n:25, text:'Потому что ты главная муза в моей жизни.'},
  {n:26, text:'Потому что твоя красота завораживает — и мне приятно осознавать, что ты моя.'},
  {n:27, text:'За редкие, но ценные моменты, когда ты полностью открываешь мне свою душу.'},
  {n:28, text:'Потому что «дом» для меня — это не стены, а твой голос.'},
  {n:29, text:'Потому что 29 мая — отныне и навсегда самый главный день в моём календаре.'},
  {n:30, text:'За твоё умение прощать меня — даже когда я не виноват.'},
  {n:31, text:'Потому что ты — абсолютный оригинал. В мире нет точной копии твоей души.'},
  {n:32, text:'Потому что благодаря тебе я стал намного лучше, сильнее и увереннее.'},
  {n:33, text:'За то, что ты никогда, ни при каких обстоятельствах, не опускаешь руки.'},
  {n:34, text:'Потому что даже за тысячи километров ты остаёшься моей родной Зайкой.'},
  {n:35, text:'Потому что слово «любовь» ассоциируется у меня исключительно с тобой.'},
  {n:36, text:'Потому что твои 37 лет — это лишь начало нашей новой главы.'},
  {n:37, text:'Потому что я люблю тебя. Без условий. Без причин. Просто за то, что ты есть. Навсегда. ❤'},
];

const rgrid = $('reasons-grid');
if (rgrid) {
  reasons.forEach(r => {
    const card = document.createElement('div');
    card.className = 'reason-card';
    card.innerHTML = `<div class="reason-inner">
      <div class="reason-face reason-front">
        <div class="reason-n">${r.n}</div>
        <span class="reason-hint">нажми</span>
      </div>
      <div class="reason-face reason-back">
        <p class="reason-text">${r.text}</p>
      </div>
    </div>`;
    card.addEventListener('click', () => {
      card.classList.toggle('flipped');
      if (card.classList.contains('flipped')) spawnPetals(card);
    });
    rgrid.appendChild(card);
  });
}

/* ── PETALS ── */
function spawnPetals(el) {
  const layer = $('petal-layer');
  if (!layer) return;
  const rect = el.getBoundingClientRect();
  for (let i = 0; i < 7; i++) {
    const p = document.createElement('span');
    p.textContent = ['🌹','🌸','✨','·'][Math.floor(Math.random()*4)];
    Object.assign(p.style, {
      position:'fixed', left: rect.left + rect.width/2 + 'px', top: rect.top + 'px',
      fontSize: (14 + Math.random()*12) + 'px', pointerEvents:'none',
      '--dx': (rand(-80,80)) + 'px', '--rot': rand(-360,360) + 'deg',
      animation:'petalFall .9s ease forwards',
      animationDelay: rand(0,.4) + 's',
    });
    layer.appendChild(p);
    setTimeout(() => p.remove(), 1400);
  }
}

/* ── QUIZ ── */
const quizData = [
  {q:'Сколько чашек кофе — это «нормально»?',opts:['Одна, я слежу за собой','Две — утром и после обеда','Сколько налито — столько и выпито'],correct:2,fb:'☕ Именно! Кофе не считают — его просто пьют.'},
  {q:'Ты заходишь в магазин «просто посмотреть». Что происходит?',opts:['Выхожу с тем, зачем пришла','Беру одну лишнюю мелочь','Выхожу с новой посудой, которая «была нужна»'],correct:2,fb:'🛍 Посуда сама себя не купит!'},
  {q:'До встречи 20 минут. Ты...',opts:['Уже на месте, жду','Выхожу прямо сейчас','Только крашусь — успею'],correct:2,fb:'💄 Опоздать красиво — тоже искусство!'},
  {q:'Еда должна быть:',opts:['Нежной и лёгкой','Сытной и домашней','Острой. Очень острой. Ещё острее.'],correct:2,fb:'🌶 Муж страдает, но молчит. Потому что любит.'},
  {q:'Что означает «потом-потом»?',opts:['Займусь прямо сейчас','Это не важно','В последний момент — и лучше всех'],correct:2,fb:'😄 Это целая философия жизни!'},
  {q:'Что важнее самолёта?',opts:['Ничего, самолёт ждать не будет','Укроп, петрушка, грибы... и работа','Красивый маникюр перед вылетом'],correct:1,fb:'✈️ Самолёт подождёт. Укроп — нет.'},
  {q:'Сколько часов в сутки Люба сидит в Instagram?',opts:['Я не сижу там 24 часа','Ну... иногда','Постоянно, это моя работа'],correct:0,fb:'📱 Это не Instagram — это исследование рынка.'},
  {q:'Главный жизненный принцип?',opts:['Всё к лучшему','Живи и давай жить другим','Всруся, но не покорюся'],correct:2,fb:'💪 Это не принцип — это суперсила!'},
  {q:'БОНУС: кто здесь самая красивая, любимая и самая-самая?',opts:['Я. Конечно я.','Кто бы сомневался — я.','Ну а кто ещё, как не я?'],correct:-1,fb:'💕 Правильно! Ты всегда права.'},
];
let qIdx = 0, qScore = 0, qAnswered = false;
const qQuestion = $('quiz-question'), qOptions = $('quiz-options'),
      qFeedback = $('quiz-feedback'), qNext = $('quiz-next'),
      qProgress = $('quiz-progress'), qQNum = $('quiz-q-num'),
      qContent  = $('quiz-content'),  qResult = $('quiz-result'),
      qVideo    = $('quiz-video-reveal');

function renderQ() {
  qAnswered = false;
  const q = quizData[qIdx];
  if (qQNum) qQNum.textContent = `Вопрос ${qIdx + 1} из ${quizData.length}`;
  if (qQuestion) qQuestion.textContent = q.q;
  if (qFeedback) qFeedback.textContent = '';
  if (qNext) qNext.classList.remove('show');
  if (qProgress) qProgress.style.width = `${(qIdx / quizData.length) * 100}%`;
  if (!qOptions) return;
  qOptions.innerHTML = '';
  ['А','Б','В'].forEach((l, i) => {
    const btn = document.createElement('button');
    btn.className = 'quiz-option';
    btn.innerHTML = `<span class="opt-letter">${l}</span>${q.opts[i]}`;
    btn.addEventListener('click', () => onAnswer(i, btn));
    qOptions.appendChild(btn);
  });
}

function onAnswer(idx, btn) {
  if (qAnswered) return; qAnswered = true;
  const q = quizData[qIdx];
  $$('.quiz-option').forEach(b => b.classList.add('disabled'));
  if (q.correct === -1 || idx === q.correct) {
    btn.classList.add('correct'); qScore++;
    if (qFeedback) qFeedback.textContent = q.fb;
  } else {
    btn.classList.add('wrong');
    $$('.quiz-option')[q.correct]?.classList.add('correct');
    if (qFeedback) qFeedback.textContent = '😅 Почти... но нет!';
  }
  if (qNext) qNext.classList.add('show');
}

qNext?.addEventListener('click', () => { qIdx++; qIdx < quizData.length ? renderQ() : showResult(); });

function showResult() {
  if (qProgress) qProgress.style.width = '100%';
  if (qContent) qContent.style.display = 'none';
  if (qResult) qResult.classList.add('show');
  const pct = qScore / quizData.length;
  const [em, ti, di] = pct===1 ? ['🏆','Идеально!','Высшая степень самосознания с примесью кофейной зависимости.']
    : pct>=.7 ? ['🌹','Ты очень хорошо знаешь себя!','Умеренное самопознание при хроническом синдроме «Потом-потом».']
    : pct>=.5 ? ['☕','Знаешь себя... примерно!','Возможно, часть ответов откладывалась на потом?']
    : ['😄','Себя познать сложнее всего!','Загадочная личность. Даже ты сама — тайна.'];
  $('result-emoji').textContent = em;
  $('result-title').textContent = ti;
  $('result-diagnosis').textContent = di;
  $('result-score').textContent = `${qScore} из ${quizData.length} правильно`;
  launchConfetti(5000);
  quizAudio.pause();
  if (audioPlaying) mainAudio.play().catch(() => {});
  setTimeout(() => qVideo?.classList.add('show'), 1600);
}

/* quiz audio switch */
const quizSec = $('quiz');
if (quizSec) {
  new IntersectionObserver(e => {
    if (e[0].isIntersecting && audioPlaying) { mainAudio.pause(); quizAudio.play().catch(() => {}); }
    else if (!e[0].isIntersecting && audioPlaying) { quizAudio.pause(); mainAudio.play().catch(() => {}); }
  }, { threshold: 0.5 }).observe(quizSec);
}
renderQ();

/* ── CAPSULE ── */
const CKEY = 'lubasha-nova-capsule-v1';
const capForm   = $('capsule-form'),   capLocked = $('capsule-locked'),
      capOpen   = $('capsule-open'),   capInput  = $('capsule-input'),
      capSave   = $('capsule-save'),   capReset  = $('capsule-reset'),
      capMsg    = $('capsule-message'),capMeta   = $('capsule-locked-meta');

function showCapsule() {
  [capForm, capLocked, capOpen].forEach(el => { if (el) el.hidden = true; });
  const raw = localStorage.getItem(CKEY);
  if (!raw) { if (capForm) capForm.hidden = false; return; }
  try {
    const d = JSON.parse(raw);
    if (Date.now() >= d.openAt) {
      if (capMsg) capMsg.textContent = d.text;
      if (capOpen) capOpen.hidden = false;
    } else {
      if (capMeta) capMeta.textContent = `Откроется ${new Date(d.openAt).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})}`;
      if (capLocked) capLocked.hidden = false;
    }
  } catch { if (capForm) capForm.hidden = false; }
}
capSave?.addEventListener('click', () => {
  const text = capInput?.value.trim();
  if (!text) { if (capInput) { capInput.focus(); capInput.style.borderColor='rgba(184,115,51,.5)'; setTimeout(()=>capInput.style.borderColor='',2000); } return; }
  localStorage.setItem(CKEY, JSON.stringify({ text, openAt: Date.now()+365*24*3600*1000, sealedAt: Date.now() }));
  showCapsule(); launchConfetti(2500);
});
capReset?.addEventListener('click', () => { if (confirm('Переписать желание?')) { localStorage.removeItem(CKEY); showCapsule(); } });
showCapsule();

/* ── LIGHTBOX (gallery polaroids) ── */
document.querySelectorAll('.polaroid').forEach((card, i) => {
  card.addEventListener('click', () => {
    const img = card.querySelector('img');
    const cap = card.querySelector('.polaroid-caption');
    openLB(img?.src, cap?.textContent?.trim() || '');
  });
});
let lbOpen = false;
const lb = $('lightbox');
function openLB(src, cap) {
  if (!lb || !src) return;
  $('lb-img').src = src; $('lb-img').style.opacity = '0';
  $('lb-cap').textContent = cap;
  lb.removeAttribute('hidden');
  document.body.style.overflow = 'hidden';
  lbOpen = true;
  $('lb-img').onload = () => { $('lb-img').style.transition='opacity .4s'; $('lb-img').style.opacity='1'; };
}
function closeLB() { if (lb) lb.setAttribute('hidden',''); document.body.style.overflow=''; lbOpen=false; }
$('lb-close')?.addEventListener('click', closeLB);
lb?.addEventListener('click', e => { if (e.target === lb) closeLB(); });
document.addEventListener('keydown', e => { if (lbOpen && e.key==='Escape') closeLB(); });

/* ── CONFETTI ── */
const confCvs = $('confetti-canvas');
const confCtx = confCvs?.getContext('2d');
let confParticles = [], confRunning = false;
function resizeConf() { if (confCvs) { confCvs.width = innerWidth; confCvs.height = innerHeight; } }
resizeConf(); window.addEventListener('resize', resizeConf, { passive:true });

function launchConfetti(dur = 4000) {
  if (!confCtx) return;
  const cols = ['#b87333','#d4945a','#f2ece0','#c9a96e','#e8d5b0','#8b5e3c'];
  const end = Date.now() + dur;
  function add() {
    for (let i = 0; i < 5; i++) confParticles.push({
      x: rand(0, confCvs.width), y: rand(-10, -5),
      vx: rand(-2, 2), vy: rand(2, 6),
      r: rand(3, 7), color: cols[Math.floor(rand(0, cols.length))],
      rot: rand(0, 360), vr: rand(-4, 4), life: 1,
    });
  }
  if (!confRunning) {
    confRunning = true;
    (function frame() {
      confCtx.clearRect(0, 0, confCvs.width, confCvs.height);
      if (Date.now() < end) add();
      confParticles = confParticles.filter(p => p.life > 0);
      confParticles.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += .12;
        if (p.y > confCvs.height + 20) p.life = 0;
        confCtx.save();
        confCtx.translate(p.x, p.y); confCtx.rotate(p.rot * Math.PI/180);
        confCtx.fillStyle = p.color; confCtx.globalAlpha = Math.min(p.life, 1);
        confCtx.fillRect(-p.r/2, -p.r/2, p.r, p.r * 1.6);
        confCtx.restore();
      });
      if (confParticles.length > 0 || Date.now() < end) requestAnimationFrame(frame);
      else confRunning = false;
    })();
  }
}

/* ── PETAL FALL KEYFRAME ── */
const style = document.createElement('style');
style.textContent = `
@keyframes petalFall {
  to { transform: translate(var(--dx), 100px) rotate(var(--rot)); opacity: 0; }
}`;
document.head.appendChild(style);
