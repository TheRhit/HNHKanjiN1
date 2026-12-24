// Realistic Japanese Sumi-e Calligraphy Canvas Engine with Animated Stroke Order Player

export class InkDojoCanvas {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.inkColor = options.inkColor || '#1C1917';
    this.onStrokeComplete = options.onStrokeComplete || (() => {});
    this.strokes = [];
    this.currentStroke = null;
    this.drawing = false;
    this.lastPoint = null;
    this.lastWidth = 10;

    this._setupDpr();
    this._bindEvents();
  }

  _setupDpr() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = Math.max(220, Math.round(rect.width || 300));
    this.size = size;
    this.canvas.width = size * dpr;
    this.canvas.height = size * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.lineCap = 'round';
    this.ctx.lineJoin = 'round';
  }

  resize() {
    this._setupDpr();
    this.redraw();
  }

  setInkColor(color) {
    this.inkColor = color;
  }

  _getPoint(e) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * this.size,
      y: ((e.clientY - rect.top) / rect.height) * this.size,
      t: performance.now(),
    };
  }

  _bindEvents() {
    const down = (e) => {
      e.preventDefault();
      this.canvas.setPointerCapture?.(e.pointerId);
      this.drawing = true;
      const pt = this._getPoint(e);
      this.lastPoint = pt;
      this.lastWidth = 12;
      this.currentStroke = { color: this.inkColor, segments: [] };
      // Initial brush dot
      this.ctx.fillStyle = this.inkColor;
      this.ctx.beginPath();
      this.ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
      this.ctx.fill();
      this.currentStroke.segments.push({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y, w: 12 });
    };

    const move = (e) => {
      if (!this.drawing || !this.lastPoint) return;
      e.preventDefault();
      const pt = this._getPoint(e);
      const dx = pt.x - this.lastPoint.x;
      const dy = pt.y - this.lastPoint.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 1.5) return;

      const dt = Math.max(1, pt.t - this.lastPoint.t);
      const speed = dist / dt; // px per ms
      // Slower stroke = thicker pooled ink; faster = sleek tapered brush tip
      const targetW = Math.max(4.5, Math.min(16, 15 - speed * 5.2));
      const w = this.lastWidth * 0.65 + targetW * 0.35;

      this.ctx.strokeStyle = this.inkColor;
      this.ctx.lineWidth = w;
      this.ctx.beginPath();
      this.ctx.moveTo(this.lastPoint.x, this.lastPoint.y);
      this.ctx.lineTo(pt.x, pt.y);
      this.ctx.stroke();

      this.currentStroke.segments.push({
        x1: this.lastPoint.x,
        y1: this.lastPoint.y,
        x2: pt.x,
        y2: pt.y,
        w,
      });

      this.lastPoint = pt;
      this.lastWidth = w;
    };

    const up = () => {
      if (!this.drawing) return;
      this.drawing = false;
      if (this.currentStroke && this.currentStroke.segments.length > 0) {
        this.strokes.push(this.currentStroke);
        this.onStrokeComplete(this.strokes.length);
      }
      this.currentStroke = null;
      this.lastPoint = null;
    };

    this.canvas.addEventListener('pointerdown', down);
    this.canvas.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    this._cleanup = () => {
      this.canvas.removeEventListener('pointerdown', down);
      this.canvas.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }

  undo() {
    this.strokes.pop();
    this.redraw();
    this.onStrokeComplete(this.strokes.length);
  }

  clear() {
    this.strokes = [];
    this.ctx.clearRect(0, 0, this.size, this.size);
    this.onStrokeComplete(0);
  }

  redraw() {
    this.ctx.clearRect(0, 0, this.size, this.size);
    for (const s of this.strokes) {
      this.ctx.strokeStyle = s.color;
      this.ctx.fillStyle = s.color;
      for (const seg of s.segments) {
        if (seg.x1 === seg.x2 && seg.y1 === seg.y2) {
          this.ctx.beginPath();
          this.ctx.arc(seg.x1, seg.y1, seg.w / 2, 0, Math.PI * 2);
          this.ctx.fill();
        } else {
          this.ctx.lineWidth = seg.w;
          this.ctx.beginPath();
          this.ctx.moveTo(seg.x1, seg.y1);
          this.ctx.lineTo(seg.x2, seg.y2);
          this.ctx.stroke();
        }
      }
    }
  }

  destroy() {
    this._cleanup?.();
  }
}

// Distinct traditional Japanese ink palette per stroke order (1..8)
const STROKE_COLORS = [
  '#D93829', // 1 · Bermellón
  '#1D5B9B', // 2 · Índigo
  '#2E8555', // 3 · Matcha
  '#D97E18', // 4 · Ámbar
  '#7B429E', // 5 · Glicinia
  '#1B8A8F', // 6 · Turquesa
  '#C73866', // 7 · Sakura
  '#7A4B2A', // 8 · Tierra
];

// Extract start point and initial unit tangent vector for an SVG path
function parseStrokeStart(d) {
  const startMatch = d.match(/M\s*([\d.]+)\s+([\d.]+)/);
  if (!startMatch) return null;
  const x0 = Number(startMatch[1]);
  const y0 = Number(startMatch[2]);
  const rest = d.slice(startMatch.index + startMatch[0].length);
  const nextMatch = rest.match(/[LQ]\s*([\d.]+)\s+([\d.]+)/);
  let ux = 0;
  let uy = 1;
  let segLen = 20;
  if (nextMatch) {
    const dx = Number(nextMatch[1]) - x0;
    const dy = Number(nextMatch[2]) - y0;
    const len = Math.hypot(dx, dy);
    if (len > 0.01) {
      ux = dx / len;
      uy = dy / len;
      segLen = len;
    }
  }
  return { x0, y0, ux, uy, segLen };
}

// Compute anti-collision badge coordinates so overlapping starts (e.g. 田, 日, 月, 金, 四, 円, 中, 木)
// slide cleanly along their own stroke direction and never hide #1!
function computeBadgePositions(paths) {
  const infos = paths.map((d) => parseStrokeStart(d));
  const badges = infos.map((info) =>
    info ? { x: info.x0, y: info.y0, ux: info.ux, uy: info.uy, segLen: info.segLen } : null
  );

  // Step 1: If strokes share the same starting corner (dist < 4), nudge each forward along its own stroke
  const shared = new Set();
  for (let i = 0; i < badges.length; i++) {
    if (!badges[i]) continue;
    for (let j = i + 1; j < badges.length; j++) {
      if (!badges[j]) continue;
      if (Math.hypot(badges[i].x - badges[j].x, badges[i].y - badges[j].y) < 4) {
        shared.add(i);
        shared.add(j);
      }
    }
  }
  for (const idx of shared) {
    const b = badges[idx];
    const step = Math.min(9.5, b.segLen * 0.36);
    b.x += b.ux * step;
    b.y += b.uy * step;
  }

  // Step 2: Iterative separation pass so no two badges ever overlap (< 11.5 units)
  const MIN_DIST = 11.5;
  for (let iter = 0; iter < 10; iter++) {
    let moved = false;
    for (let i = 0; i < badges.length; i++) {
      if (!badges[i]) continue;
      for (let j = i + 1; j < badges.length; j++) {
        if (!badges[j]) continue;
        const dx = badges[j].x - badges[i].x;
        const dy = badges[j].y - badges[i].y;
        const dist = Math.hypot(dx, dy);
        if (dist < MIN_DIST) {
          moved = true;
          const push = (MIN_DIST - dist) / 2 + 0.4;
          let nx = dist > 0.01 ? dx / dist : badges[j].ux - badges[i].ux;
          let ny = dist > 0.01 ? dy / dist : badges[j].uy - badges[i].uy;
          const nLen = Math.hypot(nx, ny) || 1;
          nx /= nLen;
          ny /= nLen;
          badges[i].x = Math.max(8, Math.min(92, badges[i].x - nx * push));
          badges[i].y = Math.max(8, Math.min(92, badges[i].y - ny * push));
          badges[j].x = Math.max(8, Math.min(92, badges[j].x + nx * push));
          badges[j].y = Math.max(8, Math.min(92, badges[j].y + ny * push));
        }
      }
    }
    if (!moved) break;
  }
  return badges;
}

// Render color-coded animated SVG stroke-order diagram
export function buildStrokeOrderSvg(kanji, animated = true) {
  const paths = kanji.strokePaths || [];
  const badges = computeBadgePositions(paths);
  return `
    <svg viewBox="0 0 100 100" class="stroke-order-svg ${animated ? 'is-animated' : ''}" aria-label="Orden de trazos de ${kanji.char}">
      <line x1="50" y1="4" x2="50" y2="96" stroke="#E5DDD0" stroke-dasharray="3 3" stroke-width="0.9"/>
      <line x1="4" y1="50" x2="96" y2="50" stroke="#E5DDD0" stroke-dasharray="3 3" stroke-width="0.9"/>
      ${paths
        .map((d, i) => {
          const color = STROKE_COLORS[i % STROKE_COLORS.length];
          return `
        <path d="${d}" class="stroke-bg-path" />
        <path d="${d}" class="stroke-anim-path" style="--stroke-idx:${i}; --stroke-color:${color};" />
      `;
        })
        .join('')}
      ${badges
        .map((b, i) => {
          if (!b) return '';
          const color = STROKE_COLORS[i % STROKE_COLORS.length];
          const x = b.x.toFixed(1);
          const y = b.y.toFixed(1);
          return `<g class="stroke-num-badge" style="--stroke-idx:${i};">
            <circle cx="${x}" cy="${y}" r="5.5" fill="${color}" stroke="#FFFDF7" stroke-width="1.4"/>
            <text x="${x}" y="${(b.y + 2.2).toFixed(1)}" text-anchor="middle" font-size="6.4" font-weight="800" fill="#FFF">${i + 1}</text>
          </g>`;
        })
        .join('')}
    </svg>
  `;
}
