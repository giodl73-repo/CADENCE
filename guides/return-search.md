# Planetary returns and ancient conjunctions

Start with a [pair of planets](../return-search.html?system=Venus&moons=None&radiusDeg=2#configuration) or the [Persian Gulf sky](../return-search.html#gulf). A repeat of a configuration, a pair crossing the same longitude and an observable close approach answer different questions.

<h2 id="q259">How long before the planets and their moons repeat an entire relative configuration?</h2>

There is no single useful repeat time without specifying the bodies, frame and tolerance. [Compare Earth and Venus](../return-search.html?system=Venus&moons=None&radiusDeg=2#configuration) with their 1 January 2026 directions. Allow one rotation about the ecliptic pole to align Earth, allow 2° per body and ignore distances. Search days 100 through 3,653 at six-hour steps. Two runs qualify, in May 2032 and late December 2033. The best refinement, on 29 December 2033, is about 0.148° away.

[Add the Moon](../return-search.html?system=Venus&moons=Moon&radiusDeg=2#configuration). No run passes. The best maximum difference becomes 5.816° in October 2030, also found with a three-hour step. [Include all eight planets, Earth's Moon and four Galilean moons](../return-search.html#configuration). Even at 10° the default decade has no match. This is a bounded test of thirteen bodies. Other natural satellites, velocities, pole directions and the full dynamical state are outside this search.

**Reproduce.** From [Astronomy Engine](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md) take simultaneous geometric vectors from the Sun to the planets and from the parent planets to their moons. Express all vectors in J2000 ecliptic axes. The relative setting applies the same rotation to every vector so Earth's longitude is zero in each snapshot. Fixed axes omit this rotation. Compare the three-dimensional directions using atan2 of cross-product length and dot product. The optional distance test uses absolute fractional change from the reference length. The score is the largest error divided by its own tolerance. A score ≤ 1 passes all tests.

Samples within tolerance form consecutive runs. The smallest score per plotted block keeps narrow dips visible. Refine the best 24 sampled local minima over adjacent steps and keep the better result. A fast moon or several nearby dips can defeat that grid. Decrease the step or shorten the interval as a check. The TSV sends the best qualifying sample per run and qualifying refined minima, deduplicated by UT date, to [Find overlaps](../overlap.html). It cannot preserve sub-day coincidence. A [planet parade](https://science.nasa.gov/solar-system/planetary-alignments-and-planet-parades/) instead compares directions on one observer’s sky.

<h2 id="q281">When and how closely did Jupiter approach Mercury in 2 BCE and Venus in 4 BCE as seen from the Persian Gulf?</h2>

For the [example site at 26° N, 51° E](../return-search.html#gulf), both years have a conjunction in true ecliptic longitude. The dates below are approximate **UT1 in the proleptic Gregorian calendar** with TT − UT1 = 10,580 seconds. The gaps are center-to-center angles.

| Pair | Nearest approach at the site | Equal longitude | Best time with both planets ≥5° and Sun ≤−6° |
| --- | --- | --- | --- |
| Jupiter and Venus, 4 BCE | 21 May 23:42, 0.898° | 22 May 00:26 | 21 May 15:49, 0.958° |
| Jupiter and Mercury, 2 BCE | 3 July 08:40, 8.774° | None in this window | 3 July 15:54, 8.777° |
| Jupiter and Mercury, 2 BCE | 24 August 04:24, 0.793° | 24 August 04:21 | None in this window |

At the first minimum Jupiter and Venus are both about 31° **below** the horizon. At the closest Mercury pass the Sun is about 29° **above** the horizon. The July minimum is a much wider approach without a longitude crossing. Apply glare, weather and local obstructions separately. The calculation cannot identify historical sightings.

**Calendars and uncertainties.** Astronomical years −3 and −1 are 4 BCE and 2 BCE. In the [Julian display](../return-search.html?calendar=Julian#gulf) the same August minimum is 26 August. Local mean solar time adds longitude/15 hours to UT1. The [Morrison and Stephenson table at NASA](https://eclipse.gsfc.nasa.gov/SEpath/deltat.html) gives 10,580 seconds and 260 seconds standard error near year zero. These rounded values are an illustrative sensitivity test for both years. Changing the assumption by ±260 seconds places the August minimum near 04:20–04:28 UT1. The minute display is for comparison. Local visibility can change more than the separation.

**Reproduce.** Run `python scripts/de441.py --part gulf` with jplephem and NumPy, then `python scripts/refresh-gulf.py` with Skyfield, SciPy and pyerfa. Use [JPL DE441](https://ssd.jpl.nasa.gov/horizons/manual.html) system barycenters and Earth's center. Scan the complete years every six hours. Check every equal-longitude bracket is represented. Refine minima under 10° and fit the [eight-day apparent vector arcs](../data/gulf-approaches.json) in the true equator of date with degree-12 Chebyshev polynomials. Check 150 additional samples per arc. The maximum vector interpolation discrepancy was under 1 metre here. That checks the compression alone.

For each trial, rotate the site using apparent sidereal time with the selected Earth rotation delay. Include ellipsoidal parallax and first-order diurnal aberration. Use true obliquity for the longitude difference. Refine angular minima and the Sun and planet altitude intersections on a ten-minute grid, and longitude crossings from hourly samples. A separate calculation with a Skyfield surface observer agrees within 0.001° for the three minima at the default site. Short grazing windows can escape the sampling. The export keeps UT1, the time assumption and site settings.

<h2 id="q218">Was the Moon’s grouping with Mars, Jupiter and Saturn on February 19, 2020 a conjunction or a lineup?</h2>

It was a grouping of four bodies with a pairwise conjunction that day. At Earth's center the Moon crossed the true ecliptic longitude of Mars on 18 February at 13:16 UTC, Jupiter on 19 February at 19:50 and Saturn on 20 February at 14:18. Across 19 February 2020 UTC, 15-minute samples of the largest of the six pairwise separations ranged from **24.74° to 25.31°**. The four bodies never occupied the same small spot in those samples.

Run `python scripts/great-conjunction.py` for the apparent DE421 vectors and longitude crossings. [Compare the dawn chart](https://skyandtelescope.org/stargazing-and-observing/this-weeks-sky-at-a-glance-february-14-22/) with a [site-specific sky](../sky-calendar.html?date=2020-02-19&lock=Sunrise&latitude=40&longitude=-74&zone=-5#day). The chart's grouping lasts longer than any one coordinate crossing.

<h2 id="q250">Why do computed times for the 2020 Jupiter–Saturn conjunction differ by minutes between tables and code?</h2>

The [December 2020 great conjunction](https://skyandtelescope.org/astronomy-news/the-400-year-rhythm-of-great-conjunctions/) has several useful timestamps. On 21 December I get the following for apparent geocentric Jupiter and Saturn system barycenters with JPL DE421 and Skyfield 1.55.

| Definition | UTC | TT |
| --- | --- | --- |
| Equal right ascension of date | 13:32:05 | 13:33:14 |
| Equal right ascension in J2000 axes | 13:34:34 | 13:35:43 |
| Equal ecliptic longitude of date | 18:20:38 | 18:21:47 |
| Equal J2000 ecliptic longitude | 18:20:40 | 18:21:49 |
| Minimum apparent separation, 6.106′ | 18:21:00 | 18:22:09 |

The J2000 calculation reproduces the code times reported in the original discussion to about a second. Switching equators shifts right ascension equality by about 149 seconds. The difference between TT and UTC here is about 69 seconds. Neither switch accounts for all of the other quoted table's differences. Confirm the table's observer, reduction, ephemeris, target centers and rounding before attributing a remaining discrepancy.

Run `python scripts/great-conjunction.py` with Skyfield, NumPy and SciPy. It loads DE421, solves signed coordinate differences with a bracketed root and minimizes the angular separation separately. See the [Skyfield frame definitions](https://rhodesmill.org/skyfield/api-framelib.html).
