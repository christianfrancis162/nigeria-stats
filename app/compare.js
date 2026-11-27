// NaijaStats Compare States tool. Loaded only when the Compare page is
// shown (dynamic import from views.js), so it costs the first load
// nothing. Pick any two states and see them side by side on the
// state-level indicators this site holds, each with its source and year.
// "Leads" means the better figure for that indicator: more people, or a
// higher literacy rate, is more; a lower poverty or unemployment rate is
// better. A missing figure is shown as a dash, never invented.
import { STATES, STATE_STATS } from "./data.js";
import { rowsToCsv, downloadCsv } from "./csv.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function fmtPop(n) {
  return n.toLocaleString("en-US");
}

// The indicators the comparison covers. lowerWins: true when the smaller
// number is the better one (poverty, unemployment); false when bigger is
// better (population, literacy, share). value(state) reads the figure;
// missing is null, never zero.
const INDICATORS = [
  {
    key: "population",
    label: "Population",
    detail: "2006 census",
    unit: "people",
    lowerWins: false,
    value: (s) => s.pop,
    format: (v) => fmtPop(v),
    source: "National Population Commission, 2006 Population and Housing Census",
  },
  {
    key: "share",
    label: "Share of Nigeria",
    detail: "2006 census",
    unit: "%",
    lowerWins: false,
    value: (s, total) => (s.pop / total) * 100,
    format: (v) => v.toFixed(2) + "%",
    source: "National Population Commission, 2006 Population and Housing Census",
  },
  {
    key: "poverty",
    label: "Poverty rate",
    detail: "2019",
    unit: "%",
    lowerWins: true,
    value: (s) => (STATE_STATS[s.name] || {}).poverty ?? null,
    format: (v) => v.toFixed(2) + "%",
    source: "NBS, Nigeria Living Standards Survey 2018-19",
    missingNote: "Borno was not surveyed: its sample was not representative of the whole state.",
  },
  {
    key: "unemployment",
    label: "Unemployment rate",
    detail: "2023",
    unit: "%",
    lowerWins: true,
    value: (s) => (STATE_STATS[s.name] || {}).unemployment ?? null,
    format: (v) => v.toFixed(1) + "%",
    source: "NBS, Nigeria Labour Force Survey Annual Report 2023",
    missingNote: "Kogi and Osun were not in the published state chart.",
  },
  {
    key: "literacy",
    label: "Adult literacy (any language)",
    detail: "2008",
    unit: "%",
    lowerWins: false,
    value: (s) => (STATE_STATS[s.name] || {}).literacy ?? null,
    format: (v) => v.toFixed(1) + "%",
    source: "NBS / CBN / NCC Socio-Economic Survey on Nigeria 2009, Table 3.39",
  },
];

function stateOptions(selected) {
  const opts = [`<option value="">Choose a state…</option>`];
  for (const s of STATES) {
    opts.push(`<option value="${esc(s.name)}"${s.name === selected ? " selected" : ""}>${esc(s.name)} — ${esc(s.zone)}</option>`);
  }
  return opts.join("");
}

// One indicator's row: the two values with bars scaled to the larger one,
// and a badge naming which state leads on it (or a dash when the figures
// tie or one is missing).
function indicatorRow(ind, a, b, total) {
  const va = ind.value(a, total);
  const vb = ind.value(b, total);
  const max = Math.max(va ?? 0, vb ?? 0) || 1;
  const bar = (v) => v === null
    ? `<span class="cmp-missing">—</span>`
    : `<span class="cmp-bar"><span class="cmp-fill" style="width:${((v / max) * 100).toFixed(1)}%"></span></span><span class="cmp-val">${esc(ind.format(v))}</span>`;
  let badge = "—";
  if (va !== null && vb !== null) {
    if (va === vb) badge = "Tied";
    else {
      const aLeads = ind.lowerWins ? va < vb : va > vb;
      badge = aLeads ? `${esc(a.name)} leads` : `${esc(b.name)} leads`;
    }
  }
  return `<tr>
    <th scope="row">${esc(ind.label)} <span class="muted">(${esc(ind.detail)})</span><br><span class="cmp-source">Source: ${esc(ind.source)}</span></th>
    <td>${bar(va)}</td>
    <td>${bar(vb)}</td>
    <td class="cmp-badge">${esc(badge)}</td>
  </tr>`;
}

function draw(container, ui) {
  const out = container.querySelector("#compare-result");
  const a = STATES.find((s) => s.name === ui.compareA);
  const b = STATES.find((s) => s.name === ui.compareB);
  if (!a || !b) {
    out.innerHTML = `<p class="empty">Pick two states above to compare them. The two largest — Lagos and Kano — are a good first pair.</p>`;
    const dl = container.querySelector("#compare-download");
    if (dl) dl.disabled = true;
    return;
  }
  const total = STATES.reduce((x, s) => x + s.pop, 0);
  const missingNotes = INDICATORS
    .filter((ind) => ind.missingNote && (ind.value(a, total) === null || ind.value(b, total) === null))
    .map((ind) => ind.missingNote);
  out.innerHTML = `
  <div class="table-wrap"><table class="data-table cmp-table">
    <thead><tr><th>Indicator</th><th>${esc(a.name)}</th><th>${esc(b.name)}</th><th>Leads</th></tr></thead>
    <tbody>${INDICATORS.map((ind) => indicatorRow(ind, a, b, total)).join("")}</tbody>
  </table></div>
  <p class="muted">${esc(a.name)} is in the ${esc(a.zone)} zone; ${esc(b.name)} is in the ${esc(b.zone)} zone.</p>
  ${missingNotes.length ? `<p class="note">${missingNotes.map(esc).join(" ")}</p>` : ""}
  <p class="source">Population: National Population Commission, 2006 census. Poverty: NBS Living Standards Survey 2018-19. Unemployment: NBS Labour Force Survey 2023. Literacy: NBS/CBN/NCC Socio-Economic Survey 2009 (2008 figures).</p>`;
  const dl = container.querySelector("#compare-download");
  if (dl) dl.disabled = false;
}

// Renders the Compare page into its container and wires the controls.
// Called once per render by views.js; the picks live in ui so they survive
// a re-render of the page.
export function renderCompare(container, ui) {
  if (ui.compareA === undefined) ui.compareA = "Lagos";
  if (ui.compareB === undefined) ui.compareB = "Kano";
  container.innerHTML = `
  <div class="cmp-pickers">
    <label>First state
      <select id="cmp-a" aria-label="First state to compare">${stateOptions(ui.compareA)}</select>
    </label>
    <div class="cmp-actions">
      <button type="button" id="cmp-swap" class="btn btn-ghost" aria-label="Swap the two states">⇄ Swap</button>
      <button type="button" id="cmp-clear" class="btn btn-ghost">Clear</button>
    </div>
    <label>Second state
      <select id="cmp-b" aria-label="Second state to compare">${stateOptions(ui.compareB)}</select>
    </label>
  </div>
  <div id="compare-result" aria-live="polite"></div>
  <p><button type="button" id="compare-download" class="btn">Download this comparison (CSV)</button></p>`;

  const selA = container.querySelector("#cmp-a");
  const selB = container.querySelector("#cmp-b");
  selA.addEventListener("change", () => { ui.compareA = selA.value; draw(container, ui); });
  selB.addEventListener("change", () => { ui.compareB = selB.value; draw(container, ui); });
  container.querySelector("#cmp-swap").addEventListener("click", () => {
    const t = ui.compareA; ui.compareA = ui.compareB; ui.compareB = t;
    selA.value = ui.compareA; selB.value = ui.compareB;
    draw(container, ui);
  });
  container.querySelector("#cmp-clear").addEventListener("click", () => {
    ui.compareA = ""; ui.compareB = "";
    selA.value = ""; selB.value = "";
    draw(container, ui);
  });
  container.querySelector("#compare-download").addEventListener("click", () => {
    const a = STATES.find((s) => s.name === ui.compareA);
    const b = STATES.find((s) => s.name === ui.compareB);
    if (!a || !b) return;
    const total = STATES.reduce((x, s) => x + s.pop, 0);
    const rows = [["Indicator", a.name, b.name, "Source"]];
    for (const ind of INDICATORS) {
      const va = ind.value(a, total);
      const vb = ind.value(b, total);
      rows.push([
        `${ind.label} (${ind.detail})`,
        va === null ? "" : ind.format(va),
        vb === null ? "" : ind.format(vb),
        ind.source,
      ]);
    }
    const ok = downloadCsv(`naijastats-compare-${a.name}-vs-${b.name}.csv`.replace(/\s+/g, "-").toLowerCase(), rowsToCsv(rows));
    if (!ok) alert("The download was blocked by the browser. Allow downloads from this site and try again.");
  });
  draw(container, ui);
}
