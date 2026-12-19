import { useState } from "react";
import { DharmachakraIcon } from "./Icons";

const actions = [
  { id: "search", icon: "🔍", label: "ရှာဖွေရန်", hint: "Ctrl+K" },
  { id: "daily", icon: "🌱", label: "မှတ်ဉာဏ်စေ့" },
  { id: "analyzer", icon: "⚠️", label: "သရုပ်ခွဲ" },
  { id: "timer", icon: "🧘", label: "တရားထိုင်ချိန်မှတ်" },
  {
    id: "guide",
    icon: "🪙",
    label: "Citta & Cetasika Guide",
    featured: true,
  },
  { id: "conceptmap", icon: "🗺️", label: "Concept Map" },
  { id: "framework", icon: "🧩", label: "Conceptual Framework" },
  { id: "studybook", icon: "📚", label: "Study Books" },
  { id: "references", icon: "📖", label: "ကျမ်းကိုးစာအုပ်များ" },
  { id: "about", icon: "ℹ️", label: "အကြောင်း" },
];

function ActionPill({ action, onAction, isActive = false }) {
  if (action.featured) {
    return (
      <button
        type="button"
        onClick={() => onAction(action.id)}
        aria-current={isActive ? "page" : undefined}
        className={`group inline-flex snap-start items-center gap-2 rounded-full bg-gradient-to-r from-gold-500 via-gold-400 to-amber-300 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_10px_30px_-12px_rgba(234,179,8,0.9)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-10px_rgba(234,179,8,0.95)] active:translate-y-0 ${
          isActive
            ? "ring-2 ring-gold-300/80 ring-offset-2 ring-offset-midnight"
            : ""
        }`}
      >
        <span aria-hidden="true" className="text-base leading-none">
          {action.icon}
        </span>
        <span className="whitespace-nowrap">{action.label}</span>
        <span
          aria-hidden="true"
          className="text-base leading-none opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100"
        >
          →
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onAction(action.id)}
      aria-current={isActive ? "page" : undefined}
      className={`inline-flex snap-start items-center gap-2 rounded-full border px-3.5 py-2.5 text-sm backdrop-blur-md transition duration-200 hover:-translate-y-0.5 hover:bg-slate-700/60 hover:text-white ${
        isActive
          ? "border-gold-500/50 bg-gold-500/10 text-gold-300"
          : "border-slate-700/70 bg-slate-800/50 text-slate-300 hover:border-gold-500/40"
      }`}
    >
      <span aria-hidden="true" className="text-base leading-none">
        {action.icon}
      </span>
      <span className="whitespace-nowrap">{action.label}</span>
      {action.hint ? (
        <kbd className="ml-0.5 hidden rounded-md border border-slate-600/70 bg-slate-900/80 px-1.5 py-0.5 font-sans text-[10px] font-medium tracking-wide text-slate-400 sm:inline-block">
          {action.hint}
        </kbd>
      ) : null}
    </button>
  );
}

export default function AppHeader({ onAction, onHome, activeAction = null }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleAction = (id) => {
    setMobileOpen(false);
    onAction(id);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-midnight/85 backdrop-blur-xl">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/45 to-transparent" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 py-4">
          <button
            type="button"
            onClick={onHome}
            className="group flex min-w-0 items-center gap-3 text-left"
            aria-label="Dashboard သို့ ပြန်သွားရန်"
          >
            <span className="relative grid size-12 shrink-0 place-items-center rounded-2xl border border-gold-500/30 bg-gradient-to-br from-gold-500/20 to-gold-500/5 text-gold-400 shadow-[0_0_28px_-8px_rgba(234,179,8,0.6)] transition duration-300 group-hover:border-gold-400/60 group-hover:text-gold-300">
              <DharmachakraIcon className="size-8 transition duration-700 group-hover:rotate-45" />
              <span className="absolute inset-0 rounded-2xl bg-gold-400/10 opacity-0 blur-md transition group-hover:opacity-100" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-lg font-bold tracking-tight text-ink sm:text-xl">
                အဘိဓမ္မတ္ထသင်္ဂဟ
              </span>
              <span className="mt-0.5 block max-w-[60ch] text-[11px] leading-snug text-muted sm:text-xs">
                Visual Guide System | ပရိယတ် (၉) ပရိစ္ဆေဒ Dashboard &amp;
                Interactive Visual Guides
              </span>
            </span>
          </button>

          <div className="hidden items-center gap-2 xl:flex">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-xs text-slate-300">
              <span className="size-1.5 rounded-full bg-cetasika shadow-[0_0_8px_rgba(16,185,129,0.9)]" />
              ထေရဝါဒ အဘိဓမ္မာ
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-500/25 bg-gold-500/10 px-3 py-1.5 text-xs font-medium text-gold-300">
              <span className="size-1.5 rounded-full bg-gold-400 animate-pulse-gold" />
              ပရိယတ် (၉) ပရိစ္ဆေဒ
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pb-1.5 sm:hidden">
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            အမြန်လုပ်ဆောင်ချက်များ
          </span>
          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            aria-expanded={mobileOpen}
            aria-controls="quick-actions"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/70 bg-slate-800/50 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-gold-500/40 hover:text-white"
          >
            {mobileOpen ? "ပိတ်ရန်" : "ကိရိယာများ"}
            <span aria-hidden="true">{mobileOpen ? "×" : "▾"}</span>
          </button>
        </div>

        <nav
          id="quick-actions"
          aria-label="အမြန်လုပ်ဆောင်ချက်များ"
          className={`no-scrollbar -mx-1 items-center gap-2 px-1 pb-3.5 ${
            mobileOpen ? "flex flex-wrap" : "hidden"
          } sm:flex sm:flex-nowrap sm:overflow-x-auto`}
        >
          {actions.map((action) => (
            <ActionPill
              key={action.id}
              action={action}
              onAction={handleAction}
              isActive={activeAction === action.id}
            />
          ))}
        </nav>
      </div>
    </header>
  );
}
