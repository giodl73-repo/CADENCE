# Precessions beyond the first explorer

Precession changes an orientation. To identify a cadence, ask which direction moves, what plane or frame defines the angle, and whether the source reports a steady rate, a frequency band, or a series of returns.

| Motion | What to track | Timescale and coverage |
|---|---|---|
| Earth's orbital-plane precession, also called precession of the ecliptic | Orbital normal or ascending-node longitude relative to a declared fixed plane | Multiple secular terms. A prominent nodal band is near 70 kyr in one published analysis. [Orbital pole](../pole.html) shows La2010a in the invariant frame. |
| Earth's forced nutation | Periodic celestial-pole displacement about the mean precession path | The leading term follows the 18.6-year lunar nodal cycle. The lunar app shows the moving nodes; Earth's pole response awaits a separate trace. |
| Lunar apsidal precession | Rotation of the Moon's perigee direction about Earth | About 8.85 years. The lunar guide covers it; the lunar app currently animates the nodes. |
| Lunar spin-axis precession | Lunar spin pole about the ecliptic normal, coupled to the orbit pole in the Moon's Cassini state | About 18.6 years, sharing the nodal period. This moves a different axis and can be drawn in the lunar explorer. |
| Taurid nodal and apsidal evolution | Ascending and descending node locations and perihelion direction of specified meteoroid populations | Depends on particle orbits and the integration. The 7:2 Jupiter resonance and return of a swarm are related phenomena with their own observables. |
| Geodesic precession | A relativistic contribution to Earth's equator precession model | About 1.92 arcseconds per century in longitude. Record it as a term in the model. |
| Relativistic advance of Earth's perihelion | A relativistic contribution to apsidal advance | About 3.84 arcseconds per century. Record it alongside the other contributions to apsidal precession. |

## What to compare with ice ages

Open Orbital pole from the explorer and load La2010a. The view plots the first 3,001 samples of the IMCCE 1 kyr file through 3 million years before J2000. Rust reconstructs inclination as twice the arcsine of the length of the `(q,p)` vector and the ascending node as the angle from `q` toward `p`. The plotted pole uses the projection of the unit orbital normal onto the reference plane. The input file uses the invariant plane and the Earth–Moon barycenter. For comparison with ka BP records, subtract 0.05 kyr from ages before J2000. [IMCCE file description](https://ssp.imcce.fr/insola/earth/online/earth/La2010/README.TXT)

Start with Earth's orbital plane in La2010. Track both inclination and node longitude against a declared reference plane, and show the orbit pole itself when the inclination approaches zero and node longitude becomes ill-conditioned. Inclination measures the angle to the reference plane. Nodal precession measures a change of orientation around it. In Earth-orientation work, *general precession* combines equator and ecliptic motion. [La2010 orbital elements](https://cdsarc.cds.unistra.fr/viz-bin/w/VizieR-3?-source=J%2FA%2BA%2F532%2FA89), [Nodal-band analysis](https://iopscience.iop.org/article/10.1088/1538-3873/ae2800), [Capitaine et al. precession quantities](https://www.aanda.org/articles/aa/pdf/2003/48/aa4068.pdf)

The proposed connection between orbital inclination relative to the Solar System's invariable plane and the ~100 kyr glacial cycle is a research hypothesis. Inclination in that frame and the familiar eccentricity bands are different orbital quantities. A comparison should specify the physical mechanism, proxy chronology and tested lag. [Muller and MacDonald's inclination hypothesis](https://muller.lbl.gov/papers/NAS.pdf), [PAGES interglacial synthesis](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1002/2015RG000482)

Longer bands are another gap. The ~1.2 million-year obliquity modulation and ~2.4 million-year eccentricity modulation describe changes in the amplitude of shorter cycles. Studying them requires a timeline covering several million years. [La2004 numerical solution](https://doi.org/10.1051/0004-6361:20041335), [Cyclostratigraphy review](https://perso.imcce.fr/jacques-laskar/preprints/GTS_2020_02_09_JL.pdf)

## Nearby motions worth cataloging

Earth's Chandler wobble, roughly 430 days, is a component of polar motion measured against Earth's surface. Free core nutation also has a period near 430 days when described in a celestial frame. Keep the two observables distinct. The leading forced nutation term near 18.6 years belongs in the same celestial-pole view as shorter forced terms. [IERS Earth orientation conventions](https://iers-conventions.obspm.fr/content/chapter5/icc5.pdf), [USNO Circular 179](https://aa.usno.navy.mil/downloads/Circular_179_bw.pdf), [Earth rotation review](https://link.springer.com/article/10.1007/s10712-021-09669-x)

Moon and stream references: [NASA lunar orbit](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html), [Lunar apsidal period](https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2006JC003671), [Lunar Cassini state](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2018JE005607), [Egal et al. Taurid stream integrations](https://academic.oup.com/mnras/article/515/2/2800/6632988).

Relativistic rate references: [Geodesic contribution in P03](https://syrte.obspm.fr/iau2006/aa03_412_P03.pdf), [Earth perihelion calculation](https://socr.umich.edu/TCIU/HTMLs/Chapter6_TCIU_KimeReps_SpacekimeAnalytics_PlanetaryPerihelionPrecession.html).

## Measuring polar motion with IERS data

Open **Observed polar motion** on the atlas’s **Orbital pole** page and load the daily IERS 20 C04 file. The browser reads the Earth-fixed pole coordinates x and y, samples every seventh observation, removes a linear trend from each coordinate, and applies a Hann taper. It sums the squared sine and cosine projections of both coordinates across periods from 330 to 480 days. The annual search band is 350–380 days and the Chandler band is 400–455 days. [Daily IERS 20 C04 series](https://hpiers.obspm.fr/iers/eop/eopc04/eopc04.1962-now)

The snapshot covering 1962-01-01 through 2026-11-28 gave peaks of **365.0 days** and **433.5 days**. Before 2000 the peaks were 364.5 and 431.3 days. From 2000 onward they were 365.0 and 428.5 days. The quarter-day search grid controls where the peaks can be reported. Window length and variability within the record affect the fitted peaks, so the differences alone cannot establish a change in the Chandler mode’s physical period.

The daily pole-path slider shows a trailing 365 observations in Earth-fixed coordinates. Both axes share the same arcsecond scale within each selected interval. For the full snapshot, the two peak frequencies differ by about 0.158 cycles per year, giving a **6.3-year beat estimate**. This is the time for two idealized signals at those fixed frequencies to regain the same relative phase. The trail plots the original measurements, which can also contain drift, amplitude changes and other motions. A date for a phase coincidence would require phase estimates in addition to the two periods.

The alignment selector fits a mean, a linear drift and sine and cosine terms at both peak frequencies simultaneously in the two coordinates. It extracts the circular components that rotate from positive x toward positive y and finds when their angles agree. It lists only dates inside the fitted interval, rounded to the nearest day. The full snapshot’s latest fitted match is 2020-08-18, while the 2000-onward fit gives 2023-10-18. The difference shows how strongly the date can depend on the window and the fixed-frequency model. The daily display spacing does not express date uncertainty.

**Compare fitting windows** holds the selected interval’s periods fixed and refits the phases with trailing windows of 10, 15 and 20 years. With the full snapshot selected, the latest matches for those windows are 2021-11-19, 2022-08-24 and 2021-10-13, respectively. This comparison isolates sensitivity to the observations used in the phase fit. The spread is a model diagnostic and carries no statistical confidence level.

The alignment benchmarks above use the positive-x toward positive-y selection. The explorer now exposes both circular directions and defaults to positive x toward negative y. In the full IERS snapshot that direction has fitted annual and Chandler radii of 92.5 and 120.1 milliarcseconds, compared with 4.9 and 1.0 milliarcseconds in the opposite direction. The stronger components last align on 2022-01-30 in the full-record fit. These radii describe the coherent circular part of the entire window. Individual loops can have different sizes.

The pole path also shows the full fitted position for the selected day, combining both circular directions, the mean and linear drift. The displayed separation is the straight-line distance between the fit and the observed x/y point. On the full fit’s 2022-01-30 alignment, that gap is 108.8 milliarcseconds. The gap describes model error in position on that day. It does not give an uncertainty in the alignment date.

Across the 23,708 days used in that fit, the median separation is 63.9 milliarcseconds and the root mean square is 75.5 milliarcseconds. The separation on 2022-01-30 is at or above the separation on about 87% of days. The explorer reports that comparison for each selected date using all observations in the current fitting interval.

For the dominant direction, the median separation across all ten rounded fitted alignment dates is 61.1 milliarcseconds, compared with 63.9 on the other dates. This is a descriptive comparison from the same record used to fit the model. The small alignment sample and time dependence of the residuals limit what can be inferred about systematic differences.

Download the alignment CSV for the fitting interval, periods, radii, coordinates and separations on each listed date. The direction column is `-1` for positive x toward negative y and `1` for positive x toward positive y. The event TSV imports directly into CADENCE’s overlap explorer. Its event name and source retain the fit interval, direction and periods. Choose any overlap tolerance with the window sensitivity above in mind. The exported day is a rounded model estimate.

**Compare with other cadences** opens a search for the selected polar fit and modeled New Moon dates at a seven-day starting tolerance. The polar dates stay local to the tab. Download a research bundle to replay the search elsewhere with those fitted dates embedded.

### Worked overlap with New Moon and perihelion

Load the IERS snapshot in **Observed polar motion**, keep **Positive x toward negative y**, and export the event TSV. In **Overlap explorer**, import it and load the planetary, lunar and seasonal dates. Select the imported alignment series, **New Moon (ephemeris)**, and **Earth perihelion (ephemeris)**. Search through 2026-11-28. The tolerance is the maximum span between the earliest and latest of the three events in a match.

| Polar fit | Tolerance | Latest matching window | Witness dates |
| --- | ---: | --- | --- |
| Full record | 14 days | None | |
| Full record | 28 days | 2022-01-04 through 2022-02-01 | Perihelion January 4, fitted alignment January 30, New Moon February 1. The January 2 New Moon also gives a separate match ending January 30. |
| 2000 onward | 14 days | None | |
| 2000 onward | 28 days | 2022-12-27 through 2023-01-24 | Perihelion January 4, New Moon January 21, fitted alignment January 24, all in 2023. The three witnesses span 20 days. |

The latest answer changes when the pole fit changes. These windows measure calendar proximity among three series. The same computation can include other imported cadences.

#### How often does this happen after shifting the polar dates?

Count fitted alignment **days** with at least one three-way match within 28 days. Each alignment counts once, even if two New Moons produce different matching windows. Hold perihelion and New Moon dates fixed, shift the alignment dates together by every whole-day offset, and wrap shifted dates within the fitting interval. Then repeat the same count for each offset.

| Polar fit | Observed alignment days with a match | Shifts with at least that many |
| --- | ---: | ---: |
| Full record | 1 of 10 | 15,542 of 23,708 (65.6%) |
| 2000 onward | 1 of 4 | 6,048 of 9,829 (61.5%) |

One match is common under this shifted-date baseline. The calculation keeps the seasonal and lunar dates as archived and preserves the polar series spacing around the circle, with wraparound at the boundaries. The percentages are descriptive and depend on the chosen fit and tolerance. Reproduce the calculation from the repository root with `node scripts/check-polar-overlap.mjs PATH_TO_IERS_C04`.

#### Sensitivity to tolerance

The table distinguishes the count of observed alignment days with a match from the share of shifted series with **any** match. This keeps the baseline informative even at tolerances where the observed count is zero.

| Tolerance | Full fit matches (of 10) | Full fit shifts with any match | 2000-onward matches (of 4) | 2000-onward shifts with any match |
| ---: | ---: | ---: | ---: | ---: |
| 7 days | 0 | 10.7% | 0 | 4.6% |
| 14 days | 0 | 35.3% | 0 | 22.5% |
| 20 days | 0 | 50.2% | 1 | 41.8% |
| 27 days | 0 | 63.7% | 1 | 59.2% |
| 28 days | 1 | 65.6% | 1 | 61.5% |
| 30 days | 1 | 68.8% | 1 | 65.8% |
| 60 days | 4 | 100% | 1 | 99.8% |

The first match appears at 28 days for the full fit and at 20 days for the 2000-onward fit. At 60 days the full fit has four matching days, and 33.2% of shifts reach at least four. The check script reports both baseline counts for each tolerance.

#### Sensitivity to event choice

At 28 days, swapping New Moon for Full Moon keeps the observed count at one under both fits. Swapping perihelion for the December solstice yields zero matches with either phase, even though the shifted baseline stays similar. These are descriptive comparisons across related calendars.

| Lunar and annual events | Full fit matches | Full fit shifts with any match | 2000-onward matches | 2000-onward shifts with any match |
| --- | ---: | ---: | ---: | ---: |
| New Moon and perihelion | 1 | 65.6% | 1 | 61.5% |
| Full Moon and perihelion | 1 | 65.5% | 1 | 61.5% |
| New Moon and December solstice | 0 | 64.7% | 0 | 60.2% |
| Full Moon and December solstice | 0 | 64.7% | 0 | 60.3% |

#### What does the lunar phase add?

For each calendar day in the fitted interval, first check whether it lies within the tolerance of perihelion. Then check whether the day, perihelion and a New Moon all fit within a single window of that same width. The second count measures what the lunar requirement adds before looking at any particular polar alignment.

| Tolerance | Full fit eligible days, perihelion alone | Full fit eligible days, with New Moon | 2000-onward eligible days, perihelion alone | 2000-onward eligible days, with New Moon |
| ---: | ---: | ---: | ---: | ---: |
| 7 days | 969 | 291 | 400 | 114 |
| 14 days | 1,872 | 1,332 | 771 | 554 |
| 20 days | 2,646 | 2,471 | 1,089 | 1,026 |
| 28 days | 3,678 | 3,677 | 1,513 | 1,512 |

The New Moon requirement removes about 70% of perihelion-eligible days at seven days. At 28 days it removes just one day in each fitting interval. Across the four lunar and annual event combinations above, a 28-day search excludes at most three calendar days by adding the lunar phase, and the observed alignment counts stay the same as with the annual event alone.

#### A tighter comparison with lunar perigee

Replace Earth perihelion with **Moon perigee (ephemeris)** and use tolerances of one, three and seven days. The 2000-onward fit has two matches for New Moon at three days. Its 2002-11-01 alignment precedes both lunar events on 2002-11-04. Its 2023-01-24 alignment follows both events on 2023-01-21. The shifted-date baseline reaches two or more matches in 581 of 9,829 shifts (5.9%).

At the same three-day tolerance, the full-record fit has one New Moon match and about 55% of shifts reach one or more. The 2000-onward fit has zero Full Moon matches even at seven days. Because these alternatives were explored together and the polar dates depend on the fit, the 5.9% is a descriptive result for that particular comparison.

For a comparison across all six choices, rank each shift under each phase and tolerance by the share of shifts with at least its match count. For both the observed dates and every shift, keep the smallest of those six shares. In the 2000-onward fit, 1,948 of 9,829 shifts (19.8%) reach a best share as small as the observed one. In the full fit, 21,768 of 23,708 (91.8%) do. This comparison runs separately per fit and accounts for the six lunar tests described here.

## Cadences to add from Earth orientation and lunar geometry

| Cadence | Observable to add | First comparison |
| --- | --- | --- |
| Tidal changes in Earth’s rotation rate | [Measured length-of-day spectrum](../pole.html#length-of-day) | Recover the fortnightly and monthly terms from one daily file. A tide-corrected comparison would require the IERS zonal tide model. [IERS C04](https://hpiers.obspm.fr/eop-pc/products/combined/C04.html) · [IERS tidal rotation conventions](https://iers-conventions.obspm.fr/content/chapter8/icc8.pdf) |
| Lunar libration | [Libration longitude and latitude](../libration.html), with characteristic periods of about 27.55 and 27.21 days | Compare the exposed lunar edges at modeled Full Moons. [NASA longitude visualization](https://science.nasa.gov/svs/moon-essentials-libration-in-longitude/) · [NASA latitude visualization](https://science.nasa.gov/svs/moon-essentials-libration-in-latitude/) |
| Free core nutation | Celestial pole offsets relative to the conventional precession–nutation model | Compare the celestial-frame signal with the terrestrial-frame Chandler spectrum. [IERS Earth orientation conventions](https://iers-conventions.obspm.fr/content/chapter5/icc5.pdf) |

## Measuring length of day

Load the modern-format daily 0h UTC IERS 20 C04 file on **Orbital pole**, then open **Fortnightly and monthly changes in Earth’s rotation**. The length-of-day column is the deviation from 86,400 seconds. CADENCE retains daily samples, removes a linear trend, applies a Hann taper, and sums the squared sine and cosine projections across 13–15 and 26–30 days. Both panels share a relative power scale. [IERS C04](https://hpiers.obspm.fr/eop-pc/products/combined/C04.html)

The 1962-01-01 through 2026-11-28 snapshot peaks at **13.66** and **27.55 days**. The pre-2000 subset gives the same grid peaks. The 2000-onward subset gives **13.66** and **27.56 days**. These are consistent with the IERS zonal tidal terms in the two bands. The 0.01-day grid controls display precision. The comparison uses the published observations with tidal variations included. [IERS zonal tidal terms](https://iers-conventions.obspm.fr/content/chapter8/icc8.pdf#page=3)
