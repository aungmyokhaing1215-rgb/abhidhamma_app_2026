export const SRS_STORAGE_KEY = "abhidhamma:srs-state:v1";
export const SRS_NEW_PER_SESSION = 12;
export const SRS_SESSION_LIMIT = 20;
export const SRS_GRADES = ["again", "hard", "good", "easy"];

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;

function clampEase(value) {
  return Math.min(4, Math.max(1.3, value));
}

export function createSrsCardState() {
  return {
    phase: "new",
    step: 0,
    ease: 2.5,
    intervalDays: 0,
    reps: 0,
    lapses: 0,
    dueAt: 0,
    lastGrade: null,
    lastReviewedAt: null,
  };
}

export function normalizeSrsCardState(value) {
  const base = createSrsCardState();
  if (!value || typeof value !== "object") return base;
  return {
    phase: ["new", "learning", "review"].includes(value.phase)
      ? value.phase
      : base.phase,
    step: Math.max(0, Number(value.step) || 0),
    ease: clampEase(Number(value.ease) || base.ease),
    intervalDays: Math.max(0, Number(value.intervalDays) || 0),
    reps: Math.max(0, Number(value.reps) || 0),
    lapses: Math.max(0, Number(value.lapses) || 0),
    dueAt: Number(value.dueAt) || 0,
    lastGrade: SRS_GRADES.includes(value.lastGrade) ? value.lastGrade : null,
    lastReviewedAt: Number(value.lastReviewedAt) || 0,
  };
}

export function gradeSrsCard(previous, grade, now = Date.now()) {
  const state = normalizeSrsCardState(previous);
  if (!SRS_GRADES.includes(grade)) return state;

  const next = {
    ...state,
    reps: state.reps + 1,
    lastGrade: grade,
    lastReviewedAt: now,
  };

  if (grade === "again") {
    next.phase = "learning";
    next.step = 0;
    next.ease = clampEase(state.ease - 0.2);
    next.intervalDays = 0;
    next.dueAt = now + MINUTE_MS;
    next.lapses =
      state.phase === "review" ? state.lapses + 1 : state.lapses;
    return next;
  }

  if (grade === "hard") {
    next.ease = clampEase(state.ease - 0.15);
    if (state.phase === "review") {
      next.phase = "review";
      next.intervalDays = Math.max(
        1,
        Math.round(Math.max(state.intervalDays, 1) * 1.2),
      );
      next.dueAt = now + next.intervalDays * DAY_MS;
    } else {
      next.phase = "learning";
      next.step = state.step + 1;
      next.intervalDays = 0;
      next.dueAt = now + 6 * MINUTE_MS;
    }
    return next;
  }

  if (grade === "good") {
    if (state.phase === "review") {
      next.phase = "review";
      next.intervalDays = Math.max(
        1,
        Math.round(Math.max(state.intervalDays, 1) * state.ease),
      );
      next.dueAt = now + next.intervalDays * DAY_MS;
    } else if (state.step >= 1) {
      next.phase = "review";
      next.step = 0;
      next.intervalDays = 1;
      next.dueAt = now + DAY_MS;
    } else {
      next.phase = "learning";
      next.step = 1;
      next.intervalDays = 0;
      next.dueAt = now + 10 * MINUTE_MS;
    }
    return next;
  }

  next.ease = clampEase(state.ease + 0.15);
  if (state.phase === "review") {
    next.phase = "review";
    next.step = 0;
    next.intervalDays = Math.max(
      state.intervalDays + 1,
      Math.round(Math.max(state.intervalDays, 1) * state.ease * 1.3),
    );
    next.dueAt = now + next.intervalDays * DAY_MS;
  } else {
    next.phase = "review";
    next.step = 0;
    next.intervalDays = 4;
    next.dueAt = now + 4 * DAY_MS;
  }
  return next;
}

export function formatSrsInterval(ms) {
  const value = Math.max(0, Number(ms) || 0);
  const minutes = Math.round(value / MINUTE_MS);
  if (minutes < 60) return Math.max(1, minutes) + "m";
  const hours = Math.round(value / (60 * MINUTE_MS));
  if (hours < 24) return hours + "h";
  const days = Math.round(value / DAY_MS);
  if (days < 30) return days + "d";
  return Math.round(days / 30) + "mo";
}

export function previewSrsIntervals(state, now = Date.now()) {
  const preview = {};
  for (const grade of SRS_GRADES) {
    preview[grade] = formatSrsInterval(
      gradeSrsCard(state, grade, now).dueAt - now,
    );
  }
  return preview;
}

export function selectSrsQueue(
  cards,
  states = {},
  now = Date.now(),
  options = {},
) {
  const limit = options.limit ?? SRS_SESSION_LIMIT;
  const newLimit = options.newLimit ?? SRS_NEW_PER_SESSION;
  const due = [];
  const fresh = [];

  for (const card of cards ?? []) {
    const state = states?.[card.id];
    if (!state) {
      fresh.push(card);
      continue;
    }
    if (state.phase !== "new" && state.dueAt <= now) {
      due.push({ card, dueAt: state.dueAt });
    }
  }

  due.sort((a, b) => a.dueAt - b.dueAt);
  return [...due.map((entry) => entry.card), ...fresh.slice(0, newLimit)].slice(
    0,
    limit,
  );
}

export function summarizeSrsDeck(cards, states = {}, now = Date.now()) {
  let unseen = 0;
  let learning = 0;
  let review = 0;
  let due = 0;

  for (const card of cards ?? []) {
    const state = states?.[card.id];
    if (!state) {
      unseen += 1;
      continue;
    }
    if (state.phase === "learning") learning += 1;
    if (state.phase === "review") review += 1;
    if (state.dueAt <= now) due += 1;
  }

  return {
    total: (cards ?? []).length,
    unseen,
    learning,
    review,
    due,
  };
}

export function getNextSrsDueAt(cards, states = {}, now = Date.now()) {
  let earliest = null;
  for (const card of cards ?? []) {
    const state = states?.[card.id];
    if (!state) continue;
    if (state.dueAt > now && (earliest == null || state.dueAt < earliest)) {
      earliest = state.dueAt;
    }
  }
  return earliest;
}

export function getNextSrsDueLabel(cards, states = {}) {
  const now = Date.now();
  const dueAt = getNextSrsDueAt(cards, states, now);
  return dueAt == null ? null : formatSrsInterval(dueAt - now);
}

export function readSrsStates() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return {};
    const raw = window.localStorage.getItem(SRS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    return parsed;
  } catch {
    return {};
  }
}

export function writeSrsStates(states) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    window.localStorage.setItem(
      SRS_STORAGE_KEY,
      JSON.stringify(states ?? {}),
    );
    return true;
  } catch {
    return false;
  }
}
