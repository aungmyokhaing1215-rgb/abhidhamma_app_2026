import { useEffect, useRef, useState } from "react";
import ModalShell from "./ModalShell";
import { PauseIcon, PlayIcon, ResetIcon } from "./Icons";
import { getAllParicchedas, getMatikaData } from "../lib/abhidhammaLoader";
import { toMyanmarDigits } from "../lib/content";

const MEDITATION_HISTORY_KEY = "abhidhamma:meditation-sessions:v1";
const TIMER_DURATIONS = [5, 10, 15, 30, 45];

const chapters = getAllParicchedas();
const matika = getMatikaData();

const SEEDS = chapters.flatMap((chapter) =>
  chapter.sections
    .filter((section) => section.type === "gatha")
    .map((section) => ({
      id: chapter.number + "-" + section.id,
      chapterNumber: chapter.number,
      chapterName: chapter.nameMyanmar,
      title: section.titlePali,
      verseMyanmar: section.paliMyanmar,
      verseRoman: section.paliRoman,
      summary: chapter.keyTopics,
    })),
);

function readMeditationHistory() {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(MEDITATION_HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeMeditationHistory(sessions) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return false;
    window.localStorage.setItem(
      MEDITATION_HISTORY_KEY,
      JSON.stringify(sessions),
    );
    return true;
  } catch {
    return false;
  }
}

function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (totalSeconds % 60).toString().padStart(2, "0");
  return minutes + ":" + seconds;
}

function formatSessionDate(iso) {
  try {
    return new Date(iso).toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function playSingingBowlChime(existingContext) {
  if (typeof window === "undefined") return;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  const context = existingContext ?? (AudioCtor ? new AudioCtor() : null);
  if (!context) return;

  if (context.state === "suspended") {
    context.resume().catch(() => {});
  }

  const now = context.currentTime;
  [432, 648, 864, 1296].forEach((frequency, index) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;

    const peak = 0.16 / (index + 1);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 6 + index * 0.8);

    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + 8 + index);
  });

  if (!existingContext) {
    window.setTimeout(() => {
      context.close().catch(() => {});
    }, 11000);
  }
}

function DailyDhammaModal({ onClose }) {
  const [seedIndex, setSeedIndex] = useState(() =>
    SEEDS.length ? Math.floor(Math.random() * SEEDS.length) : 0,
  );
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const seed = SEEDS[seedIndex] ?? null;

  const nextSeed = () => {
    if (SEEDS.length < 2) return;
    setSeedIndex((current) => {
      let next = Math.floor(Math.random() * SEEDS.length);
      if (next === current) next = (current + 1) % SEEDS.length;
      return next;
    });
    setCopied(false);
  };

  const copySeed = async () => {
    if (!seed) return;
    const text = [
      seed.verseMyanmar,
      "",
      seed.verseRoman,
      "",
      "— " + seed.title + " (" + seed.chapterName + ")",
    ].join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      try {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    }
  };

  return (
    <ModalShell
      eyebrow="Daily Dhamma Seed"
      title="အသိစေ့"
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      {seed ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2.5 py-1 text-[10px] font-medium text-gold-300">
              ပရိစ္ဆေဒ {toMyanmarDigits(seed.chapterNumber)} ·{" "}
              {seed.chapterName}
            </span>
            <span className="rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-500">
              Gāthā
            </span>
          </div>

          <article className="relative overflow-hidden rounded-2xl border border-gold-500/25 bg-slate-900/40 p-5 sm:p-6">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-gold-500/10 blur-3xl"
            />
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              ပါဠိ
            </p>
            <p className="myanmar-text mt-2 whitespace-pre-line text-base leading-[1.9] text-ink">
              {seed.verseMyanmar}
            </p>
            {seed.verseRoman ? (
              <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-slate-500">
                {seed.verseRoman}
              </p>
            ) : null}
            <p className="mt-4 border-t border-slate-700/50 pt-3 text-[11px] text-slate-500">
              {seed.title}
            </p>
          </article>

          <div className="rounded-2xl border border-slate-700/60 bg-slate-800/40 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-cetasika-soft">
              အနှစ်ချုပ်
            </p>
            <p className="myanmar-text mt-1.5 text-sm leading-relaxed text-slate-300">
              {seed.summary ||
                "ဤဂါထာသည် ပရိစ္ဆေဒ " +
                  toMyanmarDigits(seed.chapterNumber) +
                  " ၏ အခြေခံ သဘောတရားကို ဖော်ပြသည်။"}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={nextSeed}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 active:translate-y-0"
            >
              နောက်တစ်ပုဒ်
              <span aria-hidden="true">→</span>
            </button>
            <button
              type="button"
              onClick={copySeed}
              className="rounded-full border border-slate-700/70 bg-slate-800/50 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-gold-500/40 hover:text-white"
            >
              {copied ? "✓ ကော်ပီပြီး" : "Copy"}
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500">ဂါထာများ မတွေ့ပါ။</p>
      )}
    </ModalShell>
  );
}

function MeditationTimerModal({ onClose }) {
  const [minutes, setMinutes] = useState(10);
  const [remaining, setRemaining] = useState(10 * 60);
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [history, setHistory] = useState(() => readMeditationHistory());
  const audioRef = useRef(null);
  const remainingRef = useRef(remaining);
  const minutesRef = useRef(minutes);

  useEffect(
    () => () => {
      if (audioRef.current) {
        audioRef.current.close().catch(() => {});
      }
    },
    [],
  );

  useEffect(() => {
    remainingRef.current = remaining;
  }, [remaining]);

  useEffect(() => {
    minutesRef.current = minutes;
  }, [minutes]);

  useEffect(() => {
    if (!running) return undefined;
    const interval = window.setInterval(() => {
      setRemaining((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (!running) return undefined;

    const timeout = window.setTimeout(() => {
      setRemaining(0);
      setRunning(false);
      setCompleted(true);
      playSingingBowlChime(audioRef.current);

      const session = {
        id: Date.now(),
        minutes: minutesRef.current,
        completedAt: new Date().toISOString(),
      };
      setHistory((current) => {
        const next = [session, ...current].slice(0, 30);
        writeMeditationHistory(next);
        return next;
      });
    }, remainingRef.current * 1000);

    return () => window.clearTimeout(timeout);
  }, [running]);

  const totalSeconds = minutes * 60;
  const fraction = totalSeconds > 0 ? remaining / totalSeconds : 0;
  const radius = 86;
  const circumference = 2 * Math.PI * radius;

  const chooseDuration = (value) => {
    if (running) return;
    setMinutes(value);
    setRemaining(value * 60);
    setCompleted(false);
  };

  const toggleRunning = () => {
    if (running) {
      setRunning(false);
      return;
    }

    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) {
      if (!audioRef.current) audioRef.current = new AudioCtor();
      if (audioRef.current.state === "suspended") {
        audioRef.current.resume().catch(() => {});
      }
    }

    if (remaining <= 0) setRemaining(minutes * 60);
    setCompleted(false);
    setRunning(true);
  };

  const resetTimer = () => {
    setRunning(false);
    setCompleted(false);
    setRemaining(minutes * 60);
  };

  const clearHistory = () => {
    setHistory([]);
    writeMeditationHistory([]);
  };

  return (
    <ModalShell
      eyebrow="Meditation Timer"
      title="တရားထိုင်ချိန်မှတ်"
      onClose={onClose}
      maxWidth="max-w-2xl"
    >
      <div className="flex flex-wrap justify-center gap-1.5">
        {TIMER_DURATIONS.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => chooseDuration(value)}
            disabled={running}
            aria-pressed={minutes === value}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
              minutes === value
                ? "border-gold-500/40 bg-gold-500/15 text-gold-300"
                : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:text-white"
            }`}
          >
            {toMyanmarDigits(value)} မိနစ်
          </button>
        ))}
      </div>

      <div className="relative mx-auto mt-5 size-56">
        <svg viewBox="0 0 200 200" className="size-full -rotate-90">
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#1e293b"
            strokeWidth="8"
          />
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="url(#timerGradient)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - fraction)}
            className="transition-[stroke-dashoffset] duration-500"
          />
          <defs>
            <linearGradient id="timerGradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-extrabold tracking-tight text-ink tabular-nums">
            {formatClock(remaining)}
          </span>
          <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.24em] text-slate-500">
            {completed ? "ပြီးဆုံး" : running ? "တရားထိုင်…" : "အသင့်"}
          </span>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={toggleRunning}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 px-5 py-2.5 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 active:translate-y-0"
        >
          {running ? (
            <PauseIcon className="size-4" />
          ) : (
            <PlayIcon className="size-4" />
          )}
          {running ? "ရပ်ရန်" : completed ? "ပြန်စရန်" : "စတင်ရန်"}
        </button>
        <button
          type="button"
          onClick={resetTimer}
          className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-4 py-2.5 text-sm text-slate-300 transition hover:border-gold-500/40 hover:text-white"
        >
          <ResetIcon className="size-4" />
          ပြန်လည်သတ်မှတ်
        </button>
        {completed ? (
          <button
            type="button"
            onClick={() => playSingingBowlChime(audioRef.current)}
            className="rounded-full border border-cetasika/40 bg-cetasika/10 px-4 py-2.5 text-sm font-medium text-cetasika-soft transition hover:bg-cetasika/15"
          >
            ♪ အသံပြန်မြည်ရန်
          </button>
        ) : null}
      </div>

      <div className="mt-5 rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Session History
          </p>
          {history.length ? (
            <button
              type="button"
              onClick={clearHistory}
              className="text-[10px] text-slate-500 transition hover:text-white"
            >
              ရှင်းရန်
            </button>
          ) : null}
        </div>

        {history.length ? (
          <ul className="mt-2 space-y-1.5">
            {history.slice(0, 4).map((session) => (
              <li
                key={session.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-700/50 bg-slate-800/40 px-3 py-1.5 text-xs"
              >
                <span className="myanmar-text text-slate-300">
                  {toMyanmarDigits(session.minutes)} မိနစ်
                </span>
                <span className="text-[10px] text-slate-500">
                  {formatSessionDate(session.completedAt)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-xs text-slate-500">
            တရားထိုင်ချိန် မှတ်တမ်း မရှိသေးပါ။
          </p>
        )}
      </div>
    </ModalShell>
  );
}

const REFERENCES = [
  {
    title: "အဘိဓမ္မတ္ထသင်္ဂဟပါဠိ",
    pali: "Abhidhammattha-saṅgaha",
    detail:
      "အရှင်အနုရုဒ္ဓါထေရ် ပြုစုသော အဘိဓမ္မာ အနှစ်ချုပ်ကျမ်း။ ပရိစ္ဆေဒ ၉ ပိုင်း၊ ပရမတ္ထတရား ၄ ပါးကို သင်္ဂဟဂဏန်းဖြင့် ဖော်ပြထားသည်။",
    badge: "မူလကျမ်း",
  },
  {
    title: "ဝိဘာဝိနီဋီကာ",
    pali: "Vibhāvinī Ṭīkā",
    detail:
      "သင်္ဂဟကျမ်း၏ ပါဠိအနက်ဖွင့် ဋီကာကျမ်း။ အဘိဓမ္မာ သဘောတရားများကို အသေးစိတ် ရှင်းလင်းထားသည်။",
    badge: "ဋီကာ",
  },
  {
    title: "သင်္ဂြိုဟ်ဘာသာဋီကာ",
    pali: "Saṅgaha Bhāsā Ṭīkā",
    detail:
      "သင်္ဂဟကျမ်းကို မြန်မာဘာသာဖြင့် နိဿယပြန်၍ ဖွင့်ဆိုထားသော ကျမ်း။ မြန်မာစာဖတ်သူများအတွက် အထောက်အကူဖြစ်သည်။",
    badge: "ဘာသာဋီကာ",
  },
];

const ABOUT_STEPS = [
  {
    step: "၁",
    title: "Study Roadmap",
    detail:
      "ပထမပိုင်း၊ ဒုတိယပိုင်း၊ တတိယပိုင်း အလိုက် ပရိစ္ဆေဒ ၉ ပိုင်းကို လေ့လာပါ။ ကတ်ကိုနှိပ်လျှင် Chapter Explorer ဖွင့်သည်။",
  },
  {
    step: "၂",
    title: "Chapter Explorer",
    detail:
      "သရုပ်ခွဲဇယားနှင့် ပါဠိတော် နှစ်မျိုးဖြင့် ကြည့်နိုင်သည်။ ပါဠိတော်တွင် Roman ပြပုံ၊ ဖောင့်အရွယ်နှင့် Bookmark ပြုလုပ်နိုင်သည်။",
  },
  {
    step: "၃",
    title: "စိတ်သရုပ်ခွဲစက်",
    detail:
      "စိတ်တစ်ပါးကို ရွေးပြီး ယှဉ်သော စေတသိက်များ၊ ဝေဒနာ၊ ဟိတ်၊ ကိစ္စ၊ ဒွါရတို့ကို တွက်ချက်ကြည့်နိုင်သည်။",
  },
  {
    step: "၄",
    title: "ရှာဖွေမှု · Flashcards · Quiz",
    detail:
      "Ctrl+K ဖြင့် တရားအမည်များကို ရှာနိုင်သည်။ Flashcard လှန်ကြည့်ပြီး Quiz ဖြေဆိုကာ မှတ်တမ်းကို သိမ်းထားနိုင်သည်။",
  },
];

function ReferencesAboutModal({ initialTab = "references", onClose }) {
  const [activeTab, setActiveTab] = useState(initialTab);

  return (
    <ModalShell
      eyebrow="References · About"
      title={
        activeTab === "references"
          ? "ကျမ်းကိုးစာအုပ်များ"
          : "အဘိဓမ္မာ Visual Guide အကြောင်း"
      }
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div
        role="tablist"
        aria-label="ကျမ်းကိုး နှင့် အကြောင်း ရွေးချယ်ရန်"
        className="flex flex-wrap gap-2 border-b border-slate-700/60 pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "references"}
          onClick={() => setActiveTab("references")}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            activeTab === "references"
              ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
              : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
          }`}
        >
          ကျမ်းကိုးစာအုပ်များ
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "about"}
          onClick={() => setActiveTab("about")}
          className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
            activeTab === "about"
              ? "bg-gold-500/15 text-gold-300 shadow-[inset_0_0_0_1px_rgba(234,179,8,0.3)]"
              : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
          }`}
        >
          အကြောင်း
        </button>
      </div>

      <div className="mt-4">
        {activeTab === "references" ? (
          <div className="space-y-3">
            <div className="rounded-2xl border border-gold-500/25 bg-gold-500/5 p-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
                {matika.treatise.pali_roman ?? "Abhidhammattha-saṅgaha"}
              </p>
              <p className="myanmar-text mt-1 text-sm text-slate-300">
                {matika.treatise.pali_myanmar ??
                  "အဘိဓမ္မတ္ထသင်္ဂဟကျမ်း"}
              </p>
              <p className="myanmar-text mt-1 text-xs text-slate-500">
                {matika.treatise.tradition ?? ""}
              </p>
            </div>

            {REFERENCES.map((reference) => (
              <article
                key={reference.title}
                className="rounded-2xl border border-slate-700/60 bg-slate-900/30 p-4"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2 py-0.5 text-[9px] font-medium text-gold-300">
                    {reference.badge}
                  </span>
                  <p className="text-[10px] uppercase tracking-[0.16em] text-slate-500">
                    {reference.pali}
                  </p>
                </div>
                <h3 className="myanmar-text mt-1.5 text-sm font-semibold text-ink">
                  {reference.title}
                </h3>
                <p className="myanmar-text mt-1.5 text-xs leading-relaxed text-muted">
                  {reference.detail}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="myanmar-text text-sm text-muted">
              ဤ Visual Guide သည် ထေရဝါဒ အဘိဓမ္မာ သင်ယူသူများအတွက်
              ဒေတာမှ အလိုအလျောက် ဖန်တီးထားသော အပြန်အလှန်
              လေ့လာရေးကိရိယာဖြစ်သည်။
            </p>

            <div className="grid gap-2 sm:grid-cols-2">
              {ABOUT_STEPS.map((item) => (
                <article
                  key={item.step}
                  className="rounded-xl border border-slate-700/60 bg-slate-900/30 p-3.5"
                >
                  <div className="flex items-center gap-2">
                    <span className="grid size-7 place-items-center rounded-full border border-gold-500/30 bg-gold-500/10 text-[11px] font-bold text-gold-300">
                      {item.step}
                    </span>
                    <h3 className="text-xs font-semibold text-ink">
                      {item.title}
                    </h3>
                  </div>
                  <p className="myanmar-text mt-1.5 text-[11px] leading-relaxed text-muted">
                    {item.detail}
                  </p>
                </article>
              ))}
            </div>

            <div className="rounded-xl border border-slate-700/60 bg-slate-900/30 p-3.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                Keyboard Shortcuts
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-400">
                <li className="flex items-center justify-between gap-3">
                  <span>ရှာဖွေရန်</span>
                  <kbd className="rounded-md border border-slate-700/70 bg-slate-900/80 px-1.5 py-0.5 font-sans text-[10px]">
                    Ctrl+K / Cmd+K
                  </kbd>
                </li>
                <li className="flex items-center justify-between gap-3">
                  <span>Modal ပိတ်ရန်</span>
                  <kbd className="rounded-md border border-slate-700/70 bg-slate-900/80 px-1.5 py-0.5 font-sans text-[10px]">
                    Esc
                  </kbd>
                </li>
              </ul>
            </div>

            <p className="text-[10px] text-slate-500">
              Bookmark၊ Quiz မှတ်တမ်း၊ တရားထိုင်ချိန်မှတ်တမ်းများကို
              ဤစက်ပစ္စည်း၏ localStorage တွင်သာ သိမ်းထားသည်။
            </p>
          </div>
        )}
      </div>
    </ModalShell>
  );
}

export default function UtilityModals({ mode, onClose }) {
  if (mode === "daily") return <DailyDhammaModal onClose={onClose} />;
  if (mode === "timer") return <MeditationTimerModal onClose={onClose} />;
  if (mode === "references" || mode === "about") {
    return <ReferencesAboutModal initialTab={mode} onClose={onClose} />;
  }
  return null;
}


