import { getAllParicchedas } from "./abhidhammaLoader";

export const BOOKMARK_KEY = "abhidhamma:bookmarked-chapters:v1";
export const SECTION_BOOKMARK_KEY = "abhidhamma:bookmarked-sections:v1";
export const QUIZ_SCORE_KEY = "abhidhamma:study-score:v1";
export const PROGRESS_EVENT = "abhidhamma:progress-changed";

const PROGRESS_CHAPTERS = getAllParicchedas();
const TOTAL_CHAPTERS = PROGRESS_CHAPTERS.length || 9;
const TOTAL_SECTIONS =
  PROGRESS_CHAPTERS.reduce(
    (total, chapter) => total + (chapter.sections?.length ?? 0),
    0,
  ) || 1;
const QUIZ_TARGET = 10;

export function readBookmarkedChapters() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(BOOKMARK_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((entry) => Number(entry))
      .filter((entry) => Number.isFinite(entry));
  } catch {
    return [];
  }
}

export function readBookmarkedSections() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(SECTION_BOOKMARK_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((entry) => typeof entry === "string")
      : [];
  } catch {
    return [];
  }
}

export function toggleSectionBookmark(chapterNumber, sectionId) {
  if (sectionId == null || sectionId === "") return [];
  const key = String(chapterNumber) + ":" + String(sectionId);
  const current = readBookmarkedSections();
  const next = current.includes(key)
    ? current.filter((entry) => entry !== key)
    : [...current, key];

  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(
        SECTION_BOOKMARK_KEY,
        JSON.stringify(next),
      );
      notifyProgressChange();
    }
  } catch {
    return current;
  }

  return next;
}

export function readQuizScore() {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return { attempted: 0, correct: 0, topics: {} };
    }
    const raw = window.localStorage.getItem(QUIZ_SCORE_KEY);
    if (!raw) return { attempted: 0, correct: 0, topics: {} };
    const parsed = JSON.parse(raw);
    const topics =
      parsed?.topics && typeof parsed.topics === "object"
        ? parsed.topics
        : {};

    return {
      attempted: Number(parsed?.attempted) || 0,
      correct: Number(parsed?.correct) || 0,
      topics,
    };
  } catch {
    return { attempted: 0, correct: 0, topics: {} };
  }
}

export function getLearningProgress() {
  const bookmarked = readBookmarkedChapters();
  const bookmarkedSections = readBookmarkedSections();
  const quiz = readQuizScore();

  const bookmarkPercent = Math.min(
    100,
    Math.round((bookmarked.length / TOTAL_CHAPTERS) * 100),
  );
  const sectionPercent = Math.min(
    100,
    Math.round((bookmarkedSections.length / TOTAL_SECTIONS) * 100),
  );
  const quizPercent = Math.min(
    100,
    Math.round((quiz.correct / QUIZ_TARGET) * 100),
  );

  const quizTopics = Object.entries(quiz.topics)
    .map(([topic, value]) => ({
      topic,
      attempted: Number(value?.attempted) || 0,
      correct: Number(value?.correct) || 0,
    }))
    .filter((entry) => entry.attempted > 0)
    .sort(
      (a, b) =>
        b.attempted - a.attempted ||
        b.correct / b.attempted - a.correct / a.attempted,
    )
    .slice(0, 6);

  return {
    bookmarkedChapters: bookmarked.length,
    totalChapters: TOTAL_CHAPTERS,
    bookmarkPercent,
    bookmarkedSections: bookmarkedSections.length,
    totalSections: TOTAL_SECTIONS,
    sectionPercent,
    quizCorrect: quiz.correct,
    quizAttempted: quiz.attempted,
    quizTarget: QUIZ_TARGET,
    quizPercent,
    quizTopics,
    overallPercent: Math.round(
      (bookmarkPercent + sectionPercent + quizPercent) / 3,
    ),
  };
}

export function notifyProgressChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}
