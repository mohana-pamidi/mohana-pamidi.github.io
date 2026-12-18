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
  if (data.subtitle) {
    frag.appendChild(el("p", data.subtitleClass || "tagline", data.subtitle));
  }
  if (data.description) {
    const desc = el("p", "index-description");
    appendMultilineText(desc, data.description);
    frag.appendChild(desc);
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

function renderEntryMedia(entry) {
  if (entry.image === undefined) return null;

  if (entry.image) {
    const wrap = el("div", "entry-media");
    const img = el("img");
    img.src = /^https?:\/\//i.test(entry.image)
      ? entry.image
      : `${import.meta.env.BASE_URL}${entry.image.replace(/^\/+/, "")}`;
    img.alt = entry.imageAlt || entry.title || "Project image";
    img.loading = "lazy";
    wrap.appendChild(img);
    return wrap;
  }

  const placeholder = el("div", "entry-media entry-media-placeholder");
  placeholder.appendChild(el("span", null, "Image Placeholder"));
  return placeholder;
}

function renderLink(href, label, external = false) {
  const link = el("a", "cta", label);
  link.href = external
    ? href
    : `${import.meta.env.BASE_URL}${href.replace(/^\/+/, "")}`;
  if (external) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
  return link;
}

function renderEntries(entries, layout) {
  if (layout === "minimal") {
    const list = el("ul", "minimal-list");
    for (const entry of entries) {
      const row = el("li", "minimal-row");
      const main = el("div", "minimal-main");
      const titleWrap = el("span", "minimal-title");
      if (entry.href) {
        const a = el("a", "minimal-link", entry.title);
        a.href = `${import.meta.env.BASE_URL}${entry.href.replace(/^\/+/, "")}`;
        titleWrap.appendChild(a);
      } else {
        titleWrap.textContent = entry.title;
      }
      main.appendChild(titleWrap);

      if (entry.description) {
        main.appendChild(el("p", "minimal-desc", entry.description));
      }

      row.appendChild(main);

      const badge = renderStatusBadge(entry.status, entry.statusLabel);
      if (badge) row.appendChild(badge);
      list.appendChild(row);
    }
    return list;
  }

  const grid = el("div", "entry-grid");
  for (const entry of entries) {
    const card = el("div", "entry-card");
    const media = renderEntryMedia(entry);
    if (media) card.appendChild(media);
    card.appendChild(el("h3", null, entry.title));
    const badge = renderStatusBadge(entry.status, entry.statusLabel);
    if (badge) card.appendChild(badge);
    if (entry.description) card.appendChild(el("p", null, entry.description));
    const tags = renderTags(entry.tags);
    if (tags) card.appendChild(tags);
    if (entry.href) {
      card.appendChild(renderLink(entry.href, entry.cta || "→ Open Project"));
    }
    if (entry.devpost && /^https?:\/\//i.test(entry.devpost)) {
      card.appendChild(renderLink(entry.devpost, "→ Devpost", true));
    }
    grid.appendChild(card);
  }
  return grid;
}

function renderDetailSections(sections) {
  const wrap = el("div", "detail-sections");
  for (const sec of sections) {
    const block = el("section", "detail-section");
    if (sec.heading) block.appendChild(el("h2", null, sec.heading));
    if (sec.body) {
      const p = el("p");
      appendMultilineText(p, sec.body);
      block.appendChild(p);
    }
    if (sec.bullets?.length) {
      const ul = el("ul", "detail-bullets");
      for (const b of sec.bullets) {
        ul.appendChild(el("li", null, b));
      }
      block.appendChild(ul);
    }
    wrap.appendChild(block);
  }
  return wrap;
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

function renderContactLinks(links) {
  const list = el("ul", "minimal-list contact-list");
  for (const item of links) {
    const row = el("li", "minimal-row");
    const main = el("div", "minimal-main");
    if (item.label) {
      main.appendChild(el("span", "contact-label", item.label));
    }

    if (item.href) {
      const isDirect = /^(https?:|mailto:|tel:)/i.test(item.href);
      const a = el("a", "minimal-title minimal-link", item.value || item.href);
      a.href = isDirect
        ? item.href
        : `${import.meta.env.BASE_URL}${item.href.replace(/^\/+/, "")}`;
      if (item.external || /^https?:/i.test(item.href)) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      main.appendChild(a);
    } else if (item.value) {
      main.appendChild(el("span", "minimal-title", item.value));
    }

    row.appendChild(main);

    const badge = renderStatusBadge(item.status, item.statusLabel);
    if (badge) row.appendChild(badge);
    list.appendChild(row);
  }
  return list;
}

function renderContentPage(root, data) {
  const frag = document.createDocumentFragment();
  if (data.backHref) {
    const back = renderLink(data.backHref, data.backLabel || "← Back");
    back.className = "back-link";
    frag.appendChild(back);
  }

  if (data.title) frag.appendChild(el("h1", null, data.title));

  if (data.statusLabel || data.tags?.length) {
    const meta = el("div", "detail-meta");
    const badge = renderStatusBadge(data.status, data.statusLabel);
    if (badge) meta.appendChild(badge);
    const tags = renderTags(data.tags);
    if (tags) meta.appendChild(tags);
    frag.appendChild(meta);
  }

  if (data.intro) {
    const p = el("p");
    appendMultilineText(p, data.intro);
    frag.appendChild(p);
  }

  if (data.panels?.length) frag.appendChild(renderPanels(data.panels));
  if (data.entries?.length) frag.appendChild(renderEntries(data.entries, data.layout));
  if (data.links?.length) frag.appendChild(renderContactLinks(data.links));
  if (data.sections?.length) frag.appendChild(renderDetailSections(data.sections));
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
