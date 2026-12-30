# Planet lineups and Jupiter’s moons

A tight group in the sky, a longitude crossing and an orbital resonance measure different things. [Run the planet comparisons](../planet-groups.html) or [search for visible conjunctions from a site](../conjunctions.html).

<h2 id="q151">How often do five planets fit inside 25° as seen from an inner planet?</h2>

From **Earth there are five runs** in 2000–2049 at six-hour spacing. The same experiment from Mars gives fourteen. [Repeat the 25° test](../planet-groups.html?step=6#lineup).

| Planet at the center | Runs | Tightest sample, UT | Widest pair there |
| --- | ---: | --- | ---: |
| Mercury | 1 | 2038-01-22 06:00 | 24.74° |
| Venus | 2 | 2003-08-22 18:00 | 19.22° |
| Earth | 5 | 2040-09-08 00:00 | 9.28° |
| Mars | 14 | 2034-10-30 06:00 | 12.13° |

Take simultaneous heliocentric positions from [Astronomy Engine 2.1.19](https://www.npmjs.com/package/astronomy-engine/v/2.1.19). Subtract the observer, normalize each of the other seven directions and take arccos of their pairwise dot products. Each of 21 groups of five has ten angles. Keep the group with the smallest maximum angle. This measures a diameter on the sphere. A 25° circle around a chosen center would use a different test.

Count contiguous qualifying samples, even across a membership change. Date the run by its first tightest sample. The search starts at 00:00 modeled UT on January 1 and stops before the following January 1 after the last year. Compare daily and six-hour grids. Both can miss short runs or merge close ones. No light delay, horizon, glare or magnitude cut is applied. A count over 50 years does not establish a recurrence period.

<h2 id="q152">Can I check an alleged Venus–Pleiades conjunction in 756 CE and list other close approaches?</h2>

**November 26 fails on either calendar.** From Earth’s center at noon on the ephemeris clock, Venus was 132.545° from Alcyone on November 26 Gregorian and 127.593° away on November 26 Julian, four days later. [Change the hour and calendar](../planet-groups.html#pleiades). The only local minimum that year was on May 26 Gregorian (May 22 Julian), about **5.200°** away.

Use the bright star Alcyone as a reproducible marker for the Pleiades. A different center or a particular member gives a different angle. During 701–800 CE, three minima fit 1°, 22 fit 3° and 63 fit 5°. The closest, 0.731°, occurred on March 18, 797 Gregorian (March 14 Julian). This test uses a minimum of angular distance. Matching ecliptic longitude alone can leave a large latitude gap.

**Reproduce it.** With NumPy, SciPy and jplephem 2.24 installed, run `python scripts/de441.py --part historical` and `python scripts/refresh-pleiades.py`. The script reads [JPL DE441](https://ssd.jpl.nasa.gov/planets/eph_export.html) and propagates [XHIP 17702](https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?-source=V/137D/XHIP&HIP=17702) from J1991.25 in a straight line using both proper motions, parallax and radial velocity. See [Anderson & Francis](https://arxiv.org/abs/1108.4971) for the catalog. It subtracts Earth’s position, iterates Venus light time four times, brackets daily minima and solves for zero slope. A half-day grid recovered all 167 minima within two seconds of the first computation and 0.00001° in separation.

That agreement measures numerical repeatability. Stellar extrapolation, omitted aberration and bending, and the choice of cluster marker limit interpretation. [The data](../data/pleiades.json) use barycentric dynamical time (TDB), with calendar labels computed from the same Julian day. Reconstructing local time from a historical report also needs Earth’s rotation and the site’s date convention.

<h2 id="q153">How can one retrograde loop produce three conjunctions with a particular star?</h2>

Mars moved east past Pollux, backed up past it and overtook it again. On the [relative longitude plot](../planet-groups.html#pollux) it reached roughly +12.6° in December 2024 and −6.6° in February 2025. Both turning points straddle zero, so the curve crosses zero three times.

| Modeled UT date | Longitude crossing | Actual sky separation |
| --- | --- | ---: |
| 2024-10-18 | eastward | 5.7° |
| 2025-01-22 | westward | 2.4° |
| 2025-03-31 | eastward | 4.0° |

Hold [Pollux](https://simbad.cfa.harvard.edu/simbad/sim-id?Ident=Pollux) at its rounded J2000 direction, 116.32896° right ascension and +28.0262° declination. Rotate it and the apparent geocentric Mars vector to the ecliptic of date. Bisect each daily sign change in longitude and check the full spherical angle there. This short example neglects stellar motion and annual aberration of the star. The [Abrams Planetarium diagram](https://www.abramsplanetarium.org/msta/Jan2025/2024-2025-MarsRetroEarthView.pdf) labels the October meeting on the 19th. Keep the date convention and crossing definition with a comparison. Equality in right ascension gives still other dates. The two lines of sight never have to coincide.

<h2 id="q154">Does the reported 79-year pattern in Mars–Deneb Algedi conjunctions survive a longer search?</h2>

**It repeats twice in the reported years under a calendar-day rule. The pattern breaks in other centuries.** [Try the Mars–star test](../planet-groups.html#mars-star). A meeting here means that Mars and the star have equal longitude as seen from Earth's center. Their latitudes can differ.

1. Mark each crossing whose calendar date is 543–553 days after the previous one. In 1877–2035 this marks 11 of the 85 crossings. The first mark, on 23 May 1877, uses the crossing on 24 November 1875.
2. Count every intervening crossing between successive marks. Starting in 1877 the counts are **8, 7, 7, 8, 7**. The span to 1956 falls 2.50 days short of 79 sidereal years. Move the slider to the mark in 1956. The same counts carry through to 2035, this time 2.38 days short.
3. Choose **2036–2999**. Only four of 44 windows pass the same timing and count tests. None of the 39 windows long enough to test the sequence twice passes both times. In **1000–1876** two of 36 such windows pass. Sliding windows share dates. These counts are descriptive.

| Years | All crossings | Westward | Marked | Five steps match | Two consecutive matches |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1000–1876 | 482 | 8 | 46 | 9 of 41 | 2 of 36 |
| 1877–2035 | 85 | 0 | 11 | 6 of 6 | 1 of 1 |
| 2036–2999 | 528 | 8 | 49 | 4 of 44 | 0 of 39 |

**What changes the result?** Choose [elapsed days](../planet-groups.html?marsBand=elapsed#mars-star). The gaps ending in 1909 and 1988 span 543 days by calendar subtraction but only 542.999 and 542.914 elapsed days. Both disappear from the marked set. The remaining nine marks cannot test a double. A [wider 500–600 day band](../planet-groups.html?marsEra=later&marsBand=wide#mars-star) gives four doubles in 59 later windows. Even with calendar dates, tightening the time allowance from seven days to one removes every match. These definitions matter.

**Why does anything recur?** In round numbers 42 Mars orbits take 28,853.16 days and 79 Earth orbits take 28,855.25 days. The two planets nearly regain their starting directions. Earth also moves far enough between successive Mars orbits to change when our line of sight crosses the star. A retrograde loop can add two extra crossings. In 2050 the model crosses east on 25 June, west on 4 August and east again on 18 October. The last two gaps are only about 40 and 75 days. The near return gives a useful prediction to test. Establishing a dynamical resonance would also require evidence about a resonant angle. [NASA Mars fact sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html) · [JPL sidereal year](https://ssd.jpl.nasa.gov/astro_par.html) · [Resonant motion](planet-questions.md#q73)

**How special is Deneb Algedi?** In the [whole 2,000-year search](../planet-groups.html?marsEra=entire#mars-star), expand **Compare other stars and coordinates**. At the default settings Deneb Algedi has 20 matches in 101 windows and four doubles in 96. None of the six comparison stars gives a match with the same narrow interval. Several have very few marks. The stars cluster in longitude and the interval was chosen for this particular star. This is a comparison against six alternative directions, with no probability assigned to the original discovery.

<h2 id="q155">Why can a magnitude calculation still make Venus bright near inferior conjunction?</h2>

Venus is then close to Earth, and its clouds can scatter sunlight forward. The [Mallama and Hilton visual magnitude fit](https://arxiv.org/abs/1808.01973) adds a distance term `5 log₁₀(r d)` to a phase law. Here r is Sun–Venus distance and d is Earth–Venus distance in AU. For 163.7° < α < 179°, the phase term is `236.05828 − 2.81914 α + 0.00839034 α²`, with the angle at Venus in degrees.

Imagine r = 0.72 AU and Earth 1 AU from the Sun. The cosine rule at α = 170° gives d = 0.283 AU. The distance term is −3.45 magnitudes, the phase term −0.71 and the total **−4.17**. At 178° the same geometry gives about −3.39. Stop before 179°. Extending this empirical polynomial to a perfectly dark hemisphere would overinterpret it. A bright integrated magnitude near the Sun says little about detectability against the sky.

<h2 id="q156">How did observations establish Mercury’s 3:2 spin–orbit resonance?</h2>

Rotation broadens a radar echo because opposite limbs approach and recede. For an equator-on spherical target, twice the one-way Doppler shift across both limbs gives a full bandwidth of about `8πR / (λ P)`, where P is the apparent rotation period. With a 2,440 km radius and 430 MHz carrier (wavelength about 0.697 m), 59 days gives roughly 17 Hz and 88 days about 12 Hz. Real fits account for viewing latitude, motion of the line of sight, scattering and delay across the disk.

[Pettengill and Dyce’s radar experiment](https://www.nature.com/articles/2061240b0) gave [59 ± 5 days](https://ntrs.nasa.gov/api/citations/19670017125/downloads/19670017125.pdf#page=70). Three rotations in two 87.97-day orbits require 58.65 days. The early estimate separated that candidate from synchronous rotation. [Subsequent feature tracking](https://ntrs.nasa.gov/api/citations/19680024678/downloads/19680024678.pdf) yielded 58.663 ± 0.021 days, a much tighter check. Resonant libration allows small departures from uniform rotation within an orbit.

<h2 id="q157">What does a chaotic rotation period mean for Saturn’s moon Hyperion?</h2>

Follow a crater through [Cassini’s Hyperion sequence](https://science.nasa.gov/photojournal/rough-and-tumble-hyperion-movie/). A measured angular speed gives an instantaneous timescale, 360° divided by degrees per day. A crater’s return also depends on the direction of the spin axis and the viewing geometry. For an irregular moon, Saturn’s gravity exerts orientation-dependent torques and the axis can tumble.

Fit the same brightness pattern separately in two observing intervals. Report the time spans, the candidate periods and the mismatch when the first fit predicts the second. A short-lived peak in brightness can be useful even though a single repeating orientation cannot be extrapolated. [NASA’s discussion of chaotic rotation](https://science.nasa.gov/resource/chaos-at-hyperion/) also explains why initial orientation matters. Period changes in a short, sparse light curve alone would be insufficient evidence for chaos.

<h2 id="q158">When are Jupiter’s moons hidden, eclipsed or casting a shadow on the planet?</h2>

[Choose a moon and date](../planet-groups.html#contacts). A transit or occultation is an overlap seen along the Earth–Jupiter direction. For a shadow transit or eclipse, switch to the Sun–Jupiter direction and include the Sun’s finite size. A single moon can be occulted and eclipsed simultaneously.

The model iterates Earth–Jupiter light time, evaluates [JupiterMoons](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#JupiterMoons) at emission, then projects each moon onto a plane through Jupiter. It uses a fixed [J2000 pole and oblate radii](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc) of 71,492 and 66,854 km, [JPL moon radii](https://ssd.jpl.nasa.gov/sats/phys_par/) and a nominal [solar radius](https://www.iau.org/static/resolutions/IAU2015_English.pdf) of 695,700 km. The sign of the depth selects front or back. The projected disk has a direction-dependent limb radius R.

For each shadow, start with the intervening body’s radius r. The dark cone at distance z behind it has radius `r − z (Rsun − r) / D`, with D the Sun–occulter distance. Check the first and last overlap along the projected radial direction. Sample every five minutes and bisect changes to within a second. The output rounds to minutes. This neglects penumbra, differences in light time within the system, the curved receiving surface and exact off-axis tangency. Grazing events can be missed.

| Io event in 2025, UT | Model | [Granada table](https://www.ugr.es/~astrofisica/observa-el-cielo/ene25/jupiter_table_en.pdf#page=4) |
| --- | --- | --- |
| Jan 25 occultation starts | 00:40 | 00:43 |
| Jan 26 transit ends | 00:04 | 00:05 |
| Jan 26 shadow ends | 01:09 | 01:10 |
| Jan 26 eclipse ends | 22:27 | 22:27 |

Allow several minutes and check which limb or center an almanac times. A shadow on the Sun-facing disk may be over the visible edge. Use [local sky conditions](../night-sky.html) separately.

<h2 id="q159">How does the ν₆ secular resonance differ from a 1:4 resonance with Jupiter?</h2>

The **ν₆ secular resonance** compares slow apsidal rates. Write the angle as `ϖ − ϖ₆`. Here ϖ is the asteroid’s longitude of perihelion and ϖ₆ is the phase of the Saturn-dominated sixth planetary mode. Near `g ≈ g₆` the difference evolves slowly and eccentricity can grow. The location near the inner edge of the main belt varies with inclination and the planetary configuration. See [Minton and Malhotra’s treatment](https://www.eaps.purdue.edu/minton/docs/ApJ%202011%20Minton.pdf).

For a **1:4 period ratio**, take an interior asteroid completing four orbits in one Jupiter orbit, often called the 4:1 mean-motion resonance. A planar eccentricity-type angle is `4λJ − λ − 3ϖ`, with λ the mean longitude. Its derivative involves the fast mean motions as well as apsidal drift. Kepler scaling puts the nominal orbit at `5.2 / 4^(2/3) ≈ 2.06 AU`. [Explore Kirkwood gaps with the Minor Planet Center](https://docs.minorplanetcenter.net/tutorials/notebooks/mpc_tutorial_orbit_kirkwood/). Similar semimajor axes can put both mechanisms in play. Follow both angles over time to check for bounded oscillation and compare the eccentricity history. A period ratio alone cannot classify the motion.

## Mars crossing method

[Question 154](#q154) · [Open the test](../planet-groups.html#mars-star) · [Crossing data](../data/mars-crossings.json) · [Source catalog](../sources/?q=mars-crossings.json)

**Define a meeting.** Use the geometric direction to a moving star from the geocenter and the light-time-corrected direction to the Mars system barycenter. Compare longitudes in the fixed J2000 ecliptic, with the [Horizons rotation](https://ssd.jpl.nasa.gov/horizons/manual.html) of 84,381.448 arcseconds. The RA alternative compares right ascensions in the J2000 equatorial frame. A westward crossing goes from positive to negative signed difference. Ignore the discontinuity at 180°. Store the full spherical separation independently. Neither visibility nor angular closest approach is required. Aberration and light bending are omitted.

**Propagate the stars.** Use [Anderson & Francis (2012)](https://arxiv.org/abs/1108.4971), [XHIP V/137D](https://vizier.cfa.harvard.edu/viz-bin/VizieR?-source=V/137D/XHIP) at J1991.25. Propagate each Cartesian position with constant space velocity from its parallax, two proper-motion components and radial velocity. Subtract the observer’s barycentric position. Out of 288 entries with visual magnitude at most 3.5, seven have catalog ecliptic latitude within 1° of HIP 107556, including the target. The fixed variant keeps its catalog position and includes annual parallax. The largest time difference between corresponding fixed and moving crossings in these data is about 15.5 hours in 2697. Stellar motion changes 38 of 1,095 Gregorian date labels over the whole interval. The number of matches is unchanged at the default settings. Look under **Compare other stars and coordinates** or read the moving-minus-fixed time shift in the CSV. These paths omit binary orbital motion and catalog errors. The test is sensitive to the crossing definition near a reversal.

**Measure a repeat.** Subtract the proleptic Gregorian date labels on the TDB clock or take the elapsed difference between the Julian dates. Endpoints are inclusive. An interval is assigned to the year of its later crossing. The earlier and later tests discard a gap that straddles their boundary. The original example uses the incoming gap to its first mark. To use one meeting per triple, retain the middle westward crossing and recompute all intervals. The complete table keeps the omitted rows.

- Start at every mark with five more available. Count the intervening crossings between each successive pair. Allow the sequence 8, 7, 7, 8, 7 to start at any of its five positions. The selected example reports whether it starts at the original position.
- Require the first and sixth marks to be within the chosen tolerance of `79 × 365.25636` days apart. A double uses eleven marks. The two windows must start five steps apart, follow the same rotation and pass the timing test separately. Overlapping windows and the different gap rules are dependent.
- Download all rows for the selected years to reconstruct the test. The CSV includes the retained predecessor time, direction, triple membership and exclusions. [Compare the crossings with one or two other events](overlap.md#a-three-event-search-with-mars). The two TSV links export the retained dates or the dates that end marked gaps for [Find overlaps](../overlap.html#event-file). Avoid counting matches of a subset against itself. TDB is an ephemeris clock. Calendar labels can differ from local civil or UTC dates.

**Reproduce the data.** The source is [Park et al. (2021)](https://doi.org/10.3847/1538-3881/abd414), [JPL DE441](https://ssd.jpl.nasa.gov/planets/eph_export.html). With NumPy and jplephem 2.24 installed, run the following from the repository. The first command caches the required ephemeris ranges. The second retrieves the VizieR sample if absent, checks the normalized rows and compares regenerated output with the packaged data. Both sources were retrieved on 29 December 2026.

~~~text
python scripts/de441.py --part mars-early --part mars-late
python scripts/refresh-mars-crossings.py
~~~

The two sampling grids use one day and half a day, offset by a quarter day. Each inserts nearby turning points before bisecting sign changes. The two searches returned the same directions and times within 0.001 seconds over all 10,122 rows across the nine variants. Each stored row gives Julian date TDB, direction (+1 east, −1 west) and separation in degrees. Stored precision and numerical agreement do not describe physical uncertainty. The [Horizons API](https://ssd-api.jpl.nasa.gov/doc/horizons.html) gave light-time-corrected Mars vectors within one meter of the local calculation for 38 times, using the same DE441 solution. Add the optional `--horizons` flag to the second command to repeat that network check. The original catalog table and ephemeris kernels stay outside the site.

**Check the counting independently.** After building, run `python scripts/check-mars-patterns.py` with Node on the path. The script subtracts Gregorian dates and uses decimal arithmetic for elapsed days. It groups triples by their observed spacing and tests ten successive counts directly. It checks the marked dates and all 40,956 single and double tests across 648 settings. It uses the same crossing data as the page. Only the counting procedure is independent.
