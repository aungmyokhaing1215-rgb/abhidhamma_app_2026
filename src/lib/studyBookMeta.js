export const STUDY_BOOK_META = [
  {
    id: "narada",
    title: "A Manual of Abhidhamma",
    subtitle: "Abhidhammattha Saṅgaha",
    author: "Narada Maha Thera",
    description:
      "Pali text with English translation and explanatory notes by Narada Maha Thera.",
    chapterStarts: [16, 97, 166, 231, 265, 322, 361, 396, 430],
    tocPages: [5, 8],
    pageCount: 486,
  },
  {
    id: "bodhi",
    title: "A Comprehensive Manual of Abhidhamma",
    subtitle: "Abhidhammattha Saṅgaha",
    author: "Bhikkhu Bodhi (General Editor)",
    description:
      "The Abhidhammattha Sangaha with Pali text, English translation, and explanatory guide.",
    chapterStarts: [50, 103, 141, 176, 212, 261, 291, 319, 356],
    tocPages: [10, 18],
    pageCount: 428,
  },
];

export function getStudyBookMeta(bookId) {
  return (
    STUDY_BOOK_META.find((book) => book.id === bookId) ?? null
  );
}

export function getStudyBookChapterRanges(bookId) {
  const meta = getStudyBookMeta(bookId);
  const ranges = new Map();
  if (!meta) return ranges;

  meta.chapterStarts.forEach((startPage, index) => {
    const nextStart = meta.chapterStarts[index + 1];
    ranges.set(index + 1, {
      startPage,
      endPage: nextStart != null ? nextStart - 1 : meta.pageCount,
    });
  });

  return ranges;
}

export const BOOK_PAGE_CHAPTER = (() => {
  const map = new Map();
  for (const meta of STUDY_BOOK_META) {
    for (const [chapterNumber, range] of getStudyBookChapterRanges(
      meta.id,
    )) {
      for (
        let page = range.startPage;
        page <= range.endPage;
        page += 1
      ) {
        map.set(meta.id + ":" + page, chapterNumber);
      }
    }
  }
  return map;
})();
