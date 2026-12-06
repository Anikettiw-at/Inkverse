/* InkVerse SPA — vanilla JS, hash router. All user-supplied text goes through esc() before touching innerHTML. */
(() => {
const $ = (s, r = document) => r.querySelector(s);
const isText = t => ['novel', 'magazine', 'poetry'].includes(t);
const TYPE_CHIP = { comic: '🎨 Comic', novel: '📖 Web novel', magazine: '📰 Magazine', poetry: '🪶 Poetry' };
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = c => '$' + (c / 100).toFixed(2);
const ago = t => { const s = (Date.now() - t) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + 'm ago'; if (s < 86400) return Math.floor(s / 3600) + 'h ago'; return Math.floor(s / 86400) + 'd ago'; };
const dt = t => new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
const COLORS = ['#ff6b6b', '#5f27cd', '#10ac84', '#ee5253', '#ff9f43', '#0abde3', '#c56cf0', '#576574'];
const avatar = n => `<div class="avatar" style="background:${COLORS[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length]}">${esc(n[0].toUpperCase())}</div>`;

const S = { user: null, token: localStorage.getItem('iv_token'), cfg: null, notifs: [], ws: null };
try { document.documentElement.dataset.theme = localStorage.getItem('iv_theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'); } catch {}

async function api(path, { method = 'GET', body, form } = {}) {
  const headers = {}; if (S.token) headers.Authorization = 'Bearer ' + S.token;
  let payload; if (form) payload = form; else if (body) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body); }
  const r = await fetch('/api' + path, { method, headers, body: payload });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(data.error || 'Something went wrong'); e.status = r.status; throw e; }
  return data;
}
function toast(msg, type = '') { const t = document.createElement('div'); t.className = 'toast ' + type; t.textContent = msg; $('#toasts').append(t); setTimeout(() => { t.style.transition = 'all .4s'; t.style.opacity = 0; t.style.transform = 'translateX(100%)'; setTimeout(() => t.remove(), 400); }, 3800); }
const guard = fn => async (...a) => { try { return await fn(...a); } catch (e) { if (e.status === 402 && /enough coins/i.test(e.message) && typeof buyCoins === 'function') return buyCoins({ reason: 'You don’t have enough coins for that.' }); toast(e.message, 'err'); } };
function coinBurst(x, y) { for (let i = 0; i < 9; i++) { const c = document.createElement('div'); c.className = 'coin-burst'; c.textContent = '🪙'; c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.setProperty('--dx', (Math.random() * 240 - 120) + 'px'); c.style.setProperty('--dy', (-60 - Math.random() * 160) + 'px'); document.body.append(c); setTimeout(() => c.remove(), 1000); } }

// ---------------- reveal-on-scroll ----------------
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
function reveal(root = document) { $$('.scard,.chapter,.comic img,.novel-body p', root).forEach((el, i) => { if (!el.classList.contains('in')) { el.style.transitionDelay = Math.min(i % 12, 8) * 55 + 'ms'; io.observe(el); } }); }

// ---------------- modal ----------------
function modal(html, onMount) {
  const bg = document.createElement('div'); bg.className = 'modal-bg'; bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  const close = () => { bg.style.opacity = 0; setTimeout(() => bg.remove(), 200); };
  bg.addEventListener('mousedown', e => { if (e.target === bg) close(); });
  document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
  $('#modal-root').append(bg); onMount?.(bg.firstElementChild, close); return close;
}

// ---------------- series card ----------------
function card(s) {
  const blur = s.mature && !(S.user?.adult) ? 'mature-blur' : '';
  return `<a class="scard ${blur}" href="#/series/${s.id}"><div class="thumb"><span class="tag ${s.type}">${s.type}</span>${s.mature ? '<span class="tag m">18+</span>' : ''}<img class="cv" loading="lazy" src="${esc(s.cover)}" alt="${esc(s.title)} cover"></div>
  <div class="meta"><h3>${esc(s.title)}</h3><small>${esc(s.creator)} · ${s.rating ? '★ ' + s.rating : 'New'}</small></div></a>`;
}
const skeleton = n => `<div class="grid">${'<div class="shimmer"></div>'.repeat(n)}</div>`;

// ---------------- navigation ----------------
async function refreshMe() {
  if (!S.token) { S.user = null; return; }
  try { S.user = await api('/me'); S.notifs = await api('/notifications'); } catch { S.token = null; S.user = null; localStorage.removeItem('iv_token'); }
}
function renderNav() {
  const u = S.user, unread = S.notifs.filter(n => !n.read).length, cur = location.hash.split('/')[1] || '';
  const link = (h, t, k = h) => `<a href="#/${h}" class="${cur === k ? 'active' : ''}">${t}</a>`;
  $('#nav').innerHTML = `
    <button class="pill burger" id="burger" aria-label="Menu">☰</button>
    <a class="logo" href="#/"><b>INK</b>VERSE</a>
    <nav class="nav-links" id="links">${link('', 'Home')}${link('browse', 'Browse')}${link('schedule', '📅 Daily')}${link('rankings', '🏆 Top')}${link('channels', 'Channels 💬')}${u ? link('library', 'Library') : ''}${u && u.role !== 'reader' ? link('studio', 'Studio ✏️') : ''}${u?.role === 'admin' ? link('admin', 'Admin 🛡️') : ''}${u ? `<a href="#/wallet" class="m-only ${cur === 'wallet' ? 'active' : ''}">Wallet 🪙</a>` : ''}
      <form class="search m-only" id="msform" role="search"><input id="mq" type="search" placeholder="Search comics & novels" aria-label="Search"></form><button class="pill m-only" id="mtheme" type="button">🌓 Toggle theme</button></nav>
    <div class="nav-right">
      <form class="search" id="sform"><input id="q" type="search" placeholder="Search comics & novels" aria-label="Search"></form>
      <button class="pill" id="theme" title="Toggle theme" aria-label="Toggle theme">🌓</button>
      ${u ? `<a class="pill" href="#/wallet" title="Wallet — buy coins">🪙 <span>${u.coins}</span><b class="plus" aria-label="Buy coins">＋</b></a>
        <button class="pill" id="bell" aria-label="Notifications">🔔${unread ? `<span class="badge">${unread}</span>` : ''}</button>
        <button class="pill" id="me">${esc(u.username)} <span class="lbl muted">▾</span></button>` : `<button class="btn small" id="login">Log in / Sign up</button>`}
    </div>`;
  $('#burger').onclick = () => $('#links').classList.toggle('open');
  $$('#links a').forEach(a => a.onclick = () => $('#links').classList.remove('open'));
  const toggleTheme = () => { const d = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = d; try { localStorage.setItem('iv_theme', d); } catch {} };
  $('#theme').onclick = toggleTheme; $('#mtheme').onclick = () => { toggleTheme(); $('#links').classList.remove('open'); };
  $('#sform').onsubmit = e => { e.preventDefault(); location.hash = '#/browse?q=' + encodeURIComponent($('#q').value); };
  $('#msform').onsubmit = e => { e.preventDefault(); $('#links').classList.remove('open'); location.hash = '#/browse?q=' + encodeURIComponent($('#mq').value); };
  if (u) { $('#bell').onclick = showNotifs; $('#me').onclick = showMenu; } else $('#login').onclick = () => authModal();
  bindSuggest();
}
function renderFooter() {
  $('#footer').innerHTML = `<div><a href="#/terms">Terms & Community Guidelines</a><a href="#/creators">Creator Program</a><a href="#/dmca">Copyright / DMCA</a><a href="#/privacy">Privacy</a><a href="#/downloads">⬇ Downloads</a></div><p style="margin-top:12px">© ${new Date().getFullYear()} InkVerse${(S.cfg?.gateways || []).some(g => g.id !== 'demo') ? ' · Secure payments by ' + S.cfg.gateways.filter(g => g.id !== 'demo').map(g => g.provider).join(' & ') : ' — demo platform. Payments are simulated.'}</p>`;
}
const showNotifs = guard(async () => {
  const list = S.notifs;
  modal(`<h2>Notifications</h2>${list.length ? list.map(n => `<div class="notif ${n.read ? '' : 'unread'}">${n.link ? `<a href="${esc(n.link)}">${esc(n.text)}</a>` : esc(n.text)}<br><small class="muted">${ago(n.created_at)}</small></div>`).join('') : '<p class="muted">Nothing yet.</p>'}`);
  await api('/notifications/read', { method: 'POST' }); S.notifs = S.notifs.map(n => ({ ...n, read: 1 })); renderNav();
});
function showMenu() {
  const u = S.user;
  modal(`<h2>${esc(u.username)}</h2><p class="muted">${u.role === 'admin' ? 'Moderator / Admin' : u.role === 'creator' ? 'Creator' : 'Reader'} · strikes: ${u.strikes}</p>
  <form class="form" id="prof" style="margin-top:14px"><label>Bio<textarea name="bio" maxlength="300">${esc(u.bio)}</textarea></label>
  <label class="check"><input type="checkbox" name="adult" ${u.adult ? 'checked' : ''}> I am 18 or older (needed to view mature series)</label>
  <button class="btn">Save profile</button></form>
  <h3 style="margin-top:18px">🏅 Achievements</h3><div id="bdg" class="row" style="margin-top:8px"><span class="muted">Loading…</span></div>
  ${u.strikes || u.muted_until > Date.now() ? `<h3 style="margin-top:18px">⚖️ Appeal a strike</h3><form class="form" id="apf" style="margin-top:8px"><textarea name="text" minlength="20" maxlength="1000" placeholder="Explain why the moderation action was a mistake…" required></textarea><button class="btn ghost small">Submit appeal</button></form>` : ''}
  <div class="row" style="margin-top:14px">${u.requested_role ? `<span class="chip">⏳ ${ROLE_LABEL[u.requested_role]} request waiting for admin</span>` : `${u.role === 'reader' ? '<button class="btn ghost" id="bc">Become a creator ✏️</button>' : ''}${u.role !== 'admin' ? '<button class="btn ghost" id="ba">Request admin 🛡️</button>' : ''}`}<button class="btn ghost" id="lo">Log out</button></div>`, (m, close) => {
    api('/me/badges').then(b => { $('#bdg', m).innerHTML = b.map(x => `<span class="chip ${x.earned ? 'active' : ''}" title="${esc(x.desc)}" style="${x.earned ? '' : 'opacity:.45;filter:grayscale(1)'}">${x.icon} ${esc(x.name)}</span>`).join(''); }).catch(() => {});
    $('#apf', m)?.addEventListener('submit', guard(async e => { e.preventDefault(); await api('/appeals', { method: 'POST', body: { text: e.target.text.value } }); toast('Appeal submitted. A moderator will review it.', 'ok'); close(); }));
    $('#prof', m).onsubmit = guard(async e => { e.preventDefault(); const f = new FormData(e.target); S.user = await api('/me', { method: 'PATCH', body: { bio: f.get('bio'), adult: f.get('adult') === 'on' } }); toast('Profile saved', 'ok'); close(); renderNav(); });
    $('#lo', m).onclick = () => { localStorage.removeItem('iv_token'); S.token = null; S.user = null; S.notifs = []; close(); renderNav(); route(); };
    const ask = role => guard(async () => { const r = await api('/me/request-role', { method: 'POST', body: { role } }); S.user = r.user; close(); renderNav(); pendingNotice(r.pending, ROLE_LABEL[S.user.role]); });
    $('#bc', m)?.addEventListener('click', ask('creator')); $('#ba', m)?.addEventListener('click', ask('admin'));
  });
}
function authModal(mode = 'login', after) {
  modal(`<h2>${mode === 'login' ? 'Welcome back' : 'Join InkVerse'}</h2>
  <form class="form" id="af" method="post">${mode === 'register' ? `<label>Username<input name="username" required minlength="3" maxlength="24" autocomplete="username"></label><label>Email<input name="email" type="email" required></label>` : '<label>Username or email<input name="login" required autocomplete="username"></label>'}
  <label>Password<input name="password" type="password" required minlength="8" autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}"></label>
  <div><b style="font-size:13px">${mode === 'login' ? 'Log in as' : 'Join as'}</b><div class="row role-pick" style="margin-top:8px;gap:8px">${[['reader', '👤 User'], ['creator', '✏️ Creator'], ['admin', '🛡️ Admin']].map(([v, t], i) => `<label class="chip ${i ? '' : 'active'}"><input type="radio" name="role" value="${v}" ${i ? '' : 'checked'} style="display:none">${t}</label>`).join('')}</div><small class="muted">Creator and Admin need an admin's approval. Until then you use InkVerse as a User.</small></div>
  ${mode === 'register' ? `
  <label class="check"><input type="checkbox" name="adult"> I am 18+ (enables mature series)</label>
  <label class="check"><input type="checkbox" name="terms" required> I accept the <a href="#/terms" target="_blank" style="text-decoration:underline">Terms & Community Guidelines</a></label>` : ''}
  <button class="btn">${mode === 'login' ? 'Log in' : 'Create account'}</button>${mode === 'login' ? '<a href="#" id="fg" class="muted" style="font-size:13px;text-align:center;text-decoration:underline">Forgot your password?</a>' : ''}</form>
  <p class="muted" style="margin-top:14px;font-size:13px">${mode === 'login' ? `New here? <a href="#" id="sw" style="text-decoration:underline">Create an account</a>` : `Have an account? <a href="#" id="sw" style="text-decoration:underline">Log in</a>`}</p>`, (m, close) => {
    $('#sw', m).onclick = e => { e.preventDefault(); close(); authModal(mode === 'login' ? 'register' : 'login', after); };
    $('#fg', m)?.addEventListener('click', e => { e.preventDefault(); close(); modal(`<h2>Reset password</h2><form class="form" id="ff"><label>Account email<input name="email" type="email" required></label><button class="btn">Send reset link</button></form>`, (mm, c2) => {
      $('#ff', mm).onsubmit = guard(async ev => { ev.preventDefault(); await api('/auth/forgot', { method: 'POST', body: { email: ev.target.email.value } }); c2(); toast('If that email exists, a reset link is on its way.', 'ok'); }); }); });
    $$('.role-pick input', m).forEach(i => i.onchange = () => $$('.role-pick label', m).forEach(l => l.classList.toggle('active', l.contains(i) ? i.checked : false)));
    $('#af', m).onsubmit = guard(async e => {
      e.preventDefault(); const f = new FormData(e.target);
      const body = mode === 'login' ? { login: f.get('login'), password: f.get('password'), role: f.get('role') } : { username: f.get('username'), email: f.get('email'), password: f.get('password'), role: f.get('role'), adult: f.get('adult') === 'on', acceptTerms: f.get('terms') === 'on', ref: (() => { try { return localStorage.getItem('iv_ref') || undefined; } catch { return undefined; } })() };
      const r = await api('/auth/' + mode, { method: 'POST', body });
      S.token = r.token; localStorage.setItem('iv_token', r.token); close(); await refreshMe(); renderNav(); toast('Welcome, ' + r.user.username + '!', 'ok'); route(); after?.();
      if (r.pending) pendingNotice(r.pending, r.role_name);
    });
  });
}
const ROLE_LABEL = { reader: 'User', creator: 'Creator', admin: 'Admin' };
function pendingNotice(want, current) {
  modal(`<h2>⏳ Waiting for approval</h2><p style="margin-top:10px">You need an admin's approval to become <b>${ROLE_LABEL[want]}</b>.</p><p style="margin-top:8px">Right now you are logged in as <b>${esc(current)}</b>. We'll send you a notification as soon as an admin accepts your request.</p><button class="btn" id="okp" style="margin-top:16px">OK, got it</button>`, (m, close) => { $('#okp', m).onclick = close; });
}
const needLogin = () => { if (!S.user) { authModal(); return false; } return true; };

// ---------------- router ----------------
const routes = [];
const on = (re, fn) => routes.push([re, fn]);
let routeToken = 0;
async function route() {
  const view = $('#view'); const t = ++routeToken;
  const [path, qs] = (location.hash.slice(1) || '/').split('?'); const params = new URLSearchParams(qs || '');
  window.scrollTo({ top: 0 }); $('#progress').style.width = '0'; document.body.classList.remove('sepia');
  if (S.ws && !path.startsWith('/channel/')) { S.ws.close(); S.ws = null; }
  renderNav();
  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (m) {
      view.innerHTML = `<div class="wrap">${skeleton(6)}</div>`;
      try { const html = await fn(m, params); if (t !== routeToken) return; if (html !== undefined) { view.innerHTML = `<div class="page-enter">${html.html ?? html}</div>`; reveal(view); html.mount?.(view); } }
      catch (e) { if (t === routeToken) view.innerHTML = `<div class="wrap page-enter"><div class="card"><h2>😕 ${esc(e.message)}</h2><p class="muted" style="margin:10px 0 18px">${e.status === 401 ? 'Please log in to continue.' : ''}</p><a class="btn" href="#/">Back home</a></div></div>`; }
      view.focus({ preventScroll: true }); return;
    }
  }
  view.innerHTML = `<div class="wrap"><div class="card"><h2>404 — page not found</h2><a class="btn" href="#/">Go home</a></div></div>`;
}

const checkin = guard(async e => {
  const r = await api('/checkin', { method: 'POST' }); S.user.coins = r.coins; S.user.streak = r.streak; S.user.can_checkin = false;
  coinBurst(e.clientX, e.clientY); toast(`+${r.reward} coins! Day ${r.streak} of your streak 🔥`, 'ok'); renderNav(); e.target.textContent = 'Claimed today ✓'; e.target.disabled = true;
});

// live search suggestions (debounced)
function bindSuggest() {
  const input = $('#q'), form = $('#sform'); if (!input) return; let t, box = document.createElement('div');
  box.style.cssText = 'position:absolute;top:44px;left:0;right:0;background:var(--card);border:1px solid var(--line);border-radius:14px;box-shadow:var(--shadow);overflow:hidden;z-index:120;display:none;min-width:280px';
  form.append(box);
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(async () => {
    if (input.value.trim().length < 2) { box.style.display = 'none'; return; }
    const r = await fetch('/api/search/suggest?q=' + encodeURIComponent(input.value.trim())).then(r => r.json()).catch(() => []);
    box.innerHTML = r.map(s => `<a href="#/series/${s.id}" style="display:flex;gap:10px;align-items:center;padding:8px 12px"><img src="${esc(s.cover)}" alt="" width="30" height="40" style="object-fit:cover;border-radius:6px"><span><b style="font-size:13px">${esc(s.title)}</b><br><small class="muted">${s.type} · ${esc(s.creator)}</small></span></a>`).join('') || '<div class="muted" style="padding:12px">No matches</div>';
    box.style.display = 'block'; }, 200); });
  box.addEventListener('click', () => { box.style.display = 'none'; input.value = ''; });
  input.addEventListener('blur', () => setTimeout(() => box.style.display = 'none', 200));
}

// ---------------- HOME ----------------
on(/^\/?$/, async () => {
  const [trending, fresh, top] = await Promise.all([api('/series?sort=trending'), api('/series?sort=new'), api('/series?sort=top')]);
  let lib = null, recs = []; if (S.user) [lib, recs] = await Promise.all([api('/library').catch(() => null), api('/recommendations').catch(() => [])]);
  const heroes = trending.slice(0, 4);
  const ckCard = S.user ? `<div class="card row" style="margin-top:20px;justify-content:space-between"><div><b>🔥 Daily check-in</b> <span class="muted">· ${S.user.streak}-day streak · 7-day ladder pays up to 30 coins</span></div><button class="btn small" id="ck" ${S.user.can_checkin ? '' : 'disabled'}>${S.user.can_checkin ? 'Claim free coins' : 'Claimed today ✓'}</button></div>` : '';
  const html = `<div class="wrap">
  <div class="hero" id="hero">${heroes.map((s, i) => `<div class="slide ${i ? '' : 'active'}"><div class="bg" style="background-image:url('${esc(s.cover)}')"></div><img class="cover" src="${esc(s.cover)}" alt=""><div>
    <span class="chip active">🔥 Trending #${i + 1}</span><h1>${esc(s.title)}</h1><p>${esc(s.synopsis)}</p>
    <div class="row"><a class="btn" href="#/series/${s.id}">Start reading →</a><span>${s.genres.map(esc).join(' · ')} · ★ ${s.rating || '—'}</span></div></div></div>`).join('')}
    <button class="hero-arrow" style="left:14px" id="hp" aria-label="Previous">‹</button><button class="hero-arrow" style="right:14px" id="hn" aria-label="Next">›</button>
    <div class="dots">${heroes.map((_, i) => `<button class="${i ? '' : 'active'}" aria-label="Slide ${i + 1}"></button>`).join('')}</div></div>
  ${ckCard}
  ${recs.length ? `<div class="section-head"><h2>✨ Picked for you</h2><span class="muted">Based on what you read, like & follow</span></div><div class="hscroll">${recs.map(s => `<div>${card(s)}<small class="muted" style="display:block;margin-top:-4px">${esc(s.reason)}</small></div>`).join('')}</div>` : ''}
  ${lib?.continue?.length ? `<div class="section-head"><h2>Continue reading</h2></div><div class="hscroll">${lib.continue.map(card).join('')}</div>` : ''}
  <div class="section-head"><h2>🔥 Trending now</h2><a class="muted" href="#/browse?sort=trending">See all →</a></div><div class="hscroll">${trending.map(card).join('')}</div>
  <div class="section-head"><h2>🆕 Fresh updates</h2><a class="muted" href="#/browse?sort=new">See all →</a></div><div class="hscroll">${fresh.map(card).join('')}</div>
  <div class="section-head"><h2>⭐ Top rated</h2></div><div class="hscroll">${top.map(card).join('')}</div>
  <div class="section-head"><h2>Browse by genre</h2></div><div>${S.cfg.genres.map(g => `<a class="chip" href="#/browse?genre=${encodeURIComponent(g)}">${g}</a>`).join('')}</div>
  <div class="banner"><div><h2>Create. Publish. Get paid.</h2><p style="margin:14px 0 22px;opacity:.9">Upload comics or web novels weekly or all at once. Readers unlock early-access chapters with coins and tip their favourites — you keep the lion's share.</p><a class="btn" href="#/creators">See the Creator Program</a></div>
  <div class="split"><div><b>70%</b> of every chapter unlock</div><div style="animation-delay:.15s"><b>90%</b> of every tip</div><div style="animation-delay:.3s"><b>$50</b> minimum payout</div></div></div></div>`;
  return { html, mount(v) {
    const slides = $$('.slide', v), dots = $$('.dots button', v); let i = 0, timer;
    const go = n => { slides[i].classList.remove('active'); slides[i].classList.add('leaving'); dots[i].classList.remove('active'); const old = slides[i]; setTimeout(() => old.classList.remove('leaving'), 800); i = (n + slides.length) % slides.length; slides[i].classList.add('active'); dots[i].classList.add('active'); };
    const auto = () => { clearInterval(timer); timer = setInterval(() => { if (!document.hidden && $('#hero')) go(i + 1); else if (!$('#hero')) clearInterval(timer); }, 6000); };
    $('#ck', v)?.addEventListener('click', checkin);
    $('#hn', v).onclick = () => { go(i + 1); auto(); }; $('#hp', v).onclick = () => { go(i - 1); auto(); }; dots.forEach((d, k) => d.onclick = () => { go(k); auto(); }); auto();
  } };
});

// ---------------- BROWSE ----------------
on(/^\/browse$/, async (m, p) => {
  const f = { q: p.get('q') || '', type: p.get('type') || '', genre: p.get('genre') || '', sort: p.get('sort') || 'trending' };
  const list = await api('/series?' + new URLSearchParams(Object.entries(f).filter(([, v]) => v)));
  const q = o => '#/browse?' + new URLSearchParams(Object.entries({ ...f, ...o }).filter(([, v]) => v));
  return `<div class="wrap"><div class="section-head" style="margin-top:0"><h2>Browse${f.q ? ` “${esc(f.q)}”` : ''}</h2><span class="muted">${list.length} results</span></div>
  <div style="margin-bottom:10px">${[['', 'All'], ['comic', 'Comics'], ['novel', 'Web novels'], ['magazine', 'Magazines'], ['poetry', 'Poetry']].map(([v, t]) => `<a class="chip ${f.type === v ? 'active' : ''}" href="${q({ type: v })}">${t}</a>`).join('')}<span class="muted"> | </span>${[['trending', '🔥 Trending'], ['new', '🆕 Newest'], ['top', '⭐ Top rated']].map(([v, t]) => `<a class="chip ${f.sort === v ? 'active' : ''}" href="${q({ sort: v })}">${t}</a>`).join('')}</div>
  <div style="margin-bottom:20px">${S.cfg.genres.map(g => `<a class="chip ${f.genre === g ? 'active' : ''}" href="${q({ genre: f.genre === g ? '' : g })}">${g}</a>`).join('')}</div>
  ${list.length ? `<div class="grid">${list.map(card).join('')}</div>` : '<div class="card"><h3>Nothing found 🕵️</h3><p class="muted">Try another search or genre.</p></div>'}</div>`;
});

// ---------------- SERIES ----------------
on(/^\/series\/(\d+)$/, async m => {
  const [s, sup] = await Promise.all([api('/series/' + m[1]), api(`/series/${m[1]}/supporters`).catch(() => [])]); const me = s.me;
  const canRead = s.chapters.find(c => !c.scheduled);
  const cont = me?.progress ? s.chapters.find(c => c.id === me.progress) : null;
  const html = `<div class="wrap"><div class="s-head"><img class="cover" src="${esc(s.cover)}" alt="${esc(s.title)}">
  <div><div class="row"><span class="chip active">${TYPE_CHIP[s.type] || '🎨 Comic'}</span>${s.mature ? '<span class="chip" style="background:#e5484d;color:#fff">18+</span>' : ''}<span class="chip">${esc(s.status)}</span><span class="chip">${s.schedule === 'weekly' ? '🗓 Weekly' : '📦 Batch release'}</span>${s.status === 'removed' ? '<span class="chip" style="background:#e5484d;color:#fff">REMOVED</span>' : ''}</div>
  <h1 style="margin:10px 0 6px">${esc(s.title)}</h1><p class="muted">by <a href="#/u/${encodeURIComponent(s.creator)}" style="text-decoration:underline"><b>${esc(s.creator)}</b></a> · ${s.genres.map(esc).join(' · ') || '—'}</p>
  <div class="row" style="margin:14px 0"><span>★ <b>${s.rating || '—'}</b></span><span>❤️ <b id="lk">${s.likes}</b></span><span>👥 <b id="fl">${s.followers}</b></span><span>👁 <b>${s.views}</b></span><span>📚 <b>${s.chapter_count}</b> chapters</span></div>
  <p style="max-width:680px;margin-bottom:18px;white-space:pre-line">${esc(s.synopsis)}</p>
  <div class="row">${canRead ? `<a class="btn" href="#/read/${(cont || canRead).id}">${cont ? 'Continue ch. ' + cont.number : 'Start reading'} →</a>` : ''}
  <button class="btn ghost ${me?.following ? 'on' : ''}" id="fo">${me?.following ? '✓ Following' : '＋ Follow'}</button><button class="btn ghost ${me?.liked ? 'on' : ''}" id="li">${me?.liked ? '❤️ Liked' : '🤍 Like'}</button>
  <button class="btn pink" id="tip">🪙 Tip creator</button><button class="btn ghost small" id="rep">🚩 Report</button>${s.own ? `<a class="btn ghost" href="#/studio/series/${s.id}">Manage</a>` : ''}</div>
  <div style="margin-top:18px"><span class="muted" style="font-size:13px">Your rating</span><div class="stars" id="stars">${[1, 2, 3, 4, 5].map(i => `<button class="${i <= (me?.rating || 0) ? 'on' : ''}" data-s="${i}" aria-label="${i} stars">★</button>`).join('')}</div></div></div></div>
  <div class="section-head"><h2>Chapters</h2></div><div id="chs">${s.chapters.length ? [...s.chapters].reverse().map(c => `<a class="chapter" href="#/read/${c.id}"><span class="num">${c.number}</span><span class="t">${esc(c.title)}<br><small class="muted">${c.scheduled ? 'Goes live ' + dt(c.publish_at) : new Date(c.publish_at).toLocaleDateString()}</small></span>
    ${c.scheduled ? '<span class="lock sched">⏰ Scheduled</span>' : c.locked ? `<span class="lock">🪙 ${c.price_coins}${c.free_at ? ' · free ' + new Date(c.free_at).toLocaleDateString() : ''}</span>` : c.price_coins ? '<span class="lock read">Unlocked</span>' : ''}</a>`).join('') : '<p class="muted">No chapters yet.</p>'}</div>
  ${sup.length ? `<div class="section-head"><h2>🏆 Top supporters</h2></div><div class="row">${sup.map((x, i) => `<div class="card row" style="padding:12px 18px;gap:10px">${['🥇', '🥈', '🥉', '🎖️', '🎖️'][i]} ${avatar(x.username)}<div><b>${esc(x.username)}</b><br><small class="muted">🪙 ${x.coins} supported</small></div></div>`).join('')}</div>` : ''}
  <div class="section-head"><h2>💬 Discussion channels</h2><button class="btn small" id="newch">＋ Host a channel</button></div>
  <div id="chl">${s.channels.length ? s.channels.map(c => `<a class="chapter in" href="#/channel/${c.id}"><span class="ch-tag ${c.tag}">${c.tag === 'spoilers' ? '⚠ spoilers' : c.tag}</span><span class="t">${esc(c.name)}<br><small class="muted">${esc(c.description)}</small></span><span class="live">Join</span></a>`).join('') : '<p class="muted">No channels yet — start the first one!</p>'}</div></div>`;
  return { html, mount(v) {
    $('#fo', v).onclick = guard(async () => { if (!needLogin()) return; const r = await api(`/series/${s.id}/follow`, { method: 'POST' }); $('#fo').textContent = r.on ? '✓ Following' : '＋ Follow'; $('#fo').classList.toggle('on', r.on); $('#fl').textContent = +$('#fl').textContent + (r.on ? 1 : -1); toast(r.on ? "You'll be notified of new chapters" : 'Unfollowed', 'ok'); });
    $('#li', v).onclick = guard(async () => { if (!needLogin()) return; const r = await api(`/series/${s.id}/like`, { method: 'POST' }); $('#li').textContent = r.on ? '❤️ Liked' : '🤍 Like'; $('#li').classList.toggle('on', r.on); $('#lk').textContent = +$('#lk').textContent + (r.on ? 1 : -1); });
    $$('#stars button', v).forEach(b => b.onclick = guard(async () => { if (!needLogin()) return; await api(`/series/${s.id}/rate`, { method: 'POST', body: { stars: b.dataset.s } }); $$('#stars button').forEach(x => x.classList.toggle('on', +x.dataset.s <= +b.dataset.s)); toast('Thanks for rating!', 'ok'); }));
    const tipModal = (x, y, amount = 50) => modal(`<h2>Tip ${esc(s.creator)}</h2><p class="muted">The creator receives <b>${S.cfg.creatorShareTip * 100}%</b> of your tip. You have <b>🪙 ${S.user.coins}</b>.</p>
      <form class="form" id="tf" style="margin-top:14px"><div class="tip-amts">${[10, 50, 100, 500].map(n => `<button type="button" class="chip-btn" data-n="${n}">🪙 ${n}</button>`).join('')}</div>
      <label>Coins<input name="coins" type="number" min="10" max="5000" value="${amount}" required></label>
      <p class="err-text" id="short" hidden></p><button class="btn pink" id="tsend">Send tip</button></form>`, (mm, close) => {
      const inp = $('input[name=coins]', mm), btn = $('#tsend', mm), short = $('#short', mm);
      const sync = () => { const n = parseInt(inp.value, 10) || 0, lack = n - S.user.coins;
        $$('.chip-btn', mm).forEach(b => b.classList.toggle('active', +b.dataset.n === n));
        short.hidden = lack <= 0; short.textContent = lack > 0 ? `Not enough coins — you need 🪙 ${lack} more.` : '';
        btn.textContent = lack > 0 ? '🪙 Buy coins to tip' : `Send 🪙 ${n} tip`; };
      $$('.chip-btn', mm).forEach(b => b.onclick = () => { inp.value = b.dataset.n; sync(); });
      inp.oninput = sync; sync();
      $('#tf', mm).onsubmit = guard(async ev => { ev.preventDefault(); const n = parseInt(inp.value, 10);
        if (n > S.user.coins) { close(); return buyCoins({ need: n - S.user.coins, reason: `Your tip is 🪙 ${n}.`, onPaid: () => tipModal(x, y, n) }); }
        const r = await api('/tip', { method: 'POST', body: { series_id: s.id, coins: n } }); S.user.coins = r.coins; renderNav(); close(); coinBurst(x, y); toast('Tip sent — you made their day! 🎉', 'ok'); }); });
    $('#tip', v).onclick = e => { if (needLogin()) tipModal(e.clientX, e.clientY); };
    $('#rep', v).onclick = () => { if (!needLogin()) return; reportModal('series', s.id); };
    $('#newch', v).onclick = () => { if (needLogin()) channelModal(s.id); };
  } };
});

function reportModal(type, id) {
  modal(`<h2>Report content</h2><form class="form" id="rf"><label>Reason<select name="r"><option>Harassment or hate speech</option><option>Spam or scam</option><option>Spoilers in a non-spoiler area</option><option>Sexual / graphic content</option><option>Copyright infringement</option><option>Other</option></select></label><label>Details (optional)<textarea name="d" maxlength="200"></textarea></label><button class="btn danger">Submit report</button></form><p class="muted" style="margin-top:10px;font-size:12px">Reports are reviewed by moderators. Content reported by several people is hidden automatically until reviewed.</p>`, (m, close) => {
    $('#rf', m).onsubmit = guard(async e => { e.preventDefault(); const f = new FormData(e.target); await api('/report', { method: 'POST', body: { target_type: type, target_id: id, reason: f.get('r') + (f.get('d') ? ' — ' + f.get('d') : '') } }); close(); toast('Report sent. Thank you for keeping InkVerse safe.', 'ok'); }); });
}
function channelModal(seriesId) {
  modal(`<h2>Host a channel</h2><form class="form" id="cf"><label>Channel name<input name="name" required minlength="3" maxlength="40" placeholder="e.g. Ch.12 reactions"></label><label>Description<input name="description" maxlength="200"></label>
  <label>Topic tag<select name="tag">${S.cfg.channelTags.map(t => `<option value="${t}">${t === 'spoilers' ? 'spoilers ahead (messages blurred by default)' : t}</option>`).join('')}</select></label><button class="btn">Create channel</button></form><p class="muted" style="margin-top:10px;font-size:12px">As host you can mute disruptive members. Site moderators watch every channel.</p>`, (m, close) => {
    $('#cf', m).onsubmit = guard(async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); const r = await api('/channels', { method: 'POST', body: { ...f, series_id: seriesId } }); close(); location.hash = '#/channel/' + r.id; }); });
}

// ---------------- READER ----------------
on(/^\/read\/(\d+)$/, async m => {
  const c = await api('/chapters/' + m[1]);
  const nav = `<div class="reader-bar" id="rbar"><a class="btn ghost small" href="#/series/${c.series_id}">← ${esc(c.series_title)}</a><b class="t">Ch. ${c.number}: ${esc(c.title)}${c.content ? ` <small class="muted" style="font-weight:500">· ${Math.max(1, Math.round(c.content.split(/\s+/).length / 230))} min read</small>` : ''}</b><span style="margin-left:auto" class="row">
    ${isText(c.type) ? '<button class="btn ghost small" id="fm">A−</button><button class="btn ghost small" id="fp">A+</button><button class="btn ghost small" id="sp">☕ Sepia</button><button class="btn ghost small" id="as" title="Auto-scroll (S)">⏬ Auto-scroll</button><button class="btn small" id="ls" title="Read aloud (L)">🎧 Listen</button><button class="btn ghost small" id="lr" title="Listening speed">1x</button>' : '<button class="btn ghost small" id="pm" title="Toggle paged mode (P)">📄 Paged mode</button>'}
    ${c.prev ? `<a class="btn ghost small" href="#/read/${c.prev}">‹ Prev</a>` : ''}${c.next ? `<a class="btn small" href="#/read/${c.next}">Next ›</a>` : ''}</span></div>`;
  if (c.locked) {
    const html = `${nav}<div class="paywall card"><div class="big">🔒</div><h2 class="display" style="font-size:34px">Early-access chapter</h2><p class="muted" style="margin:10px 0 18px">Unlock for <b>🪙 ${c.price_coins}</b> to read now${c.free_at ? `, or wait — it becomes free on <b>${new Date(c.free_at).toLocaleDateString()}</b>` : ''}. ${S.cfg.creatorShareUnlockPct}% supports the creator directly.</p>
    ${S.user ? `<p class="muted" style="margin:-8px 0 14px">You have <b>🪙 ${S.user.coins}</b>${S.user.coins < c.price_coins ? ` — need <b>${c.price_coins - S.user.coins}</b> more` : ''}</p>` : ''}
    <button class="btn" id="unlock">${S.user && S.user.coins < c.price_coins ? `Buy coins & unlock` : `Unlock for 🪙 ${c.price_coins}`}</button> <button class="btn ghost" id="getc">Get coins</button></div>`;
    return { html, mount(v) {
      const unlock = guard(async (x, y) => {
        if (S.user.coins < c.price_coins) return buyCoins({ need: c.price_coins - S.user.coins, reason: `This chapter costs 🪙 ${c.price_coins}.`, onPaid: () => unlock(innerWidth / 2, innerHeight / 2) });
        const r = await api(`/chapters/${c.id}/unlock`, { method: 'POST' }); S.user.coins = r.coins ?? S.user.coins; renderNav(); coinBurst(x, y); toast('Unlocked! Enjoy ✨', 'ok'); setTimeout(route, 500); });
      $('#unlock', v).onclick = e => { if (needLogin()) unlock(e.clientX, e.clientY); };
      $('#getc', v).onclick = () => buyCoins({ onPaid: route });
    } };
  }
  const comments = await api(`/chapters/${c.id}/comments`);
  const body = isText(c.type) ? `<article class="novel-body ${c.type === 'poetry' ? 'poem' : ''}">${(c.content || '').split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('')}</article>`
    : `<div class="comic" id="comic">${c.pages.map((p, i) => `<img loading="lazy" src="${esc(p)}" alt="Page ${i + 1}">`).join('')}</div><div class="row" id="pager" style="justify-content:center;margin:12px" hidden><button class="btn ghost small" id="pp">‹ Page</button><b id="pn"></b><button class="btn ghost small" id="pnx">Page ›</button></div>`;
  const note = c.author_note ? `<div class="card" style="max-width:760px;margin:24px auto 0;border-left:5px solid var(--green)"><b>✍️ Note from ${esc(c.creator)}</b><p style="margin-top:6px;white-space:pre-line">${esc(c.author_note)}</p></div>` : '';
  const reacts = `<div class="row" id="reacts" style="justify-content:center;margin:24px 0 0">${S.cfg.reactions.map(e => `<button class="chip ${c.mine?.includes(e) ? 'active' : ''}" data-e="${e}" style="font-size:18px">${e} <span>${c.reactions?.[e] || 0}</span></button>`).join('')}</div>`;
  const end = `${note}${reacts}<div class="wrap" style="max-width:760px"><div class="row" style="justify-content:center;margin:20px 0 30px">${c.prev ? `<a class="btn ghost" href="#/read/${c.prev}">‹ Previous</a>` : ''}${c.next ? `<a class="btn" href="#/read/${c.next}">Next chapter ›</a>` : `<a class="btn" href="#/series/${c.series_id}">Back to series</a>`}</div>
  <div class="section-head" style="margin-top:0"><h2>💬 Comments</h2><span class="muted">Moderated · tag spoilers with ||text||</span></div>
  <form class="form" id="cmf" style="margin-bottom:10px"><textarea name="b" maxlength="2000" placeholder="${S.user ? 'Share your thoughts…' : 'Log in to comment'}" style="min-height:70px"></textarea><div><button class="btn small">Post comment</button></div></form>
  <div id="cml">${[...comments.filter(x => x.top).sort((a, b) => b.likes - a.likes), ...comments.filter(x => !x.top)].map(commentHtml).join('') || '<p class="muted">Be the first to comment.</p>'}</div></div>`;
  return { html: nav + body + end, mount(v) {
    let fs = +(localStorage.getItem('iv_fs') || 18); const setFs = () => document.documentElement.style.setProperty('--fs', fs + 'px'); setFs();
    $('#fp', v)?.addEventListener('click', () => { fs = Math.min(28, fs + 2); localStorage.setItem('iv_fs', fs); setFs(); }); $('#fm', v)?.addEventListener('click', () => { fs = Math.max(13, fs - 2); localStorage.setItem('iv_fs', fs); setFs(); });
    $('#sp', v)?.addEventListener('click', () => document.body.classList.toggle('sepia'));
    // 🎧 Listen mode: reads the chapter aloud paragraph by paragraph (Hindi text gets a Hindi voice)
    const paras = $$('.novel-body p', v); let li = 0, playing = false, rate = 1;
    const stopTTS = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); playing = false; paras.forEach(p => p.classList.remove('speaking')); const b = $('#ls'); if (b) b.textContent = '🎧 Listen'; };
    const speakFrom = i => {
      if (!playing || !$('#ls') || i >= paras.length) { if (i >= paras.length) li = 0; return stopTTS(); }
      li = i; paras.forEach((p, k) => p.classList.toggle('speaking', k === i)); paras[i].classList.add('in'); paras[i].scrollIntoView({ behavior: 'smooth', block: 'center' });
      const text = paras[i].innerText, hi = /[\u0900-\u097F]/.test(text), u = new SpeechSynthesisUtterance(text), voices = speechSynthesis.getVoices();
      u.lang = hi ? 'hi-IN' : 'en-IN'; u.voice = voices.find(x => x.lang === u.lang) || voices.find(x => x.lang.startsWith(hi ? 'hi' : 'en')) || null; u.rate = rate;
      u.onend = () => speakFrom(i + 1); speechSynthesis.speak(u);
    };
    $('#ls', v)?.addEventListener('click', () => { if (!('speechSynthesis' in window)) return toast('Your browser cannot read aloud.', 'err'); if (playing) return stopTTS(); playing = true; $('#ls').textContent = '⏹ Stop'; speakFrom(li); });
    $('#lr', v)?.addEventListener('click', () => { rate = { 1: 1.25, 1.25: 1.5, 1.5: 0.8, 0.8: 1 }[rate]; $('#lr').textContent = rate + 'x'; if (playing) { speechSynthesis.cancel(); setTimeout(() => speakFrom(li), 50); } });
    addEventListener('hashchange', stopTTS, { once: true });
    // novel auto-scroll (adjustable with +/-), stops when the reader leaves the page
    let autoT = null, speed = 1; const stopAuto = () => { clearInterval(autoT); autoT = null; const b = $('#as'); if (b) b.textContent = '⏬ Auto-scroll'; };
    $('#as', v)?.addEventListener('click', () => { if (autoT) return stopAuto(); $('#as').textContent = '⏸ Stop'; autoT = setInterval(() => { if (!$('#as')) return stopAuto(); scrollBy(0, speed); }, 16); });
    // comic paged mode: one page at a time, arrow keys / swipe
    const imgs = $$('.comic img', v); let pi = 0, paged = false;
    const showPage = n => { pi = Math.max(0, Math.min(imgs.length - 1, n)); imgs.forEach((im, k) => { im.style.display = k === pi ? 'block' : 'none'; if (k === pi) im.classList.add('in'); }); $('#pn').textContent = `${pi + 1} / ${imgs.length}`; scrollTo({ top: 0 }); };
    const togglePaged = () => { if (!imgs.length) return; paged = !paged; $('#pager').hidden = !paged; $('#pm').textContent = paged ? '📜 Scroll mode' : '📄 Paged mode'; if (paged) showPage(0); else imgs.forEach(im => { im.style.display = ''; im.classList.add('in'); }); };
    $('#pm', v)?.addEventListener('click', togglePaged); $('#pp', v)?.addEventListener('click', () => showPage(pi - 1)); $('#pnx', v)?.addEventListener('click', () => showPage(pi + 1));
    let tx0 = 0; $('#comic', v)?.addEventListener('touchstart', e => tx0 = e.touches[0].clientX, { passive: true }); $('#comic', v)?.addEventListener('touchend', e => { if (paged) { const dx = e.changedTouches[0].clientX - tx0; if (Math.abs(dx) > 50) showPage(pi + (dx < 0 ? 1 : -1)); } });
    document.onkeydown = e => { if (!$('#rbar') || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight') { if (paged && pi < imgs.length - 1) showPage(pi + 1); else if (c.next) location.hash = '#/read/' + c.next; }
      else if (e.key === 'ArrowLeft') { if (paged && pi > 0) showPage(pi - 1); else if (c.prev) location.hash = '#/read/' + c.prev; }
      else if (e.key.toLowerCase() === 'p') togglePaged(); else if (e.key.toLowerCase() === 'l') $('#ls')?.click(); else if (e.key.toLowerCase() === 's') $('#as')?.click();
      else if (e.key === '+' ) speed = Math.min(6, speed + 1); else if (e.key === '-') speed = Math.max(1, speed - 1); };
    $('#reacts', v).addEventListener('click', guard(async e => { const b = e.target.closest('[data-e]'); if (!b || !needLogin()) return; const r = await api(`/chapters/${c.id}/react`, { method: 'POST', body: { emoji: b.dataset.e } }); const n = $('span', b); n.textContent = +n.textContent + (r.on ? 1 : -1); b.classList.toggle('active', r.on); }));
    $$('.comic img', v).forEach(img => { img.addEventListener('load', () => img.classList.add('in')); });
    let last = scrollY; const bar = $('#rbar'); const onScroll = () => { const h = document.documentElement; $('#progress').style.width = (scrollY / (h.scrollHeight - innerHeight) * 100) + '%'; bar?.classList.toggle('hide', scrollY > last && scrollY > 200); last = scrollY; };
    window.onscroll = () => { if ($('#rbar')) onScroll(); else { $('#progress').style.width = '0'; window.onscroll = null; } };
    $('#cmf', v).onsubmit = guard(async e => { e.preventDefault(); if (!needLogin()) return; const ta = e.target.b; const r = await api(`/chapters/${c.id}/comments`, { method: 'POST', body: { body: ta.value } }); ta.value = ''; $('#cml').insertAdjacentHTML('afterbegin', commentHtml(r)); bindSpoilers($('#cml')); });
    $('#cml', v).addEventListener('click', guard(async e => { const b = e.target.closest('[data-rep]'); if (b && needLogin()) reportModal('comment', +b.dataset.rep);
      const lb = e.target.closest('[data-like]'); if (lb && needLogin()) { const r = await api(`/comments/${lb.dataset.like}/like`, { method: 'POST' }); lb.classList.toggle('on', r.liked); $('span', lb).textContent = r.likes; } }));
    bindSpoilers(v);
  } };
});
const inline = t => esc(t).replace(/\|\|(.+?)\|\|/g, '<span class="spoiler" title="Spoiler — click to reveal">$1</span>');
const commentHtml = c => `<div class="comment ${c.top ? 'top' : ''}">${avatar(c.username)}<div style="flex:1">${c.top ? '<span class="top-badge">🏆 Top comment</span><br>' : ''}<a href="#/u/${encodeURIComponent(c.username)}"><b>${esc(c.username)}</b></a>${c.role !== 'reader' ? `<span class="role ${c.role}">${c.role}</span>` : ''} <small class="muted">${ago(c.created_at)}</small><div>${inline(c.body)}</div><div class="row" style="gap:12px;margin-top:4px"><button data-like="${c.id}" class="clike ${c.liked ? 'on' : ''}" aria-label="Like comment">👍 <span>${c.likes || 0}</span></button><button data-rep="${c.id}" class="muted" style="background:none;border:0;cursor:pointer;font-size:12px">🚩 report</button></div></div></div>`;
function bindSpoilers(root) { $$('.spoiler,.spoil-msg', root).forEach(el => el.onclick = () => el.classList.toggle('shown')); }

// ---------------- DAILY SCHEDULE (Webtoon-style) ----------------
on(/^\/schedule$/, async (m, p) => {
  const d = await api('/schedule'), tab = p.get('d') || (d.days[d.today].length ? d.today : Object.keys(d.days).find(k => d.days[k].length) || d.today);
  const NAMES = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun', binge: '📦 Binge (all out)' };
  const count = k => (k === 'binge' ? d.binge : d.days[k]).length, list = tab === 'binge' ? d.binge : d.days[tab] || [];
  return `<div class="wrap"><div class="section-head" style="margin-top:0"><h2>📅 Daily updates</h2><span class="muted">Weekly series, by the day new chapters drop (IST)</span></div>
  <div class="row" style="margin-bottom:18px;flex-wrap:wrap;gap:8px">${Object.keys(NAMES).map(k => `<a class="chip ${k === tab ? 'active' : ''}" href="#/schedule?d=${k}">${NAMES[k]}${k === d.today ? ' · Today' : ''} <small>(${count(k)})</small></a>`).join('')}</div>
  ${list.length ? `<div class="grid">${list.map(s => `<div>${card(s)}${s.next_at ? `<small class="muted">⏰ Next chapter: ${dt(s.next_at)}</small>` : ''}</div>`).join('')}</div>` : '<div class="card"><p class="muted">No series update on this day yet.</p></div>'}</div>`;
});

// ---------------- RANKINGS ----------------
on(/^\/rankings$/, async (m, p) => {
  const type = p.get('type') || '', by = p.get('by') || 'views';
  const list = await api(`/rankings?type=${type}&by=${by}`), q = o => '#/rankings?' + new URLSearchParams({ type, by, ...o });
  const metric = s => by === 'rating' ? `★ ${s.rating ?? '—'}` : by === 'followers' ? `👥 ${s.followers}` : by === 'likes' ? `❤️ ${s.likes}` : `👁 ${s.views.toLocaleString()}`;
  return `<div class="wrap" style="max-width:900px"><div class="section-head" style="margin-top:0"><h2>🏆 Top charts</h2></div>
  <div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:8px">${[['', 'All'], ['comic', 'Comics'], ['novel', 'Novels'], ['magazine', 'Magazines'], ['poetry', 'Poetry']].map(([v, t]) => `<a class="chip ${type === v ? 'active' : ''}" href="${q({ type: v })}">${t}</a>`).join('')}</div>
  <div class="row" style="flex-wrap:wrap;gap:8px;margin-bottom:18px">${[['views', '👁 Most read'], ['rating', '★ Top rated'], ['followers', '👥 Most followed'], ['likes', '❤️ Most liked']].map(([v, t]) => `<a class="chip ${by === v ? 'active' : ''}" href="${q({ by: v })}">${t}</a>`).join('')}</div>
  ${list.map(s => `<a class="rank-row card" href="#/series/${s.id}"><b class="rank-n r${s.rank}">${s.rank}</b>${s.mature && !S.user?.adult ? '<div class="rank-cv"></div>' : `<img class="rank-cv" loading="lazy" src="${esc(s.cover)}" alt="">`}<div style="flex:1;min-width:0"><b>${esc(s.title)}</b><br><small class="muted">${TYPE_CHIP[s.type] || ''} · ${esc(s.creator)} · ${s.genres.map(esc).join(', ')}</small></div><span class="rank-m">${metric(s)}</span></a>`).join('') || '<div class="card"><p class="muted">Nothing here yet.</p></div>'}</div>`;
});

// ---------------- PROFILES ----------------
on(/^\/u\/(\w+)$/, async m => {
  const u = await api('/users/' + encodeURIComponent(m[1])), st = u.stats;
  return `<div class="wrap"><div class="card row" style="gap:18px;align-items:center"><div style="transform:scale(1.8);margin:12px 18px">${avatar(u.username)}</div><div><h1 style="margin:0">${esc(u.username)}</h1><p class="muted">${{ reader: '👤 Reader', creator: '✏️ Creator', admin: '🛡️ Admin' }[u.role]} · joined ${new Date(u.created_at).toLocaleDateString()}</p>${u.bio ? `<p style="margin-top:6px;white-space:pre-line">${esc(u.bio)}</p>` : ''}</div></div>
  <div class="stats" style="margin-top:16px"><div class="stat"><span class="muted">Series</span><b>${st.series}</b></div><div class="stat"><span class="muted">Total reads</span><b>${st.views.toLocaleString()}</b></div><div class="stat"><span class="muted">Followers</span><b>${st.followers}</b></div><div class="stat"><span class="muted">Likes</span><b>${st.likes}</b></div><div class="stat"><span class="muted">Comments</span><b>${st.comments}</b></div></div>
  <div class="section-head"><h2>Works</h2></div>${u.series.length ? `<div class="grid">${u.series.map(card).join('')}</div>` : '<div class="card"><p class="muted">No published series yet.</p></div>'}</div>`;
});

// ---------------- CHANNELS ----------------
on(/^\/channels$/, async () => {
  const list = await api('/channels');
  return `<div class="wrap"><div class="section-head" style="margin-top:0"><h2>💬 Discussion channels</h2><button class="btn" id="nc">＋ Host a channel</button></div>
  <p class="muted" style="margin-bottom:18px">Pick a tag so everyone knows what to expect. <b>Spoilers ahead</b> channels blur messages until you click them. All chat is auto-moderated and reviewed by moderators.</p>
  ${list.map(c => `<a class="chapter in" href="#/channel/${c.id}"><span class="ch-tag ${c.tag}">${c.tag === 'spoilers' ? '⚠ spoilers ahead' : c.tag}</span><span class="t">${esc(c.name)}<br><small class="muted">${c.series_title ? esc(c.series_title) + ' · ' : ''}hosted by ${esc(c.owner)} · ${c.msg_count} messages</small></span><span class="live">Join</span></a>`).join('') || '<p class="muted">No channels yet.</p>'}</div>`
});
document.addEventListener('click', e => { if (e.target.id === 'nc') { if (needLogin()) channelModal(null); } });

on(/^\/channel\/(\d+)$/, async m => {
  const ch = await api('/channels/' + m[1]);
  const spoiler = ch.tag === 'spoilers';
  const html = `<div class="wrap"><div class="chat"><div><div class="chat-head"><a href="#/channels" class="btn ghost small">←</a><span class="ch-tag ${ch.tag}">${spoiler ? '⚠ spoilers ahead' : ch.tag}</span><b>${esc(ch.name)}</b><span class="muted">${ch.series_title ? `· <a href="#/series/${ch.series_id}" style="text-decoration:underline">${esc(ch.series_title)}</a>` : ''} · host ${esc(ch.owner)}</span><span class="live" id="pres" style="margin-left:auto">connecting…</span></div>
    <div class="rules">📜 Be respectful. No hate, harassment, spam or piracy links. Use <b>||double bars||</b> to hide spoilers${spoiler ? '. Messages here are blurred — click to reveal.' : '.'} Offensive words are filtered and earn strikes.</div></div>
    <div class="chat-log" id="log"></div>
    <form class="chat-form" id="cf"><input id="ci" maxlength="500" autocomplete="off" placeholder="${S.user ? 'Message the channel…' : 'Log in to chat'}" ${S.user ? '' : 'disabled'}><button class="btn" ${S.user ? '' : 'disabled'}>Send</button>${S.user ? '' : '<button type="button" class="btn ghost" id="lg">Log in</button>'}</form></div></div>`;
  return { html, mount(v) {
    const log = $('#log', v); const isHost = S.user && (S.user.id === ch.owner_id || S.user.role === 'admin');
    const add = msg => {
      const me = S.user?.id === msg.user_id; const el = document.createElement('div'); el.className = 'msg' + (me ? ' me' : ''); el.id = 'm' + msg.id;
      el.innerHTML = `${avatar(msg.username)}<div><div class="who">${esc(msg.username)}${msg.role !== 'reader' ? `<span class="role ${msg.role}">${msg.role}</span>` : ''} <small class="muted">${ago(msg.created_at)}</small></div><div class="bubble"><span class="${spoiler ? 'spoil-msg' : ''}">${inline(msg.body)}</span></div>
      <div class="acts">${S.user && (me || isHost) ? `<button data-del="${msg.id}">🗑 Delete</button>` : ''}${!me && S.user ? `<button data-r="${msg.id}">🚩 Report</button>` : ''}${isHost && !me && msg.role !== 'admin' ? `<button data-mu="${msg.user_id}">🔇 Mute user</button>` : ''}</div></div>`;
      const near = log.scrollHeight - log.scrollTop - log.clientHeight < 140; log.append(el); bindSpoilers(el); if (near || me) log.scrollTop = log.scrollHeight;
    };
    ch.messages.forEach(add); log.scrollTop = log.scrollHeight;
    log.onclick = guard(async e => { const dl = e.target.closest('[data-del]'); if (dl && confirm('Delete this message for everyone?') && ws.readyState === 1) ws.send(JSON.stringify({ type: 'delete', id: +dl.dataset.del })); const r = e.target.closest('[data-r]'); if (r) reportModal('message', +r.dataset.r); const mu = e.target.closest('[data-mu]'); if (mu && confirm('Mute this user in this channel?')) { await api(`/channels/${ch.id}/mute`, { method: 'POST', body: { user_id: +mu.dataset.mu } }); toast('User muted in this channel', 'ok'); } });
    $('#lg', v)?.addEventListener('click', () => authModal());
    const ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'); S.ws = ws;
    ws.onopen = () => ws.send(JSON.stringify({ type: 'join', channel: ch.id, token: S.token }));
    ws.onmessage = ev => { const d = JSON.parse(ev.data);
      if (d.type === 'msg') add(d.message); else if (d.type === 'presence') $('#pres') && ($('#pres').textContent = d.count + ' online');
      else if (d.type === 'hide') { const el = $('#m' + d.id); if (el) { el.classList.add('removed'); $('.bubble', el).textContent = d.deleted ? 'Message deleted.' : 'Message removed by moderation.'; const acts = $('.acts', el); if (acts) acts.innerHTML = ''; } }
      else if (d.type === 'error') toast(d.error, 'err'); else if (d.type === 'notice') toast(d.text, 'err'); };
    ws.onclose = () => { const p = $('#pres'); if (p) { p.textContent = 'offline'; p.style.animation = 'none'; } };
    $('#cf', v).onsubmit = e => { e.preventDefault(); const i = $('#ci'); if (!i.value.trim()) return; if (ws.readyState === 1) ws.send(JSON.stringify({ type: 'msg', body: i.value })); i.value = ''; };
  } };
});

// ---------------- LIBRARY ----------------
on(/^\/library$/, async () => {
  if (!S.user) throw Object.assign(new Error('Log in to see your library'), { status: 401 });
  const l = await api('/library');
  return `<div class="wrap"><div class="section-head" style="margin-top:0"><h2>Continue reading</h2></div>${l.continue.length ? `<div class="grid">${l.continue.map(s => `<div>${card(s)}<a class="btn small" style="margin-top:8px" href="#/read/${s.progress.chapter_id}">Resume ch. ${s.progress.number}</a></div>`).join('')}</div>` : '<p class="muted">Start reading and your progress shows up here.</p>'}
  <div class="section-head"><h2>Following</h2></div>${l.following.length ? `<div class="grid">${l.following.map(card).join('')}</div>` : '<p class="muted">Follow series to get new-chapter notifications.</p>'}</div>`;
});

// ---------------- WALLET & PAYMENTS ----------------
// One checkout for every gateway: the server creates the order (and the price), the provider takes the money,
// and coins are credited only after a signed confirmation (Razorpay signature / webhook, Stripe webhook, demo confirm).
const fmtAmt = (amount, currency) => (currency === 'INR' ? '₹' : '$') + (amount / 100).toLocaleString(currency === 'INR' ? 'en-IN' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const packPrice = (p, gw) => (gw?.currency || 'USD') === 'INR' ? { amount: p.paise, currency: 'INR' } : { amount: p.cents, currency: 'USD' };
const STATUS = { created: ['⏳', 'Not paid yet'], pending: ['🕐', 'Verifying'], paid: ['✅', 'Paid'], failed: ['❌', 'Failed'], refunded: ['↩️', 'Refunded'] };
const statusPill = s => `<span class="st st-${s}">${STATUS[s]?.[0] || ''} ${STATUS[s]?.[1] || s}</span>`;
const GW_ICON = { upi: '📱', razorpay: '🇮🇳', stripe: '💳', demo: '🧪' };
function loadScript(src) {
  return new Promise((ok, no) => { if ([...document.scripts].some(s => s.src === src)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Could not load the payment window. Check your connection.')); document.head.append(s); });
}
async function paymentDone(order, coins, at, onPaid) {
  if (coins !== undefined) S.user.coins = coins; renderNav();
  if (at) coinBurst(at.x, at.y);
  toast(`Payment successful — ${order.coins + order.bonus_coins} coins added 🪙`, 'ok');
  if (onPaid) return setTimeout(onPaid, 500);
  setTimeout(() => { location.hash = '#/receipt/' + order.id; }, 600);
}
const startCheckout = guard(async ({ pack, gateway, coupon, at, onPaid }) => {
  if (!needLogin()) return;
  const r = await api('/pay/orders', { method: 'POST', body: { pack, gateway, coupon: coupon || undefined } });
  if (r.url) { location.href = r.url; return; }                       // Stripe hosted checkout
  if (r.upi) return upiCheckout(r.order, r.upi);                     // UPI QR (manual verification)
  if (r.demo) return demoCheckout(r.order, at, onPaid);              // sandbox
  await loadScript('https://checkout.razorpay.com/v1/checkout.js');  // Razorpay (UPI / cards / netbanking / wallets)
  let settled = false;
  const rzp = new window.Razorpay({ ...r.razorpay, theme: { color: '#00d564' }, retry: { enabled: true },
    handler: guard(async resp => { settled = true; toast('Verifying payment…');
      const v = await api('/pay/razorpay/verify', { method: 'POST', body: { order_id: r.order.id, ...resp } }); paymentDone(v.order, v.coins, at, onPaid); }),
    modal: { ondismiss: () => { if (!settled) api(`/pay/orders/${r.order.id}/cancel`, { method: 'POST', body: { reason: 'Checkout closed' } }).catch(() => {}); } } });
  rzp.on('payment.failed', resp => toast('Payment failed: ' + (resp.error?.description || 'please try another method'), 'err'));
  rzp.open();
});
// UPI QR: scan (or tap "Open UPI app" on a phone) -> pay the exact amount -> paste the 12-digit UTR -> admin verifies.
const isPhone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
function upiCheckout(order, upi) {
  const amt = fmtAmt(order.amount, order.currency), total = order.coins + order.bonus_coins;
  modal(`<div class="upi-pay"><button type="button" class="x" aria-label="Close">✕</button>
    <div class="upi-head"><span>📱</span><div><b>Pay with UPI</b><small class="muted">GPay · PhonePe · Paytm · BHIM · any UPI app</small></div></div>
    <div class="amt">${amt}</div><p class="muted" style="margin-top:-4px">for 🪙 ${total} coins${order.bonus_coins ? ` (incl. ${order.bonus_coins} bonus)` : ''}</p>
    <ol class="upi-steps">
      <li><b>${isPhone() ? 'Tap “Open UPI app” or scan the QR' : 'Scan this QR with your phone'}</b>
        <div class="upi-qr"><img src="${upi.qr}" alt="UPI QR code to pay ${esc(amt)} to ${esc(upi.vpa)}" width="220" height="220"><small>Paying <b>${esc(upi.name)}</b></small></div>
        <div class="row upi-actions">${isPhone() ? `<a class="btn" href="${esc(upi.uri)}">Open UPI app</a>` : ''}
          <button type="button" class="btn small ghost" id="cpv">📋 Copy UPI ID</button><a class="btn small ghost" download="inkverse-upi-${esc(order.id)}.svg" href="${upi.qr}">⬇ Save QR</a></div>
        <small class="muted">UPI ID: <code>${esc(upi.vpa)}</code> · pay exactly <b>${amt}</b></small></li>
      <li><b>Pay ${amt}</b> in your UPI app and wait for “Payment successful”.</li>
      <li><b>Enter the 12-digit UTR / transaction ID</b> from the payment receipt.
        <form class="form" id="utrf"><input name="utr" inputmode="numeric" autocomplete="off" maxlength="16" placeholder="e.g. 412345678901" required aria-label="12-digit UPI transaction ID">
        <button class="btn" id="sub">I have paid — submit</button></form>
        <small class="muted">Find it in your UPI app under <i>History → this payment</i> (called UTR, UPI Ref No. or Transaction ID).</small></li>
    </ol>
    <p class="muted" style="font-size:12px;margin-top:10px">Coins are added after we match your payment — usually within a few hours. You'll get a notification. Closed this by mistake? Use “Continue payment” in your wallet. Order <code>${esc(order.id)}</code></p></div>`, (m, close) => {
    $('.x', m).onclick = close;
    $('#cpv', m).onclick = async () => { try { await navigator.clipboard.writeText(upi.vpa); toast('UPI ID copied 📋', 'ok'); } catch { prompt('Copy the UPI ID:', upi.vpa); } };
    $('#utrf', m).onsubmit = guard(async e => {
      e.preventDefault(); const utr = e.target.utr.value.replace(/\s+/g, '');
      if (!/^\d{12}$/.test(utr)) return toast('The UTR is 12 digits — check the payment details in your UPI app.', 'err');
      const b = $('#sub', m); b.disabled = true; b.innerHTML = '<span class="spin"></span> Submitting…';
      try { await api('/pay/upi/submit', { method: 'POST', body: { order_id: order.id, utr } }); }
      catch (err) { b.disabled = false; b.textContent = 'I have paid — submit'; throw err; }
      close(); toast('Thanks! Payment submitted — coins will be added once it’s verified 🕐', 'ok');
      if (location.hash === '#/wallet') route(); else location.hash = '#/wallet';
    });
  });
}
// Quick top-up popup used by unlock / tip / gift: pick a payment method and a pack without leaving the page.
function buyCoins({ need = 0, reason = '', onPaid } = {}) {
  if (!needLogin()) return;
  const gws = S.cfg.gateways || [];
  if (!gws.length) return toast('Coin purchases are not enabled yet.', 'err');
  let gw = gws.find(g => g.id === localStorage.getItem('iv_gw')) || gws[0];
  const packs = S.cfg.coinPacks, fit = packs.find(p => p.coins >= need) || packs[packs.length - 1];
  const packsHtml = () => packs.map(pk => { const pr = packPrice(pk, gw); return `<button type="button" class="qpack ${need && pk === fit ? 'fit' : ''}" data-p="${pk.id}">${need && pk === fit ? '<span class="ptag">✓ Enough</span>' : pk.tag ? `<span class="ptag">${pk.tag}</span>` : ''}<b>🪙 ${pk.coins}</b><span>${fmtAmt(pr.amount, pr.currency)}</span></button>`; }).join('');
  modal(`<h2>🪙 Get coins</h2>
    ${reason || need ? `<p class="buy-why">${esc(reason)}${need ? ` You need <b>🪙 ${need}</b> more.` : ''}</p>` : ''}
    <p class="muted">You have <b>🪙 ${S.user.coins}</b>.${onPaid ? ' After payment you go right back to what you were doing.' : ''}</p>
    <b style="display:block;margin-top:14px">1. Pay with</b><div class="pay-methods">${gws.map(g => `<button type="button" class="pm ${g.id === gw.id ? 'active' : ''}" data-g="${g.id}"><span>${GW_ICON[g.id] || '💳'}</span><span><b>${esc(g.provider)}</b><small>${esc(g.label)}</small></span></button>`).join('')}</div>
    <b style="display:block;margin-top:14px">2. Pick a pack</b><div class="qpacks" id="qp">${packsHtml()}</div>
    <p class="muted" style="font-size:12px;margin-top:12px">Have a coupon? Use it on the <a href="#/wallet">Wallet</a> page.</p>`, (m, close) => {
    const bind = () => $$('.qpack', m).forEach(b => b.onclick = e => { close(); startCheckout({ pack: b.dataset.p, gateway: gw.id, at: { x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 }, onPaid }); });
    bind();
    $$('.pm', m).forEach(b => b.onclick = () => { gw = gws.find(g => g.id === b.dataset.g); try { localStorage.setItem('iv_gw', gw.id); } catch {} $$('.pm', m).forEach(x => x.classList.toggle('active', x === b)); $('#qp', m).innerHTML = packsHtml(); bind(); });
    $('a[href="#/wallet"]', m).onclick = close;
  });
}
const resumeUpi = guard(async id => { const r = await api(`/pay/orders/${encodeURIComponent(id)}/upi`); upiCheckout(r.order, r.upi); });
function demoCheckout(order, at, onPaid) {
  const amt = fmtAmt(order.amount, order.currency);
  modal(`<div class="demo-pay"><div class="row" style="justify-content:space-between"><b>🧪 InkVerse Sandbox Pay</b><small class="muted">${esc(order.id)}</small></div>
    <div class="amt">${amt}</div><p class="muted" style="margin-top:-6px">${order.coins}${order.bonus_coins ? ` + ${order.bonus_coins} bonus` : ''} coins · no real money is charged</p>
    ${tabsHtml([['upi', 'UPI'], ['card', 'Card'], ['nb', 'Netbanking']], 'upi')}
    <form class="form" id="dp" style="margin-top:12px">
      <section data-m="upi"><label>UPI ID<input name="upi" value="reader@okdemo" autocomplete="off"></label></section>
      <section data-m="card" hidden><label>Card number<input value="4111 1111 1111 1111" inputmode="numeric" autocomplete="off"></label><div class="row"><label style="flex:1">Expiry<input value="12/30"></label><label style="flex:1">CVV<input value="123" type="password"></label></div></section>
      <section data-m="nb" hidden><label>Bank<select><option>State Bank of India</option><option>HDFC Bank</option><option>ICICI Bank</option><option>Axis Bank</option></select></label></section>
      <button class="btn" id="pay">Pay ${amt}</button>
      <button type="button" class="btn ghost small" id="fail">Simulate a declined payment</button>
    </form><p class="muted" style="font-size:12px;margin-top:10px">This sandbox runs the real order → confirmation → credit pipeline. Add Razorpay/Stripe keys to take real payments.</p></div>`, (m, close) => {
    let done = false;
    $$('.tabs button', m).forEach(b => b.onclick = () => { $$('.tabs button', m).forEach(x => x.classList.toggle('active', x === b)); $$('section[data-m]', m).forEach(s => s.hidden = s.dataset.m !== b.dataset.t); });
    const go = outcome => guard(async e => {
      e.preventDefault(); const btn = $('#pay', m); btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Processing…';
      await new Promise(r => setTimeout(r, 900));
      try { const r = await api('/pay/demo/confirm', { method: 'POST', body: { order_id: order.id, outcome } }); done = true; close(); paymentDone(r.order, r.coins, at, onPaid); }
      catch (err) { done = true; close(); toast(err.message, 'err'); route(); }
    });
    $('#dp', m).onsubmit = go('success'); $('#fail', m).onclick = go('fail');
    // closing the window without paying marks the order as abandoned
    new MutationObserver((_, obs) => { if (!m.isConnected) { obs.disconnect(); if (!done) api(`/pay/orders/${order.id}/cancel`, { method: 'POST' }).catch(() => {}); } }).observe($('#modal-root'), { childList: true });
  });
}
function giftModal() {
  modal(`<h2>🎁 Gift coins</h2><p class="muted">Send coins to another reader. Gifts can't be undone.</p><form class="form" id="gf" style="margin-top:12px">
    <label>Username<input name="to" required maxlength="24" autocomplete="off"></label>
    <label>Coins (${S.cfg.giftMin}–${S.cfg.giftMax}, you have 🪙 ${S.user.coins})<input name="coins" type="number" min="${S.cfg.giftMin}" max="${S.cfg.giftMax}" value="50" required></label>
    <label>Message (optional)<input name="message" maxlength="140" placeholder="Enjoy the next chapter!"></label><button class="btn">Send gift</button></form>`, (m, close) => {
    $('#gf', m).onsubmit = guard(async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      if (+f.coins > S.user.coins) { close(); return buyCoins({ need: f.coins - S.user.coins, reason: `Your gift is 🪙 ${f.coins}.`, onPaid: giftModal }); }
      if (!confirm(`Send ${f.coins} coins to ${f.to}?`)) return;
      const r = await api('/wallet/gift', { method: 'POST', body: f }); S.user.coins = r.coins; close(); toast(`Sent ${f.coins} coins to ${f.to} 🎁`, 'ok'); renderNav(); route(); });
  });
}
on(/^\/wallet$/, async (m, p) => {
  if (!S.user) throw Object.assign(new Error('Log in to open your wallet'), { status: 401 });
  const [w, orders, ref] = await Promise.all([api('/wallet'), api('/pay/orders'), api('/me/referral')]);
  const gws = S.cfg.gateways || []; let gw = gws.find(g => g.id === localStorage.getItem('iv_gw')) || gws[0];
  const refLink = `${location.origin}/#/?ref=${ref.code}`;
  const packsHtml = () => w.packs.map(pk => { const pr = packPrice(pk, gw); return `<div class="pack" data-p="${pk.id}" tabindex="0" role="button" aria-label="Buy ${pk.coins} coins for ${fmtAmt(pr.amount, pr.currency)}">${pk.tag ? `<span class="ptag">${pk.tag}</span>` : ''}<div class="c">🪙 ${pk.coins}</div><div class="bonus" data-b="${pk.id}"></div><div style="font-weight:700;font-size:20px">${fmtAmt(pr.amount, pr.currency)}</div><small class="muted">${pr.currency === 'INR' ? '₹' + (pr.amount / pk.coins / 100).toFixed(2) : (pr.amount / pk.coins).toFixed(2) + '¢'} / coin</small><br><button class="btn small" style="margin-top:12px" tabindex="-1">Buy</button></div>`; }).join('');
  const html = `<div class="wrap"><div class="section-head" style="margin-top:0"><h2>Wallet</h2><button class="btn ghost small" id="gift">🎁 Gift coins</button></div>
  <div class="stats"><div class="stat"><span class="muted">Your coins</span><b>🪙 ${w.coins}</b></div><div class="stat"><span class="muted">Check-in streak</span><b>🔥 ${S.user.streak}</b><button class="btn small" id="ck" style="margin-top:8px" ${S.user.can_checkin ? '' : 'disabled'}>${S.user.can_checkin ? 'Claim today\'s coins' : 'Claimed ✓'}</button></div><div class="stat"><span class="muted">Friends invited</span><b>👥 ${ref.invited}</b><small class="muted">${ref.earned} coins earned</small></div></div>
  ${gws.length ? `<div class="card" style="margin-bottom:16px"><div class="row" style="justify-content:space-between;align-items:flex-start;gap:16px">
    <div><b>Pay with</b><div class="pay-methods" role="radiogroup">${gws.map(g => `<button class="pm ${g.id === gw.id ? 'active' : ''}" data-g="${g.id}" role="radio" aria-checked="${g.id === gw.id}"><span>${GW_ICON[g.id] || '💳'}</span><span><b>${esc(g.provider)}</b><small>${esc(g.label)} · ${g.currency}</small></span></button>`).join('')}</div></div>
    <form class="row" id="cpf" style="gap:8px;align-self:flex-end"><input name="code" placeholder="Coupon code" maxlength="20" style="padding:10px 14px;border-radius:99px;border:1px solid var(--line);background:var(--bg);text-transform:uppercase;width:150px"><button class="btn small ghost">Apply</button></form></div>
    <p class="muted" id="cpn" style="margin-top:8px;font-size:13px"></p></div>
  <div class="howto"><div><b>1</b>Choose how to pay</div><div><b>2</b>Tap a coin pack</div><div><b>3</b>Coins land in your wallet — unlock chapters & tip creators</div></div>
  <p class="muted" style="margin-bottom:16px">Coins unlock early-access chapters and tip creators. <b>${S.cfg.creatorShareUnlockPct}%</b> of what you spend on unlocks goes to the creator. 🔒 Payments are processed by the provider — InkVerse never sees your card or UPI PIN.</p>
  <div class="packs" id="packs">${packsHtml()}</div>` : '<div class="card"><b>Coin purchases are not enabled yet.</b></div>'}
  <div class="card ref-card"><div><h3>👥 Invite friends, earn ${ref.bonus} coins each</h3><p class="muted">When a friend signs up with your link and makes their first purchase, you <b>both</b> get 🪙 ${ref.bonus}.</p></div>
    <div class="row" style="gap:8px"><input readonly value="${esc(refLink)}" id="refl" aria-label="Your invite link"><button class="btn small" id="cpy">Copy link</button>${navigator.share ? '<button class="btn small ghost" id="shr">Share</button>' : ''}</div></div>
  ${orders.some(o => o.status === 'pending') ? `<div class="card notice" style="margin-top:16px">🕐 <b>${orders.filter(o => o.status === 'pending').length} UPI payment(s) being verified.</b> Coins appear automatically once confirmed — you'll get a notification.</div>` : ''}
  <div class="section-head"><h2>Payments</h2></div><div class="card table-wrap" style="padding:6px 14px"><table><thead><tr><th>Date</th><th>Order</th><th>Coins</th><th>Amount</th><th>Method</th><th>Status</th><th></th></tr></thead><tbody>${orders.map(o => `<tr><td>${dt(o.created_at)}</td><td><code>${esc(o.id)}</code></td><td>🪙 ${o.coins}${o.bonus_coins ? ` <small class="ok">+${o.bonus_coins}</small>` : ''}</td><td>${esc(o.display)}</td><td>${GW_ICON[o.gateway] || ''} ${esc(o.gateway)}</td><td>${statusPill(o.status)}</td><td>${o.status === 'paid' || o.status === 'refunded' ? `<a class="btn small ghost" href="#/receipt/${esc(o.id)}">Receipt</a>` : o.gateway === 'upi' && o.status === 'created' ? `<button class="btn small" data-resume="${esc(o.id)}">Continue payment</button>` : o.status === 'pending' ? `<small class="muted">UTR ${esc(o.payment_id || '')}</small>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">No payments yet.</td></tr>'}</tbody></table></div>
  <div class="section-head"><h2>Coin history</h2></div><div class="card table-wrap" style="padding:6px 14px"><table><thead><tr><th>When</th><th>Type</th><th>Coins</th><th>Note</th></tr></thead><tbody>${w.history.map(h => `<tr><td>${dt(h.created_at)}</td><td>${h.type.replace('_', ' ')}</td><td class="${h.coins > 0 ? 'ok' : ''}">${h.coins > 0 ? '+' : ''}${h.coins || ''}</td><td>${esc(h.note)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">No activity yet.</td></tr>'}</tbody></table></div></div>`;
  return { html, mount(v) {
    let coupon = null;
    $('#ck', v)?.addEventListener('click', async e => { await checkin(e); setTimeout(route, 900); });
    $('#gift', v).onclick = () => giftModal();
    $$('[data-resume]', v).forEach(b => b.onclick = () => resumeUpi(b.dataset.resume));
    $('#cpy', v).onclick = async () => { try { await navigator.clipboard.writeText(refLink); toast('Invite link copied 📋', 'ok'); } catch { $('#refl', v).select(); } };
    $('#shr', v)?.addEventListener('click', () => navigator.share({ title: 'Join me on InkVerse', text: `Read comics & web novels with me — we both get ${ref.bonus} coins!`, url: refLink }).catch(() => {}));
    if (p.get('cancelled')) { api(`/pay/orders/${encodeURIComponent(p.get('cancelled'))}/cancel`, { method: 'POST' }).catch(() => {}); toast('Checkout cancelled — you were not charged.'); }
    const showBonus = () => $$('[data-b]', v).forEach(el => { const pk = w.packs.find(x => x.id === el.dataset.b); el.textContent = coupon ? `+${Math.floor(pk.coins * coupon.bonus_pct / 100)} bonus` : ''; });
    const bindPacks = () => $$('.pack', v).forEach(pk => { const buy = e => startCheckout({ pack: pk.dataset.p, gateway: gw.id, coupon: coupon?.code, at: { x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2 } });
      pk.onclick = buy; pk.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); buy(e); } }; });
    bindPacks();
    $$('.pm', v).forEach(b => b.onclick = () => { gw = gws.find(g => g.id === b.dataset.g); try { localStorage.setItem('iv_gw', gw.id); } catch {}
      $$('.pm', v).forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-checked', x === b); }); $('#packs', v).innerHTML = packsHtml(); bindPacks(); showBonus(); });
    $('#cpf', v)?.addEventListener('submit', guard(async e => { e.preventDefault(); const code = e.target.code.value.trim(); const n = $('#cpn', v);
      if (!code) { coupon = null; n.textContent = ''; return showBonus(); }
      try { coupon = await api('/pay/coupon', { method: 'POST', body: { code } }); n.innerHTML = `🎉 <b>${esc(coupon.code)}</b> applied — <b>+${coupon.bonus_pct}%</b> bonus coins on any pack.`; n.className = 'ok'; }
      catch (err) { coupon = null; n.textContent = err.message; n.className = 'err-text'; }
      showBonus(); }));
  } };
});
on(/^\/receipt\/([\w-]+)$/, async (m, p) => {
  if (!S.user) throw Object.assign(new Error('Log in to see this receipt'), { status: 401 });
  let o = await api('/pay/orders/' + m[1]);
  // Stripe redirects back before its webhook may have arrived: poll briefly.
  for (let i = 0; p.get('paid') && o.status === 'created' && i < 8; i++) { await new Promise(r => setTimeout(r, 1500)); o = await api('/pay/orders/' + m[1]); }
  if (p.get('paid') && o.status === 'paid') { await refreshMe(); renderNav(); }
  const row = (k, val) => `<tr><td class="muted">${k}</td><td style="text-align:right">${val}</td></tr>`;
  const html = `<div class="wrap" style="max-width:640px"><div class="card receipt">
    <div class="row" style="justify-content:space-between;align-items:flex-start"><div><a class="logo" href="#/"><b>INK</b>VERSE</a><p class="muted" style="font-size:12px">${esc(o.seller)}${o.sellerAddress ? '<br>' + esc(o.sellerAddress) : ''}${o.gstin ? '<br>GSTIN ' + esc(o.gstin) : ''}</p></div><div style="text-align:right"><h2>Receipt</h2>${statusPill(o.status)}</div></div>
    <table style="margin-top:18px"><tbody>${row('Receipt no.', `<code>${esc(o.id)}</code>`)}${row('Date', dt(o.paid_at || o.created_at))}${row('Billed to', `${esc(o.username)}<br><small class="muted">${esc(o.email)}</small>`)}
    ${row('Item', `${o.coins} InkVerse coins`)}${o.bonus_coins ? row(`Coupon ${esc(o.coupon)}`, `+${o.bonus_coins} bonus coins`) : ''}${row('Payment method', `${GW_ICON[o.gateway] || ''} ${esc(o.gateway)}`)}${o.payment_id ? row('Payment ID', `<code>${esc(o.payment_id)}</code>`) : ''}
    ${o.refunded_at ? row('Refunded on', dt(o.refunded_at)) : ''}<tr class="total"><td>Total</td><td style="text-align:right">${esc(o.display)}</td></tr></tbody></table>
    ${o.status === 'created' ? '<p class="muted" style="margin-top:12px">⏳ We are waiting for confirmation from the payment provider. Coins are added automatically as soon as it arrives.</p>' : ''}
    ${o.gateway === 'demo' ? '<p class="muted" style="margin-top:12px;font-size:12px">Sandbox payment — no real money was charged.</p>' : ''}${o.gateway === 'upi' && o.status === 'pending' ? '<p class="muted" style="margin-top:12px;font-size:12px">🕐 We are verifying this UPI payment. Coins will be added once it is confirmed.</p>' : ''}
    <div class="row no-print" style="margin-top:18px"><button class="btn" id="prt">🖨 Print / Save PDF</button><a class="btn ghost" href="#/wallet">Back to wallet</a></div></div></div>`;
  return { html, mount(v) { $('#prt', v).onclick = () => print(); } };
});

// ---------------- STUDIO ----------------
// dependency-free SVG area chart with hover tooltips (<title>) and animated draw-in
function chart(vals, labels, color, fmt) {
  const W = 520, H = 160, P = 8, max = Math.max(...vals, 1), step = (W - P * 2) / (vals.length - 1 || 1);
  const pts = vals.map((v, i) => [P + i * step, H - P - (v / max) * (H - P * 2)]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const id = 'g' + Math.random().toString(36).slice(2, 7);
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;margin-top:8px" role="img" aria-label="30 day chart"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
  <path d="${line} L${P + (vals.length - 1) * step} ${H - P} L${P} ${H - P}Z" fill="url(#${id})"/><path d="${line}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1;animation:draw 1.4s var(--ease) forwards"/>
  ${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${color}" opacity="0" style="cursor:pointer"><title>${labels[i]}: ${fmt(vals[i])}</title><set attributeName="opacity" to="1" begin="mouseover" end="mouseout"/></circle>`).join('')}</svg>
  <div class="row muted" style="justify-content:space-between;font-size:11px"><span>${labels[0]}</span><span>peak ${fmt(max)}</span><span>${labels[labels.length - 1]}</span></div>`;
}
const tabsHtml = (names, cur) => `<div class="tabs">${names.map(([k, t]) => `<button data-t="${k}" class="${k === cur ? 'active' : ''}">${t}</button>`).join('')}</div>`;
on(/^\/studio$/, async (m, p) => {
  if (!S.user) throw Object.assign(new Error('Log in to open the Studio'), { status: 401 });
  if (S.user.role === 'reader') throw new Error('Studio is for creators. Use the menu → "Become a creator".');
  const [d, an] = await Promise.all([api('/creator/dashboard'), api('/creator/analytics')]), e = d.earnings, u = S.user;
  const html = `<div class="wrap"><div class="section-head" style="margin-top:0"><h2>Creator Studio</h2><a class="btn" href="#/studio/new">＋ New series</a></div>
  <div class="stats"><div class="stat"><span class="muted">Available to withdraw</span><b>${money(e.available)}</b></div><div class="stat"><span class="muted">Pending (${d.holdDays}-day hold)</span><b>${money(e.pending)}</b></div><div class="stat"><span class="muted">Lifetime earnings</span><b>${money(e.lifetime)}</b></div><div class="stat"><span class="muted">Total views</span><b>${d.totalViews}</b></div><div class="stat"><span class="muted">Followers</span><b>${d.totalFollowers}</b></div></div>
  <div class="card"><div class="row" style="justify-content:space-between"><h3>💸 Payouts</h3><button type="button" class="btn small ghost" id="csv">⬇ Export earnings CSV</button></div><p class="muted" style="margin:6px 0 12px">Minimum payout ${money(d.minPayoutCents)}. Earnings are held ${d.holdDays} days to cover refunds/chargebacks. You earn ${S.cfg.creatorShareUnlockPct}% of chapter unlocks and ${S.cfg.creatorShareTip * 100}% of tips.</p>
  <form class="form" id="pf" style="grid-template-columns:1fr auto;align-items:end"><label>Payout email (PayPal/bank contact)<input name="payout_email" type="email" value="${esc(u.payout_email || '')}" required></label><span></span>
  <label class="check" style="grid-column:1/-1"><input type="checkbox" name="tax" ${u.tax_ok ? 'checked' : ''}> I confirm I own the rights to everything I publish and that I'm responsible for taxes on my earnings.</label>
  <div class="row" style="grid-column:1/-1"><button class="btn ghost">Save payout settings</button><button type="button" class="btn" id="po" ${e.available >= d.minPayoutCents ? '' : 'disabled'}>Request payout ${money(e.available)}</button></div></form>
  ${d.payouts.length ? `<table style="margin-top:14px"><tbody>${d.payouts.map(p => `<tr><td>${dt(p.created_at)}</td><td>${money(p.cents)}</td><td>${p.status}</td></tr>`).join('')}</tbody></table>` : ''}</div>
  <div class="section-head"><h2>📈 Analytics · last 30 days</h2></div>
  <div class="row" style="align-items:stretch"><div class="card" style="flex:1;min-width:300px"><b>Views</b> <span class="muted">· ${an.views.reduce((a, b) => a + b, 0)} total</span>${chart(an.views, an.days, '#00d564', v => v + ' views')}</div>
  <div class="card" style="flex:1;min-width:300px"><b>Earnings</b> <span class="muted">· ${money(an.earnings.reduce((a, b) => a + b, 0))} (pre-hold)</span>${chart(an.earnings, an.days, '#ff4d8d', v => money(v))}</div></div>
  <div class="row" style="align-items:stretch;margin-top:14px"><div class="card" style="flex:1;min-width:260px"><b>🏆 Top supporters</b>${an.supporters.map(x => `<div class="row" style="margin-top:8px">${avatar(x.username)}<b>${esc(x.username)}</b><span class="muted" style="margin-left:auto">🪙 ${x.coins}</span></div>`).join('') || '<p class="muted">Supporters appear after unlocks and tips.</p>'}</div>
  <div class="card" style="flex:1;min-width:260px"><b>🔥 Most-read chapters</b>${an.topChapters.map(x => `<div class="row" style="margin-top:8px"><span>${esc(x.st)} #${x.number}</span><span class="muted" style="margin-left:auto">👁 ${x.views}</span></div>`).join('') || '<p class="muted">No chapters yet.</p>'}</div>
  <div class="card" style="flex:1;min-width:260px"><b>💰 Revenue mix</b>${an.split.map(x => `<div class="row" style="margin-top:8px"><span>${x.source === 'unlock' ? '🔓 Chapter unlocks' : '💖 Tips'} <small class="muted">(${x.n})</small></span><span style="margin-left:auto">${money(x.cents)}</span></div>`).join('') || '<p class="muted">No revenue yet.</p>'}</div></div>
  <div class="section-head"><h2>Your series</h2></div>${d.series.length ? `<div class="grid">${d.series.map(s => `<div>${card(s)}<small class="muted">💰 ${money(s.earned_cents)} · 👁 ${s.views}</small><br><a class="btn small ghost" href="#/studio/series/${s.id}" style="margin-top:6px">Manage</a></div>`).join('')}</div>` : '<p class="muted">You haven\'t published anything yet. Create your first series!</p>'}</div>`;
  return { html, mount(v) {
    $('#pf', v).onsubmit = guard(async ev => { ev.preventDefault(); const f = new FormData(ev.target); S.user = await api('/me', { method: 'PATCH', body: { payout_email: f.get('payout_email'), tax_ok: f.get('tax') === 'on' } }); toast('Payout settings saved', 'ok'); });
    $('#po', v).onclick = guard(async () => { await api('/creator/payout', { method: 'POST' }); toast('Payout requested — an admin will review it.', 'ok'); route(); });
    $('#csv', v).onclick = guard(async () => { const r = await fetch('/api/creator/earnings.csv', { headers: { Authorization: 'Bearer ' + S.token } }); if (!r.ok) throw new Error('Export failed.');
      const url = URL.createObjectURL(await r.blob()); Object.assign(document.createElement('a'), { href: url, download: `inkverse-earnings-${new Date().toISOString().slice(0, 10)}.csv` }).click(); setTimeout(() => URL.revokeObjectURL(url), 2000); });
  } };
});

on(/^\/studio\/new$/, async () => {
  if (!S.user || S.user.role === 'reader') throw new Error('Creators only.');
  const html = `<div class="wrap" style="max-width:720px"><div class="section-head" style="margin-top:0"><h2>New series</h2></div><form class="form card" id="nf">
  <label>Title<input name="title" required maxlength="80"></label><label>Format<select name="type"><option value="comic">Comic (image pages)</option><option value="novel">Web novel (text)</option><option value="magazine">Magazine (articles)</option><option value="poetry">Poetry (poems)</option></select></label>
  <label>Synopsis<textarea name="synopsis" maxlength="1500" required></textarea></label>
  <div><b style="font-size:13px">Genres (up to 4)</b><div style="margin-top:8px">${S.cfg.genres.map(g => `<label class="chip"><input type="checkbox" name="g" value="${g}" style="display:none">${g}</label>`).join('')}</div></div>
  <label>Release plan<select name="schedule"><option value="weekly">Weekly schedule (new chapter every 7 days)</option><option value="bulk">Batch release (publish many at once)</option></select></label>
  <label>Cover image (3:4, max 8MB — optional, a cover is generated otherwise)<input type="file" name="cover" accept="image/*"></label>
  <label class="check"><input type="checkbox" name="mature"> Contains mature content (18+ readers only)</label>
  <label class="check"><input type="checkbox" required> I own all rights to this work and agree to the Creator Terms.</label><button class="btn">Create series</button></form></div>`;
  return { html, mount(v) {
    $$('.chip input', v).forEach(i => i.onchange = () => { if ($$('.chip input:checked', v).length > 4) { i.checked = false; return toast('Max 4 genres', 'err'); } i.parentElement.classList.toggle('active', i.checked); });
    $('#nf', v).onsubmit = guard(async e => { e.preventDefault(); const f = new FormData(e.target); f.set('genres', f.getAll('g').join(',')); f.set('mature', f.get('mature') === 'on'); if (!f.get('cover')?.size) f.delete('cover'); const r = await api('/series', { method: 'POST', form: f }); toast('Series created! Add your first chapter.', 'ok'); location.hash = '#/studio/series/' + r.id; });
  } };
});

on(/^\/studio\/series\/(\d+)$/, async m => {
  if (!S.user) throw Object.assign(new Error('Log in first'), { status: 401 });
  const s = await api('/series/' + m[1]); if (!s.own) throw new Error('This is not your series.');
  const novel = isText(s.type);
  const pubFields = `<fieldset class="form" style="border:1px solid var(--line);border-radius:12px;padding:14px"><legend style="font-weight:700;font-size:13px">Release</legend>
    <label class="check"><input type="radio" name="publish_mode" value="now" ${s.schedule === 'bulk' ? 'checked' : ''}> Publish immediately</label>
    <label class="check"><input type="radio" name="publish_mode" value="weekly" ${s.schedule === 'weekly' ? 'checked' : ''}> Weekly — auto-schedule into the next free 7-day slot</label>
    <label class="check"><input type="radio" name="publish_mode" value="date"> Pick a date <input type="datetime-local" name="publish_at" style="width:auto"></label>
    <label>Early-access price (coins, ${S.cfg.minCoinsPerChapter}–${S.cfg.maxCoinsPerChapter}; 0 = free)<input type="number" name="price_coins" min="0" max="${S.cfg.maxCoinsPerChapter}" value="0"></label>
    <label>Becomes free after (days, 0 = stays premium; max ${S.cfg.maxFreeAfterDays})<input type="number" name="free_after_days" min="0" max="${S.cfg.maxFreeAfterDays}" value="7"></label></fieldset>`;
  const html = `<div class="wrap" style="max-width:860px"><a class="btn ghost small" href="#/series/${s.id}">← View public page</a><div class="section-head"><h2>${esc(s.title)}</h2><span class="chip">${s.status}</span></div>
  <div class="row" style="margin-bottom:16px"><select id="st" class="chip">${['ongoing', 'hiatus', 'completed'].map(x => `<option ${s.status === x ? 'selected' : ''}>${x}</option>`).join('')}</select><span class="muted">${s.chapters.length} chapters (${s.chapters.filter(c => c.scheduled).length} scheduled)</span></div>
  ${tabsHtml([['one', novel ? 'Add chapter' : 'Upload chapter'], ...(novel ? [['bulk', 'Bulk import']] : []), ['list', 'Chapters']], 'one')}
  <section data-p="one"><form class="form card" id="cf"><label>Chapter title<input name="title" required maxlength="100"></label>
  ${novel ? '<label>Text<textarea name="content" style="min-height:260px" required minlength="20"></textarea></label>' : '<div class="drop" id="drop"><label>Page images in reading order (PNG/JPG/WebP, vertical strips welcome)<input type="file" name="pages" accept="image/*" multiple required></label><small class="muted" id="fc"></small></div>'}
  <label>Author's note to readers (optional)<textarea name="author_note" maxlength="500" style="min-height:70px"></textarea></label>
  ${pubFields}<button class="btn">Publish / schedule chapter</button></form></section>
  ${novel ? `<section data-p="bulk" hidden><form class="form card" id="bf"><p class="muted">Paste many chapters at once. Start each with a line like <code># Chapter title</code>. With "Weekly" they're scheduled one per week.</p><textarea name="text" style="min-height:260px" placeholder="# The Beginning&#10;Once upon a time…&#10;&#10;# Chapter two&#10;…"></textarea>${pubFields.replace(/name="publish_at"/, 'name="publish_at_unused"')}<button class="btn">Import chapters</button></form></section>` : ''}
  <section data-p="list" hidden><div class="card" style="padding:6px 14px"><table><tbody>${s.chapters.map(c => `<tr><td>#${c.number}</td><td>${esc(c.title)}</td><td>${c.scheduled ? '⏰ ' + dt(c.publish_at) : '✅ live'}</td><td>${c.price_coins ? '🪙' + c.price_coins : 'free'}</td><td>👁 ${c.views}</td></tr>`).join('')}</tbody></table></div></section></div>`;
  return { html, mount(v) {
    $$('.tabs button', v).forEach(b => b.onclick = () => { $$('.tabs button', v).forEach(x => x.classList.toggle('active', x === b)); $$('section[data-p]', v).forEach(x => x.hidden = x.dataset.p !== b.dataset.t); });
    $('#st', v).onchange = guard(async e => { await api('/series/' + s.id, { method: 'PATCH', body: { status: e.target.value } }); toast('Status updated', 'ok'); });
    $('input[type=file][name=pages]', v)?.addEventListener('change', e => $('#fc').textContent = e.target.files.length + ' page(s) selected');
    $('#cf', v).onsubmit = guard(async e => { e.preventDefault(); const f = new FormData(e.target); if (f.get('publish_at')) f.set('publish_at', new Date(f.get('publish_at')).toISOString()); const r = await api(`/series/${s.id}/chapters`, { method: 'POST', form: f }); toast(r.publish_at > Date.now() ? 'Scheduled for ' + dt(r.publish_at) : 'Published!', 'ok'); route(); });
    $('#bf', v)?.addEventListener('submit', guard(async e => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); const r = await api(`/series/${s.id}/chapters/bulk`, { method: 'POST', body: f }); toast(r.created + ' chapters imported', 'ok'); route(); }));
  } };
});

// ---------------- ADMIN ----------------
on(/^\/admin$/, async (m, p) => {
  if (S.user?.role !== 'admin') throw new Error('Moderators only.');
  const tab = p.get('t') || 'reports';
  const [ov, reports, payouts, dmca, appeals, audit, words, orders, coupons, rev, roleReqs] = await Promise.all([api('/admin/overview'), api('/admin/reports'), api('/admin/payouts'), api('/admin/dmca'), api('/admin/appeals'), api('/admin/audit'), api('/admin/words'), api('/admin/orders'), api('/admin/coupons'), api('/admin/revenue'), api('/admin/role-requests')]);
  const html = `<div class="wrap"><div class="section-head" style="margin-top:0"><h2>Moderation & Operations</h2></div>
  <div class="stats"><div class="stat"><span class="muted">Users</span><b>${ov.users}</b></div><div class="stat"><span class="muted">Series</span><b>${ov.series}</b></div><div class="stat"><span class="muted">Open reports</span><b>${ov.openReports}</b></div><div class="stat"><span class="muted">Pending payouts</span><b>${ov.pendingPayouts}</b></div>${(ov.revenue.length ? ov.revenue : [{ currency: 'INR', amount: 0, n: 0 }]).map(r => `<div class="stat"><span class="muted">Revenue (${r.currency}) · ${r.n} orders</span><b>${fmtAmt(r.amount, r.currency)}</b></div>`).join('')}<div class="stat"><span class="muted">Checkout conversion · 30d</span><b>${rev.conversion ?? '–'}${rev.conversion != null ? '%' : ''}</b><small class="muted">${rev.attempts} attempts</small></div><div class="stat"><span class="muted">Creator earnings accrued</span><b>${money(ov.creatorEarnedCents)}</b></div></div>
  ${tabsHtml([['roles', `Role requests${roleReqs.length ? ` · 🙋 ${roleReqs.length}` : ''}`], ['reports', `Reports (${reports.length})`], ['orders', `Orders${orders.some(o => o.status === 'pending') ? ` · 🕐 ${orders.filter(o => o.status === 'pending').length} to verify` : ` (${orders.length})`}`], ['coupons', 'Coupons'], ['payouts', 'Payouts'], ['dmca', `Copyright (${dmca.filter(d => d.status === 'open').length})`], ['appeals', `Appeals (${appeals.filter(a => a.status === 'open').length})`], ['words', 'Word filter'], ['audit', 'Audit log'], ['users', 'Users']], tab)}
  <section data-p="roles" ${tab === 'roles' ? '' : 'hidden'}><div class="card table-wrap" style="padding:6px 14px"><table><thead><tr><th>User</th><th>Now</th><th>Wants to be</th><th></th></tr></thead><tbody>${roleReqs.map(r => `<tr><td>${esc(r.username)}<br><small class="muted">${esc(r.email)}</small></td><td>${ROLE_LABEL[r.role]}</td><td><b>${ROLE_LABEL[r.requested_role]}</b></td><td><button class="btn small" data-rr="${r.id}" data-a="approve">✅ Approve</button> <button class="btn small ghost" data-rr="${r.id}" data-a="reject">Reject</button></td></tr>`).join('') || '<tr><td colspan="4" class="muted">No pending requests.</td></tr>'}</tbody></table></div></section>
  <section data-p="appeals" ${tab === 'appeals' ? '' : 'hidden'}><div class="card" style="padding:6px 14px"><table><thead><tr><th>User</th><th>Appeal</th><th>Status</th><th></th></tr></thead><tbody>${appeals.map(a => `<tr><td>${esc(a.username)}<br><small class="muted">${a.strikes} strike(s)</small></td><td>${esc(a.text)}<br><small class="muted">${dt(a.created_at)}</small></td><td>${a.status}</td><td>${a.status === 'open' ? `<button class="btn small" data-apid="${a.id}" data-a="accept">Accept</button> <button class="btn small ghost" data-apid="${a.id}" data-a="reject">Reject</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">No appeals.</td></tr>'}</tbody></table></div></section>
  <section data-p="words" ${tab === 'words' ? '' : 'hidden'}><div class="card"><p class="muted">Extra blocked words (matched even with spacing/punctuation tricks). Matches are masked and the author gets a strike.</p><form class="row" id="wf" style="margin:12px 0"><input name="word" placeholder="add a word" style="padding:10px 14px;border-radius:99px;border:1px solid var(--line);background:var(--bg)"><button class="btn small">Add</button></form><div>${words.map(w => `<span class="chip">${esc(w)} <a href="#" data-rw="${esc(w)}" aria-label="remove ${esc(w)}">✕</a></span>`).join('') || '<span class="muted">No custom words yet.</span>'}</div></div></section>
  <section data-p="audit" ${tab === 'audit' ? '' : 'hidden'}><div class="card" style="padding:6px 14px"><table><thead><tr><th>When</th><th>Admin</th><th>Action</th><th>Target</th></tr></thead><tbody>${audit.map(a => `<tr><td>${dt(a.created_at)}</td><td>${esc(a.username)}</td><td>${esc(a.action)}</td><td>${esc(a.target)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">No actions logged yet.</td></tr>'}</tbody></table></div></section>
  <section data-p="reports" ${tab === 'reports' ? '' : 'hidden'}><div class="card" style="padding:6px 14px"><table><thead><tr><th>Type</th><th>Content</th><th>Reason</th><th>Action</th></tr></thead><tbody>${reports.map(r => `<tr><td>${r.target_type}<br><small class="muted">#${r.target_id}</small></td><td><b>${esc(r.target?.author || '')}</b><br>${esc(r.target?.body || '(gone)')}${r.target?.status === 'hidden' ? '<br><small class="muted">auto-hidden</small>' : ''}</td><td>${esc(r.reason)}<br><small class="muted">by ${esc(r.reporter || 'auto-mod')}</small></td><td class="row" style="gap:6px"><button class="btn small ghost" data-rid="${r.id}" data-a="dismiss">Dismiss</button><button class="btn small" data-rid="${r.id}" data-a="hide">Remove</button><button class="btn small pink" data-rid="${r.id}" data-a="warn">Remove + strike</button><button class="btn small danger" data-rid="${r.id}" data-a="ban">Remove + ban</button></td></tr>`).join('') || '<tr><td colspan="4" class="muted">🎉 Queue is clear.</td></tr>'}</tbody></table></div></section>
  <section data-p="payouts" ${tab === 'payouts' ? '' : 'hidden'}><div class="card" style="padding:6px 14px"><table><thead><tr><th>Creator</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>${payouts.map(p => `<tr><td>${esc(p.username)}<br><small class="muted">${esc(p.payout_email || '')}</small></td><td>${money(p.cents)}</td><td>${p.status}</td><td>${p.status === 'requested' ? `<button class="btn small" data-pid="${p.id}" data-a="approve">Mark paid</button> <button class="btn small ghost" data-pid="${p.id}" data-a="reject">Reject</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">No payouts.</td></tr>'}</tbody></table></div></section>
  <section data-p="dmca" ${tab === 'dmca' ? '' : 'hidden'}><div class="card" style="padding:6px 14px"><table><tbody>${dmca.map(d => `<tr><td><b>${esc(d.title)}</b><br><small class="muted">${esc(d.claimant)} · ${esc(d.email)}</small></td><td>${esc(d.details)}</td><td>${d.status}</td><td>${d.status === 'open' ? `<button class="btn small danger" data-did="${d.id}" data-a="takedown">Take down</button> <button class="btn small ghost" data-did="${d.id}" data-a="dismiss">Dismiss</button>` : d.status === 'takedown' ? `<button class="btn small ghost" data-did="${d.id}" data-a="counter">Restore (counter-notice)</button>` : ''}</td></tr>`).join('') || '<tr><td class="muted">No claims.</td></tr>'}</tbody></table></div></section>
  <section data-p="orders" ${tab === 'orders' ? '' : 'hidden'}>${orders.some(o => o.status === 'pending') ? '<p class="card notice" style="margin-bottom:10px">🕐 Check each UTR and amount in your bank / UPI app before approving. Approve credits the coins; Reject notifies the buyer.</p>' : ''}<div class="row" style="margin-bottom:10px">${rev.byGateway.map(g => `<span class="chip">${GW_ICON[g.gateway] || ''} ${esc(g.gateway)}: ${fmtAmt(g.amount, g.currency)} · ${g.n}</span>`).join('') || '<span class="muted">No paid orders yet.</span>'}</div><div class="card table-wrap" style="padding:6px 14px"><table><thead><tr><th>Date</th><th>Order</th><th>User</th><th>Coins</th><th>Amount</th><th>Method</th><th>Status</th><th></th></tr></thead><tbody>${orders.map(o => `<tr><td>${dt(o.created_at)}</td><td><a href="#/receipt/${esc(o.id)}"><code>${esc(o.id)}</code></a>${o.failure ? `<br><small class="muted">${esc(o.failure)}</small>` : ''}</td><td>${esc(o.username)}</td><td>${o.coins}${o.bonus_coins ? ` <small class="ok">+${o.bonus_coins}</small>` : ''}</td><td>${esc(o.display)}</td><td>${GW_ICON[o.gateway] || ''} ${esc(o.gateway)}</td><td>${statusPill(o.status)}</td><td>${o.status === 'pending' ? `<small class="muted">UTR</small> <code>${esc(o.payment_id || '')}</code><div class="row" style="gap:6px;margin-top:6px"><button class="btn small" data-upi="${esc(o.id)}" data-a="approve">✅ Approve</button><button class="btn small ghost" data-upi="${esc(o.id)}" data-a="reject">Reject</button></div>` : o.status === 'paid' ? `<button class="btn small ghost" data-refund="${esc(o.id)}">Refund</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="8" class="muted">No orders yet.</td></tr>'}</tbody></table></div></section>
  <section data-p="coupons" ${tab === 'coupons' ? '' : 'hidden'}><div class="card"><p class="muted">Coupons give bonus coins on top of a pack (each reader can use a code once).</p><form class="row coupon-form" id="cof" style="margin:12px 0;gap:8px"><input name="code" placeholder="CODE" required maxlength="20" style="text-transform:uppercase"><input name="bonus_pct" type="number" min="1" max="100" placeholder="Bonus %" required><input name="max_uses" type="number" min="0" placeholder="Max uses (0 = ∞)"><input name="days" type="number" min="0" placeholder="Valid days (0 = ∞)"><button class="btn small">Create coupon</button></form>
  <div class="table-wrap"><table><thead><tr><th>Code</th><th>Bonus</th><th>Used</th><th>Expires</th><th>Status</th><th></th></tr></thead><tbody>${coupons.map(c => `<tr><td><code>${esc(c.code)}</code></td><td>+${c.bonus_pct}%</td><td>${c.uses}${c.max_uses ? ' / ' + c.max_uses : ''}</td><td>${c.expires_at ? dt(c.expires_at) : 'never'}</td><td>${c.active ? '✅ active' : '⏸ paused'}</td><td><button class="btn small ghost" data-cpt="${esc(c.code)}">${c.active ? 'Pause' : 'Activate'}</button></td></tr>`).join('') || '<tr><td colspan="6" class="muted">No coupons yet.</td></tr>'}</tbody></table></div></div></section>
  <section data-p="users" ${tab === 'users' ? '' : 'hidden'}><form class="search" id="uf" style="margin-bottom:12px"><input id="uq" placeholder="Search username" style="width:260px"></form><div id="ul"></div></section></div>`;
  return { html, mount(v) {
    $$('.tabs button', v).forEach(b => b.onclick = () => { $$('.tabs button', v).forEach(x => x.classList.toggle('active', x === b)); $$('section[data-p]', v).forEach(x => x.hidden = x.dataset.p !== b.dataset.t); if (b.dataset.t === 'users') loadUsers(''); });
    const act = (sel, url) => $$(sel, v).forEach(b => b.onclick = guard(async () => { await api(url(b), { method: 'POST', body: { action: b.dataset.a } }); toast('Done', 'ok'); const t = $('.tabs .active', v).dataset.t; location.hash = '#/admin?t=' + t; route(); }));
    act('[data-rid]', b => '/admin/reports/' + b.dataset.rid); act('[data-pid]', b => '/admin/payouts/' + b.dataset.pid); act('[data-did]', b => '/admin/dmca/' + b.dataset.did); act('[data-apid]', b => '/admin/appeals/' + b.dataset.apid); act('[data-rr]', b => '/admin/role-requests/' + b.dataset.rr);
    $$('[data-upi]', v).forEach(b => b.onclick = guard(async () => { const approve = b.dataset.a === 'approve';
      if (approve && !confirm(`Approve ${b.dataset.upi}? Only do this if the money is in your account.`)) return;
      const reason = approve ? undefined : prompt('Reason shown to the buyer:', 'Payment not found for this transaction ID'); if (reason === null) return;
      await api(`/admin/orders/${b.dataset.upi}/upi`, { method: 'POST', body: { action: b.dataset.a, reason } }); toast(approve ? 'Approved — coins credited ✅' : 'Rejected', 'ok'); location.hash = '#/admin?t=orders'; route(); }));
    $$('[data-refund]', v).forEach(b => b.onclick = guard(async () => { if (!confirm(`Refund ${b.dataset.refund}? Money goes back to the buyer and the coins are taken out of their wallet.`)) return;
      const r = await api(`/admin/orders/${b.dataset.refund}/refund`, { method: 'POST' }); toast(r.shortfall ? `Refunded. ${r.shortfall} coins had already been spent.` : 'Refunded.', 'ok'); location.hash = '#/admin?t=orders'; route(); }));
    $('#cof', v).onsubmit = guard(async e => { e.preventDefault(); await api('/admin/coupons', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) }); toast('Coupon created', 'ok'); location.hash = '#/admin?t=coupons'; route(); });
    $$('[data-cpt]', v).forEach(b => b.onclick = guard(async () => { await api('/admin/coupons', { method: 'POST', body: { code: b.dataset.cpt, toggle: true } }); location.hash = '#/admin?t=coupons'; route(); }));
    const wordCall = guard(async (word, remove) => { await api('/admin/words', { method: 'POST', body: { word, remove } }); location.hash = '#/admin?t=words'; route(); });
    $('#wf', v).onsubmit = e => { e.preventDefault(); wordCall(e.target.word.value, false); };
    $$('[data-rw]', v).forEach(a => a.onclick = e => { e.preventDefault(); wordCall(a.dataset.rw, true); });
    const loadUsers = guard(async q => { const us = await api('/admin/users?q=' + encodeURIComponent(q)); $('#ul').innerHTML = `<div class="card" style="padding:6px 14px"><table><thead><tr><th>User</th><th>Role</th><th>Strikes</th><th>Status</th><th></th></tr></thead><tbody>${us.map(u => `<tr><td>${esc(u.username)}<br><small class="muted">${esc(u.email)}</small></td><td>${u.role}</td><td>${u.strikes}</td><td>${u.banned ? '⛔ banned' : u.muted_until > Date.now() ? '🔇 muted' : 'ok'}</td><td>${u.role === 'admin' ? (u.id === S.user.id ? '<span class="muted">you</span>' : `<button class="btn small ghost" data-uid="${u.id}" data-a="demote">Remove moderator</button>`) : u.banned ? `<button class="btn small ghost" data-uid="${u.id}" data-a="unban">Unban</button>` : `<button class="btn small ghost" data-uid="${u.id}" data-a="unmute">Unmute</button> <button class="btn small danger" data-uid="${u.id}" data-a="ban">Ban</button> <button class="btn small" data-uid="${u.id}" data-a="promote">Make moderator</button>`}</td></tr>`).join('')}</tbody></table></div>`; $$('[data-uid]').forEach(b => b.onclick = guard(async () => { await api('/admin/users/' + b.dataset.uid, { method: 'POST', body: { action: b.dataset.a } }); toast('Updated', 'ok'); loadUsers($('#uq').value); })); });
    $('#uf', v).onsubmit = e => { e.preventDefault(); loadUsers($('#uq').value); }; if (tab === 'users') loadUsers('');
  } };
});

// ---------------- STATIC PAGES ----------------
const doc = (title, body) => `<div class="wrap" style="max-width:820px"><div class="section-head" style="margin-top:0"><h2>${title}</h2></div><div class="card" style="line-height:1.8">${body}</div></div>`;
on(/^\/terms$/, async () => doc('Terms & Community Guidelines', `<h3>Community rules</h3><ul style="padding-left:20px"><li>Be respectful. No harassment, hate speech, threats or doxxing.</li><li>Tag spoilers: use <b>||spoiler||</b> inline or host a <b>Spoilers ahead</b> channel.</li><li>No spam, scams, or links to pirated content. New accounts can't post links for 24 hours.</li><li>Mature series must be flagged 18+. Sexual content involving minors is banned and reported to authorities.</li><li>Only upload work you own or have written permission to publish.</li></ul>
  <h3>Moderation ladder</h3><p>Filtered word → strike. Strike 2: 10-minute mute. Strike 3: 24-hour mute. Strike 5: account ban. Content reported by 3 different users is hidden automatically until a moderator reviews it. You can appeal any action by contacting support.</p>
  <h3>Payments</h3><p>Coins are non-transferable and non-refundable once spent. Creators earn ${S.cfg.creatorShareUnlockPct}% of the net value of coins spent on their chapters and ${S.cfg.creatorShareTip * 100}% of tips. Earnings are held ${S.cfg.holdDays} days; payouts start at ${money(S.cfg.minPayoutCents)} and require payout details and tax confirmation. Creators keep ownership of their work and grant InkVerse a licence only to host and display it.</p>`));
on(/^\/creators$/, async () => doc('Creator Program', `<p>Publish comics or web novels, weekly or all at once, and get paid by your readers.</p><ul style="padding-left:20px"><li><b>${S.cfg.creatorShareUnlockPct}%</b> of net coin value on every early-access chapter unlock</li><li><b>${S.cfg.creatorShareTip * 100}%</b> of every tip</li><li>You choose price (${S.cfg.minCoinsPerChapter}–${S.cfg.maxCoinsPerChapter} coins) and when it becomes free (the "wait or pay" model)</li><li>Schedule releases weekly, pick a date, or bulk-publish a backlog</li><li>Payouts from ${money(S.cfg.minPayoutCents)} after a ${S.cfg.holdDays}-day safety hold</li><li>You own your IP. DMCA protection and moderated communities.</li></ul><p style="margin-top:14px"><a class="btn" href="#/studio">Open Studio</a></p>`));
on(/^\/dmca$/, async () => ({ html: doc('Copyright / DMCA notice', `<p class="muted">If your copyrighted work was published here without permission, tell us. Accepted claims lead to takedown; creators may counter-notify. Repeat infringers are banned.</p><form class="form" id="df" style="margin-top:14px"><label>Series ID (from its page URL)<input name="series_id" type="number" required></label><label>Your name / company<input name="claimant" required></label><label>Contact email<input name="email" type="email" required></label><label>Describe the work and the infringement (30+ chars)<textarea name="details" minlength="30" required></textarea></label><label class="check"><input type="checkbox" required> I have a good-faith belief that the use is unauthorized, and the information is accurate.</label><button class="btn">Submit claim</button></form>`),
  mount(v) { $('#df', v).onsubmit = guard(async e => { e.preventDefault(); await api('/dmca', { method: 'POST', body: Object.fromEntries(new FormData(e.target)) }); toast('Claim received. We\'ll review it shortly.', 'ok'); e.target.reset(); }); } }));

on(/^\/downloads$/, async () => {
  const files = await api('/downloads'); const kb = b => b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
  return `<div class="wrap" style="max-width:900px"><div class="section-head" style="margin-top:0"><h2>⬇ Downloads</h2></div><p class="muted" style="margin-bottom:18px">Everything you need to understand, run and deploy InkVerse.</p>
  ${files.length ? files.map(f => `<div class="chapter in"><span class="ch-tag ${f.kind === 'PDF' ? 'spoilers' : f.kind === 'ZIP' ? 'fan-art' : f.kind === 'README' ? 'recs' : 'theories'}">${esc(f.kind)}</span><span class="t">${esc(f.title)}<br><small class="muted">${esc(f.desc)} · ${kb(f.bytes)}</small></span><a class="btn small" href="${esc(f.url)}" download>Download</a></div>`).join('') : '<div class="card"><p>No files built yet. Run <code>npm run build:downloads</code> on the server.</p></div>'}</div>`;
});

on(/^\/reset$/, async (m, p) => ({ html: `<div class="wrap" style="max-width:480px"><div class="section-head" style="margin-top:0"><h2>Choose a new password</h2></div><form class="form card" id="rf2"><label>New password (8+ characters)<input name="password" type="password" minlength="8" required autocomplete="new-password"></label><button class="btn">Update password</button></form></div>`,
  mount(v) { $('#rf2', v).onsubmit = guard(async e => { e.preventDefault(); await api('/auth/reset', { method: 'POST', body: { token: p.get('token'), password: e.target.password.value } }); toast('Password updated — please log in.', 'ok'); location.hash = '#/'; authModal(); }); } }));
on(/^\/privacy$/, async () => doc('Privacy Policy', `<p class="muted">Template for a demo platform — have it reviewed by a lawyer and adapt it before launch.</p><h3>What we collect</h3><ul style="padding-left:20px"><li>Account data: username, email, hashed password, optional bio, 18+ confirmation.</li><li>Activity: reading progress, follows, likes, ratings, comments, chat messages, reports and moderation actions.</li><li>Payments: purchases are processed by Stripe; we store the pack, amount and a payment reference — never card numbers. Creators provide a payout email.</li></ul>
  <h3>How we use it</h3><p>To run the service, personalise recommendations, keep the community safe (moderation, abuse prevention), process payments and payouts, and send account emails such as password resets.</p>
  <h3>Sharing</h3><p>We do not sell personal data. We share it only with service providers needed to operate InkVerse (hosting, payments, email) and when the law requires it. Usernames, comments and chat messages are visible to other users.</p>
  <h3>Your choices</h3><p>You can edit your profile, and request export or deletion of your account by contacting support. Some records (payments, moderation logs) may be retained as required by law.</p><h3>Security & cookies</h3><p>Passwords are hashed; connections use HTTPS. We store a login token and your theme/reader preferences in your browser's local storage; we do not use advertising cookies.</p>`));

// ---------------- boot ----------------
window.addEventListener('hashchange', route);
(async function boot() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  S.cfg = await fetch('/api/config').then(r => r.json()); await refreshMe(); renderFooter(); route();
  const ref = new URLSearchParams(location.hash.split('?')[1] || '').get('ref'); // invite links: /#/?ref=CODE
  if (ref) { try { localStorage.setItem('iv_ref', ref.toUpperCase()); } catch {} if (!S.user) { toast(`You were invited! Sign up and you both get ${S.cfg.referralBonus} coins after your first purchase 🎁`, 'ok'); authModal('register'); } }
  setInterval(async () => { if (S.token && !document.hidden) { try { S.notifs = await api('/notifications'); renderNav(); } catch {} } }, 60000);
})();
})();
