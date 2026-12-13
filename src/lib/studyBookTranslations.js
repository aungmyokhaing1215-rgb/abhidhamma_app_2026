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

export function getChapterTranslation(chapterNumber) {
  return translations.get(Number(chapterNumber)) ?? null;
}

export function hasChapterTranslation(chapterNumber) {
  return translations.has(Number(chapterNumber));
}

export function getTranslatedChapters() {
  return [...translations.keys()];
}
