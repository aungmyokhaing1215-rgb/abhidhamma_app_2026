import { useEffect, useMemo, useRef, useState } from "react";
import {
  getAllParicchedas,
  getParicchedaByNumber,
} from "../lib/abhidhammaLoader";
import {
  getStudyBookChapter,
  getStudyBooks,
  searchStudyBook,
} from "../lib/studyBookLoader";
import { getChapterTranslation, getPageTranslation } from "../lib/studyBookTranslations";
import StudyBookTranslationModal from "./StudyBookTranslationModal";
import StudyBookPageTranslationModal from "./StudyBookPageTranslationModal";
import {
  addPageHighlight,
  addRecentSearch,
  addUserDictionaryEntry,
  getLastReadingPosition,
  importPageBookmarks,
  importStudyNotes,
  readPageBookmarks,
  readReadPages,
  readRecentSearches,
  readStudyNotes,
  readUserDictionary,
  removePageHighlight,
  removeUserDictionaryEntry,
  saveLastReadingPosition,
  savePageNote,
  savePageTranslation,
  togglePageBookmark,
} from "../lib/studyBookState";
import { toMyanmarDigits } from "../lib/content";
import { findGlossaryMatches } from "../lib/studyBookGlossary";
import { notifyProgressChange } from "../lib/progress";
import { useCrossRef } from "../lib/crossRefContext";

const books = getStudyBooks();
const paricchedas = getAllParicchedas();

function pageLabel(book, page) {
  if (!page) return "";
  return (
    "စာမျက်နှာ " +
    toMyanmarDigits(page.number) +
    " / " +
    toMyanmarDigits(book.pageCount)
  );
}

function sectionLabel(section) {
  return section?.title || section?.titleMyanmar || section?.titlePali || "";
}

function normalizeCompare(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function applyUserDictionary(text, entries) {
  let output = text;
  for (const entry of entries ?? []) {
    if (!entry.from) continue;
    output = output.split(entry.from).join(entry.to);
  }
  return output;
}

function PageText({ text, highlights }) {
  const items = (highlights ?? [])
    .map((entry) => entry.text)
    .filter((entry) => typeof entry === "string" && entry.trim())
    .sort((a, b) => b.length - a.length);

  if (!items.length) return text;

  const pattern = new RegExp(
    "(" + items.map(escapeRegExp).join("|") + ")",
    "gi",
  );
  const itemSet = new Set(items.map((item) => item.toLowerCase()));

  return text.split(pattern).map((part, index) =>
    itemSet.has(part.toLowerCase()) ? (
      <mark
        key={"highlight-" + index}
        className="rounded bg-gold-500/25 px-0.5 text-gold-200"
      >
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

function HighlightedText({ text, query }) {
  const needle = String(query ?? "").trim();
  if (!needle) return text;
  const lowerText = text.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  const parts = [];
  let cursor = 0;
  let index = lowerText.indexOf(lowerNeedle);

  while (index !== -1) {
    if (index > cursor) parts.push(text.slice(cursor, index));
    parts.push(
      <mark
        key={"mark-" + index}
        className="rounded bg-gold-500/25 px-0.5 text-gold-200"
      >
        {text.slice(index, index + needle.length)}
      </mark>,
    );
    cursor = index + needle.length;
    index = lowerText.indexOf(lowerNeedle, cursor);
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

function getInitialPosition(bookList) {
  if (typeof window !== "undefined") {
    const match = /^#books\/([^/]+)\/(\d+)\/(\d+)/.exec(
      window.location.hash,
    );
    if (match) {
      const targetBook = bookList.find((book) => book.id === match[1]);
      const targetChapter = getStudyBookChapter(
        match[1],
        Number(match[2]),
      );
      const index =
        targetChapter?.pages.findIndex(
          (entry) => entry.number === Number(match[3]),
        ) ?? -1;
      if (targetBook && index >= 0) {
        return {
          bookId: targetBook.id,
          chapterNumber: Number(match[2]),
          pageIndex: index,
        };
      }
    }
  }

  const saved = getLastReadingPosition();
  if (saved) {
    const chapter = getStudyBookChapter(
      saved.bookId,
      saved.chapterNumber,
    );
    const index =
      chapter?.pages.findIndex(
        (entry) => entry.number === Number(saved.pageNumber),
      ) ?? -1;
    if (index >= 0 && bookList.some((book) => book.id === saved.bookId)) {
      return {
        bookId: saved.bookId,
        chapterNumber: Number(saved.chapterNumber) || 1,
        pageIndex: index,
      };
    }
  }

  return {
    bookId: bookList[0]?.id ?? "narada",
    chapterNumber: 1,
    pageIndex: 0,
  };
}

export default function StudyBookView({
  onBack,
  onOpenChapter,
  onOpenQuiz,
}) {
  const crossRef = useCrossRef();
  const [position, setPosition] = useState(() => getInitialPosition(books));
  const [query, setQuery] = useState("");
  const [searchScope, setSearchScope] = useState("book");
  const [recentSearches, setRecentSearches] = useState(() =>
    readRecentSearches(),
  );
  const [fontSize, setFontSize] = useState(15);
  const [readingFont, setReadingFont] = useState("sans");
  const [readingMode, setReadingMode] = useState("dark");
  const [compareMode, setCompareMode] = useState(false);
  const [immersive, setImmersive] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [showPageTranslation, setShowPageTranslation] = useState(false);
  const touchStartX = useRef(null);
  const fileInputRef = useRef(null);
  const [bookmarks, setBookmarks] = useState(() => readPageBookmarks());
  const [studyNotes, setStudyNotes] = useState(() => readStudyNotes());
  const [userDictionary, setUserDictionary] = useState(() =>
    readUserDictionary(),
  );
  const [dictFrom, setDictFrom] = useState("");
  const [dictTo, setDictTo] = useState("");
  const { bookId, chapterNumber, pageIndex } = position;

  const book = books.find((entry) => entry.id === bookId) ?? books[0];
  const chapter =
    getStudyBookChapter(bookId, chapterNumber) ?? null;
  const pages = chapter?.pages ?? [];
  const pageCount = pages.length;
  const page = pages[pageIndex] ?? pages[0] ?? null;
  const pageKey = page ? bookId + ":" + page.number : "";
  const pageNotes = studyNotes[pageKey] ?? {
    note: "",
    translation: "",
    highlights: [],
  };
  const readPageCount = readReadPages().filter((key) =>
    key.startsWith(bookId + ":"),
  ).length;
  const chapterInfo = getParicchedaByNumber(chapterNumber);
  const chapterTranslation = getChapterTranslation(chapterNumber);
  const bookSections = chapter?.sections ?? [];
  const fallbackSections = chapterInfo?.sections ?? [];
  const sections = bookSections.length ? bookSections : fallbackSections;
  const currentSectionIndex =
    bookSections.length && page
      ? bookSections.reduce(
          (found, section, index) =>
            section.startPage <= page.number ? index : found,
          0,
        )
      : pages.length && sections.length
        ? Math.min(
            sections.length - 1,
            Math.floor((pageIndex / pages.length) * sections.length),
          )
        : 0;
  const currentSection = sections[currentSectionIndex] ?? null;
  const pageBookmarked = page
    ? bookmarks.some(
        (entry) =>
          entry.bookId === bookId &&
          Number(entry.pageNumber) === page.number,
      )
    : false;
  const results = useMemo(() => {
    const needle = query.trim();
    if (!needle) return [];
    const scopedBooks =
      searchScope === "all" ? books : book ? [book] : [];
    let matches = scopedBooks.flatMap((entry) =>
      searchStudyBook(
        entry.id,
        needle,
        24,
        searchScope === "chapter" ? chapterNumber : null,
      ).map((result) => ({
        ...result,
        bookId: entry.id,
        bookTitle: entry.title,
      })),
    );
    if (searchScope === "chapter") {
      matches = matches.filter(
        (result) =>
          result.bookId === bookId &&
          result.chapterNumber === chapterNumber,
      );
    }
    return matches.slice(0, 20);
  }, [book, bookId, chapterNumber, query, searchScope]);

  useEffect(() => {
    if (query.trim().length < 2) return undefined;
    const timer = window.setTimeout(() => {
      setRecentSearches(addRecentSearch(query));
    }, 700);
    return () => window.clearTimeout(timer);
  }, [query]);

  const pageText = page?.text ?? "";
  const pageTranslation = page
    ? getPageTranslation(bookId, chapterNumber, page.number)
    : null;
  const displayPageText = applyUserDictionary(
    pageText,
    userDictionary,
  );
  const glossaryMatches = displayPageText
    ? findGlossaryMatches(displayPageText, 12)
    : [];
  const referenceLines = displayPageText
    ? displayPageText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) =>
          /^(TABLE|Notes?:|\*)/i.test(line),
        )
        .slice(0, 8)
    : [];

  useEffect(() => {
    if (!page) return;
    const saved = saveLastReadingPosition({
      bookId,
      chapterNumber,
      pageNumber: page.number,
    });
    if (saved) notifyProgressChange();
  }, [bookId, chapterNumber, page]);

  useEffect(() => {
    if (!page) return;
    const hash =
      "#books/" + bookId + "/" + chapterNumber + "/" + page.number;
    if (
      typeof window !== "undefined" &&
      window.location.hash !== hash
    ) {
      window.history.replaceState(null, "", hash);
    }
  }, [bookId, chapterNumber, page]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      const tag = event.target?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(tag)) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") {
        return;
      }
      event.preventDefault();
      const delta = event.key === "ArrowLeft" ? -1 : 1;
      setPosition((current) => ({
        ...current,
        pageIndex: Math.min(
          pageCount - 1,
          Math.max(0, current.pageIndex + delta),
        ),
      }));
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pageCount]);

  const selectBook = (nextId) => {
    setPosition({ bookId: nextId, chapterNumber: 1, pageIndex: 0 });
    setQuery("");
  };

  const selectChapter = (number) => {
    setPosition((current) => ({
      ...current,
      chapterNumber: number,
      pageIndex: 0,
    }));
  };

  const openResult = (result) => {
    const targetChapter = getStudyBookChapter(
      result.bookId,
      result.chapterNumber,
    );
    const index =
      targetChapter?.pages.findIndex(
        (entry) => entry.number === result.pageNumber,
      ) ?? -1;
    setPosition({
      bookId: result.bookId,
      chapterNumber: result.chapterNumber,
      pageIndex: index >= 0 ? index : 0,
    });
    setQuery("");
  };

  const openBookmark = (bookmark) => {
    const targetChapter = getStudyBookChapter(
      bookmark.bookId,
      bookmark.chapterNumber,
    );
    const index =
      targetChapter?.pages.findIndex(
        (entry) => entry.number === Number(bookmark.pageNumber),
      ) ?? -1;
    setPosition({
      bookId: bookmark.bookId,
      chapterNumber: bookmark.chapterNumber,
      pageIndex: index >= 0 ? index : 0,
    });
    setQuery("");
  };

  const toggleBookmark = () => {
    if (!page) return;
    setBookmarks(
      togglePageBookmark({
        bookId,
        chapterNumber,
        pageNumber: page.number,
      }),
    );
  };

  const changePageNote = (value) => {
    if (!pageKey) return;
    setStudyNotes(savePageNote(pageKey, value));
  };

  const changePageTranslation = (value) => {
    if (!pageKey) return;
    setStudyNotes(savePageTranslation(pageKey, value));
  };

  const highlightSelection = () => {
    if (typeof window === "undefined" || !pageKey) return;
    const selected = window.getSelection()?.toString().trim();
    if (!selected) return;
    setStudyNotes(addPageHighlight(pageKey, selected));
    window.getSelection()?.removeAllRanges();
  };

  const deleteHighlight = (id) => {
    if (!pageKey) return;
    setStudyNotes(removePageHighlight(pageKey, id));
  };

  const jumpToSection = (index) => {
    if (!pages.length || !sections.length) return;
    const section = sections[index];
    let targetIndex = -1;

    if (bookSections.length && section?.startPage) {
      targetIndex = pages.findIndex(
        (entry) => entry.number === section.startPage,
      );
    }
    if (targetIndex < 0) {
      targetIndex = Math.min(
        pages.length - 1,
        Math.max(
          0,
          Math.floor((index / sections.length) * pages.length),
        ),
      );
    }
    setPosition((current) => ({
      ...current,
      pageIndex: targetIndex,
    }));
  };

  const seekPage = (value) => {
    const index = Math.min(
      pages.length - 1,
      Math.max(0, Number(value) - 1),
    );
    setPosition((current) => ({ ...current, pageIndex: index }));
  };

  const handleTouchStart = (event) => {
    touchStartX.current = event.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStartX.current == null) return;
    const endX = event.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 60) movePage(delta < 0 ? 1 : -1);
  };

  const speakPage = () => {
    if (
      !page ||
      typeof window === "undefined" ||
      !window.speechSynthesis
    ) {
      return;
    }
    const utterance = new SpeechSynthesisUtterance(
      displayPageText.replace(/\s+/g, " ").slice(0, 6000),
    );
    utterance.lang = "en-US";
    utterance.rate = 0.95;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const sharePage = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 1800);
    } catch {
      setLinkCopied(false);
    }
  };

  const exportStudyData = () => {
    if (typeof window === "undefined") return;
    const payload = {
      exportedAt: new Date().toISOString(),
      bookmarks,
      notes: studyNotes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "abhidhamma-study-data.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const importStudyData = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (parsed?.notes && typeof parsed.notes === "object") {
        setStudyNotes(importStudyNotes(parsed.notes));
      }
      if (Array.isArray(parsed?.bookmarks)) {
        setBookmarks(importPageBookmarks(parsed.bookmarks));
      }
    } catch {
      // Ignore malformed import files.
    } finally {
      event.target.value = "";
    }
  };

  const movePage = (delta) => {
    if (!pages.length) return;
    setPosition((current) => ({
      ...current,
      pageIndex: Math.min(
        pages.length - 1,
        Math.max(0, current.pageIndex + delta),
      ),
    }));
  };

  return (
    <div
      className={
        immersive
          ? "fixed inset-0 z-40 space-y-5 overflow-y-auto bg-midnight p-4 sm:p-6"
          : "space-y-5"
      }
    >
      <section className="hero-surface relative overflow-hidden rounded-3xl border border-slate-700/60 px-5 py-6 shadow-[0_40px_120px_-60px_rgba(2,6,23,1)] sm:px-8 sm:py-7">
        <div
          aria-hidden="true"
          className="hero-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-gold-500/10 blur-[90px]"
        />

        <div className="relative">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-3.5 py-2 text-sm text-slate-300 backdrop-blur-md transition hover:border-gold-500/40 hover:bg-slate-700/60 hover:text-white"
          >
            <span aria-hidden="true">←</span>
            Dashboard
          </button>

          <div className="mt-5 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              Study Books
            </span>
            <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              စာပေမူရင်း လေ့လာရန်
            </h1>
            <p className="myanmar-text mt-2 max-w-2xl text-sm leading-relaxed text-slate-300/90">
              Narada Maha Thera ၏ A Manual of Abhidhamma နှင့် Bhikkhu Bodhi
              တည်းဖြတ်သော A Comprehensive Manual of Abhidhamma တို့ကို
              စာမျက်နှာအလိုက် ဖတ်ရှုနိုင်သည်။ မြန်မာအနှစ်ချုပ်ကို
              ဘေးဘက်အကန့်တွင် ပြထားသည်။
            </p>
          </div>
        </div>
      </section>

      <section className="glass-card rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {books.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => selectBook(entry.id)}
                aria-pressed={bookId === entry.id}
                className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  bookId === entry.id
                    ? "border-gold-500/40 bg-gold-500/15 text-gold-300"
                    : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
                }`}
              >
                {entry.title}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                setReadingFont((value) =>
                  value === "sans" ? "serif" : "sans",
                )
              }
              aria-pressed={readingFont === "serif"}
              className={`rounded-full border px-2.5 py-1 text-[10px] transition ${
                readingFont === "serif"
                  ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
                  : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
              }`}
            >
              {readingFont === "serif" ? "Serif" : "Sans"}
            </button>
            <button
              type="button"
              onClick={() =>
                setReadingMode((value) =>
                  value === "dark" ? "sepia" : "dark",
                )
              }
              aria-pressed={readingMode === "sepia"}
              className={`rounded-full border px-2.5 py-1 text-[10px] transition ${
                readingMode === "sepia"
                  ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
                  : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
              }`}
            >
              {readingMode === "sepia" ? "Sepia" : "Dark"}
            </button>
            <button
              type="button"
              onClick={() => setCompareMode((value) => !value)}
              aria-pressed={compareMode}
              className={`rounded-full border px-2.5 py-1 text-[10px] transition ${
                compareMode
                  ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
                  : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
              }`}
            >
              နှိုင်းယှဉ်
            </button>
            <button
              type="button"
              onClick={() => setImmersive((value) => !value)}
              aria-pressed={immersive}
              className={`rounded-full border px-2.5 py-1 text-[10px] transition ${
                immersive
                  ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
                  : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
              }`}
            >
              {immersive ? "ပိတ်" : "Full"}
            </button>
            <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              ဖောင့်အရွယ်
            </span>
            <button
              type="button"
              onClick={() => setFontSize((value) => Math.max(13, value - 1))}
              disabled={fontSize <= 13}
              aria-label="ဖောင့်အရွယ် လျှော့ရန်"
              className="grid size-8 place-items-center rounded-lg border border-slate-700/70 bg-slate-800/60 text-xs font-bold text-slate-300 transition hover:text-white disabled:opacity-40"
            >
              A-
            </button>
            <span className="w-8 text-center text-[11px] text-slate-400">
              {fontSize}
            </span>
            <button
              type="button"
              onClick={() => setFontSize((value) => Math.min(22, value + 1))}
              disabled={fontSize >= 22}
              aria-label="ဖောင့်အရွယ် တိုးရန်"
              className="grid size-8 place-items-center rounded-lg border border-slate-700/70 bg-slate-800/60 text-xs font-bold text-slate-300 transition hover:text-white disabled:opacity-40"
            >
              A+
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {paricchedas.map((entry) => (
            <button
              key={entry.number}
              type="button"
              onClick={() => selectChapter(entry.number)}
              aria-pressed={chapterNumber === entry.number}
              className={`myanmar-text rounded-full border px-3 py-1.5 text-[11px] font-medium transition ${
                chapterNumber === entry.number
                  ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
                  : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
              }`}
            >
              {toMyanmarDigits(entry.number)}. {entry.nameMyanmar}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-950/50 px-3 py-2">
            <span aria-hidden="true" className="text-gold-300">
              ⌕
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ဤစာအုပ်ထဲတွင် ရှာရန်…"
              className="w-full bg-transparent text-sm text-ink placeholder:text-slate-600 focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="ရှာဖွေမှု ရှင်းရန်"
                className="text-slate-500 transition hover:text-white"
              >
                ×
              </button>
            ) : null}
          </div>
          <span className="text-[10px] text-slate-500">
            {book.pageCount} PDF pages
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {[
            { id: "chapter", label: "ဤအခန်း" },
            { id: "book", label: "ဤစာအုပ်" },
            { id: "all", label: "စာအုပ်နှစ်အုပ်" },
          ].map((scope) => (
            <button
              key={scope.id}
              type="button"
              onClick={() => setSearchScope(scope.id)}
              aria-pressed={searchScope === scope.id}
              className={`myanmar-text rounded-full border px-2.5 py-1 text-[10px] transition ${
                searchScope === scope.id
                  ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
                  : "border-slate-700/70 bg-slate-800/50 text-slate-500 hover:text-white"
              }`}
            >
              {scope.label}
            </button>
          ))}
          {!query.trim() && recentSearches.length ? (
            <span className="ml-1 flex flex-wrap items-center gap-1.5">
              <span className="text-[9px] uppercase tracking-[0.14em] text-slate-600">
                မကြာသေးက
              </span>
              {recentSearches.map((entry) => (
                <button
                  key={entry}
                  type="button"
                  onClick={() => setQuery(entry)}
                  className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2 py-0.5 text-[10px] text-slate-400 transition hover:text-white"
                >
                  {entry}
                </button>
              ))}
            </span>
          ) : null}
        </div>

        {query.trim() ? (
          <div className="mt-3 rounded-xl border border-slate-700/60 bg-slate-900/30 p-2">
            <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              ရလဒ် {toMyanmarDigits(results.length)}
            </p>
            <div className="max-h-56 space-y-1 overflow-y-auto">
              {results.map((result) => (
                <button
                  key={
                    result.bookId +
                    ":" +
                    result.pageNumber +
                    ":" +
                    result.snippet
                  }
                  type="button"
                  onClick={() => openResult(result)}
                  className="flex w-full items-start gap-3 rounded-lg px-2 py-1.5 text-left transition hover:bg-slate-800/60"
                >
                  <span className="mt-0.5 shrink-0 rounded-md border border-slate-700/60 bg-slate-900/60 px-1.5 py-0.5 text-[10px] text-gold-300">
                    {toMyanmarDigits(result.pageNumber)}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] leading-relaxed text-slate-400">
                      <HighlightedText
                        text={result.snippet}
                        query={query}
                      />
                    </span>
                    {searchScope === "all" ? (
                      <span className="mt-0.5 block text-[9px] text-slate-600">
                        {result.bookTitle}
                      </span>
                    ) : null}
                  </span>
                </button>
              ))}
              {results.length === 0 ? (
                <p className="px-2 py-3 text-xs text-slate-500">
                  ဤစာအုပ်ထဲတွင် မတွေ့ပါ။
                </p>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="glass-card overflow-hidden rounded-2xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700/60 px-4 py-3">
            <div className="min-w-0">
              <p className="myanmar-text text-sm font-semibold text-ink">
                {chapterInfo?.nameMyanmar ?? "အခန်း"} ·{" "}
                {book?.title ?? ""}
              </p>
              <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-slate-500">
                {chapterInfo?.titlePaliRoman || book?.subtitle}
                {page ? " · " + pageLabel(book, page) : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {pageTranslation ? (
                <button
                  type="button"
                  onClick={() => setShowPageTranslation(true)}
                  className="rounded-full border border-cetasika/30 bg-cetasika/10 px-2.5 py-1.5 text-[10px] text-cetasika-soft transition hover:bg-cetasika/15"
                >
                  ဤစာမျက်နှာ မြန်မာပြန်
                </button>
              ) : chapterTranslation ? (
                <button
                  type="button"
                  onClick={() => setShowTranslation(true)}
                  className="rounded-full border border-cetasika/30 bg-cetasika/10 px-2.5 py-1.5 text-[10px] text-cetasika-soft transition hover:bg-cetasika/15"
                >
                  မြန်မာပြန်
                </button>
              ) : null}
              <button
                type="button"
                onClick={sharePage}
                className="rounded-full border border-slate-700/70 bg-slate-800/50 px-2.5 py-1.5 text-[10px] text-slate-300 transition hover:border-gold-500/40 hover:text-white"
              >
                {linkCopied ? "✓ Link" : "⇗ Share"}
              </button>
              <button
                type="button"
                onClick={speakPage}
                className="rounded-full border border-slate-700/70 bg-slate-800/50 px-2.5 py-1.5 text-[10px] text-slate-300 transition hover:border-gold-500/40 hover:text-white"
              >
                ▶ ဖတ်ပြ
              </button>
              <button
                type="button"
                onClick={stopSpeech}
                className="rounded-full border border-slate-700/70 bg-slate-800/50 px-2.5 py-1.5 text-[10px] text-slate-400 transition hover:text-white"
              >
                ■ ရပ်
              </button>
              <button
                type="button"
                onClick={toggleBookmark}
                aria-pressed={pageBookmarked}
                aria-label="ဤစာမျက်နှာကို သိမ်းရန်"
                className={`rounded-full border px-3 py-1.5 text-xs transition ${
                  pageBookmarked
                    ? "border-gold-500/40 bg-gold-500/15 text-gold-300"
                    : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
                }`}
              >
                {pageBookmarked ? "★ သိမ်းထားပြီး" : "☆ သိမ်းရန်"}
              </button>
              <button
                type="button"
                onClick={() => movePage(-1)}
                disabled={pageIndex <= 0}
                className="rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-300 transition hover:border-gold-500/40 hover:text-white disabled:opacity-40"
              >
                ← ယခင်
              </button>
              <button
                type="button"
                onClick={() => movePage(1)}
                disabled={pageIndex >= pages.length - 1}
                className="rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-300 transition hover:border-gold-500/40 hover:text-white disabled:opacity-40"
              >
                နောက် →
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 border-b border-slate-700/60 px-4 py-2">
            <span className="shrink-0 text-[10px] text-slate-500">
              {toMyanmarDigits(pageIndex + 1)} /{" "}
              {toMyanmarDigits(pages.length)}
            </span>
            <input
              type="range"
              min={1}
              max={Math.max(1, pages.length)}
              value={pageIndex + 1}
              onChange={(event) => seekPage(event.target.value)}
              disabled={pages.length <= 1}
              aria-label="စာမျက်နှာ ရွေးရန်"
              className="h-1 w-full accent-amber-400"
            />
            <span className="w-9 shrink-0 text-right text-[10px] text-slate-500">
              {Math.round(
                ((pageIndex + 1) / Math.max(1, pages.length)) * 100,
              )}
              %
            </span>
          </div>

          <div className="max-h-[70vh] overflow-y-auto px-4 py-5 sm:px-5">
            {page?.text ? (
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className={`whitespace-pre-line rounded-xl transition-colors ${
                  readingMode === "sepia"
                    ? "bg-[#f5ecd7] p-4 text-[#3b2f1e]"
                    : "text-slate-300"
                }`}
                style={{
                  fontSize,
                  lineHeight: 1.8,
                  fontFamily:
                    readingFont === "serif"
                      ? "Georgia, 'Times New Roman', serif"
                      : undefined,
                }}
              >
                {page.text ? (
                  <PageText
                    text={displayPageText}
                    highlights={pageNotes.highlights}
                  />
                ) : (
                  page.text
                )}
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                ဤစာမျက်နှာတွင် စာသားမရှိပါ။
              </p>
            )}
          </div>
        </section>

        <aside className="space-y-3">
          <section className="glass-card rounded-2xl p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
              မြန်မာ အနှစ်ချုပ်
            </p>
            <h2 className="myanmar-text mt-1.5 text-base font-bold text-ink">
              {chapterInfo?.nameMyanmar ?? "အခန်း"}
            </h2>
            {chapterInfo?.titlePaliMyanmar ? (
              <p className="myanmar-text mt-1 text-xs text-slate-400">
                {chapterInfo.titlePaliMyanmar}
              </p>
            ) : null}
            {chapterInfo?.keyTopics ? (
              <p className="myanmar-text mt-2 text-xs leading-relaxed text-slate-300">
                {chapterInfo.keyTopics}
              </p>
            ) : null}
            {onOpenChapter ? (
              <button
                type="button"
                onClick={() => onOpenChapter(chapterNumber)}
                className="mt-3 w-full rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:-translate-y-0.5 active:translate-y-0"
              >
                Chapter Explorer ဖွင့်ရန် →
              </button>
            ) : null}
            {onOpenQuiz ? (
              <button
                type="button"
                onClick={() => onOpenQuiz(chapterNumber)}
                className="mt-2 w-full rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-gold-500/40 hover:text-white"
              >
                Quiz ဖြေဆိုရန်
              </button>
            ) : null}
          </section>

          {page ? (
            <section className="glass-card rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
                  ဖတ်ရှုမှု တိုးတက်မှု
                </p>
                <span className="text-[10px] text-slate-500">
                  {Math.round((page.number / book.pageCount) * 100)}%
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-gold-500 to-cetasika"
                  style={{
                    width:
                      Math.round((page.number / book.pageCount) * 100) +
                      "%",
                  }}
                />
              </div>
              <p className="myanmar-text mt-1.5 text-[10px] text-slate-500">
                စာမျက်နှာ {toMyanmarDigits(page.number)} /{" "}
                {toMyanmarDigits(book.pageCount)} · အခန်းအတွင်း{" "}
                {Math.round(((pageIndex + 1) / pageCount) * 100)}%
              </p>
              <p className="myanmar-text mt-1 text-[10px] text-slate-500">
                Bookmark {toMyanmarDigits(bookmarks.length)} · ဤအခန်း{" "}
                {toMyanmarDigits(pageCount)} မျက်နှာ
              </p>
              <p className="myanmar-text mt-1 text-[10px] text-slate-500">
                ဖတ်ပြီး စာမျက်နှာ {toMyanmarDigits(readPageCount)} /{" "}
                {toMyanmarDigits(book.pageCount)}
              </p>
            </section>
          ) : null}

          {currentSection ? (
            <section className="glass-card rounded-2xl border border-gold-500/20 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
                လက်ရှိ ဖတ်နေသော အပိုင်း
              </p>
              <h3 className="myanmar-text mt-1.5 text-sm font-semibold text-ink">
                {sectionLabel(currentSection)}
              </h3>
              {currentSection.titleMyanmar && currentSection.titlePali ? (
                <p className="mt-0.5 text-[9px] uppercase tracking-[0.12em] text-slate-500">
                  {currentSection.titlePali}
                </p>
              ) : currentSection.startPage ? (
                <p className="myanmar-text mt-0.5 text-[9px] text-slate-500">
                  PDF စာမျက်နှာ {toMyanmarDigits(currentSection.startPage)}
                </p>
              ) : null}
              {currentSection.summary ? (
                <p className="myanmar-text mt-2 text-[11px] leading-relaxed text-slate-300">
                  {currentSection.summary}
                </p>
              ) : null}
              <p className="myanmar-text mt-2 text-[10px] leading-relaxed text-slate-500">
                PDF စာမျက်နှာအချိုးအစားဖြင့် အပိုင်းကို ခန့်မှန်းချိတ်ဆက်ထားသည်။
              </p>
            </section>
          ) : null}

          {referenceLines.length ? (
            <section className="glass-card rounded-2xl p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                ဇယား / မှတ်ချက် ခေါင်းစဉ်များ
              </p>
              <ul className="mt-2 space-y-1">
                {referenceLines.map((line, index) => (
                  <li
                    key={"ref-" + index}
                    className="rounded-md border border-slate-700/50 bg-slate-900/30 px-2 py-1 text-[10px] leading-relaxed text-slate-400"
                  >
                    {line}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {glossaryMatches.length ? (
            <section className="glass-card rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cetasika-soft">
                  ဤစာမျက်နှာရှိ အသုံးအနှုန်းများ
                </p>
                <span className="text-[10px] text-slate-500">
                  {toMyanmarDigits(glossaryMatches.length)}
                </span>
              </div>
              <ul className="mt-2 max-h-60 space-y-1.5 overflow-y-auto">
                {glossaryMatches.map((entry) => (
                  <li key={entry.key}>
                    <button
                      type="button"
                      onClick={() =>
                        entry.kind === "citta"
                          ? crossRef.openCitta(entry.id)
                          : crossRef.openCetasika(entry.id)
                      }
                      className="w-full rounded-lg border border-slate-700/50 bg-slate-900/30 px-2.5 py-1.5 text-left transition hover:border-gold-500/40 hover:bg-slate-800/60"
                    >
                      <span className="myanmar-text block text-[11px] font-medium text-slate-200">
                        {entry.myanmar || entry.paliRoman}
                      </span>
                      <span className="mt-0.5 block truncate text-[9px] text-slate-500">
                        {entry.paliRoman}
                        {entry.english ? " · " + entry.english : ""}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="glass-card rounded-2xl p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
                မှတ်စု နှင့် Highlight
              </p>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={exportStudyData}
                  className="rounded-full border border-slate-700/70 bg-slate-800/50 px-2 py-0.5 text-[9px] text-slate-400 transition hover:text-white"
                >
                  Export
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full border border-slate-700/70 bg-slate-800/50 px-2 py-0.5 text-[9px] text-slate-400 transition hover:text-white"
                >
                  Import
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={importStudyData}
                  className="hidden"
                />
              </div>
            </div>
            <button
              type="button"
              onMouseDown={(event) => event.preventDefault()}
              onClick={highlightSelection}
              className="mt-2 w-full rounded-full border border-slate-700/70 bg-slate-800/50 px-2.5 py-1.5 text-[10px] text-slate-300 transition hover:border-gold-500/40 hover:text-white"
            >
              ရွေးထားသော စာသားကို Highlight သိမ်းရန်
            </button>
            <textarea
              value={pageNotes.translation ?? ""}
              onChange={(event) =>
                changePageTranslation(event.target.value)
              }
              rows={3}
              placeholder="ဤစာမျက်နှာအတွက် မြန်မာပြန်…"
              className="myanmar-text mt-2 w-full resize-y rounded-xl border border-slate-700/70 bg-slate-950/40 px-2.5 py-2 text-[11px] text-slate-200 placeholder:text-slate-600 focus:border-gold-500/50 focus:outline-none"
            />
            <textarea
              value={pageNotes.note ?? ""}
              onChange={(event) => changePageNote(event.target.value)}
              rows={4}
              placeholder="ဤစာမျက်နှာအတွက် မှတ်စု…"
              className="myanmar-text mt-2 w-full resize-y rounded-xl border border-slate-700/70 bg-slate-950/40 px-2.5 py-2 text-[11px] text-slate-200 placeholder:text-slate-600 focus:border-gold-500/50 focus:outline-none"
            />
            {Array.isArray(pageNotes.highlights) &&
            pageNotes.highlights.length ? (
              <ul className="mt-2 space-y-1.5">
                {pageNotes.highlights.map((highlight) => (
                  <li
                    key={highlight.id}
                    className="flex items-start justify-between gap-2 rounded-lg border border-gold-500/20 bg-gold-500/5 px-2.5 py-1.5"
                  >
                    <span className="myanmar-text line-clamp-3 text-[10px] leading-relaxed text-slate-300">
                      {highlight.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => deleteHighlight(highlight.id)}
                      aria-label="Highlight ဖျက်ရန်"
                      className="shrink-0 text-slate-500 transition hover:text-rose-300"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          <section className="glass-card rounded-2xl p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
              OCR ပြင်ဆင်ချက်
            </p>
            <div className="mt-2 flex gap-1.5">
              <input
                value={dictFrom}
                onChange={(event) => setDictFrom(event.target.value)}
                placeholder="မှား"
                className="min-w-0 flex-1 rounded-lg border border-slate-700/70 bg-slate-950/40 px-2 py-1 text-[10px] text-slate-200 placeholder:text-slate-600 focus:border-gold-500/50 focus:outline-none"
              />
              <input
                value={dictTo}
                onChange={(event) => setDictTo(event.target.value)}
                placeholder="မှန်"
                className="min-w-0 flex-1 rounded-lg border border-slate-700/70 bg-slate-950/40 px-2 py-1 text-[10px] text-slate-200 placeholder:text-slate-600 focus:border-gold-500/50 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!dictFrom.trim()) return;
                  setUserDictionary(
                    addUserDictionaryEntry(dictFrom, dictTo),
                  );
                  setDictFrom("");
                  setDictTo("");
                }}
                className="rounded-lg border border-gold-500/30 bg-gold-500/10 px-2 py-1 text-[10px] text-gold-300"
              >
                +
              </button>
            </div>
            {userDictionary.length ? (
              <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto">
                {userDictionary.map((entry) => (
                  <li
                    key={entry.from}
                    className="flex items-center justify-between gap-2 rounded-md border border-slate-700/50 bg-slate-900/30 px-2 py-1 text-[10px]"
                  >
                    <span className="truncate text-slate-400">
                      {entry.from} → {entry.to || "∅"}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setUserDictionary(
                          removeUserDictionaryEntry(entry.from),
                        )
                      }
                      className="text-slate-500 hover:text-rose-300"
                      aria-label="ပြင်ဆင်ချက် ဖျက်ရန်"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          {bookmarks.length ? (
            <section className="glass-card rounded-2xl p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-300">
                  သိမ်းထားသော စာမျက်နှာများ
                </p>
                <span className="text-[10px] text-slate-500">
                  {toMyanmarDigits(bookmarks.length)}
                </span>
              </div>
              <ul className="mt-2 max-h-48 space-y-1.5 overflow-y-auto">
                {bookmarks.map((bookmark) => {
                  const bookmarkBook = books.find(
                    (entry) => entry.id === bookmark.bookId,
                  );
                  const bookmarkChapter = paricchedas.find(
                    (entry) =>
                      entry.number === Number(bookmark.chapterNumber),
                  );
                  return (
                    <li key={bookmark.bookId + ":" + bookmark.pageNumber}>
                      <button
                        type="button"
                        onClick={() => openBookmark(bookmark)}
                        className="w-full rounded-lg border border-slate-700/50 bg-slate-900/30 px-2.5 py-1.5 text-left transition hover:border-gold-500/40 hover:bg-slate-800/60"
                      >
                        <span className="myanmar-text block text-[11px] text-slate-300">
                          စာမျက်နှာ {toMyanmarDigits(bookmark.pageNumber)} ·{" "}
                          {bookmarkChapter?.nameMyanmar ?? ""}
                        </span>
                        <span className="mt-0.5 block truncate text-[9px] text-slate-500">
                          {bookmarkBook?.title ?? bookmark.bookId}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          {sections.length ? (
            <section className="glass-card rounded-2xl p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                စာအုပ်မာတိကာ / အပိုင်းများ
              </p>
              <ul className="mt-2 max-h-60 space-y-1.5 overflow-y-auto">
                {sections.slice(0, 40).map((section, index) => (
                  <li key={section.id || section.title || section.titlePali}>
                    <button
                      type="button"
                      onClick={() => jumpToSection(index)}
                      className={`w-full rounded-lg border px-2.5 py-1.5 text-left transition ${
                        index === currentSectionIndex
                          ? "border-gold-500/40 bg-gold-500/10"
                          : "border-slate-700/50 bg-slate-900/30 hover:border-slate-500/60 hover:bg-slate-800/60"
                      }`}
                    >
                      <span className="text-[11px] text-slate-300">
                        {sectionLabel(section)}
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-2 text-[9px] text-slate-500">
                        <span className="truncate">
                          {section.titlePali &&
                          section.titlePali !== sectionLabel(section)
                            ? section.titlePali
                            : ""}
                        </span>
                        {section.startPage ? (
                          <span className="shrink-0">
                            p. {toMyanmarDigits(section.startPage)}
                          </span>
                        ) : null}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <details className="glass-card rounded-2xl p-4">
            <summary className="cursor-pointer text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
              စာမျက်နှာ မြေပုံ
            </summary>
            <div className="mt-2 grid max-h-48 grid-cols-6 gap-1 overflow-y-auto">
              {pages.map((entry, index) => (
                <button
                  key={"thumb-" + entry.number}
                  type="button"
                  onClick={() => seekPage(index + 1)}
                  className={`rounded-md border px-1 py-1 text-[9px] transition ${
                    index === pageIndex
                      ? "border-gold-500/40 bg-gold-500/10 text-gold-300"
                      : "border-slate-700/50 bg-slate-900/30 text-slate-500 hover:text-white"
                  }`}
                >
                  {toMyanmarDigits(entry.number)}
                </button>
              ))}
            </div>
          </details>

          <p className="text-[10px] leading-relaxed text-slate-500">
            မူရင်းစာအုပ်များသည် အင်္ဂလိပ်/ပါဠိဖြင့် ဖြစ်သည်။
            မြန်မာအနှစ်ချုပ်ကို လက်ရှိ enriched chapter data မှ
            ပြသထားသည်။ PDF မှ ထုတ်ယူထားသော စာသားတွင်
            ပါဠိအက္ခရာအချို့ ပျက်ယွင်းနိုင်သည်။
          </p>
        </aside>
      </div>

      {compareMode ? (
        <section className="glass-card rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="myanmar-text text-sm font-semibold text-ink">
              နှစ်အုပ် နှိုင်းယှဉ်ဖတ်ရှုခြင်း
            </p>
            <span className="text-[10px] text-slate-500">
              တူညီအခန်း · ခန့်မှန်းစာမျက်နှာ
            </span>
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            {books.map((entry) => {
              const targetChapter = getStudyBookChapter(
                entry.id,
                chapterNumber,
              );
              if (!targetChapter?.pages.length) return null;
              const ratio =
                pageCount > 1 ? pageIndex / (pageCount - 1) : 0;
              const currentLabel = sectionLabel(currentSection);
              const matchedSection =
                currentLabel && Array.isArray(targetChapter.sections)
                  ? targetChapter.sections.find(
                      (section) =>
                        normalizeCompare(sectionLabel(section)) ===
                        normalizeCompare(currentLabel),
                    )
                  : null;
              let targetIndex = matchedSection
                ? targetChapter.pages.findIndex(
                    (entry) =>
                      entry.number === matchedSection.startPage,
                  )
                : -1;
              if (targetIndex < 0) {
                targetIndex = Math.min(
                  targetChapter.pages.length - 1,
                  Math.max(
                    0,
                    Math.round(
                      ratio * (targetChapter.pages.length - 1),
                    ),
                  ),
                );
              }
              const targetPage = targetChapter.pages[targetIndex];
              const isCurrent = entry.id === bookId;
              return (
                <article
                  key={"compare-" + entry.id}
                  className={`rounded-xl border p-3 ${
                    isCurrent
                      ? "border-gold-500/30 bg-gold-500/5"
                      : "border-slate-700/60 bg-slate-900/30"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-semibold text-ink">
                        {entry.title}
                      </h3>
                      <p className="mt-0.5 text-[9px] text-slate-500">
                        စာမျက်နှာ {toMyanmarDigits(targetPage.number)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setPosition({
                          bookId: entry.id,
                          chapterNumber,
                          pageIndex: targetIndex,
                        })
                      }
                      className="rounded-full border border-slate-700/70 bg-slate-800/50 px-2.5 py-1 text-[10px] text-slate-300 transition hover:border-gold-500/40 hover:text-white"
                    >
                      ဤစာအုပ်ဖြင့် ဖတ်ရန်
                    </button>
                  </div>
                  <p className="myanmar-text mt-2 line-clamp-6 whitespace-pre-line text-[11px] leading-relaxed text-slate-400">
                    {targetPage.text || "စာသားမရှိပါ။"}
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {showTranslation && chapterTranslation ? (
        <StudyBookTranslationModal
          translation={chapterTranslation}
          onClose={() => setShowTranslation(false)}
        />
      ) : null}

      {showPageTranslation && pageTranslation ? (
        <StudyBookPageTranslationModal
          translation={pageTranslation}
          onClose={() => setShowPageTranslation(false)}
        />
      ) : null}
    </div>
  );
}
