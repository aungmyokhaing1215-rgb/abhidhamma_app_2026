import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BOOK_PAGE_CHAPTER,
  STUDY_BOOK_META,
  getStudyBookChapterRanges,
} from "../src/lib/studyBookMeta.js";

test("study book metadata covers 9 chapters per book", () => {
  assert.equal(STUDY_BOOK_META.length, 2);
  for (const meta of STUDY_BOOK_META) {
    assert.equal(meta.chapterStarts.length, 9);
    const ranges = getStudyBookChapterRanges(meta.id);
    assert.equal(ranges.size, 9);
    assert.equal(ranges.get(9).endPage, meta.pageCount);
  }
});

test("book page to chapter mapping covers every chapter page", () => {
  for (const meta of STUDY_BOOK_META) {
    const ranges = getStudyBookChapterRanges(meta.id);
    for (const [chapterNumber, range] of ranges) {
      for (const page of [range.startPage, range.endPage]) {
        assert.equal(
          BOOK_PAGE_CHAPTER.get(meta.id + ":" + page),
          chapterNumber,
        );
      }
    }
  }
});
