# From sunset to a dark sky

[Compare twilight, a sky patch and nights without planets](../evening-sky.html). Dates use the proleptic Gregorian calendar, the selected fixed UTC offset and an unobstructed sea-level horizon. Sky positions use [Astronomy Engine 2.1.19](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md). Rounded seconds help reproduce the calculation. Actual horizon times vary with the atmosphere and terrain.

<h2 id="q214">Can a fixed 72 minutes before sunrise or after sunset reliably stand in for a twilight angle?</h2>

Only occasionally. [At 40° N, 74° W](../evening-sky.html#twilight) on 20 March 2026, the Sun's center reaches −12° about **58.7 minutes** after sunset. On 21 June that takes **74.7 minutes**. Waiting exactly 72 minutes gives −14.49° and −11.64° respectively. The Sun crosses the horizon more obliquely on some dates and at some latitudes.

Change to Morning to look back from sunrise. The angle search stops at the adjacent lower meridian passage. A high-latitude summer can have a sunset and [no −18° crossing](../evening-sky.html?sunLat=55&sunDay=2026-06-21&angle=18#twilight). Closer to the pole even the [sunset can disappear](../evening-sky.html?sunLat=70&sunDay=2026-06-21#twilight). When a month is shorter, the table uses its last day.

<h2 id="q264">How can I estimate the brightness of one patch of sky as the Sun sinks below the horizon?</h2>

[Choose a patch](../evening-sky.html#patch) high above the horizon. At solar depression D = 10°, a moonless high-sky estimate is **18.005 V mag/arcsec²**. The [Paranal measurements by Patat and colleagues, Table 1](https://www.aanda.org/articles/aa/pdf/2006/31/aa4992-06.pdf#page=4) give 11.84 + 1.518x − 0.057x² with x = D − 5 and fitted scatter 0.18 mag. The fit spans 5° to 15° and pools pointings within 40° of the zenith. It cannot resolve the solar azimuth gradient or predict the bright horizon.

For a particular direction, enter altitude and azimuth relative to the Sun and compare the result with a V-band measurement at that pointing. Use the same passband, avoid bright stars, and record time, location, clouds and calibration. [Try an illustrative reading of 18.0](../evening-sky.html?measured=18#patch). With the default Moon the measured minus estimated value is +0.05 mag. A positive value means the measured patch is darker. Compare several clear evenings before attributing a residual to the model.

All terms are combined in nanoLamberts using B = 10^((26.33 − μ)/2.5). Subtract an adopted [21.6 mag/arcsec² Paranal dark level](https://arxiv.org/abs/astro-ph/0301115) in flux before adding your own baseline. This is an approximate separation of the background. The direction enters the Moon term and the extinction of the target. A different site's aerosols can also change the twilight term itself.

<h2 id="q275">How faint a star can I see in nautical twilight with a quarter Moon at least 50° away?</h2>

At the [default pointing](../evening-sky.html#patch) a quarter Moon 35° high is 55° from the zenith. With the Sun 10° down and extinction 0.15 mag per airmass, the contributions are about 78 nL dark sky, 2,060 nL solar twilight and 102 nL moonlight. The total is 17.95 V mag/arcsec². The illustrative naked-eye threshold is about **magnitude 5.0**. Across half to twice that extinction the model spans about 5.05 to 4.82. Individual observers and sky conditions can differ by much more.

The angular separation of two directions follows the spherical cosine rule. Approximate lunar phase angle as 180° minus Sun–Moon elongation. Use [Krisciunas and Schaefer, equations 9, 15 and 21](https://articles.adsabs.harvard.edu/pdf/1991PASP..103.1033K) for single-scattered moonlight. With degrees α for phase and ρ for Moon–patch distance, relative illuminance is 10^(−0.4 × (3.84 + 0.026α + 4 × 10⁻⁹α⁴)). Multiply by the scattering term 10^5.36 × (1.06 + cos²ρ) + 10^(6.15 − ρ/40), the Moon path transmission and one minus patch transmission. Transmission is 10^(−0.4kX) with X = (1 − 0.96 cos² altitude)^−½. The tool excludes close glare, very thin crescents and the opposition surge. The curve holds the lunar direction fixed as an experiment.

Apply [Crumey’s smooth point-source threshold, equations 25 and 28](https://crumey.co.uk/astronomy/mnras.pdf#page=9) to luminance in cd/m², using 2.54 × 10⁻⁶ lux for zero magnitude and 206,265 arcseconds per radian. Multiply threshold illuminance by a field factor of 2 and adjust the stellar magnitude for extinction relative to 0.15 mag at zenith. This reference is a modeling choice. A dark adaptation model alone cannot predict vision in changing twilight. Check the estimate with known stars of nearby magnitudes and record which stay visible.

<h2 id="q298">How often is there an entire night from dusk to dawn when no planet can be seen?</h2>

[Search 45 dusk dates from 15 May 2026](../evening-sky.html#empty) at 40° N, 74° W, UTC−5. Require the Sun below −18° and the five classical planets above 20°. **31 of 45** complete nights have no qualifying planet. The first starts on 21 May. [Change only the altitude cutoff to 0°](../evening-sky.html?floor=0#empty) and none of the 45 are empty.

For each local dusk take the next dawn within 24 hours. Find each planet's geometric altitude crossings, include any interval already open at dusk, clip to dawn and merge all overlapping spans. Count a night as empty only when the merged duration is zero. The export keeps per-planet intervals. The nightly union value repeats on each row and should be read once per night. Missing dusk or dawn dates have no denominator contribution. Tangencies have no duration and sub-second contacts are unresolved. Glare, Moon, cloud, terrain and eyesight require separate checks.

<h2 id="q202">What actually changes for an observer at the end of astronomical twilight?</h2>

At the [US Naval Observatory convention](https://aa.usno.navy.mil/faq/RST_defs), evening astronomical twilight ends when the geometric solar center reaches −18°. Nothing jumps at that instant. [On 20 March at the example site](../evening-sky.html?angle=18#twilight) this occurs around 19:39 UTC−5. The high-sky fit at −15° already gives 21.32 V mag/arcsec², within 0.28 mag of the adopted 21.6 dark reference. Extrapolating its quadratic to −18° would be unjustified.

Observe the same patch in V before and after the crossing. Compare with a moonless, clear baseline at the same site and note any city glow. A leveling curve within measurement scatter is evidence for a practical observing limit there. An illuminated foreground or bright Moon can leave a much brighter sky after twilight ends.

<h2 id="q247">Does civil twilight start when the Sun’s center crosses the horizon or when its upper edge sets?</h2>

Evening civil twilight begins at conventional sunset. [On 20 March 2026](../evening-sky.html?angle=6#twilight) the Sun's geometric center crosses zero altitude at 18:03:44 UTC−5. Sunset follows at 18:08:06 with the center about 0.83° below the horizon. The upper edge appears on the horizon because of the Sun's radius and standard refraction. The geometric center reaches −6° at 18:35:08, ending civil twilight. See the [USNO definitions](https://aa.usno.navy.mil/faq/RST_defs) for morning and evening conventions.

<h2 id="q225">At the June solstice, is the noon Sun directly north of an observer in Brasília?</h2>

Yes, at upper meridian passage. [Set Brasília to 15.79° S, 47.88° W](../evening-sky.html?sunLat=-15.79&sunLon=-47.88&sunZone=-3&sunDay=2026-06-21#twilight) on 21 June 2026. Transit is about 12:13 UTC−3 with the Sun due north, 50.8° high. At local clock noon it is still approaching the meridian. The June declination is about +23.4°, north of the observer, so the meridian altitude is 90° minus about 39.2°. [Inspect the track](../sky-calendar.html?latitude=-15.79&longitude=-47.88&zone=-3&date=2026-06-21#day).

<h2 id="q256">At 35° latitude, where on the eastern horizon does the Sun rise at the winter solstice?</h2>

With an unobstructed horizon at longitude zero, [35° N on 21 December 2026](../sky-calendar.html?latitude=35&longitude=0&zone=0&date=2026-12-21&lock=Sunrise#day) gives 118.4° clockwise from north, about 28° south of east. [35° S on 21 June 2026](../sky-calendar.html?latitude=-35&longitude=0&zone=0&date=2026-06-21&lock=Sunrise#day) gives 61.6°, about 28° north of east. These are upper-limb sunrise events. Using the center at zero altitude changes the azimuth slightly.

<h2 id="q296">Why might a star’s displayed setting time shift by about four minutes as one night progresses?</h2>

The [reported Stellarium behavior](https://github.com/Stellarium/stellarium/issues/554) includes both a date change and reports of changes within a date. Test the simplest explanation first. A [sidereal day](https://aa.usno.navy.mil/data/siderealtime) takes about 23 h 56 m 04 s of mean solar time. For a slowly moving star at a fixed site with a level horizon, a 22:00:00 setting on day one corresponds approximately to 21:56:04 on day two and 21:52:08 on day three.

Display the calendar date, UTC offset, site, refraction and object along with the time. Step past the setting and then past civil midnight. A “next setting” query can switch dates at the event. A “setting on this date” query should retain the same result until the date changes. If the **same dated event** jumps four minutes while only the simulation clock moves, that behavior needs a version-specific reproduction. Sidereal drift cannot account for that jump.
