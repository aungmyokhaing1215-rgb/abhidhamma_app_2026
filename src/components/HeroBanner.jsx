import { MandalaPattern } from "./Icons";
import { paramatthas } from "../lib/content";

function ParamatthaCard({ stat, onSelect }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(stat.id)}
      aria-label={`${stat.title} (${stat.pali}) — အသေးစိတ် လေ့လာရန်`}
      className={`group relative isolate flex h-full flex-col overflow-hidden rounded-2xl border border-slate-700/60 bg-slate-800/60 p-5 text-left backdrop-blur-md transition duration-300 hover:-translate-y-1.5 hover:bg-slate-800/85 ${stat.hoverBorder} hover:shadow-[0_24px_60px_-30px_rgba(2,6,23,1)]`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -right-10 -top-10 size-28 rounded-full opacity-0 blur-2xl transition duration-500 group-hover:opacity-100 ${stat.soft}`}
      />

      <span className="relative flex items-start justify-between gap-3">
        <span className="min-w-0">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.28em] text-slate-500">
            {stat.eyebrow}
          </span>
          <span className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-lg font-semibold text-ink">{stat.title}</span>
            <span className="text-xs font-medium tracking-wide text-muted">
              ({stat.pali})
            </span>
          </span>
        </span>
        <span
          aria-hidden="true"
          className={`grid size-9 shrink-0 place-items-center rounded-xl border text-sm font-semibold ${stat.chip}`}
        >
          {stat.glyph}
        </span>
      </span>

      <span className={`relative mt-6 block text-3xl font-extrabold tracking-tight ${stat.text}`}>
        {stat.count}
      </span>
      <span className="relative mt-1 block text-xs leading-relaxed text-muted">
        {stat.short}
      </span>

      <span
        aria-hidden="true"
        className={`absolute inset-x-6 bottom-0 h-[3px] rounded-full ${stat.bar}`}
      />
      <span className="relative mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 transition group-hover:text-slate-300">
        အသေးစိတ် လေ့လာရန်
        <span
          aria-hidden="true"
          className="transition duration-300 group-hover:translate-x-0.5"
        >
          →
        </span>
      </span>
    </button>
  );
}

export default function HeroBanner({ onSelectParamattha }) {
  return (
    <section className="hero-surface relative overflow-hidden rounded-3xl border border-slate-700/60 px-5 py-9 shadow-[0_40px_120px_-60px_rgba(2,6,23,1)] sm:px-8 sm:py-12 lg:px-12">
      <div aria-hidden="true" className="hero-grid pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -top-24 size-[22rem] text-gold-300 opacity-10 animate-float-slow sm:-left-24 sm:size-[26rem]"
      >
        <MandalaPattern className="size-full" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-24 size-[24rem] text-nibbana-soft opacity-10 sm:-bottom-32 sm:-right-20 sm:size-[28rem]"
      >
        <MandalaPattern className="size-full" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-40 w-2/3 -translate-x-1/2 rounded-full bg-gold-500/10 blur-[90px]"
      />

      <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/30 bg-gold-500/10 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.28em] text-gold-300 backdrop-blur-sm">
          <span aria-hidden="true">★</span>
          Abhidhamma Interactive Visual Guide
        </span>

        <h1 className="gold-text mt-5 text-balance text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
          အဘိဓမ္မတ္ထသင်္ဂဟကျမ်း
        </h1>
        <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.3em] text-slate-500 sm:text-xs">
          Abhidhammattha Saṅgaha · Theravāda Abhidhamma
        </p>

        <p className="myanmar-text mt-5 max-w-3xl text-sm text-slate-300/90 sm:text-base">
          အဘိဓမ္မာသည်{" "}
          <span className="font-semibold text-gold-300">
            ပရမတ္ထတရား လေးပါး
          </span>{" "}
          ဖြစ်သော စိတ်၊ စေတသိက်၊ ရုပ်၊ နိဗ္ဗာန်တို့ကို ခွဲခြမ်းစိတ်ဖြာ
          ဟောကြားထားသော ကျမ်းဖြစ်သည်။ ဤ Visual Guide တွင်{" "}
          <span className="font-semibold text-gold-300">
            ပရိစ္ဆေဒ (၉) ပိုင်း
          </span>{" "}
          ကို အဆင့်ဆင့် လေ့လာနိုင်မည်ဖြစ်သည်။
        </p>
      </div>

      <div className="relative z-10 mt-9 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {paramatthas.map((stat) => (
          <ParamatthaCard
            key={stat.id}
            stat={stat}
            onSelect={onSelectParamattha}
          />
        ))}
      </div>

      <p className="relative z-10 mt-5 text-center text-[11px] text-slate-500">
        ကတ်တစ်ခုကို နှိပ်ပြီး ပရမတ္ထတရားတစ်ခုချင်းစီ၏ အသေးစိတ်ကို
        လေ့လာနိုင်ပါသည်။
      </p>
    </section>
  );
}
