'use strict';
const $ = id => document.getElementById(id), v = $('v');
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; };

// ---- icons
const box = (w, h) => `<rect x="${12 - w / 2}" y="${12 - h / 2}" width="${w}" height="${h}" rx="2.5"/>`;
const I = {
  flash: '<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>', flashOff: '<path d="M13 2 9.500 7.300M7 11l-2 3h6l-1 8 4.600-6.900M17 11.500 18 10h-4M3 3l18 18"/>', auto: '<path d="M9 2 3 12h4.500l-1 8 5.500-9M14 21l3.500-10L21 21M15.200 18h4.600"/>',
  torch: '<path d="M7 3h10v4l-2 4v10H9V11L7 7zM7 7h10M12 13v2"/>', ring: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.500"/>', timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9.500 2h5"/>',
  none: '<circle cx="12" cy="12" r="8.500"/><path d="m6 6 12 12"/>', look: '<circle cx="12" cy="8.500" r="5"/><circle cx="8" cy="15" r="5"/><circle cx="16" cy="15" r="5"/>',
  more: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>', flip: '<path d="M4 11a8 8 0 0 1 14-4.500L20 9M20 4v5h-5M20 13a8 8 0 0 1-14 4.500L4 15M4 20v-5h5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400"/>',
  contrast: '<circle cx="12" cy="12" r="8.500"/><path class="f" d="M12 3.500a8.500 8.500 0 0 1 0 17z"/>', drop: '<path d="M12 3s6.500 6.800 6.500 11.300a6.500 6.500 0 0 1-13 0C5.500 9.800 12 3 12 3z"/>', warmth: '<path d="M14 14.500V5a2.500 2.500 0 0 0-5 0v9.500a4.500 4.500 0 1 0 5 0zM11.500 9v8M17.500 5H20M17.500 9H20"/>',
  lines: '<rect x="3.500" y="3.500" width="17" height="17" rx="3"/><path d="M9.200 3.500v17M14.800 3.500v17M3.500 9.200h17M3.500 14.800h17"/>', mirror: '<path d="M12 3v18M9 7v10H3zM15 7v10h6z"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>', lens: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.500"/><path d="M12 8.500h8.300M15 13.700l-4.200 7.200M9 13.700 4.800 6.500"/>',
  key: '<circle cx="8" cy="15.500" r="4.500"/><path d="M11.200 12.300 20 3.500M16 7.500l3 3"/>', full: '<path d="M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3"/>',
  tall: box(13, 17), slim: box(10, 18), square: box(15, 15), wide: box(18, 10), port: box(14, 17.5),
  lib: '<rect x="3.500" y="3.500" width="7" height="7" rx="1.500"/><rect x="13.500" y="3.500" width="7" height="7" rx="1.500"/><rect x="3.500" y="13.500" width="7" height="7" rx="1.500"/><rect x="13.500" y="13.500" width="7" height="7" rx="1.500"/>',
  back: '<path d="m15 5-7 7 7 7"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>', photo: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 17 5-5 4 4 3-2.500 4 3.500"/><circle cx="15.500" cy="9.500" r="1.200"/>',
  cam: '<path d="M4 8h3.500L9 5.500h6L16.500 8H20a1.500 1.500 0 0 1 1.500 1.500V18a1.500 1.500 0 0 1-1.500 1.500H4A1.500 1.500 0 0 1 2.500 18V9.500A1.500 1.500 0 0 1 4 8z"/><circle cx="12" cy="13.500" r="3.500"/>',
  video: '<rect x="2.500" y="6" width="13" height="12" rx="3"/><path d="m15.500 11 6-3.500v9l-6-3.500z"/>', heart: '<path d="M12 20S3.500 15 3.500 8.800A4.500 4.500 0 0 1 12 6.700a4.500 4.500 0 0 1 8.500 2.100C20.500 15 12 20 12 20z"/>',
  save: '<path d="M12 3v12M7 10.500l5 5 5-5M4 20h16"/>', trash: '<path d="M4 6.500h16M9 6.500V4h6v2.500M6.500 6.500l1 14h9l1-14M10.500 10.500v6M13.500 10.500v6"/>', rotate: '<path d="M20 12a8 8 0 1 1-2.500-5.800L20 8.500M20 3.500v5h-5"/>',
  undo: '<path d="M4 9h10.500a5.500 5.500 0 0 1 0 11H8M8 5 4 9l4 4"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.800v.1"/>', check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.300 2.800 2.700L16 9.500"/>', open: '<circle cx="12" cy="12" r="9"/>',
  all: '<path d="M3 12.500l4 4 8-9M12 16.500l1 0 8-9"/>', edit: '<path d="M4 20v-4L16 4l4 4L8 20zM13.500 6.500l4 4"/>', crop: '<path d="M7 2.500V17h14.500M2.500 7H17v14.500"/>', pause: '<path d="M8.500 5v14M15.500 5v14"/>', play: '<path d="M7.500 4.500v15l12-7.500z"/>'
};
const icon = (n, fill) => `<svg viewBox="0 0 24 24" aria-hidden="true">${fill ? I[n].replace('<path', '<path class="f"') : I[n]}</svg>`;

// ---- motion: panels grow out of whatever was tapped and shrink back into it
const calm = matchMedia('(prefers-reduced-motion:reduce)'), EASE = 'cubic-bezier(.22,1,.36,1)';
function inset(e, from) {
  const a = e.getBoundingClientRect(), b = from?.isConnected ? from.getBoundingClientRect() : { top: a.bottom, bottom: a.bottom, left: a.left + a.width / 2, right: a.left + a.width / 2 };
  const n = x => Math.max(0, x) + 'px'; return `inset(${n(b.top - a.top)} ${n(a.right - b.right)} ${n(a.bottom - b.bottom)} ${n(b.left - a.left)} round 24px)`;
}
function expand(e, from) {
  e.getAnimations().forEach(a => a.cancel()); e.hidden = false;
  if (calm.matches) return e.animate([{ opacity: 0 }, { opacity: 1 }], 120);
  e.animate([{ clipPath: inset(e, from), opacity: .4 }, { opacity: 1, offset: .35 }, { clipPath: 'inset(0px 0px 0px 0px round 28px)', opacity: 1 }], { duration: 440, easing: EASE });
}
function collapse(e, from, done) {
  e.getAnimations().forEach(a => a.cancel());
  const a = calm.matches ? e.animate([{ opacity: 1 }, { opacity: 0 }], 100) : e.animate([{ clipPath: 'inset(0px 0px 0px 0px round 28px)', opacity: 1 }, { opacity: 1, offset: .6 }, { clipPath: inset(e, from), opacity: 0 }], { duration: 280, easing: 'cubic-bezier(.4,0,.2,1)' });
  a.onfinish = () => { e.hidden = true; done?.(); };
}
const cascade = e => calm.matches || [...e.querySelectorAll('.tiles>button,.slide')].forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(14px) scale(.85)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 50 + i * 28, easing: EASE, fill: 'backwards' }));

// ---- settings, remembered on this device
const cfg = { flash: 'off', ring: 'white', ringSize: 34, timer: 0, ratio: 'full', grid: false, mirror: false, sound: true, look: 'none', bright: 0, cols: 3 };
try { Object.assign(cfg, JSON.parse(localStorage.rawcam || '{}')); } catch {}
if (!LOOKS[cfg.look]) cfg.look = 'none';
const keep = () => { try { localStorage.rawcam = JSON.stringify(cfg); } catch {} };
const steps = () => [...LOOKS[cfg.look][1], ...(cfg.bright ? [['brightness', +(2 ** (cfg.bright * .9)).toFixed(3)]] : [])];

let stream = null, mic = null, facing = 'environment', deviceId = null, cams = [], activeId = '', mode = 'photo';
let zoom = 1, digital = 1, rec = null, wake = null, run = 0, started = false, busy = false, counting = 0, shots = [], tray = '';
const iOS = 'standalone' in navigator, wait = ms => new Promise(r => setTimeout(r, ms));
function say(t, ms = 3000) { $('msg').textContent = t; clearTimeout(say.t); if (ms) say.t = setTimeout(() => $('msg').textContent = '', ms); }
function toast(t, ms = 3000, label, fn) {
  const T = $('toast'); T.textContent = t; clearTimeout(toast.t); toast.t = setTimeout(() => T.textContent = '', ms);
  if (label) { const b = el('button', '', icon('undo')); b.append(label); b.onclick = () => { T.textContent = ''; fn(); }; T.append(b); }
  if (!calm.matches) T.animate([{ transform: 'translateY(-16px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 350, easing: EASE });
}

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
  return s;
}
function drawRoll() { $('roll').style.backgroundImage = shots[0] ? `url(${shots[0].thumb})` : ''; $('roll').innerHTML = shots.length ? '' : icon('lib'); }

// ---- camera
function freeze() { // keep the last frame on screen, softly blurred, while the lens changes
  if (!v.videoWidth || v.readyState < 2) return;
  const c = $('hold'), k = Math.min(1, 480 / Math.max($('frame').clientWidth, $('frame').clientHeight));
  c.width = $('frame').clientWidth * k; c.height = $('frame').clientHeight * k; const x = c.getContext('2d');
  if (front()) { x.translate(c.width, 0); x.scale(-1, 1); } draw(x, c.width, c.height, true);
  c.getAnimations().forEach(a => a.cancel()); c.style.opacity = 1; c.style.filter = `${steps().length ? cssOf(steps()) : ''} blur(14px)`;
}
function thaw() { const c = $('hold'); if (c.style.opacity !== '1') return; c.style.opacity = 0; c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' }); }
function stopStream() { stream?.getTracks().forEach(t => t.stop()); stream = null; v.srcObject = null; }
function stopMic() { mic?.stop(); mic = null; }
async function start() {
  const me = ++run;
  if (!navigator.mediaDevices?.getUserMedia) { fail({ name: 'Insecure' }); return false; }
  freeze(); stopStream();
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
  const t = s.getVideoTracks()[0], set = t.getSettings();
  if (set.facingMode) facing = set.facingMode;
  cancelAnimationFrame(glide.raf); activeId = set.deviceId || ''; nativeOk = true; digital = 1; zoom = base();
  v.onloadeddata = () => { thaw(); }; stream = s; v.srcObject = s; started = true; v.play().catch(() => {});
  if (!$('start').hidden) $('start').animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(1.06)' }], { duration: 300 }).onfinish = () => $('start').hidden = true;
  t.onended = () => { if (stream === s && !document.hidden) start(); };
  cams = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter(d => d.kind === 'videoinput' && d.label);
  if (stream === s) { zoom = base(); paint(); light(); }
  if (!wake) try { wake = await navigator.wakeLock?.request('screen'); wake?.addEventListener('release', () => wake = null); } catch {}
  return true;
}
function fail(e) {
  $('hint').textContent = { NotAllowedError: 'Camera access is off. On iPhone, open Settings, Apps, Safari, Camera and choose Allow, then try again.', NotFoundError: 'No camera was found on this device.', NotReadableError: 'Another app is using the camera. Close it and try again.', Insecure: 'The camera only works on an https:// address.' }[e.name] || 'The camera would not start. Try again.';
  $('go').textContent = 'Try again'; $('start').getAnimations().forEach(a => a.cancel()); $('start').hidden = false;
}
const track = () => stream?.getVideoTracks()[0], caps = () => track()?.getCapabilities?.() || {}, front = () => facing === 'user';
const hasTorch = () => { const t = caps().torch; return t === true || Array.isArray(t) && t.includes(true); };
const setTorch = async on => track()?.applyConstraints({ advanced: [{ torch: on }] });
// Steady light: torch mode, or "on" while filming
async function light(off) {
  if (front() || !hasTorch()) return;
  const want = !off && (cfg.flash === 'torch' || cfg.flash === 'on' && !!rec);
  if (want || light.lit) try { await setTorch(want); light.lit = want; } catch {}
}
let turns = 0;
async function flip() {
  if (flip.busy || counting || busy) return; flip.busy = true; openTray(''); hideSun();
  $('flip').firstChild.style.transform = `rotate(${++turns * 180}deg)`;
  const old = [facing, deviceId]; facing = front() ? 'environment' : 'user'; deviceId = null; light.lit = false;
  if (!calm.matches) $('frame').animate([{ transform: 'perspective(1200px) rotateY(0) scale(1)' }, { transform: 'perspective(1200px) rotateY(24deg) scale(.93)', offset: .35 }, { transform: 'perspective(1200px) rotateY(0) scale(1)' }], { duration: 620, easing: EASE });
  if (!await start() && rec) {
    [facing, deviceId] = old;
    if (await start()) say('The other camera would not start.'); else { say('Camera lost. Your video was kept.'); rec?.stop(); }
  }
  flip.busy = false;
}

// ---- zoom: the lens's own zoom first, then a crop
let nativeOk = true, sending = false, wanted = 0;
const ultra = () => cams.find(d => /ultra/i.test(d.label) && !/dual|triple/i.test(d.label));
const base = () => ultra() && activeId === ultra().deviceId ? .5 : 1;
async function sendZoom(n) { // one request at a time, always finishing on the newest value
  wanted = n; if (sending) return; sending = true;
  try { let did; while (did !== wanted && nativeOk) { did = wanted; await track()?.applyConstraints({ advanced: [{ zoom: did }] }); } } catch { nativeOk = false; }
  sending = false; if (!nativeOk) setZoom(zoom);
}
function setZoom(z) {
  const c = nativeOk && caps().zoom, b = base(), lo = b === 1 && c ? Math.min(1, c.min) : b;
  zoom = Math.max(lo, Math.min(10, z)); const f = zoom / b;
  if (c && c.max > c.min) { const n = Math.max(c.min, Math.min(c.max, f)); digital = Math.max(1, f / n); sendZoom(n); } else digital = Math.max(1, f);
  paintZoom();
}
function glide(to) {
  cancelAnimationFrame(glide.raf); const a = zoom, t0 = performance.now(), ms = calm.matches ? 1 : 320;
  const f = t => { const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - (1 - k) ** 3; setZoom(a * (to / a) ** e); if (k < 1) glide.raf = requestAnimationFrame(f); }; glide.raf = requestAnimationFrame(f);
}
async function pickZoom(x) {
  if (x < 1 && !(caps().zoom?.min <= .5) && base() === 1) { deviceId = ultra().deviceId; await start(); }
  else if (x >= 1 && base() < 1) { deviceId = null; if (await start() && x > 1) glide(x); }
  else glide(x);
}
let zoomList = [];
function paintZoom() {
  const list = [...(!front() && (ultra() || caps().zoom?.min <= .5) ? [.5] : []), 1, 2, 3, 5], Z = $('zooms');
  if (list.join() !== zoomList.join()) { zoomList = list; Z.replaceChildren(Z.firstElementChild, ...list.map(x => { const b = el('button'); b.setAttribute('aria-label', x + ' times zoom'); b.onclick = () => drag.moved || pickZoom(x); return b; })); }
  const near = Math.max(0, list.findLastIndex(x => x <= zoom + .01));
  [...Z.children].slice(1).forEach((b, i) => { b.className = i === near ? 'on' : ''; b.textContent = i === near ? +zoom.toFixed(1) + '×' : String(list[i]).replace('0.', '.'); });
  Z.firstElementChild.style.transform = `translateX(${near * 46}px)`;
  v.style.transform = `scale(${front() ? -digital : digital},${digital})`;
}
// Slide along the zoom pill for anything in between
const drag = { moved: false };
$('zooms').onpointerdown = e => { Object.assign(drag, { on: true, moved: false, x: e.clientX, z: zoom }); };
addEventListener('pointermove', e => { if (!drag.on) return; const d = e.clientX - drag.x; if (Math.abs(d) > 7) drag.moved = true; if (drag.moved) { cancelAnimationFrame(glide.raf); setZoom(drag.z * 2 ** (d / 70)); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { drag.on = false; setTimeout(() => drag.moved = false); });
let pinch = 0, lastTap = 0;
const gap = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
$('stage').addEventListener('touchstart', e => { if (e.touches.length === 2) { cancelAnimationFrame(glide.raf); pinch = gap(e) / zoom; lastTap = 0; } }, { passive: true });
$('stage').addEventListener('touchmove', e => { if (e.touches.length === 2 && pinch) setZoom(gap(e) / pinch); }, { passive: true });
$('stage').onclick = () => { if (tray) return openTray(''); const n = Date.now(); if (n - lastTap < 320) { lastTap = 0; flip(); } else { lastTap = n; showSun(); } };

// ---- tap the picture for brightness
function slider(name, label, min, max, val, fn) {
  const r = el('input'), d = el('label', 'slide', icon(name)); r.type = 'range'; r.min = min; r.max = max; r.step = (max - min) / 100; r.value = val; r.setAttribute('aria-label', label); r.oninput = () => fn(+r.value); d.append(r); return d;
}
const setBright = x => { cfg.bright = Math.abs(x) < .06 ? 0 : x; keep(); paintLook(); };
function showSun() {
  if (!started) return; const S = $('sun'), was = S.hidden;
  if (was) { S.replaceChildren(...slider('sun', 'Brightness', -1, 1, cfg.bright, x => { setBright(x); showSun(); }).childNodes); expand(S, null); }
  clearTimeout(showSun.t); showSun.t = setTimeout(hideSun, 2600);
}
function hideSun() { clearTimeout(showSun.t); if (!$('sun').hidden) collapse($('sun'), null); }

// ---- layout
function layout() {
  const W = innerWidth, H = innerHeight, ring = front() && cfg.ring !== 'off', pad = ring ? cfg.ringSize : 0;
  $('app').classList.toggle('ring', ring); $('app').style.setProperty('--ring', { white: '#ffffff', warm: '#ffe0b0', pink: '#ffc4dc' }[cfg.ring] || '#fff');
  let w = W - pad * 2, h = H - pad * 2; const r = { '4:3': 4 / 3, '16:9': 16 / 9, '1:1': 1 }[cfg.ratio];
  if (r) { const a = H > W ? 1 / r : r; if (w / h > a) w = h * a; else h = w / a; }
  layout.a = Math.round(w) / Math.round(h); // final shape, even while the frame is still animating
  $('frame').style.width = Math.round(w) + 'px'; $('frame').style.height = Math.round(h) + 'px';
}
addEventListener('resize', layout);
const paintLook = () => { v.style.filter = cssOf(steps()); $('bLook').classList.toggle('on', steps().length > 0); };
const FLASH = { off: ['Off', 'flashOff'], auto: ['Auto', 'auto'], on: ['On', 'flash'], torch: ['Light', 'torch'] };
const art = (id, html) => { if (art[id] !== html) $(id).innerHTML = art[id] = html; };
function paint() {
  layout(); paintZoom(); paintLook(); const vid = mode === 'video';
  art('bFlash', icon(FLASH[cfg.flash][1], cfg.flash === 'on')); $('bFlash').classList.toggle('on', cfg.flash !== 'off');
  art('bRing', icon('ring')); $('bRing').classList.toggle('on', cfg.ring !== 'off'); $('bRing').hidden = !front();
  art('bTimer', cfg.timer ? cfg.timer + 's' : icon('timer')); $('bTimer').classList.toggle('on', !!cfg.timer);
  art('bLook', icon('look')); art('bMore', icon('more')); art('flip', icon('flip')); art('still', icon('cam')); $('grid').hidden = !cfg.grid;
  $('mPhoto').className = vid ? '' : 'on'; $('mVideo').className = vid ? 'on' : ''; $('modes').firstElementChild.style.transform = `translateX(${vid ? 82 : 0}px)`;
  $('shut').className = (vid ? 'vid ' : '') + (rec ? 'rec' : ''); $('shut').setAttribute('aria-label', !vid ? 'Take photo' : rec ? 'Stop recording' : 'Start recording');
  $('modes').hidden = $('roll').hidden = !!rec; $('still').hidden = $('pause').hidden = $('clock').hidden = !rec;
  const held = rec?.state === 'paused'; art('pause', icon(held ? 'play' : 'pause') + (held ? 'Resume' : 'Pause')); $('clock').classList.toggle('held', held);
}

// ---- pop-out panels
function tile(glyph, label, on, fn, cls = '') {
  const b = el('button', on ? 'on' : ''), g = el('span', 'g ' + cls, glyph); b.append(g, label); b.setAttribute('aria-pressed', !!on); b.onclick = () => fn(b); return b;
}
const row = (tiles, cls = '') => { const d = el('div', 'tiles ' + cls); d.append(...tiles); return d; };
const lookTiles = (pic, now, fn) => row(Object.entries(LOOKS).map(([k, [n, s]]) => { const b = tile('', n, k === now, () => fn(k), 'pic'); b.firstChild.style.cssText = `background-image:url(${pic});filter:${cssOf(s)}`; return b; }), 'scroll');
function mark(b) { for (const x of b.parentNode.children) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } }
function fillTray(name) {
  const T = $('tray'), set = (k, x, b) => { cfg[k] = x; keep(); paint(); if (b) mark(b); };
  const flick = (k, glyph, label) => tile(icon(glyph), label, cfg[k], b => { set(k, !cfg[k]); b.classList.toggle('on', cfg[k]); b.setAttribute('aria-pressed', cfg[k]); });
  if (name === 'flash') T.replaceChildren(row(Object.entries(FLASH).map(([k, [n, i]]) => tile(icon(i, k === 'on'), n, k === cfg.flash, b => { set('flash', k, b); light(); openTray(''); if (k !== 'off') { if (front()) say('Your screen is the flash. Turn brightness up.'); else if (!hasTorch()) say('This lens has no flash.'); } }))));
  if (name === 'timer') T.replaceChildren(row([[0, 'Off', icon('none')], [3, 'Short', '3'], [10, 'Long', '10']].map(([x, n, g]) => tile(g, n, x === cfg.timer, b => { set('timer', x, b); openTray(''); }))));
  if (name === 'ring') {
    const sw = c => `<i class="sw" style="border-color:${c}"></i>`;
    T.replaceChildren(row([['off', 'Off', icon('none')], ['white', 'White', sw('#fff')], ['warm', 'Warm', sw('#ffc878')], ['pink', 'Pink', sw('#ff8fbd')]].map(([k, n, g]) => tile(g, n, k === cfg.ring, b => set('ring', k, b)))), slider('ring', 'Ring width', 16, 90, cfg.ringSize, x => { cfg.ringSize = x; keep(); layout(); }));
  }
  if (name === 'look') T.replaceChildren(lookTiles(v.videoWidth ? shrink(snap(240, true), 160) : '', cfg.look, k => { set('look', k); mark([...T.querySelectorAll('.pic')][Object.keys(LOOKS).indexOf(k)].parentNode); }), slider('sun', 'Brightness', -1, 1, cfg.bright, setBright));
  if (name === 'more') {
    const help = el('p', 'help'); help.hidden = true; help.textContent = 'To stop camera pop-ups: iPhone Settings, Apps, Safari, then set Camera and Microphone to Allow. This allows every website you open in Safari.';
    const frames = [['full', 'Full', 'full'], ['4:3', '4:3', 'tall'], ['16:9', '16:9', 'slim'], ['1:1', '1:1', 'square']];
    const extra = cams.length > 2 ? [tile(icon('lens'), 'Lens', false, async () => { const i = cams.findIndex(d => d.deviceId === activeId), n = cams[(i + 1) % cams.length]; deviceId = n.deviceId; await start(); say(n.label.replace(/ camera$/i, '')); })] : [];
    T.replaceChildren(row(frames.map(([k, n, i]) => tile(icon(i), n, k === cfg.ratio, b => rec ? say('Stop filming first.') : set('ratio', k, b)))), row([flick('grid', 'lines', 'Grid'), flick('mirror', 'mirror', 'Mirror'), flick('sound', 'sound', 'Sound'), ...extra, tile(icon('key'), 'Access', false, () => help.hidden = !help.hidden)]), help);
  }
}
function openTray(name) {
  const was = tray, T = $('tray'), btn = n => document.querySelector(`[data-tray=${n}]`); tray = name;
  document.querySelectorAll('[data-tray]').forEach(b => { b.classList.toggle('open', b.dataset.tray === name); b.setAttribute('aria-expanded', b.dataset.tray === name); });
  if (!name) { if (was) collapse(T, btn(was)); return; }
  hideSun(); T.hidden = false; fillTray(name); if (was !== name) { expand(T, btn(name)); cascade(T); }
}
document.querySelectorAll('[data-tray]').forEach(b => b.onclick = () => openTray(tray === b.dataset.tray ? '' : b.dataset.tray));

// ---- capture: exactly what the frame shows
function draw(ctx, w, h, plain) {
  const vw = v.videoWidth, vh = v.videoHeight, k = Math.max(w / vw, h / vh) * digital, sw = w / k, sh = h / k;
  ctx.save(); if (!plain && front() && cfg.mirror) { ctx.translate(w, 0); ctx.scale(-1, 1); }
  ctx.drawImage(v, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, w, h); ctx.restore();
}
function size(max) {
  const a = layout.a; let w = Math.min(v.videoWidth, v.videoHeight * a) / digital, h = w / a; const k = Math.min(1, max / Math.max(w, h));
  return [w, h].map(x => Math.max(2, Math.round(x * k / 2) * 2));
}
function snap(max, plain) { const c = el('canvas'); [c.width, c.height] = size(max); draw(c.getContext('2d', { willReadFrequently: max < 100 }), c.width, c.height); return plain ? c : tint(c, steps()); }
function shrink(src, max) { const c = el('canvas'), k = Math.min(1, max / Math.max(src.width, src.height)); c.width = Math.max(1, src.width * k); c.height = Math.max(1, src.height * k); c.getContext('2d').drawImage(src, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .72); }
const toJpeg = c => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('encode')), 'image/jpeg', .95));
function dark() { const c = snap(32, true), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; return s / (d.length / 4) < 70; }
let audio;
function click() { // two short mechanical ticks
  if (!cfg.sound || rec) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    for (const [at, hz] of [[0, 2600], [.075, 1700]]) { const n = audio.createBuffer(1, 1400, audio.sampleRate), d = n.getChannelData(0); for (let i = 0; i < 1400; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 180); const s = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain(); s.buffer = n; f.type = 'bandpass'; f.frequency.value = hz; g.gain.value = .9; s.connect(f).connect(g).connect(audio.destination); s.start(audio.currentTime + at); }
  } catch {}
}
// The whole screen cuts to black, then the photo drops into the library button
function shutterFx(c, quick) {
  click(); $('shutter').getAnimations().forEach(a => a.cancel());
  $('shutter').animate([{ opacity: 1 }, { opacity: 1, offset: quick ? .4 : .5 }, { opacity: 0 }], { duration: quick ? 130 : 260, easing: 'linear' });
  $('shut').animate([{ transform: 'scale(.82)' }, { transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.34,1.7,.64,1)' });
  const to = (rec ? $('still') : $('roll')).getBoundingClientRect();
  if (quick || calm.matches) return;
  const a = $('frame').getBoundingClientRect(), f = el('canvas', 'fly'), k = Math.min(1, 900 / c.height); f.width = c.width * k; f.height = c.height * k; f.getContext('2d').drawImage(c, 0, 0, f.width, f.height);
  f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;filter:${cssOf(steps())}`; if (front() && !cfg.mirror) { const x = f.getContext('2d'); x.translate(f.width, 0); x.scale(-1, 1); x.drawImage(c, 0, 0, f.width, f.height); }
  document.body.append(f);
  f.animate([{ transform: 'none', borderRadius: '0px' }, { transform: 'translate(0,0) scale(1)', borderRadius: '0px', offset: .22 }, { transform: `translate(${to.left - a.left}px,${to.top - a.top}px) scale(${to.width / a.width},${to.height / a.height})`, borderRadius: '90px', opacity: 1, offset: .92 }, { transform: `translate(${to.left - a.left}px,${to.top - a.top}px) scale(${to.width / a.width},${to.height / a.height})`, borderRadius: '90px', opacity: 0 }], { duration: 680, easing: 'cubic-bezier(.5,0,.15,1)' }).onfinish = () => { f.remove(); $('roll').animate([{ transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 380, easing: EASE }); };
}
async function photo(quick) {
  if (busy || !v.videoWidth) return false; busy = true;
  const fire = !quick && !rec && (cfg.flash === 'on' || cfg.flash === 'auto' && dark()), rear = fire && !front() && hasTorch();
  let ok = false;
  try {
    if (fire && front()) { $('flashScreen').hidden = false; await wait(420); }
    if (rear) { await setTorch(true).catch(() => {}); await wait(420); } // let the exposure settle
    if (!v.videoWidth) throw 0;
    const c = snap(1e5, true); $('flashScreen').hidden = true; shutterFx(c, quick);
    if (rear) setTorch(false).catch(() => {});
    await wait(quick ? 0 : 60); // let the blackout reach the screen before the heavy work
    tint(c, steps()); const more = { thumb: shrink(c, 360), w: c.width, h: c.height }, blob = await toJpeg(c); c.width = c.height = 0;
    if (GL && !rec) GL.c.width = GL.c.height = 1;
    await addShot(blob, 'jpg', more); ok = true;
  } catch { if (rear) setTorch(false).catch(() => {}); say('That photo failed. Try again.'); }
  finally { $('flashScreen').hidden = true; busy = false; }
  return ok;
}
const mmss = s => `${s / 60 | 0}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
// Video is recorded from a canvas, not the camera, so the camera can change mid-recording
function record() {
  const c = el('canvas'); if (!c.captureStream || !window.MediaRecorder) return say('This browser cannot record video.');
  [c.width, c.height] = size(1920); c.id = 'rec'; $('frame').prepend(c);
  const ctx = c.getContext('2d', { alpha: false }), parts = []; draw(ctx, c.width, c.height); tint(c, steps()); const th = shrink(c, 360);
  let raf, last = 0, r, out, done = 0, from = performance.now();
  const secs = () => (done + (from ? performance.now() - from : 0)) / 1000;
  const loop = t => {
    raf = requestAnimationFrame(loop); if (t - last < 30 || !from) return; last = t;
    if (v.videoWidth && v.readyState > 1) { draw(ctx, c.width, c.height); tint(c, steps()); } else ctx.drawImage(c, 0, 0); // hold the last frame while flipping
    $('clock').textContent = mmss(secs());
  };
  const type = ['video/mp4', 'video/webm'].find(x => MediaRecorder.isTypeSupported(x));
  const clean = () => { cancelAnimationFrame(raf); out?.getVideoTracks().forEach(t => t.stop()); c.remove(); rec = null; paint(); light(); };
  try {
    out = c.captureStream(30); if (mic?.readyState === 'live') out.addTrack(mic);
    r = new MediaRecorder(out, { ...(type && { mimeType: type }), videoBitsPerSecond: 12e6 });
    r.ondataavailable = e => e.data.size && parts.push(e.data);
    r.onpause = () => { done += performance.now() - from; from = 0; paint(); }; r.onresume = () => { from = performance.now(); paint(); };
    r.onstop = () => {
      const dur = secs(), w = c.width, h = c.height, mt = (r.mimeType || type || 'video/mp4').split(';')[0]; clean();
      if (parts.length) addShot(new Blob(parts, { type: mt }), mt.includes('mp4') ? 'mp4' : 'webm', { thumb: th, w, h, dur }); else say('Nothing was recorded.');
    };
    r.start(1000);
  } catch { clean(); return say('Recording would not start.'); }
  rec = r; raf = requestAnimationFrame(loop); $('clock').textContent = '0:00'; paint(); light();
}
$('pause').onclick = () => { if (rec?.state === 'recording') rec.pause(); else if (rec?.state === 'paused') rec.resume(); };
$('still').onclick = () => photo();
async function shoot() {
  openTray(''); hideSun();
  if (counting) { counting = 0; return; }
  if (rec) return rec.state !== 'inactive' && rec.stop();
  if (!v.videoWidth || flip.busy) return say('Camera is still starting.');
  if (cfg.timer) {
    const me = counting = Date.now(), C = $('count'); C.hidden = false;
    for (let n = cfg.timer; n && counting === me; n--) { C.textContent = n; C.animate([{ transform: 'scale(1.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: .25 }, { transform: 'scale(.8)', opacity: .2 }], { duration: 1000, easing: 'ease-out' }); for (let i = 0; i < 10 && counting === me; i++) await wait(100); }
    const go = counting === me; C.hidden = true; if (go) counting = 0; if (!go || document.hidden || !v.videoWidth) return;
  }
  mode === 'photo' ? photo() : record();
}
// Hold the shutter for a burst
let holdT = 0, burst = false, held = false;
$('shut').onpointerdown = () => { held = true; burst = false; if (mode !== 'photo' || counting) return; clearTimeout(holdT); holdT = setTimeout(async () => { if (!held || busy || flip.busy) return; burst = true; openTray(''); let n = 0; while (held && !document.hidden && n < 50 && await photo(true)) say(String(++n), 1200); }, 420); };
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { held = false; clearTimeout(holdT); });
$('shut').onclick = () => { if (burst) { burst = false; return; } shoot(); };
$('flip').onclick = flip;
async function setMode(m) { if (rec || busy || counting || m === mode) return; mode = m; openTray(''); if (m === 'photo') stopMic(); paint(); await start(); }
$('mPhoto').onclick = () => setMode('photo'); $('mVideo').onclick = () => setMode('video');

// ---- lifecycle. iOS pauses the camera itself in the background; keeping the session avoids a new permission request
document.addEventListener('visibilitychange', () => {
  if (!started) return;
  if (document.hidden) { counting = 0; held = false; if (rec && rec.state !== 'inactive') rec.stop(); light(true); if (!iOS) { run++; stopStream(); stopMic(); } }
  else if ($('lib').hidden) { if (track()?.readyState === 'live') { v.play().catch(() => {}); light(); } else start(); }
});
$('go').onclick = () => start();
const installed = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
$('hint').textContent = installed ? 'Tap to start.' : 'In Safari, tap Share, then Add to Home Screen.';
paint(); drawRoll();
