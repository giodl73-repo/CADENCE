# Planetary poles, torques and seasons

[Open the spin and season lab](../spin-lab.html) to export pole directions, turn the precession cone and time each quarter of an orbit. The diagrams have separate clocks. One turn of a pole can take many orbits.

<h2 id="q208">Where can I get a unit vector for each planet’s rotation axis at a chosen epoch?</h2>

[Pick an epoch and download all eight vectors](../spin-lab.html#vectors). For Mars at 2000-01-01 12:00 UT, the north pole is approximately **(0.4461553, −0.4062427, 0.7974411)**. Expressed as angles this is right ascension 317.6809° and declination +52.8864°. With angles α, δ the unit vector is (cos δ cos α, cos δ sin α, sin δ). Check that the sum of its squared components is one.

The basis stays fixed at the J2000 mean equator and equinox. The date chooses the direction in that basis. For Venus and Uranus, select [positive spin](../spin-lab.html?poleSign=Spin#vectors) to reverse the cartographic north vector. A negative declination by itself says nothing about spin sense.

The page uses [Astronomy Engine’s RotationAxis](https://github.com/cosinekitty/astronomy/blob/master/source/js/astronomy.ts) in the bundled 2.1.19 release. It restricts comparison to 1900–2100. Accuracy varies by body and by term. Some orientations are constant in this approximation. For precision mapping check the applicable [IAU rotation report](https://astropedia.astrogeology.usgs.gov/download/Docs/WGCCRE/WGCCRE2015reprint.pdf) and [NAIF kernel notes](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc), including the realization of Earth orientation and signs.

<h2 id="q288">Could a tidally locked, moonless planet precess, and how would spin and distance from its star affect the rate?</h2>

**A star alone can torque a tilted, oblate planet.** Synchronous rotation specifies a spin period. A torque perpendicular to the angular momentum can still turn its direction. If the pole is aligned with the orbit normal, there is no cone to sweep. At exactly 90° tilt the averaged rate here vanishes.

[Start with an Earth-like planet without its Moon](../spin-lab.html#torque). Its spin takes 23.93447 hours and the star alone gives about 15.949″ westward per year or 81,259 years per turn. At fixed spin and shape, doubling the distance reduces the rate by eight. The averaged rate in radians per unit time is 3 n² H cos ε / [2 ω (1 − e²)³ᐟ²]. Here n is orbital mean motion, ω is spin angular speed, H is the fractional difference in principal moments (C − A)/C, ε is tilt and e is eccentricity. Use the same time unit for n and ω. See [Li and Batygin’s moonless Earth model](https://iopscience.iop.org/article/10.1088/0004-637X/790/1/69).

[Lock a circular orbit at 0.1 AU](../spin-lab.html?rotation=Locked&au=0.1&e=0#torque) around one solar mass. Spin and orbit now take 11.55 days each. Scaling H with ω² gives H ≈ 0.0000244 and a 942-year turn. [Keep the original bulge](../spin-lab.html?rotation=Locked&au=0.1&e=0&shape=Fixed#torque) and the result drops to seven years. Faster rotation strengthens the torque if the body develops a larger bulge, yet makes a fixed bulge harder to turn.

These are sensitivity tests. The star is a point mass, the body axisymmetric and the orbit plane fixed. A locked body can be elongated toward its star. Resonant torques, libration, dissipation, changes in tilt and moving orbit planes can dominate. The 100-orbit warning is a screening choice for slow averaging, never a guarantee of validity.

<h2 id="q295">How can I calculate the length of each season on Mars or another planet from solar longitude?</h2>

[Play Mars Year 36](../spin-lab.html#seasons). The small dots are equally spaced in time. Mars moves fastest near perihelion at solar longitude Ls ≈ 251°, during northern autumn. In this model the four northern seasons starting at Ls = 0°, 90°, 180° and 270° take **198.56, 183.55, 146.68 and 158.18 Earth days**, or **193.25, 178.64, 142.76 and 153.95 sols**. Reverse the season names for the southern hemisphere. [Try a circular orbit](../spin-lab.html?world=Custom&ecc=0#seasons) and every quarter takes the same time.

1. Supply a northern spring equinox. The example takes [7 February 2021](https://www.esa.int/ESA_Multimedia/Images/2021/02/Happy_new_Mars_year) as day zero. The orbit uses 686.9726 Earth days, eccentricity 0.0934 and perihelion Ls ≈ 251° + 0.0064891° × (year − 2000). See the [Mars24 notes](https://www.giss.nasa.gov/tools/mars24/help/notes.html).
2. At each boundary subtract perihelion Ls to get true anomaly ν. Compute eccentric anomaly E = atan2(√(1 − e²) sin ν, e + cos ν) and mean anomaly M = E − e sin E in radians. Take the forward difference of M modulo 2π and multiply by the year divided by 2π.
3. Multiply each duration in Earth days by |24 / signed spin hours − 1 / year in days| to get mean solar days. For synchronous spin the mean solar day is undefined. The animation inverts Kepler’s equation by bisection.

The epoch anchors a fixed ellipse, with midnight as a convenient starting label. Change the date when you change worlds. Export the four modeled dates for comparison in [Find overlaps](../overlap.html). Consult an ephemeris for actual crossings, especially over many years.

<h2 id="q220">Why does Venus take longer to turn once relative to the stars than to orbit the Sun?</h2>

A [Venus year takes about 225 Earth days and a sidereal turn about 243](https://science.nasa.gov/venus/venus-facts/). Venus spins backward. Turning to face the Sun again takes about 1 / (1/243 + 1/225) = **117 Earth days**. The two angular speeds add in magnitude. Try [a retrograde turn](../spin-lab.html?world=Custom&period=225&sidereal=-5832&ecc=0#seasons) and read the mean solar day.

The final spin depends on the history of torques. Solid-body tidal friction dissipates energy, while solar heating produces an atmospheric tide whose gravitational torque can oppose it. [Correia and Laskar](https://www.nature.com/articles/35081000) modeled multiple pathways with atmospheric and solid tides and internal friction. The present rate alone cannot select a unique initial spin or establish that an impact reversed it.

<h2 id="q223">Does equinoctial precession require the Sun to orbit a companion star every 25,920 years?</h2>

**No.** The Sun and Moon exert torques on the equatorial bulge. [NASA’s overview](https://science.nasa.gov/science-research/earth-science/milankovitch-orbital-cycles-and-their-role-in-earths-climate/) gives a full axial turn of about 25,772 years. That is 50.3″ per year. [Compute the solar share](../orientation.html#torque) of about 15.95″ per year. A useful scale check for the Moon is (lunar mass / solar mass) × (solar distance / lunar distance)³ ≈ 0.000000037 × 389³ ≈ 2.18. Including that crude lunar contribution gives around 51″ per year. Precision needs lunar inclination, nodal motion, Earth response and the moving ecliptic.

A 25,920-year solar binary of total mass one Sun would require a relative semimajor axis near 876 AU by Kepler’s third law. Specify the companion mass and test the implied motion of the Sun, planetary perturbations and flux against observations. [WISE’s survey limits](https://www.jpl.nasa.gov/news/nasas-wise-survey-finds-thousands-of-new-stars-but-no-planet-x/) constrain luminous and massive companions. These limits depend on mass and distance. A numerical resemblance between two periods provides no astrometric detection.

<h2 id="q246">Why does a spreadsheet calculation of planetary apsidal precession disagree with a published table?</h2>

[Rebuild Mercury’s row](../spin-lab.html#apsides) using the rounded mass ratios and AU distances in [Fitzpatrick’s tables 12.1–12.2 and equations 1023–1024](https://farside.ph.utexas.edu/teaching/336k/Newton.pdf#page=196). For an exterior planet put x = 0.387 / a and μ = mass / solar mass. Sum μ x³ (1 + 15 x²/8 + 175 x⁴/64) over Venus through Neptune. The dimensionless sum is 1.3218606 × 10⁻⁶.

The leading multiplier **3π/2 radians per revolution converts to 972,000 arcseconds**. Multiply by the sum, then divide by 0.241 years per revolution. This gives **5.33132″ per year**. Reading the printed 75 literally in that position gives 0.00041136. Check which equation, time base and angular units the sheet uses before changing any planetary masses.

Keeping only the [leading term](../spin-lab.html?terms=1#apsides) gives 3.91419″ per year. Extending the series to [24 terms](../spin-lab.html?terms=24#apsides) gives 5.53822″ per year. For term j starting at zero multiply by x²(j + 1.5)(j + 2.5)/[(j + 1)(j + 2)] to get the next. **The printed 5.50 is still not an exact reproduction.** Separate this residual from the much larger units discrepancy. The circular ring calculation in the [derivation](https://farside.ph.utexas.edu/teaching/336k/Newton/node115.html) also omits relativistic and full interacting-orbit effects.

<h2 id="q274">What does the mean seasonal date in Meeus’s solstice and equinox formula represent?</h2>

The mean date JDE₀ is a smooth starting estimate in dynamical time before adding periodic terms. It has no requirement to fall on a whole day or at the average of the neighboring dates. For the March 2026 equinox, using the modern-year polynomial in [Meeus’s seasonal algorithm](https://github.com/pavolgaj/AstroAlgorithms4Python/blob/master/equinox.py) gives the following check.

1. Y = (2026 − 2000)/1000 = 0.026. Evaluate 2451623.80984 + 365242.37404 Y + 0.05169 Y² − 0.00411 Y³ − 0.00057 Y⁴. JDE₀ = 2461120.11159991.
2. T = (JDE₀ − 2451545)/36525. With W = 35999.373 T − 2.47 degrees, the denominator 1 + 0.0334 cos W + 0.0007 cos 2W is 1.00812617. Convert degrees before calling a radian cosine. The 24-term sum of A cos(B + C T) is 423.3881.
3. Add 0.00001 times that sum divided by the denominator in **days**. This adds 362.86 seconds to give JDE 2461120.11579966 TT. Solving for apparent solar longitude 0° separately with Astronomy Engine 2.1.19 from 19 March gives 2461120.11587069 TT, about six seconds later.

Convert the time scale before comparing civil clocks. The [US Naval Observatory table](https://aa.usno.navy.mil/calculated/seasons?dst=false&submit=Get+Data&tz=0&tz_label=true&tz_sign=1&year=2026) gives 20 March at 14:46 UTC to the minute.

<h2 id="q293">Will Polaris stay near celestial north indefinitely?</h2>

No. [Run the pole-star animation](../axis.html) backward toward 3000 BCE to find Thuban near the pole. Go forward about half a precession turn to see the pole pass through Vega’s neighborhood. [NASA describes the change in guide stars](https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question64.html). A bright guide star can still lie several degrees off the pole.

The diagram keeps the stars at fixed coordinates and holds tilt fixed. [Plot a fixed direction against a changing equator](../orientation.html#trail) to isolate the frame effect. A dated close-approach claim also needs the star’s own motion, uncertainty in its space velocity and a suitable long-term pole model.
