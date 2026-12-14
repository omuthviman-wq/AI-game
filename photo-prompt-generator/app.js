/* 画面描画・操作・英語プロンプト生成 */
'use strict';

const $ = sel => document.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ================= 英語プロンプト ================= */
function buildPrompt(ids, settings) {
  const s = Engine.toObj(ids);
  const e = k => (s[k] ? s[k].en : '');
  const join = arr => arr.filter(Boolean).join(', ');
  const indoor = s.location.tags.includes('in');
  const age = s.age.n;

  // 服装
  let clothes;
  if (s.outfitStyle.id === 'ワンピース・オールインワン') clothes = e('dress');
  else if (s.outfitStyle.id === 'セットアップ') clothes = `a matching set of ${e('top')} and ${e('bottom')}`;
  else clothes = `${e('top')} with ${e('bottom')}`;
  const outer = s.outer.none ? '' : `layered with ${e('outer')}`;
  const shoes = e('shoes') === 'barefoot' ? 'barefoot' : e('shoes');
  const bag = s.bag.none ? '' : `carrying ${e('bag')}`;
  const acc = s.accessory.none ? '' : `wearing ${e('accessory')}`;
  const palette = `the outfit mainly in ${e('color')}, ${e('material')} fabric with ${e('pattern')}, ${e('silhouette')}`;

  const weather = indoor ? `${e('weather')} visible outside` : e('weather');
  const extra = (settings.extra || '').trim();

  const snap = settings.snap !== false;
  const r15 = settings.r15 !== false;
  const glam = 'tasteful, alluring glamour; sensual but not explicit, no nudity';
  let text;
  if (settings.format === 'tags') {
    text = join([
      snap ? 'casual smartphone snapshot' : '',
      `photo of a ${age}-year-old adult woman`, e('mood'), `shot on ${e('device')}`, e('relation'),
      `${e('impression')} impression`, e('faceShape'), e('eyes'), e('nose'), e('mouth'), e('brows'), e('skinTone'), e('skinTexture'),
      e('height'), e('frame'), e('build'), e('shoulders'), e('legs'), e('bust'), e('waist'), e('hips'),
      e('hairStyle'), e('hairColor'), e('makeup'),
      clothes, outer, palette, shoes, bag, acc,
      e('poseType'), e('torso'), e('arms'), e('legPose'), e('weight'),
      e('expression'), e('gaze'), e('awareness'),
      e('location'), e('season'), e('time'), weather, e('light'),
      e('camHeight'), e('vAngle'), e('roll'), e('direction'), e('distance'), e('lens'), e('framing'), e('position'), e('focus'), `${e('aspect')} aspect ratio`,
      'photorealistic', 'natural unretouched detail', r15 ? glam : '',
    ]);
  } else {
    const lines = [
      snap
        ? `A casual smartphone snapshot, ${e('mood')}, shot on ${e('device')}, ${e('relation')}.`
        : `A ${e('mood')} photograph shot on ${e('device')}, ${e('relation')}.`,
      `Subject: a ${age}-year-old adult woman with a ${e('impression')} impression — ${e('faceShape')}, ${e('eyes')}, ${e('nose')}, ${e('mouth')} and ${e('brows')}; ${e('skinTone')}, ${e('skinTexture')}.`,
      `Body: ${join([e('height'), e('frame'), e('build'), e('shoulders'), e('legs'), e('bust'), e('waist'), e('hips')])}.`,
      `Hair and makeup: ${e('hairStyle')}, ${e('hairColor')}, ${e('makeup')}.`,
      `Outfit: ${join([clothes, outer])}; ${palette}; ${shoes} on her feet${bag ? ', ' + bag : ''}${acc ? ', ' + acc : ''}.`,
      `Pose: ${join([e('poseType'), e('torso'), e('arms'), e('legPose'), e('weight')])}.`,
      `Expression and gaze: ${e('expression')}, ${e('gaze')}; ${e('awareness')}.`,
      `Setting: ${e('location')} in ${e('season')}, ${e('time')}, ${weather}; lighting: ${e('light')}.`,
      `Camera: ${join([e('camHeight'), e('vAngle'), e('roll'), e('direction'), e('distance')])}; ${e('lens')}; ${e('framing')}, subject ${e('position')}; ${e('focus')}; ${e('aspect')} aspect ratio.`,
      'Photorealistic, natural unretouched detail.',
    ];
    if (settings.format === 'chatgpt') {
      // ChatGPT は縦長(2:3)・横長(3:2)・正方形の3種類なので、向きで指示する
      const [aw, ah] = s.aspect.id.split(':').map(Number);
      const r = aw / ah;
      const shape = r < 0.92 ? 'a vertical (portrait) image' : r > 1.08 ? 'a horizontal (landscape) image' : 'a square image';
      lines[0] = snap
        ? `Create a photorealistic image that looks like a real, unedited casual snapshot taken on a smartphone (${e('device')}), ${e('mood')}, ${e('relation')}.`
        : `Create a photorealistic image that looks like a real, unedited photo: ${e('mood')}, shot on ${e('device')}, ${e('relation')}.`;
      lines[8] = lines[8].replace(`; ${e('aspect')} aspect ratio.`, '.');
      lines[9] = `Format: make it ${shape}, composed as if cropped to ${s.aspect.id}.`;
      lines.push(`Keep it believable as an ordinary photo${snap ? ' someone casually took on their phone, not a professional studio shot' : ''}: natural skin texture and small imperfections, realistic hands, no text, no watermark, no border, not an illustration.`);
    }
    if (r15) lines.push(`Overall tone: ${glam}.`);
    text = lines.join('\n');
  }
  if (extra) text += (settings.format === 'tags' ? ', ' : '\n') + extra;
  if (settings.ar && settings.format !== 'chatgpt') text += ` --ar ${s.aspect.ar}`;
  return text;
}

/* ================= 描画 ================= */
let flashKeys = new Set();

function renderCards() {
  const st = Engine.store;
  const cur = st.current;
  const so = cur ? Engine.toObj(cur) : null;
  const html = CATS.map(cat => {
    const rows = FIELDS.filter(f => f.cat === cat.key).map(f => {
      const locked = !!st.locks[f.key];
      const opt = so ? so[f.key] : null;
      const na = so && !opt;
      let val;
      if (!so) val = '<span class="muted">未抽選</span>';
      else if (na) val = `<span class="muted">— ${esc(f.naLabel || '該当なし')}</span>`;
      else val = `<span class="ja">${esc(f.key === 'age' ? opt.ja + '歳' : opt.ja)}</span><span class="en">${esc(opt.en)}</span>`;
      return `<div class="row${locked ? ' locked' : ''}${na ? ' na' : ''}${flashKeys.has(f.key) ? ' flash' : ''}" data-key="${f.key}">
        <div class="label">${esc(f.label)}</div>
        <div class="value">${val}</div>
        <div class="btns">
          <button class="icon lock" data-act="lock" data-key="${f.key}" title="${locked ? '固定を解除' : 'この項目を固定'}" aria-pressed="${locked}">${locked ? '🔒' : '🔓'}</button>
          <button class="icon" data-act="field" data-key="${f.key}" title="この項目だけ再抽選" ${locked || !so || na ? 'disabled' : ''}>🎲</button>
        </div>
      </div>`;
    }).join('');
    return `<section class="card" data-cat="${cat.key}">
      <header><h2><span class="ic">${cat.icon}</span>${esc(cat.label)}</h2>
        <button class="small" data-act="cat" data-cat="${cat.key}" ${so ? '' : 'disabled'}>🎲 このカテゴリーを再抽選</button></header>
      <div class="rows">${rows}</div></section>`;
  }).join('');
  $('#cards').innerHTML = html;
  flashKeys = new Set();
}

function renderPrompt() {
  const st = Engine.store;
  const ta = $('#prompt');
  if (!st.current) { ta.value = ''; ta.placeholder = '「全部まとめて抽選」を押すと、ここに英語プロンプトができます。'; return; }
  ta.value = buildPrompt(st.current, st.settings);
  $('#promptLen').textContent = `${ta.value.length} 文字`;
}

function summary(v) {
  const s = Engine.toObj(v);
  const pick = k => (s[k] ? s[k].ja : '—');
  return `${s.age.n}歳 / ${pick('framing')} / ${pick('camHeight')}・${pick('direction')} / ${pick('distance')} / ${pick('poseType')} / ${pick('location')}`;
}

function renderHistory() {
  const st = Engine.store;
  $('#histCount').textContent = `${st.history.length} / ${HISTORY_MAX}`;
  if (!st.history.length) { $('#history').innerHTML = '<li class="muted empty">まだ履歴はありません</li>'; return; }
  $('#history').innerHTML = st.history.map((h, i) => {
    const d = new Date(h.t);
    const time = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}:${String(d.getSeconds()).padStart(2, '0')}`;
    const isCur = h.t === st.currentT;
    return `<li class="${isCur ? 'current' : ''}">
      <div class="hmeta"><span class="hnum">#${st.history.length - i}</span><span class="htime">${time}</span>${isCur ? '<span class="badge">表示中</span>' : ''}</div>
      <div class="hsum">${esc(summary(h.v))}</div>
      <div class="hbtns"><button class="small" data-act="restore" data-i="${i}">復元</button><button class="small" data-act="hcopy" data-i="${i}">コピー</button></div>
    </li>`;
  }).join('');
}

function renderBalance() {
  const st = Engine.store;
  const keys = ['framing', 'camHeight', 'vAngle', 'direction', 'distance', 'poseType'];
  // 年齢：直近20回の分布
  const ages = {};
  st.history.forEach(h => { ages[h.v.age] = (ages[h.v.age] || 0) + 1; });
  let html = `<div class="bal"><h3>年齢（直近${st.history.length}回）</h3><div class="ages">${DATA.age.map(a =>
    `<span class="agechip${ages[a.id] ? ' on' : ''}" title="${ages[a.id] || 0}回">${a.n}</span>`).join('')}</div>
    <p class="muted tiny">袋の残り：${(st.ageBag || []).length}歳ぶん（空になると18〜37歳を再補充）</p></div>`;
  html += keys.map(k => {
    const f = FIELD[k];
    const counts = (st.stats[k] || {});
    const max = Math.max(1, ...f.options.map(o => counts[o.id] || 0));
    const bars = f.options.map(o => {
      const n = counts[o.id] || 0;
      return `<div class="bar"><span class="bl">${esc(o.ja)}</span><span class="bt"><i style="width:${(n / max) * 100}%"></i></span><span class="bn">${n}</span></div>`;
    }).join('');
    return `<div class="bal"><h3>${esc(f.label)}（累計）</h3>${bars}</div>`;
  }).join('');
  $('#balance').innerHTML = html;
}

function renderAll() {
  renderCards(); renderPrompt(); renderHistory();
  if ($('#balanceBox').open) renderBalance();
  const st = Engine.store;
  const nLocks = Object.values(st.locks).filter(Boolean).length;
  $('#unlockAll').textContent = `🔓 固定を全解除（${nLocks}）`;
  $('#unlockAll').disabled = !nLocks;
}

/* ================= 操作 ================= */
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200);
}

function markChanged(before, after) {
  flashKeys = new Set(DRAW_ORDER.filter(k => !before || before[k] !== after[k]));
}

function doDrawAll() {
  const st = Engine.store;
  const before = st.current;
  const r = Engine.drawAll();
  markChanged(before, r.ids);
  Engine.commit(r.ids, true, buildPrompt(r.ids, st.settings));
  renderAll();
}

function afterPartial(res, label) {
  const st = Engine.store;
  if (!res.ok) { toast(res.msg); return; }
  const before = st.current;
  markChanged(before, res.ids);
  Engine.commit(res.ids, false, buildPrompt(res.ids, st.settings));
  renderAll();
  if (res.changed && res.changed.length) {
    toast(`${label}に合わせて「${res.changed.map(k => FIELD[k].label).join('・')}」も調整しました`);
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (_) { /* noop */ }
    ta.remove();
  }
  toast('📋 コピーしました');
}

function bind() {
  $('#drawAll').addEventListener('click', doDrawAll);
  $('#mDraw').addEventListener('click', doDrawAll);
  $('#copy').addEventListener('click', () => { if ($('#prompt').value) copyText($('#prompt').value); });
  $('#mCopy').addEventListener('click', () => { if ($('#prompt').value) copyText($('#prompt').value); else toast('先に抽選してね'); });
  $('#unlockAll').addEventListener('click', () => { Engine.store.locks = {}; Engine.save(); renderAll(); toast('固定をすべて解除しました'); });

  $('#cards').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const st = Engine.store;
    if (b.dataset.act === 'lock') {
      const k = b.dataset.key;
      st.locks[k] = !st.locks[k]; if (!st.locks[k]) delete st.locks[k];
      Engine.save(); renderAll();
    } else if (b.dataset.act === 'field') {
      afterPartial(Engine.rerollField(b.dataset.key), FIELD[b.dataset.key].label);
    } else if (b.dataset.act === 'cat') {
      afterPartial(Engine.rerollCategory(b.dataset.cat), CATS.find(c => c.key === b.dataset.cat).label);
    }
  });

  $('#history').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const st = Engine.store;
    const h = st.history[+b.dataset.i]; if (!h) return;
    if (b.dataset.act === 'restore') {
      markChanged(st.current, h.v);
      st.current = Object.assign({}, h.v); st.currentT = h.t; Engine.save(); renderAll();
      toast('履歴から復元しました');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (b.dataset.act === 'hcopy') {
      copyText(buildPrompt(h.v, st.settings));
    }
  });

  // confirm() が使えない環境でも動くよう、2回押しで確定
  const rb = $('#resetHist');
  rb.addEventListener('click', () => {
    if (!rb.classList.contains('armed')) {
      rb.classList.add('armed'); rb.textContent = 'もう一度押すとリセット';
      toast('履歴と偏り管理の集計を消します（表示中の結果と固定は残ります）');
      clearTimeout(rb._t); rb._t = setTimeout(() => { rb.classList.remove('armed'); rb.textContent = 'リセット'; }, 4000);
      return;
    }
    clearTimeout(rb._t); rb.classList.remove('armed'); rb.textContent = 'リセット';
    Engine.resetHistory(); renderAll(); toast('履歴をリセットしました');
  });

  document.querySelectorAll('input[name=format]').forEach(r => r.addEventListener('change', () => {
    Engine.store.settings.format = r.value; Engine.save(); syncAr(); renderPrompt();
  }));
  $('#snap').addEventListener('change', e => {
    const st = Engine.store;
    st.settings.snap = e.target.checked; MODE.snap = e.target.checked; Engine.save();
    if (st.current) {
      const r = Engine.fixCurrent();
      markChanged(st.current, r.ids);
      Engine.commit(r.ids, false, buildPrompt(r.ids, st.settings));
    }
    renderAll();
    toast(e.target.checked ? '📱 スマホスナップで統一します' : '📷 いろんな撮影機材から抽選します');
  });
  $('#r15').addEventListener('change', e => {
    const st = Engine.store;
    st.settings.r15 = e.target.checked; MODE.r15 = e.target.checked; Engine.save();
    if (st.current) {
      const r = Engine.fixCurrent();
      markChanged(st.current, r.ids);
      Engine.commit(r.ids, false, buildPrompt(r.ids, st.settings));
    }
    renderAll();
    toast(e.target.checked ? '🌙 R-15モード：色っぽい服装・ポーズ・表情が出やすくなります' : '通常モードに戻しました');
  });
  $('#ar').addEventListener('change', e => { Engine.store.settings.ar = e.target.checked; Engine.save(); renderPrompt(); });
  $('#extra').addEventListener('input', e => { Engine.store.settings.extra = e.target.value; Engine.save(); renderPrompt(); });
  $('#balanceBox').addEventListener('toggle', () => { if ($('#balanceBox').open) renderBalance(); });
}

function syncAr() {
  const gpt = Engine.store.settings.format === 'chatgpt';
  $('#ar').disabled = gpt;
  $('#ar').parentElement.classList.toggle('off', gpt);
}

function init() {
  const st = Engine.load();
  document.querySelectorAll('input[name=format]').forEach(r => { r.checked = r.value === st.settings.format; });
  $('#ar').checked = !!st.settings.ar;
  $('#snap').checked = st.settings.snap !== false;
  $('#r15').checked = st.settings.r15 !== false;
  syncAr();
  $('#extra').value = st.settings.extra || '';
  bind();
  renderAll();
}

document.addEventListener('DOMContentLoaded', init);
