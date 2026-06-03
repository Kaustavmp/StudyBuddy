import { useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import WelcomeScreen from "./WelcomeScreen";
import { AlertCircle, X } from "lucide-react";

export default function ChatWindow({ session, isLoading, error, onClearError, onSuggestion }) {
  const bottomRef = useRef(null);
  const hasMessages = session?.messages?.length > 0;

  // Scroll to latest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.messages, isLoading]);

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Scrollable area */}
      <div className="flex-1 overflow-y-auto">
        {!hasMessages ? (
          <WelcomeScreen onSuggestion={onSuggestion} />
        ) : (
          <div className="max-w-3xl mx-auto py-6 space-y-4">
            {session.messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={bottomRef} className="h-2" />
          </div>
        )}

        {/* If no messages but loading (edge case) */}
        {hasMessages && <div ref={bottomRef} />}
      </div>

      {/* Error toast */}
      {error && (
        <div className="mx-4 mb-2 max-w-3xl md:mx-auto animate-slide-up">
          <div className="flex items-center gap-3 px-4 py-3 bg-red-950/60 border border-red-800/50 rounded-xl text-red-300 text-sm">
            <AlertCircle size={15} className="flex-shrink-0" />
            <span className="flex-1">{error}</span>
            <button
              onClick={onClearError}
              className="text-red-500 hover:text-red-300 transition-colors"
            >
              <X size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
