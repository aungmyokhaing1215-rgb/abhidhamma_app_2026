import { getAllParicchedas } from "./abhidhammaLoader";
import { readReadPages } from "./studyBookState";
import {
  BOOK_PAGE_CHAPTER,
  STUDY_BOOK_META,
  getStudyBookChapterRanges,
} from "./studyBookMeta";

export const BOOKMARK_KEY = "abhidhamma:bookmarked-chapters:v1";
export const SECTION_BOOKMARK_KEY = "abhidhamma:bookmarked-sections:v1";
export const READ_SECTIONS_KEY = "abhidhamma:read-sections:v1";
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

const BOOK_PAGE_TOTALS_BY_CHAPTER = new Map();
for (const meta of STUDY_BOOK_META) {
  for (const [chapterNumber, range] of getStudyBookChapterRanges(
    meta.id,
  )) {
    const pageCount = range.endPage - range.startPage + 1;
    BOOK_PAGE_TOTALS_BY_CHAPTER.set(
      chapterNumber,
      (BOOK_PAGE_TOTALS_BY_CHAPTER.get(chapterNumber) ?? 0) + pageCount,
    );
  }
}

export function sectionProgressKey(chapterNumber, section) {
  const sectionId =
    typeof section === "string"
      ? section
      : section?.id || section?.titlePali || "";
  return String(chapterNumber) + ":" + String(sectionId);
}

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

export function readReadSections() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(READ_SECTIONS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((entry) => typeof entry === "string")
      : [];
  } catch {
    return [];
  }
}

function writeReadSections(next) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    window.localStorage.setItem(READ_SECTIONS_KEY, JSON.stringify(next));
    notifyProgressChange();
    return true;
  } catch {
    return false;
  }
}

export function toggleSectionRead(chapterNumber, sectionId) {
  if (sectionId == null || sectionId === "") return readReadSections();
  const key = String(chapterNumber) + ":" + String(sectionId);
  const current = readReadSections();
  const next = current.includes(key)
    ? current.filter((entry) => entry !== key)
    : [...current, key];
  writeReadSections(next);
  return next;
}

export function markSectionsRead(chapterNumber, sectionIds, read = true) {
  const current = readReadSections();
  const keys = (sectionIds ?? [])
    .filter((entry) => entry != null && entry !== "")
    .map((sectionId) => String(chapterNumber) + ":" + String(sectionId));
  let next;
  if (read) {
    next = [...new Set([...current, ...keys])];
  } else {
    const remove = new Set(keys);
    next = current.filter((entry) => !remove.has(entry));
  }
  writeReadSections(next);
  return next;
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
      return { attempted: 0, correct: 0, topics: {}, chapters: {} };
    }
    const raw = window.localStorage.getItem(QUIZ_SCORE_KEY);
    if (!raw) return { attempted: 0, correct: 0, topics: {}, chapters: {} };
    const parsed = JSON.parse(raw);
    const topics =
      parsed?.topics && typeof parsed.topics === "object"
        ? parsed.topics
        : {};
    const chapters =
      parsed?.chapters && typeof parsed.chapters === "object"
        ? parsed.chapters
        : {};

    return {
      attempted: Number(parsed?.attempted) || 0,
      correct: Number(parsed?.correct) || 0,
      topics,
      chapters,
    };
  } catch {
    return { attempted: 0, correct: 0, topics: {}, chapters: {} };
  }
}

function percentOf(part, total) {
  if (!total) return 0;
  return Math.min(100, Math.round((part / total) * 100));
}

const CHAPTER_SECTION_KEYS = new Map(
  PROGRESS_CHAPTERS.map((chapter) => {
    const keys = new Set(
      (chapter.sections ?? []).map((section) =>
        sectionProgressKey(chapter.number, section),
      ),
    );
    return [chapter.number, keys];
  }),
);

export function getPerChapterProgress() {
  const readSections = new Set(readReadSections());
  const readPages = new Set(readReadPages());
  const quiz = readQuizScore();

  const readPageCountByChapter = new Map();
  for (const key of readPages) {
    const chapterNumber = BOOK_PAGE_CHAPTER.get(key);
    if (chapterNumber == null) continue;
    readPageCountByChapter.set(
      chapterNumber,
      (readPageCountByChapter.get(chapterNumber) ?? 0) + 1,
    );
  }

  return PROGRESS_CHAPTERS.map((chapter) => {
    const chapterNumber = chapter.number;
    const validSectionKeys = CHAPTER_SECTION_KEYS.get(chapterNumber);
    const totalSections = validSectionKeys?.size ?? 0;
    let readSectionsCount = 0;
    if (validSectionKeys) {
      for (const key of validSectionKeys) {
        if (readSections.has(key)) readSectionsCount += 1;
      }
    }

    const totalPages =
      BOOK_PAGE_TOTALS_BY_CHAPTER.get(chapterNumber) ?? 0;
    const readPagesCount =
      readPageCountByChapter.get(chapterNumber) ?? 0;
    const quizChapter =
      quiz.chapters?.[String(chapterNumber)] ??
      quiz.chapters?.[chapterNumber] ??
      null;
    const quizAttempted = Number(quizChapter?.attempted) || 0;
    const quizCorrect = Number(quizChapter?.correct) || 0;

    const sectionPercent = percentOf(readSectionsCount, totalSections);
    const pagePercent = percentOf(readPagesCount, totalPages);
    const quizPercent = percentOf(quizCorrect, quizAttempted);

    return {
      number: chapterNumber,
      nameMyanmar: chapter.nameMyanmar,
      phase: chapter.phase,
      totalSections,
      readSections: readSectionsCount,
      sectionPercent,
      totalPages,
      readPages: readPagesCount,
      pagePercent,
      quizAttempted,
      quizCorrect,
      quizPercent,
      overallPercent: Math.round(
        (sectionPercent + pagePercent + quizPercent) / 3,
      ),
    };
  });
}

export function getLearningProgress() {
  const bookmarked = readBookmarkedChapters();
  const bookmarkedSections = readBookmarkedSections();
  const quiz = readQuizScore();
  const chapterProgress = getPerChapterProgress();
  const chapterAveragePercent = chapterProgress.length
    ? Math.round(
        chapterProgress.reduce(
          (total, chapter) => total + chapter.overallPercent,
          0,
        ) / chapterProgress.length,
      )
    : 0;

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
    chapterProgress,
    chapterAveragePercent,
    overallPercent: Math.round(
      (bookmarkPercent + sectionPercent + quizPercent) / 3,
    ),
  };
}

export function notifyProgressChange() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event(PROGRESS_EVENT));
}
