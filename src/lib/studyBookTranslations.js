import chapter1 from "./data/study_book/mm/chapter1.json";

const translations = new Map([[1, chapter1]]);

export function getChapterTranslation(chapterNumber) {
  return translations.get(Number(chapterNumber)) ?? null;
}

export function hasChapterTranslation(chapterNumber) {
  return translations.has(Number(chapterNumber));
}

export function getTranslatedChapters() {
  return [...translations.keys()];
}
