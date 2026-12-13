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
    tocPages: [5, 8],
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
    tocPages: [10, 18],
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

const CHAPTER_WORDS = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
};

const ROMAN_CHAPTERS = {
  I: 1,
  II: 2,
  III: 3,
  IV: 4,
  V: 5,
  VI: 6,
  VII: 7,
  VIII: 8,
  IX: 9,
};

export function chapterNumberFromHeading(line) {
  const wordMatch = /^Chapter\s+(One|Two|Three|Four|Five|Six|Seven|Eight|Nine)\b/i.exec(
    line,
  );
  if (wordMatch) return CHAPTER_WORDS[wordMatch[1].toLowerCase()] ?? null;

  const romanMatch = /^CHAPTER\s+([IVX]+)\b/.exec(line);
  if (romanMatch) return ROMAN_CHAPTERS[romanMatch[1]] ?? null;

  return null;
}

function normalizeTitle(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

export function parseTocSections(pages, definition) {
  if (!Array.isArray(definition.tocPages)) return new Map();
  const tocText = pages
    .filter(
      (page) =>
        page.number >= definition.tocPages[0] &&
        page.number <= definition.tocPages[1],
    )
    .map((page) => page.text)
    .join("\n");

  const chapterTitles = new Map();
  let currentChapter = 0;

  for (const rawLine of tocText.split("\n")) {
    const line = rawLine.trim();
    if (!line) continue;

    const chapter = chapterNumberFromHeading(line);
    if (chapter) {
      currentChapter = chapter;
      continue;
    }
    if (!currentChapter || line.length < 4) continue;

    let title = line;
    if (definition.id === "narada") {
      const match = /^(.*?)\s*\.\s*\./.exec(line);
      if (!match) continue;
      title = match[1].trim();
    } else {
      if (line.length > 90) continue;
      if (
        /^(DETAILED CONTENTS|CONTENTS|A COMPREHENSIVE MANUAL|CHAPTER|COMPENDIUM|Para\.?|Page|TABLE|\d+([-–]\d+)?|[ivx]+)$/i.test(
          line,
        )
      ) {
        continue;
      }
      if (!/[A-Za-z]/.test(line)) continue;
      if (/[.,;:]$/.test(line)) continue;
    }

    if (title.length > 90) continue;
    if (/^(Diagrams?|Page|Preface|Contents|About this book)\b/i.test(title)) {
      continue;
    }
    if (title.split(/\s+/).length < 2) continue;

    const list = chapterTitles.get(currentChapter) ?? [];
    const normalized = normalizeTitle(title);
    if (normalized && !list.some((entry) => normalizeTitle(entry.title) === normalized)) {
      list.push({ title });
      chapterTitles.set(currentChapter, list);
    }
  }

  return chapterTitles;
}

function buildBook(definition) {
  const pages = parsePages(definition.raw).map((page) => ({
    ...page,
    chapterNumber: chapterForPage(page.number, definition.chapterStarts),
  }));
  const tocTitles = parseTocSections(pages, definition);

  const chapters = definition.chapterStarts.map((startPage, index) => {
    const number = index + 1;
    const endPage =
      definition.chapterStarts[index + 1] != null
        ? definition.chapterStarts[index + 1] - 1
        : pages[pages.length - 1]?.number ?? startPage;
    const chapterPages = pages.filter(
      (page) => page.number >= startPage && page.number <= endPage,
    );

    const located = [];
    let searchFrom = startPage;

    for (const entry of tocTitles.get(number) ?? []) {
      const needle = normalizeTitle(entry.title);
      if (!needle) continue;

      let matchedPage = null;
      const candidates = chapterPages.filter(
        (page) => page.number >= searchFrom,
      );

      for (const page of candidates) {
        const lines = page.text.split("\n");
        if (
          lines.some((line) => normalizeTitle(line) === needle)
        ) {
          matchedPage = page;
          break;
        }
      }

      if (!matchedPage) {
        for (const page of candidates) {
          const lines = page.text.split("\n");
          const match = lines.find((line) => {
            const normalized = normalizeTitle(line);
            return (
              normalized.includes(needle) &&
              normalized.length <= needle.length + 12
            );
          });
          if (match) {
            matchedPage = page;
            break;
          }
        }
      }

      if (matchedPage) {
        located.push({
          title: entry.title,
          startPage: matchedPage.number,
        });
        searchFrom = matchedPage.number;
      }
    }

    const sections = located.map((entry, sectionIndex) => ({
      ...entry,
      endPage:
        located[sectionIndex + 1]?.startPage != null
          ? located[sectionIndex + 1].startPage - 1
          : endPage,
    }));

    return {
      number,
      startPage,
      endPage,
      sections,
      pages: chapterPages,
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
