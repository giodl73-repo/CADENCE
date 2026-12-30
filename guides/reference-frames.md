# Precession, nutation and measurements

[Watch both poles move](../orientation.html) and compare the coordinates of a fixed star, the Sun’s contribution to precession and the small corrections called nutation. An angular rate needs an axis, a frame and an interval.

<h2 id="q101">How could observations tell motion of the equator apart from motion of the ecliptic?</h2>

Measure **two independent normals** in a common celestial frame. Very long baseline interferometry (VLBI) against distant radio sources constrains the celestial intermediate pole. Use Earth orientation observations and a declared precession–nutation convention to separate its short oscillations from the mean equator. Range and track Solar System bodies, fit an ephemeris and derive a mean orbital plane for the Earth–Moon barycenter. A single instantaneous cross product of position and velocity gives an osculating normal, which also contains short changes.

The direction where those planes intersect is the equinox. Watching that intersection alone cannot say which plane moved. [Compare the two paths](../orientation.html#poles) in axes fixed to the International Celestial Reference System (ICRS). The curves use mean models. Independent observations and their covariance would be needed to test residual motions. [IERS terminology](https://iers-conventions.obspm.fr/content/iccapp.pdf) · [JPL ephemerides](https://ssd.jpl.nasa.gov/planets/eph_export.html)

<h2 id="q102">Does Earth’s orbital plane itself undergo nodal precession?</h2>

Yes. Gravitational perturbations change the inclination and node of Earth’s orbit. A drawing of a fixed ellipse with a slowly turning perihelion shows only the in-plane part. [Load La2010a in Orbital pole](../pole.html) and track the Earth–Moon barycenter’s mean orbital normal against the invariant plane. For a given inclination, turning the node changes the normal’s direction even when its distance from the reference pole is constant. See [how the orbital elements are converted](precessions.md).

<h2 id="q103">What direction does Earth’s spin axis circle, and does that center stay put?</h2>

The **north ecliptic pole**, perpendicular to Earth’s orbital plane, is the center of the simplest precession cone. Freeze today’s plane and obliquity and the mean spin pole would describe a circle about 23.44° away from that center. In reality the center moves and the radius changes. No single stationary star marks the center for all epochs.

[Move the epoch slider](../orientation.html#poles). The dashed circle freezes the selected epoch’s geometry. The right-hand disk enlarges the motion of the orbital pole around its J2000 direction. The angle between the two modeled normals is 24.149° at Julian epoch −10000, 23.439° at 2000 and 22.657° at 10000. These are Julian epochs in years, with signed values before the era.

The [stellar matrices](../data/stellar-frames.json) use ERFA [ltpb](https://github.com/liberfa/erfa/blob/master/src/ltpb.c) and the [orbital normals](../data/orientation.json) use the last row of [ltecm](https://github.com/liberfa/erfa/blob/master/src/ltecm.c). Both are long-term mean-frame models from Vondrák, Capitaine and Wallace, including frame bias. The refresh checks that the first rows point to the same equinox at 801 epochs. Neither path includes daily polar motion.

<h2 id="q104">Does the rate of precession change between equinox and solstice?</h2>

**For the Sun alone in a rigid symmetric Earth model, yes.** The part of the torque that drives westward precession vanishes at the equinoxes. In a circular orbit it reaches twice its annual mean at the solstices. The Moon still contributes, and an observed pole series also includes nutation and other motions.

[Change the eccentricity](../orientation.html#torque). For obliquity 23.44°, eccentricity 0.0167 and solar longitude 282.9° at perihelion, the teaching calculation gives a time mean of **15.949 arcseconds per year**, 30.378 at the June solstice and 33.495 at the December solstice. The difference comes from the inverse cube of solar distance.

For a rapidly rotating oblate body, the leading torque has direction proportional to `(s · u)(s × u)`, with s the spin unit vector and u the Sun direction. Project onto the tangent to the precession cone. The positive westward rate is `3 n² H cos(ε) sin²(λ) (a/r)³ / ω`. The Sun’s ecliptic longitude is λ, mean motion n, spin rate ω, tilt ε and dynamical ellipticity H. We use 365.256 days per orbit, 86,164.09 seconds per spin and [H = 0.003273795](https://www.astro.ro/~roaj/22_1/04-cm-Mihaila-Vilcu.pdf). A Julian year is 365.25 days.

For the mean, replace `sin²(λ)(a/r)³` by `1 / (2(1−e²)^(3/2))`. Time per unit longitude is proportional to r². The [Rust calculation](../model.rs) checks that mean against a numerical orbit. This is a precession component per unit time. The axis retains its orientation as the driving term changes. [Fitzpatrick on lunisolar precession](https://farside.ph.utexas.edu/teaching/355/Surveyhtml/node66.html)

<h2 id="q105">What track would a fixed star trace in right ascension and declination as the equator precesses?</h2>

[Choose a star and epoch span](../orientation.html#trail). The model holds its [XHIP direction](https://arxiv.org/abs/1108.4971) at the catalog epoch J1991.25 fixed in ICRS. For every 25-year step it multiplies that unit vector by the mean equator and equinox matrix of date. Right ascension (RA) is atan2(y,x) and declination is atan2(z,√(x²+y²)). Divide RA in degrees by 15 for hours.

Unwrap each RA to the nearest 360° branch of the previous sample. This keeps a crossing of 0 h from drawing a false line across the chart. RA is undefined at a pole and a coarse grid can miss rapid direction changes close to it. The plot excludes proper motion, parallax, nutation and aberration. [Turn stellar motion back on](../star-lab.html) to see how the answer changes.

<h2 id="q106">How large is the difference between the IAU 2000A and 2000B nutation series?</h2>

For **16,801 daily samples** at 00:00 TT from January 1, 1990 through December 31, 2035, the largest absolute difference in nutation longitude is **2.748 mas**. The obliquity component reaches 0.861 mas. [Inspect the full series](../orientation.html?begin=1990-01-01&end=2035-12-31#nutation) or zoom in using a shorter date range. A mas is a milliarcsecond.

On November 5, 1990 the longitude residual B − A was −2.748 mas. Near Earth’s 23.44° tilt, a change in longitude moves the pole by only about 0.398 times that angle. Combine the components as `√[(sin ε × δψ)² + (δε)²]`. The largest estimated pole difference here is **1.104 mas**. A nominal 1 mas pole accuracy need not bound every raw longitude value. [ERFA’s 2000B notes](https://github.com/liberfa/erfa/blob/master/src/nut00b.c) describe the 77-term series, planetary offsets and occasional excursions. Truncating 2000A yourself omits other differences between the models.

Run `python scripts/refresh-orientation.py` with NumPy and PyERFA 2.0.1.5. It evaluates [nut00a](https://github.com/liberfa/erfa/blob/master/src/nut00a.c) and nut00b at the same two-part Julian date. The file keeps 2000A and B − A in integer microarcseconds. The display uses a linear mean obliquity in the tangent-plane approximation, 84,381.406″ − 46.836769″ per Julian century from J2000. A daily maximum may miss an intervening peak. This comparison measures agreement between two theories. Observed pole motion also includes effects such as free core nutation.

<h2 id="q107">How does changing celestial north alter the measured position angle of a double star?</h2>

Position angle is measured east from local celestial north at the primary. Even a rigid pair acquires a different angle when the coordinate grid turns. [Use Vega with a hypothetical companion](../orientation.html?star=Vega&firstEpoch=1900&lastEpoch=2100#trail). Fix a tangent 45° east of ICRS north. The mean-of-date position angle is **45.705° in 1900 and 44.296° in 2100**. These numbers do not describe a measured Vega binary.

Build the tangent as `north cos(P) + east sin(P)`. Rotate both it and the star into the new frame. Construct fresh north and east there, then take atan2 of the tangent’s east and north components. Compare angles after putting both epochs in one frame before inferring orbital motion. Near Polaris the same exercise gives a much larger apparent change. [USNO double-star astrometry](https://aa.usno.navy.mil/downloads/reports/Wycoffetal2006.pdf)

<h2 id="q108">How can Python retrieve Earth orientation data for an observer’s inertial position and velocity?</h2>

Use **UT1−UTC** for rotation and **PM_x, PM_y** for polar motion. Preserve the terrestrial coordinates, UTC date, leap-second table, IERS release and destination frame. [Astropy’s IERS guide](https://docs.astropy.org/en/stable/utils/iers.html) explains measured and predicted entries. The [EarthLocation method](https://docs.astropy.org/en/stable/api/astropy.coordinates.EarthLocation.html) returns a geocentric celestial state.

    from astropy import units as u
    from astropy.coordinates import EarthLocation
    from astropy.time import Time
    from astropy.utils import iers

    iers.conf.auto_download = False
    table = iers.IERS_B.open(iers.IERS_B_FILE)
    with iers.earth_orientation_table.set(table):
        t = Time("2024-01-01T00:00:00", scale="utc")
        site = EarthLocation.from_geodetic(-0.0015*u.deg, 51.4779*u.deg, 46*u.m)
        print(t.delta_ut1_utc, table.pm_xy(t), t.ut1, t.tt)
        position, velocity = site.get_gcrs_posvel(t)

Run `python scripts/observer-state.py` for the full check. Astropy 8.0.1 and astropy-iers-data 0.2026.7.13.0.54.2 gave UT1−UTC +0.0087572 s, polar motion (+0.136896″, +0.202197″) and TT 00:01:09.184. For this WGS84 site near Greenwich the GCRS position was approximately (−668997.424, 3922157.381, 4968307.726) m and velocity (−285.995561, −49.625003, +0.665574) m/s.

The centered two-second position difference divided by two seconds agreed to 0.03 mm/s. That checks units and direction within the same library. Use a fresh leap-second file and Earth orientation table for recent dates. An offline table outside its coverage cannot supply a new observation.

<h2 id="q109">Which planets have known spin precession rates and how are those rates obtained?</h2>

Separate the **direction change on the sky** from the rate of a phase around a cone. The table gives reproducible local direction speeds from the [NAIF pck00011 kernel](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/pck/pck00011.tpc). Compute the great-circle angle between its J2000 pole vectors at Julian years 1999 and 2001 and divide by two. This includes any periodic terms. CADENCE restricts the [kernel comparison](../spin-poles.html) to **1950–2050**. The two-year diagnostic is specific to that interval around J2000.

| Planet | Pole arcseconds per year | Basis and limits |
| --- | ---: | --- |
| Mercury | 0.592 | Cartographic secular pole terms. Spacecraft and radar constrain a pole near a dynamical Cassini state. |
| Venus | 0 in this kernel | Constant cartographic pole. [Radar speckles in 2006–2020](https://arxiv.org/abs/2103.01504) independently gave a cone rate of 44.58 ± 3.3″/yr. |
| Earth | 20.052 | Low-order mean pole. Use VLBI, IERS and a proper precession–nutation theory for observations. |
| Mars | 3.346 | Secular plus oscillatory terms. [InSight radio tracking](https://publi2-as.oma.be/record/6491/files/Le-Maistre2023aa00.pdf) constrains precession and nutation independently. |
| Jupiter | 0.364 | Pole series with satellite terms. [Spacecraft tracking](https://www.mdpi.com/2226-4310/11/2/124) provides an independent orientation measurement. |
| Saturn | 0.205 | Linear pole coordinates here. The [dynamics of the giant planets](https://astro.troja.mff.cuni.cz/davok/papers/jup_sat_obli_ApJ2015.pdf) also depend on satellite torques. |
| Uranus | 0 in this kernel | Fixed cartographic direction. [Satellite and ring fits](https://iopscience.iop.org/article/10.3847/1538-3881/ad99d1) constrain the pole. |
| Neptune | 16.842 | Periodic pole terms dominate this short chord. Extrapolating it as a constant precession speed would be misleading. |

A constant entry means the model supplies no drift. For a simple cone multiply its azimuthal rate by sine of the cone angle to obtain the speed along the sphere. Pole fits and precession theory also require a consistent convention for retrograde planets. [IAU working group report](https://pubs.usgs.gov/publication/70212485) · [Kernel reproduction and conventions](spin-poles.md)

<h2 id="q111">Which constellation will contain the March equinox around 6500 CE?</h2>

[Jump to 6500 CE](../axis.html?years=4500&origin=24). The schematic March equinox lies in **Sagittarius** under the IAU boundaries and **Capricorn** under the example equal sectors with the 24° origin. Moving that origin changes the sector. The sky boundary stays in place. This uses the constant-rate model on that page. For precision boundary dates, propagate the equator and ecliptic and transform to the boundary frame. [How the conventions differ](planetary.md#pole-stars-and-astrological-ages)

<h2 id="q112">How can the equinox change constellations if spring starts at the same zodiac sign each year?</h2>

In the tropical zodiac the March equinox **defines** 0° Aries. The reference point moves along with the seasonal coordinate system. Relative to distant stars, precession moves the intersection of the equator and ecliptic westward. The Sun can therefore be in the constellation Pisces at the start of tropical Aries.

A constellation is an irregular sky area. A zodiac sector spans 30°. [Change the sector origin](../axis.html) while holding the epoch fixed, then change the epoch with the origin fixed. The first comparison changes a labeling convention, the second changes the modeled direction. [University of Nebraska astronomy module](https://astro.unl.edu/naap/motion3/zodiac.html)
