import { SERIES, FX_RATE, POVERTY_LINE } from "./data.js";

function fmtNGN(n) {
  return "₦" + Math.round(n).toLocaleString("en-US");
}

function fmtUSD(n) {
  return "$" + (n < 100
    ? n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : Math.round(n).toLocaleString("en-US"));
}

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

function wirePoverty() {
  const incomeEl = document.getElementById("pov-income");
  const sizeEl = document.getElementById("pov-size");
  const out = document.getElementById("pov-result");
  if (!incomeEl || !sizeEl || !out) return;

  function calc() {
    const income = Number(incomeEl.value);
    const size = Number(sizeEl.value);
    if (!income || income <= 0 || !size || size <= 0) {
      out.innerHTML = `<p class="muted">Enter your household's monthly income and how many people it supports.</p>`;
      return;
    }
    const { factor } = cpiFactor(POVERTY_LINE.year);
    const lineYear = Math.round(POVERTY_LINE.perPersonPerYear * factor);
    const lineMonth = Math.round(lineYear / 12);
    const perPerson = income / size;
    const ratio = perPerson / lineMonth;
    const diff = Math.abs(perPerson - lineMonth);
    const verdict = perPerson >= lineMonth
      ? `<p class="tool-answer">${fmtNGN(perPerson)} per person a month is <strong>above</strong> the poverty line — ${((ratio - 1) * 100).toFixed(0)}% above it, or ${fmtNGN(diff)} more per person each month.</p>`
      : `<p class="tool-answer">${fmtNGN(perPerson)} per person a month is <strong>below</strong> the poverty line — ${((1 - ratio) * 100).toFixed(0)}% below it, or ${fmtNGN(diff)} less per person each month.</p>`;
    out.innerHTML = verdict +
      `<p class="muted">The line is ${fmtNGN(lineMonth)} per person per month in 2024 naira — the NBS line of ${fmtNGN(POVERTY_LINE.perPersonPerYear)} a year in ${POVERTY_LINE.year}, prices having risen ${((factor - 1) * 100).toFixed(0)}% between ${POVERTY_LINE.year} and 2024. Your household of ${size} ${size === 1 ? "person lives" : "people live"} on ${fmtNGN(income)} a month, or ${fmtNGN(perPerson)} per person.</p>` +
      `<p class="source">Source: ${POVERTY_LINE.source}. Line inflated with the NBS Consumer Price Index / World Bank (FP.CPI.TOTL.ZG), annual average inflation ${POVERTY_LINE.year + 1}–2024.</p>`;
  }

  [incomeEl, sizeEl].forEach((el) => el.addEventListener("input", calc));
  calc();
}

export function mountTools() {
  wireInflation();
  wireFx();
  wirePoverty();
}
