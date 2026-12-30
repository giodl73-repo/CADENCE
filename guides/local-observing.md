# Same sky, different dates

[The sky by date](../sky-calendar.html) keeps the UTC offset you enter, including across a year boundary. Set longitude positive east. For Summer Time or another seasonal change, split the interval and run each offset separately. All examples use [Astronomy Engine 2.1.19](https://www.npmjs.com/package/astronomy-engine/v/2.1.19) and a sea-level observer.

A horizon crossing uses the upper limb of the Sun or Moon and 34 arcminutes of nominal refraction. The charts give geometric, topocentric center altitudes. The two conventions explain a slightly negative altitude at a visible sunrise. Terrain, eye height and actual refraction can change the result by minutes or more. [US Naval Observatory definitions](https://aa.usno.navy.mil/faq/RST_defs)

<h2 id="q114">When can the same sidereal time identify two instants on one civil date?</h2>

**During the first few minutes of a civil day, a sidereal reading can recur before the next midnight.** A mean sidereal turn takes about 23 h 56 min 04 s of solar time. The extra interval is roughly 3 min 56 s. Its sidereal labels depend on date, longitude and the chosen civil clock.

On January 1, 2025 at Greenwich, apparent sidereal time at 00:00 UT was about 6.72664 h. For a target of 6.75 h (06:45), take the positive wrapped difference and divide by 1.00273791 for a first estimate in solar hours. Repeat after adding 24 sidereal hours to the difference. Refining each estimate against apparent sidereal time gives **00:01:24 and 23:57:28 UT** to the nearest second. Keep every solution in the half-open local day. A log entry with only date and sidereal time can be ambiguous. Save the UT timestamp too. [USNO sidereal calculation](https://aa.usno.navy.mil/faq/GAST) · [Reference calculator](https://aa.usno.navy.mil/data/siderealtime)

<h2 id="q115">Why is Aberdeen’s winter-solstice daylight longer than its summer-solstice night?</h2>

At **57.15° N, 2.10° W**, the upper limb first appears while the center is still about 0.83° below level. It disappears after the center has crossed the horizon. This adds time to the winter day and subtracts time from the summer night. The shallow path in Aberdeen makes each extra fraction of a degree matter.

| Test in 2025 | First event, UT | Next event, UT | Elapsed |
| --- | --- | --- | --- |
| [Summer night](../sky-calendar.html?latitude=57.15&longitude=-2.1&zone=0&date=2025-06-21&lock=Sunset#day) | Jun 21 21:08:09 | Jun 22 03:12:35 | 6 h 04 min 26 s |
| [Winter day](../sky-calendar.html?latitude=57.15&longitude=-2.1&zone=0&date=2025-12-21&lock=Sunrise#day) | Dec 21 08:46:19 | Dec 21 15:26:51 | 6 h 40 min 32 s |

The difference is about **36 minutes**. Use the following morning’s sunrise for the night. Seconds here identify the model outputs for reproduction. The [USNO explanation of day length](https://aa.usno.navy.mil/faq/equinoxes) describes the same limb and atmosphere effects.

<h2 id="q116">Does a stick cast its shortest June shadow at the solstice instant or local noon?</h2>

A vertical stick on level ground gives a shadow of length **height divided by tan(solar altitude)** while the Sun is above the horizon. Find the highest local Sun. For Delhi (28.61° N, 77.21° E) on June 21, 2025 the solstice was about 02:42 UT, or 08:12 at UTC+5:30. Solar altitude was then 34.08°. A one-meter stick casts about **1.48 m** of shadow.

[Set the local clock](../sky-calendar.html?latitude=28.61&longitude=77.21&zone=5.5&date=2025-06-21&minute=743#day) near 12:23. A search within an hour of the meridian passage gives a maximum near 06:53 UT, 84.83° high and about **9 cm** of shadow. Transit and maximum agree to a second in this example. Changing declination can shift the maximum slightly away from transit, and the shortest shadow of the year can occur on another date in the tropics. [NOAA solar geometry](https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF)

<h2 id="q117">Does a day with exactly twelve hours of daylight also have sunrise exactly due east?</h2>

No. Equal daylight uses **two** crossings. Due east describes the azimuth of one. For a level horizon, `sin δ = sin φ sin h + cos φ cos h cos A`, where φ is latitude, δ declination, h altitude and A azimuth from north. At A = 90° the last term is zero. With the center below the horizon, due east can occur at nonzero declination.

[Step through London](../sky-calendar.html?latitude=51.5074&longitude=-0.1278&zone=0&date=2017-03-17&lock=Sunrise#day) at 51.5074° N, 0.1278° W. Here are complete intervals under the same horizon rule.

| March 2017 | Sunrise azimuth | Daylight |
| --- | ---: | ---: |
| 17 | 90.973° | 11:58:54 |
| 18 | 90.339° | 12:02:52 |
| 19 | 89.705° | 12:06:51 |
| 20 | 89.071° | 12:10:49 |

The daylight difference changes sign between the 17th and 18th. The azimuth passes through 90° between the 18th and 19th. Both latter bearings round to 90° at whole-degree resolution. [Compare with the equinox itself](https://aa.usno.navy.mil/faq/equinoxes).

<h2 id="q118">How does the midnight Sun make a full circuit for a viewer inside the Arctic Circle?</h2>

[Press Play in Tromsø](../sky-calendar.html#day) on June 21, 2025. The changing **local** frame matters. Your north, east and vertical directions rotate with Earth. Keeping a lamp in view while walking around it with your shoulders always facing one wall omits that rotation.

At 69.65° N, a declination near +23.44° puts the Sun roughly 3° above the northern horizon at lower culmination, and about 44° up toward the south at upper culmination. On this date the track stays above the horizon. Azimuth increases through east, south and west and wraps through north. The compass plot uses the zenith at its center, east to the right and equal radial spacing for equal altitude differences. Step with the arrow keys for one-minute changes. Playback advances ten minutes per frame.

<h2 id="q119">Which earlier dates put the Sun at the same altitude and azimuth as a planned observation?</h2>

[Try London on September 22, 2025 at 09:00 UT](../sky-calendar.html#matches). The target has azimuth 129.63° and altitude 27.07°. A ±0.25° limit on **each** coordinate admits March 20 at about 09:15 and March 21 at about 09:14 as well as September 22 the preceding year. Fixing the clock to 09:00 would miss the March matches.

For each earlier local date, scan hourly and refine around each sampled minimum of the larger absolute coordinate error, including near midnight. Measure azimuth by the shortest wrap across north. Keep one best time per date. The grid can miss narrow minima, especially at the zenith where azimuth loses meaning. The table reports geometry even below the horizon. [Solar time and the analemma](solar-sky.md) explain the shift in clock time.

<h2 id="q120">Can I advance one date at a time while keeping the sky view at local sunset or sunrise?</h2>

[Lock to sunset in London](../sky-calendar.html?latitude=51.5074&longitude=-0.1278&zone=0&lock=Sunset&date=2025-03-20#day) and choose **Next day**. The date advances, then the tool solves for that day’s first sunset. It recomputes the sky from the new instant. Sunrise works the same way. [A polar date with no sunset](../sky-calendar.html?lock=Sunset#day) leaves the sky table empty. No crossing from a neighboring day is substituted.

The dome marks planets, the Moon and a few fixed [J2000 stellar directions](https://simbad.cds.unistra.fr/simbad/) rotated to the equator of date. It omits stellar proper motion and annual aberration. A star above the horizon at sunset can still be lost in twilight. Use [Moving Stars](../stars.html) for changes over centuries.

<h2 id="q123">Why can the Moon rise in a very different direction just four days later?</h2>

[Compare January 1 and 5, 2025 in London](../sky-calendar.html#lunar). Moonrise moved from about **132.14° to 93.87°** clockwise from north. Topocentric declination at those rises increased from −25.40° to −3.06°. The Moon moved northward during its orbit, shifting the intersection of its daily arc with the horizon. The effect depends on latitude and local terrain.

Use the gold declination marks and the teal bearings, measured north of east, to follow the same change. The orbit’s inclination and [slow nodal cycle](moon-questions.md) affect how far the excursion can go. A four-day observation samples the fast orbital motion. An unidentified mountain skyline would need an actual site and elevation profile.

<h2 id="q124">Can I download a local moonrise and moonset timetable for planning observing sessions?</h2>

[Download the Moon table](../sky-calendar.html#lunar). Enter the first local date and up to 366 days. Each CSV row has a local date, coordinates, UTC offset, crossing rule, counts, local times to seconds, bearings and rising declination. The screen shows the containing minute. A zero count has an empty time field. Multiple crossings share a row in chronological order, separated by a slash.

For example, London on January 20, 2025 has no moonrise. The search evaluates the moving Moon continuously and assigns each crossing to its own date, including local midnight and excluding the next midnight. It never shifts the following rise into an empty cell. Compare with [USNO’s one-day tables](https://aa.usno.navy.mil/data/RS_OneDay) using the same location and offset.

<h2 id="q177">Is the Galactic center visible in the night sky for only half the year?</h2>

It depends on the site, the part of the night you can observe and the altitude you require. The Sun appears near the Galactic center direction around December, making that part of the sky difficult to see in darkness. Several months away from opposition there can still be a useful interval before dawn or after dusk.

[Los Angeles, 2025](../sky-calendar.html#annual) at 34.05° N, 118.25° W with fixed UTC−8 has **267 local dates** with at least one sampled time when the Sun is at or below −18° and the center is at least 10° high. [Try Tromsø](../sky-calendar.html?north=69.65&east=18.96&utc=1&minimum=1#annual). A declination near −29° keeps the center below that horizon throughout the year.

The chart uses the [Sagittarius A* direction](https://simbad.cds.unistra.fr/simbad/sim-id?Ident=Sgr+A%2A), rounded to J2000 right ascension 266.41683° and declination −29.00781°, rotated to the equator of each date. It samples every 20 minutes, starting at 00:10. A short opportunity can fall between samples. The visible band of the Milky Way extends well beyond this one direction.

<h2 id="q199">Which dates have the earliest and latest sunrises and sunsets in a whole year?</h2>

[Search a whole local year](../sky-calendar.html#annual). For Los Angeles in 2025 on fixed UTC−8 the earliest sunrise falls in the 04:41 minute on June 4–20. The latest sunset falls in the 19:08 minute on June 23–July 4. The earliest sunset is in the 16:43 minute from November 28 through December 10. The latest sunrise is in the 06:59 minute on January 4–10.

Count every crossing inside each civil day and compare **minute bins**, dropping seconds so a late-night event stays on its own date. Retain every tie and report missing dates independently. The CSV includes the entire series. Keep the UTC offset fixed to isolate the seasonal pattern. [USNO on solstices and extremes](https://aa.usno.navy.mil/faq/rs_solstices) explains why the clock extremes straddle a solstice.
