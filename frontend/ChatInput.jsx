import { useState, useRef, useEffect } from "react";
import { SendHorizonal, CornerDownLeft } from "lucide-react";

export default function ChatInput({ onSend, disabled }) {
  const [value, setValue] = useState("");
  const textareaRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 200) + "px";
  }, [value]);

  function handleSubmit() {
    if (!value.trim() || disabled) return;
    onSend(value);
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  }

  return (
    <div className="glass border-t border-ink-700 px-4 py-4">
      <div className="max-w-3xl mx-auto">
        <div
          className={`relative flex items-end gap-2 bg-ink-800 border rounded-2xl px-4 py-3 transition-all duration-200 ${
            disabled
              ? "border-ink-600 opacity-60"
              : "border-ink-600 hover:border-slate-600 focus-within:border-amber-dim input-glow"
          }`}
        >
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask anything academic…"
            disabled={disabled}
            rows={1}
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-600 resize-none outline-none leading-relaxed font-body min-h-[24px] max-h-[200px]"
          />

          <div className="flex items-center gap-2 flex-shrink-0 mb-0.5">
            {/* Hint */}
            {!disabled && value.trim() && (
              <span className="hidden sm:flex items-center gap-1 text-slate-600 text-xs">
                <CornerDownLeft size={11} />
                send
              </span>
            )}

            <button
              onClick={handleSubmit}
              disabled={!value.trim() || disabled}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-200 ${
                value.trim() && !disabled
                  ? "bg-amber-glow text-ink-950 hover:bg-amber-soft scale-100"
                  : "bg-ink-700 text-slate-600 cursor-not-allowed scale-95"
              }`}
              aria-label="Send message"
            >
              <SendHorizonal size={15} />
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-slate-700 mt-2.5 leading-relaxed">
          StudyBuddy only answers academic questions. Shift+Enter for new line.
        </p>
      </div>
    </div>
  );
}
