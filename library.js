'use strict';
// ---- library grid
let filter = 'all', picking = false, picked = new Map(), cur = null, curFile = null, url = '', bin = null;
const isVid = s => s.type.startsWith('video');
const F = { all: ['All', 'lib', () => true], photo: ['Photos', 'photo', s => !isVid(s)], video: ['Videos', 'video', isVid], fav: ['Favourites', 'heart', s => s.fav], todo: ['Not saved', 'save', s => !s.saved] };
const list = () => shots.filter(F[filter][2]), sel = () => shots.filter(s => picked.has(s.id)), cellOf = s => s && $('cells').querySelector(`[data-id="${s.id}"]`);
const mb = b => b > 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.ceil(b / 1e3) + ' KB';
function act(name, label, fn, lit) { const b = el('button', lit ? 'lit' : '', icon(name, lit && name === 'heart')); b.append(label); b.onclick = () => fn(b); return b; }
const midnight = t => new Date(t).setHours(0, 0, 0, 0);
function dayName(t) { const d = Math.round((midnight(Date.now()) - midnight(t)) / 864e5); return d === 0 ? 'Today' : d === 1 ? 'Yesterday' : new Date(t).toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', ...(new Date(t).getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) }); }
function drawLib() {
  $('libBack').innerHTML = icon('back'); $('dense').innerHTML = icon(cfg.cols === 3 ? 'lines' : cfg.cols === 5 ? 'square' : 'lib'); $('cells').style.setProperty('--cols', cfg.cols);
  $('selBtn').innerHTML = icon(picking ? 'x' : 'check'); $('selBtn').setAttribute('aria-label', picking ? 'Stop selecting' : 'Select'); $('selBtn').hidden = $('dense').hidden = !shots.length; $('cells').classList.toggle('picking', picking);
  $('chips').replaceChildren(...Object.entries(F).map(([k, [n, i, f]]) => { const b = el('button', k === filter ? 'on' : '', icon(i)); b.append(shots.filter(f).length); b.setAttribute('aria-label', n); if (k === filter) b.lastChild.before(n + ' '); b.onclick = () => { filter = k; picked.clear(); drawLib(); }; return b; }));
  const L = list(), out = []; let day = '';
  for (const s of L) {
    const d = dayName(s.time); if (d !== day) { const h = el('h3'); h.textContent = day = d; out.push(h); }
    const b = el('button', picked.has(s.id) ? 'pick' : ''); b.dataset.id = s.id; b.style.backgroundImage = `url(${s.thumb})`; b.setAttribute('aria-label', `${isVid(s) ? 'Video' : 'Photo'}, ${new Date(s.time).toLocaleString()}`);
    if (isVid(s)) { const e = el('span', 'bl', icon('video')); e.append(s.dur ? mmss(s.dur) : ''); b.append(e); }
    const flags = (s.fav ? icon('heart', true) : '') + (s.saved ? icon('check') : ''); if (flags) b.append(el('span', 'br', flags));
    b.append(el('span', 'tr', `<b class="n">${icon('open')}</b><b class="y">${icon('check')}</b>`));
    b.onclick = () => { if (!picking) return show(s, b); if (picked.has(s.id)) picked.delete(s.id); else pick([s]); drawPicks(); }; out.push(b);
  }
  if (!L.length) { const e = el('div', 'none', icon(F[filter][1])); e.append(shots.length ? 'Nothing here yet.' : 'Your photos and videos will show up here.'); out.push(e); }
  $('cells').replaceChildren(...out); drawPicks();
}
function drawPicks() {
  $('libInfo').textContent = picking ? `${picked.size} selected` : `${shots.length} ${shots.length === 1 ? 'item' : 'items'}, ${mb(shots.reduce((a, s) => a + s.size, 0))}`;
  for (const b of $('cells').querySelectorAll('[data-id]')) b.classList.toggle('pick', picked.has(+b.dataset.id));
  $('libActs').hidden = !picking; if (!picking) return;
  const L = list(), all = L.length && L.every(s => picked.has(s.id));
  const b = [act('all', all ? 'None' : 'All', () => { if (all) picked.clear(); else pick(L); drawPicks(); }), act('save', 'Save', () => share(sel(), [...picked.values()])),
    act('heart', 'Favourite', () => { const S = sel(), on = !S.every(s => s.fav); S.forEach(s => { s.fav = on; saveMeta(s); }); drawLib(); }), act('trash', 'Delete', () => { remove(sel()); picked.clear(); drawLib(); })];
  b.slice(1).forEach(x => x.disabled = !picked.size); if ([...picked.values()].includes(null)) b[1].disabled = true;
  $('libActs').replaceChildren(...b);
}
// Files load as you select them: iOS only opens the share sheet straight from a tap
function pick(L) { for (const s of L) if (!picked.has(s.id)) { picked.set(s.id, null); fileOf(s).then(f => { if (picked.has(s.id)) { picked.set(s.id, f); if (![...picked.values()].includes(null)) drawPicks(); } }).catch(() => { picked.delete(s.id); toast('One file could not be opened.'); drawPicks(); }); } }
// Deleting waits a few seconds so it can be undone
function emptyBin() {
  if (!bin) return; const L = bin; bin = null; clearTimeout(emptyBin.t);
  db(['meta', 'files'], 'readwrite', (a, b) => { L.forEach(s => { a.delete(s.id); b.delete(s.id); }); }).catch(() => { shots = [...shots, ...L].sort((a, b) => b.id - a.id); drawRoll(); toast('Could not delete. Try again.'); if (!$('lib').hidden) drawLib(); });
}
function remove(L) {
  if (!L.length) return; emptyBin(); bin = L; const ids = new Set(L.map(s => s.id)); shots = shots.filter(s => !ids.has(s.id)); drawRoll(); emptyBin.t = setTimeout(emptyBin, 5000);
  toast(L.length > 1 ? `${L.length} deleted` : 'Deleted', 4800, 'Undo', () => { if (bin !== L) return; clearTimeout(emptyBin.t); bin = null; shots = [...shots, ...L].sort((a, b) => b.id - a.id); drawRoll(); drawLib(); if (cur) show(cur); });
}
async function share(L, files) {
  if (!files.length || files.includes(null)) return;
  if (navigator.canShare?.({ files })) {
    toast(files.length > 1 ? `Choose Save ${files.length} Items` : isVid(L[0]) ? 'Choose Save Video' : 'Choose Save Image', 6000);
    try { await navigator.share({ files }); } catch (e) { return toast(e.name === 'AbortError' ? 'Not saved' : 'Sharing failed. Try fewer at once.'); }
  } else for (const f of files) { const a = el('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); }
  L.forEach(s => { s.saved = true; saveMeta(s); }); toast('Shared'); drawLib(); if (cur) { drawInfo(); drawActs(); }
}
$('roll').onclick = () => { if (rec || counting) return; openTray(''); hideSun(); light(true); picking = false; picked.clear(); $('lib').hidden = false; drawLib(); expand($('lib'), $('roll')); };
$('libBack').onclick = () => { picked.clear(); collapse($('lib'), $('roll')); if (track()?.readyState === 'live') { v.play().catch(() => {}); light(); } else start(); };
$('selBtn').onclick = () => { picking = !picking; picked.clear(); drawLib(); };
$('dense').onclick = () => { cfg.cols = { 3: 5, 5: 2, 2: 3 }[cfg.cols] || 3; keep(); drawLib(); };

// ---- viewer
async function show(s, from, dir = 0) {
  const fresh = $('view').hidden; cur = s; curFile = null; $('view').hidden = false; $('viewBack').innerHTML = icon('back'); $('infoBtn').innerHTML = icon('info'); if (fresh) { $('media').replaceChildren(); expand($('view'), from); }
  const L = list(), d = new Date(s.time);
  $('vDate').textContent = dayName(s.time); $('vPos').textContent = `${d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}, ${L.indexOf(s) + 1} of ${L.length}`;
  drawInfo(); drawActs(); resetPan();
  try {
    const f = await fileOf(s); if (cur !== s) return; curFile = f; URL.revokeObjectURL(url); url = URL.createObjectURL(f);
    const m = el(isVid(s) ? 'video' : 'img'); if (isVid(s)) { m.controls = m.playsInline = true; } else m.alt = 'Selected photo'; m.src = url; $('media').replaceChildren(m);
    if (dir && !calm.matches) m.animate([{ transform: `translateX(${dir * 60}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 340, easing: EASE }); drawActs();
  } catch { if (cur === s) { $('media').replaceChildren(); toast('This file could not be opened.'); } }
}
function drawInfo() {
  const s = cur;
  $('info').replaceChildren(...[['File', s.name], ['Size', mb(s.size)], ...(s.w ? [['Dimensions', `${s.w} × ${s.h}`]] : []), ...(s.dur ? [['Length', mmss(s.dur)]] : []), ['Taken', new Date(s.time).toLocaleString()], ['Sent to Photos', s.saved ? 'Yes' : 'Not yet']].flatMap(([a, b]) => { const t = el('dt'), e = el('dd'); t.textContent = a; e.textContent = b; return [t, e]; }));
}
function drawActs() {
  const s = cur, save = act('save', 'Save', () => share([s], [curFile])), tool = isVid(s) ? act('photo', 'Grab frame', grab) : act('edit', 'Edit', openEdit); save.disabled = tool.disabled = !curFile;
  $('viewActs').replaceChildren(save, act('heart', 'Favourite', () => { s.fav = !s.fav; saveMeta(s); drawActs(); const b = $('viewActs').children[1].firstChild; b.animate([{ transform: 'scale(1.5)' }, { transform: 'scale(1)' }], { duration: 400, easing: EASE }); }, s.fav), tool,
    act('trash', 'Delete', () => { const L = list(), i = L.indexOf(s), n = L[i + 1] || L[i - 1]; remove([s]); if (n) show(n, null, L[i + 1] ? 1 : -1); else closeView(); }));
}
async function grab() {
  const m = $('media').firstChild; if (m?.tagName !== 'VIDEO' || m.readyState < 2) return toast('Play the video first');
  m.pause(); const c = el('canvas'); c.width = m.videoWidth; c.height = m.videoHeight; c.getContext('2d').drawImage(m, 0, 0);
  try { await addShot(await toJpeg(c), 'jpg', { thumb: shrink(c, 360), w: c.width, h: c.height }); toast('Frame saved to your library'); } catch { toast('Could not grab that frame.'); }
}
function closeView() { const s = cur; cur = curFile = null; drawLib(); const c = cellOf(s); c?.scrollIntoView({ block: 'nearest' }); collapse($('view'), c, () => $('media').replaceChildren()); }
$('viewBack').onclick = closeView;
$('infoBtn').onclick = () => { const I = $('info'), on = I.hidden; $('infoBtn').classList.toggle('on', on); if (on) expand(I, null); else collapse(I, null); };
const step = d => { const L = list(), n = L[L.indexOf(cur) + d]; if (n) show(n, null, d); return !!n; };
addEventListener('keydown', e => { if (!cur || !$('edit').hidden) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'Escape') closeView(); });
// swipe between shots, pinch or double-tap to zoom in
let pan = {};
function resetPan() { pan = { s: 1, x: 0, y: 0 }; }
function place(ms) { const m = $('media').firstChild; if (!m) return; m.style.transition = ms && !calm.matches ? `transform ${ms}ms ${EASE}` : 'none'; m.style.transform = `translate(${pan.x}px,${pan.y}px) scale(${pan.s})`; }
const grip = e => { const t = [...e.touches]; Object.assign(pan, { n: t.length, px: t[0].clientX, py: t[0].clientY, ox: pan.x, oy: pan.y, os: pan.s, d: t[1] ? gap(e) : 0 }); };
resetPan();
$('media').addEventListener('touchstart', e => { pan.skip = e.target.tagName === 'VIDEO'; if (!pan.skip) { grip(e); pan.move = 0; } }, { passive: true });
$('media').addEventListener('touchmove', e => {
  if (pan.skip) return; if (e.touches.length !== pan.n) grip(e);
  if (pan.n === 2) { pan.s = Math.max(1, Math.min(6, pan.os * gap(e) / pan.d)); pan.move = 99; if (pan.s === 1) pan.x = pan.y = 0; }
  else { const dx = e.touches[0].clientX - pan.px, dy = e.touches[0].clientY - pan.py; pan.move = Math.max(pan.move, Math.abs(dx), Math.abs(dy)); pan.x = pan.ox + dx; pan.y = pan.s > 1 ? pan.oy + dy : 0; }
  place();
}, { passive: true });
$('media').addEventListener('touchend', e => {
  if (pan.skip) return; if (e.touches.length) return grip(e);
  if (pan.s > 1.02) { const m = $('media').firstChild, X = m ? m.clientWidth * (pan.s - 1) / 2 : 0, Y = m ? m.clientHeight * (pan.s - 1) / 2 : 0; pan.x = Math.max(-X, Math.min(X, pan.x)); pan.y = Math.max(-Y, Math.min(Y, pan.y)); place(250); }
  else { const x = pan.x; pan.s = 1; if (Math.abs(x) > 60 && pan.n === 1 && step(x < 0 ? 1 : -1)) return; pan.x = pan.y = 0; place(300); }
  if (pan.move < 8) { const n = Date.now(); if (n - (pan.tap || 0) < 320) { pan.s = pan.s > 1 ? 1 : 2.5; pan.x = pan.y = 0; pan.tap = 0; place(320); } else pan.tap = n; }
});

// ---- editor: always saves a copy, the original stays
let ed = null;
const TABS = { looks: ['Looks', 'look'], adjust: ['Adjust', 'more'], crop: ['Crop', 'crop'] }, fresh = () => ({ look: 'none', bright: 0, contrast: 0, sat: 0, warm: 0, rot: 0, flip: false, ratio: 0, ox: 0, oy: 0 });
const edSteps = e => [...LOOKS[e.look][1], ...(e.warm ? [['warmth', e.warm]] : []), ...(e.bright ? [['brightness', 2 ** (e.bright * .8)]] : []), ...(e.contrast ? [['contrast', 1 + e.contrast * .5]] : []), ...(e.sat ? [['saturate', 1 + e.sat]] : [])];
function render(c, max) {
  const { img, e } = ed, side = e.rot % 2, W = side ? img.naturalHeight : img.naturalWidth, H = side ? img.naturalWidth : img.naturalHeight, a = e.ratio || W / H;
  let w = Math.min(W, H * a), h = w / a; const mx = (W - w) / 2, my = (H - h) / 2, k = Math.min(1, max / Math.max(w, h)); ed.mx = mx * k; ed.my = my * k;
  c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext('2d');
  x.scale(k, k); x.translate(W / 2 - mx - e.ox * mx, H / 2 - my - e.oy * my); if (e.flip) x.scale(-1, 1); x.rotate((e.flip ? -1 : 1) * e.rot * Math.PI / 2); x.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return tint(c, edSteps(e));
}
const redraw = () => { cancelAnimationFrame(redraw.r); redraw.r = requestAnimationFrame(() => ed && render($('edCanvas'), 1400)); };
async function openEdit(b) {
  const img = new Image(), s = cur, u = URL.createObjectURL(curFile); img.src = u;
  try { await img.decode(); } catch { URL.revokeObjectURL(u); return toast('This photo could not be opened.'); }
  if (cur !== s) return URL.revokeObjectURL(u);
  ed = { img, u, e: fresh(), tab: 'looks', thumb: s.thumb, from: b }; $('edClose').innerHTML = icon('x'); $('edReset').innerHTML = icon('undo'); $('edit').hidden = false; edPaint(); render($('edCanvas'), 1400); expand($('edit'), b);
}
function edPaint() {
  const e = ed.e, T = $('edTools'), set = (k, x) => { e[k] = x; redraw(); };
  $('edTabs').replaceChildren(...Object.entries(TABS).map(([k, [n, i]]) => act(i, n, () => { ed.tab = k; edPaint(); }, k === ed.tab)));
  if (ed.tab === 'looks') T.replaceChildren(lookTiles(ed.thumb, e.look, k => { set('look', k); mark(T.querySelectorAll('.pic')[Object.keys(LOOKS).indexOf(k)].parentNode); }));
  if (ed.tab === 'adjust') T.replaceChildren(...[['sun', 'Brightness', 'bright'], ['contrast', 'Contrast', 'contrast'], ['drop', 'Colour', 'sat'], ['warmth', 'Warmth', 'warm']].map(([i, n, k]) => slider(i, n, -1, 1, e[k], x => set(k, Math.abs(x) < .05 ? 0 : x))));
  if (ed.tab === 'crop') T.replaceChildren(row([[0, 'Original', 'full'], [1, '1:1', 'square'], [4 / 5, '4:5', 'port'], [9 / 16, '9:16', 'slim'], [16 / 9, '16:9', 'wide']].map(([r, n, i]) => tile(icon(i), n, r === e.ratio, b => { e.ox = e.oy = 0; set('ratio', r); mark(b); }))),
    row([tile(icon('rotate'), 'Turn', false, () => { e.ox = e.oy = 0; set('rot', (e.rot + 1) % 4); }), tile(icon('mirror'), 'Mirror', e.flip, b => { set('flip', !e.flip); b.classList.toggle('on', e.flip); })]));
  cascade(T);
}
const closeEdit = () => { const d = ed; ed = null; if (!d) return; collapse($('edit'), null, () => { if (!ed) $('edCanvas').width = 1; }); URL.revokeObjectURL(d.u); };
$('edClose').onclick = closeEdit; $('edReset').onclick = () => { ed.e = fresh(); edPaint(); redraw(); };
$('edSave').onclick = async () => {
  const b = $('edSave'); b.disabled = true;
  try { const c = render(el('canvas'), 8192), s = await addShot(await toJpeg(c), 'jpg', { thumb: shrink(c, 360), w: c.width, h: c.height }); c.width = 1; if (GL) GL.c.width = GL.c.height = 1; closeEdit(); if (filter !== 'photo') filter = 'all'; drawLib(); show(s); toast('Saved as a copy'); }
  catch { toast('Could not save that edit.'); } finally { b.disabled = false; }
};
// drag the picture to choose what the crop keeps
let edDrag = null;
$('edStage').onpointerdown = e => { if (ed) edDrag = { x: e.clientX, y: e.clientY, ox: ed.e.ox, oy: ed.e.oy }; };
addEventListener('pointermove', e => { if (!edDrag || !ed) return; const c = $('edCanvas'), k = c.width / c.clientWidth, lim = n => Math.max(-1, Math.min(1, n)); if (ed.mx > .5) ed.e.ox = lim(edDrag.ox - (e.clientX - edDrag.x) * k / ed.mx); if (ed.my > .5) ed.e.oy = lim(edDrag.oy - (e.clientY - edDrag.y) * k / ed.my); redraw(); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => edDrag = null);

// ---- start up
db(['meta'], 'readonly', o => o.getAll()).then(a => { const have = new Set(shots.map(s => s.id)); shots = [...shots, ...a.filter(s => !have.has(s.id))].sort((x, y) => y.id - x.id); drawRoll(); if (!$('lib').hidden) drawLib(); }).catch(() => say('Library could not be opened.'));
navigator.storage?.persist?.().catch(() => {});
if (installed) start();
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
