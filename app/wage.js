import { SERIES, FX_RATE } from "./data.js";
import { rowsToCsv, downloadCsv } from "./csv.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function fmtNGN(n) {
  return "₦" + Math.round(n).toLocaleString("en-US");
}

const WAGE_HISTORY = [
  { year: 1981, amount: 125, law: "National Minimum Wage Act 1981", usd: null },
  { year: 1991, amount: 250, law: "1991 review", usd: null },
  { year: 1998, amount: 3000, law: "1998 review", usd: null },
  { year: 2000, amount: 5500, law: "National Minimum Wage Act 2000", usd: null },
  { year: 2011, amount: 18000, law: "National Minimum Wage (Amendment) Act 2011", usd: null },
  { year: 2019, amount: 30000, law: "National Minimum Wage Act 2019", usd: "$98" },
  { year: 2024, amount: 70000, law: "National Minimum Wage (Amendment) Act 2024 — signed 29 July 2024", usd: "≈ $50" },
];

const WAGE_SOURCES = "National Minimum Wage Acts 1981, 2000, 2011, 2019 and 2024 (Amendment) Act 2024; BusinessDay timeline of the minimum wage; Tribune reporting of the 2024 Act. Dollar figures: 2019 at ₦306.08/US$1 (BusinessDay); 2024 at the CBN official rate ₦1,397/US$1, 25 November 2026.";

function cpiFactor(fromYear) {
  const s = SERIES.inflation;
  let factor = 1;
  const steps = [];
  for (let i = 0; i < s.years.length; i++) {
    const y = s.years[i];
    if (y > fromYear) {
      factor *= 1 + s.values[i] / 100;
      steps.push({ year: y, rate: s.values[i] });
    }
  }
  return { factor, steps };
}

function historyTable() {
  const rows = WAGE_HISTORY.map((w) =>
    `<tr><td><strong>${w.year}</strong></td><td class="num"><strong>${fmtNGN(w.amount)}</strong></td>` +
    `<td>${esc(w.law)}</td><td class="num">${w.usd ? esc(w.usd) : "—"}</td></tr>`).join("");
  return `<div class="table-wrap"><table class="data-table">
    <thead><tr><th>Year set</th><th>Monthly wage</th><th>Law</th><th>In US dollars</th></tr></thead>
    <tbody>${rows}</tbody></table></div>`;
}

export function renderWage(container) {
  const years = SERIES.inflation.years;

  container.innerHTML = `
  <section class="card">
    <h2>The wage, year by year</h2>
    <p class="muted">The national minimum wage has been raised seven times since 1981. The dollar column is filled only where a rate is verified — older years are left blank, never guessed.</p>
    ${historyTable()}
    <p class="source">Source: ${esc(WAGE_SOURCES)}</p>
    <p><button type="button" class="btn" id="wage-download">Download the wage history (CSV)</button></p>
  </section>
  <section class="card">
    <h2>What was it really worth?</h2>
    <p class="muted">Pick an amount and a year; the calculator compounds each year's inflation up to 2024 and shows its working — the same series as the <a href="#/tools">inflation calculator</a>. Or tap a minimum wage to see what it was worth in 2024 naira.</p>
    <div class="tool-form">
      <label>Amount <input id="wage-amount" type="number" min="1" step="any" value="30000" inputmode="decimal" aria-label="Amount in naira"> <span class="muted">naira</span></label>
      <label>From year
        <select id="wage-year" aria-label="From year">${years.map((y) => `<option value="${y}"${y === 2019 ? " selected" : ""}>${y}</option>`).join("")}</select>
      </label>
      <label>Show
        <select id="wage-direction" aria-label="Direction">
          <option value="to2024" selected>What it is worth in 2024</option>
          <option value="back">What 2024 money was worth then</option>
        </select>
      </label>
    </div>
    <p><button type="button" class="btn btn-ghost" data-wage-preset="18000" data-wage-year="2019">₦18,000 in 2019</button>
    <button type="button" class="btn btn-ghost" data-wage-preset="30000" data-wage-year="2019">₦30,000 in 2019</button>
    <button type="button" class="btn btn-ghost" data-wage-preset="70000" data-wage-year="2024">₦70,000 in 2024</button></p>
    <div id="wage-result" class="tool-result" aria-live="polite"></div>
  </section>
  <section class="card">
    <h2>The headline finding</h2>
    <ul class="notes-list">
      <li><strong>The 2024 wage buys less than the 2019 wage did.</strong> ₦30,000 in 2019 is worth about ₦78,400 in 2024 naira — prices rose 161% between 2019 and 2024 — while the new wage is ₦70,000. The 133% rise in the wage did not keep up with the 161% rise in prices.</li>
      <li><strong>The 2011 wage looks bigger than it was.</strong> ₦18,000 in 2019 is worth about ₦47,100 in 2024 naira. The wage more than tripled in nominal terms between 2011 and 2024, but in 2024 money the 2019 wage was worth more than the 2024 one.</li>
      <li><strong>In dollars it fell further.</strong> ₦30,000 was $98 in 2019 at ₦306 per dollar; ₦70,000 is about $50 at the official rate of ₦1,397 per dollar (25 November 2026). The naira's devaluation cut the wage's dollar value roughly in half even as its naira value more than doubled.</li>
      <li><strong>It is still the lowest among Africa's big economies.</strong> Even at ₦70,000, Nigeria's minimum wage is the lowest among the top ten African economies (SBM Intelligence, 2024).</li>
    </ul>
    <p class="source">Source: National Minimum Wage (Amendment) Act 2024; BusinessDay; SBM Intelligence 2024. The 2024-naira figures are computed live by the calculator above from the NBS Consumer Price Index / World Bank (FP.CPI.TOTL.ZG), annual average inflation 2020–2024.</p>
    <p><a class="btn btn-ghost" href="#/tools">Inflation calculator →</a> <a class="btn btn-ghost" href="#/economy">Economy →</a></p>
  </section>`;

  const amountEl = container.querySelector("#wage-amount");
  const yearEl = container.querySelector("#wage-year");
  const dirEl = container.querySelector("#wage-direction");
  const out = container.querySelector("#wage-result");

  function calc() {
    const amount = Number(amountEl.value);
    const year = Number(yearEl.value);
    if (!amount || amount <= 0) {
      out.innerHTML = `<p class="muted">Enter an amount in naira to see what it was worth — or what it is worth now.</p>`;
      return;
    }
    if (year >= 2024) {
      out.innerHTML =
        `<p class="tool-answer">${fmtNGN(amount)} in 2024 is <strong>${fmtNGN(amount)}</strong> in 2024 — the latest year the inflation series covers, so there is nothing to convert.</p>` +
        `<p class="muted">At the official rate of ${fmtNGN(FX_RATE.ngnPerUsd)} per US$1 (${FX_RATE.asOf}), that is about $${Math.round(amount / FX_RATE.ngnPerUsd).toLocaleString("en-US")}.</p>` +
        `<p class="source">Source: ${esc(FX_RATE.source)}.</p>`;
      return;
    }
    const { factor, steps } = cpiFactor(year);
    const working = steps.map((s) => `×${(1 + s.rate / 100).toFixed(3)} in ${s.year} (${s.rate}% inflation)`).join(" ");
    if (dirEl.value === "to2024") {
      const now = amount * factor;
      out.innerHTML =
        `<p class="tool-answer">${fmtNGN(amount)} in ${year} buys what <strong>${fmtNGN(now)}</strong> buys in 2024.</p>` +
        `<p class="muted">Prices rose ${((factor - 1) * 100).toFixed(0)}% between ${year} and 2024. Working: ${working}.</p>` +
        `<p class="source">Source: NBS Consumer Price Index / World Bank, World Development Indicators (FP.CPI.TOTL.ZG), annual average inflation ${year + 1}–2024.</p>`;
    } else {
      const then = amount / factor;
      out.innerHTML =
        `<p class="tool-answer">${fmtNGN(amount)} in 2024 buys what <strong>${fmtNGN(then)}</strong> bought in ${year}.</p>` +
        `<p class="muted">That is a ${((1 - 1 / factor) * 100).toFixed(0)}% loss of buying power since ${year}. Working: ${working}.</p>` +
        `<p class="source">Source: NBS Consumer Price Index / World Bank, World Development Indicators (FP.CPI.TOTL.ZG), annual average inflation ${year + 1}–2024.</p>`;
    }
  }

  [amountEl, yearEl, dirEl].forEach((el) => el.addEventListener("input", calc));
  container.querySelectorAll("[data-wage-preset]").forEach((b) => {
    b.addEventListener("click", () => {
      amountEl.value = b.getAttribute("data-wage-preset");
      yearEl.value = b.getAttribute("data-wage-year");
      calc();
    });
  });
  container.querySelector("#wage-download").addEventListener("click", () => {
    const rows = [["Year set", "Monthly wage (NGN)", "Law", "In US dollars"]];
    for (const w of WAGE_HISTORY) {
      rows.push([w.year, w.amount, w.law, w.usd || "—"]);
    }
    rows.push([]);
    rows.push(["Source", WAGE_SOURCES]);
    const ok = downloadCsv("naijastats-minimum-wage.csv", rowsToCsv(rows));
    if (!ok) alert("The download was blocked by the browser. Allow downloads from this site and try again.");
  });
  calc();
}
