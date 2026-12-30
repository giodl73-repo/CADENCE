# Calendar changes and ancient alignments

[Open the historical sky comparisons](../historical-sky.html). A direction needs a frame. A date label needs a calendar, time scale and convention for years before 1 CE.

<h2 id="q113">Would an observer on a different planet see the Sun pass through different constellations?</h2>

Yes. As seen from a planet’s center, the direction to the Sun lies approximately in that planet’s orbital plane. Even a small inclination can carry the solar center across a nearby boundary. An [IAU constellation](https://www.iau.org/IAU/Astronomy-FAQs/Constellations.aspx) is a region on the sky. Equal 30° zodiac signs divide longitude using a separate convention.

For [one turn starting January 1, 2000](../historical-sky.html#paths), Earth’s track visits 13 regions including Ophiuchus. Compared with Earth’s set, the illustrative calculation gives the following additions.

| Observer | Regions | Additional regions |
|---|---|---|
| Mercury | 15 | Auriga and Cetus |
| Venus, Mars, Jupiter and Uranus | 14 each | Cetus |
| Earth | 13 | None |
| Saturn and Neptune | 15 each | Cetus and Orion |

The [Astronomy Engine](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md) calculation reverses the planet’s heliocentric vector and sends its J2000 right ascension and declination to the constellation lookup. It ends at the next return to the initial J2000 ecliptic longitude. A planet’s nominal orbital period only sets the scan step. The trace uses that fixed longitude frame throughout, including Neptune’s roughly 165 Earth years.

The default scan takes about 8,192 steps per orbit and bisects changes to within one second of model time. Doubling the sampling rate preserves the sequence in the table. Numerical refinement does not establish physical accuracy that fine. Near a boundary a short visit may be missed or change with epoch, precision or the use of an apparent direction. The count uses unique regions. A repeated visit, a return across a corner and a visit split at the start date all give extra rows in the timeline.

<h2 id="q195">How can precession help date an alignment built into an ancient structure?</h2>

Precession changes the declination of a given star over centuries. Proper motion also changes its direction. If the original sight line and target are independently plausible, predict when the star would rise along that direction. [Field methods for studying alignments](https://iaps.zrc-sazu.si/sites/default/files/Sprajc%2CStudyAstronomicalAlignments_0.pdf) emphasize the role of measured directions and the actual horizon.

Try the [hypothetical opening](../historical-sky.html#survey) at latitude 30° N. Its center faces 110° clockwise from true north. On a flat horizon, the model puts Sirius near 109.94° at Julian epoch −1000 (1001 BCE). Among 321 epochs spaced 25 years apart, nine meet a ±0.25° opening at the nominal horizon. Trying the lower and higher alternatives as well gives 53 epochs with a match on at least one of the three horizons. Widen the opening to ±1° and the nominal count rises to 52. Those counts depend on the grid and tolerances. They give no probability of intentional design.

There is a second test for a proposed pair of windows. At the **same instant** as geometric June-solstice sunrise near epoch −1000 the Sun is near azimuth 62.21° and Sirius is about 2.72° below a flat horizon. A stellar rising bearing alone would miss that conflict. At other epochs a star can be geometrically above the horizon and too faint for twilight.

The calculation propagates [XHIP star directions](star-questions.md) in Rust/WASM and rotates them into the mean equator of each epoch. For latitude φ, declination δ and horizon height h, the cosine of rising azimuth is (sin δ − sin φ sin h) divided by (cos φ cos h). Values outside ±1 have no such crossing. At a solstice use solar right ascension 90° or 270° and declination equal to the signed [mean obliquity](reference-frames.md) to obtain the local sidereal angle of geometric sunrise. The model omits refraction, extinction, nutation, the solar limb and the age uncertainty of the structure. Survey the skyline and construction phases, constrain dates archaeologically and count alternative stars and directions before interpreting coincidences.

<h2 id="q196">Why does the simulated Galactic equator appear to jump between 1582 and 1583?</h2>

A calendar can skip **labels** while physical time elapses continuously. In the [Stellarium report](https://github.com/Stellarium/stellarium/issues/3464) the observer compared June 16 at 19:30 in Bogotá. The [maintainer explained](https://github.com/Stellarium/stellarium/issues/3464#issuecomment-1764944111) that the simulation switches calendars in October 1582. Under that rule June 16, 1582 is Julian and June 16, 1583 Gregorian. Only 355 days separate those two instants at a fixed offset.

[Reproduce the comparison](../historical-sky.html#reform) at 4.71° N, 74.07° W, five hours west of UT. These are controlled settings. They do not reconstruct a historic clock or a particular installation.

| Local date under the reform rule | JD on UT1 | East horizon crossing of Galactic equator |
|---|---|---|
| 1582 June 16 | 2299050.520833 | 54.32° |
| 1583 June 16 | 2299405.520833 | 69.66° |
| 1583 June 26 | 2299415.520833 | 54.63° |

The first two labels differ by about −40.4 sidereal minutes in local sidereal angle and +15.34° in the eastern crossing. At **365 elapsed days** the shift in the crossing is about +0.31°. The exact azimuth change depends on site and clock. To compare the same season more closely, solve for the same solar longitude. A year differs slightly from 365 days.

The calculation rotates the [Galactic pole](galactic-frames.md#q171) into the sky of date. The eastern horizon intersection is a quarter turn from the pole’s azimuth, reduced to the eastern semicircle. Check the clock and offset before comparing different software. A geographic location’s actual change of civil calendar may differ from this example rule.

<h2 id="q197">How can dates in the Julian calendar be stored without being mistaken for Gregorian dates?</h2>

Keep the original label in an explicit calendar and include a continuous day count when the time scale and instant are known. [Julian dates](https://aa.usno.navy.mil/data/JulianDate) count days from a noon epoch. The Julian calendar is a set of month and leap-year rules. A bare numeric date can lose that distinction.

The [date exchange example](../historical-sky.html#dates) encodes this record, reads it back, recovers the calendar fields from the Julian date and checks equality before offering the download.

```json
{
  "schema": "cadence-calendar-v1",
  "yearNumbering": "astronomical (0 = 1 BCE)",
  "timeScale": "UT1",
  "epoch": "JD 0 = -4712-01-01 Julian 12:00 UT1",
  "rule": "Julian",
  "year": 1582,
  "month": 10,
  "day": 4,
  "hour": 12,
  "minute": 0,
  "minutesEast": 0,
  "julianDate": 2299160
}
```

The same noon is October 14 on the proleptic Gregorian calendar. Add one day to reach October 15 Gregorian. The reform example rejects October 5–14 as input labels under that mixed rule. Proleptic rules apply one calendar backward throughout. They make no claim about which calendar a historical region actually used. Check [JPL’s date converter conventions](https://ssd.jpl.nasa.gov/tools/jdc/) before comparing.

This JSON format is specific to CADENCE. For interchange, agree on the schema and preserve the source’s original wording and precision. The example handles whole minutes in a chosen offset from UT1. If a modeled event is in terrestrial time (TT), keep that label and the model used to estimate TT minus UT1. If an age comes from a physical dating method, store its reference epoch, units, calibration and uncertainty. A partially known age should stay an interval.
