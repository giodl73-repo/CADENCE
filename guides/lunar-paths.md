# Moonrise, eclipses and lunar coordinates

[Explore lunar paths](../lunar-paths.html). Unless stated otherwise, the examples use [Astronomy Engine 2.1.19](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md), a sea-level observer, proleptic Gregorian dates and fixed UTC offsets. Treat the seconds shown as calculation output. Near the horizon, air and local terrain can move an event by minutes or change whether it occurs.

<h2 id="q224">How far from the polar circles could the Moon rise due north, due south or on the western side of the sky?</h2>

The Moon can actually rise on the western side. Its declination changes while Earth turns. Very near a high or low point of its daily path that change can dominate the usual apparent rise or fall. The [major lunar standstill](https://science.nasa.gov/image-article/apod-2025-june-20-major-lunar-standstill-2024-2025/) is a good season to look well away from the polar circle.

In the [January 2025 search at longitude 0°](../lunar-paths.html#rim), on 27 January around 10:24 UTC, a solution at **61.95883° N** has azimuth 180.21° and an increasing altitude of about 0.034° per hour. That is slightly west of due south and about 4.6° equatorward of the nominal Arctic Circle. The limiting tangent near 10:26 is at 61.95921° N, only about 42 metres farther north on the model Earth. This separation is far too small to treat as a dependable observing boundary.

For near-cardinal examples use a tolerance of 0.001°. The [northward search](../lunar-paths.html?way=North&tol=0.001#rim) gives a rise at about 62.21942° N on 11 January. The [southward search](../lunar-paths.html?way=South&tol=0.001#rim) gives 61.95805° N on 27 January. The western filter excludes the meridian itself.

For each upper and lower meridian passage, step through ±65 minutes at one-minute spacing. At each time solve for latitude by bisection on an oblate Earth, subtracting the site's position before projecting the Moon into the horizon plane. A center altitude of −0.83° approximates refraction plus a lunar radius. The [zero-degree option](../lunar-paths.html?rimLevel=0#rim) uses the geometric center. Compare altitude ten seconds before and after at that fixed site. Solve separately for a zero derivative along the horizon solutions. The displayed minimum applies only to the retained samples in the chosen interval.

<h2 id="q235">Can the Moon rise before the Sun and set after it on the same day outside the polar regions?</h2>

Yes. [At 40° N, 74° W on 17 April 2026](../lunar-paths.html?pairDate=2026-04-17&pairDays=1#pair), fixed UTC−5, the model gives moonrise 04:59, sunrise 05:15, sunset 18:37 and moonset 19:16. The Moon can trace a longer arc above the local horizon than the Sun. Being on the same side of the sky as the Sun does not require exactly equal declinations.

The search requires all four crossings on one civil date in that strict order. It keeps incomplete days in the export. The lit fraction at the middle of daylight is under 1% in the example. A geometric rise therefore says little about detection. The [USNO crescent guide](https://aa.usno.navy.mil/faq/crescent) describes elongation, lunar latitude and observing limits.

<h2 id="q227">When is the next total lunar eclipse visible from Minnesota?</h2>

Starting on **29 December 2026** in [Minneapolis](../lunar-paths.html#eclipse), the next qualifying event is the evening of **25 June 2029** at fixed UTC−5. Totality is about 21:31–23:13 local, or 02:31–04:13 UTC on 26 June. The Moon's center is only about 3.9° up at U2. An obstruction or a [12° altitude requirement](../lunar-paths.html?eclFloor=12#eclipse) removes part of totality. The 31 December 2028 event is below this site's horizon during totality.

For each total eclipse, the model uses mid-eclipse and the penumbral, partial and total semi-durations to estimate contact times. Intersect U2–U3 with the search interval and all intervals above the selected altitude. This catches a rise or set during totality. Solar altitude is reported separately. The [NASA decade table](https://eclipse.gsfc.nasa.gov/LEdecade/LEdecade2021.html) provides a separate date and duration check. Compare its dynamical time column with care. Choose an offset appropriate to the event, especially for a winter result.

<h2 id="q268">Can the Sun and Moon cross the same apparent longitude more than once in one lunar month at a single location?</h2>

In the [lunation from 3 January to 1 February 2026](../lunar-paths.html#month) there is **one** crossing in each frame. At Earth's center it occurs at about 19:52 UTC on 18 January. At 40° N, 74° W it occurs at about 21:28 UTC. The observer's motion changes the line of sight to the nearby Moon much more than to the Sun. It can shift timing substantially without reversing the relative motion.

Take the difference of the apparent Moon and Sun longitudes in the true ecliptic of date. Use geocentric Full Moons for both boundaries so that a shifted conjunction cannot slip across a New Moon boundary. Sample every 30 minutes. Avoid the ±180° discontinuity, refine local extrema to catch touches and nearby pairs, and bisect sign changes through zero. A touch is reported separately in the direction column. This test counts whatever the scan finds. It cannot prove uniqueness for all observers or rule out unresolved extrema within a sample. Latitude and the solar and lunar radii still determine whether an eclipse occurs.

<h2 id="q297">How can I list the times when the Moon crosses a specified ecliptic longitude?</h2>

[Ask for 0°](../lunar-paths.html#longitude) and the first January 2026 crossing for the example site is about 12:48 UTC on 23 January. Select [Earth’s center](../lunar-paths.html?origin=Earth#longitude) to get 13:26 UTC, or keep the site and select [J2000](../lunar-paths.html?frame=J2000#longitude) to get 13:23 UTC. Zero and 360° give the same event. Parallax changes the origin. Changing the equinox changes the reference for longitude.

Rotate the apparent equatorial vector into the [selected ecliptic frame](https://rhodesmill.org/skyfield/api-framelib.html). Take longitude minus target in the interval from −180° up to 180°. The same crossing search as in [the lunation comparison](#q268) uses a two-hour grid here. Candidate extrema near the target are refined. Residuals within 10⁻⁶ degrees count as numerical matches, solutions within one second merge and the ending midnight is excluded. Timing accuracy depends on the ephemeris, particularly for the Moon. Compare the UTC instants, frame and origin in the CSV before joining two lists.

<h2 id="q203">How can a Full Moon near perigee be eclipsed if a diagram shows perigee outside the ecliptic?</h2>

Perigee is a distance minimum. A node is where the lunar orbit crosses the ecliptic. Their directions [evolve at different rates](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html). A drawing that separates them at one moment cannot fix the geometry for the next eclipse. Compare the moving lines in [Lunar clocks](../lunar.html), then [choose the Full Moon of 28 September 2015](../eclipse-geometry.html?year=2015&span=1&phase=full&node=8&perigee=2).

In that calculation Full Moon is around 02:51 UTC, about 5 h 47 min after the descending node and 1 h 05 min after perigee. Lunar latitude is about −0.34°. The Moon entered Earth's shadow near both events. Neither exact perigee nor zero latitude was required. The [eclipse periodicity guide](https://eclipse.gsfc.nasa.gov/LEsaros/LEperiodicity.html) explains the distinct months involved.

<h2 id="q237">Must the Moon disappear completely for a lunar eclipse to count?</h2>

No. A penumbral eclipse can be subtle. A partial umbral eclipse darkens part of the disk. Totality means the whole lunar disk is in Earth's umbra. [Sunlight refracted through Earth's atmosphere](https://science.nasa.gov/Moon/eclipses/) can still illuminate it. Aerosols and clouds along that ring of atmosphere affect how bright or red it looks. In the [contact table](../lunar-paths.html#eclipse), U2 and U3 describe geometry. A measured light curve is needed to specify how much the Moon faded.

<h2 id="q260">How can I derive the lunar L, B and C angles from a Skyfield rotation matrix?</h2>

Use the **Moon-to-Earth** direction and the rotation matrix for the same instant and frame. Here L is east-positive selenographic longitude, B is latitude and C is the projected lunar north pole angle measured east from celestial north of date. A rotation alone does not give the line of sight.

1. Let M rotate ICRS vectors into the lunar mean Earth frame. Normalize the Moon-to-Earth vector d. If (x,y,z) = M d, then L = atan2(y,x) and B = atan2(z,√(x²+y²)).
2. The sightline from Earth is s = −d. Let k be celestial north of date in ICRS. Form east e = normalize(k × s) and north n = s × e. The lunar pole is p = Mᵀ(0,0,1).
3. C = atan2(p·e,p·n). Convert all three angles to degrees. The angle is undefined if a needed projection vanishes. A local observer, camera roll, different pole convention or bright-limb angle changes the comparison.

Run `python scripts/libration.py` with Skyfield and NumPy. At **2019-12-20 11:05 UTC** the [Skyfield DE421 example](https://rhodesmill.org/skyfield/planetary.html) extended this way gives L = +1.51995°, B = −6.74941°, C = +22.45382°. [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html) observer quantities 14 and 17 for target 301 from 500@399 give +1.52156°, −6.74991°, +22.45390°. The differences are below 0.003° for this epoch. The first calculation uses the simultaneous geometric vector and DE421. Horizons uses its own orientation and observational conventions. See [Taylor and colleagues](https://aa.usno.navy.mil/downloads/reports/Tayloretal2011.pdf#page=4) for the reference-plane construction.

<h2 id="q265">Could ancient observers actually see a star or Venus disappear behind the Moon with the naked eye?</h2>

Yes for some bright targets under favorable conditions. An approach to a dark lunar limb in a dark sky gives the eye much more contrast than a faint star next to sunlit terrain. Venus can be bright enough to follow in twilight, but its disk takes time to cross the limb. A pointlike star can disappear abruptly.

The [Astronomical Society of the Pacific’s account of Aldebaran](https://astrosociety.org/news-publications/mercury-online/mercury-online.html/article/2019/05/08/the-occultation-of-aldebaran-in-1347) describes a Japanese record in 640 and Simon Bredon's report of 25 September 1347. A [modern Venus report](https://skyandtelescope.org/stargazing-and-observing/venus-plays-hide-and-seek/) illustrates how daylight and local visibility limit an observation. For an ancient claim, recover site, calendar, time uncertainty and which limb was involved. Use a local lunar path and check sky brightness. A predicted contact alone does not establish that anyone saw it.

<h2 id="q277">How do I read the curves on a map of the Moon passing in front of Mars?</h2>

Use the original [IOTA legend for 18 February 2020](https://occultations.org/events/2020-feb-18-lunar-occultation-of-mars/). The turquoise boundaries mark a contact coinciding with moonrise on the left or moonset on the right. Between the two rise curves, the Moon can rise with Mars already hidden. Between the set curves, it can set before Mars reappears.

The southern grazing limit changes color with sky illumination. White denotes night, dark blue twilight and dotted red daylight. The northern limit misses Earth. These are locations on Earth. To get local times for disappearance and return, read a site prediction inside that footprint. The colors and curves are specific to this map.

<h2 id="q289">Would a lunar eclipse look different from Earth orbit above the atmosphere?</h2>

An orbital observer can still see a red Moon. The light is filtered on its way **from the Sun past Earth's limb to the Moon**. Leaving the atmosphere changes the return path from Moon to observer. It removes local extinction, clouds and much of the foreground scatter, but the incident light already carries the color. [NASA’s lunar eclipse explanation](https://science.nasa.gov/Moon/eclipses/) describes this geometry. For a spacecraft, also check whether Earth blocks its view during the event. A ground station horizon test cannot answer that part.
