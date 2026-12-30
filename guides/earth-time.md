# Earth’s orbit, solstices and clocks

[Compare Earth with the Earth–Moon barycenter, inspect all four seasons and test ancient dates](../solar-time.html). Seasonal times on the page use modeled Universal Time (UT). The distance extrema use barycentric dynamical time (TDB). A Julian date (JD) counts days continuously and has a noon boundary.

<h2 id="q1">Why does Earth reach perihelion on a different date from the Northern Hemisphere’s shortest day?</h2>

Perihelion marks the smallest distance between the centers of Earth and the Sun. The northern winter solstice marks the Sun's apparent ecliptic longitude reaching 270°. Tilt makes daylight short then. The ellipse can point in many directions relative to the seasons. In 2022, for example, Earth's minimum distance occurred on January 4, about two weeks after the preceding December solstice. [USNO on annual distance extrema](https://aa.usno.navy.mil/faq/apsides) · [USNO seasons](https://aa.usno.navy.mil/faq/seasons_orbit)

<h2 id="q2">When does the Earth–Moon barycenter reach perihelion, and how does that compare with Earth’s?</h2>

For **2022**, the Earth–Moon barycenter reached perihelion on **January 3 at 20:16 TDB**. Earth's center reached it on **January 4 at 06:55 TDB**, about 10 hours 40 minutes later. Around the broad annual distance minimum, a few thousand kilometers of motion about the barycenter can move the instant substantially. In July of the same year Earth's aphelion came more than a day **before** the barycenter's. The offset changes with lunar phase. [Compare the two centers for 1900–2100](../solar-time.html?year=2022#season-events) · [USNO explanation](https://aa.usno.navy.mil/faq/apsides)

These are geometric DE441 calculations. Set the origin to the **Sun's center** (500@10), the target to 3 for the Earth–Moon barycenter or 399 for Earth, and follow the sign of the range rate. An origin at the Solar System barycenter changes the event. The published table drops seconds. The independent Horizons interface returned JD 2459583.344534 and 2459583.788739 TDB for the two minima using the same underlying dynamical solution. [Horizons target and center reference](https://ssd.jpl.nasa.gov/horizons/manual.html)

<h2 id="q3">When did Earth’s aphelion last occur within 24 hours of the December solstice?</h2>

**9415 BCE is the latest candidate under the geometric definition used here.** Aphelion falls about **23.08 hours after** the modeled December crossing. The search covers 12,027 successive years, from 10,001 BCE through 2026 CE, with 115 matches inside 24 hours. The broadly aligned era contains many individual matches. The December crossing in 9542 BCE is one, with aphelion about 8.79 hours earlier. [Adjust the 24-hour limit](../solar-time.html?hours=24#ancient)

| Maximum absolute gap | Matches | Latest year | Signed gap |
| --- | ---: | ---: | ---: |
| 23 h | 112 | 9418 BCE | +21.24 h |
| 24 h | 115 | 9415 BCE | +23.08 h |
| 25 h | 120 | 9407 BCE | +24.96 h |

**Definition and precision.** This deep-time screen uses the Sun's geometric longitude of 270° in the long-term **mean** ecliptic and equinox of date. Conventional apparent solstices include effects such as aberration and nutation. The geometric result is a model candidate for the question about the apparent solstice. Its margin at 24 hours is about 55 minutes. The table tests how sensitive selection is to a timing shift. It supplies no statistical confidence interval for the ancient orbit or pole. [USNO definition of solstice](https://aa.usno.navy.mil/faq/asa_glossary) · [Vondrák, Capitaine and Wallace](https://doi.org/10.1051/0004-6361/201117274) · [Correction](https://doi.org/10.1051/0004-6361/201117274e)

For each year, the script rotates the geocentric Sun direction from JPL DE441 into this frame with ERFA's long-term matrix. It solves for the longitude crossing, then brackets positive-to-negative Earth–Sun range-rate crossings within two days either side. It bisects to one second and checks each candidate against a daily distance grid extending 183 days both ways. Repeating the rate scan every three hours instead of six gave the same 230 candidates within 48 hours. The latest 24-hour pair has JD −1716977.756752 and −1716976.795277 TDB. Horizons independently returned JD −1716976.795279 for the distance maximum. The equations use TDB as a close approximation to TT for the precession transform. [JPL DE441](https://ssd.jpl.nasa.gov/doc/de440_de441.html) · [ERFA long-term matrix](https://github.com/liberfa/erfa/blob/master/src/ltecm.c)

To regenerate the tables from the repository root, use Python with NumPy, pyerfa and jplephem 2.24. The first command downloads about 550 MB of reusable DE441 excerpts into the ignored target directory. The website reads only the derived tables. The second command also prints the precession-rate checks below.

    python scripts/de441.py
    python scripts/refresh-apsides.py

<h2 id="q4">Why is Earth’s current aphelion close to the June solstice?</h2>

Today the long axis of Earth's ellipse happens to lie near the solstice directions. Aphelion occurs in early July and perihelion in early January. The equinox direction moves as the spin axis precesses and the ellipse itself turns under planetary perturbations. Their relative motion carries closest approach through the seasons in roughly 19–23 thousand years. The anomalistic and seasonal years differ slightly, so the alignment drifts while lunar motion adds year-to-year variation. [Animate the drift](../#controls-title) · [USNO on the seasons and orbit](https://aa.usno.navy.mil/faq/seasons_orbit)

<h2 id="q6">How can JPL Horizons be used to find planetary perihelia and aphelia between 11000 BCE and 16000 CE?</h2>

Start with a short interval. In [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/app.html), choose a **vector table**, a target planet or system barycenter, and the Sun's center as the coordinate center. Choose geometric vectors, TDB, a one-day step and the range and range-rate output. Read RR in the returned table. Negative to positive marks a minimum and positive to negative a maximum. Narrow the step around each sign change. An osculating ellipse gives an instantaneous orbital fit whose perihelion time can change as the orbit evolves. [API fields](https://ssd-api.jpl.nasa.gov/doc/horizons.html) · [Time spans](https://ssd.jpl.nasa.gov/horizons/time_spans.html)

For a worked example, the first command below uses Horizons and the standard Python library. It prints a Julian date, a numerical bracket and a proleptic Gregorian date. The other commands read the required parts of the JPL DE441 kernel directly with NumPy and jplephem 2.24. Use them for epochs outside a target's web-service range. Horizons rejected our test queries for Earth in 11,000 BCE and the Earth–Moon barycenter in 16,000 CE. The underlying kernel spans both dates. [DE441 coverage](https://ssd.jpl.nasa.gov/doc/de440_de441.html) · [Kernel archive](https://ssd.jpl.nasa.gov/ftp/eph/planets/bsp/)

    python scripts/horizons-apsides.py 3 2459580.5 2459588.5
    python scripts/horizons-apsides.py 399 -10999 -10999 --years --de441
    python scripts/horizons-apsides.py 2 -6500 -6500 --years --de441
    python scripts/horizons-apsides.py 3 16000 16000 --years --de441

The year flags use astronomical numbering with 0 for 1 BCE. The three kernel checks give Earth perihelion at JD −2296093.997829, Venus aphelion at JD −652845.191730 and Earth–Moon barycenter perihelion at JD 7565187.223392 TDB. JDs help reconcile calendar conventions. Horizons' default ancient calendar is Julian. Numeric IDs 1 through 8 select planetary system barycenters in order from Mercury to Neptune. A planet's own center can have a shorter available time span.

For a long survey use successive overlapping windows, keep each distinct crossing once by JD, and sample more finely to check convergence. The script limits windows to 9,000 steps. Use a full local JPL kernel with the file option for repeated queries. Outer planets may require several decades to encounter an extremum. Multiple local extrema can occur, so compare distances over a full orbit when looking for the largest or smallest one. A small root bracket measures numerical resolution.

<h2 id="q8">How is the exact instant of a solstice calculated?</h2>

A conventional solstice is an instant shared worldwide. Find the Sun's **apparent geocentric ecliptic longitude of date** crossing 90° in June or 270° in December. Bracket the crossing, wrap the longitude difference into ±180° near the target and repeatedly halve the interval on the side containing the zero. A sign change at the angular wrap is spurious. The equinox targets are 0° and 180°. [Almanac glossary](https://aa.usno.navy.mil/faq/asa_glossary)

The [season table](../solar-time.html?year=2020#season-events) uses Astronomy Engine 2.1.19's season solver. In December 2020 it returns December 21 at 10:02 UT, displayed to the minute. A location changes the clock label. It also changes which sunrise and sunset delimit the local day. [Astronomy Engine](https://www.npmjs.com/package/astronomy-engine/v/2.1.19) · [Local daylight example](solar-sky.md#q7)

<h2 id="q9">How accurately can equinoxes and solstices be dated in the distant past?</h2>

Specify **which clock** should be accurate. For the orbital event use a dynamical time scale, an ephemeris that covers the date and a precession model valid at that epoch. For example, at about one degree of solar motion per day, one arcminute of longitude error shifts a crossing by roughly 24 minutes. That conversion illustrates sensitivity. It does not assign an error bar to a specific ancient year. [Long-term precession model](https://doi.org/10.1051/0004-6361/201117274) · [JPL ephemerides](https://ssd.jpl.nasa.gov/doc/de440_de441.html)

Civil or local rotation time adds the uncertain history of Earth's spin. ΔT equals TT minus UT1. NASA's historical error approximation gives roughly 265 seconds at year 0 and is explicitly confined to 1000 BCE–1200 CE. Extending it to 10,000 BCE would leave its calibration range. Preserve JD, dynamical scale, calendar, input solution, event definition and solver tolerance. Comparing both events on the same dynamical clock avoids the need to reconstruct an ancient civil clock. [NASA on ΔT uncertainty](https://eclipse.gsfc.nasa.gov/SEhelp/uncertainty2004.html)

<h2 id="q10">What makes Earth’s axial tilt vary over time?</h2>

Obliquity is the angle between two moving directions, Earth's spin axis and the normal to its orbital plane. Solar and lunar torques on the equatorial bulge turn the spin axis. Other planets perturb the orbit plane. If the spin pole simply went around a fixed orbit normal on a perfect cone, the tilt would stay constant. With both directions evolving, their separation varies, with a strong band around 41,000 years. [Explore orbital-plane motion](../pole.html) · [Laskar et al. orbital and spin solution](https://doi.org/10.1051/0004-6361:20041335) · [NASA orbital cycles](https://science.nasa.gov/science-research/earth-science/milankovitch-orbital-cycles-and-their-role-in-earths-climate/)

<h2 id="q15">Did Earth’s axial precession run faster in the past?</h2>

Over geological time, **yes**. Lunar recession and changing rotation alter the torque and spin dynamics. An inference from 1.4-billion-year-old sedimentary rhythms gives a precession constant of 85.79 ± 2.72 arcseconds per year (two standard deviations), substantially larger than today's roughly 50.4. These estimates rely on astronomical and geological modeling. [Meyers and Malinverno](https://pubmed.ncbi.nlm.nih.gov/29866837/) · [650-million-year reconstruction](https://pmc.ncbi.nlm.nih.gov/articles/PMC11482302/)

On shorter intervals the rate varies. For a reproducible comparison, hold the orbital normal fixed at each sampled epoch and measure the westward angular motion of the mean spin pole about it. The long-term ERFA vectors, differentiated across ±1 Julian year, give 50.13 arcseconds/year at Julian epoch −5000 and 50.38 at J2000. The earlier of those two epochs has a slightly slower rate. The script above reports this local rate, which has a different definition from climatic precession relative to perihelion.
