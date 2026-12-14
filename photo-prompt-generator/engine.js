/* 抽選エンジン：制約・重み付け・偏り管理・重複防止・保存 */
'use strict';

const STORAGE_KEY = 'rwpg.v1';
const HISTORY_MAX = 20;
const SIM_THRESHOLD = 0.35;
const MAX_ATTEMPTS = 60;

const Engine = (() => {
  /* ---------- 保存 ---------- */
  const defaults = () => ({
    current: null, currentT: 0, locks: {}, history: [], stats: {}, ageBag: [],
    settings: { format: 'chatgpt', ar: false, extra: '', snap: true, r15: true, v: 3 },
  });
  let store = defaults();

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) store = Object.assign(defaults(), JSON.parse(raw));
    } catch (e) { store = defaults(); }
    const oldV = store.settings && store.settings.v;
    store.settings = Object.assign(defaults().settings, store.settings);
    // 旧版の設定はChatGPT向けに一度だけ切り替える
    if (!oldV || oldV < 2) { store.settings.format = 'chatgpt'; store.settings.ar = false; }
    if (!oldV || oldV < 3) store.settings.r15 = true;
    store.settings.v = 3;
    MODE.snap = store.settings.snap !== false;
    MODE.r15 = store.settings.r15 !== false;
    // 古いデータに存在しないIDが残っていたら捨てる
    if (store.current) {
      for (const k of Object.keys(store.current)) {
        if (!FIELD[k] || (store.current[k] !== null && !byId(k, store.current[k]))) store.current = null;
        if (!store.current) break;
      }
    }
    store.history = (store.history || []).filter(h => h && h.v).slice(0, HISTORY_MAX);
    return store;
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (e) { /* 容量不足などは無視 */ }
  }

  /* ---------- 参照ヘルパー ---------- */
  const idIndex = {};
  FIELDS.forEach(f => { idIndex[f.key] = new Map(f.options.map(o => [o.id, o])); });
  const byId = (k, id) => (id === null || id === undefined) ? null : (idIndex[k].get(id) || null);
  const toObj = ids => { const s = {}; for (const k of DRAW_ORDER) s[k] = ids[k] === undefined ? undefined : byId(k, ids[k]); return s; };
  const toIds = so => { const v = {}; for (const k of DRAW_ORDER) v[k] = so[k] ? so[k].id : null; return v; };

  const consByField = {};
  FIELDS.forEach(f => { consByField[f.key] = []; });
  CONSTRAINTS.forEach(c => c.fields.forEach(k => consByField[k].push(c)));

  const rand = () => Math.random();
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- 年齢の袋（18〜37を均等に） ---------- */
  function refillAgeBag() {
    const bag = shuffle(DATA.age.map(o => o.id));
    const last = store.history[0] && store.history[0].v.age;
    if (bag[0] === last) { const j = 1 + Math.floor(rand() * (bag.length - 1)); [bag[0], bag[j]] = [bag[j], bag[0]]; }
    store.ageBag = bag;
  }
  function peekAge(exclude) {
    if (!store.ageBag || !store.ageBag.length) refillAgeBag();
    const bad = id => exclude && exclude.has(id);
    if (bad(store.ageBag[0])) {
      const j = store.ageBag.findIndex(id => !bad(id));
      if (j > 0) [store.ageBag[0], store.ageBag[j]] = [store.ageBag[j], store.ageBag[0]];
      else if (j < 0) { // 袋の残りが全部除外対象なら、残りを捨てて補充
        refillAgeBag();
        const i = store.ageBag.findIndex(id => !bad(id));
        if (i > 0) [store.ageBag[0], store.ageBag[i]] = [store.ageBag[i], store.ageBag[0]];
      }
    }
    return store.ageBag[0];
  }
  function consumeAge(id) {
    const i = store.ageBag.indexOf(id);
    if (i >= 0) store.ageBag.splice(i, 1);
    if (!store.ageBag.length) refillAgeBag();
  }

  /* ---------- 制約判定 ---------- */
  // 未確定(undefined)の項目が取り得る値
  function domainOf(k) {
    const f = FIELD[k];
    return f.applicable ? f.options.concat([null]) : f.options;
  }
  function optionOk(k, opt, so) {
    for (const c of consByField[k]) {
      const unknown = c.fields.filter(g => g !== k && so[g] === undefined);
      if (unknown.length > 1) continue;
      const s = Object.assign({}, so); s[k] = opt;
      if (unknown.length === 0) {
        if (!safe(c, s)) return false;
      } else {
        const g = unknown[0];
        let ok = false;
        for (const y of domainOf(g)) { s[g] = y; if (safe(c, s)) { ok = true; break; } }
        if (!ok) return false;
      }
    }
    // 固定された従属項目（トップス・腕など）が「該当なし」にならないようにする
    for (const f of FIELDS) {
      if (f.dep === k && store.locks[f.key] && store.current && store.current[f.key]) {
        const s = Object.assign({}, so); s[k] = opt;
        if (!f.applicable(s)) return false;
      }
    }
    return true;
  }
  function safe(c, s) {
    for (const g of c.fields) {
      if (s[g] === undefined) return true;
      if (s[g] === null && !FIELD[g].applicable) return true;
    }
    try { return !!c.fn(s); } catch (e) { return true; }
  }
  function violations(so) {
    return CONSTRAINTS.filter(c => c.fields.every(g => so[g] !== undefined) && !safe(c, so));
  }

  /* ---------- 重み ---------- */
  function recentCount(k, id) {
    let n = 0;
    for (const h of store.history) if (h.v[k] === id) n++;
    return n;
  }
  function weightsFor(k, cands) {
    const f = FIELD[k];
    const base = cands.map(baseWeight);
    let w = cands.map((o, i) => base[i] * Math.pow(0.45, recentCount(k, o.id)));
    if (f.balance) {
      const st = store.stats[k] || {};
      const score = cands.map((o, i) => ((st[o.id] || 0) + 1) / base[i]);
      const min = Math.min(...score);
      w = w.map((x, i) => x * Math.pow(min / score[i], 2));
    }
    return w;
  }
  function weightedPick(cands, w) {
    const total = w.reduce((a, b) => a + b, 0);
    if (total <= 0) return cands[Math.floor(rand() * cands.length)];
    let r = rand() * total;
    for (let i = 0; i < cands.length; i++) { r -= w[i]; if (r <= 0) return cands[i]; }
    return cands[cands.length - 1];
  }

  function lastValue(k) { return store.history[0] ? store.history[0].v[k] : undefined; }

  /* 1項目を抽選。exclude: 除外するID集合 */
  function pick(k, so, exclude) {
    const f = FIELD[k];
    if (k === 'age') {
      const id = peekAge(exclude);
      return { ok: true, opt: byId('age', id) };
    }
    const valid = f.options.filter(o => optionOk(k, o, so));
    let cands = valid.filter(o => !(exclude && exclude.has(o.id)));
    if (!cands.length) cands = valid;
    if (!cands.length) return { ok: false, opt: f.options[Math.floor(rand() * f.options.length)] };
    return { ok: true, opt: weightedPick(cands, weightsFor(k, cands)) };
  }

  function noRepeatExclude(k, extra) {
    const ex = new Set();
    if (FIELD[k].noRepeat) { const lv = lastValue(k); if (lv) ex.add(lv); }
    if (extra) ex.add(extra);
    return ex;
  }

  /* ---------- 類似度 ---------- */
  function similarity(a, b) {
    let same = 0, n = 0;
    for (const k of SIM_KEYS) {
      if (a[k] == null && b[k] == null) continue;
      n++;
      if (a[k] === b[k]) same++;
    }
    return n ? same / n : 0;
  }
  function maxSimilarity(ids) {
    let m = 0;
    for (const h of store.history) m = Math.max(m, similarity(ids, h.v));
    return m;
  }

  /* ---------- 全体抽選 ---------- */
  /*  fixed: 値を動かさない項目の集合
      free:  この抽選で引く項目（null=fixed以外すべて） */
  function generate(fixed, free) {
    const cur = store.current || {};
    let best = null, bestScore = Infinity;
    for (let a = 0; a < MAX_ATTEMPTS; a++) {
      const so = {};
      for (const k of DRAW_ORDER) {
        if (fixed.has(k) && cur[k] !== undefined) so[k] = byId(k, cur[k]);
      }
      let invalid = 0;
      for (const k of DRAW_ORDER) {
        const f = FIELD[k];
        const isFixed = fixed.has(k) && cur[k] !== undefined;
        const appl = f.applicable ? !!f.applicable(so) : true;
        if (isFixed) {
          if (!(appl && so[k] === null)) { if (!appl) so[k] = null; continue; }
        }
        if (free && !free.has(k) && !isFixed) continue;
        if (!appl) { so[k] = null; continue; }
        so[k] = undefined;
        const r = pick(k, so, noRepeatExclude(k));
        if (!r.ok) invalid++;
        so[k] = r.opt;
      }
      const ids = toIds(so);
      const v = violations(so).length;
      const sim = free ? 0 : maxSimilarity(ids);
      // 直前と同じ値になった noRepeat 項目（固定は除く）
      const rep = FIELDS.filter(f => f.noRepeat && !fixed.has(f.key) && ids[f.key] && ids[f.key] === lastValue(f.key)).length;
      const score = (v + invalid) * 10 + rep * 2 + sim;
      if (v === 0 && invalid === 0 && rep === 0 && sim <= SIM_THRESHOLD) return { ids, attempts: a + 1, sim };
      if (score < bestScore) { bestScore = score; best = { ids, attempts: a + 1, sim }; }
    }
    return best;
  }

  function commit(ids, newEntry, prompt) {
    const prev = store.current || {};
    store.current = ids;
    // 累計回数（変化した項目だけ）
    for (const k of DRAW_ORDER) {
      if (ids[k] && (newEntry || prev[k] !== ids[k])) {
        store.stats[k] = store.stats[k] || {};
        store.stats[k][ids[k]] = (store.stats[k][ids[k]] || 0) + 1;
      }
    }
    if (ids.age !== prev.age || newEntry) consumeAge(ids.age);
    if (newEntry) {
      store.currentT = Date.now();
      store.history.unshift({ t: store.currentT, v: Object.assign({}, ids), prompt: prompt || '' });
      store.history = store.history.slice(0, HISTORY_MAX);
    } else if (store.history[0] && store.history[0].t === store.currentT) {
      store.history[0].v = Object.assign({}, ids);
      if (prompt !== undefined) store.history[0].prompt = prompt;
    }
    save();
  }

  function lockedSet() {
    return new Set(Object.keys(store.locks).filter(k => store.locks[k]));
  }

  /* 全項目抽選 */
  function drawAll() {
    const fixed = store.current ? lockedSet() : new Set();
    return generate(fixed, null);
  }

  /* 制約違反の修復：違反に関わる未固定項目を引き直す */
  function repair(so, protect) {
    for (let iter = 0; iter < 10; iter++) {
      const need = new Set();
      for (const f of FIELDS) {
        if (!f.applicable) continue;
        const appl = !!f.applicable(so);
        if (!appl && so[f.key] !== null) so[f.key] = null;
        if (appl && !so[f.key]) need.add(f.key);
      }
      for (const c of violations(so)) {
        for (const g of c.fields) if (!protect.has(g) && !store.locks[g]) need.add(g);
      }
      if (!need.size) return true;
      for (const k of need) so[k] = undefined;
      for (const k of DRAW_ORDER) {
        if (!need.has(k)) continue;
        const f = FIELD[k];
        if (f.applicable && !f.applicable(so)) { so[k] = null; continue; }
        so[k] = pick(k, so, null).opt;
      }
    }
    return violations(so).length === 0;
  }

  const DRIVERS = new Set(['season', 'location', 'time', 'weather', 'outfitStyle', 'poseType', 'device', 'framing', 'distance', 'camHeight']);

  /* 1項目だけ再抽選 */
  function rerollField(k) {
    if (!store.current) return { ok: false, msg: '先に全体を抽選してね' };
    const f = FIELD[k];
    const so = toObj(store.current);
    if (f.applicable && !f.applicable(so)) return { ok: false, msg: 'この項目は今の組み合わせでは使われません' };
    const curId = store.current[k];
    so[k] = undefined;
    const changedBefore = Object.assign({}, store.current);
    if (k === 'age') {
      so[k] = pick(k, so, noRepeatExclude(k, curId)).opt;
    } else {
      // 通常は他項目をそのままにして成立する候補から。
      // 季節・場所などの「他を左右する項目」は全候補から引き、周りを自動調整する
      const strict = DRIVERS.has(k) ? [] : f.options.filter(o => o.id !== curId && optionOk(k, o, so));
      if (strict.length) {
        const lv = f.noRepeat ? lastValue(k) : null;
        const pool = strict.filter(o => o.id !== lv).length ? strict.filter(o => o.id !== lv) : strict;
        so[k] = weightedPick(pool, weightsFor(k, pool));
      } else {
        // 他の未固定項目を合わせて直す前提で、修復できる候補を探す
        const loose = {};
        for (const g of DRAW_ORDER) loose[g] = (g !== k && store.locks[g]) ? so[g] : undefined;
        let cands = f.options.filter(o => o.id !== curId && optionOk(k, o, loose));
        let done = null;
        for (let t = 0; t < 12 && cands.length && !done; t++) {
          const c = weightedPick(cands, weightsFor(k, cands));
          cands = cands.filter(o => o !== c);
          const trial = Object.assign({}, so); trial[k] = c;
          if (repair(trial, new Set([k]))) done = trial;
        }
        if (!done) {
          const fb = DRIVERS.has(k) ? f.options.filter(o => o.id !== curId && optionOk(k, o, so)) : [];
          if (!fb.length) return { ok: false, msg: '固定中の項目と両立する別の候補がありません' };
          done = Object.assign({}, so); done[k] = weightedPick(fb, weightsFor(k, fb));
        }
        Object.assign(so, done);
      }
    }
    if (!repair(so, new Set([k]))) repair(so, new Set());
    const ids = toIds(so);
    const changed = DRAW_ORDER.filter(g => g !== k && changedBefore[g] !== ids[g]);
    return { ok: true, ids, changed };
  }

  /* カテゴリー単位で再抽選 */
  function rerollCategory(cat) {
    if (!store.current) return { ok: false, msg: '先に全体を抽選してね' };
    const keys = FIELDS.filter(f => f.cat === cat && !store.locks[f.key]).map(f => f.key);
    if (!keys.length) return { ok: false, msg: 'このカテゴリーは全部固定されています' };
    const free = new Set(keys);
    const before = Object.assign({}, store.current);
    // カテゴリー外の未固定項目は一旦未確定として扱い、後で整合を取る
    let best = null;
    for (let a = 0; a < 20; a++) {
      const so = {};
      for (const k of DRAW_ORDER) so[k] = (!free.has(k) && store.locks[k]) ? byId(k, before[k]) : undefined;
      for (const k of DRAW_ORDER) {
        if (!free.has(k)) continue;
        const f = FIELD[k];
        if (f.applicable && so[f.dep] !== undefined && !f.applicable(so)) { so[k] = null; continue; }
        so[k] = pick(k, so, noRepeatExclude(k, before[k])).opt;
      }
      for (const k of DRAW_ORDER) if (so[k] === undefined) so[k] = byId(k, before[k]);
      if (!repair(so, free)) repair(so, new Set());
      const ids = toIds(so);
      const outside = DRAW_ORDER.filter(g => !free.has(g) && before[g] !== ids[g]).length;
      const score = violations(so).length * 100 + outside;
      if (!best || score < best.score) best = { score, ids };
      if (score === 0) break;
    }
    const changed = DRAW_ORDER.filter(g => !free.has(g) && before[g] !== best.ids[g]);
    return { ok: true, ids: best.ids, changed };
  }

  /* モード変更などで今の結果が条件に合わなくなったときに整える */
  function fixCurrent() {
    if (!store.current) return null;
    const so = toObj(store.current);
    const before = Object.assign({}, store.current);
    repair(so, new Set());
    const ids = toIds(so);
    return { ok: true, ids, changed: DRAW_ORDER.filter(g => before[g] !== ids[g]) };
  }

  function resetHistory() {
    store.history = [];
    store.stats = {};
    store.ageBag = [];
    store.currentT = 0;
    save();
  }

  return {
    load, save, get store() { return store; }, byId, toObj, toIds,
    drawAll, rerollField, rerollCategory, fixCurrent, commit, resetHistory, violations, maxSimilarity, similarity,
    lensFits,
  };
})();
