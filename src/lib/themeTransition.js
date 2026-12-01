// The pixel curtain between the professional and the pixel theme. Switching themes is a full page load, so it has
// two halves: closeCurtain() on the old page and openCurtain() on the new one. In between, index.html shows the
// same picture (flat paper color and a smiley) while the new page loads.
const BLOCK = 40;
const CLOSE_MS = 1000;
const OPEN_MS = 900;
const MAX_FRAME_MS = 34;
const SETTLE_MS = 2000; // longest wait for the new page to finish starting up
const FLASH = 0.12; // how long a block shows its bright color, as a share of the whole
const COLORS = ['#1d4ed8', '#2563eb', '#15803d', '#dc2626', '#b45309'];
const PAPER = { light: '#f4f1ea', dark: '#111214' };
const INK = { light: '#141414', dark: '#e8e5dd' };
const SMILEY_PX = 96;
const SMILEY = new Path2D('M3 0h6v1H3zM3 11h6v1H3zM0 3h1v6H0zM11 3h1v6h-1zM1 2h1v1H1zM2 1h1v1H2zM9 1h1v1H9zM10 2h1v1h-1zM1 9h1v1H1zM2 10h1v1H2zM9 10h1v1H9zM10 9h1v1h-1zM4 4h1v2H4zM7 4h1v2H7zM3 7h1v1H3zM8 7h1v1H8zM4 8h4v1H4z');

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The mode the pixel theme will start in (same rule as index.html). */
function pixelMode() {
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* storage blocked */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function createCurtain(mode) {
  const canvas = document.createElement('canvas');
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:2147483647';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  // Blocks go from the middle outwards, with some disorder.
  const blocks = [];
  const reach = Math.hypot(w, h) / 2;
  for (let y = 0; y < h; y += BLOCK) for (let x = 0; x < w; x += BLOCK) {
    const far = Math.hypot(x + BLOCK / 2 - w / 2, y + BLOCK / 2 - h / 2) / reach;
    blocks.push({ x, y, at: (far * 0.65 + Math.random() * 0.35) * (1 - FLASH), color: COLORS[Math.floor(Math.random() * COLORS.length)] });
  }

  const smiley = () => {
    ctx.save();
    ctx.translate((w - SMILEY_PX) / 2, (h - SMILEY_PX) / 2);
    ctx.scale(SMILEY_PX / 12, SMILEY_PX / 12);
    ctx.fillStyle = INK[mode];
    ctx.fill(SMILEY);
    ctx.restore();
  };

  /** progress 0 = nothing covered, 1 = all covered (closing); the other way round when opening. */
  const draw = (progress, closing) => {
    ctx.clearRect(0, 0, w, h);
    blocks.forEach(b => {
      const flash = progress >= b.at && progress < b.at + FLASH;
      const settled = closing ? progress >= b.at + FLASH : progress < b.at;
      if (!flash && !settled) return;
      ctx.fillStyle = flash ? b.color : PAPER[mode];
      ctx.fillRect(b.x, b.y, BLOCK, BLOCK);
    });
    if (closing ? progress > 0.45 : progress < 0.12) smiley();
  };
  return { canvas, draw };
}

/** Runs step(0…1). A slow frame makes it take longer instead of skipping ahead. */
function animate(ms, step) {
  return new Promise(resolve => {
    let elapsed = 0;
    let last = performance.now();
    const frame = now => {
      elapsed += Math.min(MAX_FRAME_MS, Math.max(0, now - last));
      last = now;
      const t = Math.min(1, elapsed / ms);
      step(t);
      if (t < 1) requestAnimationFrame(frame); else resolve();
    };
    requestAnimationFrame(frame);
  });
}

/** Resolves when the browser is no longer busy, or after SETTLE_MS. */
const settled = () => new Promise(resolve => {
  if ('requestIdleCallback' in window) window.requestIdleCallback(() => resolve(), { timeout: SETTLE_MS });
  else setTimeout(resolve, 400); // Safari
});

/** Covers the page with pixel blocks. Resolves when it is fully covered. */
export async function closeCurtain() {
  if (reducedMotion()) return;
  try { sessionStorage.setItem('theme:arriving', '1'); } catch { /* the new page just opens without the curtain */ }
  const { canvas, draw } = createCurtain(pixelMode());
  document.body.appendChild(canvas);
  // Coming back with the Back button can restore this page as it was left.
  window.addEventListener('pageshow', e => { if (e.persisted) canvas.remove(); }, { once: true });
  await animate(CLOSE_MS, t => draw(t, true));
}

/** Opens the curtain on the pixel theme, once its first screen has been painted. */
export async function openCurtain() {
  const root = document.documentElement;
  const { canvas, draw } = createCurtain(root.dataset.theme === 'dark' ? 'dark' : 'light');
  draw(0, false);
  document.body.appendChild(canvas);
  delete root.dataset.arriving;
  if (!reducedMotion()) {
    await settled();
    await animate(OPEN_MS, t => draw(t, false));
  }
  canvas.remove();
}
