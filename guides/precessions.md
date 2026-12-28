# Precessions beyond the first explorer

Precession changes an orientation. To identify a cadence, ask which direction moves, what plane or frame defines the angle, and whether the source reports a steady rate, a frequency band, or a series of returns.

| Motion | What to track | Timescale and coverage |
|---|---|---|
| Earth's orbital-plane precession, also called precession of the ecliptic | Orbital normal or ascending-node longitude relative to a declared fixed plane | Multiple secular terms. A prominent nodal band is near 70 kyr in one published analysis. The orbital-pole explorer shows La2010a in the invariant frame. |
| Earth's forced nutation | Periodic celestial-pole displacement about the mean precession path | The leading term follows the 18.6-year lunar nodal cycle. The lunar app shows the moving nodes; Earth's pole response awaits a separate trace. |
| Lunar apsidal precession | Rotation of the Moon's perigee direction about Earth | About 8.85 years. The lunar guide covers it; the lunar app currently animates the nodes. |
| Lunar spin-axis precession | Lunar spin pole about the ecliptic normal, coupled to the orbit pole in the Moon's Cassini state | About 18.6 years, sharing the nodal period. This moves a different axis and can be drawn in the lunar explorer. |
| Taurid nodal and apsidal evolution | Ascending and descending node locations and perihelion direction of specified meteoroid populations | Depends on particle orbits and the integration. The 7:2 Jupiter resonance and return of a swarm are related phenomena with their own observables. |
| Geodesic precession | A relativistic contribution to Earth's equator precession model | About 1.92 arcseconds per century in longitude. Record it as a term in the model. |
| Relativistic advance of Earth's perihelion | A relativistic contribution to apsidal advance | About 3.84 arcseconds per century. Record it alongside the other contributions to apsidal precession. |

## What to compare with ice ages

Open Orbital pole from the explorer and load La2010a. The view plots the first 3,001 samples of the IMCCE 1 kyr file through 3 million years before J2000. Rust reconstructs inclination as twice the arcsine of the length of the `(q,p)` vector and the ascending node as the angle from `q` toward `p`. The plotted pole uses the projection of the unit orbital normal onto the reference plane. The input file uses the invariant plane and the Earth–Moon barycenter. For comparison with ka BP records, subtract 0.05 kyr from ages before J2000. [IMCCE file description](https://ssp.imcce.fr/insola/earth/online/earth/La2010/README.TXT)

Start with Earth's orbital plane in La2010. Track both inclination and node longitude against a declared reference plane, and show the orbit pole itself when the inclination approaches zero and node longitude becomes ill-conditioned. Inclination measures the angle to the reference plane. Nodal precession measures a change of orientation around it. In Earth-orientation work, *general precession* combines equator and ecliptic motion. [La2010 orbital elements](https://cdsarc.cds.unistra.fr/viz-bin/w/VizieR-3?-source=J%2FA%2BA%2F532%2FA89), [Nodal-band analysis](https://iopscience.iop.org/article/10.1088/1538-3873/ae2800), [Capitaine et al. precession quantities](https://www.aanda.org/articles/aa/pdf/2003/48/aa4068.pdf)

The proposed connection between orbital inclination relative to the Solar System's invariable plane and the ~100 kyr glacial cycle is a research hypothesis. Inclination in that frame and the familiar eccentricity bands are different orbital quantities. A comparison should specify the physical mechanism, proxy chronology and tested lag. [Muller and MacDonald's inclination hypothesis](https://muller.lbl.gov/papers/NAS.pdf), [PAGES interglacial synthesis](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1002/2015RG000482)

Longer bands are another gap. The ~1.2 million-year obliquity modulation and ~2.4 million-year eccentricity modulation describe changes in the amplitude of shorter cycles. Studying them requires a timeline covering several million years. [La2004 numerical solution](https://doi.org/10.1051/0004-6361:20041335), [Cyclostratigraphy review](https://perso.imcce.fr/jacques-laskar/preprints/GTS_2020_02_09_JL.pdf)

## Nearby motions worth cataloging

Earth's Chandler wobble, roughly 430 days, is a component of polar motion measured against Earth's surface. Free core nutation also has a period near 430 days when described in a celestial frame. Keep the two observables distinct. The leading forced nutation term near 18.6 years belongs in the same celestial-pole view as shorter forced terms. [IERS Earth orientation conventions](https://iers-conventions.obspm.fr/content/chapter5/icc5.pdf), [USNO Circular 179](https://aa.usno.navy.mil/downloads/Circular_179_bw.pdf), [Earth rotation review](https://link.springer.com/article/10.1007/s10712-021-09669-x)

Moon and stream references: [NASA lunar orbit](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html), [Lunar apsidal period](https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2006JC003671), [Lunar Cassini state](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1029/2018JE005607), [Egal et al. Taurid stream integrations](https://academic.oup.com/mnras/article/515/2/2800/6632988).

Relativistic rate references: [Geodesic contribution in P03](https://syrte.obspm.fr/iau2006/aa03_412_P03.pdf), [Earth perihelion calculation](https://socr.umich.edu/TCIU/HTMLs/Chapter6_TCIU_KimeReps_SpacekimeAnalytics_PlanetaryPerihelionPrecession.html).
