'use strict';
(async () => {
  const cfg = self.LEARNING, STUDY = 'learning-ccdv-f-study', FILE = cfg.course + '/bundle.json', STAMP = 'learning-bundle-' + cfg.course;
  const $ = id => document.getElementById(id), account = new URLSearchParams(location.search).has('account');
  const view = name => { for (const s of document.querySelectorAll('[data-view]')) s.hidden = s.dataset.view !== name; document.querySelector('[data-view="' + name + '"] input:not([type=file])')?.focus() };
  const say = (text, bad) => { $('message').textContent = text || ''; $('message').className = bad ? 'bad' : '' };
  if (!cfg.url || !cfg.publishableKey) return view('unavailable');
  if (!('serviceWorker' in navigator) || !self.caches) { view('unavailable'); return say('This browser cannot open the study pages. Private windows often block them. Try a normal window.', true) }

  const recovering = /[#&]type=recovery/.test(location.hash);
  const { client, sync, forget, pending } = self.learningSync, bucket = client.storage.from('learning');
  const cached = async () => (await (await caches.open(STUDY)).keys()).length > 0;
  const open = () => location.replace(cfg.start);

  async function install(text) {
    const bundle = JSON.parse(text);
    if (bundle.format !== 'learning-bundle-1' || bundle.course !== cfg.course || !bundle.files['Start-Here.html']) throw Error('This is not a study file for this course.');
    const cache = await caches.open(STUDY), keep = new Set();
    for (const [path, f] of Object.entries(bundle.files)) {
      const url = new URL('study/' + path.split('/').map(encodeURIComponent).join('/'), location.origin + location.pathname).href;
      const bytes = Uint8Array.from(atob(f.data), c => c.charCodeAt(0)); keep.add(url);
      await cache.put(url, new Response(bytes, { headers: { 'Content-Type': f.type, 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' } }));
    }
    for (const r of await cache.keys()) if (!keep.has(r.url)) await cache.delete(r);
    return bundle.built;
  }
  async function start() {
    view('working'); say('Checking your progress…');
    navigator.storage?.persist?.();
    await navigator.serviceWorker.register('sw.js', { scope: './' }); await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) await new Promise(r => { navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }); setTimeout(r, 3000) });
    const state = await sync(), have = await cached();
    if (state === 'signed-out') { say(''); return view('signin') }
    const { data: list, error } = await bucket.list(cfg.course);
    if (error) { if (have) return account ? manage('Offline. You can keep studying on this device.') : open(); view('signin'); return say('Could not reach the study server. Check your connection and try again.', true) }
    const remote = list.find(f => f.name === 'bundle.json');
    if (!remote) return manage('No study files yet. Choose the file ccdv-f-bundle.json to add them.');
    if (!have || localStorage.getItem(STAMP) !== remote.updated_at) {
      say('Loading the study pages…');
      const { data, error: e } = await bucket.download(FILE, { cacheNonce: remote.updated_at });
      if (e) { if (!have) { view('signin'); return say('The study files could not be downloaded. Try again.', true) } }
      else { await install(await data.text()); localStorage.setItem(STAMP, remote.updated_at) }
    }
    account ? manage('') : open();
  }
  async function manage(text, bad) { $('continue').hidden = !await cached(); view('account'); say(text, bad) }

  $('signin').onsubmit = async e => {
    e.preventDefault(); say('Signing in…');
    const { error } = await client.auth.signInWithPassword({ email: $('email').value.trim(), password: $('password').value });
    $('password').value = '';
    if (error) return say(error.status === 400 ? 'That email and password do not match.' : error.status === 429 ? 'Too many attempts. Wait a few minutes and try again.' : 'Could not sign in. Check your connection and try again.', true);
    start().catch(fail);
  };
  $('forgot').onclick = async () => {
    const email = $('email').value.trim();
    if (!email) { $('email').focus(); return say('Enter your email first.', true) }
    const { error } = await client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname });
    say(error ? 'The reset email could not be sent. Try again later.' : 'If that account exists, a reset link is on its way.', !!error);
  };
  $('newpass').onsubmit = async e => {
    e.preventDefault();
    const { error } = await client.auth.updateUser({ password: $('newpassword').value });
    if (error) return say(error.message, true);
    $('newpassword').value = ''; history.replaceState(null, '', location.pathname); start().catch(fail);
  };
  $('upload').onchange = async e => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    try {
      say('Uploading…'); const text = await file.text(), b = JSON.parse(text);
      if (b.format !== 'learning-bundle-1' || b.course !== cfg.course) throw Error('Choose the file ccdv-f-bundle.json.');
      const { error } = await bucket.upload(FILE, new Blob([text], { type: 'application/json' }), { upsert: true, cacheControl: '0' });
      if (error) throw Error('Upload failed: ' + error.message);
      const built = await install(text), { data: list } = await bucket.list(cfg.course);
      localStorage.setItem(STAMP, list?.find(f => f.name === 'bundle.json')?.updated_at || '');
      manage('Study files updated. Version ' + built + '.');
    } catch (err) { manage(err instanceof SyntaxError ? 'Choose the file ccdv-f-bundle.json.' : err.message, true) }
  };
  $('signout').onclick = async () => {
    say('Saving your progress…'); await sync();
    if (pending() && !confirm('Some progress has not been synced yet. Signing out deletes it from this device. Sign out anyway?')) return say('Still signed in.');
    await client.auth.signOut({ scope: 'local' });
    forget(); localStorage.removeItem(STAMP); await caches.delete(STUDY);
    view('signin'); say('Signed out. Study pages and progress were removed from this device.');
  };
  const fail = err => { console.error(err); view('signin'); say('Something went wrong. Reload the page and try again.', true) };

  if (recovering) {
    const { data: { session } } = await client.auth.getSession();
    if (session) return view('newpass');
    view('signin'); return say('That reset link has expired. Request a new one.', true);
  }
  const { data: { session }, error } = await client.auth.getSession();
  if (session || error && await cached()) start().catch(fail); else { view('signin'); if (/error_code=/.test(location.hash)) say('That reset link has expired. Request a new one.', true) }
})();
