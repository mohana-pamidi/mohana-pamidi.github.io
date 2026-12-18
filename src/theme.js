const STORAGE_KEY = "theme-pref";
const PREFS = ["auto", "light", "dark"];

/**
 * Returns "light" during local daytime (06:00–17:59 in the user's timezone)
 * and "dark" at night.
 */
export function getDaytimeTheme(date = new Date()) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const hourStr = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    hour12: false,
    timeZone: tz,
  }).format(date);
  const hour = Number(hourStr) % 24;
  return hour >= 6 && hour < 18 ? "light" : "dark";
}

export function getThemePreference() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return PREFS.includes(saved) ? saved : "auto";
}

export function resolveTheme(pref = getThemePreference()) {
  return pref === "auto" ? getDaytimeTheme() : pref;
}

export function formatThemeLabel(pref, theme) {
  if (pref === "auto") {
    return theme === "light" ? "auto:day" : "auto:night";
  }
  return pref === "light" ? "day" : "night";
}

export function applyTheme(pref = getThemePreference()) {
  const theme = resolveTheme(pref);
  document.documentElement.dataset.theme = theme;
  document.documentElement.dataset.themePref = pref;

  const btn = document.querySelector(".theme-toggle");
  if (btn) {
    btn.textContent = formatThemeLabel(pref, theme);
    btn.title =
      pref === "auto"
        ? `Synced with local daytime (${Intl.DateTimeFormat().resolvedOptions().timeZone}). Click to switch.`
        : `Manual ${pref} mode. Click to switch.`;
  }

  window.dispatchEvent(new CustomEvent("themechange", { detail: { theme, pref } }));
  return theme;
}

export function cycleThemePreference() {
  const current = getThemePreference();
  const next = PREFS[(PREFS.indexOf(current) + 1) % PREFS.length];
  localStorage.setItem(STORAGE_KEY, next);
  return applyTheme(next);
}

export function initTheme() {
  applyTheme();
  setInterval(() => {
    if (getThemePreference() === "auto") {
      applyTheme("auto");
    }
  }, 60_000);
}
