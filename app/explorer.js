// NaijaStats Data Explorer. Loaded only when the Explorer page is shown
// (dynamic import from views.js), so it costs the first load nothing.
// Every indicator in the dataset as one searchable, filterable, sortable
// table — one row per indicator per year, each with its source and year —
// plus a download that turns exactly what is on screen into a CSV file.
import { SERIES, FACTS } from "./data.js";
import { explorerRowsToCsv, downloadCsv } from "./csv.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Which section of the site each national series belongs to. The explorer
// groups by these, so a visitor can narrow to one subject.
const SERIES_CATEGORY = {
  population: "Population", popGrowth: "Population", urban: "Population", fertility: "Population",
  ageDependency: "Population", ruralPop: "Population",
  gdpNominal: "Economy", gdpPpp: "Economy", gdpGrowth: "Economy", gdpPerCapita: "Economy",
  gdpPerCapitaPpp: "Economy", inflation: "Economy", unemploymentIlo: "Economy", remittances: "Economy",
  lifeExpectancy: "Health", under5Mortality: "Health", healthSpend: "Health", cleanCooking: "Health",
  literacy: "Education", internet: "Education",
  electricity: "Energy & connectivity", electricityAccess: "Energy & connectivity", mobileSubs: "Energy & connectivity",
  elecAccessRural: "Energy & connectivity", elecAccessUrban: "Energy & connectivity",
};

const CATEGORIES = ["Population", "Economy", "Health", "Education", "Energy & connectivity"];

// The whole dataset as flat rows. Series rows carry a numeric value for
// sorting; headline figures carry their printed value and a year parsed
// from their detail line ("2024 · World Bank…" or "Q1 2024 · NBS…").
function buildRows() {
  const rows = [];
  for (const key of Object.keys(SERIES)) {
    const s = SERIES[key];
    s.years.forEach((y, i) => rows.push({
      indicator: s.label,
      category: SERIES_CATEGORY[key] || "Economy",
      year: y,
      value: s.values[i],
      valueText: String(s.values[i]),
      unit: s.unit,
      source: s.source,
      sortNum: s.values[i],
    }));
  }
  const sectionCategory = { population: "Population", economy: "Economy", health: "Health", education: "Education" };
  for (const f of FACTS) {
    const m = /(\d{4})/.exec(f.detail || "");
    rows.push({
      indicator: f.label + " (headline)",
      category: sectionCategory[f.section] || "Economy",
      year: m ? Number(m[1]) : "",
      value: f.value,
      valueText: f.value,
      unit: "",
      source: f.detail,
      sortNum: null,
    });
  }
  return rows;
}

function applyFilters(rows, st) {
  const q = (st.query || "").trim().toLowerCase();
  let list = rows.filter((r) =>
    (!q || (r.indicator + " " + r.valueText + " " + r.source + " " + r.category).toLowerCase().includes(q)) &&
    (st.category === "all" || r.category === st.category) &&
    (st.year === "all" || String(r.year) === String(st.year)));
  const dir = st.dir === "asc" ? 1 : -1;
  const cmp = {
    indicator: (a, b) => a.indicator.localeCompare(b.indicator) || String(a.year).localeCompare(String(b.year)),
    year: (a, b) => (Number(a.year) || 0) - (Number(b.year) || 0) || a.indicator.localeCompare(b.indicator),
    value: (a, b) => {
      if (a.sortNum === null && b.sortNum === null) return a.indicator.localeCompare(b.indicator);
      if (a.sortNum === null) return 1;
      if (b.sortNum === null) return -1;
      return a.sortNum - b.sortNum || a.indicator.localeCompare(b.indicator);
    },
  }[st.sort] || ((a, b) => 0);
  list = [...list].sort((a, b) => dir * cmp(a, b));
  return list;
}

function rowsHtml(list) {
  if (!list.length) return `<tr><td colspan="5" class="empty">No rows match these filters. Try clearing the search or choosing “All categories”.</td></tr>`;
  return list.map((r) => `<tr>
    <td>${esc(r.indicator)}</td>
    <td>${esc(r.category)}</td>
    <td class="num">${esc(r.year)}</td>
    <td class="num">${esc(r.valueText)}${r.unit ? " " + esc(r.unit) : ""}</td>
    <td class="src">${esc(r.source)}</td>
  </tr>`).join("");
}

// Renders the Explorer page into its container and wires the controls.
// Called once per render by views.js. Filter state lives in this module;
// only the results table is redrawn on each keystroke, so the search box
// keeps focus while results update.
export function renderExplorer(container) {
  const allRows = buildRows();
  const years = [...new Set(allRows.map((r) => r.year).filter((y) => y !== ""))].sort();
  const st = { query: "", category: "all", year: "all", sort: "indicator", dir: "asc" };

  container.innerHTML = `
  <div class="explorer-filters">
    <label class="search-label" for="explorer-search">Search the data</label>
    <input id="explorer-search" class="search" type="search" placeholder="Try “GDP”, “electricity”, “World Bank”…" autocomplete="off">
    <div class="tool-form">
      <label>Category
        <select id="explorer-category" aria-label="Filter by category">
          <option value="all">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("")}
        </select>
      </label>
      <label>Year
        <select id="explorer-year" aria-label="Filter by year">
          <option value="all">All years</option>
          ${years.map((y) => `<option value="${y}">${y}</option>`).join("")}
        </select>
      </label>
      <button type="button" id="explorer-download" class="btn">Download data (CSV)</button>
    </div>
  </div>
  <p class="muted" id="explorer-count" aria-live="polite"></p>
  <div class="table-wrap"><table class="data-table explorer-table">
    <thead><tr>
      <th><button type="button" data-sort="indicator">Indicator</button></th>
      <th>Category</th>
      <th><button type="button" data-sort="year">Year</button></th>
      <th><button type="button" data-sort="value">Value</button></th>
      <th>Source</th>
    </tr></thead>
    <tbody id="explorer-body"></tbody>
  </table></div>
  <p class="source">Every row names its source and year. Series values come from the World Development Indicators (fetched 26–27 November 2026), the NBS, the NPC and the other sources listed on the <a href="#/sources">Sources &amp; methods</a> page. The CSV download holds exactly the rows shown above, after the filters.</p>`;

  const body = container.querySelector("#explorer-body");
  const count = container.querySelector("#explorer-count");

  function draw() {
    const list = applyFilters(allRows, st);
    body.innerHTML = rowsHtml(list);
    count.textContent = `${list.length} of ${allRows.length} rows shown.`;
    container.querySelectorAll("thead [data-sort]").forEach((btn) => {
      const key = btn.getAttribute("data-sort");
      const active = st.sort === key;
      btn.textContent = btn.textContent.replace(/ [↑↓]$/, "") + (active ? (st.dir === "asc" ? " ↑" : " ↓") : "");
      btn.setAttribute("aria-sort", active ? st.dir : "none");
    });
    return list;
  }

  let current = draw();
  container.querySelector("#explorer-search").addEventListener("input", (ev) => {
    st.query = ev.target.value;
    current = draw();
  });
  container.querySelector("#explorer-category").addEventListener("change", (ev) => {
    st.category = ev.target.value;
    current = draw();
  });
  container.querySelector("#explorer-year").addEventListener("change", (ev) => {
    st.year = ev.target.value;
    current = draw();
  });
  container.querySelectorAll("thead [data-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-sort");
      if (st.sort === key) st.dir = st.dir === "asc" ? "desc" : "asc";
      else { st.sort = key; st.dir = key === "indicator" ? "asc" : "desc"; }
      current = draw();
    });
  });
  container.querySelector("#explorer-download").addEventListener("click", () => {
    const ok = downloadCsv("naijastats-data.csv", explorerRowsToCsv(current));
    if (!ok) alert("The download was blocked by the browser. Allow downloads from this site and try again.");
  });
}
