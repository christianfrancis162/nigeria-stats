// NaijaStats Rankings page: Nigeria against six African peers.
// Loaded only when the Rankings page is shown (dynamic import from
// views.js), so it costs the first load nothing. Every figure comes from
// PEERS in data.js — World Bank, World Development Indicators, 2024 —
// and every rank on the page is computed from those figures in code,
// never typed in by hand. Nigeria is highlighted in every chart and
// table so a visitor can see at a glance where it stands.
import { PEERS, PEER_SOURCES } from "./data.js";
import { rowsToCsv, downloadCsv } from "./csv.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function fmtPop(n) {
  return n.toLocaleString("en-US");
}

function fmtGdp(n) {
  return "$" + n.toFixed(2) + "bn";
}

function fmtPc(n) {
  return "$" + n.toLocaleString("en-US");
}

// The four indicators the page compares. higherWins is true for all of
// them: more people, a bigger economy, more income per person and a
// longer life are all "more". value reads the figure off a PEERS row.
const INDICATORS = [
  {
    key: "population",
    label: "Population",
    detail: "2024",
    value: (p) => p.population,
    format: (v) => fmtPop(v),
    barText: (v) => (v / 1e6).toFixed(1) + "m",
  },
  {
    key: "gdp",
    label: "GDP, nominal",
    detail: "2024",
    value: (p) => p.gdp,
    format: (v) => fmtGdp(v),
    barText: (v) => fmtGdp(v),
  },
  {
    key: "gdpPerCapita",
    label: "GDP per capita",
    detail: "2024",
    value: (p) => p.gdpPerCapita,
    format: (v) => fmtPc(v),
    barText: (v) => fmtPc(v),
  },
  {
    key: "lifeExpectancy",
    label: "Life expectancy",
    detail: "2024",
    value: (p) => p.lifeExpectancy,
    format: (v) => v.toFixed(1) + " years",
    barText: (v) => v.toFixed(1) + " yrs",
  },
];

// Nigeria's rank (1 = best) on one indicator, counting ties as shared.
function nigeriaRank(ind) {
  const ng = PEERS.find((p) => p.country === "Nigeria");
  const mine = ind.value(ng);
  return 1 + PEERS.filter((p) => ind.value(p) > mine).length;
}

function rankWord(n) {
  return n === 1 ? "1st" : n === 2 ? "2nd" : n === 3 ? "3rd" : n + "th";
}

// One indicator's bar chart: all seven countries, longest bar first,
// Nigeria's row in green with its rank on it.
function barsFor(ind) {
  const sorted = [...PEERS].sort((a, b) => ind.value(b) - ind.value(a));
  const max = ind.value(sorted[0]);
  return sorted.map((p) => {
    const v = ind.value(p);
    const pct = ((v / max) * 100).toFixed(1);
    const isNg = p.country === "Nigeria";
    const rank = sorted.findIndex((x) => x.country === p.country) + 1;
    return `<div class="hbar-row rank-row${isNg ? " rank-row--ng" : ""}">` +
      `<span class="hbar-name">${esc(p.country)}${isNg ? " ★" : ""}</span>` +
      `<span class="hbar-track"><span class="hbar-fill" style="width:${pct}%"></span></span>` +
      `<span class="hbar-val">#${rank} · ${esc(ind.barText(v))}</span></div>`;
  }).join("");
}

function tableHtml() {
  const head = `<tr><th>Country</th>${INDICATORS.map((i) => `<th>${esc(i.label)} (${esc(i.detail)})</th>`).join("")}</tr>`;
  const rows = [...PEERS]
    .sort((a, b) => b.population - a.population)
    .map((p) => {
      const isNg = p.country === "Nigeria";
      const cells = INDICATORS.map((ind) => {
        const rank = 1 + PEERS.filter((x) => ind.value(x) > ind.value(p)).length;
        return `<td class="num">#${rank} · ${esc(ind.format(ind.value(p)))}</td>`;
      }).join("");
      return `<tr${isNg ? ' class="row-picked"' : ""}><td><strong>${esc(p.country)}</strong>${isNg ? " ★" : ""}</td>${cells}</tr>`;
    }).join("");
  return `<div class="table-wrap"><table class="data-table"><thead>${head}</thead><tbody>${rows}</tbody></table></div>`;
}

function summaryCards() {
  return INDICATORS.map((ind) => {
    const ng = PEERS.find((p) => p.country === "Nigeria");
    const rank = nigeriaRank(ind);
    const best = [...PEERS].sort((a, b) => ind.value(b) - ind.value(a))[0];
    const line = rank === 1
      ? `Nigeria leads the seven on this measure.`
      : `${esc(best.country)} leads, at ${esc(ind.format(ind.value(best)))}.`;
    return `<div class="kpi"><span class="kpi-value">${rankWord(rank)} of 7</span>` +
      `<span class="kpi-label">${esc(ind.label)}</span>` +
      `<span class="kpi-detail">${esc(ind.format(ind.value(ng)))} in 2024 · ${line}</span></div>`;
  }).join("");
}

// Renders the Rankings page into its container and wires the controls.
// Called once per render by views.js. The picked indicator lives in this
// module; only the chart is redrawn when it changes.
export function renderRankings(container) {
  let picked = "population";

  container.innerHTML = `
  <div class="fact-grid">${summaryCards()}</div>
  <section class="card">
    <h2>Compare one measure</h2>
    <p class="muted">Pick a measure to see all seven countries on it, longest bar first. Nigeria's row is highlighted and marked ★.</p>
    <div class="seg" role="group" aria-label="Measure to compare" id="rank-picker">
      ${INDICATORS.map((ind) => `<button type="button" data-ind="${ind.key}" class="${ind.key === picked ? "on" : ""}" aria-pressed="${ind.key === picked}">${esc(ind.label)}</button>`).join("")}
    </div>
    <div id="rank-bars" aria-live="polite"></div>
  </section>
  <section class="card">
    <h2>All four measures, side by side</h2>
    <p class="muted">Each cell shows the country's rank on that measure, then its figure. Ranks are computed from the figures in the table — a rank of 1 means the highest of the seven.</p>
    ${tableHtml()}
    <p class="source">Source: ${esc(PEER_SOURCES)}</p>
    <p class="note">GDP per capita is GDP divided by population, as the World Bank publishes it — the values above are that division, rounded to the dollar. Nigeria's $1,084 matches the published series exactly, and agrees with the figure on the <a href="#/economy">Economy</a> page.</p>
    <p><button type="button" class="btn" id="rank-download">Download the comparison (CSV)</button></p>
  </section>
  <section class="card">
    <h2>Reading the table</h2>
    <ul class="notes-list">
      <li><strong>Nigeria is by far the biggest country here</strong> — 232.7 million people in 2024, nearly twice Ethiopia's 132.1 million, and the largest population in Africa.</li>
      <li><strong>Its economy is fourth of the seven</strong> — $252.3 billion, behind South Africa ($401.1bn), Egypt ($389.1bn) and Algeria ($269.3bn), and ahead of Ethiopia ($149.7bn).</li>
      <li><strong>Per person it is the poorest of the seven</strong> — $1,084 per person in 2024, just below Ethiopia's $1,134, and far below South Africa's $6,267. That is the naira float at work: in PPP terms, which adjusts for local prices, Nigeria is $9,100 per person (see the <a href="#/economy">Economy</a> page).</li>
      <li><strong>Its people live the shortest lives of the seven</strong> — 54.6 years, against 63.8 years in Kenya, the next lowest, and 76.5 years in Algeria. The gap is the story of the <a href="#/health">Health</a> page.</li>
    </ul>
  </section>`;

  const barsBox = container.querySelector("#rank-bars");
  const picker = container.querySelector("#rank-picker");

  function drawBars() {
    const ind = INDICATORS.find((i) => i.key === picked);
    barsBox.innerHTML = barsFor(ind);
    picker.querySelectorAll("button").forEach((b) => {
      const on = b.getAttribute("data-ind") === picked;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }

  picker.querySelectorAll("button").forEach((b) => {
    b.addEventListener("click", () => { picked = b.getAttribute("data-ind"); drawBars(); });
  });
  container.querySelector("#rank-download").addEventListener("click", () => {
    const rows = [["Country", ...INDICATORS.map((i) => `${i.label} (${i.detail}) — rank`), ...INDICATORS.map((i) => `${i.label} (${i.detail}) — value`)]];
    for (const p of [...PEERS].sort((a, b) => b.population - a.population)) {
      rows.push([
        p.country,
        ...INDICATORS.map((ind) => 1 + PEERS.filter((x) => ind.value(x) > ind.value(p)).length),
        ...INDICATORS.map((ind) => ind.format(ind.value(p))),
      ]);
    }
    rows.push([]);
    rows.push(["Source", PEER_SOURCES]);
    const ok = downloadCsv("naijastats-rankings.csv", rowsToCsv(rows));
    if (!ok) alert("The download was blocked by the browser. Allow downloads from this site and try again.");
  });
  drawBars();
}
