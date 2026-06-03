import { BookOpen, Zap, FileText, HelpCircle } from "lucide-react";

const SUGGESTIONS = [
  {
    icon: <HelpCircle size={16} className="text-amber-glow" />,
    label: "Explain a concept",
    prompt: "Explain Newton's laws of motion with real-world examples",
  },
  {
    icon: <Zap size={16} className="text-amber-glow" />,
    label: "Quick summary",
    prompt: "Summarize the causes and effects of World War I in bullet points",
  },
  {
    icon: <FileText size={16} className="text-amber-glow" />,
    label: "Break down a topic",
    prompt: "Break down how photosynthesis works step by step",
  },
  {
    icon: <BookOpen size={16} className="text-amber-glow" />,
    label: "Solve a problem",
    prompt: "Walk me through solving a quadratic equation using the formula",
  },
];

export default function WelcomeScreen({ onSuggestion }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 px-6 py-16 animate-fade-in text-center">
      {/* Logo */}
      <div className="w-16 h-16 rounded-2xl bg-amber-muted border border-amber-dim/30 flex items-center justify-center mb-6 shadow-lg shadow-amber-glow/5">
        <BookOpen size={28} className="text-amber-glow" />
      </div>

      <h1 className="font-display text-2xl md:text-3xl text-white mb-2 text-balance">
        What are we studying today?
      </h1>
      <p className="text-slate-500 text-sm max-w-sm mb-10 leading-relaxed">
        Ask me any academic question — I'll break it down clearly, use
        analogies, and help it actually stick.
      </p>

      {/* Suggestion chips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
        {SUGGESTIONS.map((s) => (
          <button
            key={s.label}
            onClick={() => onSuggestion(s.prompt)}
            className="flex items-start gap-3 text-left px-4 py-3.5 rounded-xl bg-ink-800 border border-ink-700 hover:border-amber-dim/40 hover:bg-ink-700 transition-all duration-200 group"
          >
            <div className="mt-0.5 flex-shrink-0">{s.icon}</div>
            <div>
              <p className="text-xs font-semibold text-amber-soft group-hover:text-amber-glow transition-colors mb-0.5">
                {s.label}
              </p>
              <p className="text-xs text-slate-500 leading-snug">{s.prompt}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
