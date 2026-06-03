import Sidebar from "./Sidebar";
import ChatHeader from "./ChatHeader";
import ChatWindow from "./ChatWindow";
import ChatInput from "./ChatInput";
import { useChat } from "./useChat";

export default function App() {
  const {
    sessions,
    activeSession,
    isLoading,
    error,
    setActiveSession,
    newSession,
    deleteSession,
    sendUserMessage,
    clearError,
  } = useChat();

  return (
    <div className="flex h-screen overflow-hidden bg-ink-950">
      {/* Sidebar */}
      <Sidebar
        sessions={sessions}
        activeSession={activeSession}
        onSelectSession={setActiveSession}
        onNewSession={newSession}
        onDeleteSession={deleteSession}
      />

      {/* Main chat area */}
      <main className="flex flex-col flex-1 min-w-0">
        <ChatHeader title={activeSession?.title} />

        <ChatWindow
          session={activeSession}
          isLoading={isLoading}
          error={error}
          onClearError={clearError}
          onSuggestion={sendUserMessage}
        />

        <ChatInput onSend={sendUserMessage} disabled={isLoading} />
      </main>
    </div>
  );
}
