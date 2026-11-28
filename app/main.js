const root = document.getElementById("app");
const navEl = document.getElementById("main-nav");

const ui = {
  range: "all",       // year range for the population chart
  gdpMode: "nominal", // GDP chart measure on the Economy page
  factQuery: "",      // overview figure search
  stateQuery: "",     // states table search
  stateSort: "pop",   // states table sort key
  stateDir: "desc",   // states table sort direction
  selectedState: "",  // state picked on the tile map
};

let modulesPromise = null;
function loadModules() {
  if (!modulesPromise) {
    modulesPromise = Promise.all([import("./views.js"), import("./data.js")]);
  }
  return modulesPromise;
}

function currentRoute(views) {
  const hash = (window.location.hash || "#/").replace(/^#/, "");
  const path = hash.split("?")[0] || "/";
  return views.ROUTES[path] ? path : "/";
}

function navLabel(views, path) {
  const item = views.NAV.find((n) => n.hash === "#" + path);
  return item ? item.label : "Nigeria in Numbers";
}

let renderSeq = 0;

async function render() {
  const seq = ++renderSeq;
  window.__shotReady = false;
  const [views, data] = await loadModules();
  if (seq !== renderSeq) return;
  const path = currentRoute(views);
  root.innerHTML = views.ROUTES[path](ui);
  navEl.querySelectorAll("a").forEach((a) => {
    const on = a.getAttribute("href") === "#" + path;
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  document.title = "NaijaStats — " + (path === "/" ? "Nigeria in Numbers" : navLabel(views, path));
  window.scrollTo(0, 0);
  await views.enhance(path, ui);
  if (seq !== renderSeq) return;
  window.__shotReady = true;
}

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
  } else if (action === "download-states-csv") {
    import("./csv.js").then(({ statesTableToCsv, downloadCsv }) => {
      const ok = downloadCsv("naijastats-states.csv", statesTableToCsv());
      if (!ok) alert("The download was blocked by the browser. Allow downloads from this site and try again.");
    });
  }
});

document.addEventListener("input", async (ev) => {
  if (ev.target.id === "fact-search") {
    ui.factQuery = ev.target.value;
    const [views] = await loadModules();
    const box = document.getElementById("fact-results");
    if (box) box.innerHTML = views.factCards(ui.factQuery);
  } else if (ev.target.id === "state-search") {
    ui.stateQuery = ev.target.value;
    const pos = ev.target.selectionStart;
    await render();
    const again = document.getElementById("state-search");
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  }
});

window.addEventListener("hashchange", render);
render();
