// NaijaStats tools: an inflation calculator and a naira converter.
// Loaded only when the Tools page is shown (dynamic import from views.js),
// so they cost the first load nothing. Both tools compute live from the
// site's own sourced figures — the CPI inflation series and the CBN's
// official exchange rate — and show their working, not just an answer.
import { SERIES, FX_RATE } from "./data.js";

function fmtNGN(n) {
  return "₦" + Math.round(n).toLocaleString("en-US");
}

function fmtUSD(n) {
  return "$" + (n < 100
    ? n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : Math.round(n).toLocaleString("en-US"));
}

// Cumulative price factor between year Y and 2024: each year's annual
// average inflation compounds on the last. Rates are the NBS / World Bank
// CPI series already on this site (SERIES.inflation).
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

function wireInflation() {
  const amountEl = document.getElementById("cpi-amount");
  const yearEl = document.getElementById("cpi-year");
  const dirEl = document.getElementById("cpi-direction");
  const out = document.getElementById("cpi-result");
  if (!amountEl || !yearEl || !dirEl || !out) return;

  function calc() {
    const amount = Number(amountEl.value);
    const year = Number(yearEl.value);
    if (!amount || amount <= 0) {
      out.innerHTML = `<p class="muted">Enter an amount in naira to see what it was worth — or what it is worth now.</p>`;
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
  calc();
}

function wireFx() {
  const amountEl = document.getElementById("fx-amount");
  const dirEl = document.getElementById("fx-direction");
  const out = document.getElementById("fx-result");
  if (!amountEl || !dirEl || !out) return;
  const rate = FX_RATE.ngnPerUsd;

  function calc() {
    const amount = Number(amountEl.value);
    if (!amount || amount <= 0) {
      out.innerHTML = `<p class="muted">Enter an amount to convert it.</p>`;
      return;
    }
    if (dirEl.value === "ngn-usd") {
      out.innerHTML =
        `<p class="tool-answer">${fmtNGN(amount)} = <strong>${fmtUSD(amount / rate)}</strong></p>` +
        `<p class="muted">At ${fmtNGN(rate)} per US$1 — the official rate on ${FX_RATE.asOf}. The rate moves every trading day, so treat this as an estimate, not a quote.</p>` +
        `<p class="source">Source: ${FX_RATE.source}.</p>`;
    } else {
      out.innerHTML =
        `<p class="tool-answer">${fmtUSD(amount)} = <strong>${fmtNGN(amount * rate)}</strong></p>` +
        `<p class="muted">At ${fmtNGN(rate)} per US$1 — the official rate on ${FX_RATE.asOf}. The rate moves every trading day, so treat this as an estimate, not a quote.</p>` +
        `<p class="source">Source: ${FX_RATE.source}.</p>`;
    }
  }

  [amountEl, dirEl].forEach((el) => el.addEventListener("input", calc));
  calc();
}

// Wires both tools on the Tools page. Called once per render by views.js.
export function mountTools() {
  wireInflation();
  wireFx();
}
