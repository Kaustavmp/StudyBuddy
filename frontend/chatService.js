import axios from "axios";

const api = axios.create({
  baseURL: "/api",           // Vite proxies this to http://localhost:5000/api
  timeout: 60_000,           // 60 s — AI responses can be slow
  headers: { "Content-Type": "application/json" },
});

/**
 * Send a user message + conversation history to the backend.
 *
 * @param {string} prompt          - The current user message
 * @param {Array}  history         - Array of { role, content } prior turns
 * @returns {Promise<string>}      - The AI reply text
 */
export async function sendMessage(prompt, history = []) {
  const { data } = await api.post("/chat", { prompt, history });
  return data.reply;
}

export default api;
