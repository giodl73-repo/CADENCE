# Transits, occultations and close misses

[Run the disk comparisons](../disk-events.html). A crossing needs angular sizes, distance order, an observer and a time interval. The calculated planet searches use [Astronomy Engine 2.1.19](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md), [JPL equatorial radii](https://ssd.jpl.nasa.gov/planets/phys_par.html) and a 695,700 km solar radius. Year ranges include both endpoints by event peak. Dates are proleptic Gregorian with UT estimated by the model. Treat small margins and the last digits of contact times as approximate.

<h2 id="q242">When did a Mercury transit last overlap a total solar eclipse?</h2>

[Search 1601–2300](../disk-events.html?crossFrom=1601&crossTo=2300#overlap). **No simultaneous interval was found** among 94 Mercury transits and 541 modeled eclipses with some totality. The nearest pair in this calculation has a 2.719-day gap. The [3 May 1753 eclipse](https://eclipse.gsfc.nasa.gov/SEcat5/SE1701-1800.html) was hybrid, with totality along part of its path. [Mercury crossed on 6 May](https://eclipse.gsfc.nasa.gov/transit/catalog/MercuryCatalog.html). The [1845 eclipse on 6 May](https://eclipse.gsfc.nasa.gov/SEcat5/SE1801-1900.html) was annular. The transit on 8 May was separate. This search cannot identify a previous overlap outside the seven centuries.

**Which intervals?** Start with lower conjunctions of Mercury within 1° of the Sun. Optimize the clearance of its penumbra against a sphere of radius 6,371 km. The start and end are when the penumbra reaches or leaves Earth. The export also includes external contacts as seen from Earth's center. The geocentric count agrees with NASA's seven-century catalog.

For each central eclipse candidate, including annular candidates that may turn total, model the Moon as a sphere of radius 1,737.4 km. Calculate the Moon–Sun axis, its miss distance b from Earth's center, and the shadow cone. On each slice of Earth perpendicular to that axis at depth z, the nearest transverse distance to the axis is |b − √(R² − z²)|. Subtract it from the cone radius. Maximize on the sunward surface for totality and solve for the times this clearance changes sign. Hybrid events count only during the total phase. The [April 2024 check](https://eclipse.gsfc.nasa.gov/SEhistory/SEplot/SE2024Apr08T.pdf#page=1) gives approximately 16:38–19:55 UT for totality somewhere on Earth. Local totality lasts far less.

Two global intervals can overlap while the footprints miss each other. Only an overlapping pair advances to the site test, which intersects complete lunar coverage of the Sun, Mercury's disk touching the Sun and positive solar altitude. In this sample the first test already rules out a simultaneous view. Earth flattening, terrain, the lunar limb and time-model error matter for marginal events.

<h2 id="q290">When does the Sun hide a planet from Earth, and where can I find a list of such events?</h2>

Yes. A far-side conjunction can put a planet behind the solar disk. [Mercury on 14 May 2026](../disk-events.html?hidePlanet=Mercury&hideFrom=2026&hideTo=2026#solar) is a full example. [Jupiter on 14 January 1985](../disk-events.html?hidePlanet=Jupiter&hideFrom=1985&hideTo=1985#solar) is partial. Both searches use Earth's center. Rings are omitted.

Search 180° heliocentric longitude differences, refine the apparent limb gap over ±16 days and require the planet to be farther away than the Sun. A center separation below the sum of apparent radii gives overlap. Below the difference it gives complete coverage. Bisect each contact. The export separates outer and inner contacts. A positive minimum in the closest-approach table is a miss.

Independent check with [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html), observer 500@399, quantities 13, 20 and 23. At 1985-01-14 22:17 UT Jupiter's elongation was about 981.4″, between the radius difference 959.1″ and sum 991.3″. At 2026-05-14 13:59 UT Mercury's elongation was about 532.8″, well inside the radius difference of 946.6″. Use a high-precision, site-specific calculation to resolve grazing cases.

<h2 id="q248">Which planet last covered Aldebaran as seen from Earth, excluding the Moon?</h2>

The [Greenwich search for 1601–2300](../disk-events.html?starFrom=1601&starTo=2300#star) finds no occultation by any of the seven other major planets. Even the closest modeled limb, Venus on 15 July 2255, misses by about 0.831°. [Restricting it to 2000–2030](../disk-events.html#star) gives Venus on 9 July 2012, still about 0.906° away. The negative result applies to this site and interval. It does not supply a last event in unsearched epochs.

Propagate [HIP 21421 in the original ESA Hipparcos catalog](https://vizier.cfa.harvard.edu/viz-bin/VizieR-5?-source=I/239/hip_main&HIP=21421) from J1991.25. The ICRS right ascension and declination are 68.98000195° and +16.50976164°. The two tangent-plane proper motions are +62.78 and −189.36 mas/yr and parallax is 50.09 mas. Use [SIMBAD’s radial velocity](https://simbad.harvard.edu/simbad/sim-id?Ident=Aldebaran) of +54.398 km/s for a rectilinear space-motion estimate.

Screen geometric minima on 2–9 day grids by planet. Refine candidate times, retain a 0.25° allowance for the coarse screen and search ±1.5 days with the moving star, light-time-corrected planets, observer displacement and aberration. Sample every three hours before refining the best local interval. Report center separation minus the planet radius. The Moon, rings, satellites, stellar diameter and atmospheric bending are excluded. A denser independent pass through the same model at one- to five-day spacing reproduced the seven closest Greenwich dates and gaps to 0.1″. The grid check measures numerical consistency. It does not establish sub-arcsecond astronomical accuracy.

<h2 id="q228">How often could an observer see a comet such as Halley cover a star in a dense Milky Way field?</h2>

[Follow Halley from 4 to 14 April 1986 UTC](../disk-events.html#comet) at the Australian test site. Of 1,756 catalog stars, 47 came within 150,000 km in projection. Requiring comet altitude at least 10° and the Sun at least 12° down leaves 20. **Zero** tracks enter a 6 km nucleus. Eight enter a 60,000 km trial coma. With [V ≤ 6](../disk-events.html?mag=6#comet), only one of the eight remains. A coma passage can have very little optical effect. The count is a geometric opportunity in these ten days, with no implied annual rate.

[Remove the sky cuts](../disk-events.html?sunBelow=-90&cometAlt=-90#comet). The closest, HIP 81711, misses by about 8,490 km on 6 April near 23:45 UTC. The Sun is about 39° up. Even the nearest approach is far outside the [roughly 15 by 8 km irregular nucleus](https://science.nasa.gov/solar-system/comets/1p-halley/). The two trial boundaries are circles. For speed v, miss b and radius R, chord time is 2√(R² − b²)/v when b is less than R. The threshold applies independently to each circle, so a nucleus encounter would also enter the coma. Sky cuts apply at closest approach, without clipping the chord to daylight or the horizon.

**Reproduce.** Run `python scripts/halley-encounters.py` with NumPy and Skyfield. On 2026-12-29 [Horizons](https://ssd-api.jpl.nasa.gov/doc/horizons.html) returned solution 75 for 1P/Halley at 149.07° E, 31.27° S, 1.1 km elevation. Use 2,881 topocentric astrometric samples, five minutes apart. Query [Hipparcos I/239 via VizieR](https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=I/239/hip_main) at V ≤ 10 over RA 205°–267° and declination −51° to −40°. Propagate the J1991.25 positions linearly with tangent motion and positive parallax, using DE421 for the observer. A 0.25° initial screen selects candidates. Refine each closest relative vector with three-point quadratic interpolation. Keep one interior minimum per star. The [derived rows](../data/halley-passes.json) include source row digests.

[Hipparcos is incomplete at the faint end](https://heasarc.gsfc.nasa.gov/w3browse/star-catalog/hipparcos.html). The sample omits uncataloged stars and boundary minima, radial velocities, optical depth, photometric noise and orbit covariance. A real nucleus prediction needs finer astrometry, shape and ephemeris uncertainties, and high-cadence photometry.

<h2 id="q231">How much solar energy would Earth miss during a central transit of Venus?</h2>

For a hypothetical central Venus crossing, the [uniform-disk experiment](../disk-events.html#energy) removes about **35 kJ per square metre** facing the Sun outside the atmosphere. Multiplying by Earth's projected area π × (6.371 × 10⁶ m)² gives about **4.46 × 10¹⁸ J**. This is 26.45 seconds of the unobstructed solar beam spread over an 8.10-hour central passage. Peak loss is about 935 parts per million.

Freeze the angular sizes, Sun distance and sky speed at the [June 2012 transit](https://eclipse.gsfc.nasa.gov/transit/venus0412.html). Replace the actual offset chord with a diameter. Compute the intersection area of two circles at 4,097 evenly spaced positions, divide by the area of the Sun's disk, and integrate by the trapezoid rule. Scale the [nominal 1 AU irradiance of 1,361 W/m²](https://www.iau.org/static/resolutions/IAU2015_English.pdf#page=7) by inverse square distance. Here that gives about 1,322 W/m². A real irradiance calculation needs limb darkening, orbital motion and the actual chord. A surface climate response would also need reflection, absorption and heat transport.

<h2 id="q238">Where can I find long historical and future lists of transits, occultations and eclipses together?</h2>

Start with the phenomenon and observer. These catalogs use different definitions of a contact and different time scales.

| Record | Range and viewpoint | What to compare |
| --- | --- | --- |
| [NASA Mercury catalog](https://eclipse.gsfc.nasa.gov/transit/catalog/MercuryCatalog.html) | 1601–2300, geocentric | External and internal transit contacts |
| [NASA Venus catalog](https://eclipse.gsfc.nasa.gov/transit/catalog/VenusCatalog.html) | 2000 BCE–4000 CE, geocentric | Greatest transit, contacts and calendar convention |
| [USNO transit computer](https://aa.usno.navy.mil/data/Transit) | 1800–2050, selected site | Contact visibility and local circumstances |
| [NASA eclipse records in CADENCE](../eclipse-records.html) | 2000 BCE–3000 CE, global solar and lunar events | Greatest eclipse date and type, with extra modern contact data |
| [IOTA major planet predictions](https://occultations.org/observing/occultation-predictions/major-planet-occultation-predictions/) | Annual releases, dates as listed, visibility paths on Earth | Which star and which part of Earth |
| [Solar occultation search](../disk-events.html#solar) | 1601–2300, Earth center | Modeled full and partial coverage behind the Sun |

A shared calendar date is too coarse. Convert all candidate contacts to a common time scale, keep their origins, then intersect intervals and check the local horizon.

<h2 id="q258">Why did observers use rare Venus transits to measure the Solar System when Mercury transits more often?</h2>

A nearer foreground planet gives more differential parallax against the Sun. For a projected baseline B, the angular shift in radians is approximately B × (1/dₚ − 1/dₛ). In the [10,000 km baseline comparison](../disk-events.html#energy), Venus in 2012 gives 34.2″, Mercury in 2016 about 11.1″. At their respective apparent speeds those are about **511 s versus 166 s** of along-track shift. A larger Venus disk also makes the silhouette easier to time.

This parallel baseline experiment uses the component along the motion. Real pairs of observatories have changing projected baselines and can also measure different chord lengths. Timing the same event from separated places constrains the distance scale once the orbit ratios are known. Contact blur and the black-drop effect limit precision. [NASA’s Venus transit guide](https://eclipse.gsfc.nasa.gov/OH/transit12.html) discusses the parallax geometry.

<h2 id="q216">Will Jupiter hide Saturn twice in 7541, and how often could such double events occur?</h2>

**A bounded check supports two overlaps of the planetary globes in 7541.** [Watch February](../disk-events.html#giants) and [compare June](../disk-events.html?passage=June#giants). These are approximate geocentric predictions using the barycenters of the Jupiter and Saturn systems. Rings, moons, weather and terrestrial visibility are outside the test.

| Proleptic Gregorian date, TT | Minimum center separation | Jupiter radius | Saturn radius | Globe check |
| --- | ---: | ---: | ---: | --- |
| 17 February 7541 near 15:52 | 28.15″ | 22.65–24.22″ | 8.97–9.94″ | Partial |
| 18 June 7541 near 22:06 | 2.62″ | 17.39–18.60″ | 7.84–8.69″ | Saturn hidden |

The lower and upper bounds use [polar and equatorial radii](https://aa.usno.navy.mil/downloads/reports/Archinaletal2011a.pdf#page=23) and each planet’s distance at minimum. In February the separation lies below the sum of the two inner radii but above even Jupiter’s outer radius minus Saturn’s inner one. In June it lies below Jupiter’s inner radius minus Saturn’s outer one. The sums of individual Earth-radius parallax bounds are 3.21″ and 2.58″. The geometry at the two minima is robust to that isolated shift in this model. A real prediction needs separate center-of-body ephemerides, their errors, projected shapes and an observer with both objects above the horizon.

To reproduce, prepare `scripts/de441.py --part giants` and run `scripts/giant-disks.py` with NumPy, jplephem, Skyfield and SciPy. The script samples apparent directions at one-day intervals, refines local minima below 5° and repeats the search with `--step-hours 6` on request. Both step sizes yielded ten minima and the same two overlaps in 7500–7599. The next closest was a miss at about 106″. At the two minute labels in the table, [Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html) apparent directions for targets 5 and 6 from Earth's center agree within 0.001″. This checks the calculation against the same underlying ephemeris. The printed TT digits locate the model output and cannot establish future civil times.

This century was selected because it contains a reported pair. **It gives no unbiased recurrence rate.** A frequency study would need a preselected longer interval, an event definition, modeling of missed grazing cases and a treatment of changes in the orbital geometry. DE441 cannot check a million-year claim.
