// NaijaStats router and controls. Hash routes only — the whole site is
// static files, so every page is reached by a link and works offline.
import { NAV, FACTS } from "./data.js";
import { ROUTES } from "./views.js";

const root = document.getElementById("app");
const navEl = document.getElementById("main-nav");

// One piece of UI state per control on the site. Kept in memory only.
const ui = {
  range: "all",       // year range for the population chart
  gdpMode: "nominal", // GDP chart measure on the Economy page
  factQuery: "",      // overview figure search
  stateQuery: "",     // states table search
  stateSort: "pop",   // states table sort key
  stateDir: "desc",   // states table sort direction
};

function currentRoute() {
  const hash = (window.location.hash || "#/").replace(/^#/, "");
  const path = hash.split("?")[0] || "/";
  return ROUTES[path] ? path : "/";
}

function navLabel(path) {
  const item = NAV.find((n) => n.hash === "#" + path);
  return item ? item.label : "Nigeria in Numbers";
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function factGridHTML(query) {
  const q = (query || "").trim().toLowerCase();
  const list = FACTS.filter((f) =>
    !q || (f.label + " " + f.value + " " + f.detail).toLowerCase().includes(q));
  if (!list.length)
    return `<p class="empty">No figures match “${esc(query)}”. Try “GDP”, “population” or “inflation”.</p>`;
  return `<div class="fact-grid">${list.map((f) =>
    `<a class="kpi" href="#/${f.section}"><span class="kpi-value">${esc(f.value)}</span>` +
    `<span class="kpi-label">${esc(f.label)}</span><span class="kpi-detail">${esc(f.detail)}</span></a>`).join("")}</div>`;
}

function render() {
  window.__shotReady = false;
  const path = currentRoute();
  root.innerHTML = ROUTES[path](ui);
  navEl.querySelectorAll("a").forEach((a) => {
    const on = a.getAttribute("href") === "#" + path;
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  document.title = "NaijaStats — " + (path === "/" ? "Nigeria in Numbers" : navLabel(path));
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

// Controls live inside the rendered view; one delegated listener covers them.
document.addEventListener("click", (ev) => {
  const btn = ev.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.getAttribute("data-action");
  if (action === "range") {
    ui.range = btn.getAttribute("data-range");
    render();
  } else if (action === "gdp-mode") {
    ui.gdpMode = btn.getAttribute("data-mode");
    render();
  } else if (action === "sort-states") {
    const key = btn.getAttribute("data-key");
    if (ui.stateSort === key) {
      ui.stateDir = ui.stateDir === "asc" ? "desc" : "asc";
    } else {
      ui.stateSort = key;
      ui.stateDir = key === "name" || key === "zone" ? "asc" : "desc";
    }
    render();
  }
});

document.addEventListener("input", (ev) => {
  if (ev.target.id === "fact-search") {
    // Update only the result list so the search box keeps focus.
    ui.factQuery = ev.target.value;
    const box = document.getElementById("fact-results");
    if (box) box.innerHTML = factGridHTML(ui.factQuery);
  } else if (ev.target.id === "state-search") {
    ui.stateQuery = ev.target.value;
    const pos = ev.target.selectionStart;
    render();
    const again = document.getElementById("state-search");
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  }
});

window.addEventListener("hashchange", render);
render();
