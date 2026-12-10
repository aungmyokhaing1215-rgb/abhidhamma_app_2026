import ModalShell from "./ModalShell";
import { paramatthas, toMyanmarDigits } from "../lib/content";
import {
  getAllParicchedas,
  getExamSummary,
  getMatikaData,
} from "../lib/abhidhammaLoader";

const matika = getMatikaData();
const chapters = getAllParicchedas();
const exam = getExamSummary();

const PARAMATTHA_COLORS = {
  citta: "#facc15",
  cetasika: "#10b981",
  rupa: "#f59e0b",
  nibbana: "#6366f1",
};

const chapterByNumber = new Map(
  chapters.map((chapter) => [chapter.number, chapter]),
);

const overview = Array.isArray(exam?.paramattha_four_overview)
  ? exam.paramattha_four_overview
  : [];

const coverageByParamattha = new Map(
  paramatthas.map((paramattha, index) => {
    const match = overview.find(
      (entry) => Number(entry.id) === index + 1,
    );
    const covered = Array.isArray(match?.covered_in_chapters)
      ? match.covered_in_chapters.map(Number)
      : paramattha.related;
    return [paramattha.id, covered];
  }),
);

const PAR_X = 24;
const PAR_W = 210;
const PAR_H = 74;
const PAR_YS = [120, 242, 364, 486];

const LANE_X = [300, 560, 820];
const LANE_W = 216;
const LANE_HEADER_Y = 44;
const LANE_HEADER_H = 58;
const CHAPTER_Y = [148, 278, 408];
const CHAPTER_H = 96;

const chapterPositions = new Map();
matika.phases.forEach((phase, phaseIndex) => {
  phase.numbers.forEach((number, rowIndex) => {
    chapterPositions.set(number, {
      x: LANE_X[phaseIndex] ?? LANE_X[0],
      y: CHAPTER_Y[rowIndex] ?? CHAPTER_Y[0],
    });
  });
});

function connectorPath(x1, y1, x2, y2) {
  const mid = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mid} ${y1}, ${mid} ${y2}, ${x2} ${y2}`;
}

function handleKeyActivate(event, action) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    action();
  }
}

export default function ConceptMapModal({
  onClose,
  onSelectPariccheda,
  onSelectParamattha,
}) {
  const selectChapter = (number) => {
    onClose();
    onSelectPariccheda?.(number);
  };

  const selectParamattha = (id) => {
    onClose();
    onSelectParamattha?.(id);
  };

  return (
    <ModalShell
      eyebrow="Paramattha · Pariccheda · Phase"
      title="အဘိဓမ္မာ (၉) ပိုင်း ဆက်စပ်မှုပြ ဇယား"
      onClose={onClose}
      maxWidth="max-w-6xl"
    >
      <p className="myanmar-text text-sm text-muted">
        ပရမတ္ထတရား လေးပါးမှ ပရိစ္ဆေဒ (၉) ပိုင်းနှင့် လေ့လာရေးအဆင့်
        သုံးဆင့်သို့ ဆက်စပ်ပုံကို ပြသထားသည်။ မည်သည့် node ကိုမဆို
        နှိပ်ပြီး သက်ဆိုင်ရာ အကြောင်းအရာသို့ တိုက်ရိုက်ကူးနိုင်ပါသည်။
      </p>

      <div className="mt-3 flex flex-wrap gap-2">
        {paramatthas.map((paramattha) => (
          <span
            key={paramattha.id}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/60 bg-slate-900/40 px-2.5 py-1 text-[10px] text-slate-400"
          >
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full"
              style={{
                backgroundColor:
                  PARAMATTHA_COLORS[paramattha.id] ?? "#facc15",
              }}
            />
            {paramattha.title}
          </span>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-700/60 bg-slate-950/40 p-2">
        <svg
          viewBox="0 0 1048 580"
          role="img"
          aria-label="ပရမတ္ထတရား လေးပါးမှ ပရိစ္ဆေဒ ကိုးပိုင်းသို့ ဆက်စပ်မှုပြ ဇယား"
          className="h-auto w-full min-w-[880px]"
          style={{
            fontFamily:
              "var(--font-myanmar), 'Noto Sans Myanmar', sans-serif",
          }}
        >
          <defs>
            <linearGradient id="phaseLane" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e293b" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#0f172a" stopOpacity="0.35" />
            </linearGradient>
            <filter id="nodeGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {matika.phases.map((phase, phaseIndex) => {
            const x = LANE_X[phaseIndex] ?? LANE_X[0];
            return (
              <g
                key={phase.number}
                role="button"
                tabIndex={0}
                aria-label={
                  phase.name +
                  " — ပရိစ္ဆေဒ " +
                  toMyanmarDigits(phase.numbers[0]) +
                  " မှ စ၍ လေ့လာရန်"
                }
                onClick={() => selectChapter(phase.numbers[0])}
                onKeyDown={(event) =>
                  handleKeyActivate(event, () =>
                    selectChapter(phase.numbers[0]),
                  )
                }
                className="group cursor-pointer outline-none"
              >
                <rect
                  x={x}
                  y={LANE_HEADER_Y}
                  width={LANE_W}
                  height={LANE_HEADER_H}
                  rx="14"
                  fill="url(#phaseLane)"
                  stroke="#eab308"
                  strokeOpacity="0.3"
                  className="transition group-hover:stroke-[#facc15] group-focus-visible:stroke-[#facc15]"
                />
                <text
                  x={x + 16}
                  y={LANE_HEADER_Y + 24}
                  fill="#fde047"
                  fontSize="13"
                  fontWeight="700"
                >
                  {phase.name}
                </text>
                <text
                  x={x + 16}
                  y={LANE_HEADER_Y + 43}
                  fill="#94a3b8"
                  fontSize="10"
                >
                  ပရိစ္ဆေဒ {toMyanmarDigits(phase.numbers[0])} –{" "}
                  {toMyanmarDigits(phase.numbers[phase.numbers.length - 1])}
                </text>
                <title>{phase.name}</title>
              </g>
            );
          })}

          {paramatthas.map((paramattha, index) => {
            const covered = coverageByParamattha.get(paramattha.id) ?? [];
            const y = PAR_YS[index] ?? PAR_YS[0];
            return covered.map((number) => {
              const position = chapterPositions.get(Number(number));
              if (!position) return null;
              return (
                <path
                  key={paramattha.id + "-" + number}
                  d={connectorPath(
                    PAR_X + PAR_W,
                    y + PAR_H / 2,
                    position.x,
                    position.y + CHAPTER_H / 2,
                  )}
                  fill="none"
                  stroke={PARAMATTHA_COLORS[paramattha.id] ?? "#facc15"}
                  strokeWidth="1.4"
                  strokeOpacity="0.28"
                />
              );
            });
          })}

          {paramatthas.map((paramattha, index) => {
            const y = PAR_YS[index] ?? PAR_YS[0];
            const color = PARAMATTHA_COLORS[paramattha.id] ?? "#facc15";
            return (
              <g
                key={paramattha.id}
                role="button"
                tabIndex={0}
                aria-label={paramattha.title + " အကြောင်း လေ့လာရန်"}
                onClick={() => selectParamattha(paramattha.id)}
                onKeyDown={(event) =>
                  handleKeyActivate(event, () =>
                    selectParamattha(paramattha.id),
                  )
                }
                className="group cursor-pointer outline-none"
              >
                <rect
                  x={PAR_X}
                  y={y}
                  width={PAR_W}
                  height={PAR_H}
                  rx="16"
                  fill="#1e293b"
                  fillOpacity="0.85"
                  stroke={color}
                  strokeOpacity="0.4"
                  className="transition group-hover:stroke-opacity-90 group-focus-visible:stroke-opacity-90"
                />
                <rect
                  x={PAR_X}
                  y={y + 14}
                  width="3"
                  height={PAR_H - 28}
                  rx="2"
                  fill={color}
                />
                <text
                  x={PAR_X + 18}
                  y={y + 28}
                  fill="#f8fafc"
                  fontSize="15"
                  fontWeight="700"
                >
                  {paramattha.title}
                </text>
                <text
                  x={PAR_X + 18}
                  y={y + 46}
                  fill="#94a3b8"
                  fontSize="10"
                >
                  {paramattha.pali}
                </text>
                <text
                  x={PAR_X + 18}
                  y={y + 62}
                  fill={color}
                  fontSize="11"
                  fontWeight="700"
                >
                  {paramattha.count}
                </text>
                <title>{paramattha.description}</title>
              </g>
            );
          })}

          {matika.phases.map((phase, phaseIndex) =>
            phase.numbers.map((number, rowIndex) => {
              const chapter = chapterByNumber.get(Number(number));
              if (!chapter) return null;
              const x = LANE_X[phaseIndex] ?? LANE_X[0];
              const y = CHAPTER_Y[rowIndex] ?? CHAPTER_Y[0];
              return (
                <g
                  key={"chapter-" + number}
                  role="button"
                  tabIndex={0}
                  aria-label={
                    "ပရိစ္ဆေဒ " +
                    toMyanmarDigits(number) +
                    " " +
                    chapter.nameMyanmar +
                    " — ဖွင့်ရန်"
                  }
                  onClick={() => selectChapter(number)}
                  onKeyDown={(event) =>
                    handleKeyActivate(event, () => selectChapter(number))
                  }
                  className="group cursor-pointer outline-none"
                >
                  <rect
                    x={x}
                    y={y}
                    width={LANE_W}
                    height={CHAPTER_H}
                    rx="14"
                    fill="#1e293b"
                    fillOpacity="0.7"
                    stroke="#334155"
                    className="transition group-hover:fill-[#243449] group-hover:stroke-[#eab308] group-focus-visible:stroke-[#eab308]"
                  />
                  <circle
                    cx={x + 26}
                    cy={y + 28}
                    r="13"
                    fill="#eab308"
                    fillOpacity="0.16"
                    stroke="#eab308"
                    strokeOpacity="0.5"
                  />
                  <text
                    x={x + 26}
                    y={y + 32}
                    textAnchor="middle"
                    fill="#fde047"
                    fontSize="11"
                    fontWeight="700"
                  >
                    {toMyanmarDigits(number)}
                  </text>
                  <text
                    x={x + 48}
                    y={y + 32}
                    fill="#f8fafc"
                    fontSize="13"
                    fontWeight="600"
                  >
                    {chapter.nameMyanmar}
                  </text>
                  <text
                    x={x + 16}
                    y={y + 54}
                    fill="#94a3b8"
                    fontSize="9.5"
                  >
                    {chapter.titlePaliRoman
                      ? chapter.titlePaliRoman.slice(0, 30)
                      : ""}
                  </text>
                  <text
                    x={x + 16}
                    y={y + 78}
                    fill="#facc15"
                    fontSize="9.5"
                    fillOpacity="0.85"
                  >
                    အပိုင်း {toMyanmarDigits(chapter.counts.sections)} · အချက်{" "}
                    {toMyanmarDigits(chapter.counts.items)}
                  </text>
                  <title>
                    {`ပရိစ္ဆေဒ ${toMyanmarDigits(number)} — ${chapter.nameMyanmar}`}
                  </title>
                </g>
              );
            }),
          )}
        </svg>
      </div>
    </ModalShell>
  );
}
