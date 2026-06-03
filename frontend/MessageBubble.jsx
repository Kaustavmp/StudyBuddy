import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { User } from "lucide-react";

export default function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div
      className={`flex gap-3 md:gap-4 animate-slide-up px-4 md:px-6 py-1 ${
        isUser ? "flex-row-reverse" : "flex-row"
      }`}
    >
      {/* Avatar */}
      <div className="flex-shrink-0 mt-0.5">
        {isUser ? (
          <div className="w-8 h-8 rounded-full bg-ink-700 border border-ink-600 flex items-center justify-center">
            <User size={14} className="text-slate-400" />
          </div>
        ) : (
          <div className="w-8 h-8 rounded-full bg-amber-muted border border-amber-dim/40 flex items-center justify-center text-xs font-display font-semibold text-amber-glow select-none">
            AI
          </div>
        )}
      </div>

      {/* Bubble */}
      <div
        className={`max-w-[85%] md:max-w-[75%] ${
          isUser
            ? "bg-ink-700 border border-ink-600 text-slate-100 rounded-2xl rounded-tr-sm px-4 py-3"
            : "bg-ink-800 border border-ink-700 text-slate-200 rounded-2xl rounded-tl-sm px-4 py-3"
        }`}
      >
        {isUser ? (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="prose-study text-sm">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {message.content}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
