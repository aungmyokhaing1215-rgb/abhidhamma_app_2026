export const BOOKMARK_KEY = "abhidhamma:bookmarked-chapters:v1";
export const QUIZ_SCORE_KEY = "abhidhamma:study-score:v1";
export const PROGRESS_EVENT = "abhidhamma:progress-changed";

const TOTAL_CHAPTERS = 9;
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

export function readQuizScore() {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return { attempted: 0, correct: 0 };
    }
    const raw = window.localStorage.getItem(QUIZ_SCORE_KEY);
    if (!raw) return { attempted: 0, correct: 0 };
    const parsed = JSON.parse(raw);
    return {
      attempted: Number(parsed?.attempted) || 0,
      correct: Number(parsed?.correct) || 0,
    };
  } catch {
    return { attempted: 0, correct: 0 };
  }
}

export function getLearningProgress() {
  const bookmarked = readBookmarkedChapters();
  const quiz = readQuizScore();

  const bookmarkPercent = Math.min(
    100,
    Math.round((bookmarked.length / TOTAL_CHAPTERS) * 100),
  );
  const quizPercent = Math.min(
    100,
    Math.round((quiz.correct / QUIZ_TARGET) * 100),
  );

  return {
    bookmarkedChapters: bookmarked.length,
    totalChapters: TOTAL_CHAPTERS,
    bookmarkPercent,
    quizCorrect: quiz.correct,
    quizAttempted: quiz.attempted,
    quizTarget: QUIZ_TARGET,
    quizPercent,
    overallPercent: Math.round((bookmarkPercent + quizPercent) / 2),
  };
}

export function notifyProgressChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}
