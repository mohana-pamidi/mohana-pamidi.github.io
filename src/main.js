import "./style.css";
import { startSky } from "./sky3d.js";
import { loadPageContent } from "./content.js";

startSky(document.getElementById("sky"));
loadPageContent();

// ── WASD Navigation ──────────────────────────────────────────────────────────
// Page order: Index → Missions → Labs → Hackathons → Case Studies → Publications → Journey
const NAV_ORDER = [
  "/",
  "/missions.html",
  "/missions/labs.html",
  "/missions/hackathons.html",
  "/missions/case-studies.html",
  "/publications.html",
  "/journey.html",
];

function currentPageIndex() {
  const path = window.location.pathname;
  // Normalize trailing slash / index
  const normalized = path.endsWith("/index.html")
    ? path.slice(0, -"index.html".length)
    : path;

  // Try exact match first
  let idx = NAV_ORDER.findIndex((p) => normalized === p || path === p);
  if (idx !== -1) return idx;

  // Fallback: match by suffix
  idx = NAV_ORDER.findIndex((p) => normalized.endsWith(p) || path.endsWith(p));
  return idx;
}

function flashSidebarLink(href) {
  const links = document.querySelectorAll(".sidebar a, .sub-nav a");
  for (const link of links) {
    // Match by href suffix
    const linkPath = new URL(link.href, window.location.origin).pathname;
    const targetPath = new URL(href, window.location.origin).pathname;
    if (linkPath === targetPath) {
      link.classList.add("wasd-flash");
      setTimeout(() => link.classList.remove("wasd-flash"), 600);
      break;
    }
  }
}

document.addEventListener("keydown", (e) => {
  // Don't fire when typing in inputs
  const tag = document.activeElement?.tagName?.toLowerCase();
  if (tag === "input" || tag === "textarea" || tag === "select") return;
  if (document.activeElement?.isContentEditable) return;

  const key = e.key.toLowerCase();
  if (!["w", "s", "a", "d"].includes(key)) return;

  const idx = currentPageIndex();
  if (idx === -1) return; // unknown page

  let targetIdx = idx;
  if (key === "w" || key === "a") targetIdx = idx - 1;
  if (key === "s" || key === "d") targetIdx = idx + 1;

  if (targetIdx < 0 || targetIdx >= NAV_ORDER.length) return;

  const targetHref = NAV_ORDER[targetIdx];
  e.preventDefault();
  flashSidebarLink(targetHref);

  // Brief delay so the flash is visible before navigation
  setTimeout(() => {
    window.location.href = targetHref;
  }, 180);
});

