'use strict';
const $ = id => document.getElementById(id), v = $('v');
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

// ---- icons
const I = {
  flash: '<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>', flashOff: '<path d="M13 2 9.5 7.3M7 11l-2 3h6l-1 8 4.6-6.9M17 11.500 18 10h-4M3 3l18 18"/>',
  torch: '<path d="M7 3h10v4l-2 4v10H9V11L7 7zM7 7h10M12 13v2"/>', auto: '<path d="M10 2 3 13h5l-1 8 5-8M14 21l3.500-10L21 21M15.200 18h4.600"/>',
  ring: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>', timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9 2h6"/>',
  more: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>',
  flip: '<path d="M4 11a8 8 0 0 1 14-4.500L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.500L4 15M4 20v-5h5"/>',
  lib: '<rect x="3" y="3" width="7.500" height="7.500" rx="1.500"/><rect x="13.500" y="3" width="7.500" height="7.500" rx="1.500"/><rect x="3" y="13.500" width="7.500" height="7.500" rx="1.500"/><rect x="13.500" y="13.500" width="7.500" height="7.500" rx="1.500"/>',
  back: '<path d="m15 5-7 7 7 7"/>', photo: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 17 5-5 4 4 3-2.500 4 3.500"/><circle cx="15.500" cy="9.500" r="1.200"/>',
  video: '<rect x="2.500" y="6" width="13" height="12" rx="3"/><path d="m15.500 11 6-3.500v9l-6-3.500z"/>', heart: '<path d="M12 20S3.500 15 3.500 8.800A4.500 4.500 0 0 1 12 6.700a4.500 4.500 0 0 1 8.500 2.100C20.500 15 12 20 12 20z"/>',
  save: '<path d="M12 3v12M7 10.500l5 5 5-5M4 20h16"/>', trash: '<path d="M4 6.500h16M9 6.500V4h6v2.500M6.500 6.500l1 14h9l1-14M10.500 10.500v6M13.500 10.500v6"/>',
  rotate: '<path d="M20 12a8 8 0 1 1-2.500-5.800L20 8.500M20 3.500v5h-5"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.800v.1"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.300 2.800 2.700L16 9.500"/>', open: '<circle cx="12" cy="12" r="9"/>', cloud: '<path d="M12 3v10M8 9.500l4 4 4-4"/><circle cx="12" cy="12" r="0"/><path d="M5 16v4h14v-4"/>', all: '<path d="M3 12.500l4 4 8-9M12 16.500l1 0 8-9"/>'
};
const icon = (n, fill) => `<svg viewBox="0 0 24 24" aria-hidden="true">${fill ? I[n].replace('<path', '<path class="f"') : I[n]}</svg>`;

// ---- settings, remembered on this device
const cfg = { flash: 'off', ring: 'white', ringSize: 34, timer: 0, ratio: 'full', grid: false, mirror: false };
try { Object.assign(cfg, JSON.parse(localStorage.rawcam || '{}')); } catch {}
const keep = () => { try { localStorage.rawcam = JSON.stringify(cfg); } catch {} };

let stream = null, mic = null, facing = 'environment', deviceId = null, cams = [], activeId = '', mode = 'photo';
let zoom = 1, digital = 1, rec = null, wake = null, run = 0, started = false, busy = false, counting = 0;
let shots = [], tray = '';
const iOS = 'standalone' in navigator;
const wait = ms => new Promise(r => setTimeout(r, ms));
function say(t, ms = 3000) { $('msg').textContent = t; clearTimeout(say.t); if (ms) say.t = setTimeout(() => $('msg').textContent = '', ms); }
function toast(t, ms = 3000) { $('toast').textContent = t; clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').textContent = '', ms); }

// ---- storage: small details in "meta", full files in "files" so the library opens fast
let dbp;
const openDb = () => dbp ||= new Promise((ok, no) => {
  const r = indexedDB.open('rawcam', 2);
  r.onupgradeneeded = () => {
    const d = r.result, meta = d.createObjectStore('meta', { keyPath: 'id' }), files = d.createObjectStore('files');
    if (!d.objectStoreNames.contains('shots')) return;
    // carry over shots taken with the first version
    r.transaction.objectStore('shots').openCursor().onsuccess = e => {
      const c = e.target.result; if (!c) return;
      const { buf, ...m } = c.value; meta.put({ ...m, time: Math.floor(m.id), size: buf.byteLength }); files.put(buf, m.id); c.continue();
    };
  };
  r.onsuccess = () => ok(r.result); r.onerror = () => { dbp = null; no(r.error); };
});
async function db(stores, kind, fn) {
  const d = await openDb();
  return new Promise((ok, no) => { const t = d.transaction(stores, kind), q = fn(...stores.map(s => t.objectStore(s))); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); });
}
const saveMeta = s => { const { file, ...m } = s; return db(['meta'], 'readwrite', o => o.put(m)).catch(() => {}); };
async function fileOf(s) {
  if (s.file) return s.file;
  const buf = await db(['files'], 'readonly', o => o.get(s.id));
  if (!buf) throw new Error('missing file');
  return new File([buf], s.name, { type: s.type });
}
async function addShot(blob, ext, more) {
  const n = new Date(), p = x => String(x).padStart(2, '0');
  const s = { id: Date.now() + Math.random(), time: +n, type: blob.type, size: blob.size, fav: false, saved: false, ...more,
    name: `rawcam-${n.getFullYear()}${p(n.getMonth() + 1)}${p(n.getDate())}-${p(n.getHours())}${p(n.getMinutes())}${p(n.getSeconds())}-${n.getMilliseconds()}.${ext}` };
  shots.unshift(s); drawRoll();
  // ArrayBuffer rather than Blob: iOS has lost Blobs stored in IndexedDB
  try { const buf = await blob.arrayBuffer(), { file, ...m } = s; await db(['meta', 'files'], 'readwrite', (a, b) => { a.put(m); b.put(buf, s.id); }); }
  catch { s.file = new File([blob], s.name, { type: s.type }); say('Storage is full. Save this shot to Photos now or it will be lost.', 7000); }
}
function drawRoll() { $('roll').style.backgroundImage = shots[0] ? `url(${shots[0].thumb})` : ''; $('roll').innerHTML = shots.length ? '' : icon('lib'); }

// ---- camera
function stopStream() { stream?.getTracks().forEach(t => t.stop()); stream = null; v.srcObject = null; }
function stopMic() { mic?.stop(); mic = null; }
async function start() {
  const me = ++run;
  if (!navigator.mediaDevices?.getUserMedia) { fail({ name: 'Insecure' }); return false; }
  stopStream();
  const size = mode === 'photo' && !rec ? { width: { ideal: 4032 }, height: { ideal: 3024 } } : { width: { ideal: 1920 }, height: { ideal: 1080 }, frameRate: { ideal: 30 } };
  const video = { ...size, ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: facing } }) };
  const wantMic = mode === 'video' && !rec && mic?.readyState !== 'live';
  let s;
  try {
    try { s = await navigator.mediaDevices.getUserMedia({ video, audio: wantMic }); }
    catch (e) {
      if (!wantMic || me !== run) throw e;
      s = await navigator.mediaDevices.getUserMedia({ video, audio: false });
      say('Microphone is off, so video will have no sound.', 5000);
    }
  } catch (e) {
    if (me !== run) return false;
    if (deviceId && e.name === 'OverconstrainedError') { deviceId = null; return start(); }
    if (!rec) fail(e);
    return false;
  }
  if (me !== run) { s.getTracks().forEach(t => t.stop()); return false; }
  const a = s.getAudioTracks()[0]; if (a) { mic = a; s.removeTrack(a); }
  stream = s; v.srcObject = s; started = true; $('start').hidden = true; v.play().catch(() => {});
  const t = s.getVideoTracks()[0], set = t.getSettings();
  if (set.facingMode) facing = set.facingMode;
  activeId = set.deviceId || ''; zoom = base(); digital = 1;
  t.onended = () => { if (stream === s && !document.hidden) start(); };
  cams = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'videoinput' && d.label);
  if (stream === s) { paint(); light(); }
  if (!wake) try { wake = await navigator.wakeLock?.request('screen'); wake?.addEventListener('release', () => wake = null); } catch {}
  return true;
}
function fail(e) {
  $('hint').textContent = { NotAllowedError: 'Camera access is off. On iPhone, open Settings, Apps, Safari, Camera and choose Allow, then try again.', NotFoundError: 'No camera was found on this device.', NotReadableError: 'Another app is using the camera. Close it and try again.', Insecure: 'The camera only works on an https:// address.' }[e.name] || 'The camera would not start. Try again.';
  $('go').textContent = 'Try again'; $('start').hidden = false;
}
const track = () => stream?.getVideoTracks()[0], caps = () => track()?.getCapabilities?.() || {};
const front = () => facing === 'user';
const hasTorch = () => { const t = caps().torch; return t === true || Array.isArray(t) && t.includes(true); };
const setTorch = on => track()?.applyConstraints({ advanced: [{ torch: on }] });
// Steady light: torch mode, or "on" while filming
async function light(off) {
  if (front() || !hasTorch()) return;
  const want = !off && (cfg.flash === 'torch' || cfg.flash === 'on' && !!rec);
  if (want || light.lit) try { await setTorch(want); light.lit = want; } catch {}
}
async function flip() {
  if (flip.busy || counting) return; flip.busy = true;
  const old = [facing, deviceId];
  facing = front() ? 'environment' : 'user'; deviceId = null; light.lit = false;
  if (!await start() && rec) {
    [facing, deviceId] = old;
    if (await start()) say('The other camera would not start.'); else { say('Camera lost. Your video was kept.'); rec.stop(); }
  }
  flip.busy = false;
}

// ---- zoom: the lens's own zoom first, then a crop
const ultra = () => cams.find(d => /ultra/i.test(d.label) && !/dual|triple/i.test(d.label));
const base = () => ultra() && activeId === ultra().deviceId ? .5 : 1;
function setZoom(z) {
  const c = caps().zoom, b = base(), lo = b === 1 && c ? Math.min(1, c.min) : b;
  zoom = Math.max(lo, Math.min(10, z));
  const f = zoom / b;
  if (c && c.max > c.min) { const n = Math.max(c.min, Math.min(c.max, f)); digital = Math.max(1, f / n); track().applyConstraints({ advanced: [{ zoom: n }] }).catch(() => { digital = Math.max(1, zoom / b); paintZoom(); }); }
  else digital = Math.max(1, f);
  paintZoom();
}
function paintZoom() {
  const wide = !front() && (ultra() || caps().zoom?.min <= .5), list = [...(wide ? [.5] : []), 1, 2, 3, 5];
  const near = list.filter(x => x <= zoom + .01).pop() ?? list[0];
  $('zooms').replaceChildren(...list.map(x => {
    const b = el('button', x === near ? 'on' : ''); b.textContent = x === near ? +zoom.toFixed(1) + '×' : String(x).replace('0.', '.');
    b.setAttribute('aria-label', x + ' times zoom');
    b.onclick = async () => {
      if (x < 1 && !(caps().zoom?.min <= .5) && base() === 1) { deviceId = ultra().deviceId; await start(); }
      else if (x >= 1 && base() < 1) { deviceId = null; if (await start()) setZoom(x); }
      else setZoom(x);
    }; return b;
  }));
  v.style.transform = `scale(${front() ? -digital : digital},${digital})`;
}
let pinch = 0, lastTap = 0;
const gap = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
$('stage').addEventListener('touchstart', e => { if (e.touches.length === 2) { pinch = gap(e) / zoom; lastTap = 0; } }, { passive: true });
$('stage').addEventListener('touchmove', e => { if (e.touches.length === 2 && pinch) setZoom(gap(e) / pinch); }, { passive: true });
$('stage').onclick = () => { if (tray) return openTray(''); const n = Date.now(); if (n - lastTap < 320) { lastTap = 0; flip(); } else lastTap = n; };

// ---- layout
function layout() {
  const W = innerWidth, H = innerHeight, ring = front() && cfg.ring !== 'off', pad = ring ? cfg.ringSize : 0;
  $('app').classList.toggle('ring', ring);
  $('app').style.setProperty('--ring', { white: '#ffffff', warm: '#ffe0b0', pink: '#ffc4dc' }[cfg.ring] || '#fff');
  let w = W - pad * 2, h = H - pad * 2;
  const r = { '4:3': 4 / 3, '16:9': 16 / 9, '1:1': 1 }[cfg.ratio];
  if (r) { const a = H > W ? 1 / r : r; if (w / h > a) w = h * a; else h = w / a; }
  $('frame').style.width = Math.round(w) + 'px'; $('frame').style.height = Math.round(h) + 'px';
}
addEventListener('resize', layout);

function paint() {
  layout(); paintZoom();
  const f = cfg.flash;
  $('bFlash').innerHTML = icon({ off: 'flashOff', auto: 'auto', on: 'flash', torch: 'torch' }[f], f === 'on'); $('bFlash').classList.toggle('on', f !== 'off');
  $('bRing').innerHTML = icon('ring'); $('bRing').classList.toggle('on', cfg.ring !== 'off' && front());
  $('bTimer').innerHTML = cfg.timer ? cfg.timer + 's' : icon('timer'); $('bTimer').classList.toggle('on', !!cfg.timer);
  $('bMore').innerHTML = icon('more'); $('flip').innerHTML = icon('flip'); $('grid').hidden = !cfg.grid;
  $('mPhoto').className = mode === 'photo' ? 'on' : ''; $('mVideo').className = mode === 'video' ? 'on' : '';
  $('shut').className = (mode === 'video' ? 'vid ' : '') + (rec ? 'rec' : '');
  $('shut').setAttribute('aria-label', mode === 'photo' ? 'Take photo' : rec ? 'Stop recording' : 'Start recording');
  $('modes').style.visibility = rec ? 'hidden' : ''; $('roll').style.visibility = rec ? 'hidden' : ''; $('clock').hidden = !rec;
}
function opts(list, now, pick) {
  const d = el('div', 'opts');
  for (const [val, name, art] of list) { const b = el('button', val === now ? 'on' : '', art || ''); b.append(name); b.setAttribute('aria-pressed', val === now); b.onclick = () => pick(val); d.append(b); }
  return d;
}
function openTray(name) {
  tray = name; const T = $('tray'); T.hidden = !name; T.replaceChildren(); if (!name) return;
  const set = (k, x) => { cfg[k] = x; keep(); paint(); openTray(name); };
  const h = t => { const e = el('h3'); e.textContent = t; T.append(e); }, note = t => { const e = el('p'); e.textContent = t; T.append(e); };
  if (name === 'flash') {
    h('Flash');
    T.append(opts([['off', 'Off', icon('flashOff')], ['auto', 'Auto', icon('auto')], ['on', 'On', icon('flash')], ['torch', 'Light', icon('torch')]], cfg.flash, x => { set('flash', x); light(); }));
    note(front() ? 'Selfies flash the screen white. Turn your screen brightness up.' : hasTorch() ? 'Light stays on the whole time. On also lights your videos.' : 'This lens has no flash available here.');
  }
  if (name === 'ring') {
    h('Selfie ring light'); const dot = c => `<i style="border-color:${c}"></i>`;
    T.append(opts([['off', 'Off'], ['white', 'White', dot('#fff')], ['warm', 'Warm', dot('#ffd08a')], ['pink', 'Pink', dot('#ff9cc4')]], cfg.ring, x => set('ring', x)));
    const l = el('label'), r = el('input'); r.type = 'range'; r.min = 16; r.max = 90; r.value = cfg.ringSize; r.setAttribute('aria-label', 'Ring width');
    r.oninput = () => { cfg.ringSize = +r.value; keep(); layout(); }; l.append('Width', r); T.append(l);
    note(front() ? 'Turn your screen brightness up for the most light.' : 'The ring appears when you flip to the front camera.');
  }
  if (name === 'timer') { h('Timer'); T.append(opts([[0, 'Off'], [3, '3 seconds'], [10, '10 seconds']], cfg.timer, x => set('timer', x))); }
  if (name === 'more') {
    h('Frame'); T.append(opts([['full', 'Full'], ['4:3', '4:3'], ['16:9', '16:9'], ['1:1', 'Square']], cfg.ratio, x => rec ? say('Stop recording to change the frame.') : set('ratio', x)));
    note('Full fills the screen. 4:3 captures the most of the scene.');
    h('Grid'); T.append(opts([[false, 'Off'], [true, 'On']], cfg.grid, x => set('grid', x)));
    h('Mirror saved selfies'); T.append(opts([[false, 'Off'], [true, 'On']], cfg.mirror, x => set('mirror', x)));
    if (cams.length > 2) { h('Lens'); T.append(opts(cams.map(d => [d.deviceId, d.label.replace(/ camera$/i, '')]), activeId, async x => { deviceId = x; await start(); openTray(name); })); }
    h('Stop the permission pop-ups'); note('On your iPhone, open Settings, Apps, Safari. Set Camera and Microphone to Allow. This allows every website you open in Safari, so only do it if you are happy with that.');
  }
}
document.querySelectorAll('[data-tray]').forEach(b => b.onclick = () => openTray(tray === b.dataset.tray ? '' : b.dataset.tray));

// ---- capture: exactly what the frame shows
function draw(ctx, w, h) {
  const vw = v.videoWidth, vh = v.videoHeight, k = Math.max(w / vw, h / vh) * digital, sw = w / k, sh = h / k;
  ctx.save(); if (front() && cfg.mirror) { ctx.translate(w, 0); ctx.scale(-1, 1); }
  ctx.drawImage(v, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, w, h); ctx.restore();
}
function size(max) {
  const a = $('frame').clientWidth / $('frame').clientHeight, vw = v.videoWidth, vh = v.videoHeight;
  let w = Math.min(vw, vh * a) / digital, h = w / a; const k = Math.min(1, max / Math.max(w, h));
  return [w, h].map(x => Math.max(2, Math.round(x * k / 2) * 2));
}
function snap(max, ctxOpts) { const c = el('canvas'); [c.width, c.height] = size(max); draw(c.getContext('2d', ctxOpts), c.width, c.height); return c; }
const thumb = () => snap(360).toDataURL('image/jpeg', .72);
function dark() { const c = snap(32, { willReadFrequently: true }), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; return s / (d.length / 4) < 70; }
async function photo() {
  if (busy) return; busy = true;
  const fire = cfg.flash === 'on' || cfg.flash === 'auto' && dark(), rear = fire && !front() && hasTorch();
  try {
    if (fire && front()) { $('flashScreen').hidden = false; await wait(420); }
    if (rear) { await setTorch(true).catch(() => {}); await wait(420); } // let the exposure settle
    if (!v.videoWidth) throw 0;
    const c = snap(1e5), th = thumb(), w = c.width, h = c.height;
    $('flashScreen').hidden = true; $('blink').animate([{ opacity: 1 }, { opacity: 0 }], 160);
    if (rear) setTorch(false).catch(() => {});
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .95)); c.width = c.height = 0;
    if (!blob) throw 0;
    await addShot(blob, 'jpg', { thumb: th, w, h });
  } catch { if (rear) setTorch(false)?.catch(() => {}); say('That photo failed. Try again.'); }
  finally { $('flashScreen').hidden = true; busy = false; }
}
const mmss = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// Video is recorded from a canvas, not the camera, so the camera can change mid-recording
function record() {
  const c = el('canvas'), canStream = c.captureStream && window.MediaRecorder;
  if (!canStream) return say('This browser cannot record video.');
  [c.width, c.height] = size(1920); c.id = 'rec'; $('frame').prepend(c);
  const ctx = c.getContext('2d', { alpha: false }), th = thumb(), parts = [], t0 = performance.now(); draw(ctx, c.width, c.height);
  let raf, last = 0, r, out;
  const loop = t => {
    raf = requestAnimationFrame(loop); if (t - last < 30) return; last = t;
    if (v.videoWidth && v.readyState > 1) draw(ctx, c.width, c.height); else ctx.drawImage(c, 0, 0); // hold the last frame while flipping
    $('clock').textContent = mmss((performance.now() - t0) / 1000);
  };
  const type = ['video/mp4', 'video/webm'].find(x => MediaRecorder.isTypeSupported(x));
  const clean = () => { cancelAnimationFrame(raf); out?.getVideoTracks().forEach(t => t.stop()); c.remove(); rec = null; paint(); light(); };
  try {
    out = c.captureStream(30); if (mic?.readyState === 'live') out.addTrack(mic);
    r = new MediaRecorder(out, { ...(type && { mimeType: type }), videoBitsPerSecond: 12e6 });
    r.ondataavailable = e => e.data.size && parts.push(e.data);
    r.onstop = () => {
      const dur = (performance.now() - t0) / 1000, w = c.width, h = c.height, mt = (r.mimeType || type || 'video/mp4').split(';')[0]; clean();
      if (parts.length) addShot(new Blob(parts, { type: mt }), mt.includes('mp4') ? 'mp4' : 'webm', { thumb: th, w, h, dur }); else say('Nothing was recorded.');
    };
    r.start(1000);
  } catch { clean(); return say('Recording would not start.'); }
  rec = r; raf = requestAnimationFrame(loop); $('clock').textContent = '0:00'; paint(); light();
}
$('shut').onclick = async () => {
  openTray('');
  if (counting) { counting = 0; return; }
  if (rec) return rec.state !== 'inactive' && rec.stop();
  if (!v.videoWidth || flip.busy) return say('Camera is still starting.');
  if (cfg.timer) {
    const me = counting = Date.now(); $('count').hidden = false;
    for (let n = cfg.timer; n && counting === me; n--) { $('count').textContent = n; for (let i = 0; i < 10 && counting === me; i++) await wait(100); }
    const go = counting === me; $('count').hidden = true; if (go) counting = 0; if (!go || document.hidden || !v.videoWidth) return;
  }
  mode === 'photo' ? photo() : record();
};
$('flip').onclick = flip;
async function setMode(m) { if (rec || busy || counting || m === mode) return; mode = m; if (m === 'photo') stopMic(); paint(); await start(); }
$('mPhoto').onclick = () => setMode('photo'); $('mVideo').onclick = () => setMode('video');

// ---- library
let filter = 'all', picking = false, picked = new Map(), cur = null, curFile = null, url = '', armed = null;
const isVid = s => s.type.startsWith('video');
const F = { all: ['All', 'lib', () => true], photo: ['Photos', 'photo', s => !isVid(s)], video: ['Videos', 'video', isVid], fav: ['Favourites', 'heart', s => s.fav], todo: ['Not saved', 'save', s => !s.saved] };
const list = () => shots.filter(F[filter][2]);
const mb = b => b > 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b > 1e6 ? (b / 1e6).toFixed(1) + ' MB' : Math.ceil(b / 1e3) + ' KB';
function act(name, label, fn, cls = '') { const b = el('button', cls, icon(name, cls === 'lit')); b.append(label); b.onclick = () => fn(b); return b; }
function arm(b, label, fn) { if (armed === b) { armed = null; return fn(); } armed = b; b.classList.add('hot'); b.lastChild.textContent = label; setTimeout(() => { if (armed === b) { armed = null; b.classList.remove('hot'); b.lastChild.textContent = 'Delete'; } }, 3000); }
function drawLib() {
  $('libBack').innerHTML = icon('back'); $('selBtn').textContent = picking ? 'Done' : 'Select'; $('selBtn').hidden = !shots.length;
  $('libInfo').textContent = picking ? `${picked.size} selected` : `${shots.length} ${shots.length === 1 ? 'item' : 'items'}, ${mb(shots.reduce((a, s) => a + s.size, 0))}`;
  $('chips').replaceChildren(...Object.entries(F).map(([k, [n, i, f]]) => { const b = el('button', k === filter ? 'on' : '', icon(i)); b.append(`${n} ${shots.filter(f).length}`); b.onclick = () => { filter = k; picked.clear(); drawLib(); }; return b; }));
  const L = list();
  $('cells').replaceChildren(...L.map(s => {
    const b = el('button', picked.has(s.id) ? 'pick' : ''); b.style.backgroundImage = `url(${s.thumb})`; b.setAttribute('aria-label', `${isVid(s) ? 'Video' : 'Photo'}, ${new Date(s.time).toLocaleString()}`);
    if (isVid(s)) { const e = el('span', 'bl', icon('video')); e.append(s.dur ? mmss(s.dur) : ''); b.append(e); }
    const flags = (s.fav ? icon('heart', true) : '') + (s.saved ? icon('check') : ''); if (flags) b.append(el('span', 'br', flags));
    if (picking) b.append(el('span', 'tr', icon(picked.has(s.id) ? 'check' : 'open')));
    b.onclick = () => { if (!picking) return show(s); if (picked.has(s.id)) picked.delete(s.id); else pick([s]); drawLib(); }; return b;
  }));
  if (!L.length) { const e = el('div', 'none', icon(F[filter][1])); e.append(shots.length ? 'Nothing here yet.' : 'Your photos and videos will show up here.'); $('cells').append(e); }
  $('libActs').hidden = !picking;
  if (picking) {
    const all = L.length && L.every(s => picked.has(s.id)), sel = () => shots.filter(s => picked.has(s.id));
    const b = [act('all', all ? 'Clear' : 'Select all', () => { if (all) picked.clear(); else pick(L); drawLib(); }), act('save', 'To Photos', () => share(sel(), [...picked.values()]), 'main'),
      act('heart', 'Favourite', () => { const S = sel(), on = !S.every(s => s.fav); S.forEach(s => { s.fav = on; saveMeta(s); }); drawLib(); }), act('trash', 'Delete', b => arm(b, `Delete ${picked.size}?`, async () => { await remove(sel()); picked.clear(); drawLib(); }))];
    b.slice(1).forEach(x => x.disabled = !picked.size); if ([...picked.values()].includes(null)) b[1].disabled = true;
    $('libActs').replaceChildren(...b);
  }
}
// Files load as you select them: iOS only opens the share sheet straight from a tap
function pick(L) { for (const s of L) if (!picked.has(s.id)) { picked.set(s.id, null); fileOf(s).then(f => { if (picked.has(s.id)) { picked.set(s.id, f); if (![...picked.values()].includes(null)) drawLib(); } }).catch(() => { picked.delete(s.id); toast('One file could not be opened.'); drawLib(); }); } }
async function remove(L) {
  try { await db(['meta', 'files'], 'readwrite', (a, b) => { L.forEach(s => { a.delete(s.id); b.delete(s.id); }); }); const ids = new Set(L.map(s => s.id)); shots = shots.filter(s => !ids.has(s.id)); drawRoll(); toast('Deleted.'); return true; }
  catch { toast('Could not delete. Try again.'); return false; }
}
async function share(L, files) {
  if (!files.length || files.includes(null)) return;
  if (navigator.canShare?.({ files })) {
    toast(files.length > 1 ? `Choose Save ${files.length} Items` : isVid(L[0]) ? 'Choose Save Video' : 'Choose Save Image', 6000);
    try { await navigator.share({ files }); } catch (e) { return toast(e.name === 'AbortError' ? 'Not saved.' : 'Sharing failed. Try fewer at once.'); }
  } else for (const f of files) { const a = el('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); }
  L.forEach(s => { s.saved = true; saveMeta(s); }); toast('Shared. Your copy stays here until you delete it.');
  drawLib(); if (cur) { drawInfo(); drawActs(); }
}
function openLib() { if (rec || counting) return; openTray(''); light(true); picking = false; picked.clear(); $('lib').hidden = false; drawLib(); }
$('roll').onclick = openLib;
$('libBack').onclick = () => { $('lib').hidden = true; picked.clear(); if (track()?.readyState === 'live') { v.play().catch(() => {}); light(); } else start(); };
$('selBtn').onclick = () => { picking = !picking; picked.clear(); drawLib(); };

async function show(s) {
  cur = s; curFile = null; $('view').hidden = false; $('viewBack').innerHTML = icon('back'); $('infoBtn').innerHTML = icon('info');
  const L = list(), d = new Date(s.time);
  $('vDate').textContent = d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }); $('vPos').textContent = `${d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}, ${L.indexOf(s) + 1} of ${L.length}`;
  drawInfo(); drawActs();
  try {
    const f = await fileOf(s); if (cur !== s) return; curFile = f; URL.revokeObjectURL(url); url = URL.createObjectURL(f);
    const m = el(isVid(s) ? 'video' : 'img'); if (isVid(s)) m.controls = m.playsInline = true; else m.alt = 'Selected photo'; m.src = url; $('media').replaceChildren(m); drawActs();
  } catch { if (cur === s) { $('media').replaceChildren(); toast('This file could not be opened.'); } }
}
function drawInfo() {
  const s = cur;
  $('info').replaceChildren(...[['File', s.name], ['Size', mb(s.size)], ...(s.w ? [['Dimensions', `${s.w} × ${s.h}`]] : []), ...(s.dur ? [['Length', mmss(s.dur)]] : []), ['Sent to Photos', s.saved ? 'Yes' : 'Not yet']].flatMap(([a, b]) => { const t = el('dt'), e = el('dd'); t.textContent = a; e.textContent = b; return [t, e]; }));
}
function drawActs() {
  const s = cur, save = act('save', 'To Photos', () => share([s], [curFile]), 'main'); save.disabled = !curFile;
  $('viewActs').replaceChildren(save, act('heart', 'Favourite', () => { s.fav = !s.fav; saveMeta(s); drawActs(); }, s.fav ? 'lit' : ''), ...(isVid(s) ? [] : [act('rotate', 'Rotate', rotate)]),
    act('trash', 'Delete', b => arm(b, 'Sure?', async () => { const L = list(), i = L.indexOf(s); if (!await remove([s])) return; const n = L[i + 1] || L[i - 1]; n ? show(n) : closeView(); })));
}
async function rotate(b) {
  const s = cur, m = $('media').firstChild; if (!curFile || m?.tagName !== 'IMG') return; b.disabled = true;
  const turn = (img, w, h, q) => { const c = el('canvas'); c.width = h; c.height = w; const x = c.getContext('2d'); x.translate(h, 0); x.rotate(Math.PI / 2); x.drawImage(img, 0, 0, w, h); return c; };
  try {
    await m.decode(); const w = m.naturalWidth, h = m.naturalHeight, c = turn(m, w, h), k = Math.min(1, 360 / Math.max(w, h));
    const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .95)), buf = await blob.arrayBuffer(); c.width = 0;
    const { file, ...old } = s, meta = { ...old, w: h, h: w, size: blob.size, saved: false, thumb: turn(m, Math.round(w * k), Math.round(h * k)).toDataURL('image/jpeg', .72) };
    await db(['meta', 'files'], 'readwrite', (a, f) => { a.put(meta); f.put(buf, s.id); });
    delete s.file; Object.assign(s, meta); drawRoll(); if (cur === s) show(s);
  } catch { toast('Could not rotate that photo.'); drawActs(); }
}
function closeView() { cur = curFile = null; $('view').hidden = true; $('media').replaceChildren(); drawLib(); }
$('viewBack').onclick = closeView;
$('infoBtn').onclick = () => { $('info').hidden = !$('info').hidden; $('infoBtn').classList.toggle('on', !$('info').hidden); };
const step = d => { const L = list(), n = L[L.indexOf(cur) + d]; if (n) show(n); };
let sx = 0, sy = 0;
$('media').addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
$('media').addEventListener('touchend', e => { const t = e.changedTouches[0], dx = t.clientX - sx; if (e.target.tagName !== 'VIDEO' && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(t.clientY - sy) * 1.5) step(dx < 0 ? 1 : -1); });
addEventListener('keydown', e => { if (!cur) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); if (e.key === 'Escape') closeView(); });

// ---- lifecycle. iOS pauses the camera itself in the background; keeping the session avoids a new permission request
document.addEventListener('visibilitychange', () => {
  if (!started) return;
  if (document.hidden) { counting = 0; if (rec && rec.state !== 'inactive') rec.stop(); light(true); if (!iOS) { run++; stopStream(); stopMic(); } }
  else if ($('lib').hidden) { if (track()?.readyState === 'live') { v.play().catch(() => {}); light(); } else start(); }
});
$('go').onclick = () => start();
const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
$('hint').textContent = installed ? 'Tap to start.' : 'To add it as an app on iPhone, tap Share in Safari, then Add to Home Screen.';
paint(); drawRoll();
db(['meta'], 'readonly', o => o.getAll()).then(a => { const have = new Set(shots.map(s => s.id)); shots = [...shots, ...a.filter(s => !have.has(s.id))].sort((x, y) => y.id - x.id); drawRoll(); if (!$('lib').hidden) drawLib(); }).catch(() => say('Library could not be opened.'));
navigator.storage?.persist?.().catch(() => {});
if (installed) start();
if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
