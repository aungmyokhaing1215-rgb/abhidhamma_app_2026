import { useMemo, useState } from "react";
import {
  getFrameworkData,
  getRelationsForNode,
} from "../lib/frameworkLoader";
import { toMyanmarDigits } from "../lib/content";
import { useCrossRef } from "../lib/crossRefContext";

const framework = getFrameworkData();
const { layers, relations, nodes } = framework;

const layerById = new Map(layers.map((layer) => [layer.id, layer]));
const nodeById = new Map(nodes.map((node) => [node.id, node]));
const relationById = new Map(
  relations.map((relation) => [relation.id, relation]),
);

const chapterNodes = nodes
  .filter((node) => node.kind === "chapter")
  .sort((a, b) => (a.chapters[0] ?? 0) - (b.chapters[0] ?? 0));
const chapterNameByNumber = new Map(
  chapterNodes.map((node) => [node.chapters[0], node.labelMm]),
);

const LAYER_ACCENTS = {
  gold: {
    text: "text-gold-300",
    border: "border-gold-500/30",
    soft: "bg-gold-500/10",
    dot: "bg-gold-400",
  },
  cetasika: {
    text: "text-cetasika-soft",
    border: "border-cetasika/30",
    soft: "bg-cetasika/10",
    dot: "bg-cetasika",
  },
  rupa: {
    text: "text-rupa-soft",
    border: "border-rupa/30",
    soft: "bg-rupa/10",
    dot: "bg-rupa",
  },
  nibbana: {
    text: "text-nibbana-soft",
    border: "border-nibbana/30",
    soft: "bg-nibbana/10",
    dot: "bg-nibbana",
  },
  sky: {
    text: "text-sky-300",
    border: "border-sky-500/30",
    soft: "bg-sky-500/10",
    dot: "bg-sky-400",
  },
};

const RELATION_ACCENTS = {
  contains: {
    text: "text-gold-300",
    border: "border-gold-500/30",
    soft: "bg-gold-500/10",
  },
  co_arises: {
    text: "text-cetasika-soft",
    border: "border-cetasika/30",
    soft: "bg-cetasika/10",
  },
  classifies: {
    text: "text-sky-300",
    border: "border-sky-500/30",
    soft: "bg-sky-500/10",
  },
  supports: {
    text: "text-rupa-soft",
    border: "border-rupa/30",
    soft: "bg-rupa/10",
  },
  manifests_as: {
    text: "text-nibbana-soft",
    border: "border-nibbana/30",
    soft: "bg-nibbana/10",
  },
  causes: {
    text: "text-rose-300",
    border: "border-rose-500/30",
    soft: "bg-rose-500/10",
  },
  conditions: {
    text: "text-amber-300",
    border: "border-amber-400/30",
    soft: "bg-amber-400/10",
  },
  leads_to: {
    text: "text-emerald-300",
    border: "border-emerald-500/30",
    soft: "bg-emerald-500/10",
  },
  eliminates: {
    text: "text-fuchsia-300",
    border: "border-fuchsia-500/30",
    soft: "bg-fuchsia-500/10",
  },
  summarizes: {
    text: "text-teal-300",
    border: "border-teal-500/30",
    soft: "bg-teal-500/10",
  },
};

const DEFAULT_RELATION_ACCENT = {
  text: "text-slate-300",
  border: "border-slate-700/60",
  soft: "bg-slate-800/50",
};

function layerAccent(layerId) {
  const layer = layerById.get(layerId);
  return LAYER_ACCENTS[layer?.accent] ?? LAYER_ACCENTS.gold;
}

function relationAccent(relationId) {
  return RELATION_ACCENTS[relationId] ?? DEFAULT_RELATION_ACCENT;
}

function chapterBadge(node) {
  return (
    node.chapters[0] != null
      ? "ပိုဒ် " + toMyanmarDigits(node.chapters[0])
      : ""
  );
}

function RelationBadge({ relationId }) {
  const relation = relationById.get(relationId);
  const accent = relationAccent(relationId);
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2 py-0.5 text-[9px] font-semibold ${accent.border} ${accent.soft} ${accent.text}`}
    >
      {relation?.labelMm ?? relationId}
    </span>
  );
}

function NodeChip({ node, onSelect, active = false }) {
  if (!node) return null;
  const accent = layerAccent(node.layer);
  return (
    <button
      type="button"
      onClick={() => onSelect(node.id)}
      className={`group flex h-full flex-col rounded-xl border p-3 text-left transition ${
        active
          ? "border-gold-500/50 bg-gold-500/10"
          : "border-slate-700/50 bg-slate-900/35 hover:border-gold-500/40 hover:bg-slate-800/60"
      }`}
    >
      <span className="flex items-start justify-between gap-2">
        <span
          className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold ${accent.border} ${accent.soft} ${accent.text}`}
        >
          {layerById.get(node.layer)?.id ?? node.layer}
        </span>
        {node.chapters[0] != null ? (
          <span className="text-[9px] text-slate-500">
            {chapterBadge(node)}
          </span>
        ) : null}
      </span>
      <span className="myanmar-text mt-1.5 line-clamp-2 block text-xs font-semibold text-slate-200 group-hover:text-ink">
        {node.labelMm}
      </span>
      <span className="mt-0.5 block truncate text-[10px] text-slate-500">
        {node.pali}
        {node.pali && node.labelEn ? " · " : ""}
        {node.labelEn}
      </span>
    </button>
  );
}

function RelationItem({
  edge,
  otherNode,
  onSelectNode,
  onOpenChapter,
  activeRelation,
}) {
  if (activeRelation && edge.relation !== activeRelation) return null;
  if (!otherNode) return null;
  const otherAccent = layerAccent(otherNode.layer);
  return (
    <li className="rounded-xl border border-slate-700/50 bg-slate-950/30 p-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <RelationBadge relationId={edge.relation} />
        <button
          type="button"
          onClick={() => onSelectNode(otherNode.id)}
          className={`myanmar-text max-w-full rounded-lg border px-2 py-1 text-left text-[11px] font-medium transition hover:border-gold-500/50 ${otherAccent.border} ${otherAccent.soft} ${otherAccent.text}`}
        >
          {edge.direction === "out" ? "→ " : "← "}
          {otherNode.labelMm}
        </button>
      </div>
      <p className="myanmar-text mt-2 text-[11px] leading-relaxed text-slate-300">
        {edge.explanationMm}
      </p>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        {edge.stats?.length
          ? edge.stats.map((stat) => (
              <span
                key={stat}
                className="myanmar-text rounded-full border border-slate-700/60 bg-slate-900/50 px-2 py-0.5 text-[9px] text-slate-400"
              >
                {stat}
              </span>
            ))
          : null}
        {edge.evidenceChapters?.length ? (
          <span className="myanmar-text text-[9px] text-slate-500">
            အထောက်အထား —{" "}
            {edge.evidenceChapters
              .map((number) => "ပရိစ္ဆေဒ " + toMyanmarDigits(number))
              .join(", ")}
          </span>
        ) : null}
        {edge.evidenceChapters?.[0] != null && onOpenChapter ? (
          <button
            type="button"
            onClick={() => onOpenChapter(edge.evidenceChapters[0])}
            className="myanmar-text rounded-full border border-slate-700/60 bg-slate-800/40 px-2 py-0.5 text-[9px] text-slate-400 transition hover:border-gold-500/40 hover:text-gold-300"
          >
            ပရိစ္ဆေဒ {toMyanmarDigits(edge.evidenceChapters[0])} ဖွင့်ရန် →
          </button>
        ) : null}
      </div>
    </li>
  );
}

export default function ConceptualFrameworkView({ onBack, onOpenChapter }) {
  const crossRef = useCrossRef();
  const [activeLayer, setActiveLayer] = useState(null);
  const [activeRelation, setActiveRelation] = useState(null);
  const [query, setQuery] = useState("");
  const [selectedNodeId, setSelectedNodeId] = useState("citta");

  const normalizedQuery = query.trim().toLowerCase();

  const filteredNodes = useMemo(() => {
    return nodes.filter((node) => {
      if (activeLayer && node.layer !== activeLayer) return false;
      if (!normalizedQuery) return true;
      const haystack = [
        node.labelMm,
        node.labelEn,
        node.pali,
        ...(node.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [activeLayer, normalizedQuery]);

  const selectedNode = nodeById.get(selectedNodeId) ?? nodeById.get("citta");

  const selectNode = (nodeId) => {
    setSelectedNodeId(nodeId);
    if (typeof document !== "undefined") {
      document
        .getElementById("framework-explorer")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const selectedRelations = useMemo(
    () =>
      selectedNode
        ? getRelationsForNode(selectedNode.id)
        : { outgoing: [], incoming: [] },
    [selectedNode],
  );

  const accent = selectedNode
    ? layerAccent(selectedNode.layer)
    : LAYER_ACCENTS.gold;

  const visibleRelationCount = activeRelation
    ? selectedRelations.outgoing.filter(
        (edge) => edge.relation === activeRelation,
      ).length +
      selectedRelations.incoming.filter(
        (edge) => edge.relation === activeRelation,
      ).length
    : selectedRelations.outgoing.length + selectedRelations.incoming.length;

  const crossAction =
    selectedNode?.id === "citta"
      ? { label: "Citta Analyzer (စိတ် ၁) ဖွင့်ရန်", run: () => crossRef.openCitta(1) }
      : selectedNode?.id === "cetasika"
        ? { label: "စေတသိက် အသေးစိတ် (ဖဿ) ဖွင့်ရန်", run: () => crossRef.openCetasika(1) }
        : selectedNode?.id === "rupa"
          ? { label: "ရုပ်အသေးစိတ် (ပထဝီ) ဖွင့်ရန်", run: () => crossRef.openRupa("r_01") }
          : selectedNode?.id === "vithi"
            ? { label: "ဝီထိအဆင့် ဖွင့်ရန်", run: () => crossRef.openVithiStage("VITHI_01") }
            : selectedNode?.id === "vithimutta"
              ? { label: "ဝီထိမုတ်စိတ် ဖွင့်ရန်", run: () => crossRef.openVithimutta("vm_c_01") }
              : null;

  return (
    <div className="space-y-5">
      <section className="hero-surface relative overflow-hidden rounded-3xl border border-slate-700/60 px-5 py-6 shadow-[0_40px_120px_-60px_rgba(2,6,23,1)] sm:px-8 sm:py-7">
        <div
          aria-hidden="true"
          className="hero-grid pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-nibbana/15 blur-[90px]"
        />
        <div className="relative">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-3.5 py-2 text-sm text-slate-300 backdrop-blur-md transition duration-200 hover:border-gold-500/40 hover:bg-slate-700/60 hover:text-white"
          >
            <span aria-hidden="true">←</span>
            Dashboard
          </button>

          <div className="mt-5 max-w-4xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              Abhidhamma Conceptual Framework
            </span>
            <h1 className="mt-3 text-balance text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              အဘိဓမ္မာ Conceptual Framework
            </h1>
            <p className="myanmar-text mt-3 max-w-3xl text-sm leading-relaxed text-slate-300/90">
              {framework.subtitleMm}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="myanmar-text rounded-full border border-slate-700/60 bg-slate-900/40 px-3 py-1 text-[10px] text-slate-300">
                အလွှာ {toMyanmarDigits(layers.length)} လွှာ
              </span>
              <span className="myanmar-text rounded-full border border-slate-700/60 bg-slate-900/40 px-3 py-1 text-[10px] text-slate-300">
                Node {toMyanmarDigits(nodes.length)}
              </span>
              <span className="myanmar-text rounded-full border border-slate-700/60 bg-slate-900/40 px-3 py-1 text-[10px] text-slate-300">
                ဆက်စပ်မှု {toMyanmarDigits(framework.edges.length)}
              </span>
              <span className="myanmar-text rounded-full border border-gold-500/30 bg-gold-500/10 px-3 py-1 text-[10px] text-gold-300">
                ပရိစ္ဆေဒ {toMyanmarDigits(9)} ခုလုံး လွှမ်းခြုံသည်
              </span>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="framework-layers-title"
        className="glass-card relative overflow-hidden rounded-3xl p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              Five Layers
            </span>
            <h2
              id="framework-layers-title"
              className="myanmar-text mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl"
            >
              Framework အလွှာ ငါးလွှာ
            </h2>
            <p className="myanmar-text mt-1 max-w-3xl text-xs leading-relaxed text-muted">
              ပရမတ္ထအခြေခံမှ နာမ်ဖွဲ့စည်းပုံ၊ ဖြစ်စဉ်နှင့်ဘုံဘဝ၊ အစုအဖွဲ့နှင့်အကြောင်းခံကို
              ဖြတ်သန်း၍ ကျင့်စဉ်နှင့် နိဗ္ဗာန်အထိ ဆက်စပ်ပုံကို ပြထားသည်။
            </p>
          </div>
          {activeLayer ? (
            <button
              type="button"
              onClick={() => setActiveLayer(null)}
              className="rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-[10px] text-slate-400 transition hover:border-gold-500/40 hover:text-white"
            >
              အလွှာ filter ရှင်းရန်
            </button>
          ) : null}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-5">
          {layers.map((layer) => {
            const layerAcc = LAYER_ACCENTS[layer.accent] ?? LAYER_ACCENTS.gold;
            const layerNodeCount = nodes.filter(
              (node) => node.layer === layer.id,
            ).length;
            const isActive = activeLayer === layer.id;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() =>
                  setActiveLayer((current) =>
                    current === layer.id ? null : layer.id,
                  )
                }
                aria-pressed={isActive}
                className={`flex h-full flex-col rounded-2xl border p-4 text-left transition ${
                  isActive
                    ? `${layerAcc.border} ${layerAcc.soft}`
                    : "border-slate-700/50 bg-slate-900/35 hover:border-gold-500/40 hover:bg-slate-800/60"
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span
                    className={`grid size-8 place-items-center rounded-lg border text-xs font-bold ${layerAcc.border} ${layerAcc.soft} ${layerAcc.text}`}
                  >
                    {layer.id}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Node {toMyanmarDigits(layerNodeCount)}
                  </span>
                </span>
                <span
                  className={`myanmar-text mt-2.5 text-sm font-bold ${layerAcc.text}`}
                >
                  {layer.nameMm}
                </span>
                <span className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-slate-500">
                  {layer.nameEn}
                </span>
                <span className="myanmar-text mt-2 line-clamp-3 text-[11px] leading-relaxed text-slate-400">
                  {layer.descriptionMm}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-1.5 rounded-2xl border border-slate-700/50 bg-slate-950/30 px-3.5 py-3">
          <span className="myanmar-text text-[10px] font-semibold text-slate-500">
            ဆက်စပ်စီးကြောင်း —
          </span>
          {layers.map((layer, index) => (
            <span
              key={layer.id}
              className="inline-flex items-center gap-1.5"
            >
              <span className="myanmar-text rounded-full border border-slate-700/60 bg-slate-900/50 px-2 py-0.5 text-[10px] text-slate-300">
                {layer.nameMm}
              </span>
              {index < layers.length - 1 ? (
                <span aria-hidden="true" className="text-gold-300/70">
                  →
                </span>
              ) : null}
            </span>
          ))}
        </div>
      </section>

      <div
        id="framework-explorer"
        className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_26rem]"
      >
        <section
          aria-labelledby="framework-nodes-title"
          className="glass-card rounded-3xl p-4 sm:p-6"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-cetasika-soft">
                Node Explorer
              </span>
              <h2
                id="framework-nodes-title"
                className="myanmar-text mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl"
              >
                တရားနှင့် သဘောတရား Node များ
              </h2>
            </div>
            <span className="text-[10px] text-slate-500">
              {toMyanmarDigits(filteredNodes.length)} /{" "}
              {toMyanmarDigits(nodes.length)}
            </span>
          </div>

          <label className="mt-3 block">
            <span className="sr-only">Node များ ရှာရန်</span>
            <div className="flex items-center gap-2 rounded-2xl border border-slate-700/70 bg-slate-950/50 px-4 py-3 focus-within:border-gold-500/50">
              <span aria-hidden="true" className="text-gold-300">
                ⌕
              </span>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="တရားအမည် / Pali / English — ရှာဖွေရန်"
                className="w-full bg-transparent text-sm text-ink placeholder:text-slate-600 focus:outline-none"
              />
            </div>
          </label>

          <div className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setActiveRelation(null)}
              aria-pressed={activeRelation === null}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${
                activeRelation === null
                  ? "border-gold-500/40 bg-gold-500/15 text-gold-300"
                  : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:border-gold-500/40 hover:text-white"
              }`}
            >
              ဆက်စပ်မှုအားလုံး
            </button>
            {relations.map((relation) => {
              const relAcc = relationAccent(relation.id);
              const isActive = activeRelation === relation.id;
              return (
                <button
                  key={relation.id}
                  type="button"
                  onClick={() =>
                    setActiveRelation((current) =>
                      current === relation.id ? null : relation.id,
                    )
                  }
                  aria-pressed={isActive}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition ${
                    isActive
                      ? `${relAcc.border} ${relAcc.soft} ${relAcc.text}`
                      : "border-slate-700/70 bg-slate-800/50 text-slate-400 hover:border-gold-500/40 hover:text-white"
                  }`}
                >
                  {relation.labelMm}
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-4">
            {layers.map((layer) => {
              const layerNodes = filteredNodes.filter(
                (node) => node.layer === layer.id,
              );
              if (!layerNodes.length) return null;
              const layerAcc =
                LAYER_ACCENTS[layer.accent] ?? LAYER_ACCENTS.gold;
              return (
                <div key={layer.id}>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={`size-1.5 rounded-full ${layerAcc.dot}`}
                      />
                      <h3 className="myanmar-text text-sm font-semibold text-ink">
                        {layer.nameMm}
                      </h3>
                      <span className="text-[10px] text-slate-500">
                        {layer.nameEn}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500">
                      {toMyanmarDigits(layerNodes.length)}
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {layerNodes.map((node) => (
                      <NodeChip
                        key={node.id}
                        node={node}
                        active={selectedNode?.id === node.id}
                        onSelect={setSelectedNodeId}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
            {filteredNodes.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-700/60 px-4 py-8 text-center text-sm text-slate-500">
                ရှာဖွေမှု မတွေ့ပါ။ အခြားစကားလုံးဖြင့် ကြိုးစားပါ။
              </p>
            ) : null}
          </div>
        </section>

        <aside className="xl:sticky xl:top-24 xl:self-start">
          {selectedNode ? (
            <section
              aria-labelledby="framework-node-detail-title"
              className="glass-card rounded-3xl p-4 sm:p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] ${accent.border} ${accent.soft} ${accent.text}`}
                >
                  <span
                    aria-hidden="true"
                    className={`size-1.5 rounded-full ${accent.dot}`}
                  />
                  <span className="myanmar-text">
                    {layerById.get(selectedNode.layer)?.nameMm ??
                      selectedNode.layer}
                  </span>
                </span>
                <span className="myanmar-text text-[10px] text-slate-500">
                  {selectedNode.chapters
                    .map((number) => "ပိုဒ် " + toMyanmarDigits(number))
                    .join(" · ")}
                </span>
              </div>

              <h2
                id="framework-node-detail-title"
                className="myanmar-text mt-3 text-lg font-extrabold tracking-tight text-ink"
              >
                {selectedNode.labelMm}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {selectedNode.pali}
                {selectedNode.pali && selectedNode.labelEn ? " · " : ""}
                {selectedNode.labelEn}
              </p>

              <p className="myanmar-text mt-3 text-xs leading-relaxed text-slate-300">
                {selectedNode.summaryMm}
              </p>
              {selectedNode.summaryEn ? (
                <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
                  {selectedNode.summaryEn}
                </p>
              ) : null}

              <div className="mt-3 flex flex-wrap gap-1.5">
                {selectedNode.chapters.map((number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => onOpenChapter?.(number)}
                    className="myanmar-text rounded-full border border-slate-700/60 bg-slate-800/40 px-2.5 py-1 text-[10px] text-slate-300 transition hover:border-gold-500/40 hover:text-gold-300"
                  >
                    {chapterNameByNumber.get(number) ??
                      "ပရိစ္ဆေဒ " + toMyanmarDigits(number)}
                  </button>
                ))}
              </div>

              {crossAction ? (
                <button
                  type="button"
                  onClick={crossAction.run}
                  className="myanmar-text mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 px-4 py-2 text-[11px] font-semibold text-slate-950 transition hover:-translate-y-0.5 active:translate-y-0"
                >
                  {crossAction.label}
                </button>
              ) : null}

              <div className="mt-4 border-t border-slate-700/60 pt-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="myanmar-text text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
                    ဆက်စပ်မှုများ
                  </p>
                  <span className="text-[10px] text-slate-500">
                    {toMyanmarDigits(visibleRelationCount)}
                  </span>
                </div>

                {visibleRelationCount > 0 ? (
                  <ul className="mt-2 max-h-[30rem] space-y-2 overflow-y-auto pr-1">
                    {selectedRelations.outgoing.map((edge) => (
                      <RelationItem
                        key={edge.id}
                        edge={edge}
                        otherNode={nodeById.get(edge.to)}
                        onSelectNode={selectNode}
                        onOpenChapter={onOpenChapter}
                        activeRelation={activeRelation}
                      />
                    ))}
                    {selectedRelations.incoming.map((edge) => (
                      <RelationItem
                        key={edge.id}
                        edge={edge}
                        otherNode={nodeById.get(edge.from)}
                        onSelectNode={selectNode}
                        onOpenChapter={onOpenChapter}
                        activeRelation={activeRelation}
                      />
                    ))}
                  </ul>
                ) : (
                  <p className="myanmar-text mt-2 rounded-xl border border-dashed border-slate-700/60 px-3 py-4 text-center text-[11px] text-slate-500">
                    ရွေးထားသော ဆက်စပ်မှုအမျိုးအစားဖြင့် ဆက်စပ်မှု မရှိပါ။
                  </p>
                )}
              </div>
            </section>
          ) : null}
        </aside>
      </div>

      <section
        aria-labelledby="framework-chapters-title"
        className="glass-card rounded-3xl p-4 sm:p-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-300">
              Chapter Connections
            </span>
            <h2
              id="framework-chapters-title"
              className="myanmar-text mt-1 text-xl font-bold tracking-tight text-ink sm:text-2xl"
            >
              ပရိစ္ဆေဒ ကိုးခု ဆက်စပ်မှု ဇယား
            </h2>
            <p className="myanmar-text mt-1 max-w-3xl text-xs leading-relaxed text-muted">
              ပရိစ္ဆေဒတစ်ခုချင်းစီမှ ဆက်စပ်နေသော တရားများနှင့် အခြားပရိစ္ဆေဒများသို့
              ဆက်စပ်မှုကို ကြည့်ရှုနိုင်သည်။
            </p>
          </div>
        </div>

        <div className="mt-4 grid gap-3 lg:grid-cols-3">
          {chapterNodes.map((chapterNode) => {
            const number = chapterNode.chapters[0];
            const chapterAcc = layerAccent(chapterNode.layer);
            const nodeRelations = getRelationsForNode(chapterNode.id);
            const allEdges = [
              ...nodeRelations.outgoing,
              ...nodeRelations.incoming,
            ].filter(
              (edge) =>
                !activeRelation || edge.relation === activeRelation,
            );
            return (
              <article
                key={chapterNode.id}
                className="flex h-full flex-col rounded-2xl border border-slate-700/50 bg-slate-900/35 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenChapter?.(number)}
                    className="flex min-w-0 items-start gap-2.5 text-left"
                  >
                    <span
                      className={`grid size-9 shrink-0 place-items-center rounded-xl border text-xs font-bold ${chapterAcc.border} ${chapterAcc.soft} ${chapterAcc.text}`}
                    >
                      {toMyanmarDigits(number)}
                    </span>
                    <span className="min-w-0">
                      <span className="myanmar-text block text-sm font-bold text-ink">
                        {chapterNode.labelMm}
                      </span>
                      <span className="mt-0.5 block truncate text-[10px] text-slate-500">
                        {chapterNode.pali}
                      </span>
                    </span>
                  </button>
                  <span className="shrink-0 rounded-full border border-slate-700/60 bg-slate-950/40 px-2 py-0.5 text-[9px] text-slate-500">
                    {toMyanmarDigits(allEdges.length)} ဆက်စပ်
                  </span>
                </div>

                <p className="myanmar-text mt-2 text-[11px] leading-relaxed text-slate-400">
                  {chapterNode.summaryMm}
                </p>

                <div className="mt-3 space-y-1.5">
                  {allEdges.map((edge) => {
                    const otherNode = nodeById.get(
                      edge.direction === "out" ? edge.to : edge.from,
                    );
                    if (!otherNode) return null;
                    const relAcc = relationAccent(edge.relation);
                    return (
                      <button
                        key={edge.id}
                        type="button"
                        onClick={() => selectNode(otherNode.id)}
                        className="flex w-full items-start gap-2 rounded-lg border border-slate-700/50 bg-slate-950/30 px-2.5 py-1.5 text-left transition hover:border-gold-500/40 hover:bg-slate-800/60"
                      >
                        <span
                          className={`mt-0.5 shrink-0 text-[10px] ${relAcc.text}`}
                          aria-hidden="true"
                        >
                          {edge.direction === "out" ? "→" : "←"}
                        </span>
                        <span className="min-w-0">
                          <span className="myanmar-text block text-[11px] font-medium text-slate-200">
                            {otherNode.labelMm}
                          </span>
                          <span
                            className={`myanmar-text mt-0.5 block text-[9px] ${relAcc.text}`}
                          >
                            {relationById.get(edge.relation)?.labelMm ??
                              edge.relation}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => onOpenChapter?.(number)}
                  className="myanmar-text mt-auto inline-flex items-center justify-between gap-2 pt-3 text-[10px] font-semibold text-slate-400 transition hover:text-gold-300"
                >
                  ပရိစ္ဆေဒ ဖွင့်ရန်
                  <span aria-hidden="true">→</span>
                </button>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
