import chapter1 from "./data/study_book/mm/chapter1.json";
import chapter2 from "./data/study_book/mm/chapter2.json";
import chapter3 from "./data/study_book/mm/chapter3.json";
import chapter4 from "./data/study_book/mm/chapter4.json";
import chapter5 from "./data/study_book/mm/chapter5.json";
import chapter6 from "./data/study_book/mm/chapter6.json";
import chapter7 from "./data/study_book/mm/chapter7.json";
import chapter8 from "./data/study_book/mm/chapter8.json";
import chapter9 from "./data/study_book/mm/chapter9.json";

const translations = new Map([
  [1, chapter1],
  [2, chapter2],
  [3, chapter3],
  [4, chapter4],
  [5, chapter5],
  [6, chapter6],
  [7, chapter7],
  [8, chapter8],
  [9, chapter9],
]);

const pageTranslations = new Map();

function indexPageTranslations(batch) {
  if (!batch || !Array.isArray(batch.pages)) return;
  for (const page of batch.pages) {
    if (page?.pdfPage == null) continue;
    pageTranslations.set(
      batch.bookId + ":" + page.pdfPage,
      {
        ...page,
        batchId: batch.batchId,
        chapterNumber: batch.chapterNumber,
        bookId: batch.bookId,
        status: batch.status,
        note: batch.note,
      },
    );
  }
}

const fullPageModules = import.meta.glob(
  "./data/study_book/mm/full/*.json",
  { eager: true, import: "default" },
);

for (const batch of Object.values(fullPageModules)) {
  indexPageTranslations(batch);
}

export function getChapterTranslation(chapterNumber) {
  return translations.get(Number(chapterNumber)) ?? null;
}

export function hasChapterTranslation(chapterNumber) {
  return translations.has(Number(chapterNumber));
}

export function getTranslatedChapters() {
  return [...translations.keys()];
}

export function getPageTranslation(bookId, chapterNumber, pdfPage) {
  const translation = pageTranslations.get(
    bookId + ":" + Number(pdfPage),
  );
  if (!translation) return null;
  return Number(translation.chapterNumber) === Number(chapterNumber)
    ? translation
    : null;
}

export function getTranslatedPageNumbers(bookId) {
  return [...pageTranslations.keys()]
    .filter((key) => key.startsWith(bookId + ":"))
    .map((key) => Number(key.split(":")[1]))
    .sort((a, b) => a - b);
}
