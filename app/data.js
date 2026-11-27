// NaijaStats — Nigeria in Numbers.
// Every figure below was taken from a named public source in November 2026.
// Figures are shown with their source and year wherever they appear on the site.
// World Bank figures come from the World Development Indicators (WDI) API,
// fetched 26 November 2026. NBS = National Bureau of Statistics (Nigeria).
// NPC = National Population Commission. DMO = Debt Management Office.

export const META = {
  country: "Nigeria",
  capital: "Abuja",
  government: "Federal republic — 36 states and the Federal Capital Territory",
  currency: "Naira (NGN)",
  updated: "28 November 2026",
  note: "Latest full-year figures are for 2024 unless a figure names another year.",
};

// The naira–dollar rate the currency converter uses: the Central Bank of
// Nigeria's official (NFEM) close of ₦1,397 per US$1 on 25 November 2026
// (Tribune / Nairametrics reports of the CBN's published rate). The rate
// moves every trading day, so the converter labels its answers estimates.
export const FX_RATE = {
  ngnPerUsd: 1397,
  asOf: "25 November 2026",
  source: "Central Bank of Nigeria, Nigerian Foreign Exchange Market (NFEM) official close, 25 November 2026",
};

// Tile-map positions for the States page: each square is one state, placed
// in the column and row where it sits in the country (1 = west / north).
// Names must match STATES exactly; zones and populations come from there.
export const STATE_TILES = [
  { name: "Sokoto", col: 1, row: 1 },
  { name: "Katsina", col: 3, row: 1 },
  { name: "Jigawa", col: 5, row: 1 },
  { name: "Yobe", col: 6, row: 1 },
  { name: "Borno", col: 8, row: 1 },
  { name: "Kebbi", col: 1, row: 2 },
  { name: "Zamfara", col: 2, row: 2 },
  { name: "Kano", col: 4, row: 2 },
  { name: "Bauchi", col: 6, row: 2 },
  { name: "Gombe", col: 7, row: 2 },
  { name: "Adamawa", col: 8, row: 2 },
  { name: "Niger", col: 2, row: 3 },
  { name: "Kaduna", col: 4, row: 3 },
  { name: "Plateau", col: 5, row: 3 },
  { name: "Taraba", col: 8, row: 3 },
  { name: "Kwara", col: 2, row: 4 },
  { name: "FCT Abuja", col: 3, row: 4 },
  { name: "Nasarawa", col: 4, row: 4 },
  { name: "Benue", col: 6, row: 4 },
  { name: "Oyo", col: 2, row: 5 },
  { name: "Osun", col: 3, row: 5 },
  { name: "Ekiti", col: 4, row: 5 },
  { name: "Kogi", col: 5, row: 5 },
  { name: "Enugu", col: 7, row: 5 },
  { name: "Cross River", col: 8, row: 5 },
  { name: "Ogun", col: 2, row: 6 },
  { name: "Ondo", col: 4, row: 6 },
  { name: "Edo", col: 5, row: 6 },
  { name: "Anambra", col: 6, row: 6 },
  { name: "Ebonyi", col: 7, row: 6 },
  { name: "Lagos", col: 2, row: 7 },
  { name: "Delta", col: 5, row: 7 },
  { name: "Imo", col: 6, row: 7 },
  { name: "Abia", col: 7, row: 7 },
  { name: "Akwa Ibom", col: 8, row: 7 },
  { name: "Bayelsa", col: 5, row: 8 },
  { name: "Rivers", col: 7, row: 8 },
];

// Year series. Each series carries its unit, its source and the years it covers.
export const SERIES = {
  population: {
    label: "Population",
    unit: "people",
    source: "World Bank, World Development Indicators (SP.POP.TOTL), UN World Population Prospects 2024",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [190671878, 195443700, 200254579, 204938755, 209485641, 213996181, 218529286, 223150896, 227882945, 232679478],
  },
  popGrowth: {
    label: "Population growth",
    unit: "% per year",
    source: "World Bank, World Development Indicators (SP.POP.GROW)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [2.54, 2.47, 2.43, 2.31, 2.19, 2.13, 2.10, 2.09, 2.10, 2.08],
  },
  urban: {
    label: "Urban population",
    unit: "% of population",
    source: "World Bank, World Development Indicators (SP.URB.TOTL.IN.ZS)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [55.73, 56.54, 57.35, 58.16, 58.96, 59.77, 60.57, 61.37, 62.17, 62.98],
  },
  fertility: {
    label: "Fertility rate",
    unit: "births per woman",
    source: "World Bank, World Development Indicators (SP.DYN.TFRT.IN)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [5.5, 5.34, 5.18, 5.02, 4.86, 4.7, 4.64, 4.55, 4.48, 4.38],
  },
  gdpNominal: {
    label: "GDP, nominal",
    unit: "US$ billion",
    source: "World Bank, World Development Indicators (NY.GDP.MKTP.CD). Series rebased by the NBS in 2024 (base year 2019); figures before 2019 are on the older base and are not fully comparable.",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [493.03, 404.65, 375.75, 421.74, 668.22, 598.59, 609.15, 646.95, 487.39, 252.26],
  },
  gdpPpp: {
    label: "GDP, PPP",
    unit: "US$ billion (PPP)",
    source: "World Bank, World Development Indicators (NY.GDP.MKTP.PP.CD)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [1393.4, 1382.27, 1409.13, 1466.99, 1581.91, 1586.73, 1658.3, 1852.97, 1985.24, 2117.35],
  },
  gdpGrowth: {
    label: "GDP growth (real)",
    unit: "% per year",
    source: "World Bank, World Development Indicators (NY.GDP.MKTP.KD.ZG)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [2.65, -1.62, 0.81, 1.92, 2.21, -6.37, 1.11, 4.32, 3.32, 4.07],
  },
  gdpPerCapita: {
    label: "GDP per capita",
    unit: "US$",
    source: "World Bank, World Development Indicators (NY.GDP.PCAP.CD)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [2585.73, 2070.41, 1876.34, 2057.88, 3189.81, 2797.18, 2787.49, 2899.16, 2138.76, 1084.16],
  },
  inflation: {
    label: "Inflation, consumer prices (annual average)",
    unit: "% per year",
    source: "World Bank, World Development Indicators (FP.CPI.TOTL.ZG); NBS Consumer Price Index",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [9.01, 15.7, 16.5, 12.1, 11.4, 13.25, 16.95, 18.85, 24.66, 33.24],
  },
  unemploymentIlo: {
    label: "Unemployment (ILO modelled estimate)",
    unit: "% of labour force",
    source: "World Bank, World Development Indicators (SL.UEM.TOTL.ZS), ILO modelled estimate. The NBS labour force survey, a different measure, put unemployment at 5.3% in Q1 2024.",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [4.13, 4.5, 4.83, 5.07, 5.21, 5.71, 5.4, 3.83, 3.07, 3.05],
  },
  lifeExpectancy: {
    label: "Life expectancy at birth",
    unit: "years",
    source: "World Bank, World Development Indicators (SP.DYN.LE00.IN)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [51.94, 52.19, 52.4, 52.67, 53.01, 53.07, 53.46, 54.08, 54.46, 54.64],
  },
  under5Mortality: {
    label: "Under-5 mortality rate",
    unit: "deaths per 1,000 live births",
    source: "World Bank, World Development Indicators (SH.DYN.MORT), UN Inter-agency Group for Child Mortality Estimation",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [117.8, 117.4, 117.2, 117.2, 117.4, 117.4, 117.6, 117.5, 116.8, 115.6],
  },
  healthSpend: {
    label: "Health expenditure",
    unit: "% of GDP",
    source: "World Bank, World Development Indicators (SH.XPD.CHEX.GD.ZS)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023],
    values: [3.58, 3.65, 3.75, 3.09, 2.99, 3.38, 4.08, 4.21, 4.19],
  },
  literacy: {
    label: "Adult literacy rate (age 15+)",
    unit: "%",
    source: "UNESCO Institute for Statistics via World Bank (SE.ADT.LITR.ZS)",
    years: [2016, 2021, 2024],
    values: [58.22, 63.16, 70.41],
  },
  internet: {
    label: "People using the internet",
    unit: "% of population",
    source: "World Bank, World Development Indicators (IT.NET.USER.ZS)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [22.51, 24.14, 25.88, 27.74, 29.74, 31.89, 35.51, 39.15, 40.06, 41.21],
  },
  electricity: {
    label: "Electric power consumption per capita",
    unit: "kWh per person",
    source: "World Bank, World Development Indicators (EG.USE.ELEC.KH.PC)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [173.83, 177.39, 138.23, 139.51, 138.31, 145.31, 153.02, 140.86, 144.2, 140.56],
  },
  electricityAccess: {
    label: "Access to electricity",
    unit: "% of population",
    source: "World Bank, World Development Indicators (EG.ELC.ACCS.ZS)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [52.5, 59.3, 54.4, 56.5, 55.4, 55.4, 59.5, 60.5, 61.2, 62.5],
  },
  mobileSubs: {
    label: "Mobile cellular subscriptions",
    unit: "per 100 people",
    source: "World Bank, World Development Indicators (IT.CEL.SETS.P2)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [79.1, 79.0, 72.4, 84.3, 88.1, 95.4, 89.3, 99.6, 98.5, 70.8],
  },
  cleanCooking: {
    label: "Access to clean fuels for cooking",
    unit: "% of population",
    source: "World Bank, World Development Indicators (EG.CFT.ACCS.ZS)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [5, 7, 10, 13, 16, 19, 22, 24, 26, 28],
  },
  forestArea: {
    label: "Forest area",
    unit: "% of land area",
    source: "World Bank, World Development Indicators (AG.LND.FRST.ZS)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [20.20, 20.06, 19.92, 19.78, 19.64, 19.50, 19.37, 19.23, 19.09, 18.95],
  },
  ageDependency: {
    label: "Age dependency ratio",
    unit: "dependants per 100 working-age people",
    source: "World Bank, World Development Indicators (SP.POP.DPND)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [89.72, 89.06, 88.13, 87.06, 85.88, 84.53, 83.10, 81.69, 80.25, 78.77],
  },
  ruralPop: {
    label: "Rural population",
    unit: "% of population",
    source: "World Bank, World Development Indicators (SP.RUR.TOTL.ZS)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [44.27, 43.46, 42.65, 41.84, 41.04, 40.23, 39.43, 38.63, 37.83, 37.02],
  },
  gdpPerCapitaPpp: {
    label: "GDP per capita (PPP)",
    unit: "US$ (PPP)",
    source: "World Bank, World Development Indicators (NY.GDP.PCAP.PP.CD)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [7307.84, 7072.50, 7036.67, 7158.17, 7551.39, 7414.77, 7588.48, 8303.64, 8711.69, 9099.87],
  },
  elecAccessRural: {
    label: "Access to electricity, rural",
    unit: "% of rural population",
    source: "World Bank, World Development Indicators (EG.ELC.ACCS.RU.ZS)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [25.9, 34.0, 22.6, 31.0, 25.5, 24.6, 26.3, 27.0, 32.9, 23.5],
  },
  elecAccessUrban: {
    label: "Access to electricity, urban",
    unit: "% of urban population",
    source: "World Bank, World Development Indicators (EG.ELC.ACCS.UR.ZS)",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [81.5, 86.0, 86.8, 81.7, 83.9, 83.9, 89.2, 89.0, 85.0, 85.5],
  },
  remittances: {
    label: "Personal remittances received",
    unit: "US$ billion",
    source: "World Bank, World Development Indicators (BX.TRF.PWKR.CD.DT) — money sent home by Nigerians living abroad",
    years: [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024],
    values: [20.63, 19.70, 22.04, 24.31, 23.81, 17.21, 19.48, 20.13, 19.55, 22.13],
  },
};

// Single headline facts, each with its value, its year and its source.
export const FACTS = [
  { id: "pop", label: "Population", value: "232.7 million", detail: "2024 · World Bank / UN World Population Prospects 2024", section: "population" },
  { id: "gdp", label: "GDP (nominal)", value: "$252.3 billion", detail: "2024 · World Bank, World Development Indicators", section: "economy" },
  { id: "gdp-ppp", label: "GDP (PPP)", value: "$2.12 trillion", detail: "2024 · World Bank, World Development Indicators", section: "economy" },
  { id: "growth", label: "GDP growth", value: "4.1%", detail: "2024 · World Bank, World Development Indicators", section: "economy" },
  { id: "inflation", label: "Inflation (annual average)", value: "33.2%", detail: "2024 · NBS Consumer Price Index / World Bank", section: "economy" },
  { id: "unemp", label: "Unemployment", value: "5.3%", detail: "Q1 2024 · NBS Nigeria Labour Force Survey", section: "economy" },
  { id: "life", label: "Life expectancy", value: "54.6 years", detail: "2024 · World Bank, World Development Indicators", section: "health" },
  { id: "u5m", label: "Under-5 mortality", value: "115.6 per 1,000", detail: "2024 · UN Inter-agency Group for Child Mortality Estimation", section: "health" },
  { id: "literacy", label: "Adult literacy", value: "70.4%", detail: "2024 · UNESCO Institute for Statistics", section: "education" },
  { id: "poverty", label: "Poverty rate", value: "40.1%", detail: "2018/19 · NBS Nigeria Living Standards Survey", section: "economy" },
  { id: "debt", label: "Total public debt", value: "₦121.67 trillion", detail: "Q1 2024 · Debt Management Office", section: "economy" },
  { id: "oil", label: "Crude oil output", value: "≈1.5m barrels/day", detail: "2024 average · OPEC secondary sources", section: "economy" },
  { id: "urban", label: "Urban population", value: "63.0%", detail: "2024 · World Bank, World Development Indicators", section: "population" },
  { id: "fertility", label: "Fertility rate", value: "4.4 births per woman", detail: "2024 · World Bank, World Development Indicators", section: "population" },
  { id: "internet", label: "Internet users", value: "41.2%", detail: "2024 · World Bank, World Development Indicators", section: "education" },
  { id: "oos", label: "Children out of school", value: "18.3 million", detail: "2022 · UNICEF (primary-school age)", section: "education" },
  { id: "elec", label: "Electricity access", value: "62.5%", detail: "2024 · World Bank, World Development Indicators", section: "economy" },
  { id: "mobile", label: "Mobile subscriptions", value: "70.8 per 100 people", detail: "2024 · World Bank, World Development Indicators", section: "education" },
  { id: "cooking", label: "Clean cooking access", value: "28%", detail: "2024 · World Bank, World Development Indicators", section: "health" },
  { id: "forest", label: "Forest area", value: "18.9% of land", detail: "2024 · World Bank, World Development Indicators", section: "economy" },
  { id: "gdp-ppp-pc", label: "GDP per capita (PPP)", value: "$9,100", detail: "2024 · World Bank, World Development Indicators", section: "economy" },
  { id: "rural", label: "Rural population", value: "37.0%", detail: "2024 · World Bank, World Development Indicators", section: "population" },
  { id: "dependency", label: "Age dependency ratio", value: "78.8 per 100", detail: "2024 · World Bank, World Development Indicators", section: "population" },
  { id: "remit", label: "Remittances received", value: "$22.1 billion", detail: "2024 · World Bank, World Development Indicators", section: "economy" },
  { id: "elec-urban", label: "Electricity access, urban", value: "85.5%", detail: "2024 · World Bank, World Development Indicators", section: "economy" },
  { id: "elec-rural", label: "Electricity access, rural", value: "23.5%", detail: "2024 · World Bank, World Development Indicators", section: "economy" },
];

// The national poverty line, for the poverty-line checker on the Tools page:
// ₦137,430 per person per year, set by the NBS in the Nigeria Living
// Standards Survey 2018-19 ("Poverty and Inequality in Nigeria 2019").
// The checker inflates it to 2024 naira with the site's own CPI series.
export const POVERTY_LINE = {
  perPersonPerYear: 137430,
  year: 2019,
  source: "National Bureau of Statistics, Nigeria Living Standards Survey 2018-19",
};

// Nigeria against six African peers, 2024 — every figure from the World
// Bank, World Development Indicators, fetched 27 November 2026.
// population: SP.POP.TOTL. gdp: NY.GDP.MKTP.CD, in US$ billion.
// gdpPerCapita: the WDI series NY.GDP.PCAP.CD, which is GDP divided by
//   population — the values below are that division, rounded to the dollar,
//   and Nigeria's $1,084 matches the published series exactly.
// lifeExpectancy: SP.DYN.LE00.IN. All four are 2024 values.
export const PEERS = [
  { country: "Nigeria",      population: 232679478, gdp: 252.26, gdpPerCapita: 1084, lifeExpectancy: 54.6 },
  { country: "Ethiopia",     population: 132059767, gdp: 149.74, gdpPerCapita: 1134, lifeExpectancy: 67.6 },
  { country: "Egypt",        population: 116538258, gdp: 389.06, gdpPerCapita: 3338, lifeExpectancy: 71.8 },
  { country: "South Africa", population: 64007187,  gdp: 401.14, gdpPerCapita: 6267, lifeExpectancy: 66.3 },
  { country: "Kenya",        population: 56432944,  gdp: 120.40, gdpPerCapita: 2133, lifeExpectancy: 63.8 },
  { country: "Algeria",      population: 46814308,  gdp: 269.32, gdpPerCapita: 5753, lifeExpectancy: 76.5 },
  { country: "Ghana",        population: 34427414,  gdp: 83.29,  gdpPerCapita: 2419, lifeExpectancy: 65.7 },
];

export const PEER_SOURCES = "World Bank, World Development Indicators — population SP.POP.TOTL, GDP NY.GDP.MKTP.CD, GDP per capita NY.GDP.PCAP.CD (GDP ÷ population), life expectancy SP.DYN.LE00.IN; all 2024, fetched 27 November 2026.";

// Age structure, 2024 (World Bank WDI: 0–14 41.0%, 65+ 3.0%; 15–64 is the remainder).
export const AGE_STRUCTURE = [
  { label: "Aged 0–14", value: 41.0, color: "#0b6b4a" },
  { label: "Aged 15–64", value: 55.9, color: "#149a6d" },
  { label: "Aged 65+", value: 3.0, color: "#c9a227" },
];

// States and the FCT, 2006 census final results (National Population Commission,
// Federal Government Gazette, 2 February 2009). Total 140,431,790.
export const STATES = [
  { name: "Kano", pop: 9401288, zone: "North West" },
  { name: "Lagos", pop: 9113605, zone: "South West" },
  { name: "Kaduna", pop: 6113503, zone: "North West" },
  { name: "Katsina", pop: 5801584, zone: "North West" },
  { name: "Oyo", pop: 5580894, zone: "South West" },
  { name: "Rivers", pop: 5198716, zone: "South South" },
  { name: "Bauchi", pop: 4653066, zone: "North East" },
  { name: "Jigawa", pop: 4361002, zone: "North West" },
  { name: "Benue", pop: 4253641, zone: "North Central" },
  { name: "Anambra", pop: 4177828, zone: "South East" },
  { name: "Borno", pop: 4171104, zone: "North East" },
  { name: "Delta", pop: 4112445, zone: "South South" },
  { name: "Niger", pop: 3954772, zone: "North Central" },
  { name: "Imo", pop: 3927563, zone: "South East" },
  { name: "Akwa Ibom", pop: 3902051, zone: "South South" },
  { name: "Ogun", pop: 3751140, zone: "South West" },
  { name: "Sokoto", pop: 3702676, zone: "North West" },
  { name: "Ondo", pop: 3460877, zone: "South West" },
  { name: "Osun", pop: 3416959, zone: "South West" },
  { name: "Kogi", pop: 3314043, zone: "North Central" },
  { name: "Kebbi", pop: 3256541, zone: "North West" },
  { name: "Zamfara", pop: 3278873, zone: "North West" },
  { name: "Enugu", pop: 3267837, zone: "South East" },
  { name: "Edo", pop: 3233366, zone: "South South" },
  { name: "Plateau", pop: 3206531, zone: "North Central" },
  { name: "Adamawa", pop: 3178950, zone: "North East" },
  { name: "Cross River", pop: 2892988, zone: "South South" },
  { name: "Abia", pop: 2845380, zone: "South East" },
  { name: "Ekiti", pop: 2398957, zone: "South West" },
  { name: "Kwara", pop: 2365353, zone: "North Central" },
  { name: "Gombe", pop: 2365040, zone: "North East" },
  { name: "Yobe", pop: 2321339, zone: "North East" },
  { name: "Taraba", pop: 2294800, zone: "North East" },
  { name: "Ebonyi", pop: 2176947, zone: "South East" },
  { name: "Nasarawa", pop: 1869377, zone: "North Central" },
  { name: "Bayelsa", pop: 1704515, zone: "South South" },
  { name: "FCT Abuja", pop: 1406239, zone: "North Central" },
];

// State-level indicators for the Compare page, each with its source and year.
// poverty: poverty headcount rate, % of population, NBS Nigeria Living
//   Standards Survey 2018-19 ("Poverty and Inequality in Nigeria 2019").
//   Borno is null: the NBS excluded it — its sample was not representative
//   of the whole state because parts could not be reached.
// unemployment: unemployment rate, % of labour force, NBS Nigeria Labour
//   Force Survey Annual Report 2023 (new methodology, ILO guidelines).
//   Kogi and Osun are null: their rates were not in the published state
//   chart the figures below are taken from.
// literacy: adult literacy rate (age 15+, in any language), %,
//   NBS / CBN / NCC Socio-Economic Survey on Nigeria 2009, Table 3.39
//   (2008). "In any language" includes reading and writing in English or
//   a Nigerian language, which is why northern states score higher here
//   than on English-only measures.
export const STATE_STATS = {
  "Abia":        { poverty: 30.67, unemployment: 18.7, literacy: 87.4 },
  "Adamawa":     { poverty: 75.41, unemployment: 3.2,  literacy: 58.4 },
  "Akwa Ibom":   { poverty: 26.82, unemployment: 5.1,  literacy: 81.7 },
  "Anambra":     { poverty: 14.78, unemployment: 4.8,  literacy: 78.2 },
  "Bauchi":      { poverty: 61.53, unemployment: 4.2,  literacy: 36.6 },
  "Bayelsa":     { poverty: 22.61, unemployment: 6.3,  literacy: 75.1 },
  "Benue":       { poverty: 32.90, unemployment: 1.6,  literacy: 66.5 },
  "Borno":       { poverty: null,  unemployment: 7.3,  literacy: 37.0 },
  "Cross River": { poverty: 36.29, unemployment: 2.8,  literacy: 75.9 },
  "Delta":       { poverty: 6.02,  unemployment: 8.2,  literacy: 85.4 },
  "Ebonyi":      { poverty: 79.76, unemployment: 3.7,  literacy: 73.1 },
  "Edo":         { poverty: 11.99, unemployment: 4.4,  literacy: 91.1 },
  "Ekiti":       { poverty: 28.04, unemployment: 5.5,  literacy: 77.5 },
  "Enugu":       { poverty: 58.13, unemployment: 5.9,  literacy: 68.1 },
  "Gombe":       { poverty: 62.31, unemployment: 11.2, literacy: 75.1 },
  "Imo":         { poverty: 28.86, unemployment: 10.9, literacy: 89.9 },
  "Jigawa":      { poverty: 87.02, unemployment: 4.0,  literacy: 47.9 },
  "Kaduna":      { poverty: 43.48, unemployment: 2.7,  literacy: 55.4 },
  "Kano":        { poverty: 55.08, unemployment: 7.6,  literacy: 68.3 },
  "Katsina":     { poverty: 56.42, unemployment: 2.8,  literacy: 29.6 },
  "Kebbi":       { poverty: 50.17, unemployment: 1.6,  literacy: 55.8 },
  "Kogi":        { poverty: 28.51, unemployment: null, literacy: 59.0 },
  "Kwara":       { poverty: 20.35, unemployment: 4.8,  literacy: 54.9 },
  "Lagos":       { poverty: 4.50,  unemployment: 5.5,  literacy: 95.0 },
  "Nasarawa":    { poverty: 57.30, unemployment: 0.5,  literacy: 59.4 },
  "Niger":       { poverty: 66.11, unemployment: 3.2,  literacy: 46.4 },
  "Ogun":        { poverty: 9.32,  unemployment: 8.8,  literacy: 73.8 },
  "Ondo":        { poverty: 12.52, unemployment: 5.7,  literacy: 81.4 },
  "Osun":        { poverty: 8.52,  unemployment: null, literacy: 73.1 },
  "Oyo":         { poverty: 9.83,  unemployment: 2.0,  literacy: 71.0 },
  "Plateau":     { poverty: 55.05, unemployment: 7.4,  literacy: 71.2 },
  "Rivers":      { poverty: 23.91, unemployment: 13.4, literacy: 86.8 },
  "Sokoto":      { poverty: 87.73, unemployment: 1.2,  literacy: 48.6 },
  "Taraba":      { poverty: 87.72, unemployment: 1.9,  literacy: 56.7 },
  "Yobe":        { poverty: 72.34, unemployment: 3.3,  literacy: 39.6 },
  "Zamfara":     { poverty: 73.98, unemployment: 3.1,  literacy: 70.7 },
  "FCT Abuja":   { poverty: 38.66, unemployment: 14.1, literacy: 67.1 },
};

// Source list for the Sources page.
export const SOURCES = [
  { name: "World Bank, World Development Indicators", what: "Population, GDP, GDP per capita, GDP growth, inflation, unemployment (ILO modelled), life expectancy, under-5 mortality, health spending, literacy, internet use, electricity use, urban share, fertility, age structure. Series as published in the WDI API, accessed 26 November 2026.", covers: "Most series, 2015–2024" },
  { name: "National Bureau of Statistics (NBS)", what: "Consumer Price Index (headline inflation); Nigeria Labour Force Survey (unemployment 5.3%, Q1 2024); Nigeria Living Standards Survey (poverty 40.1%, 2018/19); Multidimensional Poverty Index with UNDP (133 million people, 63%, 2022); GDP rebasing 2024.", covers: "Inflation, jobs, poverty" },
  { name: "National Population Commission (NPC)", what: "2006 Population and Housing Census, final results published in the Federal Government Gazette, 2 February 2009. State populations and the national total of 140,431,790.", covers: "State populations" },
  { name: "Debt Management Office (DMO)", what: "Total public debt stock, ₦121.67 trillion at end of Q1 2024.", covers: "Public debt" },
  { name: "UNESCO Institute for Statistics", what: "Adult literacy rate (age 15+), via the World Bank: 58.2% (2016), 63.2% (2021), 70.4% (2024).", covers: "Literacy" },
  { name: "UNICEF Nigeria", what: "An estimated 18.3 million children of primary-school age out of school (2022).", covers: "Out-of-school children" },
  { name: "OPEC (secondary sources)", what: "Nigeria's crude oil output averaged about 1.5 million barrels per day in 2024. Crude oil is about 88% of merchandise export earnings (NBS foreign trade statistics).", covers: "Oil" },
  { name: "UN World Population Prospects 2024", what: "Population estimates and projections behind the World Bank population series.", covers: "Population" },
  { name: "National Bureau of Statistics (NBS) — Nigeria Living Standards Survey 2018-19", what: "Poverty headcount rate by state, 2019, in 'Poverty and Inequality in Nigeria 2019'. National rate 40.1%; Sokoto highest at 87.73%, Lagos lowest at 4.50%. Borno was excluded: its sample was not representative of the whole state. Poverty line ₦137,430 per person per year.", covers: "Poverty by state" },
  { name: "National Bureau of Statistics (NBS) — Nigeria Labour Force Survey, Annual Report 2023", what: "Unemployment rate by state, 2023, under the new methodology (ILO guidelines). National rate 5.4%; Abia highest at 18.7%, Nasarawa lowest at 0.5%. Kogi and Osun were not in the published state chart.", covers: "Unemployment by state" },
  { name: "National Bureau of Statistics / Central Bank of Nigeria / Nigerian Communications Commission — Socio-Economic Survey on Nigeria, 2009", what: "Adult literacy rate (age 15+, in any language) by state, 2008, Table 3.39. National rate 66.0%; Lagos highest at 95.0%, Katsina lowest at 29.6%. 'In any language' includes reading and writing in English or a Nigerian language.", covers: "Literacy by state" },
  { name: "World Bank, World Development Indicators — new series added November 2026", what: "Age dependency ratio (SP.POP.DPND), rural population share (SP.RUR.TOTL.ZS), GDP per capita in PPP terms (NY.GDP.PCAP.PP.CD), access to electricity in rural and urban areas (EG.ELC.ACCS.RU.ZS, EG.ELC.ACCS.UR.ZS) and personal remittances received (BX.TRF.PWKR.CD.DT). Series as published in the WDI API, fetched 27 November 2026. Two series were checked and left out because the World Bank publishes no values for Nigeria in 2015–2024: exports and imports as a share of GDP, and central government debt as a share of GDP.", covers: "Dependency, rural share, PPP income, electricity split, remittances" },
  { name: "World Bank, World Development Indicators — African peers, 2024", what: "Population, GDP, GDP per capita and life expectancy for Nigeria, Ethiopia, Egypt, South Africa, Kenya, Algeria and Ghana, used on the Rankings page. GDP per capita is GDP divided by population, as the World Bank publishes it; Nigeria's $1,084 matches the published series exactly.", covers: "Rankings page" },
  { name: "National Bureau of Statistics (NBS) — national poverty line", what: "The national poverty line of ₦137,430 per person per year, set in the Nigeria Living Standards Survey 2018-19. The poverty-line checker on the Tools page inflates it to 2024 naira with the site's own CPI series (about ₦359,000 per person per year) and compares a household's income per person against it.", covers: "Poverty-line checker" },
];

export const NAV = [
  { hash: "#/", label: "Overview" },
  { hash: "#/population", label: "Population" },
  { hash: "#/economy", label: "Economy" },
  { hash: "#/health", label: "Health" },
  { hash: "#/education", label: "Education" },
  { hash: "#/states", label: "States" },
  { hash: "#/zones", label: "Zones" },
  { hash: "#/compare", label: "Compare" },
  { hash: "#/rankings", label: "Rankings" },
  { hash: "#/explorer", label: "Data Explorer" },
  { hash: "#/tools", label: "Tools" },
  { hash: "#/sources", label: "Sources" },
];
