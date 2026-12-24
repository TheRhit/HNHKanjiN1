// Realistic Japanese Sumi-e Calligraphy Canvas Engine + Geometric Stroke Validator & Color-Coded Order Diagrams

// Distinct traditional Japanese ink palette per stroke order (1..8)
export const STROKE_COLORS = [
  '#D93829', // 1 · Bermellón
  '#1D5B9B', // 2 · Índigo
  '#2E8555', // 3 · Matcha
  '#D97E18', // 4 · Ámbar
  '#7B429E', // 5 · Glicinia
  '#1B8A8F', // 6 · Turquesa
  '#C73866', // 7 · Sakura
  '#7A4B2A', // 8 · Tierra
];

// ============================================================================
// SVG PATH PARSER & ARC-LENGTH RESAMPLER (0..100 coordinate space)
// Supports M, L, Q commands (including chained segments)
// ============================================================================
export function sampleSvgPath(d, numPoints = 24) {
  const tokens = d.match(/[MLQ]|-?\d*\.?\d+/g) || [];
  const raw = [];
  let i = 0;
  let cx = 0;
  let cy = 0;
  let cmd = '';

  const pushPt = (x, y) => {
    if (!raw.length || Math.hypot(x - raw[raw.length - 1].x, y - raw[raw.length - 1].y) > 0.05) {
      raw.push({ x, y });
    }
  };

  while (i < tokens.length) {
    if (/^[MLQ]$/.test(tokens[i])) {
      cmd = tokens[i++];
    }
    if (cmd === 'M') {
      cx = Number(tokens[i++]);
      cy = Number(tokens[i++]);
      pushPt(cx, cy);
      cmd = 'L';
    } else if (cmd === 'L') {
      const nx = Number(tokens[i++]);
      const ny = Number(tokens[i++]);
      const steps = Math.max(4, Math.ceil(Math.hypot(nx - cx, ny - cy) / 3));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        pushPt(cx + (nx - cx) * t, cy + (ny - cy) * t);
      }
      cx = nx;
      cy = ny;
    } else if (cmd === 'Q') {
      const qx = Number(tokens[i++]);
      const qy = Number(tokens[i++]);
      const nx = Number(tokens[i++]);
      const ny = Number(tokens[i++]);
      const steps = 16;
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const mt = 1 - t;
        const px = mt * mt * cx + 2 * mt * t * qx + t * t * nx;
        const py = mt * mt * cy + 2 * mt * t * qy + t * t * ny;
        pushPt(px, py);
      }
      cx = nx;
      cy = ny;
    } else {
      i++;
    }
  }
  return resamplePolyline(raw, numPoints);
}

export function polylineLength(pts) {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return total;
}

export function resamplePolyline(pts, n = 24) {
  if (!pts || pts.length === 0) return [];
  if (pts.length === 1) return Array.from({ length: n }, () => ({ ...pts[0] }));
  const total = polylineLength(pts);
  if (total < 0.01) return Array.from({ length: n }, () => ({ ...pts[0] }));

  const out = [{ ...pts[0] }];
  const step = total / (n - 1);
  let accum = 0;
  let j = 1;
  let prev = pts[0];

  for (let k = 1; k < n - 1; k++) {
    const target = k * step;
    while (j < pts.length) {
      const seg = Math.hypot(pts[j].x - prev.x, pts[j].y - prev.y);
      if (accum + seg >= target && seg > 0) {
        const ratio = (target - accum) / seg;
        const np = { x: prev.x + (pts[j].x - prev.x) * ratio, y: prev.y + (pts[j].y - prev.y) * ratio };
        out.push(np);
        prev = np;
        accum = target;
        break;
      }
      accum += seg;
      prev = pts[j];
      j++;
    }
    if (out.length <= k) out.push({ ...pts[pts.length - 1] });
  }
  out.push({ ...pts[pts.length - 1] });
  return out;
}

// Evaluate how faithfully a drawn polyline (in 0..100 space) matches a target SVG path
export function evaluateStrokeMatch(drawnPts, targetPathD) {
  const target = sampleSvgPath(targetPathD, 24);
  const user = resamplePolyline(drawnPts, 24);
  if (!target.length || !user.length) return { ok: false, score: 0, reason: 'short' };

  const targetLen = polylineLength(target);
  const userLen = polylineLength(user);
  const isShortDot = targetLen < 18;

  // Reject tiny accidental clicks on real strokes
  if (userLen < Math.max(5, targetLen * 0.4)) {
    return { ok: false, score: 0, reason: 'short' };
  }
  // Reject wildly overdrawn scribbles (while staying friendly on short dot strokes)
  if (userLen > Math.max(52, targetLen * 2.15)) {
    return { ok: false, score: 0, reason: 'shape' };
  }

  const startDist = Math.hypot(user[0].x - target[0].x, user[0].y - target[0].y);
  const endDist = Math.hypot(user[23].x - target[23].x, user[23].y - target[23].y);

  let sumDist = 0;
  let maxDist = 0;
  for (let i = 0; i < 24; i++) {
    const d = Math.hypot(user[i].x - target[i].x, user[i].y - target[i].y);
    sumDist += d;
    if (d > maxDist) maxDist = d;
  }
  const meanDist = sumDist / 24;

  // Compare reversed stroke to detect drawing backwards (e.g., bottom-to-top or right-to-left)
  let revSum = 0;
  for (let i = 0; i < 24; i++) {
    revSum += Math.hypot(user[i].x - target[23 - i].x, user[i].y - target[23 - i].y);
  }
  const revMean = revSum / 24;

  // Overall direction vector cosine (for mostly straight/open strokes)
  const ux = user[23].x - user[0].x;
  const uy = user[23].y - user[0].y;
  const tx = target[23].x - target[0].x;
  const ty = target[23].y - target[0].y;
  const uMag = Math.hypot(ux, uy);
  const tMag = Math.hypot(tx, ty);
  const dirCos = uMag > 4 && tMag > 8 ? (ux * tx + uy * ty) / (uMag * tMag) : 1;

  // Check if clearly reversed
  if (revMean + 4 < meanDist && revMean < 18 && dirCos < -0.25) {
    return { ok: false, score: 0, reason: 'reversed', meanDist };
  }

  // Tolerances calibrated for natural mouse & touch drawing while firmly rejecting wrong shapes
  const maxMean = isShortDot ? 18 : 16.5;
  const maxStart = isShortDot ? 22 : 22;
  const maxEnd = isShortDot ? 22 : 24;
  const maxPeak = isShortDot ? 28 : 30;
  const minCos = tMag > 16 ? 0.45 : -0.2;

  const ok =
    meanDist <= maxMean &&
    startDist <= maxStart &&
    endDist <= maxEnd &&
    maxDist <= maxPeak &&
    dirCos >= minCos;

  const score = Math.max(0, Math.min(100, Math.round(100 - meanDist * 2.6 - Math.max(0, maxDist - 12) * 0.7)));
  return {
    ok,
    score: ok ? Math.max(70, score) : score,
    reason: ok ? 'ok' : startDist > maxStart ? 'start' : 'shape',
    meanDist,
  };
}

// Validate a stroke against expected step index (and detect if user drew a different stroke out of order!)
export function validateKanjiStroke(drawnPts, strokePaths, expectedIdx) {
  if (!strokePaths || expectedIdx >= strokePaths.length) {
    return { ok: false, reason: 'done', score: 0 };
  }
  const primary = evaluateStrokeMatch(drawnPts, strokePaths[expectedIdx]);
  if (primary.ok) {
    return { ...primary, expectedIdx };
  }
  // Check if the drawn stroke actually matches another stroke in this kanji (wrong order!)
  for (let j = 0; j < strokePaths.length; j++) {
    if (j === expectedIdx) continue;
    const alt = evaluateStrokeMatch(drawnPts, strokePaths[j]);
    if (alt.ok) {
      return { ok: false, reason: 'wrong_order', matchedStrokeNum: j + 1, expectedIdx, score: 0 };
    }
  }
  return { ...primary, expectedIdx };
}

// ============================================================================
// CALLIGRAPHY CANVAS CLASS (with Real-Time Stroke Validation)
// ============================================================================
export class InkDojoCanvas {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.inkColor = options.inkColor || '#1C1917';
    this.strokePaths = options.strokePaths || [];
    this.onStrokeValidated = options.onStrokeValidated || (() => {});
    this.onStrokeRejected = options.onStrokeRejected || (() => {});
    this.onStrokeComplete = options.onStrokeComplete || (() => {});
    this.strokes = []; // Only validated strokes remain!
    this.scores = [];
    this.currentStroke = null;
    this.currentNormPts = [];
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

  getAverageScore() {
    if (!this.scores.length) return 0;
    return Math.round(this.scores.reduce((a, b) => a + b, 0) / this.scores.length);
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
      if (this.strokePaths.length && this.strokes.length >= this.strokePaths.length) return;
      e.preventDefault();
      this.canvas.setPointerCapture?.(e.pointerId);
      this.drawing = true;
      const pt = this._getPoint(e);
      this.lastPoint = pt;
      this.lastWidth = 12;
      this.currentStroke = { color: this.inkColor, segments: [] };
      this.currentNormPts = [{ x: (pt.x / this.size) * 100, y: (pt.y / this.size) * 100 }];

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
      const speed = dist / dt;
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
      this.currentNormPts.push({ x: (pt.x / this.size) * 100, y: (pt.y / this.size) * 100 });

      this.lastPoint = pt;
      this.lastWidth = w;
    };

    const up = () => {
      if (!this.drawing) return;
      this.drawing = false;
      const stroke = this.currentStroke;
      const normPts = this.currentNormPts;
      this.currentStroke = null;
      this.currentNormPts = [];
      this.lastPoint = null;

      if (!stroke || stroke.segments.length === 0) return;

      if (this.strokePaths.length > 0) {
        const expectedIdx = this.strokes.length;
        const result = validateKanjiStroke(normPts, this.strokePaths, expectedIdx);
        if (result.ok) {
          this.strokes.push(stroke);
          this.scores.push(result.score);
          this.onStrokeValidated({
            count: this.strokes.length,
            total: this.strokePaths.length,
            score: result.score,
            avgScore: this.getAverageScore(),
          });
          this.onStrokeComplete(this.strokes.length);
        } else {
          // Flash invalid stroke briefly in red, then erase it so user retries cleanly!
          this._flashRejectedStroke(stroke);
          this.onStrokeRejected({
            expectedNum: expectedIdx + 1,
            total: this.strokePaths.length,
            ...result,
          });
        }
      } else {
        this.strokes.push(stroke);
        this.onStrokeComplete(this.strokes.length);
      }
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

  _flashRejectedStroke(badStroke) {
    this.redraw();
    this.ctx.save();
    this.ctx.globalAlpha = 0.65;
    this.ctx.strokeStyle = '#D93829';
    this.ctx.fillStyle = '#D93829';
    for (const seg of badStroke.segments) {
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
    this.ctx.restore();
    setTimeout(() => this.redraw(), 320);
  }

  undo() {
    this.strokes.pop();
    this.scores.pop();
    this.redraw();
    this.onStrokeComplete(this.strokes.length);
  }

  clear() {
    this.strokes = [];
    this.scores = [];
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

// ============================================================================
// INTERACTIVE LIVE GUIDE OVERLAY FOR CALLIGRAPHY CANVAS
// Renders ghost kanji paths aligned 1:1 with validation + pulsing next stroke!
// ============================================================================
export function buildLiveDojoGuideSvg(kanji, currentStep = 0, showGuide = true) {
  if (!showGuide) return '';
  const paths = kanji.strokePaths || [];
  const activeColor = STROKE_COLORS[currentStep % STROKE_COLORS.length];
  const activeD = paths[currentStep] || null;
  const activeStart = activeD ? parseStrokeStart(activeD) : null;

  return `
    <svg viewBox="0 0 100 100" class="ink-live-guide-svg" aria-hidden="true">
      ${paths
        .map(
          (d, i) => `
        <path d="${d}" class="dojo-guide-ghost ${i < currentStep ? 'is-done' : ''}" />
      `
        )
        .join('')}
      ${
        activeD
          ? `
        <path d="${activeD}" class="dojo-guide-active-track" style="--active-color:${activeColor}" />
        <path d="${activeD}" class="dojo-guide-active-pulse" style="--active-color:${activeColor}" />
        ${
          activeStart
            ? `
          <g class="dojo-start-beacon" style="--active-color:${activeColor}">
            <circle cx="${activeStart.x0}" cy="${activeStart.y0}" r="6.5" class="beacon-ring" />
            <circle cx="${activeStart.x0}" cy="${activeStart.y0}" r="4.5" fill="${activeColor}" stroke="#FFFDF7" stroke-width="1.2" />
            <text x="${activeStart.x0}" y="${activeStart.y0 + 1.8}" text-anchor="middle" font-size="5.2" font-weight="800" fill="#FFF">${currentStep + 1}</text>
          </g>
        `
            : ''
        }
      `
          : ''
      }
    </svg>
  `;
}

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
