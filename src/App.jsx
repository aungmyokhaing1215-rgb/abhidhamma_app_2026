import { lazy, Suspense, useEffect, useState } from "react";
import AppHeader from "./components/AppHeader";
import HeroBanner from "./components/HeroBanner";
import ConceptMapBanner from "./components/ConceptMapBanner";
import ChapterProgressPanel from "./components/ChapterProgressPanel";
import ConceptualFrameworkView from "./components/ConceptualFrameworkView";
import ParicchedaRoadmap from "./components/ParicchedaRoadmap";
import ChapterExplorer from "./components/ChapterExplorer";
import ParamatthaDetailView from "./components/ParamatthaDetailView";
import CittaAnalyzerModal from "./components/CittaAnalyzerModal";
import ConceptMapModal from "./components/ConceptMapModal";
import StudyToolsModal from "./components/StudyToolsModal";
import UtilityModals from "./components/UtilityModals";
import CetasikaGuide from "./components/CetasikaGuide";
import CetasikaDetailModal from "./components/CetasikaDetailModal";
import VithiStageDetailModal from "./components/VithiStageDetailModal";
import VithimuttaDetailModal from "./components/VithimuttaDetailModal";
import RupaDetailModal from "./components/RupaDetailModal";
import CrossRefProvider from "./components/CrossRefProvider";
import {
  getCetasikaById,
  getEnrichedCitta,
  getRupaGuideData,
  getRupaType,
  getVithiStage,
  getVithimuttaCitta,
} from "./lib/abhidhammaLoader";
import { findParamattha } from "./lib/content";
import { getLearningProgress, PROGRESS_EVENT } from "./lib/progress";

const StudyBookView = lazy(() => import("./components/StudyBookView"));
const rupaOrigins = getRupaGuideData().origins;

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

      <div className="relative mt-4 grid gap-4 md:grid-cols-3">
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
          label="Bookmarked Sections"
          detail={
            "မှတ်သားထားသော အပိုင်း " +
            progress.bookmarkedSections +
            " / " +
            progress.totalSections
          }
          percent={progress.sectionPercent}
          barClassName="bg-gradient-to-r from-nibbana to-nibbana-soft"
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

      {progress.quizTopics.length ? (
        <div className="relative mt-4 border-t border-slate-700/60 pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Quiz အမျိုးအစားအလိုက်
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {progress.quizTopics.map((entry) => (
              <span
                key={entry.topic}
                className="myanmar-text inline-flex items-center gap-1.5 rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400"
              >
                {entry.topic}
                <span className="font-semibold text-gold-300">
                  {entry.correct}/{entry.attempted}
                </span>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {progress.bookmarkedChapters === 0 &&
      progress.bookmarkedSections === 0 &&
      progress.quizAttempted === 0 ? (
        <p className="myanmar-text relative mt-3 text-[11px] text-slate-500">
          ပရိစ္ဆေဒတစ်ခုကို Bookmark လုပ်ခြင်း သို့မဟုတ် Quiz ဖြေဆိုခြင်းဖြင့်
          တိုးတက်မှုကို စတင်မှတ်တမ်းတင်နိုင်ပါသည်။
        </p>
      ) : null}
    </section>
  );
}

function parseAppHash(hash) {
  const raw = String(hash ?? "").replace(/^#\/?/, "");

  if (raw.startsWith("chapter/")) {
    const number = Number(raw.split("/")[1]);
    if (Number.isInteger(number) && number >= 1 && number <= 9) {
      return { view: "chapter", chapter: number };
    }
  }

  if (raw === "guide") return { view: "cetasika-guide" };
  if (raw === "framework") return { view: "framework" };
  if (raw === "books" || raw.startsWith("books/")) {
    return { view: "study-books" };
  }

  if (raw.startsWith("paramattha/")) {
    const id = raw.split("/")[1];
    if (id) return { view: "paramattha", paramattha: id };
  }

  return { view: "dashboard" };
}

export default function App() {
  const initialRoute =
    typeof window !== "undefined"
      ? parseAppHash(window.location.hash)
      : { view: "dashboard" };
  const [view, setView] = useState(initialRoute.view);
  const [selectedParamattha, setSelectedParamattha] = useState(
    initialRoute.paramattha ?? null,
  );
  const [selectedPariccheda, setSelectedPariccheda] = useState(
    initialRoute.chapter ?? null,
  );
  const [activeAction, setActiveAction] = useState(null);
  const [analyzerCittaId, setAnalyzerCittaId] = useState(null);
  const [linkedCetasikaId, setLinkedCetasikaId] = useState(null);
  const [linkedVithiStageId, setLinkedVithiStageId] = useState(null);
  const [linkedRupaId, setLinkedRupaId] = useState(null);
  const [linkedVithimuttaId, setLinkedVithimuttaId] = useState(null);
  const [quizChapter, setQuizChapter] = useState(null);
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

  useEffect(() => {
    const handleHashChange = () => {
      const route = parseAppHash(window.location.hash);
      setView(route.view);
      setSelectedPariccheda(route.chapter ?? null);
      setSelectedParamattha(route.paramattha ?? null);
      setActiveAction(null);
    };

    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("popstate", handleHashChange);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("popstate", handleHashChange);
    };
  }, []);

  useEffect(() => {
    if (
      view === "study-books" &&
      typeof window !== "undefined" &&
      window.location.hash.startsWith("#books")
    ) {
      return;
    }

    let hash = "#dashboard";
    if (view === "chapter" && selectedPariccheda) {
      hash = "#chapter/" + selectedPariccheda;
    } else if (view === "cetasika-guide") {
      hash = "#guide";
    } else if (view === "framework") {
      hash = "#framework";
    } else if (view === "study-books") {
      hash = "#books";
    } else if (view === "paramattha" && selectedParamattha) {
      hash = "#paramattha/" + selectedParamattha;
    }

    if (typeof window !== "undefined" && window.location.hash !== hash) {
      window.history.pushState(null, "", hash);
    }
  }, [view, selectedPariccheda, selectedParamattha]);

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
    if (id === "framework") {
      setActiveAction(null);
      setView("framework");
      return;
    }
    if (id === "studybook") {
      setActiveAction(null);
      setView("study-books");
      return;
    }
    setAnalyzerCittaId(null);
    setQuizChapter(null);
    setActiveAction(id);
  };

  const openParamattha = (id) => {
    setSelectedParamattha(id);
    setView("paramattha");
  };

  const openFramework = () => {
    setActiveAction(null);
    setView("framework");
  };

  const openPariccheda = (number) => {
    setSelectedPariccheda(number);
    setView("chapter");
  };

  const closeLinkedOverlays = () => {
    setLinkedCetasikaId(null);
    setLinkedVithiStageId(null);
    setLinkedRupaId(null);
    setLinkedVithimuttaId(null);
  };

  const openLinkedCitta = (id) => {
    if (id == null) return;
    const enriched = getEnrichedCitta(id);
    closeLinkedOverlays();
    setAnalyzerCittaId(enriched?.id89 ?? id);
    setQuizChapter(null);
    setActiveAction("analyzer");
  };

  const openLinkedCetasika = (id) => {
    if (id == null) return;
    setActiveAction(null);
    setAnalyzerCittaId(null);
    setQuizChapter(null);
    closeLinkedOverlays();
    setLinkedCetasikaId(id);
  };

  const openLinkedVithiStage = (stageId) => {
    if (stageId == null) return;
    setActiveAction(null);
    setAnalyzerCittaId(null);
    setQuizChapter(null);
    closeLinkedOverlays();
    setLinkedVithiStageId(stageId);
  };

  const openLinkedRupa = (rupaId) => {
    if (rupaId == null) return;
    setActiveAction(null);
    setAnalyzerCittaId(null);
    setQuizChapter(null);
    closeLinkedOverlays();
    setLinkedRupaId(rupaId);
  };

  const openLinkedVithimutta = (vithimuttaId) => {
    if (vithimuttaId == null) return;
    setActiveAction(null);
    setAnalyzerCittaId(null);
    setQuizChapter(null);
    closeLinkedOverlays();
    setLinkedVithimuttaId(vithimuttaId);
  };

  const openLinkedChapter = (number) => {
    setActiveAction(null);
    setAnalyzerCittaId(null);
    setQuizChapter(null);
    closeLinkedOverlays();
    openPariccheda(number);
  };

  const closeModal = () => {
    setActiveAction(null);
    setAnalyzerCittaId(null);
    setQuizChapter(null);
  };

  const openChapterFromSearch = (number) => {
    setActiveAction(null);
    openPariccheda(number);
  };

  const selected = selectedParamattha
    ? findParamattha(selectedParamattha)
    : null;

  const crossRefValue = {
    openCitta: openLinkedCitta,
    openCetasika: openLinkedCetasika,
    openVithiStage: openLinkedVithiStage,
    openRupa: openLinkedRupa,
    openVithimutta: openLinkedVithimutta,
    openChapter: openLinkedChapter,
  };

  return (
    <CrossRefProvider value={crossRefValue}>
      <div className="app-shell">
      <AppHeader
        onAction={handleAction}
        onHome={openDashboard}
        activeAction={
          view === "cetasika-guide"
            ? "guide"
            : view === "study-books"
              ? "studybook"
              : view === "framework"
                ? "framework"
                : activeAction
        }
      />

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        {view === "dashboard" ? (
          <>
            <HeroBanner onSelectParamattha={openParamattha} />
            <ConceptMapBanner
              onExplore={() => setActiveAction("conceptmap")}
              onOpenFramework={openFramework}
            />
            <LearningProgress progress={progress} />
            <ChapterProgressPanel
              chapters={progress.chapterProgress}
              onSelectPariccheda={openPariccheda}
            />
            <ParicchedaRoadmap
              chapterProgress={progress.chapterProgress}
              onSelectPariccheda={openPariccheda}
            />
          </>
        ) : null}

        {view === "paramattha" && selected ? (
          <ParamatthaDetailView
            paramattha={selected}
            onBack={openDashboard}
            onOpenChapter={openPariccheda}
            onOpenConceptMap={() => setActiveAction("conceptmap")}
            onOpenGuide={() => {
              setSelectedParamattha(null);
              setView("cetasika-guide");
            }}
          />
        ) : null}

        {view === "cetasika-guide" ? (
          <CetasikaGuide onBack={openDashboard} />
        ) : null}

        {view === "framework" ? (
          <ConceptualFrameworkView
            onBack={openDashboard}
            onOpenChapter={openPariccheda}
          />
        ) : null}

        {view === "study-books" ? (
          <Suspense
            fallback={
              <section className="glass-card rounded-2xl p-6 text-sm text-slate-400">
                စာပေမူရင်းများ ဖွင့်နေသည်…
              </section>
            }
          >
            <StudyBookView
              onBack={openDashboard}
              onOpenChapter={openPariccheda}
              onOpenQuiz={(chapter) => {
                setQuizChapter(chapter);
                setActiveAction("quiz");
              }}
            />
          </Suspense>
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
        <CittaAnalyzerModal
          key={analyzerCittaId ?? "default"}
          initialCittaId={analyzerCittaId}
          onClose={closeModal}
        />
      ) : null}

      {activeAction === "conceptmap" ? (
        <ConceptMapModal
          onClose={closeModal}
          onSelectPariccheda={openPariccheda}
          onSelectParamattha={openParamattha}
        />
      ) : null}

      {activeAction === "search" || activeAction === "quiz" ? (
        <StudyToolsModal
          initialTab={activeAction === "quiz" ? "quiz" : "search"}
          chapterNumber={quizChapter}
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

      {linkedCetasikaId != null ? (
        <CetasikaDetailModal
          cetasika={getCetasikaById(linkedCetasikaId)}
          onClose={() => setLinkedCetasikaId(null)}
        />
      ) : null}

      {linkedVithiStageId != null ? (
        <VithiStageDetailModal
          stage={getVithiStage(linkedVithiStageId)}
          onClose={() => setLinkedVithiStageId(null)}
        />
      ) : null}

      {linkedRupaId != null ? (
        <RupaDetailModal
          rupa={getRupaType(linkedRupaId)}
          origins={rupaOrigins}
          onClose={() => setLinkedRupaId(null)}
        />
      ) : null}

      {linkedVithimuttaId != null ? (
        <VithimuttaDetailModal
          record={getVithimuttaCitta(linkedVithimuttaId)}
          kind="citta"
          onClose={() => setLinkedVithimuttaId(null)}
        />
      ) : null}
      </div>
    </CrossRefProvider>
  );
}
