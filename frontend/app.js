import db from "./db.js";
import { downloadSessionMarkdown } from "./exportService.js";

const STORAGE_KEY = "studybuddy.growth.v1";
const SETTINGS_ID = "local";

const defaultSettings = {
  theme: "dark",
  mode: "tutoring",
  difficulty: "high-school",
  responseLength: "medium",
};

const defaultState = {
  profile: {
    name: "Aarav Sharma",
    grade: 8,
    goal: "Build strong foundations for science, math, and confident exam habits",
  },
  subjects: [
    { name: "Mathematics", mastery: 72, focus: "Algebra word problems" },
    { name: "Science", mastery: 68, focus: "Physics numericals and diagrams" },
    { name: "English", mastery: 81, focus: "Long-answer structure" },
    { name: "Social Studies", mastery: 64, focus: "Timeline recall" },
  ],
  tests: [
    { id: uid(), type: "Weekly", subject: "Mathematics", score: 76, date: "2026-05-18" },
    { id: uid(), type: "Weekly", subject: "Science", score: 70, date: "2026-05-25" },
    { id: uid(), type: "Monthly", subject: "English", score: 84, date: "2026-05-28" },
  ],
};

const messagesEl = document.querySelector("#messages");
const form = document.querySelector("#chatForm");
const promptEl = document.querySelector("#prompt");
const sendButton = document.querySelector("#sendButton");
const statusEl = document.querySelector("#status");
const viewTitle = document.querySelector("#viewTitle");
const viewKicker = document.querySelector("#viewKicker");
const newChatButton = document.querySelector("#newChat");
const sessionList = document.querySelector("#sessionList");
const navButtons = document.querySelectorAll("[data-view]");
const settingsModal = document.querySelector("#settingsModal");

let history = [];
let sessions = [];
let classReports = [];
let activeSession = null;
let settings = defaultSettings;
let state = loadState();

initApp();

async function initApp() {
  settings = await loadSettings();
  applySettings();
  await loadSessions();
  renderAll();
  bindEvents();
  showView("growth");
}

function bindEvents() {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendPrompt(promptEl.value);
  });

  promptEl.addEventListener("input", () => {
    promptEl.style.height = "auto";
    promptEl.style.height = `${Math.min(promptEl.scrollHeight, 160)}px`;
  });

  promptEl.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  newChatButton.addEventListener("click", createNewSession);
  document.querySelector("#profileForm").addEventListener("submit", saveProfile);
  document.querySelector("#testForm").addEventListener("submit", saveTestResult);
  document.querySelector("#openSettings").addEventListener("click", openSettings);
  document.querySelector("#saveSettings").addEventListener("click", saveSettings);
  document.querySelector("#exportChat").addEventListener("click", exportActiveSession);
  document.querySelector("#deleteChat").addEventListener("click", deleteActiveSession);
  document.querySelector("#submitClass").addEventListener("click", submitClassReport);

  navButtons.forEach((button) => {
    button.addEventListener("click", () => showView(button.dataset.view));
  });

  bindSuggestionButtons();
}

function renderAll() {
  renderProfile();
  renderSubjects();
  renderGradeRoadmap();
  renderInsights();
  renderTests();
  renderResults();
  renderClassReports();
  renderSessionList();
}

function renderProfile() {
  const { profile } = state;
  const gradeSelect = document.querySelector("#profileGrade");
  gradeSelect.innerHTML = grades()
    .map((grade) => `<option value="${grade}">Grade ${grade}</option>`)
    .join("");

  document.querySelector("#studentName").textContent = profile.name;
  document.querySelector("#studentGrade").textContent = `Grade ${profile.grade}`;
  document.querySelector("#profileName").value = profile.name;
  document.querySelector("#profileGrade").value = String(profile.grade);
  document.querySelector("#profileGoal").value = profile.goal;

  const overall = getOverallMastery();
  document.querySelector("#overallScore").textContent = `${overall}%`;
  document.querySelector("#overallMeter").style.width = `${overall}%`;
  document.querySelector("#growthLabel").textContent = growthLabel(overall);
  document.querySelector("#subjectCount").textContent = state.subjects.length;
  document.querySelector("#averageTestScore").textContent = `${getAverageScore()}%`;
  document.querySelector("#nextTestDue").textContent = nextTestDue();
}

function renderSubjects() {
  const list = document.querySelector("#subjectList");
  const subjectOptions = document.querySelector("#testSubject");

  list.innerHTML = state.subjects
    .map(
      (subject, index) => `
        <article class="subject-item">
          <div>
            <div class="subject-title">
              <strong>${escapeHtml(subject.name)}</strong>
              <span>${subject.mastery}%</span>
            </div>
            <p>${escapeHtml(subject.focus)}</p>
            <div class="meter compact"><div style="width: ${subject.mastery}%"></div></div>
          </div>
          <label class="range-control">
            Knowledge
            <input data-subject-index="${index}" type="range" min="0" max="100" value="${subject.mastery}" />
          </label>
        </article>
      `
    )
    .join("");

  subjectOptions.innerHTML = state.subjects
    .map((subject) => `<option value="${escapeHtml(subject.name)}">${escapeHtml(subject.name)}</option>`)
    .join("");

  document.querySelectorAll("[data-subject-index]").forEach((input) => {
    input.addEventListener("input", updateSubjectMastery);
  });
}

function renderGradeRoadmap() {
  const currentGrade = Number(state.profile.grade);
  document.querySelector("#gradeRoadmap").innerHTML = grades()
    .map((grade) => {
      const status = grade < currentGrade ? "complete" : grade === currentGrade ? "current" : "";
      const label = grade < currentGrade ? "Completed" : grade === currentGrade ? "Current" : "Upcoming";
      return `
        <div class="grade-step ${status}">
          <strong>Grade ${grade}</strong>
          <span>${label}</span>
        </div>
      `;
    })
    .join("");
}

function renderInsights() {
  const weakest = [...state.subjects].sort((a, b) => a.mastery - b.mastery)[0];
  const best = [...state.subjects].sort((a, b) => b.mastery - a.mastery)[0];
  const monthlyAverage = average(
    state.tests.filter((test) => test.type === "Monthly").map((test) => test.score)
  );

  document.querySelector("#insights").innerHTML = `
    <div class="insight">
      <strong>Focus first</strong>
      <p>${escapeHtml(weakest.name)} needs the most attention. Spend 20 minutes a day on ${escapeHtml(
    weakest.focus.toLowerCase()
  )}.</p>
    </div>
    <div class="insight">
      <strong>Protect strength</strong>
      <p>${escapeHtml(best.name)} is your strongest area. Keep one weekly revision slot so it stays sharp.</p>
    </div>
    <div class="insight">
      <strong>Monthly signal</strong>
      <p>${monthlyAverage}% monthly average. Use the monthly test to decide what changes for the next grade level.</p>
    </div>
  `;
}

function renderTests() {
  document.querySelector("#testCards").innerHTML = `
    <article class="test-card">
      <span>Weekly</span>
      <strong>Short knowledge check</strong>
      <p>10 to 15 questions from this week's focus areas.</p>
      <div>Next: ${getUpcomingDate(7)}</div>
    </article>
    <article class="test-card monthly">
      <span>Monthly</span>
      <strong>Grade development review</strong>
      <p>Mixed-subject test plus a review of strengths, gaps, and habits.</p>
      <div>Next: ${getUpcomingDate(30)}</div>
    </article>
  `;

  document.querySelector("#testDate").value = new Date().toISOString().slice(0, 10);
}

function renderResults() {
  const results = document.querySelector("#resultsList");
  const sorted = [...state.tests].sort((a, b) => new Date(b.date) - new Date(a.date));

  results.innerHTML = sorted.length
    ? sorted
        .map(
          (test) => `
            <article class="result-item">
              <div>
                <strong>${escapeHtml(test.subject)}</strong>
                <span>${escapeHtml(test.type)} test - ${formatDate(test.date)}</span>
              </div>
              <p>${test.score}%</p>
            </article>
          `
        )
        .join("")
    : `<p class="empty-state">No tests recorded yet. Add the first weekly score to begin tracking.</p>`;
}

function renderClassReports() {
  const list = document.querySelector("#classList");
  if (!list) return;

  const sorted = [...classReports].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  list.innerHTML = sorted.length
    ? sorted
        .map(
          (report) => `
            <article class="class-item">
              <header>
                <div>
                  <h4>${escapeHtml(report.title)}</h4>
                  <div class="class-meta">
                    ${escapeHtml(report.studentName)} - Grade ${report.grade} - ${formatDate(report.createdAt)}
                  </div>
                </div>
                <strong>${report.messageCount} messages</strong>
              </header>
              <p>${escapeHtml(report.summary)}</p>
              <div class="class-actions">
                <button class="ghost-button" data-class-pdf="${report.id}" type="button">PDF</button>
                <button class="ghost-button" data-class-open="${report.id}" type="button">View</button>
              </div>
            </article>
          `
        )
        .join("")
    : `<p class="empty-state">No class reports yet. Finish a tutor session, then click Submit Class.</p>`;

  list.querySelectorAll("[data-class-pdf]").forEach((button) => {
    button.addEventListener("click", () => printClassReport(button.dataset.classPdf));
  });

  list.querySelectorAll("[data-class-open]").forEach((button) => {
    button.addEventListener("click", () => openClassReport(button.dataset.classOpen));
  });
}

function renderSessionList() {
  sessionList.innerHTML = sessions
    .map(
      (session) => `
        <button
          class="session ${session.id === activeSession?.id ? "active" : ""}"
          data-session-id="${session.id}"
          type="button"
        >
          ${escapeHtml(session.title)}
        </button>
      `
    )
    .join("");

  sessionList.querySelectorAll("[data-session-id]").forEach((button) => {
    button.addEventListener("click", () => selectSession(button.dataset.sessionId));
  });
}

function renderMessages() {
  messagesEl.innerHTML = "";

  if (!history.length) {
    messagesEl.innerHTML = getWelcomeHtml();
    bindSuggestionButtons();
    return;
  }

  history.forEach((message) => addMessage(message.role, message.content));
}

async function loadSessions() {
  sessions = await db.sessions.getAll();
  classReports = await db.classReports.getAll();
  sessions.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  if (!sessions.length) {
    activeSession = createSessionRecord();
    sessions = [activeSession];
    await db.sessions.put(activeSession);
  } else {
    activeSession = sessions[0];
  }

  await loadActiveMessages();
}

async function loadActiveMessages() {
  const messages = await db.messages.whereIndexEquals("sessionId", activeSession.id);
  history = messages
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    .map(({ role, content, id, timestamp }) => ({ role, content, id, timestamp }));
  renderMessages();
}

async function selectSession(sessionId) {
  activeSession = sessions.find((session) => session.id === sessionId) || sessions[0];
  await loadActiveMessages();
  renderSessionList();
  showView("chat");
  flashStatus("Session loaded");
}

async function createNewSession() {
  activeSession = createSessionRecord();
  sessions = [activeSession, ...sessions];
  history = [];
  await db.sessions.put(activeSession);
  renderSessionList();
  renderMessages();
  flashStatus("New chat ready");
  showView("chat");
}

function createSessionRecord() {
  const now = new Date().toISOString();
  return {
    id: uid(),
    title: "New conversation",
    createdAt: now,
    updatedAt: now,
  };
}

function saveProfile(event) {
  event.preventDefault();
  state.profile = {
    name: document.querySelector("#profileName").value.trim() || "Student",
    grade: Number(document.querySelector("#profileGrade").value),
    goal: document.querySelector("#profileGoal").value.trim() || "Build consistent study habits",
  };
  persistState();
  renderAll();
  flashStatus("Profile saved");
}

function updateSubjectMastery(event) {
  const index = Number(event.target.dataset.subjectIndex);
  state.subjects[index].mastery = Number(event.target.value);
  persistState();
  renderAll();
  flashStatus("Knowledge updated");
}

function saveTestResult(event) {
  event.preventDefault();
  const score = clamp(Number(document.querySelector("#testScore").value), 0, 100);
  const subject = document.querySelector("#testSubject").value;

  state.tests.push({
    id: uid(),
    type: document.querySelector("#testType").value,
    subject,
    score,
    date: document.querySelector("#testDate").value || new Date().toISOString().slice(0, 10),
  });

  const matchingSubject = state.subjects.find((item) => item.name === subject);
  if (matchingSubject) {
    matchingSubject.mastery = Math.round(matchingSubject.mastery * 0.7 + score * 0.3);
  }

  persistState();
  renderAll();
  flashStatus("Test result saved");
}

function showView(view) {
  document.querySelectorAll(".view").forEach((section) => {
    section.classList.toggle("active", section.id === `${view}View`);
  });

  navButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });

  if (view === "growth") {
    viewTitle.textContent = "Growth tracker";
    viewKicker.textContent = "Personal dashboard";
    statusEl.textContent = "Saved on this device";
  }

  if (view === "tests") {
    viewTitle.textContent = "Weekly and monthly tests";
    viewKicker.textContent = "Assessment system";
    statusEl.textContent = "Scores update growth";
  }

  if (view === "classes") {
    viewTitle.textContent = "Class reports";
    viewKicker.textContent = "Submitted lessons";
    statusEl.textContent = "PDF-ready reports";
  }

  if (view === "chat") {
    viewTitle.textContent = activeSession?.title || "New conversation";
    viewKicker.textContent = `AI tutor - ${modeLabel(settings.mode)}`;
    statusEl.textContent = "Connected to local server";
    promptEl.focus();
  }
}

async function sendPrompt(rawPrompt) {
  const prompt = rawPrompt.trim();
  if (!prompt) return;

  const historyForRequest = history.map(({ role, content }) => ({ role, content }));

  if (history.length === 0) {
    activeSession.title = prompt.slice(0, 42) + (prompt.length > 42 ? "..." : "");
  }

  const userMessage = createMessage("user", prompt);
  history.push(userMessage);
  clearWelcome();
  addMessage("user", prompt);
  const thinking = addThinkingMessage();
  promptEl.value = "";
  promptEl.style.height = "auto";
  sendButton.disabled = true;
  statusEl.textContent = "StudyBuddy is thinking...";

  try {
    await db.messages.put(userMessage);

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        prompt,
        history: historyForRequest,
        mode: settings.mode,
        difficulty: settings.difficulty,
        responseLength: settings.responseLength,
      }),
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Chat request failed.");

    const assistantMessage = createMessage("assistant", data.reply);
    history.push(assistantMessage);
    await db.messages.put(assistantMessage);

    activeSession.updatedAt = new Date().toISOString();
    await db.sessions.put(activeSession);
    syncSession(activeSession);

    thinking.remove();
    addMessage("assistant", data.reply);
    renderSessionList();
    viewTitle.textContent = activeSession.title;
    statusEl.textContent = "Connected to local server";
  } catch (error) {
    thinking.remove();
    addMessage("assistant error", error.message || "Could not reach the backend.");
    statusEl.textContent = "Backend error";
  } finally {
    sendButton.disabled = false;
    promptEl.focus();
  }
}

function createMessage(role, content) {
  return {
    id: uid(),
    sessionId: activeSession.id,
    role,
    content,
    timestamp: new Date().toISOString(),
  };
}

function syncSession(session) {
  sessions = sessions
    .map((item) => (item.id === session.id ? { ...session } : item))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
}

function addMessage(role, content) {
  const message = document.createElement("div");
  message.className = `message ${role}`;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = content;
  message.appendChild(bubble);
  messagesEl.appendChild(message);
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function addThinkingMessage() {
  const message = document.createElement("div");
  message.className = "message assistant thinking";
  message.innerHTML = `
    <div class="bubble">
      <span></span>
      <span></span>
      <span></span>
    </div>`;
  messagesEl.appendChild(message);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return message;
}

function clearWelcome() {
  const welcome = messagesEl.querySelector(".welcome");
  if (welcome) welcome.remove();
}

function getWelcomeHtml() {
  return `
    <div class="welcome">
      <h3>What are we studying today?</h3>
      <p>Ask a math, science, history, literature, or computer science question.</p>
      <div class="suggestions">
        <button data-prompt="Explain Newton's second law with an example." type="button">Newton's second law</button>
        <button data-prompt="Help me understand photosynthesis step by step." type="button">Photosynthesis</button>
        <button data-prompt="Create a Grade ${state.profile.grade} weekly revision plan in ${modeLabel(
    settings.mode
  )} mode." type="button">Weekly revision plan</button>
      </div>
    </div>`;
}

function bindSuggestionButtons() {
  document.querySelectorAll("[data-prompt]").forEach((button) => {
    button.addEventListener("click", () => {
      showView("chat");
      sendPrompt(button.dataset.prompt);
    });
  });
}

function openSettings() {
  document.querySelector("#settingMode").value = settings.mode;
  document.querySelector("#settingDifficulty").value = settings.difficulty;
  document.querySelector("#settingResponseLength").value = settings.responseLength;
  document.querySelector("#settingTheme").value = settings.theme;
  settingsModal.showModal();
}

async function saveSettings() {
  settings = {
    userId: SETTINGS_ID,
    theme: document.querySelector("#settingTheme").value,
    mode: document.querySelector("#settingMode").value,
    difficulty: document.querySelector("#settingDifficulty").value,
    responseLength: document.querySelector("#settingResponseLength").value,
  };

  await db.settings.put(settings);
  applySettings();
  settingsModal.close();
  showView(document.querySelector(".nav-item.active")?.dataset.view || "growth");
  flashStatus("Settings saved");
}

async function loadSettings() {
  const saved = await db.settings.get(SETTINGS_ID);
  return saved ? { ...defaultSettings, ...saved } : { userId: SETTINGS_ID, ...defaultSettings };
}

function applySettings() {
  document.body.classList.toggle("light-theme", settings.theme === "light");
}

function exportActiveSession() {
  downloadSessionMarkdown(activeSession, history);
  flashStatus("Markdown exported");
}

async function submitClassReport() {
  if (!activeSession || !history.length) {
    flashStatus("No class to submit yet");
    showView("chat");
    return;
  }

  const existing = classReports.find((report) => report.sessionId === activeSession.id);
  const report = buildClassReport(existing?.id);
  await db.classReports.put(report);

  classReports = [report, ...classReports.filter((item) => item.id !== report.id)];
  renderClassReports();
  showView("classes");
  flashStatus("Class submitted");
  printClassReport(report.id);
}

function buildClassReport(existingId) {
  const userMessages = history.filter((message) => message.role === "user");
  const tutorMessages = history.filter((message) => message.role === "assistant");
  const title = activeSession.title === "New conversation" ? "Untitled class" : activeSession.title;
  const summary = summarizeClass(userMessages, tutorMessages);

  return {
    id: existingId || uid(),
    sessionId: activeSession.id,
    title,
    studentName: state.profile.name,
    grade: state.profile.grade,
    mode: settings.mode,
    difficulty: settings.difficulty,
    createdAt: new Date().toISOString(),
    startedAt: activeSession.createdAt,
    endedAt: new Date().toISOString(),
    messageCount: history.length,
    studentQuestions: userMessages.map((message) => message.content),
    tutorHighlights: tutorMessages.map((message) => firstSentence(message.content)).slice(0, 6),
    summary,
    nextSteps: buildNextSteps(),
  };
}

function summarizeClass(userMessages, tutorMessages) {
  const topic = userMessages[0]?.content || activeSession.title;
  const tutorPoint = tutorMessages[0] ? firstSentence(tutorMessages[0].content) : "Tutor response was not recorded.";
  return `The class focused on ${topic}. StudyBuddy guided the student through the topic and captured ${
    userMessages.length
  } student question${userMessages.length === 1 ? "" : "s"}. Main tutor point: ${tutorPoint}`;
}

function buildNextSteps() {
  const weakest = [...state.subjects].sort((a, b) => a.mastery - b.mastery)[0];
  return [
    `Revise ${weakest.name}: ${weakest.focus}.`,
    "Attempt one short practice quiz before the next class.",
    "Update the mastery slider after reviewing mistakes.",
  ];
}

function printClassReport(reportId) {
  const report = classReports.find((item) => item.id === reportId);
  if (!report) return;

  const printWindow = window.open("", "_blank", "noopener,noreferrer");
  if (!printWindow) {
    flashStatus("Allow popups to open PDF");
    return;
  }

  printWindow.document.write(getClassReportHtml(report));
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
}

function openClassReport(reportId) {
  const report = classReports.find((item) => item.id === reportId);
  if (!report) return;

  const reportWindow = window.open("", "_blank", "noopener,noreferrer");
  if (!reportWindow) {
    flashStatus("Allow popups to view report");
    return;
  }

  reportWindow.document.write(getClassReportHtml(report));
  reportWindow.document.close();
}

function getClassReportHtml(report) {
  const questions = report.studentQuestions.length
    ? report.studentQuestions.map((question) => `<li>${escapeHtml(question)}</li>`).join("")
    : "<li>No student questions recorded.</li>";
  const highlights = report.tutorHighlights.length
    ? report.tutorHighlights.map((highlight) => `<li>${escapeHtml(highlight)}</li>`).join("")
    : "<li>No tutor highlights recorded.</li>";
  const nextSteps = report.nextSteps.map((step) => `<li>${escapeHtml(step)}</li>`).join("");

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${escapeHtml(report.title)} - Class Report</title>
        <style>
          body {
            margin: 0;
            padding: 40px;
            color: #111827;
            font-family: Arial, sans-serif;
            line-height: 1.55;
          }
          .report {
            max-width: 820px;
            margin: 0 auto;
          }
          h1 {
            margin-bottom: 4px;
            font-size: 30px;
          }
          h2 {
            margin-top: 28px;
            padding-bottom: 6px;
            border-bottom: 1px solid #d1d5db;
            font-size: 18px;
          }
          .meta {
            color: #4b5563;
            margin-bottom: 24px;
          }
          .summary {
            padding: 16px;
            border: 1px solid #d1d5db;
            border-radius: 8px;
            background: #f9fafb;
          }
          li {
            margin-bottom: 8px;
          }
          @media print {
            body {
              padding: 24px;
            }
            button {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <main class="report">
          <button onclick="window.print()">Save as PDF</button>
          <h1>${escapeHtml(report.title)}</h1>
          <div class="meta">
            Student: ${escapeHtml(report.studentName)} | Grade ${report.grade}<br>
            Mode: ${escapeHtml(modeLabel(report.mode))} | Difficulty: ${escapeHtml(report.difficulty)}<br>
            Submitted: ${formatDate(report.createdAt)} | Messages: ${report.messageCount}
          </div>
          <h2>Class Summary</h2>
          <p class="summary">${escapeHtml(report.summary)}</p>
          <h2>Student Questions</h2>
          <ol>${questions}</ol>
          <h2>Tutor Highlights</h2>
          <ul>${highlights}</ul>
          <h2>Next Steps</h2>
          <ol>${nextSteps}</ol>
        </main>
      </body>
    </html>
  `;
}

async function deleteActiveSession() {
  if (!activeSession) return;
  const shouldDelete = window.confirm(`Delete "${activeSession.title}" permanently from this browser?`);
  if (!shouldDelete) return;

  const messages = await db.messages.whereIndexEquals("sessionId", activeSession.id);
  await Promise.all(messages.map((message) => db.messages.delete(message.id)));
  await db.sessions.delete(activeSession.id);
  const reports = await db.classReports.whereIndexEquals("sessionId", activeSession.id);
  await Promise.all(reports.map((report) => db.classReports.delete(report.id)));

  sessions = sessions.filter((session) => session.id !== activeSession.id);
  classReports = classReports.filter((report) => report.sessionId !== activeSession.id);

  if (!sessions.length) {
    activeSession = createSessionRecord();
    sessions = [activeSession];
    await db.sessions.put(activeSession);
  } else {
    activeSession = sessions[0];
  }

  await loadActiveMessages();
  renderSessionList();
  renderClassReports();
  flashStatus("Session deleted");
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return saved ? { ...defaultState, ...saved } : defaultState;
  } catch {
    return defaultState;
  }
}

function persistState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getOverallMastery() {
  return average(state.subjects.map((subject) => subject.mastery));
}

function getAverageScore() {
  return average(state.tests.map((test) => test.score));
}

function average(values) {
  if (!values.length) return 0;
  return Math.round(values.reduce((total, value) => total + Number(value), 0) / values.length);
}

function growthLabel(score) {
  if (score >= 85) return "Advanced";
  if (score >= 70) return "Growing";
  if (score >= 50) return "Building";
  return "Starting";
}

function nextTestDue() {
  const hasWeekly = state.tests.some((test) => test.type === "Weekly");
  const hasMonthly = state.tests.some((test) => test.type === "Monthly");
  if (!hasWeekly) return "Weekly";
  if (!hasMonthly) return "Monthly";
  return "Weekly";
}

function getUpcomingDate(daysAhead) {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function formatDate(date) {
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function grades() {
  return Array.from({ length: 8 }, (_, index) => index + 6);
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
}

function flashStatus(message) {
  statusEl.textContent = message;
  window.clearTimeout(flashStatus.timer);
  flashStatus.timer = window.setTimeout(() => {
    statusEl.textContent = "Saved on this device";
  }, 1600);
}

function modeLabel(mode) {
  if (mode === "quiz") return "Quiz";
  if (mode === "socratic") return "Socratic";
  return "Tutoring";
}

function firstSentence(value) {
  const clean = String(value).replace(/\s+/g, " ").trim();
  const match = clean.match(/^(.+?[.!?])\s/);
  return (match ? match[1] : clean).slice(0, 220);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
