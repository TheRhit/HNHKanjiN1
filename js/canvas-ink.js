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

// Render animated SVG stroke-order diagram
export function buildStrokeOrderSvg(kanji, animated = true) {
  const paths = kanji.strokePaths || [];
  return `
    <svg viewBox="0 0 100 100" class="stroke-order-svg ${animated ? 'is-animated' : ''}" aria-label="Orden de trazos de ${kanji.char}">
      <line x1="50" y1="4" x2="50" y2="96" stroke="#E5DDD0" stroke-dasharray="3 3" stroke-width="0.9"/>
      <line x1="4" y1="50" x2="96" y2="50" stroke="#E5DDD0" stroke-dasharray="3 3" stroke-width="0.9"/>
      ${paths
        .map(
          (d, i) => `
        <path d="${d}" class="stroke-bg-path" />
        <path d="${d}" class="stroke-anim-path" style="--stroke-idx:${i}; --stroke-color:${kanji.color};" />
      `
        )
        .join('')}
      ${paths
        .map((d, i) => {
          const m = d.match(/M\s*([\d.]+)\s+([\d.]+)/);
          if (!m) return '';
          return `<g class="stroke-num-badge" style="--stroke-idx:${i};">
            <circle cx="${m[1]}" cy="${m[2]}" r="5.2" fill="#D93829"/>
            <text x="${m[1]}" y="${Number(m[2]) + 2.3}" text-anchor="middle" font-size="6.4" font-weight="700" fill="#FFF">${i + 1}</text>
          </g>`;
        })
        .join('')}
    </svg>
  `;
}
