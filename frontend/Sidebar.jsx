import { useState } from "react";
import { PenSquare, MessageSquare, Trash2, BookOpen, X, Menu } from "lucide-react";

export default function Sidebar({
  sessions,
  activeSession,
  onSelectSession,
  onNewSession,
  onDeleteSession,
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle button */}
      <button
        onClick={() => setOpen(true)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-xl bg-ink-800 border border-ink-600 text-slate-400 hover:text-amber-glow transition-colors"
        aria-label="Open sidebar"
      >
        <Menu size={18} />
      </button>

      {/* Mobile backdrop */}
      {open && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-ink-950/80 backdrop-blur-sm animate-fade-in"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col w-72 bg-ink-900 border-r border-ink-700
          transition-transform duration-300 ease-in-out
          md:relative md:translate-x-0 md:z-auto
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-6 pb-5 border-b border-ink-700">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-muted border border-amber-dim/30 flex items-center justify-center">
              <BookOpen size={15} className="text-amber-glow" />
            </div>
            <span className="font-display text-base text-white">StudyBuddy</span>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="md:hidden text-slate-500 hover:text-slate-200 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* New chat button */}
        <div className="px-4 pt-4">
          <button
            onClick={() => { onNewSession(); setOpen(false); }}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-dashed border-ink-600 text-slate-400 hover:border-amber-dim hover:text-amber-glow hover:bg-amber-muted transition-all duration-200 text-sm font-medium"
          >
            <PenSquare size={15} />
            New conversation
          </button>
        </div>

        {/* Sessions list */}
        <nav className="flex-1 overflow-y-auto px-4 pt-4 pb-4 space-y-1">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest px-1 mb-3">
            Recent
          </p>
          {sessions.map((session) => (
            <SessionItem
              key={session.id}
              session={session}
              isActive={session.id === activeSession?.id}
              onSelect={() => { onSelectSession(session.id); setOpen(false); }}
              onDelete={() => onDeleteSession(session.id)}
            />
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-ink-700">
          <p className="text-xs text-slate-600 leading-relaxed">
            Conversations are stored locally in this session only.
          </p>
        </div>
      </aside>
    </>
  );
}

function SessionItem({ session, isActive, onSelect, onDelete }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={`group relative flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all duration-150 ${
        isActive
          ? "bg-amber-muted border border-amber-dim/25 text-amber-soft"
          : "text-slate-400 hover:bg-ink-700 hover:text-slate-200"
      }`}
      onClick={onSelect}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <MessageSquare
        size={14}
        className={`flex-shrink-0 ${isActive ? "text-amber-glow" : "text-slate-600"}`}
      />
      <span className="text-sm truncate flex-1 leading-snug">{session.title}</span>
      {(hovered || isActive) && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="flex-shrink-0 text-slate-600 hover:text-red-400 transition-colors p-0.5 rounded"
          aria-label="Delete conversation"
        >
          <Trash2 size={13} />
        </button>
      )}
    </div>
  );
}
