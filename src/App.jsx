import { useEffect, useState } from "react";
import AppHeader from "./components/AppHeader";
import HeroBanner from "./components/HeroBanner";
import ConceptMapBanner from "./components/ConceptMapBanner";
import ParicchedaRoadmap from "./components/ParicchedaRoadmap";
import ChapterExplorer from "./components/ChapterExplorer";
import CittaAnalyzerModal from "./components/CittaAnalyzerModal";
import ConceptMapModal from "./components/ConceptMapModal";
import StudyToolsModal from "./components/StudyToolsModal";
import UtilityModals from "./components/UtilityModals";
import CetasikaGuide from "./components/CetasikaGuide";
import { findParamattha } from "./lib/content";
import { getLearningProgress, PROGRESS_EVENT } from "./lib/progress";

function BackButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-3.5 py-2 text-sm text-slate-300 transition duration-200 hover:border-gold-500/40 hover:bg-slate-700/60 hover:text-white"
    >
      <span aria-hidden="true">←</span>
      Dashboard
    </button>
  );
}

function PlaceholderView({ eyebrow, title, description, onBack }) {
  return (
    <section className="glass-card relative overflow-hidden rounded-2xl p-6 sm:p-8">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-gold-500/10 blur-3xl"
      />
      <div className="relative">
        <BackButton onClick={onBack} />
        <span className="mt-6 block text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-300">
          {eyebrow}
        </span>
        <h2 className="mt-2 text-balance text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {title}
        </h2>
        <p className="myanmar-text mt-3 max-w-2xl text-sm text-muted sm:text-base">
          {description}
        </p>
      </div>
    </section>
  );
}

function ProgressRow({ label, detail, percent, barClassName }) {
  return (
    <div>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-slate-200">{label}</p>
          <p className="myanmar-text mt-0.5 text-[10px] text-slate-500">
            {detail}
          </p>
        </div>
        <span className="text-sm font-bold text-ink">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-label={label}
        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${barClassName}`}
          style={{ width: percent + "%" }}
        />
      </div>
    </div>
  );
}

function LearningProgress({ progress }) {
  return (
    <section
      aria-labelledby="progress-title"
      className="glass-card relative overflow-hidden rounded-2xl p-5 sm:p-6"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-20 size-56 rounded-full bg-cetasika/10 blur-[80px]"
      />

      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.26em] text-cetasika-soft">
            <span aria-hidden="true">◔</span>
            Learning Progress
          </span>
          <h2
            id="progress-title"
            className="mt-1.5 text-lg font-bold tracking-tight text-ink"
          >
            လေ့လာမှု တိုးတက်မှု
          </h2>
          <p className="myanmar-text mt-1 text-xs text-muted">
            Bookmark နှင့် Quiz မှတ်တမ်းများကို အခြေခံ၍ တွက်ချက်ထားသည်။
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-700/60 bg-slate-900/40 px-4 py-2.5">
          <span className="text-3xl font-extrabold tracking-tight text-gold-300">
            {progress.overallPercent}%
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-slate-500">
            overall
          </span>
        </div>
      </div>

      <div className="relative mt-4 grid gap-4 sm:grid-cols-2">
        <ProgressRow
          label="Bookmarked Chapters"
          detail={
            "မှတ်သားထားသော ပရိစ္ဆေဒ " +
            progress.bookmarkedChapters +
            " / " +
            progress.totalChapters
          }
          percent={progress.bookmarkPercent}
          barClassName="bg-gradient-to-r from-gold-500 to-gold-300"
        />
        <ProgressRow
          label="Quiz Score"
          detail={
            "မှန်ကန်သော အဖြေ " +
            progress.quizCorrect +
            " / " +
            progress.quizAttempted +
            " · ရည်မှန်း " +
            progress.quizTarget
          }
          percent={progress.quizPercent}
          barClassName="bg-gradient-to-r from-cetasika to-cetasika-soft"
        />
      </div>

      {progress.bookmarkedChapters === 0 && progress.quizAttempted === 0 ? (
        <p className="myanmar-text relative mt-3 text-[11px] text-slate-500">
          ပရိစ္ဆေဒတစ်ခုကို Bookmark လုပ်ခြင်း သို့မဟုတ် Quiz ဖြေဆိုခြင်းဖြင့်
          တိုးတက်မှုကို စတင်မှတ်တမ်းတင်နိုင်ပါသည်။
        </p>
      ) : null}
    </section>
  );
}

export default function App() {
  const [view, setView] = useState("dashboard");
  const [selectedParamattha, setSelectedParamattha] = useState(null);
  const [selectedPariccheda, setSelectedPariccheda] = useState(null);
  const [activeAction, setActiveAction] = useState(null);
  const [progress, setProgress] = useState(() => getLearningProgress());

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setActiveAction("search");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    const refreshProgress = () => setProgress(getLearningProgress());
    window.addEventListener(PROGRESS_EVENT, refreshProgress);
    window.addEventListener("storage", refreshProgress);
    return () => {
      window.removeEventListener(PROGRESS_EVENT, refreshProgress);
      window.removeEventListener("storage", refreshProgress);
    };
  }, []);

  const openDashboard = () => {
    setView("dashboard");
    setSelectedParamattha(null);
    setSelectedPariccheda(null);
  };

  const handleAction = (id) => {
    if (id === "guide") {
      setActiveAction(null);
      setView("cetasika-guide");
      return;
    }
    setActiveAction(id);
  };

  const openParamattha = (id) => {
    setSelectedParamattha(id);
    setView("paramattha");
  };

  const openPariccheda = (number) => {
    setSelectedPariccheda(number);
    setView("chapter");
  };

  const closeModal = () => setActiveAction(null);

  const openChapterFromSearch = (number) => {
    setActiveAction(null);
    openPariccheda(number);
  };

  const selected = selectedParamattha
    ? findParamattha(selectedParamattha)
    : null;

  return (
    <div className="app-shell">
      <AppHeader
        onAction={handleAction}
        onHome={openDashboard}
        activeAction={view === "cetasika-guide" ? "guide" : activeAction}
      />

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {view === "dashboard" ? (
          <>
            <HeroBanner onSelectParamattha={openParamattha} />
            <ConceptMapBanner onExplore={() => setActiveAction("conceptmap")} />
            <LearningProgress progress={progress} />
            <ParicchedaRoadmap onSelectPariccheda={openPariccheda} />
          </>
        ) : null}

        {view === "paramattha" && selected ? (
          <PlaceholderView
            eyebrow={selected.eyebrow}
            title={`${selected.title} (${selected.pali})`}
            description={selected.description}
            onBack={openDashboard}
          />
        ) : null}

        {view === "cetasika-guide" ? (
          <CetasikaGuide onBack={openDashboard} />
        ) : null}

        {view === "chapter" && selectedPariccheda ? (
          <ChapterExplorer
            key={selectedPariccheda}
            chapterNumber={selectedPariccheda}
            onBack={openDashboard}
            onNavigate={openPariccheda}
          />
        ) : null}
      </main>

      {activeAction === "analyzer" ? (
        <CittaAnalyzerModal onClose={closeModal} />
      ) : null}

      {activeAction === "conceptmap" ? (
        <ConceptMapModal
          onClose={closeModal}
          onSelectPariccheda={openPariccheda}
          onSelectParamattha={openParamattha}
        />
      ) : null}

      {activeAction === "search" ? (
        <StudyToolsModal
          initialTab="search"
          onClose={closeModal}
          onOpenChapter={openChapterFromSearch}
        />
      ) : null}

      {activeAction === "daily" ||
      activeAction === "timer" ||
      activeAction === "references" ||
      activeAction === "about" ? (
        <UtilityModals mode={activeAction} onClose={closeModal} />
      ) : null}
    </div>
  );
}
