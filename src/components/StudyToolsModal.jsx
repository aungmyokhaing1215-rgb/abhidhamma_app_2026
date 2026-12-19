import { useMemo, useState } from "react";
import ModalShell from "./ModalShell";
import {
  buildQuiz,
  buildSrsDeck,
  getFeaturedEntries,
  readStudyScore,
  recordStudyAnswer,
  resetStudyScore,
  searchTerms,
} from "../lib/studyData";
import {
  SRS_NEW_PER_SESSION,
  getNextSrsDueLabel,
  gradeSrsCard,
  previewSrsIntervals,
  readSrsStates,
  selectSrsQueue,
  summarizeSrsDeck,
  writeSrsStates,
} from "../lib/srs";
import { toMyanmarDigits } from "../lib/content";

const TABS = [
  { id: "search", label: "ရှာဖွေရန်", icon: "⌕" },
  { id: "flashcards", label: "SRS Flashcards", icon: "▭" },
  { id: "quiz", label: "Quick Quiz", icon: "?" },
];

const FILTERS = [
  { id: "all", label: "အားလုံး" },
  { id: "citta", label: "စိတ်" },
  { id: "cetasika", label: "စေတသိက်" },
  { id: "rupa", label: "ရုပ်" },
  { id: "terms", label: "ပါဠိတရား" },
];

function TypeBadge({ entry }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-slate-700/60 bg-slate-900/50 px-2 py-0.5 text-[9px] font-medium text-slate-400">
      {entry.typeLabel}
      <span className="text-slate-600">·</span>
      <span className="text-gold-300/80">
        ပိုဒ် {toMyanmarDigits(entry.chapterNumber)}
      </span>
    </span>
  );
}

function SearchPanel({ onOpenChapter }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const results = useMemo(() => {
    if (!query.trim()) return getFeaturedEntries(10);
    return searchTerms(query, filter, 30);
  }, [query, filter]);

  return (
    <div>
      <label className="block">
        <span className="sr-only">တရားအမည်ဖြင့် ရှာဖွေရန်</span>
        <div className="flex items-center gap-2 rounded-2xl border border-slate-700/70 bg-slate-950/50 px-4 py-3 focus-within:border-gold-500/50">
          <span aria-hidden="true" className="text-gold-300">
            ⌕
          </span>
          <input
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="စိတ်၊ စေတသိက်၊ ရုပ်၊ ပါဠိတရား — မြန်မာ / Roman"
            className="w-full bg-transparent text-sm text-ink placeholder:text-slate-600 focus:outline-none"
          />
          <kbd className="hidden rounded-md border border-slate-700/70 bg-slate-900/80 px-1.5 py-0.5 font-sans text-[10px] text-slate-500 sm:inline-block">
            Ctrl+K
          </kbd>
        </div>
      </label>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {FILTERS.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setFilter(entry.id)}
            aria-pressed={filter === entry.id}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              filter === entry.id
                ? "border-gold-500/40 bg-gold-500/15 text-gold-300"
                : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
        {query.trim()
          ? "ရှာဖွေမှု ရလဒ် " + toMyanmarDigits(results.length)
          : "အကြံပြုချက်များ"}
      </p>

      <div className="mt-2 space-y-1.5">
        {results.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => onOpenChapter(entry.chapterNumber)}
            className="group flex w-full items-start justify-between gap-3 rounded-xl border border-slate-700/50 bg-slate-900/30 px-3.5 py-2.5 text-left transition hover:border-gold-500/40 hover:bg-slate-800/60"
          >
            <span className="min-w-0">
              <span className="myanmar-text block text-sm font-medium text-slate-200 group-hover:text-ink">
                {entry.myanmar || entry.paliMyanmar || entry.paliRoman}
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                {entry.paliRoman}
                {entry.paliMyanmar && entry.paliRoman ? " · " : ""}
                {entry.paliMyanmar}
              </span>
              {entry.summary ||
              entry.enriched?.definition?.mm ||
              entry.pakinnaka?.meaningMy ? (
                <span className="myanmar-text mt-1 line-clamp-1 block text-[10px] text-slate-600">
                  {entry.summary ||
                    entry.enriched?.definition?.mm ||
                    entry.pakinnaka?.meaningMy}
                </span>
              ) : null}
            </span>
            <span className="flex shrink-0 flex-col items-end gap-1">
              <TypeBadge entry={entry} />
              <span
                aria-hidden="true"
                className="text-[10px] text-slate-600 transition group-hover:text-gold-300"
              >
                ဖွင့်ရန် →
              </span>
            </span>
          </button>
        ))}
        {results.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-700/60 px-4 py-8 text-center text-sm text-slate-500">
            ရှာဖွေမှု မတွေ့ပါ။ အခြားစကားလုံးဖြင့် ကြိုးစားပါ။
          </p>
        ) : null}
      </div>
    </div>
  );
}

const SRS_GRADE_BUTTONS = [
  {
    id: "again",
    label: "မသိပါ",
    hint: "Again",
    className:
      "border-rose-500/40 bg-rose-500/10 text-rose-200 hover:border-rose-400/70 hover:bg-rose-500/20",
  },
  {
    id: "hard",
    label: "ခက်သည်",
    hint: "Hard",
    className:
      "border-amber-500/40 bg-amber-500/10 text-amber-200 hover:border-amber-400/70 hover:bg-amber-500/20",
  },
  {
    id: "good",
    label: "သိသည်",
    hint: "Good",
    className:
      "border-cetasika/40 bg-cetasika/10 text-cetasika-soft hover:border-cetasika/70 hover:bg-cetasika/20",
  },
  {
    id: "easy",
    label: "လွယ်သည်",
    hint: "Easy",
    className:
      "border-sky-500/40 bg-sky-500/10 text-sky-200 hover:border-sky-400/70 hover:bg-sky-500/20",
  },
];

function buildSessionQueue(deck, states) {
  return selectSrsQueue(deck, states, Date.now(), {
    newLimit: SRS_NEW_PER_SESSION,
  });
}

function FlashcardsPanel() {
  const [deck] = useState(() => buildSrsDeck());
  const [states, setStates] = useState(() => readSrsStates());
  const [queue, setQueue] = useState(() =>
    buildSessionQueue(buildSrsDeck(), readSrsStates()),
  );
  const [revealed, setRevealed] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [againCount, setAgainCount] = useState(0);

  const card = queue[0];
  const summary = summarizeSrsDeck(deck, states);

  const startSession = () => {
    const currentStates = readSrsStates();
    setStates(currentStates);
    setQueue(buildSessionQueue(deck, currentStates));
    setRevealed(false);
    setReviewedCount(0);
    setAgainCount(0);
  };

  const resetSrs = () => {
    if (
      typeof window !== "undefined" &&
      !window.confirm("SRS flashcards မှတ်တမ်းအားလုံးကို ရှင်းလင်းမည်လား?")
    ) {
      return;
    }
    const empty = {};
    writeSrsStates(empty);
    setStates(empty);
    setQueue(buildSessionQueue(deck, empty));
    setRevealed(false);
    setReviewedCount(0);
    setAgainCount(0);
  };

  const grade = (gradeId) => {
    if (!card) return;
    const nextState = gradeSrsCard(states[card.id], gradeId);
    const nextStates = { ...states, [card.id]: nextState };
    writeSrsStates(nextStates);
    setStates(nextStates);
    setReviewedCount((value) => value + 1);
    if (gradeId === "again") setAgainCount((value) => value + 1);
    setRevealed(false);
    setQueue((current) => {
      const [currentCard, ...rest] = current;
      if (gradeId === "again" || gradeId === "hard") {
        return [...rest, currentCard];
      }
      return rest;
    });
  };

  if (!card) {
    const nextDueLabel = getNextSrsDueLabel(deck, states);
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border border-cetasika/30 bg-cetasika/10 px-2.5 py-1 text-[10px] text-cetasika-soft">
              Due {toMyanmarDigits(summary.due)}
            </span>
            <span className="rounded-full border border-slate-700/70 bg-slate-800/60 px-2.5 py-1 text-[10px] text-slate-400">
              အသစ် {toMyanmarDigits(summary.unseen)}
            </span>
            <span className="rounded-full border border-slate-700/70 bg-slate-800/60 px-2.5 py-1 text-[10px] text-slate-400">
              စုစုပေါင်း {toMyanmarDigits(summary.total)}
            </span>
          </div>
          <button
            type="button"
            onClick={resetSrs}
            className="rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-[10px] text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
          >
            မှတ်တမ်းရှင်းရန်
          </button>
        </div>

        <div className="mt-3 rounded-3xl border border-slate-700/60 bg-slate-900/30 px-6 py-10 text-center">
          <span className="text-3xl" aria-hidden="true">
            ✓
          </span>
          <p className="myanmar-text mt-3 text-lg font-bold text-ink">
            ယနေ့အတွက် ပြန်လည်လေ့ကျင့်မှု ပြီးပါပြီ
          </p>
          <p className="myanmar-text mt-1 text-xs text-slate-400">
            သုံးသပ်ပြီး ကတ် {toMyanmarDigits(reviewedCount)} ကတ်
            {againCount > 0
              ? " · ထပ်မံလေ့လာရန် " + toMyanmarDigits(againCount) + " ကြိမ်"
              : ""}
          </p>
          {nextDueLabel != null ? (
            <p className="myanmar-text mt-2 text-[11px] text-slate-500">
              နောက်ကတ်များ ပြန်လာမည့်အချိန် — {nextDueLabel}
            </p>
          ) : null}
          <button
            type="button"
            onClick={startSession}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:-translate-y-0.5 active:translate-y-0"
          >
            ↻ ကတ်အသစ်များ စတင်ရန်
          </button>
        </div>
      </div>
    );
  }

  const preview = previewSrsIntervals(states[card.id]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-1 text-[10px] font-medium text-gold-300">
            ယခု session · ကျန် {toMyanmarDigits(queue.length)}
          </span>
          <span className="rounded-full border border-cetasika/30 bg-cetasika/10 px-2.5 py-1 text-[10px] text-cetasika-soft">
            Due {toMyanmarDigits(summary.due)}
          </span>
          <span className="rounded-full border border-slate-700/70 bg-slate-800/60 px-2.5 py-1 text-[10px] text-slate-400">
            အသစ် {toMyanmarDigits(summary.unseen)}
          </span>
          <span className="rounded-full border border-slate-700/70 bg-slate-800/60 px-2.5 py-1 text-[10px] text-slate-400">
            သုံးသပ်ပြီး {toMyanmarDigits(reviewedCount)}
          </span>
        </div>
        <button
          type="button"
          onClick={startSession}
          className="rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-400 transition hover:border-gold-500/40 hover:text-white"
        >
          ↻ ကတ်အသစ်
        </button>
      </div>

      <button
        type="button"
        onClick={() => setRevealed((value) => !value)}
        aria-label="ကတ်လှန်ရန်"
        className="group relative mt-3 flex min-h-[15rem] w-full flex-col items-center justify-center overflow-hidden rounded-3xl border border-slate-700/60 bg-slate-800/50 px-6 py-10 text-center transition hover:border-gold-500/40"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-gold-500/10 blur-3xl"
        />
        {revealed ? (
          <>
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-cetasika-soft">
              အဓိပ္ပာယ်
            </span>
            <span className="myanmar-text mt-3 text-2xl font-bold text-ink">
              {card.back}
            </span>
            {card.chapter ? (
              <span className="myanmar-text mt-3 text-xs text-slate-500">
                {card.chapter} · {card.typeLabel}
              </span>
            ) : null}
            {card.definition ? (
              <span className="myanmar-text mt-2 line-clamp-4 text-xs leading-relaxed text-slate-400">
                {card.definition}
              </span>
            ) : null}
          </>
        ) : (
          <>
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              Pali
            </span>
            <span className="mt-3 text-2xl font-bold tracking-tight text-ink">
              {card.front}
            </span>
            {card.frontMyanmar ? (
              <span className="myanmar-text mt-2 text-sm text-slate-400">
                {card.frontMyanmar}
              </span>
            ) : null}
          </>
        )}
        <span className="mt-5 text-[10px] text-slate-600">
          ကတ်ကို နှိပ်ပြီး အဓိပ္ပာယ်ကြည့်ပါ
        </span>
      </button>

      {revealed ? (
        <div className="mt-3">
          <p className="myanmar-text text-center text-[10px] text-slate-500">
            မည်မျှ သိမှတ်နိုင်ခဲ့သလဲ? — ရွေးချယ်ပါ
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SRS_GRADE_BUTTONS.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => grade(entry.id)}
                className={`flex flex-col items-center gap-0.5 rounded-xl border px-3 py-2.5 text-center text-xs font-semibold transition ${entry.className}`}
              >
                <span className="myanmar-text">{entry.label}</span>
                <span className="text-[10px] font-medium opacity-75">
                  {entry.hint} · {preview[entry.id]}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="myanmar-text mt-3 text-center text-[10px] text-slate-600">
          အဖြေကြည့်ရန် ကတ်ကို နှိပ်ပါ — ထို့နောက် သိမှတ်မှုအပေါ် မူတည်၍
          ရွေးချယ်ပါ
        </p>
      )}
    </div>
  );
}

function QuizPanel({ chapterNumber = null }) {
  const [quiz, setQuiz] = useState(() => buildQuiz(10, chapterNumber));
  const [index, setIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [score, setScore] = useState(() => readStudyScore());

  const question = quiz[index];
  const answered = selectedIndex !== null;

  const answer = (optionIndex) => {
    if (answered) return;
    setSelectedIndex(optionIndex);
    setScore(
      recordStudyAnswer(
        question.options[optionIndex].correct,
        question.topic,
        question.chapterNumber,
      ),
    );
  };

  const next = () => {
    setSelectedIndex(null);
    if (index + 1 >= quiz.length) {
      setQuiz(buildQuiz(10, chapterNumber));
      setIndex(0);
      return;
    }
    setIndex((current) => current + 1);
  };

  const restart = () => {
    setQuiz(buildQuiz(10, chapterNumber));
    setIndex(0);
    setSelectedIndex(null);
  };

  const resetScore = () => {
    setScore(resetStudyScore());
  };

  if (!question) {
    return (
      <p className="rounded-xl border border-dashed border-slate-700/60 px-4 py-8 text-center text-sm text-slate-500">
        မေးခွန်းများ မရှိပါ။
      </p>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-1 text-[10px] font-medium text-gold-300">
            မေးခွန်း {toMyanmarDigits(index + 1)} / {toMyanmarDigits(quiz.length)}
          </span>
          <span className="rounded-full border border-slate-700/70 bg-slate-800/60 px-2.5 py-1 text-[10px] text-slate-400">
            မှတ်တမ်း {toMyanmarDigits(score.correct)} /{" "}
            {toMyanmarDigits(score.attempted)}
          </span>
        </div>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={resetScore}
            className="rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-[10px] text-slate-400 transition hover:text-white"
          >
            မှတ်တမ်းရှင်းရန်
          </button>
          <button
            type="button"
            onClick={restart}
            className="rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-[10px] text-slate-400 transition hover:text-white"
          >
            ↻ အသစ်စတင်
          </button>
        </div>
      </div>

      <div className="mt-3 rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4 sm:p-5">
        <p className="myanmar-text text-base font-semibold leading-relaxed text-ink">
          {question.prompt}
        </p>

        <div className="mt-4 space-y-2">
          {question.options.map((option, optionIndex) => {
            const isSelected = selectedIndex === optionIndex;
            const showCorrect = answered && option.correct;
            const showWrong = answered && isSelected && !option.correct;

            return (
              <button
                key={option.text + "-" + optionIndex}
                type="button"
                onClick={() => answer(optionIndex)}
                disabled={answered}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                  showCorrect
                    ? "border-cetasika/60 bg-cetasika/15 text-cetasika-soft"
                    : showWrong
                      ? "border-rose-500/50 bg-rose-500/10 text-rose-300"
                      : "border-slate-700/60 bg-slate-800/40 text-slate-300 hover:border-gold-500/40 hover:text-white disabled:opacity-60"
                }`}
              >
                <span className="myanmar-text">{option.text}</span>
                {showCorrect ? <span aria-hidden="true">✓</span> : null}
                {showWrong ? <span aria-hidden="true">✕</span> : null}
              </button>
            );
          })}
        </div>

        {answered ? (
          <div className="mt-4 rounded-xl border border-slate-700/60 bg-slate-950/40 px-3.5 py-3">
            <p className="myanmar-text text-xs text-slate-400">
              {question.explanation}
            </p>
            <button
              type="button"
              onClick={next}
              className="mt-3 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:-translate-y-0.5 active:translate-y-0"
            >
              {index + 1 >= quiz.length ? "မေးခွန်းအသစ်" : "နောက်မေးခွန်း"}
              <span aria-hidden="true">→</span>
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function StudyToolsModal({
  initialTab = "search",
  onClose,
  onOpenChapter,
  chapterNumber = null,
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  return (
    <ModalShell
      eyebrow="Study Tools"
      title="ရှာဖွေမှု · SRS Flashcards · Quiz"
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div
        role="tablist"
        aria-label="လေ့လာရေးကိရိယာ ရွေးချယ်ရန်"
        className="flex flex-wrap gap-2 border-b border-slate-700/60 pb-3"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === tab.id
                ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
                : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
            }`}
          >
            <span aria-hidden="true" className="text-base leading-none">
              {tab.icon}
            </span>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {activeTab === "search" ? (
          <SearchPanel onOpenChapter={onOpenChapter} />
        ) : null}
        {activeTab === "flashcards" ? <FlashcardsPanel /> : null}
        {activeTab === "quiz" ? (
          <QuizPanel chapterNumber={chapterNumber} />
        ) : null}
      </div>
    </ModalShell>
  );
}
