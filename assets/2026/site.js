// smalruby.jp の新しいページ（トップ・学校の先生へ・CoderDojo しまね・ご支援・英語）で使うスクリプト。
// 素材の場所は、このファイルの置き場から決める（/assets/2026/）。
{
const ASSET = (document.currentScript && document.currentScript.src || '/assets/2026/site.js').replace(/site\.js(\?.*)?$/, '');
const ROOT = ASSET.replace(/assets\/2026\/$/, '');
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WD = '日月火水木金土';

// ===== CoderDojo しまねの開催日 =====
// 1. まず、開催日の正本 data/dojo-schedule.json から出す（毎月 progshou が直す）。
// 2. 人が見ているときだけ、公開の Google カレンダーも読み、カレンダーのほうが新しければ上書きする
//    （カレンダーを直せば、サイトを直さなくても最大 1 時間で出る）。
// 3. どちらも読めないときは、会場ごとの「毎月 1 回」と申し込みのボタンだけを出す。
// CAL_KEY は Calendar API だけ・smalruby.jp からだけ使えるように絞った API キー（公開してよい）。
const box = document.getElementById('events');
if (box) {
  const CAL_ID = 'c_classroom285be219@group.calendar.google.com';
  const CAL_KEY = 'AIzaSyAPTUjXwd-ox8I0Bbjx7NvryOaGIS6Eetg';
  // 申し込みは 1 つのフォーム。会場（松江会場・オンライン）はフォームの中で選ぶ。
  const FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSdy11aaJef8tRC3iClZ0QYyhd0NPPouRWEddwrfRIu2b5jfIw/viewform';
  const WHERE = '松江オープンソースラボ（松江駅前テルサ別館）／自宅から Google Meet';
  const max = Number(box.dataset.max || 1);
  const render = days => {
    box.innerHTML = (days.length ? days : [null]).slice(0, max).map(d => `<li>
  <div class="date">${d ? `<b>${d.m}/${d.d}</b><span>(${d.w})</span>` : '<b style="font-size:22px">毎月</b><span>1 回</span>'}</div>
  <div><span class="place matsue">松江会場</span><span class="place online">オンライン</span><b>CoderDojo しまね</b><div class="meta">${d && d.time ? esc(d.time) + '　' : ''}${esc(WHERE)}</div></div>
  <div class="act"><a class="cta solid sm" href="${FORM}" target="_blank" rel="noopener" data-ga="dojo_apply">申し込む</a></div>
</li>`).join('');
  };
  render([]);
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const fromJson = ev => {
    const [y, m, d] = ev.date.split('-').map(Number);
    return {m, d, w: WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()], time: `${ev.start.replace(/^0/, '')}〜${ev.end.replace(/^0/, '')}`, iso: ev.date, start: ev.start, end: ev.end};
  };
  // 検索エンジン向けの開催の情報（構造化データの Event）。data-ld のあるページだけ。
  const addLd = days => {
    if (!box.hasAttribute('data-ld') || !days.length) return;
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(days.slice(0, 3).map(d => ({
      '@context': 'https://schema.org', '@type': 'Event',
      name: 'CoderDojo しまね（無料のプログラミング教室）',
      startDate: `${d.iso}T${d.start}:00+09:00`, endDate: `${d.iso}T${d.end}:00+09:00`,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode',
      location: [
        {'@type': 'Place', name: '松江オープンソースラボ（松江駅前テルサ別館）', address: {'@type': 'PostalAddress', addressLocality: '松江市', addressRegion: '島根県', addressCountry: 'JP'}},
        {'@type': 'VirtualLocation', url: 'https://smalruby.jp/coderdojo/'}
      ],
      description: '小学 3 年生からの子どもが、自分の作りたいものをプログラミングで作る、無料の教室です。',
      isAccessibleForFree: true,
      offers: {'@type': 'Offer', price: '0', priceCurrency: 'JPY', availability: 'https://schema.org/InStock', url: 'https://smalruby.jp/coderdojo/'},
      organizer: {'@type': 'Organization', name: 'NPO 法人 Ruby プログラミング少年団', url: 'https://smalruby.jp/'}
    })));
    document.head.appendChild(s);
  };
  fetch(ROOT + 'data/dojo-schedule.json')
    .then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status))))
    .then(data => {
      const days = (data.events || []).filter(e => e.status === 'scheduled' && e.date >= today).map(fromJson);
      if (days.length) { render(days); addLd(days); }
    })
    .catch(() => {});

  const jst = iso => {
    const parts = new Intl.DateTimeFormat('ja-JP', {timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', weekday: 'short', hour: 'numeric', minute: '2-digit', hour12: false}).formatToParts(new Date(iso));
    const v = t => (parts.find(p => p.type === t) || {}).value;
    return {m: Number(v('month')), d: Number(v('day')), w: v('weekday'), hm: `${Number(v('hour'))}:${v('minute')}`};
  };
  const CACHE_KEY = 'sjp-dojo-events';
  const CACHE_MS = 60 * 60 * 1000;
  const isBot = () => navigator.webdriver ||
    /bot|crawl|spider|slurp|archiver|facebookexternalhit|embedly|preview|headless|lighthouse|pagespeed|phantom|curl|wget|python|java\/|go-http/i.test(navigator.userAgent);
  const show = items => {
    const now = Date.now();
    const days = (items || []).filter(e => e.status !== 'cancelled' && e.start &&
      new Date((e.end && (e.end.dateTime || e.end.date)) || e.start.dateTime || e.start.date).getTime() > now).map(ev => {
      if (ev.start.dateTime) {
        const s = jst(ev.start.dateTime), e = ev.end && ev.end.dateTime ? jst(ev.end.dateTime) : null;
        return {...s, time: e ? `${s.hm}〜${e.hm}` : `${s.hm}〜`};
      }
      const [y, m, d] = ev.start.date.split('-').map(Number);
      return {m, d, w: WD[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]};
    });
    if (days.length) render(days);
  };
  const load = () => {
    try {
      const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
      if (c && Date.now() - c.at < CACHE_MS) { show(c.items); return; }
    } catch (e) {}
    const q = new URLSearchParams({key: CAL_KEY, timeMin: new Date().toISOString(), singleEvents: 'true', orderBy: 'startTime', maxResults: '5', fields: 'items(status,start,end)'});
    fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(CAL_ID)}/events?${q}`)
      .then(r => r.ok ? r.json() : Promise.reject(new Error(String(r.status))))
      .then(data => {
        try { localStorage.setItem(CACHE_KEY, JSON.stringify({at: Date.now(), items: data.items || []})); } catch (e) {}
        show(data.items);
      })
      .catch(() => {});
  };
  // カレンダーを読むのは、開催日の欄が画面に出たときで、人が見ているときだけ。
  if (CAL_KEY && !isBot()) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        if (entries.some(e => e.isIntersecting)) { io.disconnect(); load(); }
      }, {rootMargin: '200px 0px'});
      io.observe(box);
    } else {
      load();
    }
  }
}

// ===== 公式キャラクター（シマラビとシマネコ） =====
const toggle = document.getElementById('chara-toggle');
if (toggle && document.getElementById('rabi')) {
  const st = {chars: 'on'};
  try { if (localStorage.getItem('sjp-chars') === 'off') st.chars = 'off'; } catch (e) {}
  const applyChars = () => {
    document.querySelectorAll('.chara,.chara-say').forEach(c => c.classList.toggle('off', st.chars === 'off'));
    toggle.setAttribute('aria-pressed', String(st.chars === 'off'));
    toggle.textContent = st.chars === 'off' ? 'シマラビとシマネコを呼ぶ' : 'シマラビとシマネコを休ませる';
  };
  toggle.addEventListener('click', () => {
    st.chars = st.chars === 'off' ? 'on' : 'off';
    try { localStorage.setItem('sjp-chars', st.chars); } catch (e) {}
    applyChars();
  });
  applyChars();

  // シマラビがマウス（指）を追いかけ、シマネコがシマラビを追いかける
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const H = 84;
  // face: 絵が元から向いている向き（1 = 右、-1 = 左）
  const mk = (id, frames, speed, w, face) => ({el: document.getElementById(id), frames, speed, w, face, x: 0, y: 0, f: 0, t: 0, dir: -1});
  const rabi = mk('rabi', [ASSET + 'img/shimarabi-1.png', ASSET + 'img/shimarabi-2.png'], 0.09, Math.round(H * 126 / 200), -1);
  const cat = mk('cat', [ASSET + 'img/shimacat-1.png', ASSET + 'img/shimacat-2.png'], 0.07, Math.round(H * 181 / 200), 1);
  const say = document.getElementById('say');
  // 最初は右下にすわっている
  const home = () => ({x: innerWidth - 90, y: innerHeight - H - 12});
  let target = home();
  rabi.x = target.x; rabi.y = target.y; cat.x = target.x - 80; cat.y = target.y;
  let last = performance.now(), idle = 0;
  addEventListener('pointermove', e => { target = {x: e.clientX + 14, y: e.clientY + 10}; idle = 0; }, {passive: true});
  addEventListener('pointerdown', e => { target = {x: e.clientX + 14, y: e.clientY + 10}; idle = 0; }, {passive: true});
  addEventListener('resize', () => { if (idle > 4000) target = home(); });
  const lines = ['いっしょにつくろう！', 'CoderDojo でまってるよ', 'プログラミングってたのしい！'];
  let li = 0;
  const step = (c, tx, ty, dt) => {
    const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
    if (d > 2) {
      const k = 1 - Math.pow(1 - c.speed, dt / 16);
      c.x += dx * k; c.y += dy * k;
      if (Math.abs(dx) > 1) c.dir = dx > 0 ? 1 : -1;
      c.t += dt;
      if (c.t > 160 && d > 8) { c.t = 0; c.f ^= 1; c.el.src = c.frames[c.f]; }
    }
    // 進む向きが絵の向きと逆なら、左右を返す
    c.el.style.transform = `translate(${c.x - c.w / 2}px, ${c.y - H}px) scaleX(${c.dir === c.face ? 1 : -1})`;
  };
  const tick = now => {
    const dt = Math.min(64, now - last); last = now; idle += dt;
    if (st.chars !== 'off') {
      if (idle > 6000) target = home();
      step(rabi, target.x, target.y + H, dt);
      step(cat, rabi.x - rabi.dir * 70, rabi.y, dt);
      if (idle > 6000 && idle < 6000 + dt * 2) { say.textContent = lines[li++ % lines.length]; say.classList.add('show'); setTimeout(() => say.classList.remove('show'), 2600); }
      say.style.transform = `translate(${Math.max(8, rabi.x - 120)}px, ${rabi.y - H - 34}px)`;
    }
    requestAnimationFrame(tick);
  };
  if (reduce) {
    // 動きを減らす設定のときは、右下にすわったまま
    const h = home();
    step(rabi, h.x, h.y + H, 0); step(cat, h.x - 80, h.y + H, 0);
  } else {
    requestAnimationFrame(tick);
  }
}

// ===== どこまで読まれたか（節ごとの計測） =====
// data-ga-section="<名前>" を付けた節が、初めて半分ほど画面に入ったときに 1 回だけ、
// GTM へ {event: 'section_view', section: <名前>} を送る（GA4 のイベント section_view）。
// 名前は <ページ>_<節> の英小文字と _。個人を特定する値は入れない。
if ('IntersectionObserver' in window) {
  const secs = document.querySelectorAll('[data-ga-section]');
  if (secs.length) {
    // 節の半分が見えたとき、または（節が画面より高くて半分が入りきらないときのため）画面の 4 割を節が占めたときに数える
    const io = new IntersectionObserver(entries => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        if (e.intersectionRatio < 0.5 && e.intersectionRect.height < innerHeight * 0.4) continue;
        io.unobserve(e.target);
        (window.dataLayer = window.dataLayer || []).push({event: 'section_view', section: e.target.dataset.gaSection});
      }
    }, {threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5]});
    secs.forEach(el => io.observe(el));
  }
}
}
