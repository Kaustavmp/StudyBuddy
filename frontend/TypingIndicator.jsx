export default function TypingIndicator() {
  return (
    <div className="flex gap-4 animate-slide-up px-6 py-1">
      {/* Avatar */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-amber-muted border border-amber-dim/30 flex items-center justify-center text-xs font-display text-amber-glow select-none">
        AI
      </div>

      {/* Bubble */}
      <div className="flex items-center gap-1.5 bg-ink-800 border border-ink-700 rounded-2xl rounded-tl-sm px-4 py-3">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-amber-glow animate-pulse-dot"
            style={{ animationDelay: `${i * 0.2}s` }}
          />
        ))}
      </div>
    </div>
  );
}
