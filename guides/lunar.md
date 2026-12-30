# Lunar nodal regression and standstills

The lunar orbit is inclined about 5.1 degrees to the ecliptic, the plane of Earth's orbit around the Sun. The Moon crosses that plane at an ascending node when it moves north and a descending node when it moves south. The nodes move westward around the ecliptic, completing a circuit in roughly 18.6 years. [NASA lunar orbit reference](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html)

Relative to Earth's equator, the Moon's orbital inclination varies between about 18.3 and 28.6 degrees. At a major lunar standstill, the effects of Earth's axial tilt and the lunar orbital inclination add, giving the widest north-south sweep during a month. About 9.3 years later, they oppose each other and the monthly range is narrowest, at a minor standstill. [NASA lunar inclination cycle](https://ntrs.nasa.gov/api/citations/20140003573/downloads/20140003573.pdf#page=100)

The animation fixes the two inclinations at 23.44 and 5.145 degrees and starts at a major standstill. The nodes are shown from above the ecliptic. The chart shows the maximum magnitude of monthly geocentric declination, or angular distance north or south of Earth's celestial equator. To compare the model with observations, use a lunar ephemeris for the dates and account for observer latitude and parallax when converting declination to local rise and set directions.

## Related lunar clocks

- The draconic month is the time from one ascending-node passage to the next. A full or new Moon near a node makes an eclipse possible.
- The anomalistic month runs from perigee to perigee. The lunar apsides also rotate, with a mean period of about 8.85 years. [Lunar apsidal and nodal periods](https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2006JC003671)
- The 18.6-year lunar nodal cycle also supplies a prominent term in Earth's nutation, the smaller changes in Earth's spin-axis direction superimposed on axial precession.

## Eclipses and Earth's nodal nutation

The explorer now shows the prograde lunar apsis alongside the retrograde node. Its Earth-orientation view uses the leading lunar-node term in nutation, about 17.2 arcseconds in longitude and 9.2 arcseconds in obliquity. These are coordinate amplitudes evaluated at the schematic node phase. [USNO nutation series](https://aa.usno.navy.mil/downloads/Circular_163.pdf)

Eclipse seasons recur about 173 days apart. The Saros is a near match between 223 synodic months, 242 draconic months and 239 anomalistic months. Those periods track lunar phase, node passage and return to perigee, respectively. Four selected Saros 139 members show how the longitude of greatest eclipse changes with each recurrence. A three-Saros return to roughly the same longitude is called an Exeligmos. [NASA periodicity](https://eclipse.gsfc.nasa.gov/SEsaros/SEperiodicity.html), [Saros 139 catalog](https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros139.html)

## Lunar libration

Open [Lunar libration](../libration.html), then choose two dates in **Jump to Full Moon**. The Moon keeps roughly the same face toward us, but the perspective rocks east–west and north–south. The east–west component is tied mainly to orbital speed and the anomalistic month, about 27.55 days. The north–south component is tied mainly to the Moon's tilt relative to its orbit and the draconic month, about 27.21 days. [NASA longitude guide](https://science.nasa.gov/svs/moon-essentials-libration-in-longitude/) · [NASA latitude guide](https://science.nasa.gov/svs/moon-essentials-libration-in-latitude/)

[Compare monthly turns, light near the limb and umbral seasons](moon-questions.md).

CADENCE evaluates geocentric libration longitude and latitude with Astronomy Engine 2.1.19. It samples the 60-day plot daily about the selected instant, and uses the modeled instant of opposition in ecliptic longitude for Full Moon selections. The day slider alone samples 00:00 UTC. A local view also depends on the observer’s position. [Astronomy Engine reference](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Libration)

For example, the Full Moons of January 3 and March 3, 2026 have modeled libration latitudes of **−5.55°** and **+0.53°**. The longitude and apparent size also change, so the Full Moon label alone leaves room for different views of its surface.

## Ancient months

[Compare lunar months](../lunar.html#ancient-month) · [Worked example](moon-questions.md#q41)

A **sidereal month** ends when the Moon returns to the same direction relative to the stars. A **synodic month** ends when the Moon returns to the same phase. Both are mean intervals here. Because Earth moves around the Sun, the Moon needs more than one sidereal turn to return to the same Sun–Moon geometry. In one year, it completes one more sidereal turn than phase cycles. [NASA’s lunar orbit reference](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html) gives today's rounded means. We use a constant [Julian year](https://aa.usno.navy.mil/faq/asa_glossary) of 365.25 modern days, each 24 hours. This approximates elapsed time across the three cases.

### Counting tides in South Australia

The Elatina Formation records successive changes in the thickness of sediment layers. The alternation of weaker and stronger tides helps identify neap–spring cycles. Two such cycles fit a phase month. [Williams (1997), Table 1](https://agupubs.onlinelibrary.wiley.com/doi/pdfdirect/10.1029/97GL00234#page=3) and [Williams (2000), section 3](https://www.eoas.ubc.ca/~mjelline/453website/eosc453/E_prints/1999RG900016.pdf#page=11) combine the longer Elatina sequence with daily counts from the Reynella Siltstone. Missing deposition near weak tides is one reason to check different sites.

- The estimated number of phase cycles per year *N* is 13.1 ± 0.1. The estimated local solar days per phase cycle *D* are 30.5 ± 0.5. These are geological interpretations of sediment rhythms.
- The product *N × D* gives about 400 local days per year. Dividing 365.25 × 24 by that product gives 21.9 hours per day. The published estimates are 400 ± 7 and 21.9 ± 0.4 hours. Those results reuse both counts.
- A phase month takes 365.25 / *N* modern days and a sidereal month takes 365.25 / (*N* + 1). The phase range over 13.0–13.2 cycles per year is about 27.7–28.1 modern days. Holding *N* fixed while changing *D* changes the derived day length, leaving the elapsed hours per month unchanged.

Williams used a geological age near 620 Ma. We label the interval using the [South Australian geological map discussion, c. 640–635 Ma](https://www.energymining.sa.gov.au/industry/geological-survey/mesa-journal/previous-feature-articles/new_hallett_cove_geological_map), which correlates the Reynella deposits with the Elatina glaciation. The interval gives geological context for the units. No dated event or orbital phase is assigned to a particular year.

### Inferring an orbit from precession

[Lantink et al. (2022)](https://doi.org/10.1073/pnas.2117146119) analyzed nested cycles in the 2.46-billion-year-old Joffre Member in northwestern Australia. The interpretation relates these cycles to climatic precession and eccentricity. It yields a precession frequency of 108.6 ± 8.5 arcseconds per year and model estimates of 321,800 ± 6,500 km for lunar distance and 16.9 ± 0.2 hours for day length. These outputs share assumptions.

CADENCE treats the inferred distance *a* as a semimajor axis and uses the [modern reference value](https://ssd.jpl.nasa.gov/sats/elem/sep.html) of 384,400 km. With constant masses, Kepler's third law gives the following mean-period conversion.

~~~text
sidereal days = 27.32166 × (a / 384400)^(3/2)
phase days = 1 / (1 / sidereal days − 1 / 365.25)
local days per phase cycle ≈ 24 × phase days / hours per local day
~~~

The [Rust calculation](../model.rs) gives about 20.9 and 22.2 modern days for the two months. Using the quoted day length as a local solar day gives about 31.5 local days per phase cycle. The small solar versus sidereal day correction is below the quoted day-length spread. We use the reported day length directly. The slider limits are sensitivity checks. They give no joint confidence region or law of tidal evolution.

The animation compares circular mean motions from a shared start at New Moon. The bright fraction is (1 − cos *θ*) / 2, where *θ* advances one turn per phase month. It ignores changes within an eccentric orbit, latitude, libration and eclipses. The three cases are separate estimates. Interpolating a calendar between them would require an independently supported history of Earth's spin and the lunar orbit.

## The AstroGeo22 model

[Open the model viewer](../lunar.html#lunar-history) and supply the original [AstroGeo22.txt](https://www.astrogeo.eu/wp-content/uploads/2022/11/AstroGeo22.txt). The browser verifies it locally and shows one sample per million years, starting at J2000. This model takes tidal dissipation and changing resonances into account. It reaches much further into the past than the Elatina and Joffre examples. A smooth extrapolation of today's recession rate would miss this structure. [Farhat et al. (2022)](https://www.aanda.org/articles/aa/pdf/2022/09/aa43445-22.pdf) · [Solution and tools](https://astrogeo.eu/astrogeo22-a-4-429-ga-lunar-ephemeris/) · [Column definitions](https://www.astrogeo.eu/wp-content/uploads/2022/11/AstroGeo22_README.txt)

1. At 4.000 Ga the nominal semimajor axis is 34.852791 Earth radii. The supplied radius of 6,378.1366 km gives about 222,296 km. Apply the same Kepler calculation as for Joffre. The sidereal orbit takes about 12.0 modern days and a phase cycle about 12.4. The model day is 11.21 hours. Multiplying by 24 and dividing by 11.21 gives about 25.7 and 26.6 local days respectively. Across the two axis limits the phase cycle spans roughly 11.0–13.0 modern days.
2. Divide 1,296,000 arcseconds in a turn by the file’s lunisolar precession rate of about 433.2 arcseconds per year. That gives a local estimate of 2,992 years per turn. It excludes planetary precession of the ecliptic. The plotted periods are reciprocals of instantaneous rates, with no absolute phase or dates for alignments. Choose **Precession rate** to see the whole range on a logarithmic scale. Switch it off to see how the oldest few samples dominate a linear scale.
3. The dark blue band shows the two supplied limits. The code sorts each pair numerically, including the inverted labels at 0.001 Ga and the inverse-rate conversion. It transforms distance limits for month lengths in 24-hour days. Local counts use only paired nominal values because the file provides no joint distribution for distance and day length.

**Check the differences.** The phase-month conversion gives 22.06 modern days at 2.460 Ga and 26.14 days at 0.635 Ga. Compare with the 22.2 and 27.9 days calculated above. At 0.635 Ga even the 25.90–26.30 range from the model’s axis limits falls below the 27.7–28.1 range from the tidal count. The inputs, assumptions and uncertainties differ. These ranges describe only the quantities varied here. The models and proxy interpretations are not interchangeable. The table starts at about 383,598 km, so the same approximate scaling yields 29.43 days at J2000. Use the modern mean of 29.53 days for present-day questions.

**Reproduce it locally.** After building, run `node scripts/check-astrogeo.mjs PATH_TO/AstroGeo22.txt`. The script checks 4,430 rows through 4.429 Ga, a 1 Myr grid, all seven quantities and the nominal conversions. We follow the file and its detailed column description for the end date. The overview also mentions 4.25 Ga. The authors’ text file stays outside the distribution. Its SHA-256 with LF line endings is `a16c34c90617d9535a3502358183b67853bf6307eb73d4076846c9d1a2c4918c`.

## Paired lunations

[Change Earth’s orbital eccentricity](../lunar.html#month-orbit) · [Worked answer](moon-questions.md#q43) · [Rust source](../lunation.rs)

**Question.** How does one geometric New Moon to New Moon interval change if we vary the initial eccentricity of the Earth–Moon barycenter orbit about the Sun? A real historical sequence has no circular reference system. Here the reference is a second numerical experiment. All values use 86,400-second days.

**Initial conditions.** At time zero the Moon and Sun lie in the same direction from Earth. Pick two angles measured from perihelion and lunar perigee respectively. These are true anomalies, measured in the direction of travel. Choose the initial osculating ellipses and turn them so the new-Moon directions coincide. In the paired reference change only the outer eccentricity to zero, retaining both semimajor axes and the full initial relative Moon–Earth state. The initial barycenter distance and velocity change consistently with the new ellipse.

- We use 1 au for the outer semimajor axis and 384,400 km for the lunar semimajor axis. The default eccentricities are 0.0167 for the outer orbit and 0.0549 for the Moon. These are representative values. Compare [JPL’s approximate planetary elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html), [JPL’s mean satellite elements](https://ssd.jpl.nasa.gov/sats/elem/sep.html) and [NASA's lunar orbit reference](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html). Higher outer eccentricities are scenarios.
- [JPL’s astrodynamic parameters](https://ssd.jpl.nasa.gov/astro_par.html) supply the astronomical unit and the gravitational parameters of the Sun, Earth and Moon. For each orbit let *p = a(1 − e²)*, with semimajor axis *a*, eccentricity *e* and initial true anomaly *f*. Initial radius is *p / (1 + e cos f)*. Multiply *√(μ/p)* by *e sin f* and *1 + e cos f* to get radial and transverse velocity. Use total system *μ* for the outer orbit and Earth plus Moon *μ* for the inner one.

**Gravity.** The three-body option integrates all mutual Newtonian attractions in a plane. Write *u* for the vector from the Earth–Moon barycenter to the Sun and *r* for the Moon relative to Earth. Let *q* be the Moon’s fraction of the pair mass, *B* the sum of the Earth and Moon gravitational parameters, *S* the Sun’s gravitational parameter and *F(x) = x / |x|³*.

~~~text
E = F(u + q r)              Earth to Sun
M = F(u − (1 − q) r)        Moon to Sun
u″ = −(S + B) [(1 − q) E + q M]
r″ = −B F(r) + S (M − E)
~~~

The separate-orbit option uses *u″ = −(S + B) F(u)* and *r″ = −B F(r)*. It keeps the changing solar direction while suppressing differential solar gravity. In both cases fourth-order Runge–Kutta steps of three hours advance to the first subsequent same-direction alignment. The signed cross product must change from negative to positive and the dot product must be positive. Bisection refines the return within that step. This is a geometric longitude crossing. The model omits inclination, planetary perturbations, oblateness, relativistic effects and light travel time.

**What the map shows.** The columns start Earth every 5° and the rows start the Moon every 15°. The circular lunar case needs only one row because it has no distinct perigee. For each pair subtract the circular-reference duration from the selected duration in minutes. Blue means shorter and amber means longer. Equal angle increments are not equal time increments. The extrema describe this sample and the chosen initialization. They are neither exact global limits nor expected frequencies.

| Settings at outer eccentricity 0.0167 | Most negative change | Most positive change |
| --- | ---: | ---: |
| Three bodies, Moon starts at eccentricity 0.0549 | −96.3 min | +100.2 min |
| Separate ellipses, same lunar eccentricity | −125.6 min | +131.6 min |
| Separate ellipses, circular lunar orbit | −110.7 min | +115.9 min |

The first row ranges from Earth at 160° with the Moon at 120° to Earth at 340° with the Moon at 105°. In the circular-Earth check both calculations are identical. The starting axes are representative means used as instantaneous elements. This choice does not reconstruct a specific epoch or reproduce the exact modern mean. A calendar prediction needs a dated state vector and a full ephemeris.

**Numerical checks.** Download the CSV and run `python scripts/check-lunations.py PATH_TO_CSV` with SciPy installed. For coupled systems the checker integrates the three positions and velocities in an inertial frame with adaptive DOP853 and detects geometric conjunctions. For separate ellipses it solves Kepler’s equation and brackets the next alignment. In the default grid the largest difference from WASM was below 0.08 seconds in any month and 0.002 seconds in the paired change. Agreement at that precision checks the computation for this model. The physical assumptions have much larger consequences.
