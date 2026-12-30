# Variable stars, pulsars and transits

[Plan an observation](../light-curves.html#minima) or [start with the Kepler measurements](../light-curves.html#fold). Choose one clock before interpreting a shift. The observing planner uses approximate Earth times. Kepler measurements already refer to the Solar System barycenter.

<h2 id="q181">Which eclipsing binaries reach minimum brightness during my observing window?</h2>

Set a first local date, starting hour, duration and number of nights. Use the UTC offset in effect at your site. Split a search across a daylight-saving change. A window includes its start and excludes its end. The [example in California](../light-curves.html#minima) starts at 18:00 on 29 December 2026, UTC−8. Seven 12-hour windows return nine illustrative primary minima under the default cuts. Requiring at least two magnitudes reduces that to three.

The tool checks 20 binaries. For each it advances the reference heliocentric Julian date (HJD) by an integer number of periods and removes the projected Earth–Sun light time iteratively. It treats the underlying Julian day as UTC-like. It filters the midpoint by local time, geometric star altitude and solar altitude, with neither refraction nor a terrain mask. The catalog V magnitude range is a proxy for primary eclipse depth. A variable baseline or another light source can change the measured depth. No secondary eclipse is assumed at phase 0.5.

The [Mt. Suhora elements and catalog](https://www.as.up.krakow.pl/ephem/) include fits ending in different years. The planner uses selected primary or combined linear solutions from the text tables described by [Kreiner](https://www.as.up.krakow.pl/publ/k-2004.pdf). Algol uses a separate [VSX direction](https://vsx.aavso.org/index.php?revid=296937&view=detail.top) and the [rounded visual range](https://spider.seds.org/spider/Vars/betaPer.html). Check the newest observed minus calculated times, or O−C, before scheduling a run. A period error of one second repeated over 5,000 orbits shifts the prediction by 83 minutes. Leave time for both sides of the eclipse and a baseline.

<h2 id="q182">Where can I get updated maxima and minima for long-period variable stars?</h2>

The [AAVSO Bulletin](https://archive.aavso.org/aavso-bulletin/) stopped with the 2018–19 issue. Use the [AAVSO long-period group](https://aavso.org/group/long-period-variables/) and [BAV weekly brightness reports](https://bav-astro.eu/mira/vs_lp.php) to check current observations. BAV distinguishes observed averages, missing weeks and theoretical entries in parentheses. The update date of an observation table can be much newer than the prediction used beside it.

The [seven-star calculator](../light-curves.html#variables) starts from selected predicted maxima and approximate periods in the [2026 astronomical almanac, pp. 209–210](https://www.urania.edu.pl/pliki/almanach/2026/Bloki/GwZmiennMir.pdf). It uses the rise fractions listed in the [BAA’s 2024 Mira table](https://britastro.org/vss/mira_predictions.htm). A rise taking 42% of a cycle leaves 58% for fading from maximum to minimum. With W And’s 10 November 2026 forecast and 395.9-day period, this puts the minimum around 28 June 2027. The tool labels it as calculated. The almanac supplies only the starting maximum.

To update a window, first bracket a maximum with observations in one band on both sides. Check that the magnitude number falls as the star brightens. Enter the revised maximum. Each window uses the starting margin plus the assumed drift per elapsed cycle, rounded outward to whole days. Those choices describe your observing plan. They have no calibrated confidence level. Miras can change period, amplitude and shape from cycle to cycle.

<h2 id="q183">How do I fold brightness measurements at a trial period?</h2>

Take the measurement time, subtract a reference epoch and divide by the trial period. Subtract the floor of that number to keep its fractional part. This gives a phase from zero up to one even for times before the reference. Keep each brightness measurement attached to its phase. [Fold KIC 9832227](../light-curves.html#fold) using the [Kepler Eclipsing Binary Catalog](https://keplerebs.villanova.edu/overview/?k=9832227) period 0.4579485 days and epoch 120.951368 BKJD.

| Time (BKJD) | Relative flux (ppm) | Phase |
|---|---|---|
| 131.5121345 | −71,274 | 0.06104 |
| 131.5325690 | −74,876 | 0.10566 |
| 131.5530034 | −19,048 | 0.15028 |
| 131.5734376 | 25,252 | 0.19490 |

The graph plots mean flux in 60 phase bins, then draws a second copy with one added to phase so features spanning phase zero are easy to see. The two copies contain exactly the same observations. The [catalog epoch offset](https://keplerebs.villanova.edu/about/) is 2,400,000, while Kepler BKJD subtracts 2,454,833 from BJD on the TDB scale. Subtracting the wrong offset can displace every dip.

<h2 id="q184">Why do two period searches disagree for the same eclipsing binary?</h2>

A binary can have two similar eclipses per orbit. The strongest sinusoid can therefore occur at **twice the orbital frequency**, giving half the orbital period. Among three candidates, a fitted constant plus sine and cosine explains 91.16% of the variation at half the reference period, versus 0.61% at the full period. The 60-bin profile explains 91.44% at half and 91.87% at full period. Alternating structure can survive at the full period. A double-period fold can repeat both eclipses.

The scores are one minus the residual sum of squares divided by the sum of squares around the mean. Compare candidates within a column. A flexible profile spends more fitted parameters. These scores supply neither a false-alarm probability nor an exhaustive frequency search. See the [NASA archive discussion of period finding](https://doi.org/10.1086/672273).

Switch to [six hours per day](../light-curves.html?mask=night#fold). This imposed sampling pattern changes the power of the observation times at one cycle per day from about 0.000010 to 0.810074. That power is the squared length of the mean unit phasor of the timestamps at the specified frequency. A strong sampling frequency can create shifted copies of a signal. A harmonic can persist even with good time coverage.

<h2 id="q185">Can I estimate a changing period when the folded light curve is far from sinusoidal?</h2>

Use a phase template that preserves the asymmetric features. The [timing comparison](../light-curves.html#timing) builds 60 mean bins from the first 30 days and interpolates across the phase wrap. In subsequent 30-day blocks with at least 300 measurements, slide the template by up to ±0.1 cycle. Maximize normalized correlation and refine the peak with a parabola. Subtract the first block’s lag. Positive residuals indicate later arrivals.

A straight trend in the delays suggests a correction to the assumed constant period. Multiply its slope in seconds per day by the trial period in days. Curvature can indicate a changing period. For a fit with quadratic coefficient c in seconds per day squared, the first-order change in seconds per year is 2 × c × period × 365.25. The fits give each block equal weight.

Try an [injected change of three seconds per year](../light-curves.html?change=3#timing). On an in-memory copy, a time t days from the start receives an additional delay of 3 × t² divided by (2 × 365.25 × catalog period) seconds. The fitted apparent rate changes from about −0.151 to +2.864 seconds per year. This checks recovery of a known perturbation. Real changes in spot coverage, the template, clock conventions and gaps can affect timing. A short arc cannot establish precession or a merger. [A published timing reanalysis of this binary](https://doi.org/10.3847/2041-8213/aadc0d) illustrates why independent epochs matter.

<h2 id="q186">Can Earth’s annual motion change the period we observe from a pulsar?</h2>

Yes. Motion toward a pulsar shortens the apparent interval between arriving pulses. In the [example with a one-second clock](../light-curves.html#pulsar) and a source on the J2000 equator at right ascension zero, the geocentric interval varies by roughly a tenth of a millisecond either side of one second during 2025. The accumulated light-time correction itself ranges over hundreds of seconds.

Project the observer’s barycentric position onto the source unit direction and divide by light speed. **Add** this geometric correction to the arrival time at the site. To first order, multiply the barycentric period by one minus the corresponding projected velocity divided by light speed for the apparent period. The plot separates Earth’s center from a rotating site using Astronomy Engine vectors. Samples at the same UT each day miss the within-day cycle. Real [pulsar timing](https://doi.org/10.1088/1674-4527/ad484e) requires a consistent ephemeris, observatory clock, relativistic corrections and propagation model as well.

<h2 id="q187">How can I identify a planet’s transit when a folded light curve contains several dips?</h2>

[Compare the Kepler-18 signals](../light-curves.html#transits). The three linear reference solutions come from [Cochran and colleagues](https://doi.org/10.1088/0067-0049/197/1/7) via the [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-18%20b). Use each period and epoch, including when comparing the same set of samples.

| Planet | Period (days) | Epoch (BKJD) | Duration (hours) |
|---|---|---|---|
| b | 3.504725 | 133.5068 | 2.076 |
| c | 7.64159 | 334.0883 | 3.4872 |
| d | 14.85888 | 336.1776 | 3.679 |

The mask removes times within 0.7 of each other planet’s full duration on either side of its predicted center. Try switching it off. The wide graph shows a full fold with transit centered at 0.5. The close view compares even and odd cycle numbers using half-hour medians. Each depth subtracts the median within half a duration from the median one to two durations from center. Positive depth indicates dimming.

For planet c with masking, even and odd depths are roughly 2,056 and 2,039 ppm. At [half the period](../light-curves.html?planet=c&factor=0.5#transits) they become 2,048 and 28 ppm. One set lands between true events. Check the duration, number of events, coverage of each dip, nearby stars, secondary eclipses and transit timing variations. [Kepler validation](https://ntrs.nasa.gov/api/citations/20190002432/downloads/20190002432.pdf) used additional tests. None of these simple contrasts determines a false-positive probability.

<h2 id="q188">How can I estimate a planet’s transit probability from its stellar and orbital parameters?</h2>

For random orientations, absolute cosine of inclination is uniform. The [grazing-inclusive approximation](https://arxiv.org/pdf/1001.2010#page=3) starts with (stellar radius + planet radius) divided by semimajor axis, all in the same units. Multiply by (1 + e sin ω) divided by (1 − e²) for eccentricity e and the **planet’s** argument of periastron ω.

The [worked orbit](../light-curves.html#chance) uses 2.05 solar radii, 1.51 Jupiter radii and an assumed semimajor axis of 0.038 AU. The [nominal radii](https://www.astronomy.ohio-state.edu/pogge.1/Ast2292/Docs/NominalConstants.pdf) are 695,700 and 71,492 km. Circular geometry gives 26.99%. At e = 0.2 and ω = 90° the result is 33.73%. Change ω to −90° and it falls to 22.49%.

If inclination is measured, compare its absolute cosine with that threshold. At 80.8° the example meets the crossing condition. The random-orientation fraction answers a different question. To infer a semimajor axis from the period, supply the stellar and planetary masses in Kepler’s third law. For example 2.2047 days is about 0.00604 Julian years.

<h2 id="q189">Can I infer a planet’s mass from a transit light curve without radial velocities?</h2>

An isolated transit usually constrains a radius ratio through the depth and constrains geometry through duration, ingress and egress. For a small dark planet over a uniform stellar surface, a depth of 0.002 suggests a radius ratio near 0.045. It supplies no unique planet density or mass. The stellar density, impact parameter, limb darkening, eccentricity and light from other stars complicate the inference.

Mutual gravity can shift the transit times in a multi-planet system. Fit those shifts jointly, with uncertainties and an independent stellar mass scale, to constrain planet masses without requiring radial velocities in every case. [Timing analyses](https://doi.org/10.3847/0004-637X/828/1/44) must address tradeoffs between eccentricity and mass. The Kepler-18 discovery used several kinds of data. The simple folds here estimate depths and illustrate timing, without a dynamical mass fit.

## Reproduce the data

Run `python scripts/refresh-photometry.py` with NumPy, SciPy and Astropy. [Kepler data from NASA via MAST](https://archive.stsci.edu/kepler/publiclightcurves.html) use long-cadence DR25 quarters 1–4. Keep finite positive PDCSAP flux, finite times and zero quality flags. Divide binary flux by the median in each quarter. For Kepler-18 split at gaps longer than three sample intervals, drop runs shorter than 49 points and divide by a reflected 97-sample running median to reduce slow variations. This filtering can affect shallow features. The archive records flux as integer ppm relative to the baseline. The [photometry](../data/photometry.json) and [binary elements](../data/binary-minima.json) include source URLs and SHA-256 digests. A new source edition can change the examples.
