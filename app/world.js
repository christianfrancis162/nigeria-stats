import { rowsToCsv, downloadCsv } from "./csv.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const WORLD = [
  {
    place: "Nigeria",
    population: 232679478, gdpPerCapita: 1084.16, lifeExpectancy: 54.63,
    internet: 41.21, electricity: 62.5, fertility: 4.38, growth: 4.07,
    urban: 62.98, under5: 115.6, literacy: 70.41,
  },
  {
    place: "World",
    population: 8140897523, gdpPerCapita: 13717.09, lifeExpectancy: 73.48,
    internet: 71.2, electricity: 91.93, fertility: 2.19, growth: 2.9,
    urban: 57.57, under5: 37.4, literacy: 87.74,
  },
  {
    place: "Sub-Saharan Africa",
    population: 1289936286, gdpPerCapita: 1542.66, lifeExpectancy: 62.8,
    internet: 33.6, electricity: 55.11, fertility: 4.26, growth: 3.62,
    urban: 44.15, under5: 71.2, literacy: 68.69,
  },
];

const WORLD_SOURCES = "World Bank, World Development Indicators — population SP.POP.TOTL, GDP per capita NY.GDP.PCAP.CD, life expectancy SP.DYN.LE00.IN, internet users IT.NET.USER.ZS, access to electricity EG.ELC.ACCS.ZS, fertility SP.DYN.TFRT.IN, GDP growth NY.GDP.MKTP.KD.ZG, urban population SP.URB.TOTL.IN.ZS, under-5 mortality SH.DYN.MORT, adult literacy SE.ADT.LITR.ZS; all 2024, fetched 27 November 2026.";

function fmtPop(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "bn";
  return (n / 1e6).toFixed(1) + "m";
}

const INDICATORS = [
  { key: "population", label: "Population", detail: "2024", value: (r) => r.population, format: (v) => v.toLocaleString("en-US"), barText: (v) => fmtPop(v) },
  { key: "gdpPerCapita", label: "GDP per capita", detail: "2024", value: (r) => r.gdpPerCapita, format: (v) => "$" + v.toLocaleString("en-US", { maximumFractionDigits: 0 }), barText: (v) => "$" + Math.round(v).toLocaleString("en-US") },
  { key: "lifeExpectancy", label: "Life expectancy", detail: "2024", value: (r) => r.lifeExpectancy, format: (v) => v.toFixed(1) + " years", barText: (v) => v.toFixed(1) + " yrs" },
  { key: "internet", label: "Internet users", detail: "% of population, 2024", value: (r) => r.internet, format: (v) => v.toFixed(1) + "%", barText: (v) => v.toFixed(1) + "%" },
  { key: "electricity", label: "Access to electricity", detail: "% of population, 2024", value: (r) => r.electricity, format: (v) => v.toFixed(1) + "%", barText: (v) => v.toFixed(1) + "%" },
  { key: "fertility", label: "Fertility rate", detail: "births per woman, 2024", value: (r) => r.fertility, format: (v) => v.toFixed(2), barText: (v) => v.toFixed(2), lowerIsBetter: true },
  { key: "growth", label: "GDP growth", detail: "% per year, 2024", value: (r) => r.growth, format: (v) => v.toFixed(2) + "%", barText: (v) => v.toFixed(2) + "%" },
  { key: "urban", label: "Urban population", detail: "% of population, 2024", value: (r) => r.urban, format: (v) => v.toFixed(1) + "%", barText: (v) => v.toFixed(1) + "%" },
  { key: "under5", label: "Under-5 mortality", detail: "deaths per 1,000 births, 2024", value: (r) => r.under5, format: (v) => v.toFixed(1), barText: (v) => v.toFixed(1), lowerIsBetter: true },
  { key: "literacy", label: "Adult literacy", detail: "% of adults, 2024", value: (r) => r.literacy, format: (v) => v.toFixed(1) + "%", barText: (v) => v.toFixed(1) + "%" },
];

function nigeria() {
  return WORLD.find((r) => r.place === "Nigeria");
}

function world() {
  return WORLD.find((r) => r.place === "World");
}

function africa() {
  return WORLD.find((r) => r.place === "Sub-Saharan Africa");
}

function summaryCards() {
  const ng = nigeria();
  const w = world();
  const a = africa();
  const cards = [
    {
      value: ((ng.population / w.population) * 100).toFixed(1) + "%",
      label: "Share of the world's people",
      detail: `${fmtPop(ng.population)} of ${fmtPop(w.population)} — and ${(ng.population / a.population * 100).toFixed(0)}% of Sub-Saharan Africa`,
    },
    {
      value: ((ng.gdpPerCapita / w.gdpPerCapita) * 100).toFixed(1) + "%",
      label: "GDP per capita vs the world",
      detail: `$${Math.round(ng.gdpPerCapita).toLocaleString("en-US")} against a world average of $${Math.round(w.gdpPerCapita).toLocaleString("en-US")}`,
    },
    {
      value: (w.lifeExpectancy - ng.lifeExpectancy).toFixed(1) + " yrs",
      label: "Life expectancy gap to the world",
      detail: `${ng.lifeExpectancy.toFixed(1)} years in Nigeria, ${w.lifeExpectancy.toFixed(1)} worldwide — and ${a.lifeExpectancy.toFixed(1)} across Sub-Saharan Africa`,
    },
    {
      value: (ng.under5 / w.under5).toFixed(1) + "×",
      label: "Child deaths vs the world",
      detail: `${ng.under5.toFixed(1)} of every 1,000 children die before five, against ${w.under5.toFixed(1)} worldwide and ${a.under5.toFixed(1)} in Sub-Saharan Africa`,
    },
    {
      value: "+" + (ng.growth - w.growth).toFixed(2) + " pts",
      label: "Growth above the world",
      detail: `Real GDP grew ${ng.growth.toFixed(2)}% in 2024, against ${w.growth.toFixed(2)}% worldwide and ${a.growth.toFixed(2)}% in Sub-Saharan Africa`,
    },
    {
      value: (ng.internet - a.internet).toFixed(1) + " pts",
      label: "Internet use above Africa",
      detail: `${ng.internet.toFixed(1)}% of Nigerians are online — below the world (${w.internet.toFixed(1)}%) but above Sub-Saharan Africa (${a.internet.toFixed(1)}%)`,
    },
  ];
  return cards.map((c) =>
    `<div class="kpi"><span class="kpi-value">${esc(c.value)}</span>` +
    `<span class="kpi-label">${esc(c.label)}</span><span class="kpi-detail">${esc(c.detail)}</span></div>`).join("");
}

function barsFor(ind) {
  const sorted = [...WORLD].sort((a, b) => ind.value(b) - ind.value(a));
  const max = ind.value(sorted[0]);
  return sorted.map((r) => {
    const v = ind.value(r);
    const pct = ((v / max) * 100).toFixed(1);
    const isNg = r.place === "Nigeria";
    return `<div class="hbar-row rank-row${isNg ? " rank-row--ng" : ""}">` +
      `<span class="hbar-name">${esc(r.place)}${isNg ? " ★" : ""}</span>` +
      `<span class="hbar-track"><span class="hbar-fill" style="width:${pct}%"></span></span>` +
      `<span class="hbar-val">${esc(ind.barText(v))}</span></div>`;
  }).join("");
}

function tableHtml() {
  const head = `<tr><th>Measure</th><th>Nigeria ★</th><th>World</th><th>Sub-Saharan Africa</th><th>Nigeria vs world</th></tr>`;
  const rows = INDICATORS.map((ind) => {
    const ng = ind.value(nigeria());
    const w = ind.value(world());
    const a = ind.value(africa());
    const ratio = ng / w;
    const vs = ind.key === "fertility" || ind.key === "under5"
      ? `${ratio.toFixed(1)}× the world average`
      : ratio >= 1
        ? `${((ratio - 1) * 100).toFixed(0)}% above the world`
        : `${((1 - ratio) * 100).toFixed(0)}% below the world`;
    return `<tr><td><strong>${esc(ind.label)}</strong><br><span class="muted">${esc(ind.detail)}</span></td>` +
      `<td class="num"><strong>${esc(ind.format(ng))}</strong></td>` +
      `<td class="num">${esc(ind.format(w))}</td>` +
      `<td class="num">${esc(ind.format(a))}</td>` +
      `<td>${esc(vs)}</td></tr>`;
  }).join("");
  return `<div class="table-wrap"><table class="data-table"><thead>${head}</thead><tbody>${rows}</tbody></table></div>`;
}

export function renderWorld(container) {
  let picked = "gdpPerCapita";

  container.innerHTML = `
  <div class="fact-grid">${summaryCards()}</div>
  <section class="card">
    <h2>Compare one measure</h2>
    <p class="muted">Pick a measure to see Nigeria, the world and Sub-Saharan Africa on it, longest bar first. Nigeria's row is highlighted and marked ★.</p>
    <div class="seg" role="group" aria-label="Measure to compare" id="world-picker">
      ${INDICATORS.map((ind) => `<button type="button" data-ind="${ind.key}" class="${ind.key === picked ? "on" : ""}" aria-pressed="${ind.key === picked}">${esc(ind.label)}</button>`).join("")}
    </div>
    <div id="world-bars" aria-live="polite"></div>
  </section>
  <section class="card">
    <h2>All ten measures, side by side</h2>
    <p class="muted">Every figure is for 2024, from the World Bank's World Development Indicators. "Nigeria vs world" is computed from the two figures in the row.</p>
    ${tableHtml()}
    <p class="source">Source: ${esc(WORLD_SOURCES)}</p>
    <p><button type="button" class="btn" id="world-download">Download the comparison (CSV)</button></p>
  </section>
  <section class="card">
    <h2>Reading the table</h2>
    <ul class="notes-list">
      <li><strong>Nigeria is 2.9% of humanity</strong> — 232.7 million people, and 18% of everyone in Sub-Saharan Africa. It is the sixth-largest country in the world by population.</li>
      <li><strong>But only 7.9% of the world's income per person</strong> — $1,084 against a $13,717 world average. Even against Sub-Saharan Africa ($1,543) it is below average: the naira float cut the dollar value of output in 2023–2024, while in purchasing-power terms Nigeria is $9,100 per person (see the <a href="#/economy">Economy</a> page).</li>
      <li><strong>The health gap is the widest one.</strong> Life expectancy is 18.9 years below the world average, and 115.6 of every 1,000 children die before five — 3.1 times the world rate and well above the Sub-Saharan African rate of 71.2. See the <a href="#/health">Health</a> page for why.</li>
      <li><strong>Growth is the bright spot.</strong> Real GDP grew 4.07% in 2024 — faster than the world (2.9%) and faster than Sub-Saharan Africa (3.62%). Nigeria is also more urban than the world average: 63.0% live in towns and cities, against 57.6% worldwide.</li>
      <li><strong>Connectivity sits between the two benchmarks.</strong> 41.2% of Nigerians use the internet — above Sub-Saharan Africa (33.6%) but far below the world (71.2%). Electricity access, 62.5%, is the same shape: above the region, below the world.</li>
    </ul>
    <p><a class="btn btn-ghost" href="#/rankings">Nigeria vs its African peers →</a> <a class="btn btn-ghost" href="#/year">2024 in figures →</a></p>
  </section>`;

  const barsBox = container.querySelector("#world-bars");
  const picker = container.querySelector("#world-picker");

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
  container.querySelector("#world-download").addEventListener("click", () => {
    const rows = [["Measure", "Nigeria (2024)", "World (2024)", "Sub-Saharan Africa (2024)", "Nigeria vs world"]];
    for (const ind of INDICATORS) {
      const ng = ind.value(nigeria());
      const w = ind.value(world());
      const a = ind.value(africa());
      rows.push([`${ind.label} (${ind.detail})`, ind.format(ng), ind.format(w), ind.format(a), (ng / w).toFixed(2) + "×"]);
    }
    rows.push([]);
    rows.push(["Source", WORLD_SOURCES]);
    const ok = downloadCsv("naijastats-world.csv", rowsToCsv(rows));
    if (!ok) alert("The download was blocked by the browser. Allow downloads from this site and try again.");
  });
  drawBars();
}
