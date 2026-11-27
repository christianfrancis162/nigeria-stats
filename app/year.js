import { SERIES } from "./data.js";
import { barChart, multiLineChart } from "./charts.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const YEAR_FIGURES = [
  {
    value: "232.7m",
    label: "People",
    story: "Nigeria ended 2024 with 232.7 million people — the largest population in Africa and the sixth largest in the world. One in every 35 people on earth is Nigerian, and the population grew by about 4.8 million in the year alone.",
    source: "World Bank, World Development Indicators (SP.POP.TOTL), 2024",
  },
  {
    value: "$252.3bn",
    label: "GDP, nominal",
    story: "The economy's dollar value fell by almost half in one year — from $487.4 billion in 2023 to $252.3 billion — not because output shrank, but because the naira float cut the exchange rate. Real output grew 4.1% in the same year. Nigeria is now Africa's fourth-largest economy by this measure, behind South Africa, Egypt and Algeria.",
    source: "World Bank, World Development Indicators (NY.GDP.MKTP.CD), 2024",
  },
  {
    value: "4.1%",
    label: "Real GDP growth",
    story: "The fastest growth since 2022, and faster than the world (2.9%) and Sub-Saharan Africa (3.62%). Services did the heavy lifting: trade, telecoms and finance grew while oil output stayed near 1.5 million barrels a day.",
    source: "World Bank, World Development Indicators (NY.GDP.MKTP.KD.ZG), 2024",
  },
  {
    value: "33.2%",
    label: "Inflation, annual average",
    story: "The highest annual average inflation of the decade — prices rose by a third in a single year, driven by the naira float, the end of the fuel subsidy in May 2023 and food prices. The CPI was rebased in January 2025; headline inflation printed 24.5% that month on the new base.",
    source: "NBS Consumer Price Index / World Bank (FP.CPI.TOTL.ZG), 2024",
  },
  {
    value: "₦70,000",
    label: "Minimum wage a month",
    story: "The new national minimum wage, signed into law on 29 July 2024 — a 133% rise from ₦30,000. But prices had risen faster: ₦30,000 in 2019 buys what about ₦78,400 buys in 2024, so the new wage is worth less in real terms than the old one was when it was set. See the Wage Checker.",
    source: "National Minimum Wage (Amendment) Act 2024",
  },
  {
    value: "54.6 yrs",
    label: "Life expectancy",
    story: "Up 2.7 years since 2015 and rising every year of the decade — but still 18.9 years below the world average of 73.5, and the lowest of the seven African peers on this site. Child mortality fell too, to 115.6 per 1,000, still one of the highest rates in the world.",
    source: "World Bank, World Development Indicators (SP.DYN.LE00.IN), 2024",
  },
  {
    value: "25.9%",
    label: "Farming's share of GDP",
    story: "Agriculture, forestry and fishing produced a quarter of everything the economy made in 2024 — up from 20.6% in 2015. Farming employs far more Nigerians than its share of output suggests, which is why farm incomes matter so much to poverty.",
    source: "World Bank, World Development Indicators (NV.AGR.TOTL.ZS), 2024",
  },
  {
    value: "$22.1bn",
    label: "Money sent home",
    story: "Nigerians living abroad sent $22.1 billion home in 2024 — nearly a tenth of GDP, more than the government spends on health, and more than foreign investment brings in. It is one of the steadiest inflows the economy has.",
    source: "World Bank, World Development Indicators (BX.TRF.PWKR.CD.DT), 2024",
  },
  {
    value: "41.2%",
    label: "Nigerians online",
    story: "Two in five Nigerians used the internet in 2024 — nearly double the share of a decade ago, and above the Sub-Saharan African average of 33.6%. The base on which digital payments, remote work and online learning grow.",
    source: "World Bank, World Development Indicators (IT.NET.USER.ZS), 2024",
  },
  {
    value: "62.5%",
    label: "With electricity",
    story: "Nearly two in three Nigerians had access to electricity in 2024 — above the Sub-Saharan African average of 55.1%, but 29 points below the world. The gap inside the country is wider still: 85.5% in towns, 23.5% in villages.",
    source: "World Bank, World Development Indicators (EG.ELC.ACCS.ZS), 2024",
  },
];

function chartCard(title, bodyHtml, source, note) {
  return `<section class="card chart-card"><h2>${esc(title)}</h2>${bodyHtml}` +
    `<p class="source">Source: ${esc(source)}</p>${note ? `<p class="note">${esc(note)}</p>` : ""}</section>`;
}

export function renderYear(container) {
  container.innerHTML = `
  <div class="fact-grid">${YEAR_FIGURES.map((f) =>
    `<div class="kpi"><span class="kpi-value">${esc(f.value)}</span>` +
    `<span class="kpi-label">${esc(f.label)}</span><span class="kpi-detail">${esc(f.source)}</span></div>`).join("")}</div>
  <section class="card">
    <h2>The year in ten numbers</h2>
    <p class="muted">2024 was the year the naira float rewrote the dollar figures, inflation hit a decade high, and the minimum wage more than doubled — while real growth ran at its fastest since 2022. Each number below is a verified 2024 figure, with its source.</p>
  </section>
  ${YEAR_FIGURES.map((f) => `
  <section class="card">
    <h2>${esc(f.value)} — ${esc(f.label)}</h2>
    <p>${esc(f.story)}</p>
    <p class="source">Source: ${esc(f.source)}</p>
  </section>`).join("")}
  ${chartCard("Inflation, annual average, 2015–2024", barChart(SERIES.inflation, { color: "#b3402a" }), SERIES.inflation.source, "The 2024 bar — 33.2% — is the highest of the decade. The CPI was rebased in January 2025, so 2025 prints on a different base and is not on this chart.")}
  ${chartCard("What the economy is made of, 2015–2024", multiLineChart([{ series: SERIES.agriculture, color: "#0b6b4a" }, { series: SERIES.services, color: "#2a6f97" }, { series: SERIES.industry, color: "#c9a227" }]), SERIES.agriculture.source, "Services are just over half the economy, farming about a quarter and industry about a fifth. Farming's share rose through the decade as oil's fell.")}
  <section class="card">
    <h2>Where the numbers come from</h2>
    <p>Every figure on this page is a 2024 value from the World Bank's World Development Indicators, except the minimum wage, which is the National Minimum Wage (Amendment) Act 2024. The full list of sources, and how each figure was put together, is on the <a href="#/sources">Sources &amp; methods</a> page. The same figures appear on the <a href="#/economy">Economy</a>, <a href="#/population">Population</a> and <a href="#/health">Health</a> pages, so the numbers agree wherever you meet them.</p>
    <p><a class="btn btn-ghost" href="#/world">Nigeria in the world →</a> <a class="btn btn-ghost" href="#/wage">What the wage is really worth →</a></p>
  </section>`;
}
