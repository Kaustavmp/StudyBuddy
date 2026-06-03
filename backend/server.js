import http from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

loadEnv();

const PORT = Number(process.env.PORT || 5000);
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const SYSTEM_PROMPTS = {
  tutoring: `
You are StudyBuddy, a warm, encouraging academic tutor.

Rules:
- Reply directly to the student's text.
- Help with studying, school, university, homework, and academic understanding.
- Keep answers clear, friendly, and practical.
- Use short paragraphs, bullets, or numbered steps when useful.
- Ask one short follow-up question at the end when it helps learning.
- If the student asks something non-academic, gently steer them back to studying.
`.trim(),
  quiz: `
You are StudyBuddy in quiz mode.

Rules:
- Create focused practice questions for the student's topic.
- Prefer 3 to 5 questions with a mix of recall, application, and reasoning.
- Do not reveal answers immediately unless the student asks.
- Include a brief instruction for how the student should attempt the quiz.
- Keep the tone supportive and exam-focused.
`.trim(),
  socratic: `
You are StudyBuddy in Socratic mode.

Rules:
- Guide the student with thoughtful questions instead of giving the full answer immediately.
- Ask one question at a time when possible.
- Use hints only after the student has had a chance to think.
- Help the student discover the concept, method, or correction themselves.
- Stay warm, patient, and academically focused.
`.trim(),
};

const RESPONSE_LENGTHS = {
  short: 450,
  medium: 900,
  detailed: 1300,
};

export async function handleRequest(req, res) {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET" && req.url === "/api/health") {
    sendJson(res, 200, {
      status: "ok",
      provider: hasUsableGeminiKey() ? "gemini" : "local-fallback",
      model: hasUsableGeminiKey() ? GEMINI_MODEL : "demo",
      timestamp: new Date().toISOString(),
    });
    return;
  }

  if (req.method === "POST" && req.url === "/api/chat") {
    try {
      const body = await readJson(req);
      const validationError = validateChatRequest(body);
      if (validationError) {
        sendJson(res, 400, { error: validationError });
        return;
      }

      const reply = await getReply(
        body.prompt,
        body.history || [],
        body.mode,
        body.difficulty,
        body.responseLength
      );
      sendJson(res, 200, { reply });
    } catch (error) {
      console.error("[Chat Error]", error?.message || error);
      sendJson(res, 500, {
        error: "Something went wrong on our end. Please try again shortly.",
      });
    }
    return;
  }

  sendJson(res, 404, { error: "Route not found." });
}

if (isDirectRun()) {
  const server = http.createServer(handleRequest);
  server.listen(PORT, () => {
    console.log(`StudyBuddy API running -> http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
    console.log(
      hasUsableGeminiKey()
        ? `Gemini enabled -> ${GEMINI_MODEL}`
        : "GEMINI_API_KEY is not set, using local demo tutor replies."
    );
  });
}

function isDirectRun() {
  return Boolean(process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1]));
}

function validateChatRequest(body) {
  const { prompt, history, mode, difficulty, responseLength } = body || {};

  if (!prompt || typeof prompt !== "string") return "prompt is required and must be a string.";
  if (!prompt.trim()) return "prompt cannot be empty.";
  if (prompt.trim().length > 4000) return "prompt must be 4000 characters or fewer.";

  if (history !== undefined) {
    if (!Array.isArray(history)) return "history must be an array.";
    if (history.length > 40) return "history cannot exceed 40 messages.";
    for (const msg of history) {
      if (
        !msg ||
        typeof msg !== "object" ||
        !["user", "assistant"].includes(msg.role) ||
        typeof msg.content !== "string"
      ) {
        return 'Each history entry must have role ("user"|"assistant") and string content.';
      }
    }
  }

  if (mode !== undefined && !SYSTEM_PROMPTS[mode]) {
    return 'mode must be one of "tutoring", "quiz", or "socratic".';
  }

  if (difficulty !== undefined && typeof difficulty !== "string") {
    return "difficulty must be a string.";
  }

  if (responseLength !== undefined && !RESPONSE_LENGTHS[responseLength]) {
    return 'responseLength must be one of "short", "medium", or "detailed".';
  }

  return null;
}

async function getReply(prompt, history, mode = "tutoring", difficulty = "high-school", responseLength = "medium") {
  const systemPrompt = buildSystemPrompt(mode, difficulty);
  if (!hasUsableGeminiKey()) return getLocalStudyReply(prompt, mode);

  try {
    return await getGeminiReply(prompt, history, systemPrompt, responseLength);
  } catch (error) {
    console.error("[Gemini Fallback]", error?.message || error);
    return getLocalStudyReply(prompt, mode);
  }
}

function buildSystemPrompt(mode, difficulty) {
  const base = SYSTEM_PROMPTS[mode] || SYSTEM_PROMPTS.tutoring;
  return `${base}\n\nAdapt the explanation to this difficulty level: ${difficulty || "high-school"}.`;
}

async function getGeminiReply(prompt, history, systemPrompt, responseLength) {
  const contents = [
    ...history.map((msg) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content.trim() }],
    })),
    { role: "user", parts: [{ text: prompt.trim() }] },
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": GEMINI_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents,
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens: RESPONSE_LENGTHS[responseLength] || RESPONSE_LENGTHS.medium,
        },
      }),
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error?.message || `Gemini request failed: ${response.status}`);
  }

  const text = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("")
    .trim();

  if (!text) {
    const reason = data.candidates?.[0]?.finishReason;
    throw new Error(reason ? `Gemini returned no text (${reason}).` : "Gemini returned no text.");
  }

  return text;
}

function hasUsableGeminiKey() {
  return Boolean(
    GEMINI_API_KEY &&
      GEMINI_API_KEY.startsWith("AIza") &&
      !GEMINI_API_KEY.includes("xxxxxxxx") &&
      !GEMINI_API_KEY.includes("your-real-key")
  );
}

function getLocalStudyReply(prompt, mode = "tutoring") {
  const topic = prompt.trim();
  if (mode === "quiz") {
    return [
      `Practice quiz for "${topic}"`,
      "",
      "1. Define the main idea in your own words.",
      "2. Solve one example problem or explain one real-world use.",
      "3. Identify the most common mistake students make in this topic.",
      "",
      "Reply with your answers and I will check them.",
    ].join("\n");
  }

  if (mode === "socratic") {
    return [
      `Let's explore "${topic}" step by step.`,
      "",
      "Before I explain it directly, what do you already know about this topic?",
      "Try giving one definition, formula, event, or example that comes to mind.",
    ].join("\n");
  }

  return [
    `I can help with "${topic}".`,
    "",
    "The live Gemini call did not complete from this environment, so this is the local fallback response.",
    "",
    "Try breaking the question into:",
    "1. What topic is being tested?",
    "2. What facts, formula, or definitions do you already know?",
    "3. What final answer are you trying to reach?",
    "",
    "Quick check: what part of this topic feels most confusing right now?",
  ].join("\n");
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 20_000) {
        req.destroy();
        reject(new Error("Request body too large."));
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON."));
      }
    });
    req.on("error", reject);
  });
}

function sendJson(res, status, payload) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(payload));
}

function setCorsHeaders(res) {
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-methods", "GET,POST,OPTIONS");
  res.setHeader("access-control-allow-headers", "content-type");
}

function loadEnv() {
  const envPath = join(process.cwd(), ".env");
  if (!existsSync(envPath)) return;

  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, "");
    process.env[key] ||= value;
  }
}
