// NaijaStats tile map of Nigeria. Loaded only when the States page is
// shown (dynamic import from views.js), so it costs the first load nothing.
// Each state is one square, placed in the column and row where it sits in
// the country and coloured by its geopolitical zone. Clicking (or tapping)
// a square shows that state's census figures and highlights its table row.
import { STATES, STATE_TILES } from "./data.js";

const ZONE_COLORS = {
  "North West": "#0b6b4a",
  "North East": "#a67c00",
  "North Central": "#149a6d",
  "South West": "#2a6f97",
  "South South": "#6a4c93",
  "South East": "#b3402a",
};

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function fmtPop(n) {
  return n.toLocaleString("en-US");
}

export function renderMap(container, ui) {
  const total = STATES.reduce((a, s) => a + s.pop, 0);
  const ranked = [...STATES].sort((a, b) => b.pop - a.pop);
  const byName = new Map(STATES.map((s) => [s.name, s]));
  const selected = ui.selectedState && byName.has(ui.selectedState)
    ? byName.get(ui.selectedState)
    : ranked[0];

  const tiles = STATE_TILES.map((t) => {
    const s = byName.get(t.name);
    const color = ZONE_COLORS[s.zone];
    const on = selected && s.name === selected.name;
    return `<button type="button" class="map-tile${on ? " selected" : ""}" ` +
      `style="grid-column:${t.col};grid-row:${t.row};background:${color}" ` +
      `data-state="${esc(s.name)}" aria-pressed="${on}" ` +
      `aria-label="${esc(s.name)}, ${esc(s.zone)}, population ${fmtPop(s.pop)} (2006 census)">${esc(s.name)}</button>`;
  }).join("");

  const legend = Object.entries(ZONE_COLORS).map(([zone, color]) =>
    `<li><span class="swatch" style="background:${color}"></span>${esc(zone)}</li>`).join("");

  const rank = ranked.findIndex((s) => s.name === selected.name) + 1;
  const share = ((selected.pop / total) * 100).toFixed(2);

  container.innerHTML =
    `<div class="map-grid" role="group" aria-label="Tile map of Nigeria's states">${tiles}</div>` +
    `<ul class="legend map-legend">${legend}</ul>` +
    `<div class="map-detail" aria-live="polite">` +
    `<h3>${esc(selected.name)}</h3>` +
    `<dl class="glance">` +
    `<div><dt>Zone</dt><dd>${esc(selected.zone)}</dd></div>` +
    `<div><dt>Population (2006 census)</dt><dd>${fmtPop(selected.pop)}</dd></div>` +
    `<div><dt>Share of Nigeria</dt><dd>${share}% — ranked #${rank} of 37 areas</dd></div>` +
    `</dl>` +
    `<p class="source">Source: National Population Commission, 2006 Population and Housing Census, final results (Federal Government Gazette, 2 February 2009).</p>` +
    `<p class="muted">Select a square to see that state. Its row is highlighted in the table below.</p>` +
    `<p><button type="button" class="btn btn-ghost" id="map-state-csv">Download this state's data (CSV)</button></p>` +
    `</div>`;

  container.querySelector("#map-state-csv").addEventListener("click", () => {
    import("./csv.js").then(({ stateToCsv, downloadCsv }) => {
      const ok = downloadCsv(`naijastats-${selected.name}.csv`.replace(/\s+/g, "-").toLowerCase(), stateToCsv(selected.name));
      if (!ok) alert("The download was blocked by the browser. Allow downloads from this site and try again.");
    });
  });

  container.querySelectorAll(".map-tile").forEach((btn) => {
    btn.addEventListener("click", () => {
      ui.selectedState = btn.getAttribute("data-state");
      renderMap(container, ui);
      const row = document.querySelector(`tr[data-state="${CSS.escape(ui.selectedState)}"]`);
      if (row) {
        document.querySelectorAll("tr.row-picked").forEach((r) => r.classList.remove("row-picked"));
        row.classList.add("row-picked");
        row.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    });
  });
}
