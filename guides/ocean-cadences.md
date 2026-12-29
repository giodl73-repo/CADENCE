# Annual ocean-current cadences

OCEANIA tracks the geography and source evidence for currents. CADENCE can compare when specific current properties recur, how the timing differs between basins or depths, and how those phases line up with other seasonal series. The measured quantity matters. Direction, core speed, width and branching latitude can peak in different months for the same current.

| Current or region | Cadence to compare | Available starting evidence |
| --- | --- | --- |
| West India Coastal Current | Seasonal reversal | Reported prevailing northward flow November–February and southward flow April–September. March and October are unspecified in the cited abstract. [Shetye (1998)](https://link.springer.com/article/10.1007/BF02744586) |
| East African Coastal Current | Year-round directional comparison with nearby reversing currents | OCEANIA’s direction calendar reports prevailing northward flow throughout the year. Use this as a directional comparison when studying the Somali Current. |
| Southwest and Northeast Monsoon Currents near Sri Lanka | Seasonally opposed flow | OCEANIA has source-specific seasonal reaches with separate geographic bounds for each direction. |
| Indian South Equatorial Current near Madagascar | Seasonal migration of the branching latitude | Two monthly profiles from the same published figure, one surface diagnosis and one upper-400 m estimate. [Chen et al. (2014), Figure 3](https://pol.ouc.edu.cn/_upload/article/files/31/0a/5cda4e5748df9ceb4e3abe0dbe52/63b9b48d-05c8-4b8c-9b5d-2bccdffb1542.pdf) |
| Florida Current | Seasonal variation in local jet width | OCEANIA digitized the overall monthly mean curve from a 2005–2006 HF radar record at one section, using the study’s half-core-speed boundary. |
| Tropical Atlantic AX08 section | Seasonal core-speed estimates for three currents | Six published estimates with partly shared sampling and distinct depth or density support. Preserve the seasons as reported. [Goes et al. (2013)](https://doi.org/10.1002/jgrc.20186) |

## First comparison near Madagascar

OCEANIA’s rounded readings from Chen et al.’s Figure 3 put the surface branching latitude farthest south in **June and July** at about **17.6° S** and farthest north in **November** at about **16.1° S**. The upper-400 m profile is farthest south in **June** at about **18.6° S** and farthest north in **December** at about **17.6° S**. These are extrema of the rounded monthly values. Adjacent months can be compatible within the graph-reading allowance. The two profiles use different underlying data and support, so the northward extrema alone cannot establish a one-month lag. [Chen et al. (2014), Figure 3](https://pol.ouc.edu.cn/_upload/article/files/31/0a/5cda4e5748df9ceb4e3abe0dbe52/63b9b48d-05c8-4b8c-9b5d-2bccdffb1542.pdf)

## Comparing oceans with other cadences

Use **month-of-year phase** for published calendars and climatologies. This supports questions such as whether a typical northward-flow phase includes the December solstice, or whether two currents usually reach their southernmost positions in the same months. Keep month ranges intact, including ranges that wrap across December, and retain missing months.

Use **dated time series** for questions such as “When did this current last reverse near perihelion?” Define the time filter, threshold and minimum duration for a reversal, then extract date intervals from the actual series. Check how the result changes under other thresholds and compare it with the ordinary seasonal timing. Each series needs its current identity, location, depth or layer, observable, units, observation support and source.

## Beyond annual currents

- Compare **spring–neap tides** with New Moon and Full Moon at a chosen gauge. Fit or use station-specific harmonic constituents so the predicted spring tide can lag the lunar phase. [NOAA harmonic constituents](https://www.tidesandcurrents.noaa.gov/about_harmonic_constituents.html)
- Compare **El Niño and La Niña** episodes with current strength and seasonal timing. Treat the index as dated, overlapping three-month averages and retain the definition of an episode. [NOAA Relative Oceanic Niño Index](https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/roni/)
- Compare **Indian Ocean Dipole** episodes with monsoon-current direction and speed. Use the monthly gradient index alongside the calendar season to distinguish anomalies from the ordinary annual pattern. [NOAA Dipole Mode Index](https://psl.noaa.gov/data/timeseries/month/DMI/)

## M6 westward flow and the June solstice

[Open the worked overlap](../overlap.html?ocean=m6&modeled=1&after=2018-01-01&before=2020-12-31&days=30&event=M6+strong+westward+month&event=June+solstice+%28ephemeris%29#event-result-title). It compares 2018–2020 monthly means at nominal 228 m at mooring M6 in the southern Weddell Sea with modeled June solstice dates. All 36 monthly means have negative eastward components. Eight meet the example threshold of −10 cm/s or less. The hourly coverage in those eight months ranges from 44% to 50% after rounding. The threshold flags months of relatively strong local westward flow in this record. It assigns neither a reversal date nor an event to individual hours.

With a **30-day** tolerance, the latest **possible** match uses May 2019 and the June 21 solstice. Switch to **Guaranteed** to require the entire calendar month and the solstice to fit. The latest result then uses June 2018. A month is the time support of the average, so the possible setting does not establish that the speed threshold held on any chosen day. The monthly aggregation contains gaps and its source time zone is unspecified. [Darelius, Janout, Fer and Sallée (2024), PANGAEA.964717, CC BY 4.0](https://doi.pangaea.de/10.1594/PANGAEA.964717)

The [derived event TSV](../data/m6-westward-months.tsv) was generated with `python scripts/refresh-ocean-m6.py PATH_TO_OCEANIA_M6_VELOCITY_SERIES_JSON`, using OCEANIA’s `research/antarctic-slope-m6-velocity-series.json` aggregation.
