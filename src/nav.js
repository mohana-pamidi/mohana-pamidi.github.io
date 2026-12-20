import {
  applyTheme,
  cycleThemePreference,
  formatThemeLabel,
  getThemePreference,
  resolveTheme,
} from "./theme.js";

// Directory tree definition used for both the Neovim sidebar and WASD navigation.
const NAV_TREE = [
  { label: "index.html", path: "/", type: "file" },
  {
    label: "missions/",
    path: "/missions.html",
    type: "dir",
    alwaysOpen: true,
    children: [
      {
        label: "projects/",
        path: "/missions/projects.html",
        type: "dir",
        children: [
          { label: "unity-sim.md", path: "/missions/projects/unity-sim.html", type: "file" },
          { label: "navigator.md", path: "/missions/projects/navigator.html", type: "file" },
          { label: "subjugator.md", path: "/missions/projects/subjugator.html", type: "file" },
          { label: "tea-lab.md", path: "/missions/projects/tea-lab.html", type: "file" },
          { label: "knn-planes.md", path: "/missions/projects/knn-planes.html", type: "file" },
          { label: "tictactoe-rl.md", path: "/missions/projects/tictactoe-rl.html", type: "file" },
          { label: "magic-wand.md", path: "/missions/projects/magic-wand.html", type: "file" },
        ],
      },
      { label: "hackathons.html", path: "/missions/hackathons.html", type: "file" },
      { label: "case-studies.html", path: "/missions/case-studies.html", type: "file" },
    ],
  },
  { label: "publications.html", path: "/publications.html", type: "file" },
  { label: "journey.html", path: "/journey.html", type: "file" },
  { label: "contact.html", path: "/contact.html", type: "file" },
];

function flattenPaths(nodes) {
  const out = [];
  for (const node of nodes) {
    out.push(node.path);
    if (node.children) out.push(...flattenPaths(node.children));
  }
  return out;
}

const NAV_ORDER = flattenPaths(NAV_TREE);

function normalizePathname(pathname) {
  if (pathname.endsWith("/index.html")) {
    return pathname.slice(0, -"index.html".length);
  }
  return pathname;
}

function resolveHref(path) {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
  return `${base}${path}`;
}

function currentPageIndex() {
  const path = window.location.pathname;
  const normalized = normalizePathname(path);

  let idx = NAV_ORDER.findIndex((p) => normalized === p || path === p);
  if (idx !== -1) return idx;

  return NAV_ORDER.findIndex((p) => normalized.endsWith(p) || path.endsWith(p));
}

function isPathActive(targetPath) {
  const idx = currentPageIndex();
  return idx !== -1 && NAV_ORDER[idx] === targetPath;
}

function hasActiveDescendant(node) {
  if (!node.children) return false;
  return node.children.some((c) => isPathActive(c.path) || hasActiveDescendant(c));
}

function renderTreeNodes(nodes, prefixParts, frag) {
  nodes.forEach((node, i) => {
    const isLast = i === nodes.length - 1;
    const active = isPathActive(node.path);
    const expanded = node.type === "dir" && (node.alwaysOpen || active || hasActiveDescendant(node));

    const row = document.createElement("div");
    row.className = active ? "nvim-row is-active" : "nvim-row";
    if (node.type === "dir") row.classList.add("is-dir");

    const guideText =
      prefixParts.join("") + (isLast ? "└─ " : "├─ ");
    const guide = document.createElement("span");
    guide.className = "nvim-guide";
    guide.setAttribute("aria-hidden", "true");
    guide.textContent = guideText;
    row.appendChild(guide);

    const glyph = document.createElement("span");
    glyph.className = "nvim-glyph";
    glyph.setAttribute("aria-hidden", "true");
    glyph.textContent = node.type === "dir" ? (expanded ? "▾ " : "▸ ") : "· ";
    row.appendChild(glyph);

    const link = document.createElement("a");
    link.href = resolveHref(node.path);
    link.textContent = node.label;
    if (active) link.classList.add("active");
    row.appendChild(link);

    frag.appendChild(row);

    if (expanded && node.children?.length) {
      const nextPrefix = [...prefixParts, isLast ? "   " : "│  "];
      renderTreeNodes(node.children, nextPrefix, frag);
    }
  });
}

export function initNavigation() {
  const nav = document.querySelector(".sidebar");
  if (nav) {
    const frag = document.createDocumentFragment();

    const header = document.createElement("div");
    header.className = "nvim-header";
    header.innerHTML = `<span class="nvim-root">▾ ~/mohana/</span>`;
    frag.appendChild(header);

    const tree = document.createElement("div");
    tree.className = "nvim-tree";
    renderTreeNodes(NAV_TREE, [], tree);
    frag.appendChild(tree);

    const statusline = document.createElement("div");
    statusline.className = "nvim-statusline";
    const mode = document.createElement("span");
    mode.className = "nvim-mode";
    mode.textContent = "NORMAL";

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "theme-toggle";
    const pref = getThemePreference();
    toggle.textContent = formatThemeLabel(pref, resolveTheme(pref));
    toggle.addEventListener("click", () => cycleThemePreference());

    const hint = document.createElement("span");
    hint.className = "nvim-hint";
    hint.textContent = "[w/s]";
    statusline.appendChild(mode);
    statusline.appendChild(toggle);
    statusline.appendChild(hint);
    frag.appendChild(statusline);

    nav.replaceChildren(frag);
    applyTheme();
  }

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName?.toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;
    if (document.activeElement?.isContentEditable) return;

    const key = e.key.toLowerCase();
    if (!["w", "s", "a", "d"].includes(key)) return;

    const idx = currentPageIndex();
    if (idx === -1) return;

    let targetIdx = idx;
    if (key === "w" || key === "a") targetIdx = idx - 1;
    if (key === "s" || key === "d") targetIdx = idx + 1;

    if (targetIdx < 0 || targetIdx >= NAV_ORDER.length) return;

    const targetHref = resolveHref(NAV_ORDER[targetIdx]);
    e.preventDefault();
    flashSidebarLink(targetHref);

    setTimeout(() => {
      window.location.href = targetHref;
    }, 180);
  });
}

function flashSidebarLink(href) {
  const links = document.querySelectorAll(".sidebar a");
  const targetPath = new URL(href, window.location.origin).pathname;
  for (const link of links) {
    const linkPath = new URL(link.href, window.location.origin).pathname;
    if (linkPath === targetPath) {
      const target = link.closest(".nvim-row") || link;
      target.classList.add("wasd-flash");
      setTimeout(() => target.classList.remove("wasd-flash"), 600);
      break;
    }
  }
}
