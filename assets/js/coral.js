// Turing coral for the home page hero.
//
// A Gray-Scott reaction-diffusion simulation drawn as square cells snapped to the
// page's 64px background grid. It grows while the hero is on screen, then slows,
// dims and freezes as you scroll away. With prefers-reduced-motion it renders one
// grown, still frame.
//
// Markup it expects:
//   <div class="page" data-coral-root>        page wrapper (position: relative)
//     <canvas id="coral" aria-hidden="true">  overlay canvas
//     <section data-coral-hero>               the hero section
//       <div data-coral-region>               the box the coral grows in
(function () {
  const root = document.querySelector('[data-coral-root]');
  const cv = document.getElementById('coral');
  const hero = document.querySelector('[data-coral-hero]');
  const region = document.querySelector('[data-coral-region]');
  if (!root || !cv || !hero || !region || !cv.getContext) return;

  const C = 8;          // cell size in px (8 divides the 64px grid)
  const F = 0.0545;     // feed rate
  const K = 0.062;      // kill rate: coral-like branching
  const still = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  let ctx, W = 0, H = 0, dpr = 1;
  let NX = 0, NY = 0, gx = 0, gy = 0;
  let u, v, u2, v2, mask;
  let lastP = -1;

  // the background grid is centred, so its vertical lines sit at W/2 - 32 + 64k
  function gridX0() { return ((W / 2 - 32) % C + C) % C - C; }

  function rel(el) {
    const a = el.getBoundingClientRect(), b = root.getBoundingClientRect();
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height };
  }

  function seed(cx, cy, r) {
    for (let y = cy - r; y <= cy + r; y++) {
      for (let x = cx - r; x <= cx + r; x++) {
        const i = y * NX + x;
        u[i] = 0.5; v[i] = 0.25;
      }
    }
  }

  function step() {
    for (let y = 0; y < NY; y++) {
      const ym = ((y - 1 + NY) % NY) * NX, y0 = y * NX, yp = ((y + 1) % NY) * NX;
      for (let x = 0; x < NX; x++) {
        const xm = (x - 1 + NX) % NX, xp = (x + 1) % NX, i = y0 + x;
        const lu = 0.2 * (u[y0 + xm] + u[y0 + xp] + u[ym + x] + u[yp + x])
                 + 0.05 * (u[ym + xm] + u[ym + xp] + u[yp + xm] + u[yp + xp]) - u[i];
        const lv = 0.2 * (v[y0 + xm] + v[y0 + xp] + v[ym + x] + v[yp + x])
                 + 0.05 * (v[ym + xm] + v[ym + xp] + v[yp + xm] + v[yp + xp]) - v[i];
        const uvv = u[i] * v[i] * v[i];
        u2[i] = u[i] + (lu - uvv + F * (1 - u[i]));
        v2[i] = v[i] + (0.5 * lv + uvv - (F + K) * v[i]);
      }
    }
    let t = u; u = u2; u2 = t;
    t = v; v = v2; v2 = t;
  }

  function layout() {
    const x0 = gridX0(), R = rel(region);
    gx = Math.round((R.x - x0) / C) * C + x0;
    gy = Math.round(R.y / C) * C;
    const nx = Math.max(12, Math.round(R.w / C)), ny = Math.max(12, Math.round(R.h / C));
    if (nx === NX && ny === NY && u) { lastP = -1; return; }
    NX = nx; NY = ny;
    const n = NX * NY;
    u = new Float32Array(n).fill(1); v = new Float32Array(n);
    u2 = new Float32Array(n); v2 = new Float32Array(n);
    for (let k = 0; k < 9; k++) {
      seed(5 + Math.floor(Math.random() * (NX - 10)), 5 + Math.floor(Math.random() * (NY - 10)), 3);
    }
    // soft round falloff so the coral fades out toward the region's edges
    mask = new Float32Array(n);
    for (let y = 0; y < NY; y++) {
      for (let x = 0; x < NX; x++) {
        const d = Math.hypot((x + 0.5) / NX - 0.5, (y + 0.5) / NY - 0.5) * 2;
        mask[y * NX + x] = Math.max(0, Math.min(1, (1 - d) / 0.35));
      }
    }
    if (still) for (let i = 0; i < 2500; i++) step();
    lastP = -1;
  }

  function resize() {
    const w = root.offsetWidth, h = root.offsetHeight;
    dpr = window.devicePixelRatio || 1;
    if (w !== W || h !== H) {
      W = w; H = h;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx = cv.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    layout();
  }

  function draw(p) {
    ctx.clearRect(gx - C, gy - C, (NX + 2) * C, (NY + 2) * C);
    const dim = 1 - 0.8 * p;
    for (let y = 0; y < NY; y++) {
      for (let x = 0; x < NX; x++) {
        const i = y * NX + x, t = Math.min(1, v[i] * 3.2), a = mask[i] * dim;
        if (t < 0.12 || a <= 0) continue;
        // navy -> periwinkle -> gold, fading toward the grid colour as it freezes
        let r, g, b;
        if (t < 0.6) { const k = t / 0.6; r = 43 + 95 * k; g = 58 + 122 * k; b = 96 + 159 * k; }
        else { const k = (t - 0.6) / 0.4; r = 138 + 92 * k; g = 180 + 15 * k; b = 255 - 123 * k; }
        if (p > 0) { r += (43 - r) * p; g += (58 - g) * p; b += (96 - b) * p; }
        ctx.fillStyle = 'rgba(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ',' + a.toFixed(2) + ')';
        ctx.fillRect(gx + x * C + 1, gy + y * C + 1, C - 1, C - 1);
      }
    }
  }

  function frame() {
    const hr = hero.getBoundingClientRect();
    // 0 while the hero is on screen, 1 once it has mostly scrolled away
    const p = Math.min(1, Math.max(0, -hr.top / (hr.height * 0.7)));
    const offscreen = hr.bottom < 0;
    const steps = still || offscreen ? 0 : Math.round(10 * (1 - p));
    for (let i = 0; i < steps; i++) step();
    if (steps > 0 || Math.abs(p - lastP) >= 0.002) {
      lastP = p;
      draw(p);
    }
    requestAnimationFrame(frame);
  }

  resize();
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(root);
  else window.addEventListener('resize', resize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);
  requestAnimationFrame(frame);
})();
