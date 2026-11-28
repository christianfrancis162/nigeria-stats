import { STATES, STATE_STATS } from "./data.js";
import { ZONE_COLORS, renderMap } from "./map.js";
import { stateToCsv, downloadCsv } from "./csv.js";

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function fmtPop(n) {
  return n.toLocaleString("en-US");
}

const GEO = [
  ["Borno", "632,50 600,4 780,2 920,10 940,80 900,180 830,240 760,220 700,160 632,100"],
  ["Niger", "100,215 160,185 225,175 290,180 300,235 280,290 200,300 130,280 90,250"],
  ["Adamawa", "612,100 700,160 760,220 830,240 850,300 800,360 720,350 660,300 640,220"],
  ["Taraba", "540,290 620,285 700,310 740,360 700,410 620,405 550,370 535,330"],
  ["Bauchi", "440,160 520,150 580,165 600,210 560,250 490,255 450,215"],
  ["Kaduna", "290,180 350,165 410,160 440,200 420,250 350,260 300,235 285,205"],
  ["Plateau", "420,235 470,225 525,240 545,285 505,315 440,310 415,275"],
  ["Benue", "400,345 470,340 530,355 545,395 500,425 430,420 395,385"],
  ["Nasarawa", "372,290 420,285 470,295 490,330 450,350 400,345 375,315"],
  ["Kogi", "220,360 280,340 340,345 365,380 330,410 260,405 225,385"],
  ["Kwara", "130,280 200,300 230,320 220,360 170,375 120,350 110,310"],
  ["Sokoto", "100,15 260,10 275,55 240,95 150,100 105,60"],
  ["Katsina", "300,15 440,10 460,60 430,105 350,110 305,70"],
  ["Kano", "395,100 455,95 495,105 500,140 465,155 410,150 392,125"],
  ["Kebbi", "45,95 105,60 150,100 175,150 140,185 70,175 40,140"],
  ["Zamfara", "225,95 300,90 325,120 300,150 245,148 210,120"],
  ["Jigawa", "495,12 560,8 595,55 575,110 520,140 495,130 490,70"],
  ["Yobe", "520,55 560,8 600,4 665,40 690,95 650,130 545,120 520,90"],
  ["Oyo", "45,300 110,295 135,330 125,365 80,375 45,355"],
  ["Ondo", "150,380 185,380 205,365 230,390 225,425 180,435 155,415"],
  ["Edo", "205,365 230,390 245,420 235,455 200,460 190,420 195,385"],
  ["Cross River", "420,475 445,455 490,445 520,470 510,515 470,530 445,505"],
  ["Delta", "190,420 235,455 250,485 230,510 195,500 185,460"],
  ["Enugu", "330,410 375,405 395,425 385,450 345,450 330,430"],
  ["Anambra", "290,425 330,420 345,445 330,470 295,465 285,445"],
  ["Ebonyi", "385,450 395,425 430,430 445,455 420,475 390,468"],
  ["Abia", "330,505 345,480 380,470 405,490 395,520 355,525 335,515"],
  ["Imo", "290,460 330,458 345,480 330,505 295,500 285,478"],
  ["Rivers", "250,485 285,480 320,495 330,530 300,552 260,545 240,515"],
  ["Akwa Ibom", "320,495 360,490 395,505 390,540 350,550 330,530"],
  ["Bayelsa", "195,500 240,505 265,530 240,556 200,550 188,525"],
  ["Ogun", "0,390 45,355 80,375 75,410 40,430 5,415"],
  ["Lagos", "5,415 40,430 50,445 25,455 0,445"],
  ["Osun", "125,365 135,330 160,335 165,365 150,380 130,378"],
  ["Ekiti", "165,365 160,335 195,340 205,365 185,380 168,375"],
  ["FCT Abuja", "320,280 360,272 372,290 350,305 322,298"],
  ["Gombe", "600,165 660,160 685,195 660,225 615,220 595,190"],
];

const OUTLINE = "30,80 100,15 260,10 440,8 600,4 780,2 920,10 940,80 900,180 855,245 860,300 800,360 745,365 700,410 620,405 560,470 545,520 500,545 390,550 300,552 240,556 190,535 130,480 50,455 0,445 0,390 40,340 45,300 60,215 40,140";

const NAMES_ALPHA = GEO.map((g) => g[0]).sort();

function centroid(pts) {
  const p = pts.split(" ").map((q) => q.split(",").map(Number));
  let x = 0, y = 0;
  for (const q of p) { x += q[0]; y += q[1]; }
  return [Math.round(x / p.length), Math.round(y / p.length)];
}

function statRow(label, value, vs) {
  if (value === null || value === undefined)
    return `<div><dt>${label}</dt><dd>Not published</dd></div>`;
  return `<div><dt>${label}</dt><dd>${value}${vs ? ` <span class="muted">(${vs})</span>` : ""}</dd></div>`;
}

export function renderGeoMap(container, ui) {
  const total = STATES.reduce((a, s) => a + s.pop, 0);
  const ranked = [...STATES].sort((a, b) => b.pop - a.pop);
  const byName = new Map(STATES.map((s) => [s.name, s]));
  const selected = ui.selectedState && byName.has(ui.selectedState)
    ? byName.get(ui.selectedState)
    : ranked[0];
  const stats = STATE_STATS[selected.name] || {};
  const rank = ranked.findIndex((s) => s.name === selected.name) + 1;
  const share = ((selected.pop / total) * 100).toFixed(2);

  let label = "";
  const polys = GEO.map(([name, pts]) => {
    const s = byName.get(name);
    const on = s.name === selected.name;
    const [cx, cy] = centroid(pts);
    if (on) label = `<text x="${cx}" y="${cy}" class="geo-label" text-anchor="middle">${esc(name)}</text>`;
    return `<polygon points="${pts}" fill="${ZONE_COLORS[s.zone]}" ` +
      `class="geo-state${on ? " selected" : ""}" data-state="${esc(name)}" tabindex="0" role="button" ` +
      `aria-pressed="${on}" aria-label="${esc(name)}, ${esc(s.zone)}, population ${fmtPop(s.pop)} (2006 census)">` +
      `<title>${esc(name)} — ${esc(s.zone)}</title></polygon>`;
  }).join("");

  const legend = Object.entries(ZONE_COLORS).map(([zone, color]) =>
    `<li><span class="swatch" style="background:${color}"></span>${esc(zone)}</li>`).join("");

  container.innerHTML =
    `<div class="geo-map-wrap"><svg viewBox="0 0 960 560" role="group" aria-label="Geographic map of Nigeria's states" class="geo-map">` +
    `<polygon points="${OUTLINE}" class="geo-outline"/>${polys}${label}</svg></div>` +
    `<ul class="legend map-legend">${legend}</ul>` +
    `<p class="muted">Stylised map — state shapes are simplified and positions approximate, drawn from the states' real geography. Select a state to see its figures; the tile map below shows the same states in a grid.</p>` +
    `<div class="map-detail" aria-live="polite">` +
    `<h3>${esc(selected.name)} — capital ${esc(selected.capital)}</h3>` +
    `<dl class="glance">` +
    `<div><dt>Zone</dt><dd>${esc(selected.zone)}</dd></div>` +
    `<div><dt>Population (2006 census)</dt><dd>${fmtPop(selected.pop)}</dd></div>` +
    `<div><dt>Share of Nigeria</dt><dd>${share}% — ranked #${rank} of 37 areas</dd></div>` +
    statRow("Poverty rate", stats.poverty == null ? null : stats.poverty.toFixed(1) + "%", "2019 · national 40.1%") +
    statRow("Unemployment rate", stats.unemployment == null ? null : stats.unemployment.toFixed(1) + "%", "2023 · national 5.4%") +
    statRow("Adult literacy", stats.literacy == null ? null : stats.literacy.toFixed(1) + "%", "2008 · national 66.0%") +
    `</dl>` +
    `<p class="source">Sources: NPC 2006 census; NBS Living Standards Survey 2018-19 (poverty); NBS Labour Force Survey 2023 (unemployment); NBS/CBN/NCC Socio-Economic Survey 2009 (literacy, 2008). A figure that was not published for a state is left blank, never guessed.</p>` +
    `<p><button type="button" class="btn btn-ghost" id="geo-state-csv">Download this state's data (CSV)</button></p>` +
    `</div>`;

  function pick(name) {
    ui.selectedState = name;
    renderGeoMap(container, ui);
    const tileBox = document.getElementById("nigeria-map");
    if (tileBox) renderMap(tileBox, ui);
    const row = document.querySelector(`tr[data-state="${CSS.escape(name)}"]`);
    if (row) {
      document.querySelectorAll("tr.row-picked").forEach((r) => r.classList.remove("row-picked"));
      row.classList.add("row-picked");
    }
  }

  container.querySelector("#geo-state-csv").addEventListener("click", () => {
    const ok = downloadCsv(`naijastats-${selected.name}.csv`.replace(/\s+/g, "-").toLowerCase(), stateToCsv(selected.name));
    if (!ok) alert("The download was blocked by the browser. Allow downloads from this site and try again.");
  });

  container.querySelectorAll(".geo-state").forEach((el) => {
    el.addEventListener("click", () => pick(el.getAttribute("data-state")));
    el.addEventListener("keydown", (ev) => {
      const name = el.getAttribute("data-state");
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); pick(name); return; }
      if (ev.key !== "ArrowRight" && ev.key !== "ArrowLeft" && ev.key !== "ArrowDown" && ev.key !== "ArrowUp") return;
      ev.preventDefault();
      const i = NAMES_ALPHA.indexOf(name);
      const step = (ev.key === "ArrowRight" || ev.key === "ArrowDown") ? 1 : -1;
      const next = NAMES_ALPHA[(i + step + NAMES_ALPHA.length) % NAMES_ALPHA.length];
      pick(next);
      const again = container.querySelector(`.geo-state[data-state="${CSS.escape(next)}"]`);
      if (again) again.focus();
    });
  });
}
