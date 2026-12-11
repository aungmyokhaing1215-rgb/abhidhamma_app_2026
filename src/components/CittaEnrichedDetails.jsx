import { toMyanmarDigits } from "../lib/content";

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
  if (!enriched) return null;

  const definitionMm = enriched.definition?.mm ?? "";
  const definitionEn = enriched.definition?.en ?? "";
  const cetasikas = enriched.cetasikas ?? {};
  const cetasikaItems = Array.isArray(cetasikas.items)
    ? cetasikas.items
    : [];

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
          {cetasikaItems.length ? (
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {cetasikaItems.map((item, index) => (
                <li
                  key={(item.pali || item.mm) + "-" + index}
                  className="rounded-lg border border-slate-700/40 bg-slate-950/30 px-2.5 py-1.5"
                >
                  <span className="myanmar-text block text-[11px] font-medium text-slate-200">
                    {item.mm || item.en || item.pali}
                  </span>
                  <span className="block text-[9px] leading-relaxed text-slate-500">
                    {[item.pali, item.en].filter(Boolean).join(" · ")}
                  </span>
                </li>
              ))}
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
    </section>
  );
}
