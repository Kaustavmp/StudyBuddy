export function exportSessionAsMarkdown(session, messages) {
  const title = session?.title || "StudyBuddy Session";
  let markdown = `# ${title}\n\n`;
  markdown += `Exported on ${new Date().toLocaleString()}\n\n`;

  if (!messages.length) {
    markdown += "No messages in this session yet.\n";
    return markdown;
  }

  messages.forEach((message) => {
    const speaker = message.role === "user" ? "You" : "StudyBuddy";
    markdown += `## ${speaker}\n\n`;
    markdown += `${message.content}\n\n---\n\n`;
  });

  return markdown;
}

export function downloadSessionMarkdown(session, messages) {
  const markdown = exportSessionAsMarkdown(session, messages);
  const blob = new Blob([markdown], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const filename = `${safeFilename(session?.title || "studybuddy-session")}.md`;

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function safeFilename(value) {
  return value
    .trim()
    .replace(/[<>:"/\\|?*]+/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 80)
    .toLowerCase();
}
