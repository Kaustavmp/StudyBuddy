# StudyBuddy — AI Study Assistant Frontend

StudyBuddy is the frontend chat experience for a learning companion app. It uses React, Vite, and Tailwind CSS to provide a polished study assistant interface that connects to an AI backend for answering questions, explaining concepts, and supporting study sessions.

## What this project does

- Displays a modern chat UI for interacting with an AI tutor.
- Supports multiple chat sessions so learners can keep topics organized.
- Sends each conversation history to the backend for context-aware AI responses.
- Renders AI responses with markdown-friendly styling for code, lists, and academic content.

## Core idea

StudyBuddy is designed to make study work feel like a conversation with a knowledgeable guide. Instead of a plain chatbot, it emphasizes:

- an academic look and feel,
- thread-based sessions for different study topics,
- fast, responsive UI for quick question-and-answer flows,
- and a lightweight frontend that delegates AI logic to the backend.

## Features

- Chat session list with collapsible navigation
- Smooth typing indicator and message scrolling
- Markdown-ready answer bubbles
- Prompt suggestions and welcome screen for new sessions
- Auto-resizing input with Enter-to-send and Shift+Enter newline support

## Prerequisites

- Node.js 18+
- The backend server running on `http://localhost:5000`

## Local setup

```bash
npm install
npm run dev
```

Open the app at: **http://localhost:5173**

> The Vite dev server proxies `/api/*` requests to `http://localhost:5000`, so frontend and backend can work together without CORS configuration.

## Production build

```bash
npm run build
npm run preview
```

## Project structure

```
frontend/
├── App.jsx             # Root layout that assembles the interface
├── main.jsx            # React entry point
├── index.css           # Tailwind setup and custom styles
├── chatService.js      # API client for the backend chat endpoint
├── useChat.js          # Chat state, sessions, and message handling
├── Sidebar.jsx         # Session navigation panel
├── ChatHeader.jsx      # Title bar and chat controls
├── ChatWindow.jsx      # Scrollable message feed
├── MessageBubble.jsx   # Message rendering with markdown styling
├── TypingIndicator.jsx # Animated typing indicator
├── ChatInput.jsx       # Input field and send controls
└── WelcomeScreen.jsx   # Empty state with starter prompts
```

## Notes

- Keep the backend running locally to get live AI responses.
- This repo focuses on the frontend interface; the backend handles AI requests, session processing, and response generation.
- Make sure `node_modules/` is excluded from Git and dependencies are installed locally.
