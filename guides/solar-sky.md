# Solar time and the local sky

Use [Solar time and the seasons](../solar-time.html) to compare a sundial with a steady clock. Use [The local sky](../night-sky.html) to change latitude, longitude, time and horizon limits. Both tools keep the chosen fixed UTC offset year-round. Adjust it for the local date you want to reproduce.

<h2 id="q7">Why can the shortest local day fall before the calendar date of the solstice?</h2>

The solstice is one instant worldwide. A day of daylight is the interval between **two local crossings**, sunrise and the following sunset. Near the solstice, solar declination changes very slowly. The daylight interval centered closest to the extreme can begin on the previous civil date, particularly at the western side of a time zone. The changing speed of apparent solar time also shifts sunrise and sunset relative to civil noon. Earliest sunset, shortest daylight and latest sunrise can fall on three different dates. [USNO on the seasonal timing](https://aa.usno.navy.mil/faq/rs_solstices)

At [43.36° N, 8.41° W in 2014](../solar-time.html?year=2014&latitude=43.36&longitude=-8.41&zone=1#daylight), the model puts the December solstice just after local midnight on the 22nd and the slightly shorter daylight interval on the 21st. The difference is about 0.3 second. At [Ashland, Oregon, in 2020](../solar-time.html?year=2020&latitude=42.19&longitude=-122.7&zone=-8#daylight), the same model gives the 21st the shorter interval, also by about 0.3 second. Rounding alone can obscure such differences. Actual refraction, terrain and observer height can easily dominate them. The table checks seven nearby days for complete sunrise-to-sunset intervals. [Rise and set definitions](https://aa.usno.navy.mil/faq/RST_defs)

<h2 id="q11">How does axial tilt contribute to the equation of time?</h2>

Earth's tilt projects motion along the ecliptic onto the celestial equator at a changing rate. Even if the Sun moved at constant speed along the ecliptic, its right ascension would vary unevenly. This produces two advances and two delays of apparent solar time per year. A first estimate for the tilt contribution in radians is tan²(ε/2) sin(2λ), where ε is obliquity and λ is the uniform solar longitude. The amplitude at 23.44° is about 9.9 minutes. Choose **Tilt alone** under the [analemma](../solar-time.html#analemma). [USNO equation of time](https://aa.usno.navy.mil/faq/eqtime)

<h2 id="q12">How far can apparent solar time depart from mean solar time, and how accurate is the equation that describes it?</h2>

At noon UT every day in [2022](../solar-time.html?year=2022#analemma), CADENCE finds apparent solar time about **14.19 minutes behind** mean solar time on February 11 and **16.44 minutes ahead** on November 3. A positive value means a sundial runs ahead of local mean time. Longitude relative to the time-zone meridian and daylight saving add separate offsets when comparing with a wristwatch.

For the same daily sample the compact USNO formula differs from Astronomy Engine 2.1.19 by **0.91 second RMS**, with a maximum absolute difference of **1.79 seconds**. These are differences between two calculations sampled at Greenwich mean noon. Continuous extrema and accuracy against measured Earth rotation require additional checks. The comparison computes apparent sidereal time minus apparent solar right ascension of date at noon, wrapped to ±12 hours. [USNO approximation and stated range](https://aa.usno.navy.mil/faq/sun_approx) · [Astronomy Engine](https://www.npmjs.com/package/astronomy-engine/v/2.1.19)

<h2 id="q13">How do you derive the equation of time and the shape of the analemma?</h2>

Start with a fictitious mean Sun, advancing uniformly. At the same mean time every day, its hour angle stays fixed. The apparent Sun moves eastward in right ascension α, so its hour angle differs from the mean Sun's by the mean angle q minus α. Convert degrees to clock minutes at four minutes per degree.

For the [interactive approximation](../solar-time.html#analemma), let D count days since JD 2451545.0. All angles below use degrees, including the arguments of the trig functions.

1. Set g = 357.529 + 0.98560028 D and q = 280.459 + 0.98564736 D.
2. Approximate true longitude by λ = q + 1.915 sin(g) + 0.020 sin(2g). Set ε = 23.439 − 0.00000036 D.
3. Rotate the ecliptic unit vector (cos λ, sin λ, 0) through ε. Its equatorial components become (cos λ, cos ε sin λ, sin ε sin λ).
4. Take α = atan2(cos ε sin λ, cos λ), declination δ = asin(sin ε sin λ), and E = 4 × wrap(q − α) in minutes, with wrapping to ±180°.
5. Plot E horizontally and δ vertically at one fixed mean time each day. The resulting loop is the analemma in time and declination coordinates. For a camera view, transform those directions to local altitude and azimuth at the observing site.

The Rust comparison can set λ = q to remove orbital-speed variation, or ε = 0 to remove the projection effect. The two effects interact because the projection uses the varying λ. [USNO solar coordinate algorithm](https://aa.usno.navy.mil/faq/sun_approx)

<h2 id="q14">Why is a solar day longer than a sidereal day?</h2>

While Earth rotates once relative to the stars, it also travels nearly one degree around the Sun. Earth must turn a little farther to put the mean Sun back on the meridian. There is about one extra sidereal rotation per year. Using 365.2422 mean solar days gives 86,400 × 365.2422 / 366.2422 ≈ 86,164 seconds or **23 h 56 min 4 s** per mean sidereal day. Strict sidereal time tracks the moving equinox, which adds a small distinction from rotation against a fixed stellar frame. [USNO on sidereal time](https://aa.usno.navy.mil/data/siderealtime)

<h2 id="q44">How close to sunset does the Full Moon actually rise?</h2>

Full Moon means a 180° difference in apparent ecliptic longitude. Lunar latitude, the hours between exact phase and local sunset, parallax, refraction and the angle of the Moon's path to your horizon all affect the rise time. Choose the sunset nearest exact Full Moon, then the moonrise nearest that sunset. A different pairing rule can change the answer. [USNO lunar phases](https://aa.usno.navy.mil/faq/moon_phases) · [Horizon conventions](https://aa.usno.navy.mil/faq/RST_defs)

For [Prague in 2024](../night-sky.html?date=2024-06-03&latitude=50.08&longitude=14.42&offset=2#moonrise), the twelve modeled pairs range from **39.4 minutes before** sunset in November to **42.0 minutes after** in July. Change the site and recalculate. The search allows up to 24 hours in each direction for each horizon event, so polar dates can have missing pairs.

<h2 id="q64">Why did Jupiter and Venus appear vertically aligned at a particular observer latitude?</h2>

Two planets look stacked when they share **local azimuth** at different altitudes. The local vertical points toward the zenith. The angle between that vertical and the ecliptic changes as Earth turns, and the planets also have different ecliptic latitudes. The whole ecliptic need not be vertical.

At the [49° N example](../night-sky.html?date=2019-01-20&latitude=49&longitude=0&offset=0&minute=310) on January 20, 2019 at 05:10 UT, Venus was 3.25° higher than Jupiter with just 0.006° of modeled azimuth difference. Move the time slider to watch the difference change. A lunar eclipse requires a separate alignment of the Sun, Earth and Moon near a lunar node. [Topocentric frame definitions](https://ssd.jpl.nasa.gov/horizons/manual.html) · [Eclipse geometry](eclipse-geometry.md)

<h2 id="q66">Does Mars reach peak apparent brightness at opposition, at perihelion or at a different time?</h2>

Maximum brightness can fall between or near these events. Reflected flux depends on sunlight at Mars, the view of its illuminated surface and distance from Earth. In a simple model, flux scales as Φ(α)/(r² Δ²) where Φ is the phase function, r is Sun–Mars distance and Δ is Earth–Mars distance. The three factors need not peak together. [NASA on Mars brightness](https://science.nasa.gov/resource/mars-apparent-brightness-increases-as-it-gets-closer-to-earth/)

In the [2018 comparison](../planet-returns.html?year=2018#mars), the modeled opposition occurred on July 27, the brightest hourly sample on July 28, the closest sample on July 31 and the nearest perihelion on September 16. The brightness difference between opposition and the maximum was about 0.002 magnitude. The ranking depends on the phase law and ignores short-term surface and dust changes. The page uses Astronomy Engine's illumination model at hourly offsets over ±60 days around equal heliocentric longitude. [NASA July 31 distance check](https://science.nasa.gov/image-article/apod-2018-august-31-close-mars/) · [Model implementation](https://github.com/cosinekitty/astronomy/blob/master/source/js/astronomy.ts)

<h2 id="q71">Which members of a six-planet alignment could actually be seen from Prague on June 3, 2024?</h2>

**Mars and Saturn** were the plausible unaided-eye targets. At [04:10 local time in Prague](../night-sky.html?date=2024-06-03&latitude=50.08&longitude=14.42&offset=2&minute=250) on June 3, 2024, the Sun was 6.3° below the geometric horizon. Mars was about 9.9° high and Saturn about 18.4°, each near magnitude +1. Mercury and Jupiter were still below the horizon. Uranus was only 0.4° high. Neptune was about 17° high but near magnitude +7.9 in brightening twilight. [NASA June 2024 observing guide](https://science.nasa.gov/solar-system/skywatching/whats-up-june-2024-skywatching-tips-from-nasa/)

Using the 5° minimum altitude and −6° Sun cutoff, five-minute samples put Mars in the window from 03:40 to 04:10 and Saturn from 02:40 to 04:10 at UT+2. Neptune passes the geometry filter too. Sky brightness and optical equipment matter. The calculation uses a sea-level site at 50.08° N, 14.42° E. Azimuth and altitude use the local observer, while the magnitude and Sun separation columns use geocentric estimates. Actual cloud, haze and obstructions would require an observing record.

<h2 id="q77">How do the relative motions of Earth and Venus produce Venus’s apparent retrograde loops?</h2>

Viewed from Earth, the line of sight is the vector from Earth to Venus. In a planar approximation write this as (x, y) = rᵥ − rₑ. Its angular speed is (x ẏ − y ẋ)/(x² + y²). When Venus passes us on the inside track, the numerator can change sign. The apparent longitude then decreases even as both bodies keep orbiting forward. Their orbital planes differ, so the latitude varies as well. [Kepler's laws](https://science.nasa.gov/solar-system/orbits-and-keplers-laws/)

Move the slider through the [2018 Venus loop](../planet-returns.html?year=2018#venus). In this scan the westward daily samples run from October 6 through November 15 around the October 26 inferior conjunction. The curve uses apparent geocentric ecliptic coordinates of date. Rates use a centered two-hour difference. The first and last westward samples bracket the observed reversal interval only to the daily sampling resolution. [Astronomy Engine](https://www.npmjs.com/package/astronomy-engine/v/2.1.19)
