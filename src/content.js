function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function appendMultilineText(parent, text) {
  const lines = text.split("\n");
  lines.forEach((line, i) => {
    if (i > 0) parent.appendChild(document.createElement("br"));
    parent.appendChild(document.createTextNode(line));
  });
}

function renderTags(tags) {
  if (!tags?.length) return null;
  const wrap = el("div", "tags");
  for (const tag of tags) {
    wrap.appendChild(el("span", "tag", tag));
  }
  return wrap;
}

function renderStatusBadge(status, label) {
  if (!label) return null;
  const cls = status ? `status-badge ${status}` : "status-badge";
  return el("span", cls, label);
}

function renderIndex(root, data) {
  const frag = document.createDocumentFragment();
  if (data.title) frag.appendChild(el("h1", null, data.title));
  if (data.subtitle !== undefined) {
    frag.appendChild(el("p", data.subtitleClass || "tagline", data.subtitle));
  }
  root.replaceChildren(frag);
}

function renderPanels(panels) {
  const grid = el("div", "missions-grid");
  for (const panel of panels) {
    const card = el("div", "mission-panel");
    if (panel.tag) card.appendChild(el("span", "category-tag", panel.tag));
    card.appendChild(el("h2", null, panel.title));
    if (panel.description) card.appendChild(el("p", null, panel.description));

    const cta = el("a", "cta", panel.cta);
    cta.href = `${import.meta.env.BASE_URL}${panel.href}`;
    card.appendChild(cta);
    grid.appendChild(card);
  }
  return grid;
}

function renderEntries(entries) {
  const grid = el("div", "entry-grid");
  for (const entry of entries) {
    const card = el("div", "entry-card");
    card.appendChild(el("h3", null, entry.title));
    const badge = renderStatusBadge(entry.status, entry.statusLabel);
    if (badge) card.appendChild(badge);
    if (entry.description) card.appendChild(el("p", null, entry.description));
    const tags = renderTags(entry.tags);
    if (tags) card.appendChild(tags);
    if (entry.devpost && /^https?:\/\//i.test(entry.devpost)) {
      const link = el("a", "cta", "→ Devpost");
      link.href = entry.devpost;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      card.appendChild(link);
    }
    grid.appendChild(card);
  }
  return grid;
}

function renderTimeline(data) {
  const frag = document.createDocumentFragment();

  if (data.range) {
    const header = el("div", "timeline-header");
    header.appendChild(el("span", "timeline-range", data.range));
    frag.appendChild(header);
  }

  const timeline = el("div", "timeline");
  timeline.setAttribute(
    "aria-label",
    `Career and academic timeline (${data.range || "timeline"})`
  );

  for (const ev of data.events) {
    const item = el(
      "article",
      ev.placeholder ? "timeline-item is-placeholder" : "timeline-item"
    );

    const marker = el("div", "timeline-marker");
    marker.setAttribute("aria-hidden", "true");
    item.appendChild(marker);

    const card = el("div", "timeline-card");
    const meta = el("div", "timeline-meta");
    if (ev.date) meta.appendChild(el("span", "timeline-date", ev.date));
    const badge = renderStatusBadge(ev.status, ev.statusLabel);
    if (badge) meta.appendChild(badge);
    card.appendChild(meta);

    card.appendChild(el("h3", null, ev.title));
    if (ev.description) card.appendChild(el("p", null, ev.description));
    const tags = renderTags(ev.tags);
    if (tags) card.appendChild(tags);

    item.appendChild(card);
    timeline.appendChild(item);
  }

  frag.appendChild(timeline);
  return frag;
}

function renderContentPage(root, data) {
  const frag = document.createDocumentFragment();
  if (data.title) frag.appendChild(el("h1", null, data.title));

  if (data.intro) {
    const p = el("p");
    appendMultilineText(p, data.intro);
    frag.appendChild(p);
  }

  if (data.panels?.length) frag.appendChild(renderPanels(data.panels));
  if (data.entries?.length) frag.appendChild(renderEntries(data.entries));
  if (data.events?.length) frag.appendChild(renderTimeline(data));

  root.replaceChildren(frag);
}

/**
 * Fetches the JSON payload matching the root element's `data-page` attribute
 * and renders its sections into the page.
 */
export async function loadPageContent() {
  const root = document.querySelector("[data-page]");
  if (!root) return;

  const page = root.dataset.page;
  const url = `${import.meta.env.BASE_URL}data/${page}.json`;

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to load ${url}: ${res.status}`);
    const data = await res.json();

    if (page === "index") {
      renderIndex(root, data);
    } else {
      renderContentPage(root, data);
    }
  } catch (err) {
    console.error(err);
  }
}
