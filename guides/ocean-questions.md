# Ocean and atmosphere questions

[Harbor tides](../tides.html) compares two NOAA gauges. [Oceans and ENSO](../ocean-lab.html) lets you examine seasons, test a forecast rule, integrate a current spectrum and estimate a pressure adjustment. For annual ocean currents see the [M6 monthly comparison](ocean-cadences.md#m6-westward-flow-and-the-june-solstice).

<h2 id="q48">Which observable defines the exact time of a spring tide?</h2>

A spring tide is an interval of unusually large range near New or Full Moon. To assign a single time, specify **which range, which station and how ties are resolved**. The time of syzygy, time of the highest high water, and center of a maximum-range interval answer different questions.

CADENCE subtracts the lowest from the highest of 25 hourly values spanning 24 hours. It picks the earliest tied center within five days of phase. Near the [January 29, 2025 New Moon](../tides.html?phase=2025-01-29), Boston’s largest observed range was 3.74 m centered 65.4 hours after phase. San Francisco’s was 2.33 m centered 1.4 hours after. [Source, sampling and tie rules](ocean-cadences.md#harbor-tides-and-the-moon)

<h2 id="q51">Why can two low tides on the same day have different heights?</h2>

The tide combines constituents with different periods and phases. A once-daily contribution can raise one low water and lower the next when added to the twice-daily tide. The Moon’s changing declination helps produce this **diurnal inequality**. Each harbor responds differently because of depth, shape and friction. Wind and air pressure also affect measured heights. [NOAA on tidal cycles](https://oceanservice.noaa.gov/education/tutorial_tides/tides07_cycles.html) · [Harmonic constituents](https://tidesandcurrents.noaa.gov/about_harmonic_constituents.html)

[Select Boston low waters](../tides.html?water=-1#lag). On January 1, 2025 the hourly minima at 10:00 and 23:00 UTC were 0.696 and 0.190 m above local mean lower low water. The difference was 0.506 m. The NOAA prediction also has unequal lows. Weather is not required for the difference to appear.

<h2 id="q52">Why does the time between successive tides vary?</h2>

The principal lunar semidiurnal component M2 takes about 12.42 hours. The solar component S2 takes 12. Their relative phases shift from tide to tide. The maximum of a sum occurs when its **combined** slope crosses zero. A second constituent can therefore move a peak in time as well as change its height. Shallow-water distortion can make the interval from high to low different from low to high. [NOAA on tidal constituents and datums](https://tidesandcurrents.noaa.gov/publications/Understanding_Tides_by_Steacy_finalFINAL11_30.pdf#page=51)

Compare successive sampled highs in 2025. The middle 80% of the intervals span 12–13 hours at Boston and 10–15 hours at [San Francisco](../tides.html?gauge=9414290#lag). The predictions show the same rounded percentile ranges. The one-hour sampling grid limits precision.

<h2 id="q61">How long after the Moon is overhead does a given coast reach high tide?</h2>

Use the **local meridian**, since the Moon may never reach the zenith. Compare the time of high water with the preceding upper or lower crossing. [Measure the lag](../tides.html#lag) and try restricting the previous crossing to upper only.

Across 705 sampled Boston highs, the median delay from the preceding crossing was 11.2 hours. Compared with the **nearest** crossing, the median was −1.2 hours. Both statements can be true. For 704 highs at San Francisco, the corresponding medians were 10.8 and −1.0 hours. A small shift across a crossing can move the preceding-crossing delay from nearly 12 hours to nearly zero. The signed comparison helps expose this wrap.

The [Boston](https://tidesandcurrents.noaa.gov/stationhome.html?id=8443970) and [San Francisco](https://tidesandcurrents.noaa.gov/stationhome.html?id=9414290) positions use NOAA’s published coordinates. Astronomy Engine finds topocentric hour angle 0 or 12 hours at sea level. For each hourly high or low we require a complete seven-hourly-sample neighborhood and take the first occurrence of its maximum or minimum. Lag pairs each extremum with a transit, so a transit need not have exactly one match. Adjacent like-tide statistics omit gaps longer than 18 hours or interrupted by missing data. Percentiles interpolate sorted values. This is a study of [hourly levels](ocean-cadences.md#harbor-tides-and-the-moon). Use station tide tables for official predictions.

<h2 id="q50">What can periodic tides in Earth’s atmosphere tell us about the atmosphere?</h2>

The semidiurnal lunar tide provides a forcing with a known astronomical frequency. Its amplitude and phase in air pressure, temperature and wind can test models of air–sea exchange and vertical wave propagation. Solar heating also creates atmospheric tides, especially at 24 and 12 hours, so one daily observation can hide or alias these signals.

A [tropical buoy study](https://doi.org/10.1038/s41612-018-0033-9) used 38 Pacific and Atlantic moorings to detect a lunar temperature response over water. The expected scale was only about 0.01 K. A practical test fits both solar and lunar harmonics to long subdaily records, compares phase across sites and seasons, then tests the same fit against model output sampled at those times. A repeatable small harmonic alone gives little information about the weather on any single day.

<h2 id="q53">Why is canonical El Niño centered in the Pacific rather than another ocean basin?</h2>

**ENSO** names a coupled fluctuation of the tropical Pacific and the atmosphere. The Pacific has a vast equatorial warm pool in the west and an eastern cold tongue supplied by upwelling. The trade winds pile warm water westward, tilting the thermocline, the transition to colder water. Weaker winds can let warm water spread east, deepen the eastern thermocline and weaken cooling by upwelling. Convection follows the warming and can further weaken the winds. This reinforcing loop is called the Bjerknes feedback. [NOAA Pacific observations and feedbacks](https://www.pmel.noaa.gov/pubs/outstand/mcph1720/mcph1720.shtml)

Other oceans can support related feedbacks. The [Atlantic Niño](https://www.climate.gov/comment/3596) occurs in a smaller basin with different wave travel times and seasonal winds. The [Indian Ocean Dipole](https://psl.noaa.gov/data/timeseries/month/DMI/) uses a different east–west temperature contrast. The Pacific Niño 3.4 index measures neither of them.

<h2 id="q55">What ends an El Niño event?</h2>

The positive feedback has limits. During a warm event the winds and circulation redistribute upper-ocean heat. The equatorial band can lose part of its warm-water reservoir to higher latitudes. As the thermocline shoals, upwelling more readily returns cool water to the surface. Changes in the winds, equatorial waves, seasonal changes and surface heat loss all affect the timing. Some events fade to neutral, others give way to La Niña. [Jin’s recharge model](https://courses.seas.harvard.edu/climate/eli/Courses/EPS231/Sources/03-ENSO/2-delay-and-recharge-oscillators/Papers/Jin-1997.pdf) · [ENSO diversity review](https://doi.org/10.1175/BAMS-D-13-00117.1)

<h2 id="q56">How does El Niño Modoki differ from the conventional ENSO pattern?</h2>

A classic eastern-Pacific event has strong warming toward the Americas. An El Niño **Modoki** pattern concentrates warmth farther west in the central equatorial Pacific, flanked by relatively cool anomalies. Moving the warmest water moves convection and changes distant rainfall and circulation patterns. Remote effects vary by season and event.

One diagnostic is the [El Niño Modoki Index](https://www.jamstec.go.jp/aplinfo/sintexf/e/elnmodoki/about_elnm.html). Take the mean sea-surface temperature anomaly in 165° E–140° W, 10° S–10° N and subtract half the sum of two other means, one in 110°–70° W, 15° S–5° N and one in 125°–145° E, 10° S–20° N. This tests the spatial contrast missing from a single Niño 3.4 number.

Horizontal transport can have more influence in central events, while thermocline variations strongly affect eastern upwelling. Wind patterns and the initial subsurface state matter. Many events combine features, and different indices need not classify them identically. [Ashok et al.](https://doi.org/10.1029/2006JC003798) · [Capotondi et al.](https://doi.org/10.1175/BAMS-D-13-00117.1)

<h2 id="q59">How should an ENSO phase be assigned to a calendar year?</h2>

Classify **the rainfall season you actually study**. For December 1997 through February 1998, select [DJF 1998](../ocean-lab.html?year=1998&season=DJF#season). The center month is January 1998. For November–January, use the year of December. Keep the five-season run intact across New Year. The chosen window can be anywhere in the qualifying run.

The [NOAA ONI v5 table](https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/oni/v5/) gives +2.2 °C for DJF 1998, within a warm run from AMJ 1997 through AMJ 1998. By JJA 1998 the series is in a cool episode. Calling all of 1998 warm would misclassify those later months. If an annual statistic is essential, predefine a target season or report how many months belong to each phase. For real-time predictions do not use a run whose later seasons have yet to occur.

ONI here uses three-month Niño 3.4 anomalies from ERSSTv5 with moving 30-year bases. NOAA now uses the [Relative Oceanic Niño Index](https://www.cpc.ncep.noaa.gov/products/analysis_monitoring/enso/roni/) operationally. This RONI table uses ERSSTv6 and a 1991–2020 base, subtracts tropical-mean anomalies over 20° S–20° N and restores the original Niño 3.4 variability scale. Use one definition consistently. Atmospheric coupling also matters for NOAA declarations.

Run `python scripts/refresh-ocean-examples.py --indices` to rebuild the [snapshot](../data/enso-seasons.json). We retain both tables’ published values and historical phase markings for 1950–2025. In this snapshot the markings match runs of at least five overlapping three-month seasons ≥ +0.5 °C or ≤ −0.5 °C. Revisions can change historical classifications. The first and last runs may be clipped by the archive.

<h2 id="q54">How far ahead can warm and cool phases of ENSO be predicted?</h2>

Several months of useful guidance are possible, with no single reliable maximum lead. [IRI’s seasonal outlooks](https://iri.columbia.edu/our-expertise/climate/forecasts/enso/2024-september-quick-look/) give probabilities over nine overlapping seasons. Skill changes with starting month, event strength and what is predicted. Predicting through boreal spring is particularly difficult because temperature anomalies often weaken or change sign while individual wind events can affect the outcome. [NOAA on the spring predictability barrier](https://www.climate.gov/news-features/blogs/enso/spring-predictability-barrier-we%E2%80%99d-rather-be-spring-break)

[Try the persistence baseline](../ocean-lab.html#persistence). For DJF 1981–2025, carrying forward the preceding SON ONI value gives correlation 0.96 and root mean squared error 0.31 °C. Using the preceding MAM value with six full months between the windows gives 0.26 and 1.09 °C. Predicting zero throughout gives 1.08 °C. A positive correlation alone can coexist with worse errors than the zero forecast.

These are retrospective comparisons with revised series. To measure operational skill, archive actual issue dates and forecast probabilities, compare with what verified, group by season and lead, and test against persistence and climatology. Forecasts of local rain require separate verification.

<h2 id="q57">How can frequency bands in ocean-current measurements be identified from a time series?</h2>

For horizontal kinetic energy per unit mass, **average the two component power spectra**. With one-sided power spectral densities Sᵤ and Sᵥ the density is (Sᵤ + Sᵥ)/2. There is no extra squaring. Integrating over frequency gives half the sum of the component variances, subject to the segment means and window weights used here.

The spectrum of the time series (u² + v²)/2 answers a different question about fluctuations in instantaneous energy. In a circular current, u = A cos ωt and v = A sin ωt. Both components have a spectral line at ω, yet the instantaneous energy is constant A²/2. Squaring first would hide that motion.

[Inspect the M6 spectrum](../ocean-lab.html#spectrum). The 506 m current meter has 10,068 regularly spaced pairs of velocities from February 2017 through June 2019. The nominal 228 m ADCP subset used for the [monthly example](ocean-cadences.md#m6-westward-flow-and-the-june-solstice) has gaps. Treating its remaining samples as contiguous would change the clock.

1. Convert cm/s to m/s. Sample rate is 12 per day. The Nyquist frequency is 6 cycles/day. Motion above that can alias into the measured band.
2. Remove each segment’s mean, apply a periodic Hann window and transform each component. Divide squared Fourier magnitudes by sample rate times the sum of squared window weights. Double the positive interior bins, leaving zero and Nyquist single. Average complete segments with 50% overlap. [Welch method](https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.welch.html)
3. Take half the sum of component densities, in (m/s)² per cycle/day. Sum bins with centers in the closed band and multiply by bin spacing. At 1,024 samples there are 18 segments, spacing 0.01171875 cycles/day. The 1.8–2.1 band holds about **0.001152 m²/s²**, or 11.45% of the estimated total. Its largest bin is at 1.93359 cycles/day.

This peak is ambiguous. M2 has a period near 12.421 h. At 74.5949° S a free inertial oscillation has period one sidereal day divided by twice the absolute sine of latitude, about 12.413 h. The frequency separation is smaller than one default bin. A rotary spectrum, phase against a tidal prediction and neighboring depths would help identify contributions. [Ocean inertial motion](https://atoc.colorado.edu/~whan/ATOC5051/Online_Books/Stewart_pobook.pdf#page=143) · [Tidal periods](https://tidesandcurrents.noaa.gov/publications/Understanding_Tides_by_Steacy_finalFINAL11_30.pdf#page=51)

Source and changes — Darelius, E., Janout, M. A., Fer, I. and Sallée, J.-B. (2024), [Current velocity data from mooring M6 on the upper continental slope, east of Filchner Trough, February 2017 – February 2021](https://doi.org/10.1594/PANGAEA.964717), PANGAEA, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Run `python scripts/refresh-ocean-examples.py --m6 velocity.tsv.gz` on the downloaded tab-delimited file, compressed or plain. CADENCE selects nominal 506 m, verifies the grid and exports [two components](../data/m6-velocity.json). The source time zone is unspecified. The spectrum uses elapsed time only.

<h2 id="q58">How can the ENSO signal be removed from an ocean-bottom pressure record?</h2>

Estimate a **station-specific linear association** and check it on later data before subtracting anything. Bottom pressure responds to the mass of water and air above the sensor. Warming can raise sea level through expansion without a proportional increase in mass. Winds, coastal waves, bathymetry and circulation redistribute mass. Different sites can therefore have positive, negative or weak correlations. Sensor depth alone does not determine the sign.

[Try the pressure exercise](../ocean-lab.html#pressure). The default is synthetic pressure in hPa over real ONI values from 1990–2025. It contains a trend, annual oscillation, a 1.5 hPa/°C term using ONI three months earlier, and a seven-month oscillation. The example recovers a slope of 1.500 to three decimals. On later months the prediction error falls from about 1.833 to 0.426 hPa. This checks the method on known inputs, with no claim about a specific seafloor site.

- Start with quality-controlled consecutive monthly means on one calendar. Check for tides leaking into monthly means, instrument changes, atmospheric loading and drift. Use the same pressure units throughout.
- Fit intercept, linear trend, annual and semiannual sine and cosine terms, then a lagged index. The page estimates the coefficients jointly by orthogonalizing the columns on the first two thirds. It skips two months before checking the rest to separate overlapping index windows. A positive lag puts the index earlier. A centered index at lag zero includes the next month, so this is a retrospective adjustment.
- Subtract only the fitted slope times the lagged index. Keep both series. Check later-month error against the controls-only model. If subtraction makes performance worse, question the correction. Choosing a lag by trying many on that same check set consumes the holdout. Reserve another period for validation.
- Residuals can remain serially correlated. For inference, use temporal blocks, sensitivity to other lags and indices, independent instruments and a physical model. Other processes correlated with ENSO may be removed too. [Discussion of ENSO removal assumptions for SST](https://doi.org/10.1175/BAMS-D-24-0023.1)

The pressure tool processes pasted data locally. Its CSV records the input, subset, lagged index, fitted term and adjusted value. Page links retain settings only.
