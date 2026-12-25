import { COUNTRIES, WORKS, ORBIT, JOBS } from './data.js';
import CUTS from './cuts.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(hover:none)').matches;
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };
let lang = 'ar'; const t = (ar, en) => lang === 'ar' ? ar : en, byId = id => WORKS.find(w => w.id === id), use = id => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
const time = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
$$('[data-en]').forEach(e => e.dataset.ar = e.textContent);

/* ---------- paper cut-outs: a picture on a hand-cut red outline that is re-cut a few times a second ---------- */
const cut = n => { const c = CUTS[n]; return `<svg class="cut" viewBox="0 0 ${c.w} ${c.h}" aria-hidden="true">${c.p.map((p, i) => `<polygon points="${p}"${i ? '' : ' class="on"'}/>`).join('')}${c.art ? `<polygon class="face" points="${c.fill}"/>${c.art}` : `<image href="cut/${n}.webp" width="${c.w}" height="${c.h}"/>`}</svg>` };
const seen = new Set(), eye = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)));
const watchCuts = () => { seen.clear(); eye.disconnect(); $$('.cut').forEach(c => eye.observe(c)) };
let frame = 0; if (!calm) setInterval(() => { frame = (frame + 1) % 3; seen.forEach(c => c.querySelectorAll('polygon:not(.face)').forEach((p, i) => p.classList.toggle('on', i === frame))) }, 210);
$$('[data-cut]').forEach(e => e.innerHTML = cut(e.dataset.cut));

/* ---------- the photo in its selection box: drag it, or pull a handle ---------- */
const pick = $('#pick'), stage = pick.parentElement, box = { x: 0, y: 0, s: 1 };
const place = () => { pick.style.transform = `translate(${box.x}px,${box.y}px)`; pick.style.width = `${box.s * 100}%`; $('#size').textContent = `${Math.round(560 * box.s)} × ${Math.round(1150 * box.s)}` };
pick.addEventListener('pointerdown', e => {
  const h = e.target.dataset.h; if (!h && e.pointerType !== 'mouse') return; e.preventDefault(); pick.setPointerCapture(e.pointerId);
  const a = { ...box }, W = stage.clientWidth, H = W * 1150 / 560;
  const move = m => {
    const dx = m.clientX - e.clientX, dy = m.clientY - e.clientY;
    if (!h) { box.x = a.x + dx; box.y = a.y + dy } else {
      const gx = h.includes('e') ? dx / W : h.includes('w') ? -dx / W : null, gy = h.includes('s') ? dy / H : h.includes('n') ? -dy / H : null;
      box.s = Math.max(.35, Math.min(1.5, a.s + (gx === null ? gy : gy === null ? gx : (gx + gy) / 2))); const d = box.s - a.s;
      box.x = a.x - (h.includes('w') ? d * W : h.includes('e') ? 0 : d * W / 2); box.y = a.y - (h.includes('n') ? d * H : h.includes('s') ? 0 : d * H / 2);
    } place();
  };
  const end = () => { pick.removeEventListener('pointermove', move); pick.removeEventListener('pointerup', end); pick.removeEventListener('pointercancel', end) };
  pick.addEventListener('pointermove', move); pick.addEventListener('pointerup', end); pick.addEventListener('pointercancel', end);
});
pick.addEventListener('dblclick', () => { Object.assign(box, { x: 0, y: 0, s: 1 }); place() }); place();
// the figure in the box: 48 pictures of one full turn, drawn 12 times a second like stop motion
if (!calm) (async () => {
  const c = $('#spin'), g = c.getContext('2d'); if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, { once: true }));
  const shots = await Promise.all(Array.from({ length: 48 }, async (_, i) => { const m = new Image(); m.src = `cut/spin/${String(i).padStart(2, '0')}.webp?v=3`; await m.decode(); return m })).catch(() => null); if (!shots) return;
  let f = 0, on = false; new IntersectionObserver(es => on = es.at(-1).isIntersecting).observe(c);
  const draw = () => { g.clearRect(0, 0, 440, 904); g.drawImage(shots[f], 0, 0) }; draw(); pick.classList.add('spin');
  setInterval(() => { if (on) { f = (f + 1) % 48; draw() } }, 1000 / 12);
})();
// the small cut-outs can be moved around too
document.addEventListener('pointerdown', e => {
  const c = e.pointerType === 'mouse' && e.target.closest('.cut-box'); if (!c) return; e.preventDefault(); const [ax, ay] = (c.dataset.at || '0,0').split(',').map(Number);
  const move = m => { const x = ax + m.clientX - e.clientX, y = ay + m.clientY - e.clientY; c.dataset.at = `${x},${y}`; c.style.translate = `${x}px ${y}px` }, end = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', end) };
  addEventListener('pointermove', move); addEventListener('pointerup', end);
});

/* ---------- hello ---------- */
const TOOLS = [['Pr', 'Premiere Pro', '#00005B', '#9999FF'], ['Ae', 'After Effects', '#00005B', '#CF96FD'], ['Ps', 'Photoshop', '#001E36', '#31A8FF'], ['Ai', 'Illustrator', '#330000', '#FF9A00'], ['Lr', 'Lightroom', '#001E36', '#8FD0FF'], ['Da', 'DaVinci Resolve', '#26262B', '#F2C14E'], ['Cc', 'CapCut', '#111', '#fff'], ['Cl', 'Claude', '#C8623F', '#fff'], ['Gp', 'ChatGPT', '#111', '#fff'], ['Gm', 'Gemini', '#2A4FD0', '#fff'], ['Fl', 'Google Flow', '#26262B', '#8FE3C4'], ['Mg', 'Magnific', '#F7F7F5', '#161617'], ['En', 'Envato AI', '#1F4D2B', '#9BE564'], ['El', 'ElevenLabs', '#F7F7F5', '#161617']]
  .map(([s, n, b, c]) => `<li style="--b:${b};--c:${c}" aria-label="${n}">${s}<span aria-hidden="true">${n}</span></li>`);
$('#tools').innerHTML = TOOLS.slice(0, 7).join(''); $('#ai-tools').innerHTML = TOOLS.slice(7).join('');
const drawJobs = () => $('#jobs').innerHTML = JOBS.map(j => `<li${j.to ? '' : ' class="now"'}><p class="when">${t(j.tar, j.ten)}</p><div><h3>${j.name}</h3><p>${t(j.rar, j.ren)}</p></div><ul>${(lang === 'ar' ? j.lar : j.len).map(x => `<li>${x}</li>`).join('')}</ul></li>`).join('');
const drawName = () => { const one = `<span>${t('حازم علاء الدين', 'HAZEM ALAA ELDIN')}${use('clap')}${use('scissors')}${use('curve')}</span>`; $('#run').innerHTML = one.repeat(4) };

/* ---------- work ---------- */
const CATS = { all: ['الكل', 'All'], motion: ['موشن جرافيك', 'Motion'], ai: ['ذكاء اصطناعي و3D', 'AI and 3D'], medical: ['طبي', 'Medical'], brand: ['شركات وبراندات', 'Brands'], youtube: ['يوتيوب', 'YouTube'] };
const order = [...ORBIT, ...WORKS.map(w => w.id).filter(i => !ORBIT.includes(i))].map(byId), tall = order.filter(w => !w.yt), wide = order.filter(w => w.yt);
const films = [...tall.slice(0, 5), ...wide, ...tall.slice(5)], wall = $('#wall'); let cat = 'all', live = null;
const shown = () => films.filter(w => cat === 'all' || w.cat === cat), TILT = [-3.2, 2.1, -1.4, 3, -2.3, 1.6, -3.6, 2.6];
function drawWork() {
  live = null; $('#filters').innerHTML = Object.entries(CATS).map(([k, v]) => `<button type="button" data-cat="${k}" aria-pressed="${k === cat}">${t(...v)}</button>`).join('');
  wall.innerHTML = shown().map((w, i) => `<div class="pola${w.yt ? ' wide' : ''}${i % 4 === 1 ? ' tape' : ''}" data-id="${w.id}" style="--r:${TILT[i % 8] * (w.yt ? .5 : 1)}deg;--t:${TILT[(i + 3) % 8] * 2}deg"><button type="button" class="card"><span class="ph"><img src="work/${w.id}.jpg" alt="" loading="lazy"></span><b>${t(w.ar, w.en)}</b><small>${w.client}</small></button>${heart(w)}</div>`).join('')
    + (cat === 'all' ? `<div class="more"><strong dir="ltr">200+</strong><div class="cut-box">${cut('star')}</div><p>${t('فيديو منذ أغسطس 2026، وهنا مختارات من أعمالي.', 'videos since August 2026. Here is a selection of my work.')}</p></div>` : '');
  if (cat === 'all') wall.insertBefore(wall.lastElementChild, wall.children[wall.children.length - 2]); // the count stands in the middle of the last row
  if (touch) $$('.pola', wall).forEach(x => near.observe(x)); watchCuts(); paintHearts();
}
function play(b) {
  if (b === live) return; if (live) { live.classList.remove('live'); $('video', live)?.remove() } live = b; if (!b) return; b.classList.add('live'); const w = byId(b.dataset.id);
  if (!w.yt && !calm) $('.ph', b).append(Object.assign(document.createElement('video'), { src: `work/${w.id}-loop.mp4`, muted: true, loop: true, playsInline: true, autoplay: true }));
}
/* ---------- hearts: one for each device. The server only tells a count once it reaches ten ---------- */
const HEARTS = location.hostname === 'localhost' ? 'http://localhost:4180/' : 'https://portfolio-hearts.portfolio-hearts.workers.dev/'; // empty: the site has no hearts
const read = k => { try { return new Set(JSON.parse(store.get(k)) || []) } catch { return new Set() } }, save = (k, s) => store.set(k, JSON.stringify([...s]));
const loved = read('p4-loved'), unsent = read('p4-unsent'), wait = {}; let counts = {}, device = store.get('p4-device');
const HEART = '<svg viewBox="0 0 100 100" aria-hidden="true"><polygon class="back" points="84,-1 64,-2 53,7 26,-4 10,8 -3,21 -1,53 11,64 44,100 52,100 88,68 102,46 104,23"/><polygon class="back" points="88,4 60,-3 53,10 29,0 9,6 -3,21 -1,51 10,69 46,105 53,104 88,66 102,48 100,18"/><polygon class="back" points="86,2 64,-4 50,6 28,0 8,4 -3,24 1,49 11,68 41,101 50,99 86,67 100,48 103,21"/><polygon class="face" points="51,29 44,15 30,8 15,13 6,27 9,44 19,60 33,76 48,92 64,78 81,61 92,43 93,25 82,11 66,8 56,17"/><polygon class="fold" points="51,29 56,17 66,8 82,11 93,25 92,43 81,61 64,78 48,92"/></svg>'; // a folded paper heart on a hand-cut backing
const heart = (w, big) => HEARTS ? `<button type="button" class="heart${big ? ' big' : ''}" data-love="${w.id}">${HEART}<span class="n"></span></button>` : '';
function paintHearts(id) {
  $$(id ? `[data-love="${id}"]` : '[data-love]').forEach(b => {
    const w = byId(b.dataset.love), n = counts[w.id], big = b.classList.contains('big');
    b.setAttribute('aria-pressed', loved.has(w.id)); b.setAttribute('aria-label', `${t('أعجبني', 'Love it')}: ${t(w.ar, w.en)}${n ? `, ${n}` : ''}`);
    $('.n', b).textContent = [big ? t('أعجبني', 'Love it') : '', n || ''].filter(Boolean).join('  ');
  });
}
async function sendHeart(id) {
  if (!device) store.set('p4-device', device = crypto.randomUUID());
  const on = loved.has(id);
  try {
    const r = await fetch(HEARTS, { method: 'POST', body: JSON.stringify({ film: id, device, on }), keepalive: true }); if (!r.ok) return;
    const { n } = await r.json(); if (on !== loved.has(id)) return; // pressed again meanwhile, that press sends its own
    unsent.delete(id); save('p4-unsent', unsent); counts[id] = n; paintHearts(id);
  } catch {} // no connection: it stays in the list and goes out on the next visit
}
function love(b) {
  const id = b.dataset.love, on = !loved.has(id); on ? loved.add(id) : loved.delete(id); unsent.add(id); save('p4-loved', loved); save('p4-unsent', unsent);
  if (counts[id]) counts[id] += on ? 1 : -1; paintHearts(id); clearTimeout(wait[id]); wait[id] = setTimeout(sendHeart, 350, id);
  if (on && !calm) {
    b.insertAdjacentHTML('beforeend', `<span class="bits" aria-hidden="true">${[8, 62, 118, 176, 236, 300].map((a, i) => `<i style="--a:${a}deg;--l:${i % 2 ? 30 : 40}px"></i>`).join('')}</span>`);
    const bits = b.lastElementChild; setTimeout(() => bits.remove(), 600);
  }
}
if (HEARTS) { fetch(HEARTS).then(r => r.ok ? r.json() : {}).then(c => { counts = { ...c, ...counts }; paintHearts() }).catch(() => {}); unsent.forEach(sendHeart) }

const near = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) play(e.target); else if (e.target === live) play(null) }), { rootMargin: '-42% 0px -42% 0px' });
wall.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') play(e.target.closest('.pola')) });
wall.addEventListener('pointerleave', () => { if (!touch) play(null) }); wall.addEventListener('focusin', e => play(e.target.closest('.pola')));
wall.onclick = e => { const h = e.target.closest('.heart'); if (h) return love(h); const b = e.target.closest('.pola'); if (b) open(byId(b.dataset.id), shown()) };
$('#filters').onclick = e => { const b = e.target.closest('[data-cat]'); if (b) { cat = b.dataset.cat; drawWork(); $(`[data-cat=${cat}]`).focus({ preventScroll: true }) } };

/* ---------- services, clients ---------- */
// every service is a word that does what it says. The copies are whole words, clipped, so Arabic letters stay joined
const DOES = [
  ['cutting', 'المونتاج', 'Editing', 'ريلز وإعلانات وبودكاست وأفلام شركات.', 'Reels, ads, podcasts and corporate films.', 'ريلز وإعلانات وبودكاست', 'Reels, ads, podcasts'], ['moving', 'الموشن', 'Motion', 'نصوص عربية وإنجليزية وفيديوهات شرح ولوجوهات متحركة.', 'Arabic and English type, explainers and logo reveals.', 'نصوص ولوجوهات متحركة', 'Type and logo reveals'],
  ['solid', '3D وAI', 'AI and 3D', 'شخصيات ومنتجات ومشاهد يصعب تصويرها.', 'Characters, products and scenes that are hard to shoot.', 'شخصيات ومنتجات ومشاهد', 'Characters, products and scenes'], ['grading', 'التلوين', 'Color', 'تصحيح ومطابقة كاميرات ودرجة تناسب البراند.', 'Correction, camera matching and a look that fits the brand.', 'تصحيح ومطابقة كاميرات', 'Correction, matching'],
  ['sounding', 'الصوت', 'Sound', 'تنقية ومؤثرات ومكساج لسماعات الموبايل.', 'Clean-up, effects and a mix made for phones.', 'تنقية ومؤثرات ومكساج', 'Clean-up, effects, mix'],
], COPIES = { cutting: 2, moving: 4, grading: 2, solid: 1, sounding: 36 };
const drawDoes = () => $('#does').innerHTML = DOES.map(([k, ar, en, dar, den, sar, sen]) => `<li><h3 class="fx ${k}" aria-label="${t(ar, en)}">${Array.from({ length: COPIES[k] }, (_, i) => `<span aria-hidden="true" style="--i:${i}">${t(ar, en)}</span>`).join('')}</h3><p class="long">${t(dar, den)}</p><p class="short">${t(sar, sen)}</p></li>`).join('');
// the countries side by side, then every client in one group; the client with a photo takes the middle of a row (26th place)
const ALL = COUNTRIES.flatMap(c => c.clients), FACES = ALL.filter(k => k.photo), LOGOS = ALL.filter(k => !k.photo); LOGOS.splice(25, 0, ...FACES);
const drawClients = () => $('#lands').innerHTML = `<ul class="lands">${COUNTRIES.map(c => `<li>${t(c.ar, c.en)}</li>`).join('')}</ul><ul class="logos">${LOGOS.map(k => k.photo
  ? `<li class="one"><img src="logos/${k.id}.jpg" alt="" loading="lazy">${k.name}</li>`
  : `<li><img src="logos/${k.id}.png" width="${k.w}" height="${k.h}" alt="${k.name}" loading="lazy"></li>`).join('')}</ul>`;

/* ---------- the ring of films: turns by itself, drag to throw it, click to open ---------- */
const RING = ['raketbe-switch', 'eid-etihad', 'dalia', 'bigo', 'yana', 'mai-winter'].map(byId), ring = $('#ring'), orbit = $('#orbit');
let ang = 0, vel = 0, held = false, moved = 0, ringOn = false, last = 0, goal = null; const TURN = calm ? 0 : -.016;
const drawRing = () => ring.innerHTML = RING.map((w, i) => `<button type="button" class="poster" data-id="${w.id}" style="--i:${i}" aria-label="${t(w.ar, w.en)}, ${w.client}"><img src="work/${w.id}.jpg" alt="" loading="lazy" draggable="false"><i></i></button>`).join('');
const spinRing = now => {
  const dt = Math.min(50, now - last); last = now;
  if (goal !== null) { ang += (goal - ang) * Math.min(1, dt / 140); if (Math.abs(goal - ang) < .05) ang = goal } else if (!held) { ang += (TURN + vel) * dt; vel *= Math.exp(-dt / 420) }
  ring.style.setProperty('--a', `${ang}deg`); if (ringOn) requestAnimationFrame(spinRing);
};
new IntersectionObserver(es => { const v = es.at(-1).isIntersecting; if (v && !ringOn) { ringOn = true; last = performance.now(); requestAnimationFrame(spinRing) } ringOn = v }).observe(orbit);
orbit.addEventListener('pointerdown', e => {
  if (e.button) return; held = true; moved = 0; vel = 0; goal = null; let x = e.clientX, at = performance.now(); const k = 90 / orbit.clientWidth;
  const move = m => { const d = (m.clientX - x) * k, n = performance.now(); x = m.clientX; moved += Math.abs(d); ang += d; vel = .7 * vel + .3 * d / Math.max(8, n - at); at = n };
  const end = u => { held = false; if (u.type === 'pointercancel' || performance.now() - at > 90) vel = 0; vel = Math.max(-.6, Math.min(.6, vel)); ['pointermove', 'pointerup', 'pointercancel'].forEach(n => removeEventListener(n, n === 'pointermove' ? move : end)) };
  addEventListener('pointermove', move); addEventListener('pointerup', end); addEventListener('pointercancel', end);
});
orbit.onclick = e => { const b = e.target.closest('.poster'); if (b && moved < 2) open(byId(b.dataset.id), RING); moved = 0 };
ring.addEventListener('focusin', e => { if (!e.target.matches(':focus-visible')) return; const to = -60 * e.target.style.getPropertyValue('--i'); goal = to + 360 * Math.round((ang - to) / 360) });
ring.addEventListener('focusout', () => goal = null);

/* ---------- a film, opened ---------- */
const dlg = $('#case'), film = $('#film'); let list = films, cur = null;
function open(w, from) {
  cur = w; list = from; play(null); film.className = `film${w.yt ? ' wide' : ''}`;
  film.innerHTML = w.yt ? `<iframe src="https://www.youtube-nocookie.com/embed/${w.yt}?autoplay=1&rel=0" title="${t(w.ar, w.en)}" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>` : `<video src="work/${w.id}.mp4" poster="work/${w.id}.jpg" controls playsinline autoplay></video>`;
  $('#ct').textContent = t(w.ar, w.en); $('#cw').innerHTML = `<span>${w.client}</span><span>${time(w.dur)}</span>`; $('#cd').textContent = t(w.dar, w.den); $('#love').innerHTML = heart(w, true); paintHearts(w.id); if (!dlg.open) dlg.showModal();
}
const step = n => open(list[(list.indexOf(cur) + n + list.length) % list.length], list);
$('#love').onclick = e => { const h = e.target.closest('.heart'); if (h) love(h) };
$('#next').onclick = () => step(1); $('#prev').onclick = () => step(-1); $('#shut').onclick = () => dlg.close();
dlg.addEventListener('close', () => { if (!dlg.open) film.innerHTML = '' });

/* ---------- language, WhatsApp ---------- */
function setLang(l) {
  lang = l; root.lang = l; root.dir = l === 'ar' ? 'rtl' : 'ltr'; $$('[data-en]').forEach(e => e.textContent = l === 'ar' ? e.dataset.ar : e.dataset.en);
  const b = $('#lang'); b.textContent = l === 'ar' ? 'EN' : 'ع'; b.lang = l === 'ar' ? 'en' : 'ar'; b.setAttribute('aria-label', l === 'ar' ? 'English' : 'العربية');
  document.title = t('حازم علاء الدين | مونتير وموشن جرافيك', 'Hazem Alaa Eldin | Video editor and motion designer'); $('#pick img').alt = t('حازم علاء الدين', 'Hazem Alaa Eldin');
  $('#title').setAttribute('aria-label', t('بورتفوليو حازم علاء الدين', 'Portfolio, Hazem Alaa Eldin'));
  drawJobs(); drawName(); drawDoes(); drawRing(); drawClients(); drawWork();
}
$('#lang').onclick = () => { setLang(lang === 'ar' ? 'en' : 'ar'); store.set('p4-lang', lang) };
$$('[data-wa]').forEach(b => b.onclick = () => window.open('https://wa.me/' + [...atob('OTU5NDg2MjEwMTAy')].reverse().join(''), '_blank', 'noopener'));
setLang(new URLSearchParams(location.search).has('en') || store.get('p4-lang') === 'en' ? 'en' : 'ar');
