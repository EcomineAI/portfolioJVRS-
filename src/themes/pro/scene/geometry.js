// Builds wireframes as line segments: [x1, y1, z1, x2, y2, z2, accent].
const TAU = Math.PI * 2;

export class Wire {
  constructor() { this.segs = []; this.accent = 0; }

  /** Everything drawn inside `fn` uses the accent color. */
  hot(fn) { this.accent = 1; fn(this); this.accent = 0; return this; }

  line(a, b) { this.segs.push([...a, ...b, this.accent]); return this; }

  path(points, closed = false) {
    for (let i = 1; i < points.length; i++) this.line(points[i - 1], points[i]);
    if (closed) this.line(points[points.length - 1], points[0]);
    return this;
  }

  /** Box centred on (x, y, z); n splits each face into a grid. */
  box([x, y, z], [w, h, d], n = 1) {
    const at = (i, j, k) => [x + (i - 0.5) * w, y + (j - 0.5) * h, z + (k - 0.5) * d];
    for (let s = 0; s <= n; s++) {
      const t = s / n;
      this.path([at(t, 0, 0), at(t, 1, 0), at(t, 1, 1), at(t, 0, 1)], true);
      this.path([at(0, t, 0), at(1, t, 0), at(1, t, 1), at(0, t, 1)], true);
      this.path([at(0, 0, t), at(1, 0, t), at(1, 1, t), at(0, 1, t)], true);
    }
    return this;
  }

  /** Flat rectangle facing the camera. */
  rect([x, y, z], [w, h]) {
    return this.path([[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]], true);
  }

  /** Circle (or arc) around an axis. */
  ring([x, y, z], r, { axis = 'y', n = 32, from = 0, to = TAU } = {}) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = from + ((to - from) * i) / n;
      const c = Math.cos(a) * r;
      const s = Math.sin(a) * r;
      pts.push(axis === 'y' ? [x + c, y, z + s] : axis === 'z' ? [x + c, y + s, z] : [x, y + c, z + s]);
    }
    return this.path(pts);
  }

  /** Vertical stack of rings [[y, r], …] joined by ribs (cylinders, cones, vases). */
  lathe([x, y, z], profile, n = 24) {
    profile.forEach(([py, r]) => this.ring([x, y + py, z], r, { n }));
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n;
      this.path(profile.map(([py, r]) => [x + Math.cos(a) * r, y + py, z + Math.sin(a) * r]));
    }
    return this;
  }

  /** Ellipsoid. */
  ball([x, y, z], [rx, ry, rz], n = 20) {
    for (let i = 1; i < n / 2; i++) {
      const p = (Math.PI * i) / (n / 2);
      const pts = [];
      for (let j = 0; j <= n; j++) {
        const a = (TAU * j) / n;
        pts.push([x + Math.sin(p) * Math.cos(a) * rx, y + Math.cos(p) * ry, z + Math.sin(p) * Math.sin(a) * rz]);
      }
      this.path(pts);
    }
    for (let j = 0; j < n; j++) {
      const a = (TAU * j) / n;
      const pts = [];
      for (let i = 0; i <= n / 2; i++) {
        const p = (Math.PI * i) / (n / 2);
        pts.push([x + Math.sin(p) * Math.cos(a) * rx, y + Math.cos(p) * ry, z + Math.sin(p) * Math.sin(a) * rz]);
      }
      this.path(pts);
    }
    return this;
  }

  /** An outline [[x, y], …] given thickness along z. */
  extrude(points, z, depth) {
    const front = points.map(([x, y]) => [x, y, z + depth / 2]);
    const back = points.map(([x, y]) => [x, y, z - depth / 2]);
    this.path(front, true).path(back, true);
    front.forEach((p, i) => this.line(p, back[i]));
    return this;
  }

  /** Speech bubble with its tail at the bottom left. */
  bubble([x, y, z], [w, h], depth = 0.2) {
    const l = x - w / 2, r = x + w / 2, b = y - h / 2, t = y + h / 2, c = Math.min(w, h) * 0.2;
    return this.extrude([[l + c, t], [r - c, t], [r, t - c], [r, b + c], [r - c, b], [l + w * 0.42, b], [l + w * 0.16, b - h * 0.32], [l + w * 0.2, b], [l + c, b], [l, b + c], [l, t - c]], z, depth);
  }
}
