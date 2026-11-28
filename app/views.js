import { META, SERIES, FACTS, AGE_STRUCTURE, STATES, STATE_STATS, SOURCES, NAV, DEBT, BUDGET_2024, WB } from "./data.js";
import { lineChart, barChart, donutChart, hbarList, multiLineChart, fmtValue, fmtNum } from "./charts.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function kpi(f) {
  return `<a class="kpi" href="#/${f.section}"><span class="kpi-value">${esc(f.value)}</span>` +
    `<span class="kpi-label">${esc(f.label)}</span><span class="kpi-detail">${esc(f.detail)}</span></a>`;
}

function chartCard(title, bodyHtml, source, note) {
  return `<section class="card chart-card"><h2>${esc(title)}</h2>${bodyHtml}` +
    `<p class="source">Source: ${esc(source)}</p>${note ? `<p class="note">${esc(note)}</p>` : ""}</section>`;
}

function sliceSeries(series, range) {
  if (range === "early") return { ...series, years: series.years.slice(0, 5), values: series.values.slice(0, 5) };
  if (range === "late") return { ...series, years: series.years.slice(5), values: series.values.slice(5) };
  return series;
}

function rangeButtons(current) {
  const mk = (r, label) => `<button type="button" data-action="range" data-range="${r}" class="${current === r ? "on" : ""}" aria-pressed="${current === r}">${label}</button>`;
  return `<div class="seg" role="group" aria-label="Year range">${mk("all", "2015–2024")}${mk("early", "2015–2019")}${mk("late", "2020–2024")}</div>`;
}

export function factCards(query) {
  const q = (query || "").trim().toLowerCase();
  const list = FACTS.filter((f) => !q || (f.label + " " + f.value + " " + f.detail).toLowerCase().includes(q));
  if (!list.length) return `<p class="empty">No figures match “${esc(query)}”. Try “GDP”, “population” or “inflation”.</p>`;
  return `<div class="fact-grid">${list.map(kpi).join("")}</div>`;
}

export function overview(ui) {
  const heroFacts = ["pop", "gdp", "inflation", "life"].map((id) => FACTS.find((f) => f.id === id));
  return `
  <section class="hero">
    <p class="eyebrow">Federal Republic of Nigeria · 36 states + FCT Abuja</p>
    <h1>Nigeria in numbers</h1>
    <p class="lede">The country's key statistics in one place — population, the economy, health and education — each figure with its source and year, updated ${esc(META.updated)}.</p>
    <div class="hero-kpis">${heroFacts.map(kpi).join("")}</div>
  </section>
  <section class="card">
    <h2>Find a figure</h2>
    <p class="muted">Search every headline figure on this site. Results update as you type.</p>
    <label class="search-label" for="fact-search">Search figures</label>
    <input id="fact-search" class="search" type="search" placeholder="Try “GDP”, “inflation”, “literacy”…" value="${esc(ui.factQuery || "")}" autocomplete="off">
    <div id="fact-results">${factCards(ui.factQuery)}</div>
  </section>
  <section class="card">
    <h2>Do more with the figures</h2>
    <p class="muted">Two things the tables alone cannot do: see where the people are, and put a naira figure from an earlier year into today's money. And five new pages: how Nigeria stands against its African peers and against the world, the year 2024 in ten numbers, what the minimum wage was really worth, and what the country owes.</p>
    <p><a class="btn" href="#/states">Map of all 36 states + FCT →</a> <a class="btn btn-ghost" href="#/tools">Inflation &amp; naira tools →</a></p>
    <p><a class="btn btn-ghost" href="#/rankings">Nigeria vs its African peers →</a> <a class="btn btn-ghost" href="#/zones">The six zones, compared →</a></p>
    <p><a class="btn btn-ghost" href="#/world">Nigeria in the world →</a> <a class="btn btn-ghost" href="#/year">2024 in figures →</a> <a class="btn btn-ghost" href="#/wage">Wage checker →</a> <a class="btn btn-ghost" href="#/budget">Budget &amp; debt →</a></p>
  </section>
  ${chartCard("Population, 2015–2024", rangeButtons(ui.range) + lineChart(sliceSeries(SERIES.population, ui.range)), SERIES.population.source)}
  ${chartCard("Real GDP growth, 2015–2024", barChart(SERIES.gdpGrowth), SERIES.gdpGrowth.source, "2020 is the COVID-19 recession year. The World Bank series and the NBS headline differ for 2020–2024 because the NBS rebased GDP in 2024; the chart shows the World Bank series as published.")}
  <section class="card">
    <h2>At a glance</h2>
    <dl class="glance">
      <div><dt>Capital</dt><dd>Abuja (Federal Capital Territory)</dd></div>
      <div><dt>Government</dt><dd>Federal republic — 36 states and the FCT</dd></div>
      <div><dt>Currency</dt><dd>Naira (NGN), floated June 2023</dd></div>
      <div><dt>Largest city</dt><dd>Lagos — Africa's largest city by population</dd></div>
      <div><dt>Last census</dt><dd>2006 (140.4 million people). No census has been held since.</dd></div>
      <div><dt>Main export</dt><dd>Crude oil — about 88% of merchandise export earnings</dd></div>
    </dl>
  </section>
  <section class="card">
    <h2>What changed lately</h2>
    <ul class="notes-list">
      <li><strong>GDP rebased (2024).</strong> The NBS rebased GDP to a 2019 base year, lifting the level of nominal GDP and changing the series before 2019. Figures on this site use the World Bank series as published after the rebasing.</li>
      <li><strong>CPI rebased (January 2025).</strong> The NBS moved the CPI base year to 2024 and updated the basket; headline inflation printed 24.5% in January 2025 on the new base, against a 2024 annual average of 33.2% on the old one.</li>
      <li><strong>Naira floated (June 2023).</strong> The Central Bank unified the exchange rate. Nominal GDP in US dollars fell sharply after the float even as real growth stayed positive.</li>
    </ul>
  </section>`;
}

export function populationPage(ui) {
  const top = [...STATES].sort((a, b) => b.pop - a.pop).slice(0, 6);
  const maxPop = top[0].pop;
  return `
  <section class="page-head"><h1>Population</h1><p class="lede">232.7 million people in 2024 — the largest population in Africa and the sixth largest in the world — still growing at about 2.1% a year.</p></section>
  <div class="hero-kpis">${["pop", "urban", "fertility"].map((id) => FACTS.find((f) => f.id === id)).map(kpi).join("")}
  <a class="kpi" href="#/population"><span class="kpi-value">2.08%</span><span class="kpi-label">Population growth</span><span class="kpi-detail">2024 · World Bank, World Development Indicators</span></a></div>
  ${chartCard("Population, 2015–2024", rangeButtons(ui.range) + lineChart(sliceSeries(SERIES.population, ui.range)), SERIES.population.source)}
  ${chartCard("Population growth, 2015–2024", barChart(SERIES.popGrowth, { color: "#149a6d" }), SERIES.popGrowth.source, "Growth is slowing gradually, from 2.5% in 2015 to 2.1% in 2024.")}
  <section class="card split">
    <div>
      <h2>Who lives here</h2>
      <p>Nigeria is young: about two in five Nigerians are under 15, and only about one in thirty is over 64. The median age is around 18.</p>
      <ul class="legend">${AGE_STRUCTURE.map((p) => `<li><span class="swatch" style="background:${p.color}"></span>${esc(p.label)} — <strong>${p.value.toFixed(1)}%</strong></li>`).join("")}</ul>
      <p class="source">Source: World Bank, World Development Indicators (SP.POP.0014.TO.ZS, SP.POP.65UP.TO.ZS), 2024.</p>
    </div>
    <div class="donut-wrap">${donutChart(AGE_STRUCTURE)}</div>
  </section>
  ${chartCard("Urban population, 2015–2024", lineChart(SERIES.urban, { color: "#c9a227" }), SERIES.urban.source, "About 63% of Nigerians lived in towns and cities in 2024, up from 55.7% in 2015.")}
  ${chartCard("Fertility rate, 2015–2024", lineChart(SERIES.fertility, { color: "#149a6d" }), SERIES.fertility.source, "Fertility has fallen from 5.5 births per woman in 2015 to 4.4 in 2024, still among the highest in the world.")}
  ${chartCard("Rural population, 2015–2024", lineChart(SERIES.ruralPop, { color: "#2a6f97" }), SERIES.ruralPop.source, "The rural share has fallen every year of the decade, from 44.3% in 2015 to 37.0% in 2024 — about 86 million people still live in rural areas.")}
  ${chartCard("Age dependency ratio, 2015–2024", lineChart(SERIES.ageDependency, { color: "#b3402a" }), SERIES.ageDependency.source, "In 2024 there were about 79 children and older people for every 100 people of working age, down from 90 in 2015 — the working-age share is growing as fertility falls.")}
  <section class="card">
    <h2>Largest states</h2>
    <p class="muted">2006 census, National Population Commission. Kano and Lagos each hold about 9 million people.</p>
    ${hbarList(top.map((s) => ({ name: s.name, value: s.pop, valueText: (s.pop / 1e6).toFixed(2) + "m" })), maxPop)}
    <p><a class="btn" href="#/states">See all 36 states + FCT →</a></p>
  </section>`;
}

export function economyPage(ui) {
  const mode = ui.gdpMode || "nominal";
  const gdpSeries = mode === "nominal" ? SERIES.gdpNominal : SERIES.gdpPerCapita;
  const toggle = `<div class="seg" role="group" aria-label="GDP measure">
    <button type="button" data-action="gdp-mode" data-mode="nominal" class="${mode === "nominal" ? "on" : ""}" aria-pressed="${mode === "nominal"}">Total GDP</button>
    <button type="button" data-action="gdp-mode" data-mode="percapita" class="${mode === "percapita" ? "on" : ""}" aria-pressed="${mode === "percapita"}">GDP per capita</button></div>`;
  return `
  <section class="page-head"><h1>Economy</h1><p class="lede">Africa's fourth-largest economy by nominal GDP in 2024 — $252.3 billion — after the naira float cut the dollar value of output, even as real growth ran at 4.1%.</p></section>
  <div class="hero-kpis">${["gdp", "gdp-ppp", "growth", "inflation", "unemp", "debt"].map((id) => FACTS.find((f) => f.id === id)).map(kpi).join("")}</div>
  ${chartCard(mode === "nominal" ? "GDP, nominal, 2015–2024" : "GDP per capita, 2015–2024", toggle + barChart(gdpSeries), gdpSeries.source, mode === "nominal" ? "The 2023–2024 fall is the naira float of June 2023, not a collapse in output: real GDP grew in both years. The 2024 rebasing also changed the series before 2019." : "GDP per capita fell to $1,084 in 2024 as the naira's devaluation cut the dollar value of output.")}
  ${chartCard("Real GDP growth, 2015–2024", barChart(SERIES.gdpGrowth), SERIES.gdpGrowth.source, "The 2020 bar is the COVID-19 recession. Growth has run between 3% and 4% in every year since.")}
  ${chartCard("GDP (PPP), 2015–2024", lineChart(SERIES.gdpPpp, { color: "#149a6d" }), SERIES.gdpPpp.source, "On a purchasing-power basis the economy is far larger — $2.12 trillion in 2024 — because local prices are much lower than in the United States.")}
  ${chartCard("GDP per capita (PPP), 2015–2024", lineChart(SERIES.gdpPerCapitaPpp, { color: "#0b6b4a" }), SERIES.gdpPerCapitaPpp.source, "Each Nigerian's share of output, adjusted for what money buys locally: $9,100 in 2024, up from $7,308 in 2015. The nominal figure is far lower — $1,084 — because the naira's market rate understates local buying power.")}
  ${chartCard("Personal remittances received, 2015–2024", barChart(SERIES.remittances, { color: "#2a6f97" }), SERIES.remittances.source, "Money sent home by Nigerians living abroad: $22.1 billion in 2024 — nearly a tenth of GDP, and more than the government spends on health. It fell to $17.2 billion in 2020, the COVID-19 year, then recovered.")}
  ${chartCard("Inflation, annual average, 2015–2024", lineChart(SERIES.inflation, { color: "#b3402a" }), SERIES.inflation.source, "Inflation climbed every year from 2021 to 2024, reaching 33.2% in 2024, driven by the naira float, fuel subsidy removal (May 2023) and food prices. The CPI was rebased in January 2025; headline inflation printed 24.5% that month on the new base.")}
  ${chartCard("Unemployment (ILO modelled estimate), 2015–2024", lineChart(SERIES.unemploymentIlo, { color: "#c9a227" }), SERIES.unemploymentIlo.source, "This is the ILO modelled series. The NBS's own labour force survey — a different measure, using a new methodology since 2023 — put unemployment at 5.3% in Q1 2024. The two should not be mixed.")}
  ${chartCard("Access to electricity — national, urban and rural, 2015–2024", multiLineChart([{ series: SERIES.electricityAccess, color: "#0b6b4a" }, { series: SERIES.elecAccessUrban, color: "#2a6f97" }, { series: SERIES.elecAccessRural, color: "#c9a227" }]), SERIES.electricityAccess.source, "The gap is the story: 85.5% of city dwellers had electricity in 2024, but only 23.5% of rural people. The rural series jumps around year to year — it is survey-based, and the World Bank revises it often — so read its level, not its wiggles.")}
  ${chartCard("Forest area, 2015–2024", lineChart(SERIES.forestArea, { color: "#0b6b4a" }), SERIES.forestArea.source, "Nigeria is losing forest steadily — about 1.3 percentage points of land area over the decade — to farming, logging and fuelwood cutting.")}
  <section class="card">
    <h2>Oil, debt and power</h2>
    <dl class="glance">
      <div><dt>Crude oil output</dt><dd>≈1.5 million barrels per day, 2024 average (OPEC secondary sources)</dd></div>
      <div><dt>Oil share of exports</dt><dd>About 88% of merchandise export earnings (NBS)</dd></div>
      <div><dt>Public debt</dt><dd>₦121.67 trillion at end of Q1 2024 (Debt Management Office) — <a href="#/budget">see the debt, year by year →</a></dd></div>
      <div><dt>Electricity use</dt><dd>140.6 kWh per person in 2024 (World Bank) — down from 173.8 kWh in 2015</dd></div>
      <div><dt>Poverty</dt><dd>40.1% of people below the national poverty line, 2018/19 (NBS); 133 million people multidimensionally poor, 2022 (NBS/UNDP)</dd></div>
    </dl>
  </section>`;
}

export function healthPage() {
  return `
  <section class="page-head"><h1>Health</h1><p class="lede">Life expectancy has risen every year since 2015, to 54.6 years in 2024 — but it remains among the lowest in the world, and child mortality is still very high.</p></section>
  <div class="hero-kpis">${["life", "u5m"].map((id) => FACTS.find((f) => f.id === id)).map(kpi).join("")}
  <a class="kpi" href="#/health"><span class="kpi-value">4.2%</span><span class="kpi-label">Health spending</span><span class="kpi-detail">% of GDP, 2023 · ${WB}</span></a>
  <a class="kpi" href="#/health"><span class="kpi-value">50.7%</span><span class="kpi-label">Births attended by skilled staff</span><span class="kpi-detail">2022 · ${WB}</span></a></div>
  ${chartCard("Life expectancy at birth, 2015–2024", lineChart(SERIES.lifeExpectancy), SERIES.lifeExpectancy.source, "Up 2.7 years since 2015. The global average is above 70 years.")}
  ${chartCard("Under-5 mortality, 2015–2024", barChart(SERIES.under5Mortality, { color: "#b3402a" }), SERIES.under5Mortality.source, "About 116 of every 1,000 children born die before their fifth birthday — one of the highest rates in the world. The fall over the decade is slow.")}
  ${chartCard("Health expenditure, 2015–2023", barChart(SERIES.healthSpend, { color: "#149a6d" }), SERIES.healthSpend.source, "Total health spending — government, private and donor — is about 4% of GDP, low by world standards. Most of it is paid out of pocket.")}
  ${chartCard("Access to clean fuels for cooking, 2015–2024", lineChart(SERIES.cleanCooking, { color: "#c9a227" }), SERIES.cleanCooking.source, "Only 28% of Nigerians cooked with clean fuels in 2024 — most still cook over firewood or charcoal, and the smoke is a major cause of respiratory illness, above all for women and children.")}
  <section class="card">
    <h2>What the numbers mean</h2>
    <ul class="notes-list">
      <li><strong>Fertility is falling but still high.</strong> 4.4 births per woman in 2024, down from 5.5 in 2015 — the main reason the population keeps growing fast.</li>
      <li><strong>Half of births lack skilled care.</strong> Only 50.7% of births in 2022 were attended by skilled health staff, a key driver of maternal and newborn deaths.</li>
      <li><strong>Malaria and infectious disease dominate.</strong> Nigeria carries about a quarter of the world's malaria burden (World Health Organization).</li>
    </ul>
  </section>`;
}

export function educationPage() {
  return `
  <section class="page-head"><h1>Education</h1><p class="lede">Adult literacy reached 70.4% in 2024, up from 58.2% in 2016 — but about 18.3 million children of primary-school age are still out of school.</p></section>
  <div class="hero-kpis">${["literacy", "oos", "internet"].map((id) => FACTS.find((f) => f.id === id)).map(kpi).join("")}</div>
  ${chartCard("Adult literacy rate (age 15+)", barChart({ label: "Adult literacy rate", unit: "%", years: SERIES.literacy.years, values: SERIES.literacy.values }, { color: "#0b6b4a" }), SERIES.literacy.source, "Only three survey years are published for Nigeria in this series: 2016, 2021 and 2024. The trend is up, but nearly three in ten adults still cannot read or write.")}
  ${chartCard("People using the internet, 2015–2024", lineChart(SERIES.internet, { color: "#149a6d" }), SERIES.internet.source, "Internet use has nearly doubled in a decade, to 41.2% in 2024 — the base on which digital learning and remote work grow.")}
  ${chartCard("Mobile cellular subscriptions, 2015–2024", lineChart(SERIES.mobileSubs, { color: "#2a6f97" }), SERIES.mobileSubs.source, "Subscriptions per 100 people peaked at 99.6 in 2022, then fell to 70.8 in 2024 after the NIN-SIM linkage clean-up disconnected unlinked lines — a count of active subscriptions, not of people with phones.")}
  <section class="card">
    <h2>Out of school</h2>
    <p>UNICEF estimated in 2022 that about 18.3 million Nigerian children of primary-school age were out of school — one of the largest out-of-school populations in the world. The north-east, affected by conflict, and the north-west account for most of them. Girls are more likely than boys to be out of school, and children from the poorest households most of all.</p>
    <p class="source">Source: UNICEF Nigeria, 2022.</p>
    <h2>What is missing here</h2>
    <p>No recent net enrolment rate for primary or secondary school is published for Nigeria in the World Development Indicators, so this page does not invent one. Enrolment figures come from the Federal Ministry of Education's annual school census and are published with a lag.</p>
  </section>`;
}

function stateRows(ui) {
  const total = STATES.reduce((a, s) => a + s.pop, 0);
  const q = (ui.stateQuery || "").trim().toLowerCase();
  let list = STATES.map((s, i) => ({ ...s, rank: i + 1, share: (s.pop / total) * 100 }));
  list = [...STATES].sort((a, b) => b.pop - a.pop).map((s, i) => ({ ...s, rank: i + 1, share: (s.pop / total) * 100 }));
  if (q) list = list.filter((s) => (s.name + " " + s.zone).toLowerCase().includes(q));
  const key = ui.stateSort || "pop";
  const dir = ui.stateDir || "desc";
  const cmp = {
    name: (a, b) => a.name.localeCompare(b.name),
    pop: (a, b) => a.pop - b.pop,
    zone: (a, b) => a.zone.localeCompare(b.zone) || b.pop - a.pop,
    share: (a, b) => a.share - b.share,
  }[key];
  list.sort((a, b) => (dir === "asc" ? cmp(a, b) : -cmp(a, b)));
  return list;
}

function stateRankingList(key, count, lowerWins) {
  const have = STATES
    .map((s) => ({ name: s.name, value: (STATE_STATS[s.name] || {})[key] }))
    .filter((r) => r.value !== null && r.value !== undefined);
  have.sort((a, b) => (lowerWins ? a.value - b.value : b.value - a.value));
  const top = have.slice(0, count);
  const max = Math.max(...top.map((r) => r.value));
  return hbarList(top.map((r) => ({ name: r.name, value: r.value, valueText: r.value.toFixed(1) + "%" })), max);
}

export function statesPage(ui) {
  const rows = stateRows(ui);
  const total = STATES.reduce((a, s) => a + s.pop, 0);
  const head = (key, label) => {
    const active = (ui.stateSort || "pop") === key;
    const arrow = active ? ((ui.stateDir || "desc") === "asc" ? " ↑" : " ↓") : "";
    return `<th><button type="button" data-action="sort-states" data-key="${key}" aria-sort="${active ? (ui.stateDir || "desc") : "none"}">${label}${arrow}</button></th>`;
  };
  return `
  <section class="page-head"><h1>States</h1><p class="lede">All 36 states and the Federal Capital Territory, by the 2006 census — the last census Nigeria has held. Click a column heading to sort; use the search to filter.</p></section>
  <section class="card">
    <h2>Nigeria on the map</h2>
    <p class="muted">A geographic map — every state where it sits in the country, coloured by its geopolitical zone. Select a state to see its figures, including its capital.</p>
    <div id="nigeria-geomap"><p class="muted">Loading the map…</p></div>
  </section>
  <section class="card">
    <h2>Nigeria, state by state</h2>
    <p class="muted">Tile map — each square is one state, placed where it sits in the country and coloured by its geopolitical zone. Select a square to see that state's figures.</p>
    <div id="nigeria-map"><p class="muted">Loading the map…</p></div>
  </section>
  <section class="card">
    <label class="search-label" for="state-search">Search states</label>
    <input id="state-search" class="search" type="search" placeholder="Try “Kano”, “South West”, “Rivers”…" value="${esc(ui.stateQuery || "")}" autocomplete="off">
    <p class="muted">${rows.length} of 37 areas shown · Census total ${total.toLocaleString("en-US")} people</p>
    <div class="table-wrap"><table class="data-table">
      <thead><tr><th>#</th>${head("name", "State")}${head("zone", "Zone")}${head("pop", "Population (2006)")}${head("share", "Share")}</tr></thead>
      <tbody>${rows.map((s) => `<tr data-state="${esc(s.name)}"><td>${s.rank}</td><td>${esc(s.name)}</td><td>${esc(s.zone)}</td><td class="num">${s.pop.toLocaleString("en-US")}</td><td class="num">${s.share.toFixed(2)}%</td></tr>`).join("")}</tbody>
    </table></div>
    <p class="source">Source: National Population Commission, 2006 Population and Housing Census, final results (Federal Government Gazette, 2 February 2009).</p>
    <p class="note">These figures are 19 years old. The National Bureau of Statistics publishes projected state populations, but the census remains the official count until a new census is held.</p>
    <p><button type="button" class="btn" data-action="download-states-csv">Download the states table (CSV)</button> <a class="btn btn-ghost" href="#/compare">Compare two states →</a></p>
    <p class="muted">The CSV holds all 37 areas with census population, share of Nigeria, poverty rate (2019), unemployment rate (2023) and adult literacy (2008). A figure that was not published for a state is left blank.</p>
  </section>
  <section class="card">
    <h2>State rankings</h2>
    <p class="muted">The best and worst five states on each state-level indicator. A state with no published figure is left out, never ranked on a number it does not have.</p>
    <div class="rank-lists">
      <div>
        <h3>Lowest poverty (2019)</h3>
        ${stateRankingList("poverty", 5, true)}
        <p class="source">NBS Living Standards Survey 2018-19. Borno has no figure.</p>
      </div>
      <div>
        <h3>Highest adult literacy (2008)</h3>
        ${stateRankingList("literacy", 5, false)}
        <p class="source">NBS/CBN/NCC Socio-Economic Survey 2009, in any language.</p>
      </div>
      <div>
        <h3>Lowest unemployment (2023)</h3>
        ${stateRankingList("unemployment", 5, true)}
        <p class="source">NBS Labour Force Survey 2023. Kogi and Osun have no figure.</p>
      </div>
    </div>
    <p><a class="btn btn-ghost" href="#/zones">See the six zones, compared →</a></p>
  </section>`;
}

export function toolsPage() {
  const years = SERIES.inflation.years.slice(0, -1);
  return `
  <section class="page-head"><h1>Tools</h1><p class="lede">Put the figures to work: what an amount from an earlier year is worth in 2024 naira, and what it converts to in dollars — both computed live from the sourced series on this site.</p></section>
  <section class="card">
    <h2>Inflation calculator</h2>
    <p class="muted">How much has the naira's buying power fallen? Enter an amount and a year; the calculator compounds each year's annual average inflation up to 2024 and shows its working.</p>
    <div class="tool-form">
      <label>Amount <input id="cpi-amount" type="number" min="1" step="any" value="100" inputmode="decimal" aria-label="Amount in naira"> <span class="muted">naira</span></label>
      <label>From year
        <select id="cpi-year" aria-label="From year">${years.map((y) => `<option value="${y}"${y === 2015 ? " selected" : ""}>${y}</option>`).join("")}</select>
      </label>
      <label>Show
        <select id="cpi-direction" aria-label="Direction">
          <option value="to2024" selected>What it is worth in 2024</option>
          <option value="back">What 2024 money was worth then</option>
        </select>
      </label>
    </div>
    <div id="cpi-result" class="tool-result" aria-live="polite"></div>
  </section>
  <section class="card">
    <h2>Naira converter</h2>
    <p class="muted">Convert between naira and US dollars at the Central Bank of Nigeria's official rate — ₦1,397 per US$1, the NFEM close on 25 November 2026. The rate moves every trading day, so treat the answer as an estimate.</p>
    <div class="tool-form">
      <label>Amount <input id="fx-amount" type="number" min="0" step="any" value="100000" inputmode="decimal" aria-label="Amount to convert"></label>
      <label>Convert
        <select id="fx-direction" aria-label="Conversion direction">
          <option value="ngn-usd" selected>Naira → US dollars</option>
          <option value="usd-ngn">US dollars → Naira</option>
        </select>
      </label>
    </div>
    <div id="fx-result" class="tool-result" aria-live="polite"></div>
  </section>
  <section class="card">
    <h2>Why these tools</h2>
    <p>The inflation calculator uses the same CPI series as the <a href="#/economy">Economy</a> page chart (NBS Consumer Price Index / World Bank, annual average inflation 2015–2024), so its answers agree with the charts. The converter uses the CBN's published official rate, dated on the page, rather than a rate with no date. Both show their working and their source with every answer.</p>
  </section>
  <section class="card">
    <h2>Poverty-line checker</h2>
    <p class="muted">Is your household above or below the national poverty line? The NBS line is ₦137,430 per person per year, set in 2019. The checker brings it up to 2024 naira with the inflation series above, then compares your household's monthly income, per person, against it.</p>
    <div class="tool-form">
      <label>Household income, per month <input id="pov-income" type="number" min="1" step="any" value="200000" inputmode="decimal" aria-label="Household monthly income in naira"> <span class="muted">naira</span></label>
      <label>People in the household
        <input id="pov-size" type="number" min="1" step="1" value="5" inputmode="numeric" aria-label="Number of people in the household">
      </label>
    </div>
    <div id="pov-result" class="tool-result" aria-live="polite"></div>
    <p class="muted">The line is a national average: the cost of living differs by state and between town and village, so treat the answer as a guide, not a verdict on one household. The official poverty rate — 40.1% of Nigerians below the line in 2018/19 — is on the <a href="#/economy">Economy</a> page.</p>
  </section>`;
}

function fmtNGN(n) {
  return "₦" + Math.round(n).toLocaleString("en-US");
}

function perPersonDebt(year) {
  const i = DEBT.years.indexOf(year);
  if (i < 0) return null;
  return (DEBT.values[i] * 1e12) / SERIES.population.values[SERIES.population.years.indexOf(year)];
}

function debtTable() {
  const rows = DEBT.years.map((y, i) => {
    const prev = i ? DEBT.values[i - 1] : null;
    const chg = prev === null ? "—" : "+" + (((DEBT.values[i] / prev) - 1) * 100).toFixed(1) + "%";
    return `<tr><td><strong>${y}</strong></td><td class="num"><strong>${DEBT.values[i].toFixed(2)}</strong></td><td class="num">${chg}</td><td class="num">${fmtNGN(perPersonDebt(y))}</td></tr>`;
  }).join("");
  return `<div class="table-wrap"><table class="data-table">
    <thead><tr><th>Year-end</th><th>Debt (₦ trillion)</th><th>Change</th><th>Debt per person</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

export function budgetPage() {
  const q1 = 121.67e12 / SERIES.population.values[SERIES.population.years.indexOf(2024)];
  return `
  <section class="page-head"><h1>Budget &amp; Debt</h1><p class="lede">What the country owes, and what the federal government planned to spend in 2024 — the debt stock nearly eight times its 2015 level, and almost a third of the budget borrowed.</p></section>
  ${chartCard("Total public debt, 2015–2023", lineChart(DEBT, { color: "#b3402a", format: (v) => "₦" + v.toFixed(0) + "tn" }), DEBT.source, "The 2023 jump is mostly the securitisation of Central Bank Ways and Means advances (₦22.7 trillion) — overdrafts to the government turned into bonds and added to the published debt stock, on top of fresh borrowing and the naira float lifting the naira value of dollar debt.")}
  <section class="card">
    <h2>The debt in a table</h2>
    ${debtTable()}
    <p class="source">Debt per person divides the year's debt by that year's population (${WB}, SP.POP.TOTL). The latest published figure is ₦121.67 trillion at the end of Q1 2024 (Debt Management Office) — about ${fmtNGN(q1)} per person.</p>
    <p><button type="button" class="btn" id="budget-download">Download the debt series (CSV)</button></p>
  </section>
  <section class="card">
    <h2>The 2024 budget</h2>
    <p class="muted">The 2024 Appropriation Act, signed in January 2024: what the federal government planned to spend, take in, and borrow.</p>
    <div class="hero-kpis">${["budget-total", "budget-revenue", "budget-deficit", "budget-debt"].map((id) => FACTS.find((f) => f.id === id)).map(kpi).join("")}</div>
    <ul class="notes-list">
      <li><strong>Nearly a third of the budget is borrowing.</strong> Spending of ₦28.78 trillion against revenue of ₦19.60 trillion leaves a ₦9.18 trillion gap, filled by borrowing — which is why the debt keeps rising.</li>
      <li><strong>Debt service eats the budget.</strong> ₦8.25 trillion — 29% of all spending — goes on interest and repayments before a naira is spent on roads, schools or hospitals.</li>
    </ul>
    <p class="source">Source: Budget Office of the Federation, 2024 Appropriation Act; Debt Management Office.</p>
  </section>
  <section class="card">
    <h2>What you owe</h2>
    <p class="muted">Pick a year and see what the public debt was worth per Nigerian then — and how many times over it has grown since 2015.</p>
    <div class="tool-form">
      <label>Year
        <select id="debt-year" aria-label="Year">${DEBT.years.map((y) => `<option value="${y}"${y === 2023 ? " selected" : ""}>${y}</option>`).join("")}</select>
      </label>
    </div>
    <div id="debt-result" class="tool-result" aria-live="polite"></div>
  </section>`;
}

function mountBudget() {
  const yearEl = document.getElementById("debt-year");
  const out = document.getElementById("debt-result");
  if (!yearEl || !out) return;
  function calc() {
    const y = Number(yearEl.value);
    const i = DEBT.years.indexOf(y);
    const pp = perPersonDebt(y);
    const mult = DEBT.values[i] / DEBT.values[0];
    const prev = i ? (((DEBT.values[i] / DEBT.values[i - 1]) - 1) * 100).toFixed(1) : null;
    out.innerHTML =
      `<p class="tool-answer">At the end of ${y}, public debt was <strong>${fmtNGN(pp)}</strong> for every Nigerian.</p>` +
      `<p class="muted">The debt stock was ₦${DEBT.values[i].toFixed(2)} trillion — ${mult.toFixed(1)}× the ₦12.60 trillion of 2015` +
      (prev === null ? "." : `, and ${prev}% higher than the year before.`) + `</p>` +
      `<p class="source">Source: ${esc(DEBT.source)} Population: ${WB} (SP.POP.TOTL), ${y}.</p>`;
  }
  yearEl.addEventListener("input", calc);
  document.getElementById("budget-download").addEventListener("click", () => {
    import("./csv.js").then(({ rowsToCsv, downloadCsv }) => {
      const rows = [["Year-end", "Total public debt (NGN trillion)", "Change vs previous year (%)", "Debt per person (NGN)"]];
      DEBT.years.forEach((y, i) => {
        const prev = i ? (((DEBT.values[i] / DEBT.values[i - 1]) - 1) * 100).toFixed(1) : "";
        rows.push([y, DEBT.values[i].toFixed(2), prev, Math.round(perPersonDebt(y))]);
      });
      rows.push([]);
      rows.push(["Source", DEBT.source]);
      const ok = downloadCsv("naijastats-public-debt.csv", rowsToCsv(rows));
      if (!ok) alert("The download was blocked by the browser. Allow downloads from this site and try again.");
    });
  });
  calc();
}

export async function enhance(path, ui) {
  if (path === "/states") {
    const box = document.getElementById("nigeria-map");
    if (box) {
      const { renderMap } = await import("./map.js");
      renderMap(box, ui);
    }
    const geo = document.getElementById("nigeria-geomap");
    if (geo) {
      const { renderGeoMap } = await import("./geomap.js");
      renderGeoMap(geo, ui);
    }
  } else if (path === "/budget") {
    mountBudget();
  } else if (path === "/tools") {
    const { mountTools } = await import("./tools.js");
    mountTools();
  } else if (path === "/compare") {
    const box = document.getElementById("compare-app");
    if (box) {
      const { renderCompare } = await import("./compare.js");
      renderCompare(box, ui);
    }
  } else if (path === "/explorer") {
    const box = document.getElementById("explorer-app");
    if (box) {
      const { renderExplorer } = await import("./explorer.js");
      renderExplorer(box);
    }
  } else if (path === "/rankings") {
    const box = document.getElementById("rankings-app");
    if (box) {
      const { renderRankings } = await import("./rankings.js");
      renderRankings(box);
    }
  } else if (path === "/world") {
    const box = document.getElementById("world-app");
    if (box) {
      const { renderWorld } = await import("./world.js");
      renderWorld(box);
    }
  } else if (path === "/year") {
    const box = document.getElementById("year-app");
    if (box) {
      const { renderYear } = await import("./year.js");
      renderYear(box);
    }
  } else if (path === "/wage") {
    const box = document.getElementById("wage-app");
    if (box) {
      const { renderWage } = await import("./wage.js");
      renderWage(box);
    }
  } else if (path === "/zones") {
    const box = document.getElementById("zones-app");
    if (box) {
      const { renderZones } = await import("./zones.js");
      renderZones(box);
    }
  }
}

export function comparePage() {
  return `
  <section class="page-head"><h1>Compare states</h1><p class="lede">Pick any two states and see them side by side — population, poverty, unemployment and literacy, each with its source and year. “Leads” means the better figure: more people or higher literacy is more; a lower poverty or unemployment rate is better.</p></section>
  <section class="card">
    <h2>Two states, head to head</h2>
    <p class="muted">Lagos and Kano — the two largest states — are loaded first. Change either pick, swap them, or clear them and start again.</p>
    <div id="compare-app"><p class="muted">Loading the comparison…</p></div>
  </section>
  <section class="card">
    <h2>What the figures are</h2>
    <ul class="notes-list">
      <li><strong>Population</strong> is the 2006 census (National Population Commission) — the last census Nigeria has held, so it is the latest official state count.</li>
      <li><strong>Poverty rate</strong> is the NBS Nigeria Living Standards Survey 2018-19. Borno has no figure: the NBS excluded it because its sample was not representative of the whole state.</li>
      <li><strong>Unemployment rate</strong> is the NBS Nigeria Labour Force Survey Annual Report 2023. Kogi and Osun have no figure: they were not in the published state chart.</li>
      <li><strong>Adult literacy</strong> is the NBS/CBN/NCC Socio-Economic Survey 2009 (2008 figures), in any language — reading and writing in English or a Nigerian language.</li>
    </ul>
    <p><a class="btn btn-ghost" href="#/states">All 36 states + FCT →</a> <a class="btn btn-ghost" href="#/explorer">Every indicator in the data →</a></p>
  </section>`;
}

export function worldPage() {
  return `
  <section class="page-head"><h1>Nigeria in the World</h1><p class="lede">Nigeria against the world and against Sub-Saharan Africa on ten measures, all for 2024. Every ratio on this page is computed from the figures in the table.</p></section>
  <div id="world-app"><p class="muted">Loading the comparison…</p></div>`;
}

export function yearPage() {
  return `
  <section class="page-head"><h1>2024 in Figures</h1><p class="lede">The year in ten numbers: the naira float rewrote the dollar figures, inflation hit a decade high, the minimum wage more than doubled — and real growth ran at its fastest since 2022. Every number is a verified 2024 figure, with its source.</p></section>
  <div id="year-app"><p class="muted">Loading the year in review…</p></div>`;
}

export function wagePage() {
  return `
  <section class="page-head"><h1>Wage Checker</h1><p class="lede">The national minimum wage since 1981, and what each rate was really worth. The calculator converts any amount from 2015 to 2024 with the site's own inflation series — so you can see what the old wages would buy today.</p></section>
  <div id="wage-app"><p class="muted">Loading the wage checker…</p></div>`;
}

export function rankingsPage() {
  return `
  <section class="page-head"><h1>Nigeria in the world</h1><p class="lede">Nigeria against six African peers — Ethiopia, Egypt, South Africa, Kenya, Algeria and Ghana — on population, GDP, income per person and life expectancy, all for 2024. Every rank on this page is computed from the figures in the table.</p></section>
  <div id="rankings-app"><p class="muted">Loading the comparison…</p></div>`;
}

export function zonesPage() {
  return `
  <section class="page-head"><h1>The six zones</h1><p class="lede">Nigeria's six geopolitical zones, each built from its states' own figures — census populations added up, and the state poverty, unemployment and literacy rates averaged. No official zone-level series exists, so the page says exactly how each zone figure was made.</p></section>
  <div id="zones-app"><p class="muted">Loading the zones…</p></div>`;
}

export function explorerPage() {
  return `
  <section class="page-head"><h1>Data Explorer</h1><p class="lede">Every indicator in the dataset, one row per year — searchable, filterable by category and year, sortable by column, and downloadable as a CSV file with exactly the rows you see.</p></section>
  <section class="card">
    <h2>All the data, in one table</h2>
    <p class="muted">National series from the World Bank, the NBS and the other named sources, plus the site's headline figures. Click a column heading to sort by it; click again to reverse.</p>
    <div id="explorer-app"><p class="muted">Loading the data…</p></div>
  </section>
  <section class="card">
    <h2>Take the data with you</h2>
    <p>The CSV download holds exactly the rows shown above, after your search and filters — indicator, category, year, value, unit and source on every row. Use it in a spreadsheet, a classroom or your own analysis; the source column says where each figure came from.</p>
    <p><a class="btn btn-ghost" href="#/sources">Sources &amp; methods →</a></p>
  </section>`;
}

export function sourcesPage() {
  return `
  <section class="page-head"><h1>Sources &amp; methods</h1><p class="lede">Every figure on this site names its source and year where it appears. This page lists the sources behind them and how the site was put together.</p></section>
  <section class="card">
    <h2>Sources</h2>
    ${SOURCES.map((s) => `<article class="source-item"><h3>${esc(s.name)}</h3><p>${esc(s.what)}</p><p class="muted">Covers: ${esc(s.covers)}</p></article>`).join("")}
  </section>
  <section class="card">
    <h2>Methods &amp; notes</h2>
    <ul class="notes-list">
      <li>World Bank figures are the World Development Indicators series as published in the WDI API and fetched on 26 November 2026. Where a series was revised after first publication, the latest published value is used.</li>
      <li>Nominal GDP in US dollars moves with the naira exchange rate. The June 2023 float cut the dollar value of GDP sharply; real (inflation-adjusted) growth stayed positive, so the fall in the dollar figures is a currency effect, not a fall in output.</li>
      <li>Unemployment is shown two ways on purpose: the ILO modelled estimate (a series, for the chart) and the NBS labour force survey figure (the official headline, 5.3% in Q1 2024). They use different methods and should not be mixed.</li>
      <li>State populations are the 2006 census final results. No census has been held since, so they are the latest official state counts.</li>
      <li>This site works entirely offline: every figure, chart and page is in its own files. Nothing is fetched from the network while you browse it.</li>
    </ul>
  </section>`;
}

export const ROUTES = {
  "/": overview,
  "/population": populationPage,
  "/economy": economyPage,
  "/budget": budgetPage,
  "/health": healthPage,
  "/education": educationPage,
  "/states": statesPage,
  "/zones": zonesPage,
  "/compare": comparePage,
  "/rankings": rankingsPage,
  "/world": worldPage,
  "/year": yearPage,
  "/wage": wagePage,
  "/explorer": explorerPage,
  "/tools": toolsPage,
  "/sources": sourcesPage,
};

export { NAV };
