'use strict';
// Colour looks. Each is a list of CSS filter steps: the live picture uses them as CSS, and saved
// photos and videos use the same maths through WebGL, because Safari canvases lack filters.
const LOOKS = {
  none: ['Natural', []], vivid: ['Vivid', [['saturate', 1.45], ['contrast', 1.08]]], warm: ['Warm', [['sepia', .28], ['saturate', 1.35]]],
  film: ['Film', [['sepia', .18], ['contrast', 1.14], ['saturate', 1.15]]], fade: ['Fade', [['contrast', .84], ['brightness', 1.1], ['saturate', .8]]],
  mono: ['Mono', [['grayscale', 1]]], noir: ['Noir', [['grayscale', 1], ['contrast', 1.45], ['brightness', .95]]]
};
const cssOf = steps => steps.map(([f, x]) => `${f}(${x})`).join(' ') || 'none';
function matrixOf(steps) {
  const one = ([f, x]) => {
    const d = (r, g, b, o = 0) => [[r, 0, 0, 0, g, 0, 0, 0, b], [o, o, o]], mix = (a, t) => [[1, 0, 0, 0, 1, 0, 0, 0, 1].map((i, n) => i + (t[n] - i) * a), [0, 0, 0]];
    const grey = [.2126, .7152, .0722, .2126, .7152, .0722, .2126, .7152, .0722];
    return { brightness: () => d(x, x, x), contrast: () => d(x, x, x, .5 - .5 * x), saturate: () => mix(1 - x, grey), grayscale: () => mix(x, grey),
      sepia: () => mix(x, [.393, .769, .189, .349, .686, .168, .272, .534, .131]), warmth: () => d(1 + .22 * x, 1 + .03 * x, 1 - .22 * x) }[f]();
  };
  return steps.length ? steps.map(one).reduce(([pm, po], [m, o]) => {
    const r = [], q = [];
    for (let i = 0; i < 3; i++) { for (let j = 0; j < 3; j++) r.push(m[i * 3] * pm[j] + m[i * 3 + 1] * pm[3 + j] + m[i * 3 + 2] * pm[6 + j]); q.push(m[i * 3] * po[0] + m[i * 3 + 1] * po[1] + m[i * 3 + 2] * po[2] + o[i]); }
    return [r, q];
  }) : null;
}
let GL = null;
function glSetup() {
  const c = document.createElement('canvas'), g = c.getContext('webgl', { alpha: false, antialias: false }); if (!g) return null;
  const p = g.createProgram();
  for (const [t, s] of [[g.VERTEX_SHADER, 'attribute vec2 p;varying highp vec2 u;void main(){u=p*.5+.5;gl_Position=vec4(p,0.,1.);}'], [g.FRAGMENT_SHADER, 'precision highp float;varying highp vec2 u;uniform sampler2D t;uniform mat3 m;uniform vec3 o;void main(){gl_FragColor=vec4(clamp(m*texture2D(t,u).rgb+o,0.,1.),1.);}']]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); g.attachShader(p, h); }
  g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
  g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  const a = g.getAttribLocation(p, 'p'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true);
  for (const k of ['WRAP_S', 'WRAP_T']) g.texParameteri(g.TEXTURE_2D, g['TEXTURE_' + k], g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
  return { c, g, m: g.getUniformLocation(p, 'm'), o: g.getUniformLocation(p, 'o'), max: g.getParameter(g.MAX_TEXTURE_SIZE) };
}
// Recolours a 2D canvas in place
function tint(c, steps) {
  const mx = matrixOf(steps); if (!mx) return c;
  const [m, o] = mx, x = c.getContext('2d'); if (GL?.g.isContextLost()) GL = null; GL ||= glSetup();
  if (GL && Math.max(c.width, c.height) <= GL.max) {
    const g = GL.g; if (GL.c.width !== c.width || GL.c.height !== c.height) { GL.c.width = c.width; GL.c.height = c.height; }
    if (g.drawingBufferWidth === c.width && g.drawingBufferHeight === c.height) {
      g.viewport(0, 0, c.width, c.height); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, c);
      g.uniformMatrix3fv(GL.m, false, [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]]); g.uniform3fv(GL.o, o); g.drawArrays(g.TRIANGLES, 0, 3);
      x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(GL.c, 0, 0); x.restore(); return c; // the editor leaves its canvas turned and scaled
    }
  }
  const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; for (let k = 0; k < 3; k++) d[i + k] = m[k * 3] * r + m[k * 3 + 1] * g + m[k * 3 + 2] * b + o[k] * 255; }
  x.putImageData(im, 0, 0); return c;
}
