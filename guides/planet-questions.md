# Planetary conjunctions and resonance

A conjunction needs a specified observer and a rule for closeness. A resonance needs an angle or combination of phases whose motion is constrained. [Compare planetary returns](../planet-returns.html) · [Search the sky from a site](../conjunctions.html) · [Inspect the Galilean moons](../galilean.html)

<h2 id="q63">How many times did Venus, Jupiter and Regulus form a conjunction over two millennia?</h2>

**144 encounters** meet a 10° limit over the 2,000 calendar years **16–2015 CE**. From 2 BCE through 2015 CE, the interval in the longer historical claim, the count is **145**. Every pair must satisfy the same limit at the same sample. The result changes sharply when “close” means a tighter grouping. [Try different years, angular limits and solar separations](../planet-returns.html#regulus)

| Maximum pair separation | 16–2015 CE | 2 BCE–2015 CE |
| --- | ---: | ---: |
| 1° | 7 | 7 |
| 3° | 43 | 43 |
| 5° | 73 | 74 |
| 5.5° | 81 | 82 |
| 10° | 144 | 145 |

One encounter is a connected run of qualifying hourly samples. Its date is the sample minimizing the widest of the three pairs, with the first such sample winning a tie. The [5.5° version](../planet-returns.html?first=-1&last=2015&limit=5.5#regulus) includes both 2 BCE and July 2015. The August 2003 grouping easily fits 3°, yet a member lies less than a degree from the Sun at the selected sample. Requiring all three objects to be at least 15° from the Sun leaves 105 of the 145 wider encounters. This still leaves atmospheric and horizon conditions to test.

**Reproduction.** Run the following commands from the repository root with NumPy and jplephem 2.24. The first command caches only the required JPL intervals for this comparison.

    python scripts/de441.py --part historical --part modern
    python scripts/refresh-regulus.py

The script uses DE441 Earth-center, Venus and Jupiter-system barycenter positions and iterates light time for the planets. It propagates Regulus from the XHIP HIP 49669 position at J1991.25 with constant space velocity and subtracts the Earth's position. It compares directions in an inertial geocentric frame, omitting differential aberration, light deflection, binary acceleration and the observing site's displacement. A daily Jupiter–Regulus screen at 12° with two days of padding selects intervals for hourly evaluation. A three-hour scan gave the same five counts. Very short windows and cases close to a cutoff can still depend on the sampling or star model. [JPL DE441](https://ssd.jpl.nasa.gov/doc/de440_de441.html) · [XHIP catalog and epoch](https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=V/137D/XHIP&HIP=49669)

The [window data](../data/regulus-windows.json) are keyed by maximum angle in degrees. Each row contains first qualifying JD, last qualifying JD, best JD, Jupiter–Regulus angle, Venus–Regulus angle, Venus–Jupiter angle and smallest solar elongation at the best sample. All dates use TDB and all angles use degrees. Count rows, rather than elapsed hours, to reproduce the table.

<h2 id="q65">When did a Jupiter–Saturn great conjunction last coincide with a solstice?</h2>

The [1900–2026 search](../conjunctions.html?firstYear=1900&lastYear=2026&hours=24#great-conjunction-search) finds **December 21, 2020**, with equal geocentric ecliptic longitude 8.39 modeled hours after the December solstice. The minimum angular separation and equal right ascension each have their own time. [Worked crossing and independent modern references](conjunctions.md#jupitersaturn-conjunctions-near-solstices)

**Before 2020**, a separate DE441 scan from astronomical year −1000 through 2019 found **one** such crossing within 24 hours, about **nine hours after the June solstice of 205 BCE**. The closest other candidate in the ±48-hour search was about 31 hours after the December solstice of 841 BCE. An observer-table check using JPL Horizons quantity 31 places the ancient Jupiter and Saturn system barycenter crossing between JD 1646724.31 and 1646724.32 TT. The Sun was at 89.9980° at JD 1646723.93 TT. Astronomy Engine extrapolated back to 205 BCE places the crossing on the opposite side of that solstice, illustrating the sensitivity of timestamps to the planetary solution. [Horizons observer quantities](https://ssd.jpl.nasa.gov/horizons/manual.html)

After running all three DE441 excerpts as in the [Earth timing guide](earth-time.md#q3), run **python scripts/check-solstice-pairs.py**. It fetches the additional Jupiter and Saturn segments and uses light-time iteration, first-order annual aberration and the long-term mean ecliptic of date. The script checks both solstices at six-hour and three-hour steps and refines sign changes. Its gaps are 9.18 hours for 205 BCE and 8.41 hours for 2020. Nutation and the difference between planetary centers and system barycenters limit direct comparison to other event definitions.

<h2 id="q67">Why does an observed interval for Mercury differ from its expected synodic period?</h2>

A mean synodic period predicts average phase gain. Mercury moves fastest near perihelion and slowest near aphelion. Each successive conjunction samples different parts of both orbits. A transit, a minimum in projected distance and a conjunction also select different instants. Compare the **same kind** of event repeatedly. [Mercury's eccentric orbit](https://science.nasa.gov/mercury/facts/) · [Event definitions](https://aa.usno.navy.mil/faq/asa_glossary)

In the [Mercury table starting in 2020](../planet-returns.html?year=2020#mercury), the February–July 2020 interval is 126.05 days while October 2020–February 2021 is 105.81 days. Both use inferior conjunction under the equal-heliocentric-longitude convention. A short interval of roughly 104 days can therefore be worth checking against the exact dates, starting phase and definition before treating its difference from 115.88 days as measurement error.

<h2 id="q68">How are planetary synodic periods calculated from orbital periods?</h2>

For two prograde circular or mean orbits with periods P₁ and P₂ in the same units, the relative phase gains 1/P₁ − 1/P₂ turns per unit time. The positive time to gain one turn is **1 / |1/P₁ − 1/P₂|**. At equal rates the relative phase is constant. Mercury with 87.969 days and Earth with 365.256 days give about 115.88 days. [Planetary returns guide](planetary.md) · [JPL approximate orbital elements](https://ssd.jpl.nasa.gov/planets/approx_pos.html)

<h2 id="q69">How do you estimate a recurrence involving three planets rather than a pair?</h2>

Specify the geometry first. For a same-direction heliocentric return of three bodies, two independent relative phases must return within tolerance. For simple collinearity **through the Sun**, allow differences of half a turn too. For an arbitrary line through three bodies in space, the perpendicular distance of C from line AB is |(C − A) × (B − A)| / |B − A|. Test that distance against a stated length tolerance.

For a circular illustration, start Venus, Earth and Mars at the same longitude. With periods 224.701, 365.256 and 686.980 days, four Venus–Earth intervals take 2,335.69 days and three Earth–Mars intervals take 2,339.80 days. At the first of those times the Earth–Mars phase misses by about **1.90°**. This meets a 2° criterion and fails a 1° criterion at that instant. In general, search integer multiples of one return, then refine the worst angular error for the other pairs. There may be no exact common period.

For an observed sky grouping use **apparent directions** from one observer. Select three targets and the widest acceptable angular separation in [Sky conjunctions](../conjunctions.html). The search minimizes the largest of the three pairwise separations. [Calculation details](conjunctions.md#method-and-limits)

<h2 id="q70">How do you calculate the relative return interval when one orbit is elliptical?</h2>

An eccentric orbit still has a mean motion. Use the same synodic formula for a first estimate. For example, 557 and 365.25 days give about **1,061 days**. To get actual angular returns, propagate each orbit from its own epoch. In radians advance the mean anomaly M by 2πΔt/P, solve E − e sin E = M, then form the orbital-plane position a(cos E − e, √(1 − e²) sin E). Rotate by the periapsis, inclination and node angles into a common frame. Bracket a crossing of the wrapped relative longitude near the estimate, rejecting discontinuities at ±180°. [JPL Keplerian procedure](https://ssd.jpl.nasa.gov/planets/approx_pos.html)

Two objects at the same longitude can lie at very different distances or heights. For a flyby, minimize their three-dimensional separation. For a real perturbed object, such as the 2018 Roadster, use a dated trajectory and propagate its uncertainty as encounters accumulate. [Roadster integration study](https://arxiv.org/abs/1802.04718)

<h2 id="q72">Is an orbital resonance described as 4:2 dynamically different from 2:1?</h2>

The numerical ratio reduces to 2:1. The **resonant angle** carries more information. Let λ be mean longitude, Ω ascending-node longitude and ϖ periapsis longitude. In a first-order eccentricity resonance an angle such as 2λₒᵤₜ − λᵢₙ − ϖᵢₙ oscillates in a bounded range. For Mimas and Tethys the inclination term is 4λₜ − 2λₘ − Ωₜ − Ωₘ. The nodal coefficients are both one, so dividing the first two coefficients by two would change the angle. In contrast, simply doubling **every** coefficient of one angle gives its second harmonic. [Brozović et al., section 4.1](https://arxiv.org/pdf/1910.13612#page=16) · [Sinclair on the Saturnian pairs](https://adsabs.harvard.edu/pdf/1974MNRAS.166..165S)

<h2 id="q73">Why do some orbital resonances stabilize motion while others destabilize it?</h2>

A stable resonance can keep conjunctions away from dangerous close approaches. Pluto and Neptune illustrate phase protection. The resonant motion can also sustain nonzero eccentricity, as in Jupiter's inner moons. Stability of the arrangement and circularity of an individual orbit are separate properties. Slow orbital migration can capture a pair into a librating state, depending on the approach rate and initial eccentricities. [NASA on resonant Kuiper Belt objects](https://science.nasa.gov/solar-system/kuiper-belt/facts/) · [Satellite capture](https://adsabs.harvard.edu/pdf/1974MNRAS.166..165S)

Overlapping or unstable resonances can instead drive chaotic changes in eccentricity and eventually lead to planet-crossing orbits. Jupiter's 3:1 Kirkwood gap is a studied example. To test a specific system, follow its critical angles, closest approaches and eccentricities over many libration cycles across nearby initial conditions. The [Galilean explorer](../galilean.html) shows the short-term phase behavior, while a long-term stability claim needs the longer integrations. [Wisdom on chaotic evolution](https://web.mit.edu/wisdom/www/chaoticss.pdf)

<h2 id="q74">How does being in orbital resonance affect the rate of periapsis precession?</h2>

A librating angle has approximately zero average rate over complete oscillations. For φ = 2λₒᵤₜ − λᵢₙ − ϖᵢₙ this implies **⟨ϖ̇ᵢₙ⟩ ≈ 2⟨λ̇ₒᵤₜ⟩ − ⟨λ̇ᵢₙ⟩**. Repeated torques couple the orbital phases to the rotating line of apsides. A small offset from an exact 2:1 ratio is compatible with that rotating geometry. Oblateness and other perturbers can also contribute to the total precession.

As an illustration, the older JPL tabulation gives Io and Europa periods of 1.769138 and 3.551181 days. Substitution gives 2 × 360/3.551181 − 360/1.769138 ≈ **−0.7395° per day** for the constrained rate, a retrograde turn in about 487 days. The period ratio alone cannot demonstrate capture. Check whether the angle actually librates. [JPL period table](https://ntrs.nasa.gov/api/citations/19760010085/downloads/19760010085.pdf#page=15) · [Resonant angles and Laplace relation](galilean.md)

<h2 id="q78">Where can someone obtain transit-timing variation data for binaries?</h2>

For stars eclipsing each other, search for **eclipse timing variations (ETVs)** and times of minima. The Kepler Eclipsing Binary Catalog provides observed-minus-calculated residuals and eclipse type. Keep the catalog's epoch, period, time zero and primary or secondary label. [Kepler catalog and column definitions](https://keplerebs.villanova.edu/about)

A concrete download is Borkovits et al. table F1 for KIC 04940201. The file columns are BJD minus 2,400,000, cycle and standard deviation in days. The first primary at cycle 0 has time 54967.284492 in those units, followed by a secondary at cycle 0.5. Add 2,400,000 to restore full BJD. To calculate an O−C residual, subtract T₀ + E × P from the observed time and multiply days by 86,400 for seconds. Fit the primary and secondary sequences separately when their timing patterns differ. Check the publication's time standard before joining another archive. [Download the table from VizieR](https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?-source=J/MNRAS/448/946/tablef1&-out.max=unlimited) · [Catalog DOI](https://doi.org/10.26093/cds/vizier.74480946)
