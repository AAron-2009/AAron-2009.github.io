const logRoot = document.querySelector("#research-log");

function createTag(tag) {
  const span = document.createElement("span");
  span.className = "log-tag";
  span.textContent = tag;
  return span;
}

function createLogEntry(entry) {
  const article = document.createElement("article");
  article.className = "log-entry";

  const time = document.createElement("time");
  time.dateTime = entry.date;
  time.textContent = entry.date;

  const title = document.createElement("h3");
  title.textContent = entry.title;

  const summary = document.createElement("p");
  summary.textContent = entry.summary;

  const tags = document.createElement("div");
  tags.className = "log-tags";
  for (const tag of entry.tags || []) {
    tags.append(createTag(tag));
  }

  article.append(time, title, summary, tags);
  return article;
}

export async function renderResearchLog() {
  if (!logRoot) return;

  try {
    const response = await fetch("data/research-log.json");
    if (!response.ok) {
      throw new Error(`Failed to load research log: ${response.status}`);
    }

    const data = await response.json();
    const entries = [...(data.entries || [])].sort((a, b) => b.date.localeCompare(a.date));

    logRoot.textContent = "";
    for (const entry of entries) {
      logRoot.append(createLogEntry(entry));
    }
  } catch (error) {
    logRoot.innerHTML = "";
    const fallback = document.createElement("p");
    fallback.className = "loading-text";
    fallback.textContent = "研究记录暂时无法载入。";
    logRoot.append(fallback);
    console.error(error);
  }
}

renderResearchLog();
