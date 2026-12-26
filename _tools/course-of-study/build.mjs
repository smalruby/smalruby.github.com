// /teachers/course-of-study/ のページを data.json と template.html から作る。
//   node _tools/course-of-study/build.mjs          作って書きこむ
//   node _tools/course-of-study/build.mjs --check  公開のページが data.json とそろっているかだけを確かめる
// 判定を変えるときは、items の state と、history の changes（{id, from}）を一緒に直す。
// 表の横の「○年○月に…から変更」は、history からここで作る（2 か所に書かないため）。
import {readFileSync, writeFileSync} from 'node:fs';

const here = new URL('.', import.meta.url);
const out = new URL('../../teachers/course-of-study/index.html', here);
const data = JSON.parse(readFileSync(new URL('data.json', here), 'utf8'));
const template = readFileSync(new URL('template.html', here), 'utf8');

const STATES = {full: '授業の資料とレッスン', lesson: 'レッスンがある', part: '一部だけ', prep: '準備中', none: 'まだ無い'};
const VERSIONS = {now: 'いまの学習指導要領', next: '次の学習指導要領（答申）'};
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const day = iso => { const [y, m, d] = iso.split('-').map(Number); return `${y} 年 ${m} 月 ${d} 日`; };
const month = iso => { const [y, m] = iso.split('-').map(Number); return `${y} 年 ${m} 月`; };

// ----- 中身の検査（まちがったまま公開しないため） -----
const ids = new Map();
for (const s of data.schools) for (const v of Object.keys(VERSIONS)) for (const i of s[v].items) {
    if (ids.has(i.id)) throw new Error(`id が重なっている: ${i.id}`);
    if (!STATES[i.state]) throw new Error(`判定の名前がちがう: ${i.id} ${i.state}`);
    for (const m of i.materials) if (!data.materials[m]) throw new Error(`教材が無い: ${i.id} ${m}`);
    if (i.state === 'part' && !i.note) throw new Error(`「一部だけ」なのに、足りないことが書いていない: ${i.id}`);
    ids.set(i.id, i);
}
const latest = new Map();
data.history.forEach((h, n) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(h.date)) throw new Error(`日付の形がちがう: ${h.date}`);
    if (n && h.date > data.history[n - 1].date) throw new Error('history は新しい順に書く');
    for (const c of h.changes) {
        if (!ids.has(c.id) || !STATES[c.from]) throw new Error(`history の changes がちがう: ${JSON.stringify(c)}`);
        if (!latest.has(c.id)) {
            if (ids.get(c.id).state === c.from) throw new Error(`history では変わったのに、判定が前のまま: ${c.id}`);
            latest.set(c.id, {date: h.date, from: c.from});
        }
    }
});

const square = k => `<span class="cos-sq ${k}" aria-hidden="true"></span>`;
const count = items => Object.keys(STATES).map(k => [k, items.filter(i => i.state === k).length]).filter(([, n]) => n);
const summary = items => `<span class="cos-sqs">${count(items).map(([k, n]) => square(k).repeat(n)).join('')}</span>` +
    `<small>${count(items).map(([k, n]) => `${STATES[k]} ${n}`).join('、')}</small>`;

const map = data.schools.map(s => `      <a href="#${s.id}-now" data-school="${s.id}"><b>${s.name}</b>${Object.keys(VERSIONS).map(v => `<span data-sum="${v}">${summary(s[v].items)}</span>`).join('')}</a>`).join('\n');

const row = i => {
    const c = latest.get(i.id);
    const links = i.materials.map(m => `<a href="${esc(data.materials[m].url)}" data-ga="cos_material">${esc(data.materials[m].name)}</a>`).join(' ');
    return `        <div class="cos-row"><b>${esc(i.area)}</b><h4>${esc(i.learn)}</h4><div class="cos-st">${square(i.state)}<span>${STATES[i.state]}${c ? `<small>${month(c.date)}に「${STATES[c.from]}」から変更</small>` : ''}</span></div><p>${[links, esc(i.note)].filter(Boolean).join('<br>')}</p></div>`;
};
const key = `<div class="cos-key">${Object.keys(STATES).map(k => `<span>${square(k)}${STATES[k]}</span>`).join('')}</div>`;
const view = (s, v) => `<div class="cos-view" id="${s.id}-${v}" data-school="${s.id}" data-ver="${v}">
  <section class="band" data-ga-section="cos_points">
    <div class="wrap">
      <span class="en">${v === 'now' ? 'CURRENT' : 'NEXT'}</span>
      <h2>${s.name}：${esc(s[v].title)}</h2>
      <p class="cos-ver">${VERSIONS[v]}</p>
      <ul class="cos-points">
${s[v].points.map(p => `        <li>${esc(p)}</li>`).join('\n')}
      </ul>
      <p class="note">出典：${esc(s[v].source)}</p>
    </div>
  </section>
  <section class="band alt" data-ga-section="cos_coverage">
    <div class="wrap">
      <span class="en">COVERAGE</span>
      <h3 class="cos-h">スモウルビーで学べるところ、足りないところ</h3>
      <p><b>${day(data.history[0].date)} 時点の状況です。</b></p>
      <p class="note">${v === 'next' ? '答申の資料にある学習の例を並べました。必ず学ぶ項目の一覧ではなく、告示で変わることがあります。' : ''}公開している教材だけで見比べました。準備中の教材は、できたものに数えていません。</p>
      ${key}
      <div>
${s[v].items.map(row).join('\n')}
      </div>
    </div>
  </section>
</div>`;

const parts = {
    MAP: map,
    VIEWS: data.schools.flatMap(s => Object.keys(VERSIONS).map(v => view(s, v))).join('\n'),
    HISTORY_TITLE: `この資料の改定履歴（${data.history.length} 件・最後は ${day(data.history[0].date)}）`,
    HISTORY: data.history.map(h => `          <li><b>${day(h.date)}　${esc(h.kind)}</b>${esc(h.text)}</li>`).join('\n')
};
const html = template.replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in parts)) throw new Error(`template.html の {{${k}}} に入れるものが無い`);
    return parts[k];
});

if (process.argv.includes('--check')) {
    let now = '';
    try { now = readFileSync(out, 'utf8'); } catch { /* まだ無い */ }
    if (now !== html) {
        console.error('NG: teachers/course-of-study/index.html が data.json・template.html とそろっていない。node _tools/course-of-study/build.mjs を流す。');
        process.exit(1);
    }
    console.log('OK: teachers/course-of-study/index.html');
} else {
    writeFileSync(out, html);
    console.log(`書いた: teachers/course-of-study/index.html（${ids.size} 項目）`);
}
