const STATE_KEY = "abhidhamma:study-book-state:v1";

function emptyState() {
  return { last: null, bookmarks: [], readPages: [] };
}

function readState() {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return emptyState();
    }
    const raw = window.localStorage.getItem(STATE_KEY);
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw);
    return {
      last:
        parsed?.last && typeof parsed.last === "object"
          ? parsed.last
          : null,
      bookmarks: Array.isArray(parsed?.bookmarks)
        ? parsed.bookmarks.filter(
            (entry) =>
              entry &&
              typeof entry === "object" &&
              typeof entry.bookId === "string" &&
              Number.isFinite(Number(entry.pageNumber)),
          )
        : [],
      readPages: Array.isArray(parsed?.readPages)
        ? parsed.readPages.filter((entry) => typeof entry === "string")
        : [],
    };
  } catch {
    return emptyState();
  }
}

function writeState(state) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    window.localStorage.setItem(STATE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function getLastReadingPosition() {
  return readState().last;
}

export function saveLastReadingPosition(position) {
  if (!position?.bookId || !position?.pageNumber) return false;
  const state = readState();
  const pageKey =
    position.bookId + ":" + Number(position.pageNumber);
  return writeState({
    ...state,
    last: {
      bookId: position.bookId,
      chapterNumber: Number(position.chapterNumber) || 1,
      pageNumber: Number(position.pageNumber) || 1,
    },
    readPages: state.readPages.includes(pageKey)
      ? state.readPages
      : [...state.readPages, pageKey].slice(-500),
  });
}

export function readReadPages() {
  return readState().readPages;
}


export function readPageBookmarks() {
  return readState().bookmarks;
}

export function togglePageBookmark(position) {
  if (!position?.bookId || !position?.pageNumber) {
    return readPageBookmarks();
  }

  const state = readState();
  const key =
    position.bookId + ":" + Number(position.pageNumber);
  const exists = state.bookmarks.some(
    (entry) =>
      entry.bookId + ":" + Number(entry.pageNumber) === key,
  );

  const bookmarks = exists
    ? state.bookmarks.filter(
        (entry) =>
          entry.bookId + ":" + Number(entry.pageNumber) !== key,
      )
    : [
        {
          bookId: position.bookId,
          chapterNumber: Number(position.chapterNumber) || 1,
          pageNumber: Number(position.pageNumber),
          createdAt: new Date().toISOString(),
        },
        ...state.bookmarks,
      ];

  writeState({ ...state, bookmarks });
  return bookmarks;
}

const RECENT_SEARCH_KEY = "abhidhamma:study-book-searches:v1";

export function readRecentSearches() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(RECENT_SEARCH_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((entry) => typeof entry === "string").slice(0, 6)
      : [];
  } catch {
    return [];
  }
}

export function addRecentSearch(query) {
  const value = String(query ?? "").trim();
  if (!value) return readRecentSearches();
  const current = readRecentSearches();
  const next = [
    value,
    ...current.filter(
      (entry) => entry.toLowerCase() !== value.toLowerCase(),
    ),
  ].slice(0, 6);

  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(
        RECENT_SEARCH_KEY,
        JSON.stringify(next),
      );
    }
  } catch {
    return current;
  }
  return next;
}

const NOTES_KEY = "abhidhamma:study-book-notes:v1";

function readNotesState() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return {};
    const raw = window.localStorage.getItem(NOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeNotesState(state) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    window.localStorage.setItem(NOTES_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function readStudyNotes() {
  return readNotesState();
}

export function savePageNote(pageKey, note) {
  const state = readNotesState();
  const current = state[pageKey] ?? {
    note: "",
    translation: "",
    highlights: [],
  };
  const next = {
    ...state,
    [pageKey]: { ...current, note: String(note ?? "") },
  };
  writeNotesState(next);
  return next;
}

export function savePageTranslation(pageKey, translation) {
  const state = readNotesState();
  const current = state[pageKey] ?? {
    note: "",
    translation: "",
    highlights: [],
  };
  const next = {
    ...state,
    [pageKey]: {
      ...current,
      translation: String(translation ?? ""),
    },
  };
  writeNotesState(next);
  return next;
}

export function addPageHighlight(pageKey, text) {
  const value = String(text ?? "").trim();
  if (!value) return readNotesState();
  const state = readNotesState();
  const current = state[pageKey] ?? {
    note: "",
    translation: "",
    highlights: [],
  };
  const next = {
    ...state,
    [pageKey]: {
      ...current,
      highlights: [
        ...(Array.isArray(current.highlights)
          ? current.highlights
          : []),
        {
          id: Date.now() + "-" + Math.random().toString(36).slice(2, 7),
          text: value,
          createdAt: new Date().toISOString(),
        },
      ],
    },
  };
  writeNotesState(next);
  return next;
}

export function removePageHighlight(pageKey, id) {
  const state = readNotesState();
  const current = state[pageKey];
  if (!current) return state;
  const next = {
    ...state,
    [pageKey]: {
      ...current,
      highlights: (current.highlights ?? []).filter(
        (entry) => entry.id !== id,
      ),
    },
  };
  writeNotesState(next);
  return next;
}

export function importStudyNotes(value) {
  if (!value || typeof value !== "object") return readNotesState();
  writeNotesState(value);
  return readNotesState();
}

export function importPageBookmarks(value) {
  if (!Array.isArray(value)) return readPageBookmarks();
  const state = readState();
  const bookmarks = value.filter(
    (entry) =>
      entry &&
      typeof entry === "object" &&
      typeof entry.bookId === "string" &&
      Number.isFinite(Number(entry.pageNumber)),
  );
  writeState({ ...state, bookmarks });
  return bookmarks;
}

const USER_DICT_KEY = "abhidhamma:study-book-dictionary:v1";

export function readUserDictionary() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(USER_DICT_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter(
          (entry) =>
            entry &&
            typeof entry.from === "string" &&
            typeof entry.to === "string",
        )
      : [];
  } catch {
    return [];
  }
}

export function addUserDictionaryEntry(from, to) {
  const source = String(from ?? "").trim();
  if (!source) return readUserDictionary();
  const current = readUserDictionary();
  const next = [
    { from: source, to: String(to ?? "") },
    ...current.filter((entry) => entry.from !== source),
  ].slice(0, 100);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(USER_DICT_KEY, JSON.stringify(next));
    }
  } catch {
    return current;
  }
  return next;
}

export function removeUserDictionaryEntry(from) {
  const next = readUserDictionary().filter(
    (entry) => entry.from !== from,
  );
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(USER_DICT_KEY, JSON.stringify(next));
    }
  } catch {
    return readUserDictionary();
  }
  return next;
}




