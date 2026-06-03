import { Sparkles } from "lucide-react";

export default function ChatHeader({ title }) {
  return (
    <header className="glass border-b border-ink-700 px-6 py-4 flex items-center justify-between flex-shrink-0">
      {/* Spacer for the mobile menu button */}
      <div className="w-8 md:w-0" />

      <div className="flex items-center gap-2 text-center">
        <Sparkles size={14} className="text-amber-dim" />
        <h2 className="font-display text-sm text-slate-300 truncate max-w-[200px] sm:max-w-xs">
          {title || "New conversation"}
        </h2>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-xs text-slate-500 hidden sm:block">Connected</span>
      </div>
    </header>
  );
}
