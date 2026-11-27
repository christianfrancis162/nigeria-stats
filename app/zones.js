import { STATES, STATE_STATS } from "./data.js";
import { hbarList } from "./charts.js";
import { rowsToCsv, downloadCsv } from "./csv.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function fmtPop(n) {
  return n.toLocaleString("en-US");
}

const ZONES = ["North West", "North East", "North Central", "South West", "South South", "South East"];

function zoneStats(zone) {
  const states = STATES.filter((s) => s.zone === zone);
  const totalPop = states.reduce((a, s) => a + s.pop, 0);
  const meanOf = (key) => {
    const vals = states.map((s) => (STATE_STATS[s.name] || {})[key]).filter((v) => v !== null && v !== undefined);
    if (!vals.length) return null;
    return vals.reduce((a, v) => a + v, 0) / vals.length;
  };
  const counted = (key) => states.filter((s) => {
    const v = (STATE_STATS[s.name] || {})[key];
    return v !== null && v !== undefined;
  }).length;
  return {
    zone,
    states: states.length,
    population: totalPop,
    poverty: meanOf("poverty"),
    povertyCount: counted("poverty"),
    unemployment: meanOf("unemployment"),
    unemploymentCount: counted("unemployment"),
    literacy: meanOf("literacy"),
    literacyCount: counted("literacy"),
  };
}

function fmtMean(v, n, total, digits) {
  if (v === null) return "—";
  return v.toFixed(digits) + "%" + (n < total ? ` (${n} of ${total} states)` : "");
}

function leader(zones, key, lowerWins) {
  const have = zones.filter((z) => z[key] !== null);
  if (!have.length) return null;
  const best = have.reduce((a, b) => (lowerWins ? (b[key] < a[key] ? b : a) : (b[key] > a[key] ? b : a)));
  return best;
}

function zoneCard(z, totalPop, maxPop) {
  const share = ((z.population / totalPop) * 100).toFixed(1);
  return `<article class="zone-card">
    <h3>${esc(z.zone)}</h3>
    <p class="zone-pop"><strong>${fmtPop(z.population)}</strong> people · ${share}% of Nigeria · ${z.states} states</p>
    <dl class="glance">
      <div><dt>Poverty rate (mean of states)</dt><dd>${fmtMean(z.poverty, z.povertyCount, z.states, 1)}</dd></div>
      <div><dt>Unemployment (mean of states)</dt><dd>${fmtMean(z.unemployment, z.unemploymentCount, z.states, 1)}</dd></div>
      <div><dt>Adult literacy (mean of states)</dt><dd>${fmtMean(z.literacy, z.literacyCount, z.states, 1)}</dd></div>
    </dl>
    <p class="source">Population: 2006 census. Poverty: NBS Living Standards Survey 2018-19. Unemployment: NBS Labour Force Survey 2023. Literacy: NBS/CBN/NCC Socio-Economic Survey 2009 (2008 figures).</p>
  </article>`;
}

export function renderZones(container) {
  const zones = ZONES.map(zoneStats);
  const totalPop = STATES.reduce((a, s) => a + s.pop, 0);
  const maxPop = Math.max(...zones.map((z) => z.population));
  const biggest = leader(zones, "population", false);
  const poorest = leader(zones, "poverty", false);
  const leastPoor = leader(zones, "poverty", true);
  const mostLiterate = leader(zones, "literacy", false);

  container.innerHTML = `
  <section class="card">
    <h2>Population by zone</h2>
    <p class="muted">The 2006 census, added up by zone. The North West is the most populous zone — Kano, Kaduna and Katsina are three of the four largest states.</p>
    ${hbarList(zones.map((z) => ({ name: z.zone, value: z.population, valueText: (z.population / 1e6).toFixed(1) + "m" })), maxPop)}
    <p class="source">Source: National Population Commission, 2006 Population and Housing Census, final results (Federal Government Gazette, 2 February 2009).</p>
  </section>
  <section class="card">
    <h2>What stands out</h2>
    <ul class="notes-list">
      <li><strong>Largest zone:</strong> ${esc(biggest.zone)} — ${fmtPop(biggest.population)} people, ${((biggest.population / totalPop) * 100).toFixed(1)}% of Nigeria.</li>
      <li><strong>Highest poverty (mean of its states):</strong> ${esc(poorest.zone)} — ${poorest.poverty.toFixed(1)}%, against ${leastPoor.poverty.toFixed(1)}% in the ${esc(leastPoor.zone)}, the lowest.</li>
      <li><strong>Most literate (mean of its states):</strong> ${esc(mostLiterate.zone)} — ${mostLiterate.literacy.toFixed(1)}% of adults can read and write, in any language.</li>
      <li><strong>Read the means with care:</strong> they are simple averages of the states' published figures, not official zone figures — no official zone-level poverty, unemployment or literacy series exists. A state with no published figure is left out of its zone's mean, and the card says how many states counted.</li>
    </ul>
  </section>
  <section class="card">
    <h2>Every zone, in full</h2>
    <div class="zone-grid">${zones.map((z) => zoneCard(z, totalPop, maxPop)).join("")}</div>
    <p><button type="button" class="btn" id="zones-download">Download the zones table (CSV)</button></p>
    <p class="muted">The CSV holds each zone's population and share, and the mean poverty, unemployment and literacy rates of its states, with how many states each mean covers.</p>
  </section>`;

  container.querySelector("#zones-download").addEventListener("click", () => {
    const rows = [["Zone", "States", "Population (2006 census)", "Share of Nigeria (%)",
      "Poverty rate, mean of states (%)", "States counted (poverty)",
      "Unemployment rate, mean of states (%)", "States counted (unemployment)",
      "Adult literacy, mean of states (%)", "States counted (literacy)"]];
    for (const z of zones) {
      rows.push([
        z.zone, z.states, z.population, ((z.population / totalPop) * 100).toFixed(2),
        z.poverty === null ? "" : z.poverty.toFixed(2), z.povertyCount,
        z.unemployment === null ? "" : z.unemployment.toFixed(2), z.unemploymentCount,
        z.literacy === null ? "" : z.literacy.toFixed(2), z.literacyCount,
      ]);
    }
    const ok = downloadCsv("naijastats-zones.csv", rowsToCsv(rows));
    if (!ok) alert("The download was blocked by the browser. Allow downloads from this site and try again.");
  });
}
