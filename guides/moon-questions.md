# The Moon, its moving edges and eclipse returns

[Open Lunar windows](../lunar-windows.html) to find lit terrain, compare monthly turns, and test eclipse patterns. [Eclipse geometry](../eclipse-geometry.html) follows individual New and Full Moons. [Local eclipses](../observing-cadences.html) uses your position on Earth.

<h2 id="q31">Was lunar libration established by observation first or predicted mathematically?</h2>

**Observation came before the documented quantitative predictions.** A 1611 note by Thomas Harriot may describe the effect. Galileo gave a qualitative account in 1632. Lunar maps and repeated measures of the gap between Mare Crisium and the limb gave observers something to compare. Elias von Löwen was already predicting the longitude effect in 1650, before Hevelius’s 1654 predictions. These dates distinguish a possible early sighting, publication and a testable forecast. The priority of the first sighting is less secure. [Historical study of von Löwen and Hevelius](https://doi.org/10.1177/00218286241240072) · [History of lunar observations](https://www.mdpi.com/2076-3263/9/1/5)

<h2 id="q33">What physical and viewing effects contribute to lunar libration?</h2>

The Moon turns once relative to the stars in about 27.32 days. Its orbit speeds up near perigee and slows near apogee. That mismatch with its more even spin reveals a little extra terrain alternately east and west. The spin axis is tilted to the orbital normal, letting us look alternately over each pole. These are optical effects. A site moving with Earth adds a daily change of viewpoint. Gravitational torques also cause smaller, real departures of the Moon’s rotation from uniform spin, called physical librations. The longer 29.53-day month measures the return of sunlight to the same phase.

Watch the edge of the disk through two [modeled Full Moons](../libration.html). A feature can become easier to see even when the illuminated fraction is almost unchanged. [NASA on phases and libration](https://science.nasa.gov/moon/moon-phases/) · [JPL lunar orientation and ephemerides](https://ssd.jpl.nasa.gov/horizons/manual.html)

<h2 id="q32">How can lunar libration values be retrieved from JPL Horizons?</h2>

Use a **Horizons observer table**. Choose target Moon (301), center Earth’s center (500@399), a UT time interval and quantities **14** and **15**. Quantity 14 gives the lunar longitude and latitude directly under the observer, a useful measure of combined apparent libration. Quantity 15 gives the point under the Sun. For this target, map east-positive longitudes above 180° to signed values by subtracting 360°. These are surface coordinates. The orientation of north on an image is a separate angle.

For 2026-01-03 00:00 UT the geocentric sub-observer point is about +2.505°, −5.926° and the subsolar point +8.270°, −1.313°. [Run the JPL query](https://ssd.jpl.nasa.gov/api/horizons.api?format=text&COMMAND=%27301%27&CENTER=%27500%40399%27&EPHEM_TYPE=%27OBSERVER%27&QUANTITIES=%2714%2C15%27&CSV_FORMAT=%27YES%27&START_TIME=%272026-01-03%27&STOP_TIME=%272026-01-04%27&STEP_SIZE=%272h%27). Switch the center to a site on Earth for local work. At 0° E, 51.48° N at that instant the first pair becomes +2.466°, −5.514°. [Horizons manual](https://ssd.jpl.nasa.gov/horizons/manual.html) · [API settings](https://ssd-api.jpl.nasa.gov/doc/horizons.html)

<h2 id="q45">How can an observer find when libration exposes a feature near the lunar limb while sunlight illuminates it?</h2>

Try the [lunar limb search](../lunar-windows.html#limb). Its initial point is the center of [Mare Orientale](https://planetarynames.wr.usgs.gov/Feature/3685), 94.67° W, 19.87° S. From Greenwich, the first qualifying sample is **June 7, 2026 at 02:00 UT**. The Moon is 14.1° up. At the feature, the observer is only 1.5° above the local horizon and the Sun is 64.9° up. Requiring 2° of clearance removes this sample. Days either side of a maximum can work, depending on all three angles.

Run `python scripts/refresh-lunar-sites.py` for Horizons at sea level in Greenwich, San Francisco and Sydney. The [samples](../data/lunar-sites.json) keep two-hour steps in 2026 with airless Moon altitude ≥10° and a Sun flag of nautical twilight, astronomical twilight or night. The script requests quantities 4, 14, 15, 20 and 10. In angles on a sphere, the cosine of the central angle γ to a point is sin φ sin φ₀ + cos φ cos φ₀ cos(λ − λ₀). Use this once for the observer and once for the Sun.

For observer range D the elevation is atan2(D cos γ − R, D sin γ) with lunar radius R = 1,737.4 km. For parallel sunlight use 90° − γ. A low angle means strong foreshortening. The model ignores terrain and Earth’s shadow. Recheck the best times at finer steps, check [eclipse dates](../eclipse-geometry.html), and examine a relief map before planning an observation. [JPL satellite radii](https://ssd.jpl.nasa.gov/sats/phys_par/)

<h2 id="q42">How do lunar standstill dates shift when folded onto a monthly cycle?</h2>

A monthly turn here is a local maximum or minimum in geocentric declination. A **major or minor standstill** usually refers to the long cycle of particularly large or small monthly excursions. [Compare that envelope](../lunar.html) with the [monthly phase plot](../lunar-windows.html#turns).

From 2008 through 2026 the model finds 254 northern turns. Against a fixed 27.321661-day sidereal month, 132 intervals are shorter and 121 longer. The interval minus that month ranges from about −2.8 to +4.6 hours. Against the 29.530589-day phase month all 253 intervals are shorter. Apparent reversals depend on which clock you fold by. A jump across the edge of the plot can simply be phase wrapping.

The plot uses the fractional part of (t − first turn) / period. The table also gives t − first turn − n × period for turn number n starting at zero. We rotate Astronomy Engine’s geocentric lunar vector into the equator of date, bracket extrema with daily samples and narrow each bracket below 0.0001 day. Halving the grid moved no turn by more than four seconds in this run. That is a numerical check on the same model. Local moonrise directions also depend on parallax, horizon and latitude. [NASA on lunar orbital periods](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html) · [Astronomy Engine 2.1.19](https://www.npmjs.com/package/astronomy-engine/v/2.1.19)

<h2 id="q34">How does the 18.6-year lunar nodal cycle differ from the Saros of just over 18 years?</h2>

The **18.6-year nodal cycle** tracks the westward turn of the Moon’s orbital plane around the ecliptic pole. It changes the range of declinations and rise directions. A **Saros** of about 18 years and 11 days tracks a return of phase, distance and position relative to a node. The node can move substantially between eclipses of one family. The Saros uses the moving node as a reference. [NASA’s lunar orbit guide](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html) · [Saros geometry](https://eclipse.gsfc.nasa.gov/LEsaros/LEperiodicity.html)

<h2 id="q41">How long was the lunar month in the distant past?</h2>

A month from New Moon to New Moon lasted about **27.9 modern days** during the Elatina glaciation. That was about **30.5 days on Earth at the time**. Those are two ways to measure the same interval. Earth was spinning faster and each local day lasted about 21.9 hours.

[Run three lunar clocks together](../lunar.html#ancient-month). At the end of one modeled Joffre month the modern Moon would be close to last quarter in this shared-start illustration. The real Moon occupied those orbits at very different times.

| Evidence | New Moon to New Moon in 24-hour days | Same interval in the era’s local days | Return relative to the stars in 24-hour days |
| --- | ---: | ---: | ---: |
| Joffre, 2.46 billion years ago, inferred orbit | 22.2 | 31.5 | 20.9 |
| Elatina and Reynella, roughly 640–635 million years ago, tidal layers | 27.9 | 30.5 | 25.9 |
| [Present means](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html) | 29.53 | 29.53 | 27.32 |

**What did people measure?** The Australian [tidal-layer analysis](https://www.eoas.ubc.ca/~mjelline/453website/eosc453/E_prints/1999RG900016.pdf#page=11) estimates 13.1 ± 0.1 phase cycles per year. Dividing a 365.25-day reference year by 13.1 gives 27.9 modern days. The study used an age of about 620 million years. The [Geological Survey of South Australia](https://www.energymining.sa.gov.au/industry/geological-survey/mesa-journal/previous-feature-articles/new_hallett_cove_geological_map) places the glaciation around 640–635 million years ago. The layer ratios are what enter this calculation.

For the older [Joffre iron formation](https://doi.org/10.1073/pnas.2117146119), researchers inferred the Earth–Moon distance and length of day from sedimentary cycles and a model for precession. CADENCE converts that distance to a mean orbit. Varying the reported distance across its quoted spread gives about **21.5–22.9 modern days** per phase cycle. This is a model estimate. It does not date a particular full Moon or tell us exactly how fast the Moon receded between these records. [See the calculations and limits](lunar.md#ancient-months).

**What about four billion years ago?** In the [AstroGeo22 tidal model](https://astrogeo.eu/astrogeo22-a-4-429-ga-lunar-ephemeris/), CADENCE estimates a sidereal orbit of about 12.0 modern days, or 25.7 local days. A phase cycle takes about 12.4 modern days, or 26.6 local days. The distinction matters when counting how many local days the Moon took to go around Earth. This answer depends on a specific model of tides and rotation. [Inspect the model and its limits](../lunar.html#lunar-history).

<h2 id="q43">How much does the eccentricity of Earth’s orbit change the length of the synodic month?</h2>

About **an hour and a half either way** in a controlled three-body experiment near today's eccentricity. The change depends on where Earth and the Moon start. CADENCE compares one New Moon to the next in two otherwise matched calculations. One starts with Earth's orbital eccentricity at 0.0167 and the other starts with a circular orbit.

[Try the paired experiment](../lunar.html#month-orbit). Start the Moon at perigee. With Earth at perihelion the month is 91.5 minutes longer than the circular reference. Select **At aphelion** and it is 88.3 minutes shorter. With 72 Earth angles and 24 Moon angles, the differences on this grid range from −96.3 to +100.2 minutes.

Near perihelion the direction of the Sun in Earth's sky advances more rapidly. The Moon has farther to go to catch it. The Sun also pulls differently on the Moon and Earth. Choose **Separate Kepler orbits** to see the effect of the changing solar direction alone. [NASA’s explanation of lunation changes](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html) also describes the role of the Moon’s own eccentricity and shifting perigee.

These numbers estimate the effect of changing one initial orbit. They do not give the total variation of observed months or a correction to add to every calendar month. Eccentricity alone leaves the two-body orbital return time unchanged at fixed semimajor axis. It changes how quickly different arcs are covered. [Reproduce the calculation](lunar.md#paired-lunations).

<h2 id="q40">What orbital geometry determines how long an eclipse season lasts?</h2>

Take the full angular width around a node that permits the required shadow contact and divide it by the relative speed of the Sun and the node. On average the Sun moves east by about 0.986° per day while the nodes move west by 0.053° per day. The two nodes give a season center about every 173 days. The boundary depends on inclination, distance, disk size, and whether a contact with the outer penumbra counts. [NASA on eclipse seasons](https://eclipse.gsfc.nasa.gov/LEsaros/LEperiodicity.html)

A season can include different types of eclipses. The time between its first and last observed events is a different measurement. Compare the [events in a cluster](../eclipse-geometry.html) with the [window admitting the inner shadow](../lunar-windows.html#shadow).

<h2 id="q39">How long can a lunar-eclipse season last if penumbral eclipses are excluded?</h2>

**About 19.4 to 23.7 days** under one explicit moving-plane definition. In 1900–2100 the median of 423 modeled windows by midpoint year is 21.11 days. This is the interval in which a Moon *somewhere on its instantaneous orbital plane at its current distance* could touch the umbra. A Full Moon still has to occur in the right place. Only 290 windows contain an Astronomy Engine partial or total lunar eclipse peak.

At each time let D and S be the geocentric Moon and Sun distances. Use a spherical Earth of effective radius E = 6,378.1 × 86/85 km (Danjon enlargement), Moon radius M = 1,737.4 km and Sun radius R = 695,700 km. The umbra narrows at angle asin((R − E)/S). The greatest center offset from the antisolar line for contact is asin((E + M)/D) minus that angle. Compare with asin(|n · s|), where n is the unit normal from the lunar position crossed with velocity and s points toward the apparent Sun. [Shadow conventions](https://eclipse.gsfc.nasa.gov/OH/OHres/LEshadow.html) · [Nominal radii](https://www.astronomy.ohio-state.edu/pogge.1/Ast2292/Docs/NominalConstants.pdf) · [Moon radius](https://ssd.jpl.nasa.gov/sats/phys_par/)

Run `node scripts/refresh-lunar-windows.mjs --verify`. The generator brackets crossings every half day and bisects them. Quarter-day checks recover the same [windows](../data/lunar-windows.json) at the stored precision. The moving plane, spherical shadow and atmospheric rule are approximations. A grazing partial peak on **June 13, 1900** in Astronomy Engine falls outside by 0.34 arcseconds. NASA also lists this date among events whose classification changes with the shadow convention. [NASA Five Millennium Canon of Lunar Eclipses, table 1–5](https://eclipse.gsfc.nasa.gov/5MCLE/5MKLE-214173.pdf#page=18)

<h2 id="q35">Does a difference of 40 in Saros series numbers indicate a real relationship between them?</h2>

Yes, through the **numbering of lunations**. For two eclipses of the same class (both lunar or both solar), one lunation advances the family label by 38 modulo 223. A difference of 40 corresponds to 48 lunations modulo 223 because 48 × 38 = 8 × 223 + 40. Most intervening lunations have no eclipse. Only families actually producing eclipses get catalog entries. [NASA on the numbering system](https://eclipse.gsfc.nasa.gov/SEsaros/SEperiodicity.html)

The last eclipse of lunar [series 89](https://eclipse.gsfc.nasa.gov/LEsaros/LEsaros089.html) was July 23, 1347, lunation −8070. The first of [series 129](https://eclipse.gsfc.nasa.gov/LEsaros/LEsaros129.html) was June 10, 1351, lunation −8022. Those are 48 apart. But series 89 began in 67 CE while [series 49](https://eclipse.gsfc.nasa.gov/LEsaros/LEsaros049.html) continued through 81 CE. The gap there is 48 − 223 = −175 lunations. Lifetimes vary, so 40 does not specify how many families must be active at once.

<h2 id="q36">What explains a 2,422-day gap between eclipses assigned to different Saros series?</h2>

Both August 21, 2017 → April 8, 2024 (145 → 139) and August 2, 2027 → March 20, 2034 (136 → 130) are **82 lunations**. That is roughly 2,421.51 days, close to 89 node-to-node months of 2,421.89 days. The family label changes by 82 × 38 modulo 223, equivalent to −6. The same arithmetic can be written as 10 Saros minus 6 Inex intervals of 358 lunations. [NASA 21st-century catalog](https://eclipse.gsfc.nasa.gov/SEcat5/SE2001-2100.html) · [Recurrence intervals](https://eclipse.gsfc.nasa.gov/SEsaros/SEperiodicity.html)

The calendar dates are 2,422 days apart in each pair. Astronomy Engine gives elapsed peak intervals about eight minutes **shorter** than that in the first pair and eleven minutes **longer** in the second. Actual lunations vary. Neither totality nor a crossing of the two ground tracks follows from the lunation count alone.

<h2 id="q37">Why do certain eclipse paths in Saros 42 and 118 recur especially closely after about 2,308 years?</h2>

Three things line up especially well for these seven pairs. The shadow axis passes Earth at a similar offset (γ, measured in Earth equatorial radii), the Moon and Sun have similar apparent size ratios, and the Earth presents nearly the same longitude at greatest eclipse. The last condition depends on **Earth rotation as well as orbital motion**.

The [original comparison](https://astronomy.stackexchange.com/questions/61983/) selects seven consecutive total eclipses in [Saros 42](https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros042.html) from astronomical year −1235, paired with [118](https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros118.html) from 1073. The separation in lunations, 28,546 = 76 × 358 + 6 × 223, restores the node approximately and includes nearly 2,308 seasonal years. Half the interval leads to annular eclipses in series 80. Counting modern mean months over millennia cannot by itself recover the ancient orbital phases.

[Compare 21 pairs](../lunar-windows.html#pairs). Median absolute differences from the NASA tables are as follows.

| Series | γ | Magnitude | Central duration | UT time of day | Greatest-eclipse points |
| --- | --- | --- | --- | --- | --- |
| 4 → 80 | 0.1258 | 0.0183 | 64 s | 587 min | 4,448 km |
| 42 → 118 | 0.0079 | 0.0022 | 7 s | 11 min | 166 km |
| 80 → 156 | 0.0349 | 0.0207 | 102 s | 628 min | 4,198 km |

For the first 42 → 118 pair the catalog’s dynamical-time interval is 842,979.672245 days. Converting to Earth rotation time adds the earlier ΔT minus the later ΔT, **28,505 seconds**. This leaves just 3.12 minutes beyond a whole number of rotations measured in mean solar days. Solar declination, the direction of the track and γ also affect the ground point. The neighboring groups miss the longitude condition by many hours. [NASA catalog definitions](https://eclipse.gsfc.nasa.gov/SEsaros/SEScatkey.html) · [Uncertainty in ΔT](https://eclipse.gsfc.nasa.gov/SEhelp/deltaT.html)

Run `python scripts/refresh-saros-pairs.py` with pyproj. It starts at lunation −40001 in 42, shifts by 14,273 per 38 series numbers and takes seven steps including the start, spaced by 223 lunations. It compares [NASA series 4](https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros004.html), 42, [80](https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros080.html), 118 and [156](https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros156.html) using the catalog calendar and WGS84 geodesics. [Download differences](../data/saros-pairs.json). Credit Fred Espenak and Jean Meeus, NASA GSFC.

Six of seven central pairs pass a 250 km cutoff. The other is 251.61 km using coordinates rounded to tenths of a degree, so that distinction is fragile. Increasing the earlier ΔT by 300 seconds, holding all else fixed, shifts longitude about 1.25° east and admits all seven. The perturbation is an illustration, not a fitted correction. These are selected examples comparing **points**, with uncertain ancient longitudes. They do not establish an exact ground-track cycle or the probability of such a match in a blind search.

<h2 id="q38">Can the Saros be derived directly from Newtonian orbital dynamics?</h2>

Newtonian dynamics plus orbital inputs can give the relevant rates. The near-integer return is a second step. Let n be the Moon’s mean angular speed, s the Sun’s, Ω̇ the westward node rate (negative), and ϖ̇ the eastward apsidal rate. Divide one turn by n − s, n − Ω̇ and n − ϖ̇ to obtain the synodic, draconic and anomalistic months. Solar perturbations are essential to the last two rates. [Chalub’s Newtonian calculation](https://doi.org/10.1590/S1806-11172009000100003)

One step in the averaged solar-potential derivation is a Legendre expansion. Write x = r/R, u = cos φ cos θ. Expand (1 − 2ux + x²) to the power −½ as 1 + ux + (3u² − 1)x²/2 + (5u³ − 3u)x³/2 + higher terms. For a ring with mass per unit angle μ, the whole series is multiplied by −Gmμ **dθ** / R. With mass per unit length λ, use μ = λR. The differential stays until the integration over θ. Odd powers of cos θ integrate to zero around the full ring.

For a reproducible check, try 1 through 223 multiples of 29.530589 days. Keep a candidate within 0.05 day of a whole multiple of 27.212221 and 0.25 day of a whole multiple of 27.554550. Only **223** survives these chosen tolerances. The three elapsed times are 6,585.321 days (223 phases), 6,585.357 (242 nodes) and 6,585.537 (239 perigees). Their residuals explain why the family evolves. [NASA on changing month ratios](https://eclipse.gsfc.nasa.gov/SEsaros/SEperiodicity.html)

<h2 id="q46">What does it mean for a solar eclipse, a supermoon and the spring equinox to occur together?</h2>

A solar eclipse requires **New Moon** near a node. A nearby perigee makes the lunar disk appear larger, favoring totality if the alignment and solar size permit. “Supermoon” is informal and usually means a nearby **Full** Moon. That definition excludes a solar eclipse. If you also count a near-perigee New Moon, give a time or distance cutoff. The equinox adds a condition on the Sun crossing the celestial equator. [NASA on supermoons](https://science.nasa.gov/moon/supermoons/)

[Search total solar eclipses near the March equinox](../eclipse-geometry.html?firstYear=1900&lastYear=2026&hours=28&type=total&month=March#eclipse-season-search). The 2015 cluster spans 27.13 hours, so a 24-hour window misses it. The global eclipse peak was at about 09:45 UT on March 20. The [geocentric New Moon](../eclipse-geometry.html?year=2015&span=1&phase=new&node=36&perigee=36) was about 09:37 UT at 357,905 km. The search times the peak, perigee and equinox independently. March starts astronomical spring in the Northern Hemisphere, September in the Southern.

<h2 id="q47">Is there a cycle long enough for eclipses to recur with the same visibility from the same location?</h2>

There is **no fixed period guaranteeing the same local view**. A Saros adds roughly a third of a day, shifting the longitude of visibility by about 120°. Three Saros (an exeligmos) come closer to a whole number of days. The shadow still drifts in latitude, width and timing, and Earth’s rotation varies. [NASA on regional returns](https://eclipse.gsfc.nasa.gov/SEsaros/SEperiodicity.html) · [Map a solar family](../saros-map.html)

For a practical search, compare local peak altitude, obscured fraction and type at one site. At Madrid (40.4168° N, 3.7038° W), [the local model](../observing-cadences.html) gives partial peaks on August 12, 2026 and August 2, 2027, with the Sun about 7° and 40° up respectively. Similar dates alone conceal a very different observing geometry. Check local circumstances with a detailed ephemeris near the edge of totality.
