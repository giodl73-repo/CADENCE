# Historical sky conjunctions

The angular finder answers whether two or three bodies appeared close together from a specific location. Choose a date range, an angular threshold and the observing latitude and longitude. A three-body match requires every pair to be within the threshold. In contrast, Find dated overlaps joins event records by calendar date.

## Method and limits

- The browser uses Astronomy Engine 2.1.19 to calculate apparent topocentric positions, including the effect of observer location on the Moon's apparent position. Rust/WASM computes spherical separations from right ascension and declination.
- The search samples every two hours, brackets local minima of the widest pairwise separation and refines each bracket. This exploratory scan can miss minima narrower than its sampling interval or close to the search boundaries. It returns up to twelve matches, newest first.
- The viewing check uses geometric altitudes at a sea-level site, with no atmospheric refraction. It requires the Sun at or below minus six degrees and the selected bodies above the chosen altitude cutoff. Starting at closest approach, it samples in ten-minute increments for up to 24 hours in either direction, stopping when the angular threshold is exceeded or the query ends.
- Times are reported on the ephemeris model's Universal Time scale. The date fields use proleptic Gregorian dates with astronomical year numbering. Ancient results depend on the model of Earth's rotation and should be checked against independent ephemerides and documentary evidence before making site-specific historical claims.

## A reference query

Choose Jupiter and Saturn, search 17–25 December 2020, and use a 0.25-degree limit. For the default San Francisco coordinates, CADENCE finds the closest approach on 21 December at about 18:23 UT with 0.099 degrees of separation. The site check finds a later opportunity after twilight. Published descriptions report approximately a tenth of a degree. [Royal Astronomical Society](https://ras.ac.uk/news-and-press/news/jupiter-and-saturn-come-together-rare-great-conjunction), [NASA photographs](https://science.nasa.gov/image-article/apod-2020-december-30-jupiter-and-saturn-great-conjunction-the-movie/)

## Source and version

The bundled browser artifact is the unmodified astronomy-engine 2.1.19 npm release file astronomy.browser.min.js. Its MIT notice is included, and its SHA-256 is f41139a87941ea017ab902b954c9389fa27ea72083d7fab4971756d7769d14e6. [Astronomy Engine package](https://www.npmjs.com/package/astronomy-engine/v/2.1.19), [JavaScript reference](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md)
## Inspect a closest approach

The angular trace computes every pair's separation at 10-minute steps around the selected result. It includes the modeled closest approach and the separately identified observing opportunity when those instants are in the trace. The widest-pair curve shows the quantity compared with the cutoff. Shading marks adjacent samples within the cutoff. Use the sample slider to check whether all selected bodies also meet the site’s altitude and twilight conditions.
## Jupiter–Saturn conjunctions near solstices

[Replay the 24-hour search from 1900 through 2026](../conjunctions.html?firstYear=1900&lastYear=2026&hours=24#great-conjunction-search). The latest match is December 21, 2020. Astronomy Engine 2.1.19 gives the December solstice at 10:02 UTC and Jupiter and Saturn's equal-longitude crossing at 18:26 UTC, a span of 8.39 hours. The range has no match within eight hours. Independent event listings place both events on the same date and put the equal-longitude crossing within minutes of this result. [Great conjunction reference](https://www.timeanddate.com/astronomy/planets/great-conjunction) · [Solstice reference](https://www.astronomycyprus.eu/program-events/astronomical-phenomena/great-conjunction-jupiter-saturn-21-december-2020.html)

The search evaluates Jupiter's geocentric ecliptic longitude relative to Saturn's on a daily grid and refines sign-changing zero crossings to a one-second bracket. This bracket controls numerical resolution. The timestamps also depend on the ephemeris and coordinate convention. The method skips the opposite-longitude wrap and compares each candidate with modeled June and December solstices. Both events must be within the chosen years. Use the sky-approach controls above it for minimum angular separation and local viewing. [Astronomy Engine 2.1.19](https://www.npmjs.com/package/astronomy-engine/v/2.1.19)

Apparent retrograde motion can produce several equal-longitude crossings in one encounter. The scan finds three crossings on December 31, 1980, March 4, 1981 and July 24, 1981 UTC. Counting crossings therefore gives a different result from counting encounter groups.
