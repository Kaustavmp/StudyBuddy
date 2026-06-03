# StudyBuddy — Frontend

React + Vite + Tailwind CSS chat interface for the AI Study Assistant.

## Prerequisites
- Node.js 18+
- The backend server running on `http://localhost:5000`

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev
```

App will be live at: **http://localhost:5173**

> The Vite dev proxy forwards all `/api/*` requests to `http://localhost:5000`
> automatically — no CORS config needed in development.

## Build for production

```bash
npm run build     # outputs to /dist
npm run preview   # preview the production build locally
```

## Folder structure

```
src/
├── components/
│   ├── Sidebar.jsx        # Collapsible session list (mobile-responsive)
│   ├── ChatHeader.jsx     # Top bar with session title + status
│   ├── ChatWindow.jsx     # Scrollable message area + error toast
│   ├── MessageBubble.jsx  # Individual message with markdown support
│   ├── TypingIndicator.jsx# Animated "AI is thinking" dots
│   ├── ChatInput.jsx      # Auto-resizing textarea + send button
│   └── WelcomeScreen.jsx  # Prompt suggestion grid for empty chats
├── hooks/
│   └── useChat.js         # All chat state, session management, API calls
├── services/
│   └── chatService.js     # Axios wrapper for POST /api/chat
├── App.jsx                # Root layout — wires all components
├── main.jsx               # React DOM entry point
└── index.css              # Tailwind directives + custom prose styles
```

## Key design choices

- **Dark academic aesthetic** — deep navy/ink backgrounds, amber "desk lamp" accent
- **Playfair Display** display font for headings, **DM Sans** for body text
- **Stateless backend** — full conversation history sent with each request
- **Session management** — multiple chat sessions, auto-titled from first message
- **Prose-study CSS class** — custom markdown rendering inside AI bubbles
- Shift+Enter for newline, Enter to send
