// NaijaStats chart builders. Every chart is plain inline SVG drawn from the
// site's own data — no chart library, no network, nothing to load.

export function fmtNum(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(1).replace(/\.0$/, "") + "bn";
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "m";
  if (n >= 1e3) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "k";
  return String(n);
}

export function fmtValue(n, unit) {
  if (unit === "people") return fmtNum(n);
  if (unit === "US$ billion" || unit === "US$ billion (PPP)") return "$" + n.toFixed(1) + "bn";
  if (unit === "US$") return "$" + Math.round(n).toLocaleString("en-US");
  if (unit === "US$ (PPP)") return "$" + Math.round(n).toLocaleString("en-US");
  if (unit === "dependants per 100 working-age people") return (Math.round(n * 10) / 10) + " /100";
  if (unit === "% per year" || unit === "% of population" || unit === "%" || unit === "% of labour force" || unit === "% of GDP" || unit === "% of land area")
    return (Math.round(n * 10) / 10) + "%";
  if (unit === "per 100 people") return (Math.round(n * 10) / 10) + " /100";
  if (unit === "years") return (Math.round(n * 10) / 10) + " yrs";
  if (unit === "deaths per 1,000 live births") return String(Math.round(n * 10) / 10);
  if (unit === "kWh per person") return Math.round(n) + " kWh";
  if (unit === "births per woman") return (Math.round(n * 100) / 100).toFixed(2);
  return String(n);
}

function niceTicks(min, max, count) {
  if (min === max) { min -= 1; max += 1; }
  const span = max - min;
  const raw = span / (count - 1);
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const norm = raw / mag;
  const step = norm < 1.5 ? mag : norm < 3.5 ? 2 * mag : norm < 7.5 ? 5 * mag : 10 * mag;
  const lo = Math.floor(min / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks = [];
  for (let v = lo; v <= hi + step * 0.5; v += step) ticks.push(v);
  return { lo, hi, ticks };
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// A line chart. series = { years, values }. Options: { height, color, format }.
export function lineChart(series, opts) {
  const o = Object.assign({ height: 260, color: "#0b6b4a", format: null }, opts || {});
  const W = 720, H = o.height, padL = 64, padR = 16, padT = 18, padB = 34;
  const vals = series.values;
  let min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
  const pad = (max - min) * 0.12 || 1;
  min -= pad; max += pad;
  const t = niceTicks(min, max, 5);
  const x = (i) => padL + (i * (W - padL - padR)) / (vals.length - 1);
  const y = (v) => padT + ((t.hi - v) / (t.hi - t.lo)) * (H - padT - padB);
  const f = o.format || ((v) => fmtValue(v, series.unit));
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(series.label)} chart" class="chart-svg">`;
  t.ticks.forEach((tv) => {
    s += `<line x1="${padL}" y1="${y(tv)}" x2="${W - padR}" y2="${y(tv)}" class="grid"/>`;
    s += `<text x="${padL - 8}" y="${y(tv) + 4}" class="tick" text-anchor="end">${esc(f(tv))}</text>`;
  });
  const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  s += `<polygon points="${padL},${y(t.lo)} ${pts} ${x(vals.length - 1).toFixed(1)},${y(t.lo)}" class="area" fill="${o.color}" fill-opacity="0.10"/>`;
  s += `<polyline points="${pts}" class="line" stroke="${o.color}"/>`;
  vals.forEach((v, i) => {
    s += `<circle cx="${x(i)}" cy="${y(v)}" r="3.5" class="dot" fill="${o.color}"/>`;
    if (i === 0 || i === vals.length - 1 || i % 3 === 0)
      s += `<text x="${x(i)}" y="${y(v) - 10}" class="vlabel" text-anchor="middle">${esc(f(v))}</text>`;
  });
  series.years.forEach((yr, i) => {
    if (i % 2 === 0 || i === series.years.length - 1)
      s += `<text x="${x(i)}" y="${H - 10}" class="tick" text-anchor="middle">${yr}</text>`;
  });
  s += "</svg>";
  return s;
}

// A vertical bar chart. series = { years, values }.
export function barChart(series, opts) {
  const o = Object.assign({ height: 260, color: "#0b6b4a", negColor: "#b3402a" }, opts || {});
  const W = 720, H = o.height, padL = 64, padR = 16, padT = 18, padB = 34;
  const vals = series.values;
  let min = Math.min(0, Math.min.apply(null, vals)), max = Math.max.apply(null, vals);
  const pad = (max - min) * 0.08 || 1;
  min -= pad; max += pad;
  const t = niceTicks(min, max, 5);
  const slot = (W - padL - padR) / vals.length;
  const bw = Math.min(46, slot * 0.62);
  const x = (i) => padL + i * slot + (slot - bw) / 2;
  const y = (v) => padT + ((t.hi - v) / (t.hi - t.lo)) * (H - padT - padB);
  const f = (v) => fmtValue(v, series.unit);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(series.label)} chart" class="chart-svg">`;
  t.ticks.forEach((tv) => {
    s += `<line x1="${padL}" y1="${y(tv)}" x2="${W - padR}" y2="${y(tv)}" class="grid"/>`;
    s += `<text x="${padL - 8}" y="${y(tv) + 4}" class="tick" text-anchor="end">${esc(f(tv))}</text>`;
  });
  s += `<line x1="${padL}" y1="${y(0)}" x2="${W - padR}" y2="${y(0)}" class="axis"/>`;
  vals.forEach((v, i) => {
    const top = Math.min(y(0), y(v)), h = Math.abs(y(v) - y(0));
    const col = v < 0 ? o.negColor : o.color;
    s += `<rect x="${x(i).toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(h, 1).toFixed(1)}" fill="${col}" rx="2"/>`;
    s += `<text x="${(x(i) + bw / 2).toFixed(1)}" y="${(v < 0 ? y(v) + 16 : top - 6).toFixed(1)}" class="vlabel" text-anchor="middle">${esc(f(v))}</text>`;
    s += `<text x="${(x(i) + bw / 2).toFixed(1)}" y="${H - 10}" class="tick" text-anchor="middle">${series.years[i]}</text>`;
  });
  s += "</svg>";
  return s;
}

// A line chart with several series on the same axes, each in its own
// colour, with a legend naming them. seriesList = [{ series, color }].
// All series share the same years. Used for the electricity-access split
// (national, urban, rural) on the Economy page.
export function multiLineChart(seriesList, opts) {
  const o = Object.assign({ height: 260 }, opts || {});
  const W = 720, H = o.height, padL = 64, padR = 16, padT = 18, padB = 52;
  const years = seriesList[0].series.years;
  const all = seriesList.flatMap((e) => e.series.values);
  let min = Math.min.apply(null, all), max = Math.max.apply(null, all);
  const pad = (max - min) * 0.12 || 1;
  min -= pad; max += pad;
  const t = niceTicks(min, max, 5);
  const x = (i) => padL + (i * (W - padL - padR)) / (years.length - 1);
  const y = (v) => padT + ((t.hi - v) / (t.hi - t.lo)) * (H - padT - padB);
  const f = (v, unit) => fmtValue(v, unit);
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Multiple series line chart" class="chart-svg">`;
  t.ticks.forEach((tv) => {
    s += `<line x1="${padL}" y1="${y(tv)}" x2="${W - padR}" y2="${y(tv)}" class="grid"/>`;
    s += `<text x="${padL - 8}" y="${y(tv) + 4}" class="tick" text-anchor="end">${esc(f(tv, seriesList[0].series.unit))}</text>`;
  });
  for (const entry of seriesList) {
    const vals = entry.series.values;
    const pts = vals.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
    s += `<polyline points="${pts}" class="line" stroke="${entry.color}"/>`;
    vals.forEach((v, i) => {
      s += `<circle cx="${x(i)}" cy="${y(v)}" r="3" class="dot" fill="${entry.color}"/>`;
    });
  }
  // The legend below the chart names each series in its colour; the
  // y-axis gives the values, so no end labels are drawn on the lines.
  years.forEach((yr, i) => {
    if (i % 2 === 0 || i === years.length - 1)
      s += `<text x="${x(i)}" y="${H - 28}" class="tick" text-anchor="middle">${yr}</text>`;
  });
  const legendY = H - 8;
  let lx = padL;
  for (const entry of seriesList) {
    s += `<rect x="${lx}" y="${legendY - 9}" width="12" height="12" rx="2" fill="${entry.color}"/>`;
    s += `<text x="${lx + 16}" y="${legendY + 2}" class="tick">${esc(entry.series.label)}</text>`;
    lx += 16 + entry.series.label.length * 6.8 + 22;
  }
  s += "</svg>";
  return s;
}

// A donut chart for a small set of labelled shares that add to ~100.
export function donutChart(parts, opts) {
  const o = Object.assign({ size: 240 }, opts || {});
  const cx = o.size / 2, cy = o.size / 2, r = o.size / 2 - 14, ir = r * 0.58;
  const total = parts.reduce((a, p) => a + p.value, 0);
  let a0 = -Math.PI / 2, s = "";
  parts.forEach((p) => {
    const a1 = a0 + (p.value / total) * Math.PI * 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const xi1 = cx + ir * Math.cos(a1), yi1 = cy + ir * Math.sin(a1);
    const xi0 = cx + ir * Math.cos(a0), yi0 = cy + ir * Math.sin(a0);
    s += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${ir} ${ir} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${p.color}"/>`;
    a0 = a1;
  });
  const mid = parts[1] || parts[0];
  s += `<text x="${cx}" y="${cy - 4}" class="donut-big" text-anchor="middle">${esc(mid.value.toFixed(1))}%</text>`;
  s += `<text x="${cx}" y="${cy + 18}" class="donut-small" text-anchor="middle">${esc(mid.label)}</text>`;
  return `<svg viewBox="0 0 ${o.size} ${o.size}" role="img" aria-label="Age structure donut chart" class="donut-svg">${s}</svg>`;
}

// A horizontal bar list (for top states): name, value, share bar.
export function hbarList(items, maxValue) {
  return items.map((it) => {
    const pct = (it.value / maxValue) * 100;
    return `<div class="hbar-row"><span class="hbar-name">${esc(it.name)}</span>` +
      `<span class="hbar-track"><span class="hbar-fill" style="width:${pct.toFixed(1)}%"></span></span>` +
      `<span class="hbar-val">${esc(it.valueText)}</span></div>`;
  }).join("");
}
