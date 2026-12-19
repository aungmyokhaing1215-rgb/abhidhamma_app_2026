import { toMyanmarDigits } from "../lib/content";
import { getCetasikaById } from "../lib/abhidhammaLoader";
import {
  getCetasikaIdsForCitta,
  getRupasForCitta,
  getVithiStagesForCitta,
  getVithimuttaForCitta,
  resolveCetasikaId,
} from "../lib/crossRefs";
import { useCrossRef } from "../lib/crossRefContext";

function Fact({ label, node }) {
  if (!node) return null;
  const mm = node.mm ?? "";
  const secondary = [node.pali, node.en].filter(Boolean).join(" · ");
  if (!mm && !secondary) return null;

  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-900/35 p-3">
      <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
        {label}
      </span>
      {mm ? (
        <p className="myanmar-text mt-1 text-sm font-semibold text-ink">
          {mm}
        </p>
      ) : null}
      {secondary ? (
        <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">
          {secondary}
        </p>
      ) : null}
    </div>
  );
}

function PairedList({ title, node, showEnglish = true }) {
  const items = Array.isArray(node?.items) ? node.items : [];
  const note = node?.noteMm ?? node?.note_mm ?? "";
  if (!items.length && !note) return null;

  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-900/35 p-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
        {title}
      </p>
      <ul className="mt-2 space-y-1.5">
        {items.map((item, index) => (
          <li
            key={(item.pali || item.mm || item.en) + "-" + index}
            className="rounded-lg border border-slate-700/40 bg-slate-950/30 px-2.5 py-1.5"
          >
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="myanmar-text text-xs font-medium text-slate-200">
                {item.mm || item.en || item.pali}
              </span>
              {item.pali ? (
                <span className="text-[10px] text-gold-300/80">
                  {item.pali}
                </span>
              ) : null}
            </div>
            {showEnglish && item.en ? (
              <p className="mt-0.5 text-[10px] text-slate-500">{item.en}</p>
            ) : null}
          </li>
        ))}
      </ul>
      {note ? (
        <p className="myanmar-text mt-2 text-[11px] leading-relaxed text-slate-400">
          {note}
        </p>
      ) : null}
    </div>
  );
}

export default function CittaEnrichedDetails({ enriched, compact = false }) {
  const crossRef = useCrossRef();
  if (!enriched) return null;

  const definitionMm = enriched.definition?.mm ?? "";
  const definitionEn = enriched.definition?.en ?? "";
  const cetasikas = enriched.cetasikas ?? {};
  const cetasikaItems = Array.isArray(cetasikas.items)
    ? cetasikas.items
    : [];
  const id89 = enriched.id89 ?? null;

  const cetasikaLinks = cetasikaItems
    .map((item, index) => {
      const id = resolveCetasikaId(item);
      const record = id != null ? getCetasikaById(id) : null;
      if (!id) {
        return {
          key: "item-" + index,
          id: null,
          myanmar: item.mm || item.en || item.pali,
          secondary: [item.pali, item.en].filter(Boolean).join(" · "),
        };
      }
      return {
        key: "id-" + id + "-" + index,
        id,
        myanmar: record?.myanmar || item.mm || item.en || item.pali,
        secondary: record
          ? [record.paliRoman, record.english].filter(Boolean).join(" · ")
          : [item.pali, item.en].filter(Boolean).join(" · "),
      };
    });

  if (!cetasikaLinks.length && id89 != null) {
    for (const id of getCetasikaIdsForCitta(id89)) {
      const record = getCetasikaById(id);
      if (!record) continue;
      cetasikaLinks.push({
        key: "linked-" + id,
        id,
        myanmar: record.myanmar,
        secondary: [record.paliRoman, record.english]
          .filter(Boolean)
          .join(" · "),
      });
    }
  }

  const relatedStages =
    id89 != null ? getVithiStagesForCitta(id89) : [];
  const relatedRupas = id89 != null ? getRupasForCitta(id89) : [];
  const relatedVithimutta =
    id89 != null
      ? getVithimuttaForCitta(id89)
      : { cittas: [], functions: [] };

  return (
    <section className="rounded-2xl border border-nibbana/25 bg-nibbana/5 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-nibbana-soft">
            Enriched Citta Record
          </p>
          <p className="myanmar-text mt-0.5 text-[11px] text-slate-500">
            {enriched.id89 != null
              ? "ပရိစ္ဆေဒ ၁ · စိတ် " + toMyanmarDigits(enriched.id89)
              : "ဒေတာအသေးစိတ်"}
            {enriched.id121 != null && enriched.id121 !== enriched.id89
              ? " · ၁၂၁ စနစ် " + toMyanmarDigits(enriched.id121)
              : ""}
          </p>
        </div>
      </div>

      {definitionMm || definitionEn ? (
        <div className="mt-3 rounded-xl border border-slate-700/50 bg-slate-950/30 p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Definition
          </p>
          {definitionMm ? (
            <p className="myanmar-text mt-1 text-xs leading-relaxed text-slate-200">
              {definitionMm}
            </p>
          ) : null}
          {definitionEn ? (
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              {definitionEn}
            </p>
          ) : null}
        </div>
      ) : null}

      <div
        className={`mt-3 grid gap-2 ${
          compact ? "sm:grid-cols-2" : "sm:grid-cols-2 xl:grid-cols-4"
        }`}
      >
        <Fact label="Sphere" node={enriched.sphere} />
        <Fact label="Group" node={enriched.group} />
        <Fact label="Jāti" node={enriched.jati} />
        <Fact label="Feeling" node={enriched.feeling} />
      </div>

      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <Fact label="Association" node={enriched.association} />
        <Fact label="Prompting" node={enriched.prompting} />
      </div>

      <div className="mt-2">
        <PairedList title="Roots" node={enriched.roots} />
      </div>

      <div className="mt-2 grid gap-2 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-700/60 bg-slate-900/35 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Cetasikas
            </p>
            <span className="rounded-full border border-gold-500/30 bg-gold-500/10 px-2 py-0.5 text-[10px] font-semibold text-gold-300">
              {toMyanmarDigits(cetasikas.count ?? cetasikaItems.length)}
            </span>
          </div>
          {cetasikaLinks.length ? (
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {cetasikaLinks.map((item) =>
                item.id != null ? (
                  <li key={item.key}>
                    <button
                      type="button"
                      onClick={() => crossRef.openCetasika(item.id)}
                      title="စေတသိက် အသေးစိတ် ကြည့်ရန်"
                      className="w-full rounded-lg border border-slate-700/40 bg-slate-950/30 px-2.5 py-1.5 text-left transition hover:border-gold-500/40 hover:bg-slate-800/60"
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="myanmar-text block truncate text-[11px] font-medium text-slate-200">
                          {item.myanmar}
                        </span>
                        <span className="shrink-0 text-[9px] text-gold-300/80">
                          →
                        </span>
                      </span>
                      <span className="block truncate text-[9px] leading-relaxed text-slate-500">
                        {item.secondary}
                      </span>
                    </button>
                  </li>
                ) : (
                  <li
                    key={item.key}
                    className="rounded-lg border border-slate-700/40 bg-slate-950/30 px-2.5 py-1.5"
                  >
                    <span className="myanmar-text block text-[11px] font-medium text-slate-200">
                      {item.myanmar}
                    </span>
                    <span className="block text-[9px] leading-relaxed text-slate-500">
                      {item.secondary}
                    </span>
                  </li>
                ),
              )}
            </ul>
          ) : (
            <p className="mt-2 text-[11px] text-slate-500">
              စေတသိက်စာရင်း မရှိပါ။
            </p>
          )}
        </div>

        <div className="space-y-2">
          <PairedList title="Ārammaṇa" node={enriched.arammana} />
          <PairedList title="Bhūmi" node={enriched.bhumi} />
        </div>
      </div>

      {relatedStages.length ? (
        <div className="mt-2 rounded-xl border border-slate-700/60 bg-slate-900/35 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300">
              ဆက်စပ် ဝီထိအဆင့်များ
            </p>
            <span className="text-[10px] text-slate-500">
              {toMyanmarDigits(relatedStages.length)}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {relatedStages.map((stage) => (
              <button
                key={stage.stageId}
                type="button"
                onClick={() => crossRef.openVithiStage(stage.stageId)}
                className="rounded-lg border border-slate-700/50 bg-slate-950/30 px-2.5 py-1.5 text-left transition hover:border-gold-500/40 hover:bg-slate-800/60"
              >
                <span className="myanmar-text block text-[11px] font-medium text-slate-200">
                  {stage.myanmar}
                </span>
                <span className="block text-[9px] text-slate-500">
                  {stage.code} · {stage.paliRoman}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {relatedRupas.length ? (
        <div className="mt-2 rounded-xl border border-slate-700/60 bg-slate-900/35 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-rupa-soft">
              ဆက်စပ် ရုပ်တရားများ
            </p>
            <span className="text-[10px] text-slate-500">
              {toMyanmarDigits(relatedRupas.length)}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {relatedRupas.map((rupa) => (
              <button
                key={rupa.id}
                type="button"
                onClick={() => crossRef.openRupa(rupa.id)}
                className="rounded-lg border border-slate-700/50 bg-slate-950/30 px-2.5 py-1.5 text-left transition hover:border-rupa/40 hover:bg-slate-800/60"
              >
                <span className="myanmar-text block text-[11px] font-medium text-slate-200">
                  {rupa.nameMm}
                </span>
                <span className="block text-[9px] text-slate-500">
                  #{toMyanmarDigits(rupa.number)} · {rupa.paliRoman}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {relatedVithimutta.cittas.length ? (
        <div className="mt-2 rounded-xl border border-slate-700/60 bg-slate-900/35 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-nibbana-soft">
              ဆက်စပ် ဝီထိမုတ်စိတ်များ
            </p>
            <span className="text-[10px] text-slate-500">
              {toMyanmarDigits(relatedVithimutta.cittas.length)}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {relatedVithimutta.cittas.map((citta) => (
              <button
                key={citta.vithimuttaId}
                type="button"
                onClick={() => crossRef.openVithimutta(citta.vithimuttaId)}
                className="myanmar-text rounded-lg border border-slate-700/50 bg-slate-950/30 px-2.5 py-1.5 text-[11px] text-slate-200 transition hover:border-nibbana/40 hover:bg-slate-800/60"
              >
                {citta.myanmar}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}
