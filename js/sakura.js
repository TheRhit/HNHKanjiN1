// Ambient Floating Sakura Petals & Warm Fireflies Canvas Layer

export function initSakuraCanvas(canvasId = 'sakura-canvas') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  const petals = [];
  const fireflies = [];
  const PETAL_COUNT = Math.min(26, Math.max(14, Math.floor(w / 60)));
  const FIREFLY_COUNT = 12;

  const palette = ['#F9C5D1', '#F4A7B9', '#FDE2E8', '#F7B7C5'];

  const createPetal = (randomY = true) => ({
    x: Math.random() * w,
    y: randomY ? Math.random() * h : -20,
    size: 6 + Math.random() * 8,
    vx: -0.35 + Math.random() * 0.9,
    vy: 0.45 + Math.random() * 0.75,
    rot: Math.random() * Math.PI * 2,
    vRot: (Math.random() - 0.5) * 0.025,
    sway: Math.random() * Math.PI * 2,
    swaySpeed: 0.012 + Math.random() * 0.018,
    alpha: 0.45 + Math.random() * 0.4,
    color: palette[Math.floor(Math.random() * palette.length)],
  });

  const createFirefly = () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1.5 + Math.random() * 2.5,
    vx: (Math.random() - 0.5) * 0.35,
    vy: -0.15 - Math.random() * 0.3,
    phase: Math.random() * Math.PI * 2,
  });

  for (let i = 0; i < PETAL_COUNT; i++) petals.push(createPetal(true));
  for (let i = 0; i < FIREFLY_COUNT; i++) fireflies.push(createFirefly());

  let windTarget = 0;
  let wind = 0;

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  window.addEventListener(
    'pointermove',
    (e) => {
      windTarget = ((e.clientX / Math.max(1, w)) - 0.5) * 0.7;
    },
    { passive: true }
  );

  function drawPetal(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    const s = p.size;
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.85, -s * 0.65, s * 0.9, s * 0.5, 0, s);
    ctx.bezierCurveTo(-s * 0.9, s * 0.5, -s * 0.85, -s * 0.65, 0, -s);
    ctx.fill();
    ctx.restore();
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    wind += (windTarget - wind) * 0.03;

    for (const p of petals) {
      p.sway += p.swaySpeed;
      p.x += p.vx + Math.sin(p.sway) * 0.55 + wind;
      p.y += p.vy;
      p.rot += p.vRot;
      drawPetal(p);
      if (p.y > h + 25 || p.x < -30 || p.x > w + 30) {
        Object.assign(p, createPetal(false));
      }
    }

    for (const f of fireflies) {
      f.phase += 0.035;
      f.x += f.vx + Math.sin(f.phase) * 0.25;
      f.y += f.vy;
      const glow = 0.2 + (Math.sin(f.phase) * 0.5 + 0.5) * 0.45;
      ctx.save();
      ctx.globalAlpha = glow;
      const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 4);
      grad.addColorStop(0, 'rgba(242, 184, 75, 0.95)');
      grad.addColorStop(1, 'rgba(242, 184, 75, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (f.y < -20) {
        f.y = h + 15;
        f.x = Math.random() * w;
      }
    }

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

// Celebratory Confetti Burst Overlay
export function launchConfetti(originX = window.innerWidth / 2, originY = window.innerHeight * 0.35, count = 65) {
  const c = document.createElement('canvas');
  c.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;';
  c.width = window.innerWidth;
  c.height = window.innerHeight;
  document.body.appendChild(c);
  const ctx = c.getContext('2d');

  const colors = ['#D93829', '#F2B84B', '#2E7D5B', '#1F365C', '#F4A7B9', '#E87A3C'];
  const pieces = Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4 + Math.random() * 10;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 4,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 5,
      rot: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.3,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
    };
  });

  function step() {
    ctx.clearRect(0, 0, c.width, c.height);
    let alive = false;
    for (const p of pieces) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.28;
      p.vx *= 0.985;
      p.rot += p.vRot;
      p.life -= 0.013;
      if (p.life > 0) {
        alive = true;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }
    if (alive) requestAnimationFrame(step);
    else c.remove();
  }
  requestAnimationFrame(step);
}
