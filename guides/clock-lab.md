# Earth rotation and time scales

[Rank rotation days](../clock-lab.html#rotation), [convert a clock reading](../clock-lab.html#epoch) or [shift an eclipse](../clock-lab.html#shift). UT1 follows Earth’s rotation. UTC labels civil time using atomic seconds. TT is a uniform time scale for calculations near Earth. A calendar decides what to call a day.

<h2 id="q233">When was the longest day actually measured by Earth rotation records?</h2>

The largest estimate in the bundled [IERS C04 record](https://datacenter.iers.org/versionMetadata.php?filename=latestVersionMeta%2F254_EOP_C04_20u24.62-NOW254.txt) is **12 April 1972 at 00:00 UTC**, 4.3550 ms above 86,400 seconds. The next is 31 October 1971 at +4.3480 ms. Their difference of 0.007 ms is tiny beside the reported errors of 0.7 and 1.0 ms. The ranking cannot securely distinguish a unique longest day.

[Inspect all 23,709 daily values](../clock-lab.html#rotation) from 1 January 1962 through 29 November 2026. This snapshot has no gaps. Another 2,818 estimates overlap the first entry’s ± one-error interval. That descriptive count ignores covariance and selection of an extreme. These are combined estimates of rotation rate at midnight. A leap-second day can contain 86,401 labeled seconds independently of that rate. Daylight duration is another question again.

[Reverse the ranking](../clock-lab.html?order=Shortest#rotation) to see 5 July 2024 at −1.6508 ± 0.0246 ms. Try the same dates with a revised [C04 midnight text file](https://datacenter.iers.org/data/latestVersion/EOP_20u24_C04_one_file_1962-now.txt). A local file stays in your tab. Save the CSV with it, since sharing the link only preserves the settings. The TSV sends the ranked dates to [Find overlaps](../overlap.html). Preselect a comparison window before interpreting a match.

For reproducibility, `scripts/refresh-rotation.py` reads the 21-column file and packs columns 13, 21, 8 and 16 (one-based) in tenths of a microsecond with explicit missing days. It stores the file checksum. The plot uses milliseconds for excess length of day, seconds for UT1−UTC. No extrapolation or gap filling is applied.

<h2 id="q263">How do I convert seconds since the J2000 terrestrial time epoch into UTC timestamps?</h2>

[Zero seconds from J2000 TT](../clock-lab.html#epoch) is **2000-01-01 12:00:00 TT = 11:58:55.816 UTC**. Use a continuous count of elapsed SI seconds. TT here is the standard realization TAI + 32.184 s, and TAI was 32 s ahead of UTC at that instant. See [USNO’s time scale definitions](https://aa.usno.navy.mil/faq/TT).

[Step through the end of 2016](../clock-lab.html?direction=UTC#epoch). At 536500867.184, 536500868.184 and 536500869.184 TT seconds past the epoch, UTC reads 23:59:59, 23:59:60 and then 00:00:00. TAI−UTC changes from 36 to 37 seconds at midnight. Subtracting a single modern offset from all dates would lose that second.

The converter uses integer milliseconds, the [USNO offset history](https://maia.usno.navy.mil/ser7/tai-utc.dat) from 1972 onward and [IERS Bulletin C 72](https://datacenter.iers.org/data/html/bulletinc-072.html) through the end of 2026. All 27 positive steps are checked in both directions. Earlier UTC had rate changes. Future steps need updated announcements. Check the epoch and scale in the file header before using seconds labeled J2000, especially barycentric TDB seconds.

<h2 id="q201">When Earth’s spin pole moves across the crust, does the equatorial bulge move too?</h2>

The reference ellipsoid stays fixed in the mapping convention. The instantaneous axis moves relative to the crust. Its changing centrifugal potential deforms the solid Earth and redistributes ocean water. The resulting **pole tide** is a small, measurable displacement superposed on the permanent equatorial bulge.

[Plot observed pole coordinates](../pole.html#observed-polar-motion) from a C04 file. Subtract the conventional secular pole before modeling the tide. At colatitude 45° and longitude 0°, a residual m₁ of +0.3″ and m₂ of zero gives about −9.9 mm radial displacement from the −33 mm per arcsecond coefficient in the [IERS station displacement conventions](https://iers-conventions.obspm.fr/content/chapter7/icc7.pdf#page=16). A geometric pole shift of 0.3″ corresponds to roughly 9 m along the surface. The displacement of a crustal station is far smaller.

<h2 id="q212">How much could unknown changes in Earth’s rotation disrupt an eclipse prediction made 600 years ahead?</h2>

For a forecast 600 years ahead, **the uncertainty in ΔT = TT − UT1 matters for local visibility**. Keep the eclipse geometry at the same TT. An extra 60 seconds of ΔT means less rotation, shifting the corresponding ground longitude about 0.251° east. [Test that scenario](../clock-lab.html#shift). It gives about 28 km at the equator and 20 km at 45° latitude. Only the component across the path changes the distance to its edge.

Sixty seconds is an assumed error for the exercise. To estimate actual uncertainty use a specified Earth rotation forecast, its error model and a dated ephemeris. [NASA discusses the extrapolation and longitude dependence](https://eclipse.gsfc.nasa.gov/SEhelp/rotation.html). Future civil clock adjustments change the published local time, while uncertainty in orientation changes which ground sites see totality.

<h2 id="q213">Would half a precession cycle bring northern summer to December on the Gregorian calendar?</h2>

**December stays near northern winter** under a continuing seasonal calendar. Half a precession cycle moves the equinox roughly halfway around the stellar background. It changes which stars are behind the Sun each season. [Follow the equinox against the stars](../axis.html).

The Gregorian rule averages 365.2425 days. Hold the [mean tropical year](https://aa.usno.navy.mil/faq/leap_years) fixed at 365.2422 days for a rough check. In 12,900 years the difference is about 3.9 days, far short of six months. This is an illustration of scale. Earth’s rotation, year length, season-specific crossings and future calendar rules all complicate an actual date that far ahead.

<h2 id="q222">What is the term for skipping a second, and is there an equivalent for omitting a calendar day?</h2>

A [negative leap second](https://www.timeanddate.com/time/negative-leap-second.html) would jump from 23:59:58 to 00:00:00. Every leap second in [our historical table](../clock-lab.html?direction=UTC#epoch) was positive. At the day scale specify which rule or label was omitted. The Gregorian calendar suppresses the Julian leap day in 2100, so 28 February goes straight to 1 March.

A reform can also skip labels already in use. Where the 1582 Gregorian reform took effect immediately, 4 October was followed by 15 October. [USNO’s Julian date notes](https://aa.usno.navy.mil/data/JulianDate) explain why the continuous day count and sequence of weekdays carried on. Adoption dates varied by place.

<h2 id="q244">Which other calendars divide time into repeating units comparable to a week?</h2>

The familiar [seven-day week](https://www.timeanddate.com/calendar/days/7-days-week.html) continues across month boundaries. A 30-day month advances the weekday of the next month’s first day by two. A month divided into three ten-day sections can start again at section one every month.

Compare [ancient Egyptian ten-day divisions](https://www.metmuseum.org/essays/telling-time-in-ancient-egypt) with the [French Republican calendar](https://www.napoleon.org/en/history-of-the-two-empires/the-republican-calendar/). In the latter, twelve 30-day months each held three décades. Complementary days sat outside the months. For a conjunction search, specify the extra-day rule. Extending an unbroken ten-day count over five extra days would offset the next year’s first position by five.

<h2 id="q245">Why don’t leap seconds correct the difference between the Gregorian and tropical years?</h2>

There are 97 leap days per 400 Gregorian years, giving 146,097 days. Using a constant 365.2422-day tropical year for comparison leaves 0.12 day, about 2 h 53 min, after 400 years. **Leap days** manage the seasonal alignment of calendar labels. See [USNO’s leap-year explanation](https://aa.usno.navy.mil/faq/leap_years).

**Leap seconds** have kept UTC near UT1 as Earth’s spin rate varies. Their timing depends on that measured difference. [Compare UTC and TT at a leap](../clock-lab.html?direction=UTC#epoch) and read the [NIST explanation](https://www.nist.gov/pml/time-and-frequency-division/leap-seconds-faqs). The 400-year calculation does not tell us when to make a clock adjustment.

<h2 id="q254">Why was the calendar era chosen as it was, and did it originally include a year zero?</h2>

Dionysius Exiguus used years from the Christian Incarnation in his sixth-century Easter table, replacing an era named for Diocletian. [USNO describes how the tables connect](https://aa.usno.navy.mil/faq/millennium). The choice of epoch is a historical convention and does not independently date the birth.

Historical numbering runs **2 BCE, 1 BCE, 1 CE, 2 CE**. The equivalent astronomical years are **−1, 0, 1, 2**. For a BCE label n use 1 − n. The interval from the start of 2 BCE to the start of 2 CE is three years. [NASA’s year conventions](https://eclipse.gsfc.nasa.gov/help/dates.html) explain this offset. Specify Julian or Gregorian separately from the year numbering.

<h2 id="q255">Why keep calendar years tied to whole days when atomic clocks can run independently?</h2>

Whole dates keep local noon and night recognizable for ordinary scheduling. A fixed duration is useful for elapsed time. For example, 365 × 86,400 seconds repeated for 100 years falls about 24.22 days short of 100 idealized seasonal years. The [Gregorian leap rule](https://aa.usno.navy.mil/faq/leap_years) removes most of that difference.

Now suppose each rotation day were 1 ms long compared with 86,400 SI seconds. Over 365 rotations a uniform clock would accumulate a 0.365-second difference. Real changes vary in both directions, as the [daily measurements](../clock-lab.html#rotation) show. Compare an integrated rotation rate with an atomic clock, and a seasonal crossing with a date. Each comparison has its own correction.

<h2 id="q272">Why is February the short month, and would swapping its length with another month change the calendar cycle?</h2>

February inherited its short length and its role as the place for intercalation from the Roman calendar. The Julian arrangement already had the familiar 28-day February with an extra day in leap years. The [Roman calendar history](https://penelope.uchicago.edu/encyclopaedia_romana/calendar/romancalendar.html) separates early traditions from later reforms.

Swap February and April, moving the leap adjustment with the short month. In a common year, March 1 moves from day 60 to 62, April 1 from 91 to 93, and May 1 stays on day 121. The year still holds 365 days, or 366 in a leap year. Under the same Gregorian leap rule the weekday pattern still repeats in 400 years because 146,097 is divisible by seven.

<h2 id="q273">What do observers measure to determine UT1, and how does a measurement become a time value?</h2>

Radio telescopes on different continents receive the same quasar wavefront at slightly different times. To first order the geometric delay is the baseline projected onto the source direction divided by light speed, with sign set by station order. Earth rotation changes the projection. For a 6,000 km east–west baseline in a favorable geometry, a 1 ms change in UT1 rotates the baseline by about 7.29 × 10⁻⁸ radians. Its end shifts by roughly 44 cm in inertial coordinates, a delay of about 1.46 ns.

One delay cannot separate clock, atmosphere, geometry and rotation. [VLBI observers sample multiple quasars](https://www.earthdata.nasa.gov/s3fs-public/imported/NASA_SOP_2018_Beacons_in_the_sky_help_monitor_Earth_s_orientation_in_space.pdf) and [fit UT1 along with clock and troposphere terms](https://ivscc.gsfc.nasa.gov/publications/gm2000/nothnagel1.pdf#page=3). IERS combines orientation estimates. The baseline above is illustrative and does not recreate a specific observing session.

[Look up 2000-01-01 00:00 UTC](../clock-lab.html?begin=2000-01-01&finish=2000-01-01#rotation). UT1−UTC = +0.3554724 s with reported error 0.0000295 s. For this date use u = −0.5 + 0.3554724/86400 days from JD 2451545.0 UT1. The [IAU rotation angle](https://www.iers.org/SharedDocs/Publikationen/EN/IERS/Publications/tn/TechnNote29/tn29.pdf?__blob=publicationFile&v=3#page=133) is 360° times the fractional part of 0.7790572732640 + 1.00273781191135448 u, or **99.969297°**.

<h2 id="q286">Why doesn’t the civil year start at a solstice or another natural event?</h2>

The date marking the start of a year is a convention. One strand of [January 1 history](https://www.timeanddate.com/holidays/common/new-year-day) goes back to the installation of Roman consuls on that date in 153 BCE. Other societies and periods used different boundaries. The [French Republican calendar](https://www.napoleon.org/en/history-of-the-two-empires/the-republican-calendar/) tied the start to the autumn equinox at Paris.

A solstice is an instant and can fall on different civil dates in different places. A calendar tied to it must choose a meridian, clock and rule for the day containing the event. A fixed January 1 can stay near the December solstice simply by controlling average year length.

<h2 id="q287">How can Earth speed up temporarily if its rotation is slowing over the long term?</h2>

A long trend permits shorter excursions in both directions. [Historical eclipse and occultation records](https://pmc.ncbi.nlm.nih.gov/articles/PMC5247521/) give a mean increase of about 1.78 ms per century over the authors’ long interval. Tidal braking contributes, alongside other effects. Winds, water and the interior exchange angular momentum with the solid Earth on much shorter scales. [NASA describes the short-term changes](https://www.nasa.gov/centers-and-facilities/goddard/nasa-explains-why-june-30-will-get-extra-second/).

[Rank recent negative values](../clock-lab.html?order=Shortest&begin=2020-01-01#rotation). The July 2024 minimum is about 1.65 ms short. At the cited long-run rate the change over a single year would average only 0.0178 ms. Choosing two daily extremes to infer a secular slope would mix very different timescales. A leap second changes our time labels without applying a torque.
