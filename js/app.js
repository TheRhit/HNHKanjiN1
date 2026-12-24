import {
  UNITS,
  KANJIS,
  KANJI_ART,
  READING_SENTENCES,
  BUILDER_PUZZLES,
  JLPT_EXAM,
  SENSEI_QUOTES,
} from './data.js';
import { getPictographSvg } from './pictographs.js';
import { sound } from './audio.js';
import { initSakuraCanvas, launchConfetti } from './sakura.js';
import { InkDojoCanvas, buildStrokeOrderSvg, buildLiveDojoGuideSvg } from './canvas-ink.js';
import { state } from './state.js';

// ============================================================================
// APP STATE & ROUTER
// ============================================================================
const appState = {
  view: 'home',
  exploreUnit: 'all',
  exploreQuery: '',
  // Flashcards
  fcUnit: 'all',
  fcReverse: false,
  fcIndex: 0,
  fcFlipped: false,
  fcQueue: [],
  // Calligraphy Dojo
  dojoKanjiId: 1,
  dojoShowGhost: true,
  dojoInkColor: '#1C1917',
  dojoStampShown: false,
  dojoCanvas: null,
  // Minigames
  gameTab: 'match', // 'match' | 'builder' | 'reading'
  matchUnit: 'all',
  matchTiles: [],
  matchSelected: null,
  matchMatchedIds: new Set(),
  matchScore: 0,
  matchCombo: 0,
  matchMistakes: 0,
  matchDone: false,
  // Builder
  builderIndex: 0,
  builderPicked: [], // indices into current puzzle pool
  builderStatus: null, // 'ok' | 'ko'
  // Reading
  readingIndex: 0,
  readingChoice: null,
  // JLPT Exam
  jlptMode: 'intro', // 'intro' | 'running' | 'done'
  jlptSet: 'all', // 'all' | 'm1' | 'm2'
  jlptQuestions: [],
  jlptIndex: 0,
  jlptScore: 0,
  jlptChoice: null,
  // Sensei quote index
  senseiQuoteIdx: 0,
  // Modal ink canvas ref
  modalInkCanvas: null,
};

const root = document.getElementById('app-root');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalContent = document.getElementById('modal-content');

// ============================================================================
// TOASTS & HUD SYNC
// ============================================================================
function showToast(text, kind = 'xp') {
  const layer = document.getElementById('toast-layer');
  if (!layer) return;
  const el = document.createElement('div');
  el.className = `toast-pill ${kind}`;
  el.textContent = text;
  layer.appendChild(el);
  setTimeout(() => el.remove(), 2700);
}

function handleXpFeedback(result, label = '') {
  if (label) showToast(label, 'xp');
  if (result?.leveledUp) {
    sound.playFanfare();
    launchConfetti(window.innerWidth / 2, window.innerHeight * 0.25, 80);
    showToast(`🎉 ¡Nuevo Rango! ${result.newRank.title} (${result.newRank.jp})`, 'level');
  }
  syncHud();
}

function syncHud() {
  const rank = state.getRank();
  document.getElementById('hud-streak-val').textContent = state.data.streak;
  document.getElementById('hud-xp-val').textContent = `${state.data.xp} XP`;
  document.getElementById('hud-rank-seal').textContent = rank.seal;
  document.getElementById('hud-xp-fill').style.width = `${rank.progress}%`;
  document.getElementById('hud-xp-pill').title = `${rank.title} (${rank.jp}) · ${state.data.xp} XP`;
  document.getElementById('btn-sound').textContent = sound.muted ? '🔇' : '🔊';
}

function syncNavActive() {
  document.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === appState.view);
  });
}

function navigate(view, opts = {}) {
  sound.playTap();
  if (appState.dojoCanvas) {
    appState.dojoCanvas.destroy();
    appState.dojoCanvas = null;
  }
  appState.view = view;
  if (opts.unit !== undefined) {
    if (view === 'explore') appState.exploreUnit = opts.unit;
    if (view === 'flashcards') {
      appState.fcUnit = opts.unit;
      buildFlashcardQueue();
    }
    if (view === 'games') {
      appState.matchUnit = opts.unit;
      initMatchBoard();
    }
  }
  if (view === 'flashcards' && appState.fcQueue.length === 0) buildFlashcardQueue();
  if (view === 'games' && appState.matchTiles.length === 0) initMatchBoard();
  syncNavActive();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================================================
// VIEW 1: MAPA DOJO (HOME)
// ============================================================================
function renderHome() {
  const overall = state.getOverallStats();
  const rank = state.getRank();
  const quote = SENSEI_QUOTES.welcome[appState.senseiQuoteIdx % SENSEI_QUOTES.welcome.length];

  const unitCardsHtml = UNITS.map((u) => {
    const stats = state.getUnitStats(u.id);
    const list = KANJIS.filter((k) => k.unit === u.id);
    return `
      <article class="unit-card" style="--unit-color:${u.themeColor}">
        <div class="unit-banner-wrap">
          <img src="${u.banner}" alt="${u.number}: ${u.subtitle}" loading="eager" />
          <div class="unit-banner-overlay">
            <div class="unit-top-badges">
              <span class="unit-pill">${u.number}</span>
              <span class="unit-page-pill">${u.pages}</span>
            </div>
            <div class="unit-banner-title">
              <h3>${u.jpTitle}</h3>
              <span>${u.subtitle}</span>
            </div>
          </div>
        </div>
        <div class="unit-body">
          <p class="unit-desc">${u.description}</p>
          <div class="unit-kanji-preview" title="Haz clic en cualquier kanji para abrir su estudio">
            ${list
              .map((k) => {
                const lv = state.getKanjiMastery(k.id).level;
                const cls = lv >= 3 ? 'mastered' : lv >= 1 ? 'learning' : '';
                return `<button class="mini-kanji-dot ${cls}" data-open-kanji="${k.id}" title="${k.char} · ${k.meaning}">${k.char}</button>`;
              })
              .join('')}
          </div>
          <div class="unit-progress-row">
            <div class="unit-progress-label">
              <span>Dominio: ${stats.mastered}/${stats.total} kanjis</span>
              <span style="color:${u.themeColor}">${stats.scorePct}%</span>
            </div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${stats.scorePct}%; background:${u.themeColor}"></div>
            </div>
          </div>
          <div class="unit-actions">
            <button class="btn btn-indigo btn-sm" data-goto-explore="${u.id}">📜 Estudiar</button>
            <button class="btn btn-soft btn-sm" data-goto-fc="${u.id}">🃏 Tarjetas</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  const stamps = [
    ...UNITS.map((u) => {
      const s = state.getUnitStats(u.id);
      return {
        kanji: u.badge.kanji,
        title: u.badge.title,
        desc: `${s.mastered}/10 dominados`,
        unlocked: s.mastered >= 10,
      };
    }),
    {
      kanji: '合格',
      title: 'Sello JLPT N5',
      desc: state.data.jlptBest
        ? `Récord: ${state.data.jlptBest.score}/${state.data.jlptBest.total} (${state.data.jlptBest.rank})`
        : 'Supera el Reto JLPT (≥70%)',
      unlocked: !!(state.data.jlptBest && state.data.jlptBest.score / state.data.jlptBest.total >= 0.7),
    },
  ];

  return `
    <div class="view-enter">
      <section class="hero-dojo">
        <div>
          <div class="hero-eyebrow">✨ NIHONGO CHALLENGE KANJI N4–5 · PÁGS. 25–42</div>
          <h1>Aprende los <span>30 Kanjis</span> jugando como en un Dojo</h1>
          <p class="hero-sub">
            Descubre cómo cada kanji nació de un dibujo, practica trazos reales con pincel sumi-e, entrena tu memoria con tarjetas inteligentes SRS y derrota el examen oficial JLPT de las Unidades 1 a 3.
          </p>
          <div class="hero-actions">
            <button class="btn btn-primary" data-nav="flashcards">🃏 Repaso Inteligente (${overall.due})</button>
            <button class="btn btn-indigo" data-nav="dojo">🖌️ Dojo de Caligrafía</button>
            <button class="btn btn-gold" data-nav="games">⚡ Minijuegos</button>
          </div>
          <div class="hero-stats-strip">
            <div class="stat-chip">
              <span style="font-size:22px">🌸</span>
              <div><strong>${overall.mastered} / ${overall.total}</strong><small>Kanjis dominados</small></div>
            </div>
            <div class="stat-chip">
              <span style="font-size:22px">🖌️</span>
              <div><strong>${overall.brushed} / ${overall.total}</strong><small>Practicados a pincel</small></div>
            </div>
            <div class="stat-chip">
              <span style="font-size:22px">🏅</span>
              <div><strong>${rank.title}</strong><small>Rango ${rank.jp}</small></div>
            </div>
          </div>
        </div>

        <div class="sensei-stage">
          <div class="sensei-bubble" id="sensei-bubble-text">${quote}</div>
          <div class="sensei-avatar-wrap" id="btn-poke-sensei" title="¡Toca a Kuro-Sensei para otro consejo!">
            <img src="assets/images/sensei-welcome.jpg" alt="Kuro-Sensei, tu maestro Shiba-Inu de caligrafía" />
          </div>
          <span class="sensei-tag">🐾 Kuro-Sensei · Tócame para consejos</span>
        </div>
      </section>

      <div class="section-head">
        <div>
          <h2>🗺️ Las 3 Primeras Unidades</h2>
          <p>Explora cada mundo o haz clic en cualquier kanji pequeño para abrir su estudio interactivo con pictograma y audio.</p>
        </div>
      </div>

      <section class="units-grid">${unitCardsHtml}</section>

      <section class="home-bottom-grid">
        <div class="boss-gate-card" data-nav="jlpt">
          <img src="assets/images/jlpt-boss.jpg" alt="Puerta Torii del Desafío JLPT" />
          <div class="boss-gate-overlay">
            <div>
              <span class="unit-pill" style="background:var(--vermilion)">⛩️ PRUEBA FINAL DEL LIBRO · PÁGS. 43–44</span>
              <h3>Desafío JLPT · Lecciones 1–3</h3>
              <p>28 preguntas oficiales del libro (もんだい1 lectura + もんだい2 escritura) con explicaciones, audio en japonés y sello de rango S/A/B.</p>
            </div>
            <button class="btn btn-gold">Entrar al Torii →</button>
          </div>
        </div>

        <div class="card hanko-book">
          <div>
            <h3>💮 Colección de Sellos (Hanko)</h3>
            <p>Consigue los 4 sellos rojos del Dojo dominando cada unidad y superando el reto JLPT.</p>
            <div class="hanko-grid">
              ${stamps
                .map(
                  (st) => `
                <div class="hanko-slot ${st.unlocked ? 'unlocked' : ''}">
                  <div class="hanko-stamp">${st.kanji}</div>
                  <div class="hanko-info">
                    <strong>${st.title}</strong>
                    <small>${st.desc}</small>
                  </div>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>
    </div>
  `;
}

// ============================================================================
// VIEW 2: EXPLORE KANJIS (30 CARDS)
// ============================================================================
function renderExplore() {
  const q = appState.exploreQuery.trim().toLowerCase();
  const filtered = KANJIS.filter((k) => {
    if (appState.exploreUnit !== 'all' && k.unit !== Number(appState.exploreUnit)) return false;
    if (!q) return true;
    const hay = [
      k.char,
      k.meaning,
      k.meaningEn,
      ...k.kun,
      ...k.on,
      ...k.compounds.map((c) => `${c.word} ${c.reading} ${c.meaning}`),
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });

  const levelLabels = ['Nuevo', 'Repasar', 'Bien', 'Dominado ✓'];

  return `
    <div class="view-enter">
      <div class="section-head">
        <div>
          <h2>📜 Biblioteca Interactiva de Kanjis</h2>
          <p>Toca cualquier kanji para ver su <strong>morph pictográfico</strong>, orden de trazos animado, audio japonés, compuestos y pizarra de pincel.</p>
        </div>
      </div>

      <div class="filter-bar">
        <div class="chip-group">
          <button class="filter-chip ${appState.exploreUnit === 'all' ? 'active' : ''}" data-exp-unit="all">Todos (30)</button>
          <button class="filter-chip ${appState.exploreUnit == 1 ? 'active' : ''}" data-exp-unit="1">🌿 Unidad 1 · Naturaleza (10)</button>
          <button class="filter-chip ${appState.exploreUnit == 2 ? 'active' : ''}" data-exp-unit="2">🏮 Unidad 2 · Números (10)</button>
          <button class="filter-chip ${appState.exploreUnit == 3 ? 'active' : ''}" data-exp-unit="3">🦊 Unidad 3 · Símbolos (10)</button>
        </div>
        <input type="search" class="search-input" id="explore-search" placeholder="Buscar: fuego, やま, yen, 月..." value="${appState.exploreQuery}" />
      </div>

      <div class="kanji-grid">
        ${filtered
          .map((k, idx) => {
            const m = state.getKanjiMastery(k.id);
            const readings = [...k.kun.slice(0, 1), ...k.on.slice(0, 1)].join(' · ');
            return `
              <div class="kanji-tile" data-open-kanji="${k.id}" style="--tile-color:${k.color}; animation-delay:${Math.min(idx * 24, 320)}ms">
                <div class="kanji-tile-top">
                  <span>#${k.id} · Pág. ${k.page}</span>
                  <span class="mastery-dot mastery-${m.level}">${levelLabels[m.level]}</span>
                </div>
                <div class="kanji-glyph">${k.char}</div>
                <div class="kanji-tile-meaning">${k.meaning}</div>
                <div class="kanji-tile-readings">${readings}</div>
                <button class="kanji-tile-speak" data-speak="${k.compounds[0]?.reading || k.kun[0] || k.on[0]}" title="Escuchar pronunciación">🔊</button>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;
}

// Reusable Framed Collectible Art Card (Nano Banana Painting OR Full-Bleed Watercolor Storybook Scene)
function renderKanjiArtFrame(k, unit, { showBadge = true } = {}) {
  const artSrc = KANJI_ART[k.id];
  const badgeHtml = showBadge
    ? `<span class="karuta-kanji-badge" style="--k-color:${k.color}">${k.char}</span>`
    : '';

  if (artSrc) {
    return `
      <div class="karuta-art-frame is-painted" style="--k-color:${k.color}">
        <img src="${artSrc}" alt="Ilustración mnemotécnica de ${k.char} (${k.meaning})" class="karuta-art-img" />
        <div class="karuta-art-vignette"></div>
        ${badgeHtml}
      </div>
    `;
  }

  return `
    <div class="karuta-art-frame is-painted" style="--k-color:${k.color}">
      ${getPictographSvg(k.char)}
      <div class="karuta-art-vignette"></div>
      ${badgeHtml}
    </div>
  `;
}

// Interactive Kun'yomi / On'yomi reading card with individual 🔊 playback for every version
function renderReadingBox(label, readings, compact = false) {
  if (!readings || readings.length === 0) {
    return `
      <div class="${compact ? 'fc-reading-card is-empty' : 'reading-box is-empty'}">
        <small>${label}</small>
        <div class="r-val">—</div>
      </div>
    `;
  }
  if (readings.length === 1) {
    return `
      <button type="button" class="${compact ? 'fc-reading-card' : 'reading-box reading-box-btn'}" data-speak="${readings[0]}" title="Escuchar ${readings[0]}">
        <small>${label} <span class="r-speaker">🔊</span></small>
        <div class="r-val">${readings[0]}</div>
      </button>
    `;
  }
  return `
    <div class="${compact ? 'fc-reading-card has-multi' : 'reading-box has-multi'}">
      <small>${label} <span class="r-speaker">🔊</span></small>
      <div class="reading-pills">
        ${readings
          .map(
            (r) =>
              `<button type="button" class="reading-pill-btn" data-speak="${r}" title="Escuchar ${r}">${r} <span>🔊</span></button>`
          )
          .join('')}
      </div>
    </div>
  `;
}

// ============================================================================
// KANJI STUDIO MODAL (MORPH + STROKE ORDER + COMPOUNDS + MINI INK PAD)
// ============================================================================
let morphRafId = null;
function stopMorphAnim() {
  if (morphRafId !== null) {
    cancelAnimationFrame(morphRafId);
    morphRafId = null;
  }
}

function openKanjiModal(kanjiId) {
  stopMorphAnim();
  const k = KANJIS.find((x) => x.id === Number(kanjiId));
  if (!k) return;
  sound.playTap();
  const unit = UNITS.find((u) => u.id === k.unit);
  const m = state.getKanjiMastery(k.id);
  const idx = KANJIS.findIndex((x) => x.id === k.id);
  const prevK = KANJIS[(idx - 1 + KANJIS.length) % KANJIS.length];
  const nextK = KANJIS[(idx + 1) % KANJIS.length];

  modalContent.innerHTML = `
    <div class="studio-header">
      <div class="studio-title-wrap">
        <span class="unit-pill" style="background:${unit.themeColor}">${unit.number} · Pág. ${k.page}</span>
        <h2 id="modal-kanji-title" style="font-size:21px;font-weight:800">#${k.id} ${k.char} — ${k.meaning}</h2>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="btn btn-soft btn-sm" data-open-kanji="${prevK.id}">← ${prevK.char}</button>
        <button class="btn btn-soft btn-sm" data-open-kanji="${nextK.id}">${nextK.char} →</button>
        <button class="studio-close" id="btn-close-modal" aria-label="Cerrar">✕</button>
      </div>
    </div>

    <div class="studio-grid">
      <div>
        <!-- Morph Stage -->
        <div class="morph-stage" id="morph-stage-box" title="Toca para repetir la transformación">
          <div class="morph-layer" id="morph-picto" style="opacity:1; transform:scale(1)">
            ${
              KANJI_ART[k.id]
                ? `<img src="${KANJI_ART[k.id]}" alt="Ilustración de ${k.meaning}" class="morph-art-img" />`
                : getPictographSvg(k.char)
            }
          </div>
          <div class="morph-layer" id="morph-kanji" style="opacity:0; transform:scale(0.86)">
            <span class="morph-kanji-char">${k.char}</span>
          </div>
        </div>
        <div class="morph-slider-box">
          <div class="morph-slider-labels">
            <span>🎨 Dibujo</span>
            <div class="morph-inline-controls">
              <button type="button" class="morph-ctrl-btn" id="btn-morph-replay" title="Repetir transformación">▶ Repetir</button>
              <button type="button" class="morph-ctrl-btn" id="btn-morph-loop" title="Activar bucle continuo">🔁 Bucle</button>
            </div>
            <span>漢字 Kanji</span>
          </div>
          <input type="range" id="morph-range" min="0" max="100" value="0" />
        </div>

        <div class="mnemonic-card">
          <div class="jp-cap">💡 Historia visual: ${k.mnemonicJp}</div>
          <p>${k.mnemonicEs}</p>
        </div>

        <div class="readings-row">
          ${renderReadingBox("Kun'yomi (Japonés)", k.kun, false)}
          ${renderReadingBox("On'yomi (Chino-JP)", k.on, false)}
        </div>

        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-indigo btn-sm" data-speak="${k.compounds[0]?.reading || k.kun[0] || k.on[0]}">🔊 Escuchar lectura</button>
          <button class="btn btn-soft btn-sm" id="btn-goto-dojo-kanji">🖌️ Practicar en el Dojo (${k.strokes} trazos)</button>
        </div>
      </div>

      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <strong style="font-size:14px">✍️ Orden de trazos (${k.strokes} trazos)</strong>
          <button class="btn btn-soft btn-sm" id="btn-replay-strokes">▶ Repetir animación</button>
        </div>
        <div style="width:155px;height:155px;margin:0 auto 14px;background:#FFFDF7;border-radius:16px;border:1.5px solid var(--border);padding:8px" id="modal-stroke-box">
          ${buildStrokeOrderSvg(k, true)}
        </div>

        <strong style="font-size:14px;display:block;margin-bottom:8px">📚 Palabras del libro (toca para escuchar)</strong>
        <div class="compounds-list">
          ${k.compounds
            .map(
              (c) => `
            <div class="compound-item" data-speak="${c.reading}">
              <div>
                <span class="compound-jp">${c.word}</span>
                <span class="compound-reading">${c.reading}</span>
              </div>
              <div class="compound-meaning">${c.meaning} 🔊</div>
            </div>
          `
            )
            .join('')}
        </div>

        <strong style="font-size:13px;color:var(--ink-soft)">🎯 ¿Qué tal dominas este kanji? (Guarda tu progreso SRS)</strong>
        <div class="srs-rating-bar">
          <button class="rate-btn rate-hard" data-rate-kanji="${k.id}" data-rate-lv="1">😅 Repasar</button>
          <button class="rate-btn rate-good" data-rate-kanji="${k.id}" data-rate-lv="2">👍 Bien</button>
          <button class="rate-btn rate-master" data-rate-kanji="${k.id}" data-rate-lv="3">🌟 ¡Dominado!</button>
        </div>
        ${m.level === 3 ? '<p style="text-align:center;font-size:12px;color:var(--matcha);font-weight:800;margin-top:8px">✓ Ya tienes este kanji marcado como Dominado</p>' : ''}
      </div>
    </div>
  `;

  modalBackdrop.classList.remove('hidden');

  const slider = document.getElementById('morph-range');
  const pictoEl = document.getElementById('morph-picto');
  const kanjiEl = document.getElementById('morph-kanji');
  const replayMorphBtn = document.getElementById('btn-morph-replay');
  const loopMorphBtn = document.getElementById('btn-morph-loop');
  const morphStageBox = document.getElementById('morph-stage-box');
  let isLooping = false;

  const updateMorph = (val) => {
    const clamped = Math.max(0, Math.min(100, Number(val)));
    const t = clamped / 100;
    pictoEl.style.opacity = String(1 - t * 0.94);
    pictoEl.style.transform = `scale(${1 - t * 0.14})`;
    kanjiEl.style.opacity = String(t);
    kanjiEl.style.transform = `scale(${0.86 + t * 0.14})`;
    slider.value = String(Math.round(clamped));
  };

  const easeInOutCubic = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  // Smooth 60fps one-shot morph (hold on artwork briefly, then glide into Kanji)
  const playMorphOnce = () => {
    stopMorphAnim();
    isLooping = false;
    loopMorphBtn?.classList.remove('active');
    const holdMs = 380;
    const morphMs = 1150;
    const start = performance.now();
    updateMorph(0);

    const step = (now) => {
      if (!document.getElementById('morph-range')) return stopMorphAnim();
      const elapsed = now - start;
      if (elapsed < holdMs) {
        updateMorph(0);
      } else {
        const p = Math.min(1, (elapsed - holdMs) / morphMs);
        updateMorph(easeInOutCubic(p) * 100);
        if (p >= 1) {
          morphRafId = null;
          return;
        }
      }
      morphRafId = requestAnimationFrame(step);
    };
    morphRafId = requestAnimationFrame(step);
  };

  // Smooth continuous breathing loop (Artwork <-> Kanji)
  const startMorphLoop = () => {
    stopMorphAnim();
    isLooping = true;
    loopMorphBtn?.classList.add('active');
    const start = performance.now();
    const cycleMs = 3400; // 0->100->0 with gentle pauses at both ends

    const step = (now) => {
      if (!isLooping || !document.getElementById('morph-range')) return stopMorphAnim();
      const phase = ((now - start) % cycleMs) / cycleMs;
      let val = 0;
      if (phase < 0.14) val = 0;
      else if (phase < 0.48) val = easeInOutCubic((phase - 0.14) / 0.34) * 100;
      else if (phase < 0.64) val = 100;
      else if (phase < 0.96) val = (1 - easeInOutCubic((phase - 0.64) / 0.32)) * 100;
      else val = 0;
      updateMorph(val);
      morphRafId = requestAnimationFrame(step);
    };
    morphRafId = requestAnimationFrame(step);
  };

  slider.addEventListener('input', (e) => {
    stopMorphAnim();
    isLooping = false;
    loopMorphBtn?.classList.remove('active');
    updateMorph(e.target.value);
  });

  replayMorphBtn.onclick = (e) => {
    e.stopPropagation();
    sound.playFlip();
    playMorphOnce();
  };

  loopMorphBtn.onclick = (e) => {
    e.stopPropagation();
    sound.playTap();
    if (isLooping) {
      isLooping = false;
      stopMorphAnim();
      loopMorphBtn.classList.remove('active');
    } else {
      startMorphLoop();
    }
  };

  morphStageBox.onclick = () => {
    sound.playFlip();
    playMorphOnce();
  };

  // Auto-play smooth morph once on modal open
  playMorphOnce();

  document.getElementById('btn-close-modal').onclick = closeModal;
  document.getElementById('btn-replay-strokes').onclick = () => {
    sound.playTap();
    const box = document.getElementById('modal-stroke-box');
    box.innerHTML = buildStrokeOrderSvg(k, false);
    void box.offsetWidth;
    box.innerHTML = buildStrokeOrderSvg(k, true);
  };
  document.getElementById('btn-goto-dojo-kanji').onclick = () => {
    closeModal();
    appState.dojoKanjiId = k.id;
    appState.dojoStampShown = false;
    navigate('dojo');
  };
}

function closeModal() {
  stopMorphAnim();
  modalBackdrop.classList.add('hidden');
}

// ============================================================================
// VIEW 3: 3D FLASHCARDS SRS
// ============================================================================
function buildFlashcardQueue() {
  const pool =
    appState.fcUnit === 'all'
      ? [...KANJIS]
      : KANJIS.filter((k) => k.unit === Number(appState.fcUnit));
  // Smart SRS sort: unlearned & low-mastery first, with gentle shuffle inside same bucket
  pool.sort((a, b) => {
    const ma = state.getKanjiMastery(a.id).level;
    const mb = state.getKanjiMastery(b.id).level;
    if (ma !== mb) return ma - mb;
    return Math.random() - 0.5;
  });
  appState.fcQueue = pool;
  appState.fcIndex = 0;
  appState.fcFlipped = false;
}

function renderFlashcards() {
  if (!appState.fcQueue.length) buildFlashcardQueue();
  const k = appState.fcQueue[appState.fcIndex % appState.fcQueue.length];
  const unit = UNITS.find((u) => u.id === k.unit);
  const primaryReading = k.compounds[0]?.reading || k.kun[0] || k.on[0];

  const frontContent = appState.fcReverse
    ? `
      <div class="fc-face-top">
        <span class="unit-pill" style="background:${unit.themeColor}">${unit.number} · Modo Inverso</span>
        <button type="button" class="btn btn-soft btn-sm" data-speak="${primaryReading}">🔊 Pista de audio</button>
      </div>
      <div class="fc-reverse-body">
        <div class="fc-reverse-art">
          ${renderKanjiArtFrame(k, unit, { showBadge: false })}
        </div>
        <div class="fc-reverse-text">
          <small class="fc-eyebrow">¿Qué kanji representa?</small>
          <div class="fc-reverse-meaning">${k.meaning}</div>
          <div class="fc-reverse-readings">${[...k.kun, ...k.on].slice(0, 3).join(' · ')}</div>
          <p class="fc-reverse-clue">💡 ${k.mnemonicEs}</p>
        </div>
      </div>
      <div class="fc-hint-pill">Toca la tarjeta o pulsa Espacio para revelar el Kanji ↻</div>
    `
    : `
      <div class="fc-face-top">
        <span class="unit-pill" style="background:${unit.themeColor}">${unit.number} · Pág. ${k.page}</span>
        <span class="fc-meta-chip">#${k.id} · ${k.strokes} trazos</span>
      </div>
      <div class="fc-front-box" style="--k-color:${k.color}">
        <div class="fc-front-grid-lines"></div>
        <div class="fc-big-kanji">${k.char}</div>
      </div>
      <div class="fc-hint-pill">Toca la tarjeta o pulsa Espacio para ver su ilustración y lecturas ↻</div>
    `;

  return `
    <div class="view-enter flashcard-shell">
      <div class="section-head">
        <div>
          <h2>🃏 Tarjetas Inteligentes SRS</h2>
          <p>Tarjetas estilo <em>Karuta</em> ilustrado. Prioriza los kanjis por repasar · Atajos: <strong>Espacio</strong> girar · <strong>1 / 2 / 3</strong> calificar.</p>
        </div>
      </div>

      <div class="fc-toolbar">
        <div class="chip-group">
          <button class="filter-chip ${appState.fcUnit === 'all' ? 'active' : ''}" data-fc-unit="all">Todas (30)</button>
          <button class="filter-chip ${appState.fcUnit == 1 ? 'active' : ''}" data-fc-unit="1">🌿 U1</button>
          <button class="filter-chip ${appState.fcUnit == 2 ? 'active' : ''}" data-fc-unit="2">🏮 U2</button>
          <button class="filter-chip ${appState.fcUnit == 3 ? 'active' : ''}" data-fc-unit="3">🦊 U3</button>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <button class="btn btn-soft btn-sm" id="btn-fc-reverse">${appState.fcReverse ? '🔄 Kanji → Significado' : '🔄 Significado → Kanji'}</button>
          <span class="fc-counter-pill">${appState.fcIndex + 1} / ${appState.fcQueue.length}</span>
        </div>
      </div>

      <div class="fc-scene" id="fc-flip-trigger">
        <div class="fc-card ${appState.fcFlipped ? 'is-flipped' : ''}">
          <div class="fc-face fc-front">${frontContent}</div>
          <div class="fc-face fc-back">
            <div class="fc-face-top">
              <div style="display:flex;align-items:center;gap:8px">
                <span class="unit-pill" style="background:${unit.themeColor}">${unit.number} · Pág. ${k.page}</span>
                <span class="fc-meta-chip">#${k.id} · ${k.strokes} trazos</span>
              </div>
              <button type="button" class="btn btn-indigo btn-sm" data-speak="${primaryReading}">🔊 Escuchar lectura</button>
            </div>

            <div class="fc-back-body">
              <div class="fc-back-visual">
                ${renderKanjiArtFrame(k, unit, { showBadge: true })}
              </div>

              <div class="fc-back-info">
                <div class="fc-meaning-row">
                  <h3>${k.meaning}</h3>
                  <span class="fc-meaning-en">${k.meaningEn}</span>
                </div>

                <div class="fc-readings-grid">
                  ${renderReadingBox("Kun'yomi", k.kun, true)}
                  ${renderReadingBox("On'yomi", k.on, true)}
                </div>

                <div class="fc-mnemonic-box">
                  <span class="fc-mnemonic-tag">💡 ${k.mnemonicJp}</span>
                  <p>${k.mnemonicEs}</p>
                </div>

                <div class="fc-compounds-wrap">
                  ${k.compounds
                    .slice(0, 3)
                    .map(
                      (c) => `<button type="button" class="fc-compound-chip" data-speak="${c.reading}" title="Escuchar ${c.word}">🔊 <strong>${c.word}</strong> <span>(${c.reading})</span> · ${c.meaning}</button>`
                    )
                    .join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="srs-rating-bar">
        <button class="rate-btn rate-hard" data-fc-rate="1">1 · 😅 Otra vez (+6 XP)</button>
        <button class="rate-btn rate-good" data-fc-rate="2">2 · 👍 Bien (+12 XP)</button>
        <button class="rate-btn rate-master" data-fc-rate="3">3 · 🌟 ¡Dominado! (+18 XP)</button>
      </div>

      <div style="display:flex;justify-content:space-between;margin-top:14px">
        <button class="btn btn-soft btn-sm" id="btn-fc-prev">← Anterior</button>
        <button class="btn btn-soft btn-sm" data-open-kanji="${k.id}">🔍 Ver morph y trazos</button>
        <button class="btn btn-soft btn-sm" id="btn-fc-next">Siguiente →</button>
      </div>
    </div>
  `;
}

// ============================================================================
// VIEW 4: CALLIGRAPHY DOJO (SUMI-E BRUSH)
// ============================================================================
function renderDojo() {
  const k = KANJIS.find((x) => x.id === appState.dojoKanjiId) || KANJIS[0];
  const unit = UNITS.find((u) => u.id === k.unit);

  return `
    <div class="view-enter">
      <div class="section-head">
        <div>
          <h2>🖌️ Dojo de Caligrafía (書道)</h2>
          <p>Dibuja cada kanji con tinta sumi-e sensible a la velocidad del trazo. Sigue el orden animado de la derecha y reclama tu sello <strong>優</strong>.</p>
        </div>
      </div>

      <div class="dojo-layout">
        <aside class="card dojo-selector">
          ${UNITS.map((u) => {
            const list = KANJIS.filter((x) => x.unit === u.id);
            return `
              <div style="margin-bottom:14px">
                <strong style="font-size:12.5px;color:${u.themeColor}">${u.number} · ${u.jpTitle}</strong>
                <div class="dojo-mini-grid">
                  ${list
                    .map((item) => {
                      const brushed = state.getKanjiMastery(item.id).brushed;
                      return `<button class="dojo-pick-btn ${item.id === k.id ? 'active' : ''} ${brushed ? 'brushed' : ''}" data-dojo-pick="${item.id}" title="${item.char} · ${item.meaning}">${item.char}</button>`;
                    })
                    .join('')}
                </div>
              </div>
            `;
          }).join('')}
        </aside>

        <section class="card dojo-desk">
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px">
            <div>
              <span class="unit-pill" style="background:${unit.themeColor}">${unit.number} · #${k.id} · ${k.strokes} trazos</span>
              <h3 style="font-size:24px;font-weight:800;margin-top:6px">
                <span style="font-family:var(--font-kanji);margin-right:8px">${k.char}</span> ${k.meaning}
                <small style="font-family:var(--font-jp);font-size:14px;color:var(--ink-soft);margin-left:8px">${[...k.kun, ...k.on].slice(0, 2).join(' · ')}</small>
              </h3>
            </div>
            <div class="ink-swatches">
              <span style="font-size:12px;font-weight:700;color:var(--ink-soft)">Tinta:</span>
              <button class="swatch ${appState.dojoInkColor === '#1C1917' ? 'active' : ''}" style="background:#1C1917" data-ink="#1C1917" title="Tinta Sumi"></button>
              <button class="swatch ${appState.dojoInkColor === '#D93829' ? 'active' : ''}" style="background:#D93829" data-ink="#D93829" title="Bermellón"></button>
              <button class="swatch ${appState.dojoInkColor === '#1F365C' ? 'active' : ''}" style="background:#1F365C" data-ink="#1F365C" title="Índigo Aizome"></button>
              <button class="btn btn-soft btn-sm" data-speak="${k.compounds[0]?.reading || k.kun[0] || k.on[0]}">🔊</button>
            </div>
          </div>

          <div class="dojo-canvas-row">
            <div>
              <div class="ink-pad-wrap" id="dojo-pad-wrap">
                <div class="ink-grid-lines"></div>
                <div id="dojo-live-guide" class="ink-live-guide-wrap">${buildLiveDojoGuideSvg(k, 0, appState.dojoShowGhost)}</div>
                <canvas id="dojo-ink-canvas" class="ink-canvas"></canvas>
                ${appState.dojoStampShown ? `<div class="dojo-hanko-stamp">優</div>` : ''}
              </div>
              <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:14px">
                <button class="btn btn-soft btn-sm" id="btn-dojo-undo">↩ Deshacer</button>
                <button class="btn btn-soft btn-sm" id="btn-dojo-clear">🧹 Limpiar</button>
                <button class="btn btn-soft btn-sm" id="btn-dojo-ghost">${appState.dojoShowGhost ? '👁️ Ocultar guía' : '👁️ Mostrar guía'}</button>
                <button class="btn btn-matcha btn-sm" id="btn-dojo-stamp" disabled title="Completa todos los trazos siguiendo la guía para sellar">💮 Sellar práctica (+15 XP)</button>
              </div>
              <p id="dojo-stroke-counter" class="dojo-feedback-bar">
                🖌️ Dibuja el <strong>trazo 1</strong> empezando en el punto brillante (0 / ${k.strokes})
              </p>
            </div>

            <div style="text-align:center">
              <strong style="font-size:13px;display:block;margin-bottom:8px">Orden animado</strong>
              <div id="dojo-order-box" style="width:185px;height:185px;margin:0 auto 10px;background:#FFFDF7;border-radius:18px;border:1.5px solid var(--border);padding:10px">
                ${buildStrokeOrderSvg(k, true)}
              </div>
              <button class="btn btn-soft btn-sm" id="btn-dojo-replay" style="width:100%;margin-bottom:12px">▶ Repetir trazos</button>
              <div style="background:var(--gold-soft);border-radius:14px;padding:10px 12px;font-size:12px;color:#5A380C;text-align:left">
                <strong>💡 Tip:</strong> ${k.mnemonicEs}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;
}

function updateDojoGuideAndStatus(k, count) {
  const guide = document.getElementById('dojo-live-guide');
  if (guide) guide.innerHTML = buildLiveDojoGuideSvg(k, count, appState.dojoShowGhost);
  const stampBtn = document.getElementById('btn-dojo-stamp');
  if (stampBtn) {
    const ready = count >= k.strokes;
    stampBtn.disabled = !ready;
    stampBtn.classList.toggle('is-ready', ready);
  }
}

function mountDojoCanvas() {
  const canvasEl = document.getElementById('dojo-ink-canvas');
  if (!canvasEl) return;
  const k = KANJIS.find((x) => x.id === appState.dojoKanjiId) || KANJIS[0];
  const setStatus = (html, stateCls = '') => {
    const counter = document.getElementById('dojo-stroke-counter');
    if (!counter) return;
    counter.className = `dojo-feedback-bar ${stateCls}`;
    counter.innerHTML = html;
  };

  appState.dojoCanvas = new InkDojoCanvas(canvasEl, {
    inkColor: appState.dojoInkColor,
    strokePaths: k.strokePaths,
    onStrokeValidated: ({ count, total, score, avgScore }) => {
      updateDojoGuideAndStatus(k, count);
      if (count >= total) {
        sound.playCorrect(5);
        setStatus(
          `🌟 ¡Kanji completado con <strong>${avgScore}%</strong> de precisión! Pulsa <strong>"Sellar práctica"</strong>.`,
          'is-ok'
        );
      } else {
        sound.playCorrect(Math.min(count, 4));
        setStatus(
          `✅ ¡Trazo ${count} correcto (${score}%)! Ahora dibuja el <strong>trazo ${count + 1}</strong> (${count} / ${total})`,
          'is-ok'
        );
      }
    },
    onStrokeRejected: ({ expectedNum, reason, matchedStrokeNum }) => {
      sound.playWrong();
      const pad = document.getElementById('dojo-pad-wrap');
      if (pad) {
        pad.classList.remove('is-shake');
        void pad.offsetWidth;
        pad.classList.add('is-shake');
      }
      if (reason === 'wrong_order') {
        setStatus(
          `🔢 ¡Ese corresponde al <strong>trazo ${matchedStrokeNum}</strong>! Primero dibuja el <strong>trazo ${expectedNum}</strong>.`,
          'is-err'
        );
      } else if (reason === 'reversed') {
        setStatus(
          `↩️ ¡Sentido invertido! Empieza en el círculo <strong>${expectedNum}</strong> y sigue la dirección de la guía.`,
          'is-err'
        );
      } else if (reason === 'short') {
        setStatus(
          `📏 Trazo muy corto. Recorre toda la línea guía del <strong>trazo ${expectedNum}</strong>.`,
          'is-err'
        );
      } else {
        setStatus(
          `🖌️ Sigue la forma de la guía: empieza en el círculo <strong>${expectedNum}</strong> y traza sobre la línea.`,
          'is-err'
        );
      }
    },
    onStrokeComplete: (count) => {
      updateDojoGuideAndStatus(k, count);
      if (count === 0) {
        setStatus(`🖌️ Dibuja el <strong>trazo 1</strong> empezando en el punto brillante (0 / ${k.strokes})`);
      }
    },
  });
}

// ============================================================================
// VIEW 5: ARCADE MINIGAMES (MATCH + COMPOUND BUILDER + READING PRACTICE)
// ============================================================================
function initMatchBoard() {
  const pool =
    appState.matchUnit === 'all'
      ? [...KANJIS]
      : KANJIS.filter((k) => k.unit === Number(appState.matchUnit));
  const picked = pool.sort(() => Math.random() - 0.5).slice(0, 6);
  const tiles = [];
  picked.forEach((k) => {
    tiles.push({ uid: `k-${k.id}`, kanjiId: k.id, type: 'kanji', main: k.char, sub: '' });
    tiles.push({
      uid: `m-${k.id}`,
      kanjiId: k.id,
      type: 'meaning',
      main: k.meaning,
      sub: [...k.kun, ...k.on].slice(0, 2).join(' · '),
    });
  });
  appState.matchTiles = tiles.sort(() => Math.random() - 0.5);
  appState.matchSelected = null;
  appState.matchMatchedIds = new Set();
  appState.matchScore = 0;
  appState.matchCombo = 0;
  appState.matchMistakes = 0;
  appState.matchDone = false;
}

function renderGames() {
  return `
    <div class="view-enter">
      <div class="section-head">
        <div>
          <h2>⚡ Arena de Minijuegos</h2>
          <p>Entrena velocidad visual, construye palabras reales de las páginas 30, 36 y 42, y lee oraciones del libro.</p>
        </div>
      </div>

      <div class="games-tabs">
        <button class="game-tab-card ${appState.gameTab === 'match' ? 'active' : ''}" data-game-tab="match">
          <strong>⚡ Relámpago Match</strong>
          <small>Empareja kanjis con significado y lectura multiplicando combos</small>
        </button>
        <button class="game-tab-card ${appState.gameTab === 'builder' ? 'active' : ''}" data-game-tab="builder">
          <strong>🧩 Constructor de Palabras</strong>
          <small>Práctica 2 del libro (págs. 30, 36 y 42): días, fechas y precios</small>
        </button>
        <button class="game-tab-card ${appState.gameTab === 'reading' ? 'active' : ''}" data-game-tab="reading">
          <strong>📖 Lectura en Contexto</strong>
          <small>Práctica 1 del libro (págs. 29, 35 y 41): 15 frases reales con audio</small>
        </button>
      </div>

      ${
        appState.gameTab === 'match'
          ? renderMatchGame()
          : appState.gameTab === 'builder'
          ? renderBuilderGame()
          : renderReadingGame()
      }
    </div>
  `;
}

function renderMatchGame() {
  if (appState.matchDone) {
    return `
      <div class="card victory-box">
        <img src="assets/images/sensei-celebrate.jpg" class="victory-sensei" alt="Kuro-Sensei celebrando" />
        <h3 style="font-size:26px;font-weight:800">⚡ ¡Tablero Completado!</h3>
        <p style="color:var(--ink-soft);margin:6px 0 14px">Puntaje: <strong>${appState.matchScore} pts</strong> · Errores: ${appState.matchMistakes} · Récord: ${state.data.bestMatchScore} pts</p>
        <button class="btn btn-primary" id="btn-match-restart">🔄 Jugar otra ronda</button>
      </div>
    `;
  }

  return `
    <div class="match-hud">
      <div class="chip-group">
        <button class="filter-chip ${appState.matchUnit === 'all' ? 'active' : ''}" data-match-unit="all">Mezcla U1–U3</button>
        <button class="filter-chip ${appState.matchUnit == 1 ? 'active' : ''}" data-match-unit="1">U1</button>
        <button class="filter-chip ${appState.matchUnit == 2 ? 'active' : ''}" data-match-unit="2">U2</button>
        <button class="filter-chip ${appState.matchUnit == 3 ? 'active' : ''}" data-match-unit="3">U3</button>
      </div>
      <div style="display:flex;align-items:center;gap:14px">
        ${appState.matchCombo >= 2 ? `<span class="combo-badge">🔥 COMBO x${appState.matchCombo}</span>` : ''}
        <strong style="font-size:16px">⭐ ${appState.matchScore} pts</strong>
        <button class="btn btn-soft btn-sm" id="btn-match-restart">↻ Mezclar</button>
      </div>
    </div>

    <div class="match-board">
      ${appState.matchTiles
        .map((t) => {
          const matched = appState.matchMatchedIds.has(t.kanjiId);
          const selected = appState.matchSelected && appState.matchSelected.uid === t.uid;
          return `
            <button class="match-tile ${matched ? 'matched' : ''} ${selected ? 'selected' : ''}" data-match-uid="${t.uid}">
              ${
                t.type === 'kanji'
                  ? `<span class="match-tile-kanji">${t.main}</span>`
                  : `<span class="match-tile-text">${t.main}</span><span class="match-tile-sub">${t.sub}</span>`
              }
            </button>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderBuilderGame() {
  const p = BUILDER_PUZZLES[appState.builderIndex % BUILDER_PUZZLES.length];
  const unit = UNITS.find((u) => u.id === p.unit);

  // Render template with interactive slots
  let slotHtml = p.template;
  p.answer.forEach((_, sIdx) => {
    const poolIdx = appState.builderPicked[sIdx];
    const ch = poolIdx !== undefined ? p.pool[poolIdx] : '';
    const cls = appState.builderStatus === 'ok' ? 'ok' : ch ? 'filled' : '';
    slotHtml = slotHtml.replace(
      `{${sIdx}}`,
      `<button class="builder-slot ${cls}" data-builder-unpick="${sIdx}">${ch}</button>`
    );
  });

  return `
    <div class="card builder-stage">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px">
        <span class="unit-pill" style="background:${unit.themeColor}">${unit.number} · Pág. ${p.page}</span>
        <span style="font-size:13px;font-weight:800;color:var(--ink-soft)">Reto ${appState.builderIndex + 1} / ${BUILDER_PUZZLES.length} (${state.data.builderSolved.length} resueltos)</span>
      </div>

      <p style="font-size:13px;font-weight:700;color:var(--ink-muted)">Construye la palabra en kanji:</p>
      <div style="font-size:28px;font-weight:800;margin:4px 0">${p.meaning}</div>
      <div style="display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:99px;background:var(--gold-soft);font-family:var(--font-jp);font-weight:800;color:#8C4F0B">
        <span>${p.reading}</span>
        <button style="border:none;background:none;cursor:pointer;font-size:15px" data-speak="${p.reading}">🔊</button>
      </div>

      <div class="builder-slots">${slotHtml}</div>

      <div class="builder-pool">
        ${p.pool
          .map((ch, idx) => {
            const used = appState.builderPicked.includes(idx);
            return `<button class="pool-tile" data-builder-pick="${idx}" ${used || appState.builderStatus === 'ok' ? 'disabled' : ''}>${ch}</button>`;
          })
          .join('')}
      </div>

      ${
        appState.builderStatus === 'ok'
          ? `<div class="feedback-banner ok">
              <span>🎉 <strong>¡Perfecto!</strong> ${p.reading} — ${p.meaning}</span>
              <button class="btn btn-matcha btn-sm" id="btn-builder-next">Siguiente reto →</button>
            </div>`
          : appState.builderStatus === 'ko'
          ? `<div class="feedback-banner ko">
              <span>😅 ¡Casi! Toca las casillas para quitar un kanji y vuelve a intentarlo.</span>
              <button class="btn btn-soft btn-sm" id="btn-builder-clear">Limpiar</button>
            </div>`
          : `<div style="display:flex;justify-content:center;gap:10px;margin-top:8px">
              <button class="btn btn-soft btn-sm" id="btn-builder-clear">🧹 Limpiar</button>
              <button class="btn btn-soft btn-sm" id="btn-builder-next">Saltar →</button>
            </div>`
      }
    </div>
  `;
}

function renderReadingGame() {
  const item = READING_SENTENCES[appState.readingIndex % READING_SENTENCES.length];
  const unit = UNITS.find((u) => u.id === item.unit);
  const formatted = item.sentence.replace(/【([^】]+)】/g, '<span class="quiz-highlight">$1</span>');
  const answered = appState.readingChoice !== null;
  const isOk = appState.readingChoice === item.correct;

  return `
    <div class="quiz-arena">
      <div class="card quiz-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <span class="unit-pill" style="background:${unit.themeColor}">${unit.number} · Práctica 1 (Pág. ${item.page})</span>
          <div style="display:flex;align-items:center;gap:10px">
            <button class="btn btn-soft btn-sm" data-speak="${item.spoken}">🔊 Escuchar frase</button>
            <span style="font-size:13px;font-weight:800;color:var(--ink-soft)">${appState.readingIndex + 1} / ${READING_SENTENCES.length}</span>
          </div>
        </div>

        <p style="font-size:13px;color:var(--ink-muted);font-weight:700;margin-top:14px">¿Cómo se leen los kanjis resaltados?</p>
        <div class="quiz-sentence">${formatted}</div>
        <p style="font-size:13.5px;color:var(--ink-soft);font-style:italic">“${item.translation}”</p>

        <div class="quiz-options">
          ${item.options
            .map((opt, idx) => {
              let cls = '';
              if (answered) {
                if (idx === item.correct) cls = 'is-correct';
                else if (idx === appState.readingChoice) cls = 'is-wrong';
              }
              return `
                <button class="quiz-opt ${cls}" data-reading-opt="${idx}" ${answered ? 'disabled' : ''}>
                  <span class="quiz-opt-num">${idx + 1}</span>
                  <span>${opt}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          answered
            ? `<div class="feedback-banner ${isOk ? 'ok' : 'ko'}">
                <div><strong>${isOk ? '✨ ¡Correcto!' : '💡 Revisa la clave:'}</strong> ${item.tip}</div>
                <button class="btn ${isOk ? 'btn-matcha' : 'btn-indigo'} btn-sm" id="btn-reading-next">Siguiente →</button>
              </div>`
            : ''
        }
      </div>
    </div>
  `;
}

// ============================================================================
// VIEW 6: JLPT BOSS CHALLENGE (OFFICIAL EXAM PAGES 43–44)
// ============================================================================
function startJlpt(setKey) {
  appState.jlptSet = setKey;
  appState.jlptQuestions =
    setKey === 'm1'
      ? JLPT_EXAM.slice(0, 14)
      : setKey === 'm2'
      ? JLPT_EXAM.slice(14)
      : [...JLPT_EXAM];
  appState.jlptIndex = 0;
  appState.jlptScore = 0;
  appState.jlptChoice = null;
  appState.jlptMode = 'running';
  sound.playStamp();
  render();
}

function renderJlpt() {
  if (appState.jlptMode === 'intro') {
    const best = state.data.jlptBest;
    return `
      <div class="view-enter quiz-arena">
        <div class="boss-header-banner">
          <img src="assets/images/jlpt-boss.jpg" alt="Arena JLPT Torii" />
          <div class="boss-header-content">
            <div>
              <span class="unit-pill" style="background:var(--vermilion)">⛩️ NIHONGO CHALLENGE · LECCIONES 1–3</span>
              <h2 style="font-size:26px;font-weight:800;margin-top:6px">Desafío Oficial JLPT (N5)</h2>
              <p style="font-size:13.5px;opacity:0.92">Las 28 preguntas reales del simulacro de las páginas 43–44 con explicaciones instantáneas.</p>
            </div>
            ${best ? `<div style="background:rgba(255,253,248,0.16);backdrop-filter:blur(6px);padding:10px 14px;border-radius:14px;text-align:center"><small>TU RÉCORD</small><div style="font-size:20px;font-weight:900">${best.score}/${best.total} · Rango ${best.rank}</div></div>` : ''}
          </div>
        </div>

        <div class="card" style="padding:26px;text-align:center">
          <h3 style="font-size:20px;font-weight:800;margin-bottom:8px">Elige tu modalidad del examen</h3>
          <p style="font-size:14px;color:var(--ink-soft);margin-bottom:20px">Consigue 70% o más para desbloquear el sello <strong>合格</strong> en tu colección del Dojo.</p>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px">
            <button class="btn btn-primary" data-start-jlpt="all" style="flex-direction:column;padding:18px">
              <span style="font-size:16px">🔥 Examen Completo</span>
              <small style="opacity:0.9;font-weight:600">28 preguntas (もんだい1 + 2)</small>
            </button>
            <button class="btn btn-indigo" data-start-jlpt="m1" style="flex-direction:column;padding:18px">
              <span style="font-size:16px">📖 Solo もんだい 1</span>
              <small style="opacity:0.9;font-weight:600">14 preguntas · Kanji → Hiragana</small>
            </button>
            <button class="btn btn-matcha" data-start-jlpt="m2" style="flex-direction:column;padding:18px">
              <span style="font-size:16px">✍️ Solo もんだい 2</span>
              <small style="opacity:0.9;font-weight:600">14 preguntas · Hiragana → Kanji</small>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  if (appState.jlptMode === 'done') {
    const total = appState.jlptQuestions.length;
    const pct = Math.round((appState.jlptScore / total) * 100);
    const rank = pct >= 90 ? 'S' : pct >= 75 ? 'A' : pct >= 60 ? 'B' : 'C';
    const passed = pct >= 70;
    return `
      <div class="view-enter quiz-arena">
        <div class="card victory-box">
          <img src="assets/images/${passed ? 'sensei-celebrate.jpg' : 'sensei-welcome.jpg'}" class="victory-sensei" alt="Kuro-Sensei resultado" />
          <div class="rank-stamp-xl">${rank}</div>
          <h2 style="font-size:28px;font-weight:800;margin-top:4px">${passed ? '¡合格! ¡Aprobaste el Reto JLPT!' : '¡Buen entrenamiento, sigue practicando!'}</h2>
          <p style="font-size:16px;color:var(--ink-soft);margin:8px 0 20px">
            Aciertos: <strong>${appState.jlptScore} / ${total}</strong> (${pct}%) · +${appState.jlptScore * 6} XP ganados
          </p>
          <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
            <button class="btn btn-primary" data-start-jlpt="${appState.jlptSet}">🔄 Reintentar</button>
            <button class="btn btn-indigo" data-nav="home">🏯 Volver al Mapa</button>
          </div>
        </div>
      </div>
    `;
  }

  const q = appState.jlptQuestions[appState.jlptIndex];
  const total = appState.jlptQuestions.length;
  const pct = Math.round(((appState.jlptIndex + (appState.jlptChoice !== null ? 1 : 0)) / total) * 100);
  const formatted = q.prompt.replace(/【([^】]+)】/g, '<span class="quiz-highlight">$1</span>');
  const answered = appState.jlptChoice !== null;
  const isOk = appState.jlptChoice === q.correct;

  return `
    <div class="view-enter quiz-arena">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;font-size:13px;font-weight:800">
        <span>${q.section} · Pregunta ${appState.jlptIndex + 1} de ${total}</span>
        <span style="color:var(--matcha)">✓ Aciertos: ${appState.jlptScore}</span>
      </div>
      <div class="progress-track" style="margin-bottom:16px;height:10px">
        <div class="progress-fill" style="width:${pct}%;background:linear-gradient(90deg,var(--vermilion),var(--gold))"></div>
      </div>

      <div class="card quiz-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
          <span class="unit-pill" style="background:var(--indigo)">${q.section}</span>
          <button class="btn btn-soft btn-sm" data-speak="${q.spoken}">🔊 Escuchar</button>
        </div>

        <div class="quiz-sentence">${formatted}</div>
        <p style="font-size:13.5px;color:var(--ink-soft);font-style:italic">“${q.translation}”</p>

        <div class="quiz-options">
          ${q.options
            .map((opt, idx) => {
              let cls = '';
              if (answered) {
                if (idx === q.correct) cls = 'is-correct';
                else if (idx === appState.jlptChoice) cls = 'is-wrong';
              }
              return `
                <button class="quiz-opt ${cls}" data-jlpt-opt="${idx}" ${answered ? 'disabled' : ''}>
                  <span class="quiz-opt-num">${idx + 1}</span>
                  <span>${opt}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          answered
            ? `<div class="feedback-banner ${isOk ? 'ok' : 'ko'}">
                <div><strong>${isOk ? '✨ ¡Excelente!' : '📌 Explicación:'}</strong> ${q.explanation}</div>
                <button class="btn btn-primary btn-sm" id="btn-jlpt-next">
                  ${appState.jlptIndex + 1 >= total ? 'Ver resultado 🏆' : 'Siguiente →'}
                </button>
              </div>`
            : ''
        }
      </div>
    </div>
  `;
}

// ============================================================================
// MAIN RENDER & EVENT DELEGATION
// ============================================================================
function render() {
  if (appState.view === 'home') root.innerHTML = renderHome();
  else if (appState.view === 'explore') root.innerHTML = renderExplore();
  else if (appState.view === 'flashcards') root.innerHTML = renderFlashcards();
  else if (appState.view === 'dojo') {
    root.innerHTML = renderDojo();
    mountDojoCanvas();
  } else if (appState.view === 'games') root.innerHTML = renderGames();
  else if (appState.view === 'jlpt') root.innerHTML = renderJlpt();

  bindViewEvents();
  syncHud();
}

function bindViewEvents() {
  // Home poke Kuro-Sensei
  const pokeBtn = document.getElementById('btn-poke-sensei');
  if (pokeBtn) {
    pokeBtn.onclick = () => {
      const senseiLines = ['いらっしゃいませ！', 'すごい！', 'かんぺき！', 'だいじょうぶ！'];
      sound.speakJa(senseiLines[appState.senseiQuoteIdx % senseiLines.length]);
      appState.senseiQuoteIdx = (appState.senseiQuoteIdx + 1) % SENSEI_QUOTES.welcome.length;
      const bubble = document.getElementById('sensei-bubble-text');
      if (bubble) {
        bubble.textContent = SENSEI_QUOTES.welcome[appState.senseiQuoteIdx];
        bubble.style.animation = 'none';
        void bubble.offsetWidth;
        bubble.style.animation = 'bubblePop 0.35s var(--spring)';
      }
    };
  }

  // Explore search
  const searchInput = document.getElementById('explore-search');
  if (searchInput) {
    searchInput.oninput = (e) => {
      appState.exploreQuery = e.target.value;
      const pos = e.target.selectionStart;
      render();
      const again = document.getElementById('explore-search');
      if (again) {
        again.focus();
        again.setSelectionRange(pos, pos);
      }
    };
  }

  // Flashcards controls
  const fcFlip = document.getElementById('fc-flip-trigger');
  if (fcFlip) {
    fcFlip.onclick = (e) => {
      if (e.target.closest('[data-speak]')) return;
      appState.fcFlipped = !appState.fcFlipped;
      sound.playFlip();
      fcFlip.querySelector('.fc-card')?.classList.toggle('is-flipped', appState.fcFlipped);
    };
  }
  const fcRev = document.getElementById('btn-fc-reverse');
  if (fcRev) {
    fcRev.onclick = () => {
      appState.fcReverse = !appState.fcReverse;
      appState.fcFlipped = false;
      sound.playTap();
      render();
    };
  }
  const fcPrev = document.getElementById('btn-fc-prev');
  if (fcPrev) {
    fcPrev.onclick = () => {
      appState.fcIndex = (appState.fcIndex - 1 + appState.fcQueue.length) % appState.fcQueue.length;
      appState.fcFlipped = false;
      sound.playTap();
      render();
    };
  }
  const fcNext = document.getElementById('btn-fc-next');
  if (fcNext) {
    fcNext.onclick = () => {
      appState.fcIndex = (appState.fcIndex + 1) % appState.fcQueue.length;
      appState.fcFlipped = false;
      sound.playTap();
      render();
    };
  }

  // Dojo controls
  const undoBtn = document.getElementById('btn-dojo-undo');
  if (undoBtn) undoBtn.onclick = () => { sound.playTap(); appState.dojoCanvas?.undo(); };
  const clearBtn = document.getElementById('btn-dojo-clear');
  if (clearBtn) {
    clearBtn.onclick = () => {
      sound.playTap();
      appState.dojoStampShown = false;
      appState.dojoCanvas?.clear();
      document.querySelector('.dojo-hanko-stamp')?.remove();
    };
  }
  const ghostBtn = document.getElementById('btn-dojo-ghost');
  if (ghostBtn) {
    ghostBtn.onclick = () => {
      appState.dojoShowGhost = !appState.dojoShowGhost;
      sound.playTap();
      ghostBtn.textContent = appState.dojoShowGhost ? '👁️ Ocultar guía' : '👁️ Mostrar guía';
      const k = KANJIS.find((x) => x.id === appState.dojoKanjiId) || KANJIS[0];
      updateDojoGuideAndStatus(k, appState.dojoCanvas?.strokes.length || 0);
    };
  }
  const replayBtn = document.getElementById('btn-dojo-replay');
  if (replayBtn) {
    replayBtn.onclick = () => {
      sound.playTap();
      const k = KANJIS.find((x) => x.id === appState.dojoKanjiId) || KANJIS[0];
      const box = document.getElementById('dojo-order-box');
      if (box) {
        box.innerHTML = buildStrokeOrderSvg(k, false);
        void box.offsetWidth;
        box.innerHTML = buildStrokeOrderSvg(k, true);
      }
    };
  }
  const stampBtn = document.getElementById('btn-dojo-stamp');
  if (stampBtn) {
    stampBtn.onclick = () => {
      const k = KANJIS.find((x) => x.id === appState.dojoKanjiId) || KANJIS[0];
      const done = appState.dojoCanvas?.strokes.length || 0;
      if (done < k.strokes) return;
      sound.playStamp();
      appState.dojoStampShown = true;
      const avg = appState.dojoCanvas?.getAverageScore() || 100;
      const pad = document.getElementById('dojo-pad-wrap');
      if (pad && !pad.querySelector('.dojo-hanko-stamp')) {
        const seal = document.createElement('div');
        seal.className = 'dojo-hanko-stamp';
        seal.textContent = '優';
        pad.appendChild(seal);
      }
      stampBtn.disabled = true;
      stampBtn.classList.remove('is-ready');
      const res = state.markBrushed(appState.dojoKanjiId);
      launchConfetti(window.innerWidth * 0.55, window.innerHeight * 0.45, 42);
      handleXpFeedback(res, `💮 ¡Sellado (${avg}% precisión)! +15 XP`);
      // Mark brushed checkmark in sidebar without wiping user's drawing
      document.querySelector(`[data-dojo-pick="${k.id}"]`)?.classList.add('brushed');
    };
  }

  // Minigames buttons
  const matchRestart = document.getElementById('btn-match-restart');
  if (matchRestart) {
    matchRestart.onclick = () => {
      sound.playTap();
      initMatchBoard();
      render();
    };
  }
  const builderClear = document.getElementById('btn-builder-clear');
  if (builderClear) {
    builderClear.onclick = () => {
      sound.playTap();
      appState.builderPicked = [];
      appState.builderStatus = null;
      render();
    };
  }
  const builderNext = document.getElementById('btn-builder-next');
  if (builderNext) {
    builderNext.onclick = () => {
      sound.playTap();
      appState.builderIndex = (appState.builderIndex + 1) % BUILDER_PUZZLES.length;
      appState.builderPicked = [];
      appState.builderStatus = null;
      render();
    };
  }
  const readingNext = document.getElementById('btn-reading-next');
  if (readingNext) {
    readingNext.onclick = () => {
      sound.playTap();
      appState.readingIndex = (appState.readingIndex + 1) % READING_SENTENCES.length;
      appState.readingChoice = null;
      render();
    };
  }
  const jlptNext = document.getElementById('btn-jlpt-next');
  if (jlptNext) {
    jlptNext.onclick = () => {
      sound.playTap();
      if (appState.jlptIndex + 1 >= appState.jlptQuestions.length) {
        const total = appState.jlptQuestions.length;
        const pct = Math.round((appState.jlptScore / total) * 100);
        const rank = pct >= 90 ? 'S' : pct >= 75 ? 'A' : pct >= 60 ? 'B' : 'C';
        state.recordJlptResult(appState.jlptScore, total, rank);
        appState.jlptMode = 'done';
        sound.playFanfare();
        if (pct >= 70) launchConfetti(window.innerWidth / 2, window.innerHeight * 0.3, 95);
        render();
      } else {
        appState.jlptIndex += 1;
        appState.jlptChoice = null;
        render();
      }
    };
  }
}

// Global Click Delegation
document.addEventListener('click', (e) => {
  // Audio speak button
  const speakEl = e.target.closest('[data-speak]');
  if (speakEl) {
    e.stopPropagation();
    speakEl.classList.add('is-speaking');
    setTimeout(() => speakEl.classList.remove('is-speaking'), 700);
    sound.speakJa(speakEl.dataset.speak);
    return;
  }

  // Nav pills
  const navBtn = e.target.closest('[data-nav]');
  if (navBtn) {
    navigate(navBtn.dataset.nav);
    return;
  }

  // Unit shortcuts
  const goExp = e.target.closest('[data-goto-explore]');
  if (goExp) {
    navigate('explore', { unit: Number(goExp.dataset.gotoExplore) });
    return;
  }
  const goFc = e.target.closest('[data-goto-fc]');
  if (goFc) {
    navigate('flashcards', { unit: Number(goFc.dataset.gotoFc) });
    return;
  }

  // Open Kanji Studio Modal
  const openK = e.target.closest('[data-open-kanji]');
  if (openK) {
    openKanjiModal(openK.dataset.openKanji);
    return;
  }

  // Explore unit filter
  const expUnit = e.target.closest('[data-exp-unit]');
  if (expUnit) {
    sound.playTap();
    appState.exploreUnit = expUnit.dataset.expUnit === 'all' ? 'all' : Number(expUnit.dataset.expUnit);
    render();
    return;
  }

  // Rate kanji inside Modal
  const rateModal = e.target.closest('[data-rate-kanji]');
  if (rateModal) {
    const id = Number(rateModal.dataset.rateKanji);
    const lv = Number(rateModal.dataset.rateLv);
    const res = state.rateKanji(id, lv);
    if (lv === 3) {
      sound.playStamp();
      launchConfetti(window.innerWidth / 2, window.innerHeight * 0.4, 30);
    } else {
      sound.playCorrect(lv);
    }
    handleXpFeedback(res, lv === 3 ? '🌟 ¡Kanji Dominado! +18 XP' : lv === 2 ? '👍 ¡Bien! +12 XP' : '📝 En repaso +6 XP');
    openKanjiModal(id);
    render();
    return;
  }

  // Flashcards unit filter & rating
  const fcUnitBtn = e.target.closest('[data-fc-unit]');
  if (fcUnitBtn) {
    sound.playTap();
    appState.fcUnit = fcUnitBtn.dataset.fcUnit === 'all' ? 'all' : Number(fcUnitBtn.dataset.fcUnit);
    buildFlashcardQueue();
    render();
    return;
  }
  const fcRate = e.target.closest('[data-fc-rate]');
  if (fcRate) {
    const lv = Number(fcRate.dataset.fcRate);
    const k = appState.fcQueue[appState.fcIndex % appState.fcQueue.length];
    const res = state.rateKanji(k.id, lv);
    if (lv === 3) sound.playStamp();
    else sound.playCorrect(lv);
    handleXpFeedback(res, lv === 3 ? '🌟 ¡Dominado! +18 XP' : lv === 2 ? '👍 +12 XP' : '🔁 Repasar +6 XP');
    appState.fcIndex = (appState.fcIndex + 1) % appState.fcQueue.length;
    appState.fcFlipped = false;
    render();
    return;
  }

  // Dojo kanji pick & ink color
  const dojoPick = e.target.closest('[data-dojo-pick]');
  if (dojoPick) {
    sound.playTap();
    appState.dojoKanjiId = Number(dojoPick.dataset.dojoPick);
    appState.dojoStampShown = false;
    render();
    return;
  }
  const inkSwatch = e.target.closest('[data-ink]');
  if (inkSwatch) {
    sound.playTap();
    appState.dojoInkColor = inkSwatch.dataset.ink;
    appState.dojoCanvas?.setInkColor(appState.dojoInkColor);
    document.querySelectorAll('.swatch').forEach((s) => s.classList.toggle('active', s.dataset.ink === appState.dojoInkColor));
    return;
  }

  // Game tabs
  const gameTab = e.target.closest('[data-game-tab]');
  if (gameTab) {
    sound.playTap();
    appState.gameTab = gameTab.dataset.gameTab;
    render();
    return;
  }

  // Match game interactions
  const matchUnitBtn = e.target.closest('[data-match-unit]');
  if (matchUnitBtn) {
    sound.playTap();
    appState.matchUnit = matchUnitBtn.dataset.matchUnit === 'all' ? 'all' : Number(matchUnitBtn.dataset.matchUnit);
    initMatchBoard();
    render();
    return;
  }
  const matchTileBtn = e.target.closest('[data-match-uid]');
  if (matchTileBtn) {
    const tile = appState.matchTiles.find((t) => t.uid === matchTileBtn.dataset.matchUid);
    if (!tile || appState.matchMatchedIds.has(tile.kanjiId)) return;

    if (!appState.matchSelected) {
      sound.playTap();
      appState.matchSelected = tile;
      render();
      return;
    }
    if (appState.matchSelected.uid === tile.uid) {
      appState.matchSelected = null;
      render();
      return;
    }

    if (appState.matchSelected.kanjiId === tile.kanjiId && appState.matchSelected.type !== tile.type) {
      appState.matchMatchedIds.add(tile.kanjiId);
      appState.matchCombo += 1;
      appState.matchScore += 100 + appState.matchCombo * 25;
      appState.matchSelected = null;
      sound.playCorrect(appState.matchCombo);
      const k = KANJIS.find((x) => x.id === tile.kanjiId);
      if (k) sound.speakJa(k.compounds[0]?.reading || k.kun[0] || k.on[0]);

      if (appState.matchMatchedIds.size === appState.matchTiles.length / 2) {
        appState.matchDone = true;
        state.recordMatchScore(appState.matchScore);
        sound.playFanfare();
        launchConfetti(window.innerWidth / 2, window.innerHeight * 0.35, 75);
        showToast(`⚡ ¡Victoria! +${Math.min(60, Math.max(15, Math.round(appState.matchScore / 20)))} XP`, 'xp');
      }
      render();
    } else {
      appState.matchCombo = 0;
      appState.matchMistakes += 1;
      appState.matchSelected = null;
      sound.playWrong();
      matchTileBtn.classList.add('wrong');
      setTimeout(() => render(), 340);
    }
    return;
  }

  // Compound Builder pick / unpick
  const bPick = e.target.closest('[data-builder-pick]');
  if (bPick) {
    const p = BUILDER_PUZZLES[appState.builderIndex % BUILDER_PUZZLES.length];
    const poolIdx = Number(bPick.dataset.builderPick);
    if (appState.builderPicked.length < p.answer.length) {
      sound.playTap();
      appState.builderPicked.push(poolIdx);
      appState.builderStatus = null;
      if (appState.builderPicked.length === p.answer.length) {
        const built = appState.builderPicked.map((i) => p.pool[i]);
        const ok = built.every((ch, i) => ch === p.answer[i]);
        appState.builderStatus = ok ? 'ok' : 'ko';
        if (ok) {
          sound.playCorrect(3);
          sound.speakJa(p.reading);
          state.recordBuilderSolved(p.id);
          launchConfetti(window.innerWidth / 2, window.innerHeight * 0.42, 34);
          showToast('🧩 ¡Palabra construida! +14 XP', 'xp');
        } else {
          sound.playWrong();
        }
      }
      render();
    }
    return;
  }
  const bUnpick = e.target.closest('[data-builder-unpick]');
  if (bUnpick && appState.builderStatus !== 'ok') {
    const slotIdx = Number(bUnpick.dataset.builderUnpick);
    if (appState.builderPicked[slotIdx] !== undefined) {
      sound.playTap();
      appState.builderPicked.splice(slotIdx, 1);
      appState.builderStatus = null;
      render();
    }
    return;
  }

  // Reading quiz choice
  const rOpt = e.target.closest('[data-reading-opt]');
  if (rOpt) {
    const idx = Number(rOpt.dataset.readingOpt);
    const item = READING_SENTENCES[appState.readingIndex % READING_SENTENCES.length];
    appState.readingChoice = idx;
    if (idx === item.correct) {
      sound.playCorrect(2);
      sound.speakJa(item.spoken);
      state.recordReadingSolved(item.id);
      showToast('📖 ¡Lectura perfecta! +14 XP', 'xp');
    } else {
      sound.playWrong();
    }
    render();
    return;
  }

  // JLPT start & choice
  const startJ = e.target.closest('[data-start-jlpt]');
  if (startJ) {
    startJlpt(startJ.dataset.startJlpt);
    return;
  }
  const jOpt = e.target.closest('[data-jlpt-opt]');
  if (jOpt) {
    const idx = Number(jOpt.dataset.jlptOpt);
    const q = appState.jlptQuestions[appState.jlptIndex];
    appState.jlptChoice = idx;
    if (idx === q.correct) {
      appState.jlptScore += 1;
      sound.playCorrect(3);
    } else {
      sound.playWrong();
    }
    render();
    return;
  }
});

// Close modal on backdrop click or Escape; Keyboard shortcuts for flashcards
modalBackdrop.addEventListener('click', (e) => {
  if (e.target === modalBackdrop) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !modalBackdrop.classList.contains('hidden')) {
    closeModal();
    return;
  }
  if (appState.view === 'flashcards' && modalBackdrop.classList.contains('hidden')) {
    if (e.code === 'Space') {
      e.preventDefault();
      document.getElementById('fc-flip-trigger')?.click();
    } else if (['1', '2', '3'].includes(e.key)) {
      document.querySelector(`[data-fc-rate="${e.key}"]`)?.click();
    }
  }
});

// Sound toggle
document.getElementById('btn-sound').addEventListener('click', () => {
  sound.toggleMute();
  syncHud();
});

// Boot Application
initSakuraCanvas();
render();

// Auto-load any newly dropped kanji_<id>.(jpg|png|webp) files from assets/images/kanji/
fetch('/api/kanji-art')
  .then((r) => (r.ok ? r.json() : null))
  .then((map) => {
    if (!map) return;
    let changed = false;
    for (const [id, src] of Object.entries(map)) {
      if (KANJI_ART[id] !== src) {
        KANJI_ART[id] = src;
        changed = true;
      }
    }
    if (changed) render();
  })
  .catch(() => {});
