import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SRS_GRADES,
  formatSrsInterval,
  getNextSrsDueAt,
  gradeSrsCard,
  previewSrsIntervals,
  selectSrsQueue,
  summarizeSrsDeck,
} from "../src/lib/srs.js";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

test("new card good moves to learning for 10 minutes", () => {
  const now = 1_000_000;
  const next = gradeSrsCard(undefined, "good", now);
  assert.equal(next.phase, "learning");
  assert.equal(next.step, 1);
  assert.equal(next.dueAt, now + 10 * MINUTE);
  assert.equal(next.reps, 1);
});

test("new card easy graduates to review for 4 days", () => {
  const now = 1_000_000;
  const next = gradeSrsCard(undefined, "easy", now);
  assert.equal(next.phase, "review");
  assert.equal(next.intervalDays, 4);
  assert.equal(next.dueAt, now + 4 * DAY);
});

test("again resets learning card to 1 minute", () => {
  const now = 1_000_000;
  const next = gradeSrsCard(undefined, "again", now);
  assert.equal(next.phase, "learning");
  assert.equal(next.step, 0);
  assert.equal(next.lapses, 0);
  assert.equal(next.dueAt, now + MINUTE);
});

test("review card good grows interval by ease", () => {
  const now = 1_000_000;
  const review = {
    phase: "review",
    step: 0,
    ease: 2.5,
    intervalDays: 4,
    reps: 2,
    lapses: 0,
    dueAt: now,
    lastGrade: "good",
    lastReviewedAt: now - DAY,
  };
  const next = gradeSrsCard(review, "good", now);
  assert.equal(next.phase, "review");
  assert.equal(next.intervalDays, 10);
  assert.equal(next.dueAt, now + 10 * DAY);
});

test("review card again increments lapses and decreases ease", () => {
  const now = 1_000_000;
  const review = {
    phase: "review",
    step: 0,
    ease: 2.5,
    intervalDays: 10,
    reps: 4,
    lapses: 1,
    dueAt: now,
    lastGrade: "good",
    lastReviewedAt: now - DAY,
  };
  const next = gradeSrsCard(review, "again", now);
  assert.equal(next.phase, "learning");
  assert.equal(next.lapses, 2);
  assert.equal(next.ease, 2.3);
  assert.equal(next.dueAt, now + MINUTE);
});

test("preview intervals and formatter produce readable labels", () => {
  const now = 1_000_000;
  const preview = previewSrsIntervals(undefined, now);
  assert.deepEqual(Object.keys(preview), SRS_GRADES);
  assert.equal(preview.again, "1m");
  assert.equal(preview.good, "10m");
  assert.equal(preview.easy, "4d");
  assert.equal(formatSrsInterval(2 * DAY), "2d");
  assert.equal(formatSrsInterval(90 * MINUTE), "2h");
});

test("queue prioritizes due cards and limits new cards", () => {
  const now = 1_000_000;
  const cards = Array.from({ length: 30 }, (_, index) => ({
    id: "card-" + index,
  }));
  const states = {
    "card-5": {
      phase: "review",
      ease: 2.5,
      intervalDays: 1,
      dueAt: now - DAY,
      step: 0,
    },
    "card-2": {
      phase: "learning",
      ease: 2.5,
      intervalDays: 0,
      dueAt: now - MINUTE,
      step: 1,
    },
    "card-9": {
      phase: "review",
      ease: 2.5,
      intervalDays: 4,
      dueAt: now + DAY,
      step: 0,
    },
  };

  const queue = selectSrsQueue(cards, states, now, {
    newLimit: 3,
    limit: 10,
  });
  assert.deepEqual(
    queue.slice(0, 2).map((card) => card.id),
    ["card-5", "card-2"],
  );
  assert.equal(queue.length, 5);
  assert.ok(!queue.some((card) => card.id === "card-9"));
});

test("summary and next due time reflect stored states", () => {
  const now = 1_000_000;
  const cards = [{ id: "a" }, { id: "b" }, { id: "c" }];
  const states = {
    a: { phase: "review", dueAt: now - 1, intervalDays: 2, ease: 2.5, step: 0 },
    b: { phase: "learning", dueAt: now + 5 * MINUTE, intervalDays: 0, ease: 2.5, step: 1 },
  };

  const summary = summarizeSrsDeck(cards, states, now);
  assert.equal(summary.total, 3);
  assert.equal(summary.unseen, 1);
  assert.equal(summary.due, 1);
  assert.equal(summary.learning, 1);
  assert.equal(summary.review, 1);
  assert.equal(getNextSrsDueAt(cards, states, now), now + 5 * MINUTE);
});
