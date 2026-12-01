// Draws the wireframe world with plain WebGL lines: one long landscape, one object per slide.
import { DEFAULT_STATION, STATIONS } from './stations.js';

const SPACING = 17; // distance between two objects
const STACKED = '(max-width: 860px) and (orientation: portrait)'; // same as in styles/showcase.css
const TRAVEL_S = 1.5;
const FLOATS = 8; // position 3, segment middle 3, seed, accent

const VERT = `
attribute vec3 aPos; attribute vec3 aMid; attribute float aSeed; attribute float aAccent;
uniform mat4 uProj; uniform vec3 uCam; uniform vec2 uOffset; uniform float uX, uYaw, uReveal, uTime, uFade;
varying float vAlpha; varying float vAccent;
void main() {
  float r = smoothstep(aSeed * 0.55, aSeed * 0.55 + 0.45, uReveal);
  // Before it is revealed, a segment is a loose particle around the object.
  vec3 drift = vec3(sin(aSeed * 91.7), sin(aSeed * 57.3) * 0.6 + 0.4, sin(aSeed * 23.1)) * (3.0 + 3.0 * fract(aSeed * 13.0));
  drift += 0.25 * vec3(sin(uTime + aSeed * 40.0), cos(uTime * 0.8 + aSeed * 30.0), 0.0);
  vec3 p = mix(aMid + drift + (aPos - aMid) * 0.12, aPos, r);
  float c = cos(uYaw), s = sin(uYaw);
  p = vec3(p.x * c + p.z * s + uX, p.y, p.z * c - p.x * s);
  vec3 v = p - uCam;
  float dist = length(v);
  gl_Position = uProj * vec4(v, 1.0);
  gl_Position.xy += uOffset * gl_Position.w;
  vAlpha = uFade * mix(0.5, 1.0, r) * exp(-max(dist - uCam.z, 0.0) * 0.075);
  vAccent = aAccent;
}`;

const FRAG = `
precision mediump float;
uniform vec3 uLine, uAccent; uniform float uStrength;
varying float vAlpha; varying float vAccent;
void main() {
  float a = vAlpha * mix(0.85, 1.0, vAccent) * uStrength;
  gl_FragColor = vec4(mix(uLine, uAccent, vAccent) * a, a);
}`;

// Repeatable pseudo-random numbers, so the landscape is the same on every visit.
function random(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
}

function toBuffer(segs, seed) {
  const rnd = random(seed);
  const out = new Float32Array(segs.length * 2 * FLOATS);
  segs.forEach(([ax, ay, az, bx, by, bz, accent], i) => {
    const mid = [(ax + bx) / 2, (ay + by) / 2, (az + bz) / 2];
    const s = rnd();
    out.set([ax, ay, az, ...mid, s, accent, bx, by, bz, ...mid, s, accent], i * 2 * FLOATS);
  });
  return out;
}

/** Ground grid and the hills behind it. */
function landscape(count) {
  const segs = [];
  const x0 = -34, x1 = (count - 1) * SPACING + 34, step = 2;
  for (let x = x0; x <= x1; x += step) for (let z = -22; z < 8; z += step) segs.push([x, 0, z, x, 0, z + step, 0]);
  for (let z = -22; z <= 8; z += step) for (let x = x0; x < x1; x += step) segs.push([x, 0, z, x + step, 0, z, 0]);
  const height = (x, row) => {
    const n = Math.sin(x * 0.21 + row) * 1.1 + Math.sin(x * 0.47 + row * 2.3) * 0.6 + Math.sin(x * 1.3 + row * 5) * 0.2;
    return Math.max(0, n + 0.5) * (0.4 + row * 0.32);
  };
  const point = (x, row) => [x, height(x, row), -16 - row * 1.5];
  for (let row = 0; row < 7; row++) for (let x = x0; x < x1; x += 0.8) {
    segs.push([...point(x, row), ...point(x + 0.8, row), 0]);
    if (row) segs.push([...point(x, row - 1), ...point(x, row), 0]);
  }
  return segs;
}

function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) / (near - far), -1, 0, 0, (2 * far * near) / (near - far), 0]);
}

function cssColor(name) {
  const probe = document.createElement('canvas').getContext('2d');
  probe.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const hex = probe.fillStyle; // always '#rrggbb' for opaque colors
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
}

const ease = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clamp01 = t => Math.min(1, Math.max(0, t));

/** Returns { go(index), dissolve(), destroy() }, or null when WebGL is not available. */
export function createScene(canvas, ids, { reducedMotion = false } = {}) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true });
  if (!gl) return null;

  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(([type, src]) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  });
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // All geometry in one buffer, drawn in ranges.
  const parts = [toBuffer(landscape(ids.length), 7), ...ids.map((id, i) => toBuffer(STATIONS[id] || DEFAULT_STATION, 100 + i * 31))];
  const all = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  const ranges = [];
  parts.reduce((at, p) => {
    all.set(p, at);
    ranges.push([at / FLOATS, p.length / FLOATS]);
    return at + p.length;
  }, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, all, gl.STATIC_DRAW);
  [['aPos', 3, 0], ['aMid', 3, 3], ['aSeed', 1, 6], ['aAccent', 1, 7]].forEach(([name, size, at]) => {
    const loc = gl.getAttribLocation(program, name);
    if (loc < 0) return;
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, size, gl.FLOAT, false, FLOATS * 4, at * 4);
  });
  const U = Object.fromEntries(['uProj', 'uCam', 'uOffset', 'uX', 'uYaw', 'uReveal', 'uTime', 'uFade', 'uLine', 'uAccent', 'uStrength'].map(n => [n, gl.getUniformLocation(program, n)]));
  const minmax = gl.getExtension('EXT_blend_minmax');
  gl.enable(gl.BLEND);
  gl.clearColor(0, 0, 0, 0);

  let current = 0;
  let dissolving = false;
  let fromX = 0, camX = 0, startedAt = -1;
  const reveal = ids.map(() => (reducedMotion ? 1 : 0));
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let offset = [0, 0], camZ = 10;
  let visible = true, frame = 0, last = 0;

  const applyColors = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    gl.uniform3fv(U.uLine, cssColor('--wire'));
    gl.uniform3fv(U.uAccent, cssColor('--wire-accent'));
    gl.uniform1f(U.uStrength, dark ? 1 : 0.85);
    // On dark the brightest line wins, so dense areas don't wash out and the accent keeps its color.
    gl.blendEquation(dark && minmax ? minmax.MAX_EXT : gl.FUNC_ADD);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniformMatrix4fv(U.uProj, false, perspective(0.72, w / h, 0.1, 120));
    // The object sits beside the text on wide screens and above it on narrow ones.
    const wide = !window.matchMedia(STACKED).matches;
    offset = wide ? [-0.44, -0.04] : [0, 0.46];
    camZ = wide ? 10 : Math.max(13, 13 * (0.95 / Math.max(w / h, 0.5)) ** 0.9);
  };

  const draw = now => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const t = now / 1000;
    const target = current * SPACING;
    if (reducedMotion) camX = target;
    else {
      if (startedAt < 0) startedAt = t;
      camX = fromX + (target - fromX) * ease(clamp01((t - startedAt) / TRAVEL_S));
      reveal.forEach((r, i) => { reveal[i] = clamp01(r + (i === current && !dissolving ? dt / 1.6 : -dt / (dissolving ? 0.6 : 1.1))); });
      pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 3);
      pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 3);
    }
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform3f(U.uCam, camX + pointer.sx * 0.7, 2.1 - pointer.sy * 0.4, camZ);
    gl.uniform2fv(U.uOffset, offset);
    gl.uniform1f(U.uTime, reducedMotion ? 0 : t);

    gl.uniform1f(U.uX, 0);
    gl.uniform1f(U.uYaw, 0);
    gl.uniform1f(U.uReveal, 1);
    gl.uniform1f(U.uFade, 0.55);
    gl.drawArrays(gl.LINES, ...ranges[0]);

    gl.uniform1f(U.uFade, 1);
    ids.forEach((id, i) => {
      if (Math.abs(i * SPACING - camX) > SPACING * 1.6) return;
      gl.uniform1f(U.uX, i * SPACING);
      gl.uniform1f(U.uYaw, 0.42 + (reducedMotion ? 0 : Math.sin(t * 0.35 + i) * 0.14) + pointer.sx * 0.2);
      gl.uniform1f(U.uReveal, reveal[i]);
      gl.drawArrays(gl.LINES, ...ranges[i + 1]);
    });
  };

  const loop = now => {
    draw(now);
    frame = requestAnimationFrame(loop);
  };
  const refresh = () => {
    cancelAnimationFrame(frame);
    if (reducedMotion) frame = requestAnimationFrame(draw);
    else if (visible) frame = requestAnimationFrame(loop);
  };

  const onPointer = e => {
    if (e.pointerType === 'touch') return;
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  };
  const onLost = e => { e.preventDefault(); cancelAnimationFrame(frame); visible = false; };
  const sizeObserver = new ResizeObserver(() => { resize(); refresh(); });
  const themeObserver = new MutationObserver(() => { applyColors(); refresh(); });
  const viewObserver = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); });
  sizeObserver.observe(canvas);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  viewObserver.observe(canvas);
  if (!reducedMotion) window.addEventListener('pointermove', onPointer, { passive: true });
  canvas.addEventListener('webglcontextlost', onLost);

  resize();
  applyColors();
  refresh();

  return {
    go(index) {
      if (index === current) return;
      fromX = camX;
      startedAt = -1;
      current = index;
      refresh();
    },
    dissolve() { dissolving = true; },
    destroy() {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      themeObserver.disconnect();
      viewObserver.disconnect();
      window.removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('webglcontextlost', onLost);
    },
  };
}
