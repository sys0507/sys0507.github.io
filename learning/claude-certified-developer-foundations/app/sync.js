'use strict';
// Keeps study progress on this device and in the owner's private table. Loaded before each study page's own scripts.
(() => {
  const cfg = self.LEARNING, here = document.currentScript.src, app = new URL('./', here).href;
  const onStudyPage = location.href.startsWith(app + 'study/');
  const META = 'learning-sync-' + cfg.course;
  const mine = k => /^(ccdv-en-|ccdv-deck-|ccdv-minutes$|enPlan)/.test(k);
  const HIST = 'ccdv-en-history', RUNS = 'ccdv-en-1', DECK = 'ccdv-deck-v1', MINUTES = 'ccdv-minutes';
  const hash = location.hash; // the client clears it while signing in from a reset link
  const client = supabase.createClient(cfg.url, cfg.publishableKey, { auth: { storageKey: 'learning-auth', detectSessionInUrl: !onStudyPage } });

  const proto = Storage.prototype, rawSet = proto.setItem, rawRemove = proto.removeItem, rawGet = proto.getItem;
  const get = k => rawGet.call(localStorage, k), set = (k, v) => v === null ? rawRemove.call(localStorage, k) : rawSet.call(localStorage, k, v);
  const meta = () => { try { return JSON.parse(get(META)) || {} } catch { return {} } };
  const saveMeta = m => set(META, JSON.stringify(m));
  let timer, touched = false, running = null, out = false;
  // Signing out in any tab removes META. Other open study pages then stop saving and return to sign-in.
  if (onStudyPage && get(META) === null) saveMeta({});
  function signedOut() {
    if (!out && onStudyPage && get(META) === null) { out = true; clearTimeout(timer); location.replace(app) }
    return out;
  }

  // meta[key] = {t: last change, d: 1 while not yet uploaded, b: minutes at the last sync}
  function mark(k) { const m = meta(); m[k] = { ...m[k], t: Math.max(Date.now(), (m[k]?.t || 0) + 1), d: 1 }; saveMeta(m); show('saving'); clearTimeout(timer); timer = setTimeout(sync, 1500) }
  proto.setItem = function (k, v) {
    const track = this === localStorage && mine(k = String(k)), before = track ? get(k) : null;
    if (track && signedOut()) return;
    rawSet.call(this, k, v); if (track && before !== String(v)) mark(k);
  };
  proto.removeItem = function (k) {
    const track = this === localStorage && mine(k = String(k)) && get(k) !== null;
    if (track && signedOut()) return;
    rawRemove.call(this, k); if (track) mark(k);
  };

  const parse = (v, f) => { try { return JSON.parse(v) ?? f } catch { return f } };
  const id = h => h.id || h.set + '-' + h.time;
  // Both devices changed the same record: combine what can be combined, otherwise the later change wins.
  function merge(k, local, remote, newerLocal, base) {
    const pick = newerLocal ? local : remote;
    if (local === null || remote === null) return pick;
    if (k === HIST) {
      const all = new Map();
      for (const h of [...parse(remote, []), ...parse(local, [])]) { const o = all.get(id(h)); if (!o || o.status !== 'submitted') all.set(id(h), h) }
      return JSON.stringify([...all.values()].sort((a, b) => a.time - b.time));
    }
    if (k === RUNS) {
      const a = parse(local, {}), b = parse(remote, {}), out = { ...b };
      for (const [i, x] of Object.entries(a)) { const y = b[i]; if (!y || x.time > y.time || x.time === y.time && (x.end && !y.end || !!x.end === !!y.end && newerLocal)) out[i] = x }
      return JSON.stringify(out);
    }
    if (k === DECK) {
      const a = parse(local, {}), b = parse(remote, {}), out = { ...b };
      for (const [i, c] of Object.entries(a)) if (!b[i] || (c.last || 0) > (b[i].last || 0)) out[i] = c;
      return JSON.stringify(out);
    }
    if (k === MINUTES) return String(Math.max(0, Number(remote) + Number(local) - (base ?? 0)));
    return pick;
  }

  async function run() {
    const { data: { session }, error } = await client.auth.getSession();
    if (!session) return error && navigator.onLine && error.status >= 400 && error.status < 500 || !error ? 'signed-out' : 'offline';
    const { data: rows, error: e1 } = await client.from('study_progress').select('key,value,modified_at').eq('course', cfg.course).limit(1000);
    if (signedOut()) return 'signed-out';
    if (e1) return 'offline';
    let m = meta(), changed = false;
    // Progress that was here before the first sync counts as a local change.
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (mine(k) && !m[k]) m[k] = { t: 1, d: 1 } }
    for (const r of rows) {
      if (!mine(r.key)) continue;
      const l = m[r.key], local = get(r.key), t = Number(r.modified_at);
      if (l && !l.d && l.t === t) continue;
      const next = l?.d ? merge(r.key, local, r.value, l.t > t, l.b) : r.value;
      if (next !== local) { set(r.key, next); changed = true }
      m[r.key] = next === r.value ? { t, d: 0 } : { t: Math.max(l.t, t + 1), d: 1 };
      if (r.key === MINUTES) m[r.key].b = Number(r.value) || 0;
    }
    saveMeta(m);
    const sent = Object.entries(m).filter(([, x]) => x.d).map(([k, x]) => ({ user_id: session.user.id, course: cfg.course, key: k, value: get(k), modified_at: x.t }));
    if (sent.length) {
      const { error: e2 } = await client.from('study_progress').upsert(sent);
      if (signedOut()) return 'signed-out';
      if (e2) return 'offline';
      m = meta();
      for (const s of sent) if (m[s.key]?.t === s.modified_at) { m[s.key].d = 0; if (s.key === MINUTES) m[s.key].b = Number(s.value) || 0 }
      saveMeta(m);
    }
    if (changed && onStudyPage) refresh();
    return Object.values(meta()).some(x => x.d) ? 'saving' : 'synced';
  }
  // One sync at a time, across all open tabs.
  function sync() {
    clearTimeout(timer);
    if (signedOut()) return Promise.resolve('signed-out');
    if (running) return running;
    running = (navigator.locks ? navigator.locks.request(META, run) : run()).catch(() => 'offline').then(s => {
      running = null; show(s);
      if (s === 'saving') timer = setTimeout(sync, 1500);
      if (s === 'offline') timer = setTimeout(sync, 30000);
      return s;
    });
    return running;
  }
  function refresh() {
    if (document.getElementById('metrics') && typeof self.display === 'function') return self.display();
    let last = 0; try { last = Number(sessionStorage.getItem('learning-reload')) } catch {}
    if (!touched && Date.now() - last > 10000) { sessionStorage.setItem('learning-reload', Date.now()); location.reload(); return }
    if (document.getElementById('learningNewer')) return;
    const bar = document.createElement('div'); bar.id = 'learningNewer'; bar.setAttribute('role', 'status');
    bar.innerHTML = 'Newer progress arrived from another device. <button type=button>Reload this page</button>';
    bar.querySelector('button').onclick = () => location.reload(); document.body.append(bar);
    if (pill) pill.style.bottom = bar.offsetHeight + 14 + 'px';
  }

  const words = { synced: 'Synced', saving: 'Saving…', offline: 'Saved on this device · will sync later', 'signed-out': 'Sign in to sync' };
  let pill, state = 'saving';
  function show(s) { state = s; if (!pill) return; pill.dataset.state = s; pill.textContent = words[s]; pill.title = 'Account and study files' }
  const api = self.learningSync = { client, sync, app, hash, forget() { for (const k of Object.keys(localStorage)) if (mine(k)) set(k, null); set(META, null) }, pending: () => Object.values(meta()).some(x => x.d) };
  if (!onStudyPage) return;

  for (const ev of ['input', 'pointerdown', 'keydown']) addEventListener(ev, () => { touched = true }, { capture: true, once: true });
  addEventListener('DOMContentLoaded', () => {
    const css = document.createElement('style');
    css.textContent = '#learningPill{position:fixed;right:.9rem;bottom:.9rem;z-index:50;padding:.3rem .75rem;border:1px solid #AAB6B2;border-radius:99px;background:#FAFBFA;color:#4A5760;font:600 .8rem/1.4 "Schibsted Grotesk",system-ui,sans-serif;text-decoration:none}#learningPill::before{content:"";display:inline-block;width:.5rem;height:.5rem;margin-right:.45rem;border-radius:50%;background:#63707A}#learningPill[data-state=synced]::before{background:#0E6E80}#learningPill[data-state=offline]::before,#learningPill[data-state=signed-out]::before{background:#A8336E}#learningNewer{position:fixed;inset:auto 0 0;z-index:60;padding:.8rem 1rem;background:#1C2830;color:#FAFBFA;text-align:center}#learningNewer button{margin-left:.6rem}@media print{#learningPill,#learningNewer{display:none!important}}';
    pill = document.createElement('a'); pill.id = 'learningPill'; pill.href = app + '?account'; document.head.append(css); document.body.append(pill); show(state);
  });
  sync().then(s => { if (s === 'signed-out' && navigator.onLine) location.replace(app) });
  addEventListener('online', sync);
  addEventListener('storage', signedOut);
  document.addEventListener('visibilitychange', () => { if (!document.hidden || api.pending()) sync() });
})();
