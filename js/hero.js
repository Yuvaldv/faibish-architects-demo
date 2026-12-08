/* From the skeleton to the door handle: scrolling zooms an architectural elevation through drawing scales,
   1:200 -> 1:10, from the whole house to the entrance, the pivot door, and the brass pull handle.
   The zoom drives the SVG viewBox, so every line stays crisp at every scale. */
(() => {
  const hero = document.querySelector("[data-hero]");
  const svg = hero && hero.querySelector("[data-dwg]");
  if (!svg) return;
  const scaleEl = hero.querySelector("[data-scale]");
  const sheetEl = hero.querySelector("[data-sheet]");
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const band = (w, a, b, c, d) => clamp((w - a) / (b - a)) * (1 - clamp((w - c) / (d - c))); // fade in a..b, out c..d (w ascending)

  // frames: [minX, minY, width, height] boxes that must stay in view; the viewBox is fitted around them
  const F = [
    [-150, 150, 1800, 680], // the whole house
    [560, 430, 640, 380],   // the entrance
    [790, 505, 170, 285],   // the pivot door
    [820, 572, 96, 60],     // the brass pull, on a full screen of oak
  ];
  // keyframes: progress at which each frame is fully reached
  const K = [0.06, 0.34, 0.6, 0.86];
  const SHEETS = ["חזית דרומית", "חזית כניסה", "פרט דלת", "פרט ידית"];
  const SCALES = [200, 100, 50, 20, 10];
  const ann = [0, 1, 2, 3].map((i) => svg.querySelector(".ann--" + i));
  let aspect = 16 / 9;

  const F3_TALL = [872, 562, 34, 66]; // on portrait screens, frame the pull itself so its notes stay legible
  const fit = (box) => {
    const [x, y, w, h] = box === F[3] && aspect < 1 ? F3_TALL : box;
    const cx = x + w / 2, cy = y + h / 2;
    const W = Math.max(w, h * aspect);
    return [cx, cy, W];
  };

  function view(p) {
    let i = 0;
    while (i < K.length - 1 && p > K[i + 1]) i++;
    const a = fit(F[i]);
    if (i === K.length - 1 || p <= K[0]) return p <= K[0] ? fit(F[0]) : a;
    const b = fit(F[i + 1]);
    const t = ease(clamp((p - K[i]) / (K[i + 1] - K[i])));
    const W = Math.exp(Math.log(a[2]) + (Math.log(b[2]) - Math.log(a[2])) * t);
    const s = (a[2] - W) / (a[2] - b[2] || 1); // converge on the target as the width shrinks
    return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, W, i + t];
  }

  function update(p) {
    const [cx, cy, W, seg = p <= K[0] ? 0 : 3] = view(p);
    const H = W / aspect;
    svg.setAttribute("viewBox", `${(cx - W / 2).toFixed(3)} ${(cy - H / 2).toFixed(3)} ${W.toFixed(3)} ${H.toFixed(3)}`);
    const W0 = fit(F[0])[2];
    // drawing scale: 1:200 at the full elevation, snapped to standard scales
    const raw = 200 * W / W0;
    const sc = SCALES.reduce((best, s) => (Math.abs(Math.log(s / raw)) < Math.abs(Math.log(best / raw)) ? s : best));
    if (scaleEl) scaleEl.textContent = "1:" + sc;
    if (sheetEl) sheetEl.textContent = SHEETS[Math.min(3, Math.round(seg))];
    const z = W / W0; // 1 at full view, ~.05 at the handle
    ann[0].style.opacity = band(z, 0.62, 0.8, 9, 10).toFixed(3);
    ann[1].style.opacity = band(z, 0.3, 0.36, 0.55, 0.65).toFixed(3);
    ann[2].style.opacity = band(z, 0.1, 0.14, 0.3, 0.36).toFixed(3);
    ann[3].style.opacity = clamp((0.085 - z) / 0.02).toFixed(3);
    hero.style.setProperty("--mat", clamp((0.2 - z) / 0.1).toFixed(3)); // oak and brass come in as we reach the door
    hero.style.setProperty("--p", p.toFixed(4));
    hero.style.setProperty("--out", clamp((p - 0.08) / 0.12).toFixed(4)); // opening copy steps aside
    hero.style.setProperty("--end", clamp((p - K[3] + 0.02) / 0.07).toFixed(4)); // closing line over the oak
    hero.classList.toggle("is-done", p >= K[3]);
  }

  let last = 0;
  const resize = () => { aspect = innerWidth / innerHeight; update(last); };
  addEventListener("resize", resize);
  aspect = innerWidth / innerHeight;
  window.HERO = { update(p) { last = p; update(p); } };
  update(0);
})();
