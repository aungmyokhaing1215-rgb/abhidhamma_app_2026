const STATE_KEY = "abhidhamma:study-book-state:v1";

function emptyState() {
  return { last: null, bookmarks: [] };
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
  return writeState({
    ...state,
    last: {
      bookId: position.bookId,
      chapterNumber: Number(position.chapterNumber) || 1,
      pageNumber: Number(position.pageNumber) || 1,
    },
  });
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

