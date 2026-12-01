// One wireframe object per slide, standing on the ground (y = 0) and about 4 units tall.
import { Wire } from './geometry.js';

const build = fn => { const w = new Wire(); fn(w); return w.segs; };

const laptop = build(w => {
  w.box([0, 0.12, 0.6], [4.6, 0.2, 3], 1);
  for (let r = 0; r < 5; r++) for (let k = 0; k < 13; k++) w.box([-1.98 + k * 0.33, 0.26, -0.45 + r * 0.33], [0.26, 0.06, 0.26]);
  w.path([[-0.6, 0.23, 1.35], [0.6, 0.23, 1.35], [0.6, 0.23, 1.95], [-0.6, 0.23, 1.95]], true);
  w.box([0, 1.75, -1], [4.6, 3, 0.14], 1);
  w.rect([0, 1.75, -0.92], [4.3, 2.7]);
  w.hot(h => {
    // Code on the screen: indented lines of different length.
    [[0, 1.5], [0.35, 2.1], [0.7, 1.4], [0.7, 2.2], [0.35, 0.9], [0.35, 1.8], [0.7, 1.1], [0, 0.6]].forEach(([x, len], i) => {
      const y = 2.75 - i * 0.28;
      h.rect([-1.75 + x + len / 2, y, -0.9], [len, 0.1]);
    });
    h.path([[1.2, 1.35, -0.9], [0.85, 1.05, -0.9], [1.2, 0.75, -0.9]]);
    h.path([[1.55, 1.35, -0.9], [1.9, 1.05, -0.9], [1.55, 0.75, -0.9]]);
  });
});

// Askademic: a consultation calendar with the approved slots lit, and a clock.
const calendar = build(w => {
  w.box([0, 2.15, 0], [4.4, 3.5, 0.3], 1);
  w.rect([0, 3.55, 0.17], [4.2, 0.5]);
  [-1.3, 0, 1.3].forEach(x => w.ring([x, 3.95, 0], 0.22, { axis: 'x', n: 16 }));
  w.box([-1.6, 0.2, 0], [0.2, 0.4, 1.4]).box([1.6, 0.2, 0], [0.2, 0.4, 1.4]);
  const slots = new Set(['1,0', '3,1', '4,1', '2,2', '5,3']);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) {
    const at = [-1.8 + c * 0.6, 2.9 - r * 0.68, 0.17];
    w.rect(at, [0.5, 0.56]);
    if (slots.has(`${c},${r}`)) w.hot(h => h.box([at[0], at[1], 0.3], [0.46, 0.52, 0.22], 2).path([[at[0] - 0.12, at[1], 0.42], [at[0] - 0.03, at[1] - 0.1, 0.42], [at[0] + 0.14, at[1] + 0.12, 0.42]]));
  }
  w.lathe([2.5, 0, 0.9], [[0, 0.6], [0.12, 0.6], [0.14, 0.1], [0.7, 0.1]], 12);
  w.ring([2.5, 1.35, 0.9], 0.66, { axis: 'z' }).ring([2.5, 1.35, 0.75], 0.66, { axis: 'z' });
  w.hot(h => h.path([[2.5, 1.8, 0.92], [2.5, 1.35, 0.92], [2.82, 1.2, 0.92]]));
});

// GC-Assist: the assistant robot.
const robot = build(w => {
  w.ball([0, 3, 0], [1.35, 1.05, 1.1], 22);
  w.ball([0, 1.15, 0], [0.85, 0.95, 0.7], 16);
  w.lathe([0, 1.95, 0], [[0, 0.35], [0.2, 0.35]], 12);
  [-1, 1].forEach(s => {
    w.lathe([s * 1.25, 3.1, 0], [[0, 0.16], [0.7, 0.07]], 10).ball([s * 1.25, 3.95, 0], [0.16, 0.16, 0.16], 10);
    w.path([[s * 0.75, 1.6, 0], [s * 1.35, 1.2, 0.2], [s * 1.5, s > 0 ? 2 : 0.5, 0.4]]);
    w.ball([s * 1.5, s > 0 ? 2.1 : 0.4, 0.4], [0.22, 0.22, 0.22], 10);
    w.lathe([s * 0.4, 0, 0], [[0, 0.32], [0.15, 0.3], [0.45, 0.18]], 12);
  });
  w.hot(h => {
    h.path([[-0.9, 3.4, 0.85], [0.9, 3.4, 0.85], [1.05, 3, 0.95], [0.8, 2.6, 0.9], [-0.8, 2.6, 0.9], [-1.05, 3, 0.95]], true);
    [-0.42, 0.42].forEach(x => { h.ring([x, 3.1, 1.08], 0.18, { axis: 'z', n: 18 }).ring([x, 3.1, 1.08], 0.09, { axis: 'z', n: 12 }); });
    h.ring([0, 2.92, 1.08], 0.22, { axis: 'z', n: 12, from: Math.PI * 1.15, to: Math.PI * 1.85 });
  });
});

// JALgorithm: a salon chair, and the chat that books it.
const salon = build(w => {
  w.lathe([-0.5, 0, 0], [[0, 1], [0.1, 0.95], [0.16, 0.18], [1, 0.18]], 20);
  w.box([-0.5, 1.15, 0], [1.9, 0.3, 1.8], 4);
  w.box([-0.5, 2.25, -0.85], [1.8, 1.9, 0.25], 4);
  w.box([-0.5, 3.4, -0.85], [0.9, 0.4, 0.25], 2);
  [-1.6, 0.6].forEach(x => w.box([x, 1.65, 0], [0.18, 0.14, 1.5], 2).line([x, 1.6, 0.6], [x, 1.1, 0.6]).line([x, 1.6, -0.6], [x, 1.1, -0.6]));
  w.box([-0.5, 0.35, 1.3], [1.2, 0.08, 0.4], 2);
  w.hot(h => {
    h.bubble([1.75, 3.1, 0.3], [2, 0.95]);
    [-0.45, 0, 0.45].forEach(x => h.ring([1.75 + x, 3.1, 0.42], 0.1, { axis: 'z', n: 12 }));
  });
  w.bubble([2.1, 1.75, 0.1], [1.5, 0.75]);
  w.line([1.6, 1.85, 0.22], [2.6, 1.85, 0.22]).line([1.6, 1.65, 0.22], [2.3, 1.65, 0.22]);
});

// jv-ytdlp: a desktop monitor downloading a video.
const monitor = build(w => {
  w.box([0, 2.4, 0], [4.8, 2.9, 0.3], 1).rect([0, 2.4, 0.16], [4.5, 2.6]);
  w.lathe([0, 0, -0.1], [[0, 1.1], [0.08, 1.05], [0.12, 0.2], [0.95, 0.16]], 18);
  w.rect([0, 2.7, 0.18], [4.1, 1.7]);
  w.extrude([[-1.4, 3.15], [-1.4, 2.25], [-0.65, 2.7]], 0.25, 0.12);
  w.rect([0, 1.45, 0.18], [4.1, 0.2]);
  for (let i = 0; i < 12; i++) w.line([-2.05 + i * 0.373, 1.35, 0.18], [-2.05 + i * 0.373, 1.55, 0.18]);
  w.hot(h => {
    h.extrude([[0.75, 3.4], [1.25, 3.4], [1.25, 2.75], [1.6, 2.75], [1, 2.1], [0.4, 2.75], [0.75, 2.75]], 0.4, 0.35);
    h.box([-0.65, 1.45, 0.24], [2.8, 0.2, 0.1], 1);
  });
});

// TwitchChat Sim: a streamer's microphone in a stream of chat messages.
const mic = build(w => {
  w.lathe([-0.7, 0, 0], [[0, 1], [0.12, 0.95], [0.18, 0.12], [1.3, 0.12]], 20);
  w.lathe([-0.7, 1.3, 0], [[0, 0.35], [0.3, 0.6], [1.2, 0.62], [1.9, 0.6], [2.25, 0.4], [2.4, 0.05]], 22);
  for (let i = 1; i < 10; i++) w.ring([-0.7, 2.4 + i * 0.1, 0], 0.62, { n: 28 });
  w.ring([-0.7, 2.2, 0], 1, { axis: 'z', n: 24, from: Math.PI, to: Math.PI * 2 });
  [[1.7, 0.7, 2], [2, 1.6, 1.4], [1.6, 2.5, 2.1], [2.1, 3.4, 1.5]].forEach(([x, y, len], i) => {
    const draw = t => t.box([x, y, 0.3], [len, 0.55, 0.14], 1).box([x - len / 2 + 0.3, y, 0.42], [0.28, 0.28, 0.06]).line([x - len / 2 + 0.6, y, 0.4], [x + len / 2 - 0.2, y, 0.4]);
    if (i === 2) w.hot(draw); else draw(w);
  });
});

// State and Effect: stacked retro windows, re-rendering.
const windows = build(w => {
  const win = (t, [x, y, z], [wd, ht]) => {
    t.box([x, y, z], [wd, ht, 0.12], 1);
    t.line([x - wd / 2, y + ht / 2 - 0.35, z + 0.07], [x + wd / 2, y + ht / 2 - 0.35, z + 0.07]);
    [0.2, 0.48, 0.76].forEach(o => t.rect([x + wd / 2 - o, y + ht / 2 - 0.18, z + 0.07], [0.18, 0.18]));
  };
  win(w, [-0.9, 2.6, -1.3], [3.2, 2.4]);
  win(w, [0.2, 2.1, -0.4], [3.4, 2.5]);
  win(w, [1.1, 1.7, 0.6], [3.2, 2.4]);
  for (let i = 0; i < 4; i++) w.line([-0.2, 2.35 - i * 0.3, 0.67], [0.35 + (i % 2) * 0.25, 2.35 - i * 0.3, 0.67]);
  w.hot(h => {
    h.ring([1.6, 1.6, 0.72], 0.62, { axis: 'z', from: 0.5, to: Math.PI * 2 - 0.2 }).ring([1.6, 1.6, 0.72], 0.5, { axis: 'z', from: 0.5, to: Math.PI * 2 - 0.2 });
    h.path([[2.0, 1.3, 0.72], [2.2, 1.55, 0.72], [2.42, 1.28, 0.72]]);
  });
});

export const STATIONS = {
  intro: laptop,
  askademic: calendar,
  'gc-assist': robot,
  jalgorithm: salon,
  'jv-ytdlp': monitor,
  'twitchchat-sim': mic,
  'state-and-effect': windows,
};
/** Used by a new project until it gets its own object. */
export const DEFAULT_STATION = windows;
