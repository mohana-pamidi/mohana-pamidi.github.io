const STAR_COUNT = 450;

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function startSky(canvas, seed) {
  const ctx = canvas.getContext("2d");
  let stars = [];
  let w = 0, h = 0, dpr = 1;

  function makeStars() {
    const rand = mulberry32(hashString(seed));
    stars = Array.from({ length: STAR_COUNT }, () => {
      const mag = Math.pow(rand(), 3);
      return {
        x: rand(),
        y: rand(),
        r: 0.3 + mag * 1.8,
        a: 0.3 + mag * 0.7,
        phase: rand() * Math.PI * 2,
        speed: 0.5 + rand() * 1.5,
        tint: rand() < 0.15 ? [255, 214, 170] : rand() < 0.3 ? [170, 200, 255] : [255, 255, 255],
      };
    });
  }

  function resize() {
    dpr = window.devicePixelRatio || 1;
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const bg = ctx.createRadialGradient(w * 0.7, h * 0.3, 0, w * 0.5, h * 0.5, Math.max(w, h));
    bg.addColorStop(0, "#0d1530");
    bg.addColorStop(1, "#05070f");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    for (const s of stars) {
      const twinkle = 0.85 + 0.15 * Math.sin((t / 1000) * s.speed + s.phase);
      const [r, g, b] = s.tint;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${r},${g},${b},${(s.a * twinkle).toFixed(3)})`;
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }

  resize();
  makeStars();
  window.addEventListener("resize", () => { resize(); makeStars(); });
  requestAnimationFrame(draw);
}
