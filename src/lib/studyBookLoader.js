import naradaRaw from "./data/study_book/abhidhamma.md?raw";
import bodhiRaw from "./data/study_book/Comprehensive-Manual-of-Abhidhamma.md?raw";

const BOOK_DEFINITIONS = [
  {
    id: "narada",
    title: "A Manual of Abhidhamma",
    subtitle: "Abhidhammattha Saṅgaha",
    author: "Narada Maha Thera",
    description:
      "Pali text with English translation and explanatory notes by Narada Maha Thera.",
    chapterStarts: [16, 97, 166, 231, 265, 322, 361, 396, 430],
    raw: naradaRaw,
  },
  {
    id: "bodhi",
    title: "A Comprehensive Manual of Abhidhamma",
    subtitle: "Abhidhammattha Saṅgaha",
    author: "Bhikkhu Bodhi (General Editor)",
    description:
      "The Abhidhammattha Sangaha with Pali text, English translation, and explanatory guide.",
    chapterStarts: [50, 103, 141, 176, 212, 261, 291, 319, 356],
    raw: bodhiRaw,
  },
];

function cleanBookText(text) {
  let output = text.replace(/\r/g, "");

  const replacements = [
    [/â€“/g, "–"],
    [/â€”/g, "—"],
    [/â€˜/g, "‘"],
    [/â€™/g, "’"],
    [/â€œ/g, "“"],
    [/â€/g, "”"],
    [/Ã¯/g, "ṅ"],
    [/ï/g, "ṅ"],
    [/Ã/g, "ā"],
    [/±/g, "ā"],
    [/µ/g, "ṭ"],
    [/º/g, "ṇ"],
    [/½/g, "ṃ"],
    [/Â/g, ""],
  ];

  for (const [pattern, replacement] of replacements) {
    output = output.replace(pattern, replacement);
  }

  return output;
}

function parsePages(raw) {
  const pages = [];
  const marker = /^## Page (\d+)\s*$/gm;
  let match = marker.exec(raw);
  while (match) {
    const pageNumber = Number(match[1]);
    const start = match.index + match[0].length;
    const next = marker.exec(raw);
    const end = next ? next.index : raw.length;
    pages.push({
      number: pageNumber,
      text: cleanBookText(raw.slice(start, end).trim()),
    });
    match = next;
  }
  return pages;
}

function chapterForPage(pageNumber, starts) {
  let chapter = 0;
  starts.forEach((startPage, index) => {
    if (pageNumber >= startPage) chapter = index + 1;
  });
  return chapter;
}

function buildBook(definition) {
  const pages = parsePages(definition.raw).map((page) => ({
    ...page,
    chapterNumber: chapterForPage(page.number, definition.chapterStarts),
  }));

  const chapters = definition.chapterStarts.map((startPage, index) => {
    const number = index + 1;
    const endPage =
      definition.chapterStarts[index + 1] != null
        ? definition.chapterStarts[index + 1] - 1
        : pages[pages.length - 1]?.number ?? startPage;
    return {
      number,
      startPage,
      endPage,
      pages: pages.filter(
        (page) => page.number >= startPage && page.number <= endPage,
      ),
    };
  });

  return {
    id: definition.id,
    title: definition.title,
    subtitle: definition.subtitle,
    author: definition.author,
    description: definition.description,
    pageCount: pages.length,
    pages,
    chapters,
  };
}

const books = new Map(
  BOOK_DEFINITIONS.map((definition) => {
    const book = buildBook(definition);
    return [book.id, book];
  }),
);

function pageSnippet(text, index, radius = 90) {
  const start = Math.max(0, index - radius);
  const end = Math.min(text.length, index + radius);
  return text
    .slice(start, end)
    .replace(/\s+/g, " ")
    .trim();
}

export function getStudyBooks() {
  return [...books.values()].map((book) => ({
    id: book.id,
    title: book.title,
    subtitle: book.subtitle,
    author: book.author,
    description: book.description,
    pageCount: book.pageCount,
    chapters: book.chapters.map((chapter) => ({
      number: chapter.number,
      startPage: chapter.startPage,
      endPage: chapter.endPage,
    })),
  }));
}

export function getStudyBook(id) {
  return books.get(id) ?? null;
}

export function getStudyBookChapter(id, chapterNumber) {
  const book = getStudyBook(id);
  if (!book) return null;
  return (
    book.chapters.find(
      (chapter) => chapter.number === Number(chapterNumber),
    ) ?? null
  );
}

export function getStudyBookPage(id, pageNumber) {
  const book = getStudyBook(id);
  if (!book) return null;
  return (
    book.pages.find((page) => page.number === Number(pageNumber)) ?? null
  );
}

export function searchStudyBook(id, query, limit = 20, chapterNumber = null) {
  const book = getStudyBook(id);
  const needle = String(query ?? "").trim().toLowerCase();
  if (!book || !needle) return [];

  const chapterFilter =
    chapterNumber == null ? null : Number(chapterNumber);
  const results = [];
  for (const page of book.pages) {
    if (chapterFilter != null && page.chapterNumber !== chapterFilter) {
      continue;
    }
    const text = page.text.toLowerCase();
    const index = text.indexOf(needle);
    if (index === -1) continue;
    results.push({
      pageNumber: page.number,
      chapterNumber: page.chapterNumber,
      snippet: pageSnippet(page.text, index),
    });
    if (results.length >= limit) break;
  }
  return results;
}
