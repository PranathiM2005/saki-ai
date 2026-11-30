// Tiny, dependency-free markdown-ish renderer for chat bubbles.
// Escapes HTML first, then applies a small safe subset of markdown.
export function renderMarkdown(raw) {
  if (!raw) return "";

  const escape = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  let text = escape(raw);

  text = text.replace(/`([^`]+)`/g, "<code>$1</code>");
  text = text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  text = text.replace(/\*(.+?)\*/g, "<em>$1</em>");

  const lines = text.split("\n");
  let html = "";
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) { html += "</ul>"; inUl = false; }
    if (inOl) { html += "</ol>"; inOl = false; }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (/^#{1,3}\s+/.test(trimmed)) {
      closeLists();
      const level = trimmed.match(/^#+/)[0].length;
      html += `<h${level}>${trimmed.replace(/^#+\s+/, "")}</h${level}>`;
    } else if (/^[-*]\s+/.test(trimmed)) {
      if (!inUl) { closeLists(); html += "<ul>"; inUl = true; }
      html += `<li>${trimmed.replace(/^[-*]\s+/, "")}</li>`;
    } else if (/^\d+\.\s+/.test(trimmed)) {
      if (!inOl) { closeLists(); html += "<ol>"; inOl = true; }
      html += `<li>${trimmed.replace(/^\d+\.\s+/, "")}</li>`;
    } else if (trimmed === "") {
      closeLists();
    } else {
      closeLists();
      html += `<p>${trimmed}</p>`;
    }
  }
  closeLists();
  return html;
}
