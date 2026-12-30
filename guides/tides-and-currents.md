# Tide timing, currents and weather

[Run the four ocean experiments](../ocean-rhythms.html). A phase date, a tide-gauge height, an equilibrium calculation and a measured underwater velocity each answer different questions.

<h2 id="q131">How often do perigean spring tides occur under a stated timing rule?</h2>

The count depends on how close to perigee a New or Full Moon must fall. [Try the timing rule](../ocean-rhythms.html#perigee). Among 742 New and Full Moons from 2001 through 2030 in modeled UT, these are the counts.

| Absolute phase–perigee difference | Qualifying phases | Mean per year |
| --- | ---: | ---: |
| Up to 24 hours | 115 | 3.83 |
| Up to 36 hours | 167 | 5.57 |
| Up to 48 hours | 211 | 7.03 |

[NOAA describes the physical effect](https://oceanservice.noaa.gov/facts/perigean-spring-tide.html). The numerical cutoffs here are selectable study definitions. The search finds [Astronomy Engine](https://www.npmjs.com/package/astronomy-engine/v/2.1.19) distance minima on both sides of each phase, including across year boundaries. It counts the phase once if the nearer minimum lies inside the inclusive window. A negative offset means phase came first.

At Boston, April 27, 2025 New Moon fell about 3.2 hours after perigee. The largest nearby observed range was 4.242 m and the corresponding maximum in the prediction series was 4.172 m. These peaks can occur at different times. The six complete 2025 windows inside the 36-hour cut averaged **4.157 m observed**, versus **3.406 m** for the other 18. With a small sample, season, local conditions and multiple choices of cutoff all matter.

For each station record take the largest minus smallest of 25 hourly heights, then maximize that range over centers within five days of phase. Exclude a phase from the group means if any expected center lacks a full window in either record. [Gauge definitions, datum and source URLs](ocean-cadences.md#harbor-tides-and-the-moon) · [Inspect individual peaks](../tides.html). A large range alone cannot predict a particular high-water level or coastal flooding.

<h2 id="q132">Why do some Gulf of Mexico locations get one high tide on a lunar day?</h2>

A local basin responds differently to the once-daily and twice-daily forcing. Compare the amplitudes of K1 and O1 with M2 and S2. Their sums give a simple form ratio `(K1 + O1) / (M2 + S2)`.

| NOAA gauge and averaging period | K1 (m) | O1 (m) | M2 (m) | S2 (m) | Ratio |
| --- | ---: | ---: | ---: | ---: | ---: |
| [Pensacola, 8729840, 2018–2022](https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/8729840/harcon.json?units=metric) | 0.125 | 0.122 | 0.017 | 0.005 | 11.23 |
| [Boston, 8443970, 2015–2019](https://api.tidesandcurrents.noaa.gov/mdapi/prod/webapi/stations/8443970/harcon.json?units=metric) | 0.143 | 0.116 | 1.371 | 0.208 | 0.16 |

Pensacola’s daily components are comparable to Boston’s. Its semidiurnal response is much smaller, so a single dominant high and low can emerge. Basin geometry, water depth, rotation and dissipation affect which frequencies are amplified. Phases and additional harmonics determine the precise number of turning points on a given date. [NOAA constituent guide](https://tidesandcurrents.noaa.gov/about_harmonic_constituents.html) · [Diurnal and mixed tides](https://oceanservice.noaa.gov/education/tutorial_tides/tides07_cycles.html)

<h2 id="q134">How much does dry land move in response to lunar tides?</h2>

Solid ground can move **tens of centimeters** vertically. [NASA gives an example around 30 cm](https://science.nasa.gov/earth/climate-change/the-fingerprints-of-sea-level-rise/). The lunar and solar potential deform the solid Earth. There are horizontal displacements too. The oceans also load the crust as water redistributes. [IERS displacement models](https://iers-conventions.obspm.fr/content/chapter7/icc7.pdf) treat these contributions separately.

A tide gauge measures water relative to a benchmark attached to land. If the sea surface rose 20 cm in a geocentric frame while the benchmark rose 5 cm, the gauge change would be 15 cm. To compare with satellite heights, specify a reference frame and consistent solid-Earth, loading and permanent-tide conventions.

<h2 id="q135">On a water-covered spherical Earth, how would tidal amplitude vary with latitude?</h2>

[Try the equilibrium ocean](../ocean-rhythms.html#equilibrium). With the Moon on the equator and 384,400 km away, the ideal peak-to-trough range at the equator is about **54 cm**. At either pole the daily range vanishes for fixed lunar declination. Away from zero declination the two daily maxima can have different heights. Test both signs of the latitude.

Compute `cos Z = sin φ sin δ + cos φ cos δ cos H` for latitude φ, lunar declination δ and local lunar hour angle H. The [Rust model](../model.rs) returns `GM R² (3 cos² Z − 1) / (2 g D³)`, where GM = 4.9028 × 10¹² m³/s² for the Moon, R = 6,371 km, g = 9.81 m/s² and D is lunar distance. Convert lengths to meters. This is the leading degree-two term of the [equilibrium tide](https://courses.seas.harvard.edu/climate/eli/Courses/EPS131/Sources/more/Tides/equilibrium-tides.pdf).

The reference is the global mean of an instantaneous static surface on a rigid sphere. Real water cannot adjust instantaneously. This calculation excludes the Sun, solid-Earth deformation, ocean self-attraction and loading. [Use the harbor comparison](../tides.html) for actual water levels.

<h2 id="q136">How do I recover Madden–Julian Oscillation phase from RMM1 and RMM2?</h2>

[Enter RMM1 and RMM2](../ocean-rhythms.html#rmm). Use the two-argument arctangent. The quotient RMM2/RMM1 on its own loses the quadrant. For x = RMM1 and y = RMM2 the amplitude is `hypot(x,y)`. Convert atan2(y,x) to degrees, add 180°, wrap into [0°, 360°), divide by 45, take the floor and add one.

This assigns phase 1 just below the negative horizontal axis, phase 3 on the negative vertical, phase 5 on the positive horizontal and phase 7 on the positive vertical. The lower edge of each sector is included. At (0,0) there is no direction. A phase inside the unit circle is a weak signal. [Wheeler and Hendon’s original phase diagram](https://www.bom.gov.au/climate/mjo/about/WH04.pdf#page=13)

For January 17, 2024, (2.7293062, −0.0031436) gives phase 4. Rounding the second coordinate to zero would put it in phase 5. Run `python scripts/refresh-rmm.py` with NumPy and SciPy to read the [Bureau of Meteorology RMM NetCDF via IRI](https://iridl.ldeo.columbia.edu/SOURCES/.BoM/.MJO/.RMM/data.nc). The archive may require access through a data library. The calculation matched all **18,552 valid daily phases** from June 1, 1974 through December 31, 2025, excluding 290 rows with absent or invalid data. The [offline check](../data/rmm-checks.json) keeps the nearest 2024–25 example to a sector boundary in each phase. Different MJO indices can use different axes.

<h2 id="q139">Where can I get current data frequent enough for a monthly ocean-current rose?</h2>

[Build a current rose](../ocean-rhythms.html#rose) from the southern Weddell Sea. The [M6 archive](https://doi.pangaea.de/10.1594/PANGAEA.964717) contains east–west and north–south velocities. The [included 506 m subset](../data/m6-velocity.json) covers February 25, 2017 to June 13, 2019 every two hours. Credit Darelius, Janout, Fer and Sallée (2024), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). CADENCE selects the depth, pairs velocities and bins them by source month. The source time zone is unspecified. The [228 m monthly comparison](ocean-cadences.md#m6-westward-flow-and-the-june-solstice) uses a different instrument series.

For eastward U and northward V in cm/s, compute speed as `hypot(U,V)` and bearing **toward** as `atan2(U,V)` in degrees clockwise from north. Wrap to 0–360°, add 11.25° and bin into 16 sectors. A zero vector has no bearing. Exclude it from the directional denominator. Speed bins include the lower bound and exclude the upper one. The rose pools retained samples, so a partial month has less weight.

The three March records have 372 samples each. Of 1,116 vectors, 377 point west and another 377 west-northwest. For a different location, [Copernicus Marine’s global physics product](https://data.marine.copernicus.eu/product/GLOBAL_ANALYSISFORECAST_PHY_001_024/description) includes hourly surface currents. Check depth, grid orientation, coverage and whether tides are represented before using a gridded field. A deep mooring and a surface model answer different questions.

<h2 id="q140">What distinguishes interannual, intra-annual and intraseasonal variability in ocean records?</h2>

**Intraseasonal** variability unfolds within a season. The [MJO](https://www.climate.gov/news-features/blogs/enso/what-mjo-and-why-do-we-care) is commonly studied on roughly 30–60 day scales. **Intra-annual** includes changes within one year, such as the contrast between March and June. **Interannual** compares years, preferably the same season to reduce seasonal confounding. Annual refers to a one-year recurrence.

On the [same M6 chart](../ocean-rhythms.html#rose), inspect short changes inside a month, then compare different months of 2018. Select March across years. Its mean eastward components were −15.70, −18.71 and −17.42 cm/s in 2017, 2018 and 2019. A calendar-month mean suppresses tides and smooths shorter variations. One sample per month cannot resolve a 30-day oscillation. Use the [original two-hour spectrum](../ocean-lab.html#spectrum) for high frequencies. The 29 calendar months here are too few to establish a stable multi-year period.
