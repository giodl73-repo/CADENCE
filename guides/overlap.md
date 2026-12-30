# Find and read an overlap

## Try one search

1. Open [Quick search](../#quick-title). It starts with Earth perihelion, the closest approach to the Sun, and the December solstice.
2. With the default dates and a maximum span of **20 days**, the latest match in the archive is the **December 21, 2025 solstice** and **January 3, 2026 perihelion**, **13 days** apart. Try a span of seven days to see how the search changes.
3. Add a third event. CADENCE counts the calendar days that could end a window containing the first two events, then shows how many of those window ends also accommodate the third. That count describes how much the new requirement narrows the search under these settings.
4. Choose **Open this search in the full explorer** to retain your events, dates and span. Use **Previous matching window** to step back.

The maximum span is the number of calendar days from the earliest to the latest event. Three events on January 1, 3 and 9 span eight days. The result reports when events occur on the calendar. For an angle between objects at a location, open [Sky conjunctions](../conjunctions.html).

## A three-event search with Mars

[Start with Mars and Deneb Algedi](../planet-groups.html#mars-star). Leave the original years and all crossings selected. The [Mars guide](planet-geometry.md#q154) explains why several crossings can occur in one year.

1. Below the crossing table, choose **Try an eclipse and Mercury**, then **Compare used crossings**. This opens the calendar search with three series selected. The two comparison lists offer all 69 indexed calendar series.
2. The latest match contains a solar eclipse on **17 February 2026**, Mercury’s greatest eastern elongation on **19 February** and a Mars–star longitude crossing on **22 February**. These events span five calendar days. Reduce the maximum to **4**. The search returns no match in the selected records.
3. Set the maximum to **6** and choose **Previous matching window**. The earlier match begins with the Mars crossing on 29 January 1981 and includes Mercury’s elongation on 2 February and the eclipse on 4 February. Set the span to five days to see why this earlier match drops out.
4. Return to the Mars panel. Choose **Reset comparison**, then **Compare marked gaps**. This keeps only crossing dates that end a 543–553 calendar-day interval. With eclipses and a seven-day limit, the last pair is 31 May and 3 June 2003.
5. Substitute your own events. Use **Link to this test** to save the Mars settings and companions, or save a research bundle in Find overlaps to preserve the selected rows and credits.

The original Mars range is 1877–2035. The Mercury series starts in 1900, so only the later portion can supply three-event matches. The eclipse archive uses modeled Universal Time, Mercury uses UTC date labels and Mars uses TDB dates. A day boundary can change the count. The example was chosen after inspecting the dates. It demonstrates a search rule and says nothing about how unlikely the result is. [NASA eclipse catalog](https://eclipse.gsfc.nasa.gov/SEcat5/SE2001-2100.html) · [Calendar archive](source-review.md#calendar-series)

## Try a monthly ocean record

Open the [Mars, M6 and June solstice example](../planet-groups.html?marsEra=entire&mars-with=M6+strong+westward+month&mars-extra=June+solstice+%28ephemeris%29&mars-days=51#mars-star) and jump to **Combine with other events**. Choose **Compare used crossings**. The three records are a month of strong westward flow at M6 in April 2020, the Mars–Deneb Algedi crossing on 4 May and the June solstice on 20 June.

- **Possible** accepts the last day of April as the start of a window. The shortest matching span is 51 days. Try 50.
- **Guaranteed** requires the whole month. The shortest matching span is 80 days, starting on 1 April. Try 79.

The M6 value is a monthly mean with 47% hourly coverage. The search uses the month as a date range. It gives no speed for 30 April, and the agreement of the dates provides no physical link between the star and the current. [Ocean method and data](ocean-cadences.md#m6-westward-flow-and-the-june-solstice)

## Compare ranges and save a result

- **Event series** in [Data sources](../sources/?view=events) lets you choose among the six downloadable archives. Search by topic, evidence or the year of a record, then adjust the comparison dates separately. Try the [three-way lunar example](../sources/?view=events&example=eclipse).
- **Possible** means each selected range has at least one date inside the window. **Guaranteed** means all dates in every selected range fit. That distinction matters for a monthly observation or a historical dating range. [Try the M6 ocean comparison](ocean-cadences.md#m6-westward-flow-and-the-june-solstice).
- **Share link** keeps the search settings and identifies the built catalog. **Download research bundle** also saves the selected records, available [archive credits](source-review.md#research-bundles) and complete copies of imported files so someone can replay the comparison. Check the content and source terms before sharing.
- **Chance baseline** shifts exact-date series around the selected recent interval, up to five years. It compares the resulting matching-date counts with the observed count. Read it as a comparison with those shifts under the chosen window and series.
- For a published event series or your own dated measurements, [import a TSV](../overlap.html#event-file). For age ranges, [choose age series](../sources/ages.html) and [save a separate Deep Time comparison](deep-time.md#save-and-replay).

## What the quick search covers

The 1900–2100 quick search uses modeled UTC calendar dates for Earth’s apsides and seasons, lunar phases, lunar nodes and apsides, and selected planetary events. The full explorer adds optional eclipse and historical archives, imported events, and timeline and bundle tools. [Ephemeris methods and coverage](planetary.md#modeled-event-archive)
