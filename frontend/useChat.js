import { useState, useCallback, useRef } from "react";
import { sendMessage } from "./chatService";

/**
 * Encapsulates all chat state and logic.
 * Returns everything the UI needs to render and interact with.
 */
export function useChat() {
  // Each session: { id, title, messages: [{role, content, id}] }
  const [sessions, setSessions] = useState(() => [createSession()]);
  const [activeId, setActiveId] = useState(() => sessions[0]?.id ?? null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const activeSession = sessions.find((s) => s.id === activeId) ?? sessions[0];

  const setActiveSession = useCallback((id) => {
    setActiveId(id);
    setError(null);
  }, []);

  const newSession = useCallback(() => {
    const session = createSession();
    setSessions((prev) => [session, ...prev]);
    setActiveId(session.id);
    setError(null);
  }, []);

  const deleteSession = useCallback(
    (id) => {
      setSessions((prev) => {
        const next = prev.filter((s) => s.id !== id);
        if (next.length === 0) {
          const fresh = createSession();
          setActiveId(fresh.id);
          return [fresh];
        }
        if (id === activeId) {
          setActiveId(next[0].id);
        }
        return next;
      });
    },
    [activeId]
  );

  const sendUserMessage = useCallback(
    async (text) => {
      if (!text.trim() || isLoading) return;

      setError(null);

      const userMsg = { id: uid(), role: "user", content: text.trim() };

      // Optimistically add the user message
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== activeId) return s;
          const updated = { ...s, messages: [...s.messages, userMsg] };
          // Auto-title from first message
          if (s.messages.length === 0) {
            updated.title = text.trim().slice(0, 42) + (text.length > 42 ? "…" : "");
          }
          return updated;
        })
      );

      setIsLoading(true);

      // Build history from existing messages (exclude the one we just added)
      const history = activeSession.messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      try {
        const reply = await sendMessage(text.trim(), history);
        const aiMsg = { id: uid(), role: "assistant", content: reply };

        setSessions((prev) =>
          prev.map((s) =>
            s.id === activeId
              ? { ...s, messages: [...s.messages, aiMsg] }
              : s
          )
        );
      } catch (err) {
        const message =
          err?.response?.data?.error ??
          (err?.code === "ECONNABORTED"
            ? "Request timed out. Please try again."
            : "Couldn't reach the server. Make sure the backend is running.");
        setError(message);
      } finally {
        setIsLoading(false);
      }
    },
    [activeId, activeSession, isLoading]
  );

  return {
    sessions,
    activeSession,
    isLoading,
    error,
    setActiveSession,
    newSession,
    deleteSession,
    sendUserMessage,
    clearError: () => setError(null),
  };
}

// ── Helpers ──────────────────────────────────────
function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function createSession() {
  return { id: uid(), title: "New conversation", messages: [] };
}
