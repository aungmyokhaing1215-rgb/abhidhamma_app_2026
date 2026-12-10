import { useEffect, useState } from "react";
import AppHeader from "./components/AppHeader";
import HeroBanner from "./components/HeroBanner";
import ConceptMapBanner from "./components/ConceptMapBanner";
import ParicchedaRoadmap from "./components/ParicchedaRoadmap";
import ChapterExplorer from "./components/ChapterExplorer";
import CittaAnalyzerModal from "./components/CittaAnalyzerModal";
import ConceptMapModal from "./components/ConceptMapModal";
import StudyToolsModal from "./components/StudyToolsModal";
import { CloseIcon } from "./components/Icons";
import { findParamattha } from "./lib/content";

const ACTION_TITLES = {
  search: "ရှာဖွေရန်",
  daily: "အသိစေ့",
  analyzer: "စိတ်သရုပ်ခွဲစက်",
  timer: "တရားထိုင်ချိန်မှတ်",
  guide: "Citta & Cetasika Guide",
  references: "ကျမ်းကိုးစာအုပ်များ",
  about: "အကြောင်း",
};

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

function ActionPlaceholderModal({ actionId, onClose }) {
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="action-placeholder-title"
        className="animate-modal-in relative w-full max-w-md rounded-2xl border border-slate-700/70 bg-panel/95 p-6 shadow-[0_40px_120px_-40px_rgba(2,6,23,1)]"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-300">
              Coming Soon
            </span>
            <h2
              id="action-placeholder-title"
              className="mt-1.5 text-lg font-bold tracking-tight text-ink"
            >
              {ACTION_TITLES[actionId] ?? "လုပ်ဆောင်ချက်"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ပိတ်ရန်"
            className="grid size-9 shrink-0 place-items-center rounded-full border border-slate-700/70 bg-slate-800/60 text-slate-400 transition hover:border-gold-500/40 hover:text-white"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
        <p className="myanmar-text mt-4 text-sm text-muted">
          ဤလုပ်ဆောင်ချက်ကို လာမည့်အဆင့်များတွင် ထည့်သွင်းဖော်ပြပါမည်။
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:-translate-y-0.5 active:translate-y-0"
        >
          နားလည်ပါပြီ
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("dashboard");
  const [selectedParamattha, setSelectedParamattha] = useState(null);
  const [selectedPariccheda, setSelectedPariccheda] = useState(null);
  const [activeAction, setActiveAction] = useState(null);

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

  const openDashboard = () => {
    setView("dashboard");
    setSelectedParamattha(null);
    setSelectedPariccheda(null);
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
      <AppHeader onAction={setActiveAction} onHome={openDashboard} />

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {view === "dashboard" ? (
          <>
            <HeroBanner onSelectParamattha={openParamattha} />
            <ConceptMapBanner onExplore={() => setActiveAction("conceptmap")} />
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

        {view === "chapter" && selectedPariccheda ? (
          <ChapterExplorer
            key={selectedPariccheda}
            chapterNumber={selectedPariccheda}
            onBack={openDashboard}
            onNavigate={openPariccheda}
          />
        ) : null}

      </main>

      {activeAction === "analyzer" || activeAction === "guide" ? (
        <CittaAnalyzerModal onClose={closeModal} />
      ) : null}

      {activeAction === "conceptmap" ? (
        <ConceptMapModal
          onClose={closeModal}
          onSelectPariccheda={openPariccheda}
          onSelectParamattha={openParamattha}
        />
      ) : null}

      {activeAction === "search" || activeAction === "daily" ? (
        <StudyToolsModal
          initialTab={activeAction === "daily" ? "flashcards" : "search"}
          onClose={closeModal}
          onOpenChapter={openChapterFromSearch}
        />
      ) : null}

      {activeAction &&
      !["analyzer", "guide", "conceptmap", "search", "daily"].includes(
        activeAction,
      ) ? (
        <ActionPlaceholderModal actionId={activeAction} onClose={closeModal} />
      ) : null}
    </div>
  );
}
