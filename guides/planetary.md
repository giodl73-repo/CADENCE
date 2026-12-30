# Planetary returns, lunar months, and changing pole stars

## Earth's geometry with each planet

A sidereal orbital period measures the time for a planet to orbit the Sun relative to the stars. A synodic period measures the time for Earth and that planet to recover the same mean relative orbital longitude. In the mean-motion approximation, divide one by the absolute difference between the two orbital frequencies. Actual conjunctions and oppositions vary around the mean because the orbits are eccentric, tilted and perturbed. [NASA planetary periods](https://nssdc.gsfc.nasa.gov/planetary/factsheet/), [NASA conjunction definitions](https://science.nasa.gov/learn/basics-of-space-flight/chapter1-2/)

In the overlap finder, the period table covers Mercury, Venus, Mars, Jupiter, Saturn, Uranus and Neptune. For Mercury and Venus, distinguish inferior conjunction, when the planet passes between Earth and Sun, from superior conjunction on the far side. A transit also requires alignment near a node. For the outer planets, opposition places the planet opposite the Sun in apparent longitude. A conjunction of two planets as seen from Earth is another observable, specified by apparent longitude, right ascension or angular separation.

## The Moon has several clocks

| Month | Mean length (days) | What returns |
|---|---:|---|
| Synodic | 29.53059 | The lunar phase relative to the Sun |
| Sidereal | 27.32166 | The Moon's mean direction relative to the stars |
| Tropical | 27.32158 | The Moon's longitude relative to the moving equinox |
| Draconic | 27.21222 | Passage through the ascending node |
| Anomalistic | 27.55455 | Passage through perigee |

The lunar node and perigee themselves precess. The lunar explorer shows those motions and why phase, node and distance nearly repeat after a Saros. The overlap finder includes dated new Moons, full Moons and eclipses. [JPL lunar constants](https://planetarydata.jpl.nasa.gov/img/data/m3/CH1M3_0002/EXTRAS/LunConstantsModels_2005_jpl_d32296.pdf), [NASA Saros reference](https://eclipse.gsfc.nasa.gov/SEsaros/SEperiodicity.html)

## Pole stars and astrological ages

Axial precession moves the north celestial pole against the stars. Polaris is near the pole today. Thuban was near it in the third millennium BCE, and the pole will pass in the vicinity of Vega in roughly 13,000 years. For a dated pole-star event, name the star and specify whether the event means closest approach or crossing a chosen angular threshold. Exact calculations need stellar positions and proper motions plus a long-term precession model. [NASA on changing pole stars](https://starchild.gsfc.nasa.gov/docs/StarChild/question.html)

Astrological ages connect the slow drift of the March equinox against the stars with culturally defined zodiac eras. Twelve equal 30-degree sectors give an average segment of roughly 2,150 years in a constant-rate model. Actual astronomical constellations have unequal boundaries, and the ecliptic crosses Ophiuchus as well as the twelve traditional zodiac constellations. An age boundary therefore needs a declared zodiac convention and origin. An astronomical boundary crossing can be computed from a specified constellation map. The cultural interpretation is a separate catalog claim. [IAU constellation boundaries](https://iau.org/IAU/IAU/Astronomy-FAQs/Constellations.aspx), [IAU astronomy glossary on the zodiac](https://www.astro4edu.org/resources/glossary/term/391/)

[Jump to 6500 CE](../axis.html?years=4500&origin=24) to see the difference. In this schematic model, 4,500 years after J2000, the March equinox falls in **Sagittarius** using IAU boundaries and **Capricorn** using equal sectors with the example 24° origin. Change the sector origin. The constellation stays fixed for that date. The model uses constant precession and fixed obliquity, so treat the readout as an illustration of the conventions.

## When did X, Y and Z last overlap?

[Animate the north celestial pole and March equinox](../axis.html). The schematic fixes the obliquity at 23.44° and the period at 25,772 years. It uses fixed coordinates for the reference stars. Set the longitude origin for the equal 30° zodiac sectors and compare the resulting sector with the separate IAU constellation lookup. [SIMBAD Polaris](https://simbad.harvard.edu/simbad/sim-id?Ident=Polaris) · [SIMBAD Thuban](https://simbad.harvard.edu/simbad/sim-id?Ident=Thuban) · [NASA PDS Vega coordinates](https://pds.nasa.gov/services/search/search?f.facet_instrument.facet.prefix=&f.facet_investigation.facet.prefix=&q=)

Select two or more event types in Find overlaps. Choose a cutoff date and a maximum number of calendar days from first to last event. The result is the latest matching span in the loaded records, with one dated occurrence of each selected event. The default query pairs a new Moon, Earth perihelion and Jupiter opposition. A zero-day window means the same UTC calendar date.

Custom TSV files can bring in another ephemeris, a dated historical event, or milestones from a defined pole-star or zodiac model. Use columns event, date and source. Dates are astronomical-year proleptic Gregorian dates. Preserve the original chronology and its uncertainty in your source metadata. When a published estimate gives only a range, retain that range in the source and label any representative date as an estimate. For a true sky conjunction, first derive the dates using an angular criterion and an ephemeris, then add that event series.

## Historical coverage

The downloadable sky-history TSV contains all four primary lunar phases and Earth seasons and apsides from 2001 through 2026, and solar and lunar eclipse catalog dates from 2001 through 2100. Eclipse entries include predictions and use the date of greatest eclipse in Universal Time, computed by subtracting the catalog's delta T from the listed dynamical time. Planetary conjunctions and oppositions currently use selected 2026 entries.

In Find overlaps, use the timeline to see one row per selected event. Exact dates have individual marks and date ranges have bands. Gold along the top marks days on which a matching window can end under the active date-range rule. The outlined span is the latest match for the cutoff. Zoom or page through earlier dates, then inspect a date by clicking the chart or using the keyboard slider. Search through that date to update the cutoff and show the supporting records.

Expand Loaded dates to see the coverage of each selected series. Previous matching window moves the cutoff to the day before the current window ended. For example, with a zero-day tolerance the previous full Moon on the same UTC date as Earth perihelion before 2026 January 3 was 2007 January 3 in these records.

### Modeled event archive

The optional 1900–2100 archive adds individual season markers, Earth and Moon apsides, lunar phases and nodes, planetary conjunctions with the Sun, oppositions, eastern and western inner-planet elongations, and the times of greatest Mercury and Venus transit. In Find overlaps, load the planetary, lunar and seasonal archive, then filter for an event name. Selected events stay visible while filtering.

The rows use the UTC calendar day of the modeled instant. Lunar nodes are crossings of the ecliptic plane. Oppositions and conjunctions use the difference between the Earth's and planet's heliocentric longitudes. Transit dates use the geocentric instant of closest angular approach to the Sun's center. Dates near midnight can differ between ephemerides, and local transit visibility requires a separate calculation. The ephemeris label identifies computed series, including future dates. [Astronomy Engine 2.1.19](https://www.npmjs.com/package/astronomy-engine/v/2.1.19) · [Event search definitions](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md)

Run `node scripts/refresh-modeled-events.cjs` to regenerate the TSV using the pinned Astronomy Engine bundle. Try [a Venus transit and inferior conjunction on the same UTC date](../overlap.html?modeled=1&event=Venus+solar+transit+maximum+%28ephemeris%29&event=Venus+inferior+conjunction+%28ephemeris%29&before=2026-12-27&days=0) or [Earth perihelion within 20 days of a December solstice](../overlap.html?modeled=1&event=Earth+perihelion+%28ephemeris%29&event=December+solstice+%28ephemeris%29&before=2026-12-27&days=20).

Share links retain event selections, cutoff, tolerance and any linked sky or calendar query. Import the same TSV on each device when comparing custom records. The chance baseline counts matching end dates over 1,826 days and compares that count with 199 circular shifts of the event series, keeping the first series fixed. Interpret the result in light of catalog coverage, seasonal structure, and how many combinations were tried.

The refresh script at scripts/refresh-sky-history.py records the source URL for every row. [USNO phases and seasons API](https://aa.usno.navy.mil/data/api), [Espenak and Meeus solar eclipse catalog](https://eclipse.gsfc.nasa.gov/SEcat5/SE2001-2100.html), [Espenak and Meeus lunar eclipse catalog](https://eclipse.gsfc.nasa.gov/LEcat5/LE2001-2100.html)

## Why familiar stars return

[Reconstruct Orion’s Belt, change planets and rotate proper motions](../star-lab.html) or read the [stellar motion questions](star-questions.md).

Earth's rotation brings stars back to the same point in the local sky after about 23 hours 56 minutes. At the same civil clock time, that is roughly four minutes earlier each night. Earth's orbit changes which direction faces away from the Sun at night, so seasonal star patterns return around the same time each year. Which stars stay above the horizon throughout the night or year depends on latitude. [NASA skywatching FAQ](https://science.nasa.gov/skywatching/faq/)

The nearby stars shift a little each year with Earth's changing viewpoint. This is annual parallax. Stars also drift across the sky through their own **proper motion**, gradually changing constellation shapes. Earth's axial precession changes the pole and the sky coordinates used to describe these patterns. An explorer should compare each effect separately, using an observer location and an explicit epoch. [ESA Gaia astrometry](https://www.esa.int/articles/about-us/directorates/science/gaia/how-does-gaia-study-the-milky-way) · [NASA reference systems](https://science.nasa.gov/learn/basics-of-space-flight/chapter2-1/)

### Tracking pattern shape

Open **Moving stars** from the atlas home page. The Rust/WASM model uses ICRS positions at J1991.25, parallaxes, proper motion in both coordinates and spectroscopic radial velocities for the Big Dipper’s seven stars. It converts each row to a space position and velocity relative to the Solar System, advances them with constant velocity and compares all 21 angular separations. Catalog proper motions already describe stellar motion relative to our viewpoint, so the model does not add the Sun’s Galactic orbital velocity on top. [XHIP catalog](https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=V%2F137D%2FXHIP) · [Anderson and Francis](https://arxiv.org/abs/1108.4971)

For example, Dubhe and Mizar are about 19.336° apart at the reference epoch, 20.014° apart 10,000 years later and 26.398° apart 100,000 years later in this model. The pairwise angles capture actual changes in pattern shape independently of a common rotation of the coordinate frame. The plot uses a fixed tangent plane and overlays the reference pattern.

The ±100,000-year slider is a model illustration. Values are rounded for comparison and do not carry formal uncertainties. Galactic acceleration, motion within multiple-star systems and changes in the apparent view from Earth’s yearly orbit are omitted. Local rising times would require observer coordinates and a separate Earth orientation and visibility calculation.

Use **Find crossings** to choose a star pair and look for a specified separation. The search compares the modeled angle with that target every 100 years across the slider range. It refines each sign-changing bracket and rounds the jump to the nearest Julian year. A touch without a sign change, or multiple crossings inside one sampling step, can be missed. For example, Dubhe and Mizar cross 20° about 9,792 years after J1991.25 in this model.
