// Persistent RPG & Spaced Repetition (SRS) State Manager

import { KANJIS, RANKS } from './data.js';

const STORAGE_KEY = 'kanji_quest_n5_state_v1';

const defaultState = () => ({
  xp: 0,
  streak: 1,
  lastStudyDate: new Date().toISOString().slice(0, 10),
  // mastery[kanjiId] = { level: 0..3 (0=nuevo, 1=repasando, 2=bien, 3=dominado), reviews: 0, brushed: false, nextDue: timestamp }
  mastery: {},
  bestMatchScore: 0,
  jlptBest: null, // { score, total, rank }
  builderSolved: [],
  readingSolved: [],
});

class AppState {
  constructor() {
    this.data = this._load();
    this._updateDailyStreak();
    this.listeners = new Set();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return { ...defaultState(), ...JSON.parse(raw) };
    } catch {
      return defaultState();
    }
  }

  _save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch {
      // Ignore storage quota issues
    }
    this.listeners.forEach((fn) => fn(this.data));
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  _updateDailyStreak() {
    const today = new Date().toISOString().slice(0, 10);
    if (this.data.lastStudyDate === today) return;
    const prev = new Date(this.data.lastStudyDate);
    const curr = new Date(today);
    const diffDays = Math.round((curr - prev) / 86400000);
    if (diffDays === 1) this.data.streak += 1;
    else if (diffDays > 1) this.data.streak = 1;
    this.data.lastStudyDate = today;
    this._save();
  }

  addXp(amount) {
    const beforeRank = this.getRank();
    this.data.xp += amount;
    const afterRank = this.getRank();
    this._save();
    return { leveledUp: afterRank.title !== beforeRank.title, newRank: afterRank };
  }

  getRank() {
    let current = RANKS[0];
    for (const r of RANKS) {
      if (this.data.xp >= r.minXp) current = r;
    }
    const idx = RANKS.indexOf(current);
    const next = RANKS[idx + 1] || null;
    const progress = next
      ? Math.min(100, Math.round(((this.data.xp - current.minXp) / (next.minXp - current.minXp)) * 100))
      : 100;
    return { ...current, next, progress };
  }

  getKanjiMastery(id) {
    return this.data.mastery[id] || { level: 0, reviews: 0, brushed: false, nextDue: 0 };
  }

  rateKanji(id, level) {
    // level: 1 (difícil), 2 (bien), 3 (dominado)
    const prev = this.getKanjiMastery(id);
    const intervalsMs = { 1: 60 * 1000, 2: 10 * 60 * 1000, 3: 24 * 60 * 60 * 1000 };
    this.data.mastery[id] = {
      ...prev,
      level,
      reviews: prev.reviews + 1,
      nextDue: Date.now() + (intervalsMs[level] || 60000),
    };
    const xpGain = level === 3 ? 18 : level === 2 ? 12 : 6;
    return this.addXp(xpGain);
  }

  markBrushed(id) {
    const prev = this.getKanjiMastery(id);
    const firstTime = !prev.brushed;
    this.data.mastery[id] = {
      ...prev,
      brushed: true,
      level: Math.max(prev.level, 1),
    };
    return this.addXp(firstTime ? 15 : 6);
  }

  getUnitStats(unitId) {
    const list = KANJIS.filter((k) => k.unit === unitId);
    const mastered = list.filter((k) => this.getKanjiMastery(k.id).level >= 3).length;
    const learning = list.filter((k) => {
      const lv = this.getKanjiMastery(k.id).level;
      return lv === 1 || lv === 2;
    }).length;
    const brushed = list.filter((k) => this.getKanjiMastery(k.id).brushed).length;
    const scorePct = Math.round(
      (list.reduce((acc, k) => acc + Math.min(3, this.getKanjiMastery(k.id).level), 0) / (list.length * 3)) * 100
    );
    return { total: list.length, mastered, learning, brushed, scorePct };
  }

  getOverallStats() {
    const mastered = KANJIS.filter((k) => this.getKanjiMastery(k.id).level >= 3).length;
    const brushed = KANJIS.filter((k) => this.getKanjiMastery(k.id).brushed).length;
    const due = KANJIS.filter((k) => {
      const m = this.getKanjiMastery(k.id);
      return m.level < 3 || m.nextDue <= Date.now();
    }).length;
    return { total: KANJIS.length, mastered, brushed, due };
  }

  recordBuilderSolved(id) {
    if (!this.data.builderSolved.includes(id)) {
      this.data.builderSolved.push(id);
      this.addXp(14);
    } else {
      this.addXp(4);
    }
  }

  recordReadingSolved(id) {
    if (!this.data.readingSolved.includes(id)) {
      this.data.readingSolved.push(id);
      this.addXp(14);
    } else {
      this.addXp(4);
    }
  }

  recordMatchScore(score) {
    if (score > this.data.bestMatchScore) this.data.bestMatchScore = score;
    this.addXp(Math.min(60, Math.max(15, Math.round(score / 20))));
  }

  recordJlptResult(score, total, rank) {
    if (!this.data.jlptBest || score >= this.data.jlptBest.score) {
      this.data.jlptBest = { score, total, rank };
    }
    this.addXp(score * 6);
  }

  resetProgress() {
    this.data = defaultState();
    this._save();
  }
}

export const state = new AppState();
