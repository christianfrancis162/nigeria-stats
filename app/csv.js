
import { STATES, STATE_STATS, SERIES } from "./data.js";

export function csvEscape(value) {
  if (value === null || value === undefined) return "";
  const s = String(value);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export function rowsToCsv(rows) {
  return rows.map((row) => row.map(csvEscape).join(",")).join("\r\n") + "\r\n";
}

export function downloadCsv(filename, csvText) {
  try {
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch (e) {
    return false;
  }
}

export function explorerRowsToCsv(rows) {
  const header = ["Indicator", "Category", "Year", "Value", "Unit", "Source"];
  const body = rows.map((r) => [r.indicator, r.category, r.year, r.value, r.unit, r.source]);
  return rowsToCsv([header, ...body]);
}

export function statesTableToCsv() {
  const total = STATES.reduce((a, s) => a + s.pop, 0);
  const header = [
    "State", "Zone", "Population (2006 census)", "Share of Nigeria (%)",
    "Poverty rate 2019 (%)", "Unemployment rate 2023 (%)", "Adult literacy 2008 (%)",
  ];
  const body = [...STATES]
    .sort((a, b) => b.pop - a.pop)
    .map((s) => {
      const st = STATE_STATS[s.name] || {};
      return [
        s.name, s.zone, s.pop, ((s.pop / total) * 100).toFixed(2),
        st.poverty ?? "", st.unemployment ?? "", st.literacy ?? "",
      ];
    });
  return rowsToCsv([header, ...body]);
}

export function stateToCsv(stateName) {
  const s = STATES.find((x) => x.name === stateName);
  if (!s) return "";
  const total = STATES.reduce((a, x) => a + x.pop, 0);
  const st = STATE_STATS[s.name] || {};
  const rows = [
    ["Indicator", "Value", "Year", "Source"],
    ["Population", s.pop, "2006", "National Population Commission, 2006 Population and Housing Census"],
    ["Share of Nigeria", ((s.pop / total) * 100).toFixed(2) + "%", "2006", "National Population Commission, 2006 Population and Housing Census"],
    ["Poverty rate", st.poverty === null || st.poverty === undefined ? "Not surveyed" : st.poverty + "%", "2019", "NBS, Nigeria Living Standards Survey 2018-19"],
    ["Unemployment rate", st.unemployment === null || st.unemployment === undefined ? "Not in published chart" : st.unemployment + "%", "2023", "NBS, Nigeria Labour Force Survey Annual Report 2023"],
    ["Adult literacy (any language)", st.literacy === null || st.literacy === undefined ? "Not published" : st.literacy + "%", "2008", "NBS/CBN/NCC Socio-Economic Survey on Nigeria 2009, Table 3.39"],
  ];
  return rowsToCsv(rows);
}

export function seriesToCsv() {
  const header = ["Indicator", "Year", "Value", "Unit", "Source"];
  const body = [];
  for (const key of Object.keys(SERIES)) {
    const s = SERIES[key];
    s.years.forEach((y, i) => body.push([s.label, y, s.values[i], s.unit, s.source]));
  }
  return rowsToCsv([header, ...body]);
}
