# StudyBuddy — Backend Setup Guide

## 1. Install dependencies

```bash
npm install
```

## 2. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and paste your real Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-your-real-key-here
```

Get your key at → https://console.anthropic.com

## 3. Start the server

**Development** (auto-restarts on file changes — Node 18+):
```bash
npm run dev
```

**Production:**
```bash
npm start
```

The API will be live at: `http://localhost:5000`

---

## API Reference

### `GET /api/health`
Returns `{ status: "ok", timestamp: "..." }` — useful to confirm the server is running.

---

### `POST /api/chat`

**Request body:**
```json
{
  "prompt": "Explain Newton's second law",
  "history": [
    { "role": "user",      "content": "What is Newton's first law?" },
    { "role": "assistant", "content": "Newton's first law states..." }
  ]
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `prompt` | string | ✅ Yes | Max 4 000 chars |
| `history` | array | No | Max 40 messages, each with `role` and `content` |

**Success response (200):**
```json
{
  "reply": "Newton's second law states that Force = mass × acceleration...",
  "usage": {
    "input_tokens": 312,
    "output_tokens": 180
  }
}
```

**Error response (4xx / 5xx):**
```json
{
  "error": "Human-readable error message"
}
```

---

## Rate Limits
- 30 requests per IP per 10 minutes (configurable in `server.js`)

## Security Notes
- The Anthropic API key is loaded via `process.env` — never hardcoded
- The system prompt is stored server-side only — never sent to the client
- CORS is locked to origins in `ALLOWED_ORIGINS`
- Request body is capped at 20 KB to prevent abuse
