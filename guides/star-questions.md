# Stellar motion and the Sun

[Stars across time and space](../star-lab.html) separates proper motion, parallax and precession. [Moving Stars](../stars.html) compares 21 pairs in the Big Dipper. [Solar motion](../solar-motion.html) follows the Sun relative to the Solar System barycenter and the Galaxy.

<h2 id="q84">Why do constellation shapes stay familiar despite stellar orbits around the Galaxy?</h2>

We see **relative directions**. Much of the Sun’s speed around the Galaxy is shared by nearby stars. Only a star’s velocity relative to us changes its position relative to us, and only the transverse part changes its direction at that instant. Distance further reduces the angle. At 100 parsecs, 20 km/s across our sightline corresponds to about 0.042 arcsecond per year, or about 4 arcseconds per century.

Earth’s rotation and orbit change which stars we see at a given clock time. Precession moves the pole and equatorial grid. A common rotation of the sky preserves the angular separations that define a pattern. Over longer intervals, different stellar velocities, distances and Galactic orbits do reshape the patterns. [Measure the Big Dipper](planetary.md#tracking-pattern-shape) · [Gaia motion and coordinate transformations](https://gea.esac.esa.int/archive/documentation/GEDR3/Data_processing/chap_cu3ast/sec_cu3ast_intro/ssec_cu3ast_intro_tansforms.html)

<h2 id="q79">Why does stellar proper motion follow a great-circle path on the celestial sphere?</h2>

Put the observer at the origin. For uniform relative motion write **r(t) = r₀ + v t**. Every position lies in the plane through the origin spanned by r₀ and v. Dividing r by its length places each direction on the intersection of that plane with the unit sphere. That intersection is a great circle, and the star traces part of it. The angular speed can change with distance, an effect called perspective acceleration. Pure radial motion has constant direction until a hypothetical passage through the observer.

A binary orbit, an accelerating trajectory or the changing position of Earth can bend the observed trace away from this idealization. Catalog proper motion is a local tangent measurement. [Gaia stellar motion model](https://gea.esac.esa.int/archive/documentation/GDR4/Data_processing/chap_cu3ast/sec_cu3ast_intro/ssec_cu3ast_intro_motion.html)

<h2 id="q81">How can measured stellar proper motions be used to reconstruct an ancient star map?</h2>

First decide whether you want a fixed-frame pattern, coordinates on the equator of the historical date, or an actual local sky. The [epoch map](../star-lab.html#map) calculates the first two. For a local horizon add the place, date, Earth rotation time, nutation, parallax, aberration and an atmospheric model as appropriate. Uncertain ancient Earth rotation affects local directions.

1. Use all positions and motions at a stated reference epoch. The 12 [XHIP entries](https://vizier.cfa.harvard.edu/viz-bin/VizieR-3?-source=V%2F137D%2FXHIP) here use ICRS axes and epoch **J1991.25**, despite the column name RAJ2000.
2. Form the unit direction n and the east and north tangent vectors. With distance d = 1,000/parallax(mas) parsecs, advance d n by Δt times the sum of the radial velocity along n and the tangential velocity d times the proper-motion vector in radians per year. Convert the radial speed to parsecs per Julian year first. Normalize the new position. Rust’s `stellar_direction` divides the expression by the initial distance before evaluating it.
3. Rotate that direction to the **mean equator and equinox of the selected epoch** with ERFA’s `ltpb`. A rotation changes the coordinates but preserves pair separations. At Julian epoch −1000, Mintaka’s modeled fixed-frame RA and declination are about 83.0011° and −0.2985°. In the mean grid of that date they are about 45.6591° and −7.5100°. The fixed-frame displacement from the catalog epoch is just 2.82 arcseconds.

Run `python scripts/refresh-stellar-frames.py` with pyerfa. It queries [Anderson & Francis’s XHIP](https://arxiv.org/abs/1108.4971) through CDS VizieR and computes [801 rotations](../data/stellar-frames.json) at 25-Julian-year intervals from −10000 to +10000 using [ERFA](https://github.com/liberfa/erfa/blob/master/src/ltpb.c) and [Vondrák, Capitaine & Wallace](https://www.aanda.org/articles/aa/pdf/2011/10/aa17274-11.pdf). Epoch 0 is 1 BCE under astronomical numbering. The epoch range is an experiment, not a precision guarantee.

A straight-line shift in RA and declination is a short-time approximation, especially poor near the poles. Long intervals multiply small motion errors. Simple parallax inversion is fragile for noisy distances. Multiplicity, acceleration, radial-velocity error and light-time effects limit historical positions. A bright-star catalog also omits many objects and does not supply an ancient extinction or visibility model.

<h2 id="q91">Will the stars of Orion’s Belt drift apart because of their own motions or because the Galaxy moves?</h2>

Measure the three pair angles, which removes any common rotation. Mintaka, Alnilam and Alnitak have different measured proper motions in [XHIP](https://arxiv.org/abs/1108.4971). A shared Galactic motion alone would not explain their relative drift.

At [epoch +10000](../star-lab.html?epoch=10000#map), the straight-line model changes the Mintaka–Alnilam angle by +5.33 arcseconds and Alnilam–Alnitak by −0.48 arcsecond from J1991.25. The two outer stars separate by another 3.30 arcseconds. One pair **closes** while another opens. For Mintaka alone, the catalog motion errors multiplied by the elapsed time give a combined scale around 5 arcseconds. Even the sign of a small change can be uncertain. These values illustrate the model’s sensitivity. They cannot establish when the belt will cease to be recognizable.

<h2 id="q80">What produces an annual wiggle in Sirius’s measured position despite the binary’s much longer orbit?</h2>

Sirius A and B orbit one another in about [50.13 years](https://arxiv.org/abs/1703.10625). The much faster repeat in apparent positions can come from **annual parallax**. Earth moves by roughly one AU from the Sun, then reaches the other side of its orbit six months later. The projected baseline and the star’s distance set the apparent ellipse.

XHIP gives a parallax of 379.21 mas for Sirius. The [Earth-view plot](../star-lab.html#parallax) keeps the star’s barycentric position fixed for one Julian year. Its largest modeled offset from the barycentric direction is about 381 mas for the default year. The actual barycentric Earth path is slightly different from a centered circular orbit of radius 1 AU. Measured data also contain binary motion and other apparent-place effects. Check whether a plotted track has already had parallax and aberration removed before identifying a residual wiggle.

<h2 id="q85">How much do constellation shapes change when an observer moves within the Solar System?</h2>

For distance much greater than the baseline, angular shift in mas is approximately **projected baseline in AU × parallax in mas**. The transverse projection matters. Pairwise shape changes depend on both stars.

At 00 UT on January 1, 2026, the [Earth and Neptune example](../star-lab.html?body=Neptune#parallax) gives a baseline of 30.06 AU. Sirius shifts by 11.21 arcseconds, but the Mintaka–Alnitak separation changes by only −5.9 **milliarcseconds**. With [Mars](../star-lab.html?body=Mars#parallax) as the second observer, the Sirius offset is about 0.59 arcsecond. Atmospheric visibility, planetary spin poles and local horizons can change the view much more.

The comparison advances the stars from J1991.25, subtracts each [Astronomy Engine](https://www.npmjs.com/package/astronomy-engine/v/2.1.19) barycentric planet position at the same modeled UT instant, and renormalizes. The annual plot then freezes the source. It uses 360 equal steps over 365.25 days from the chosen month. The page accepts starting years 1900–2099. It omits light-time, aberration, atmospheric effects and gravitational deflection.

<h2 id="q82">How should Gaia’s position, parallax and proper-motion uncertainties be compared?</h2>

Position and parallax are angles, typically tabulated in **mas**. Proper motion is an angular rate in **mas per Julian year**. An uncertainty of 20 microarcseconds per year contributes 20 microarcseconds of displacement uncertainty after one year and 200 after ten years, considered alone. The same numerical value for different parameters does not imply the same information or accuracy. A parallax parameter scales the known projected annual baseline. A position sets an intercept and a proper motion sets a slope. They are estimated together from multiple observations.

Use the source’s own errors, reference epoch, solution type, correlations and quality indicators. Gaia DR3 uses J2016.0 as its reference epoch for the main astrometric solution. The RA error is an eastward tangent-plane component. The proper motion pmra already includes cos δ. See the [Gaia DR3 column definitions](https://gea.esac.esa.int/archive/documentation/GDR3/Gaia_archive/chap_datamodel/sec_dm_main_source_catalogue/ssec_dm_gaia_source.html).

For one coordinate advanced by t years, variance is σₓ² + t²σμ² + 2tρσₓσμ. With 0.1 mas, 0.05 mas/yr, ρ = −0.5 and t = 10, the [error calculator](../star-lab.html#error) gives 0.4583 mas versus 0.5099 if the covariance is ignored. For a full prediction build Cᵢⱼ = ρᵢⱼ σᵢ σⱼ, then propagate with J C Jᵀ. J is the derivative of the observable with respect to the fitted parameters. Include the parallax factors for an observer-based position. Systematics and missing orbital terms require separate checks. [Gaia error propagation](https://gea.esac.esa.int/archive/documentation/GEDR3/Data_processing/chap_cu3ast/sec_cu3ast_intro/ssec_cu3ast_intro_tansforms.html)

<h2 id="q83">How can proper motion in right ascension and declination be transformed into Galactic coordinates?</h2>

Rotate the position **and its tangent vector**. Use angles in radians in the trigonometric functions and the same angular-rate units throughout. For RA α and declination δ the unit basis is as follows.

- Sightline n = (cos δ cos α, cos δ sin α, sin δ).
- East p = (−sin α, cos α, 0).
- North q = (−sin δ cos α, −sin δ sin α, cos δ).

Form the vector w = μα* p + μδ q. For Gaia, μα* is pmra. Apply the same ICRS-to-Galactic rotation R to n and w. The rows of the matrix below are rounded for display. The calculator keeps more digits. [ESA Gaia coordinate transformations](https://gea.esac.esa.int/archive/documentation/GEDR3/Data_processing/chap_cu3ast/sec_cu3ast_intro/ssec_cu3ast_intro_tansforms.html)

    −0.0548755604  −0.8734370902  −0.4838350155
    +0.4941094279  −0.4448296300  +0.7469822445
    −0.8676661490  −0.1980763734  +0.4559837762

Find longitude ℓ and latitude b from Rn using atan2(y,x) and atan2(z,√(x²+y²)). Build p and q again at ℓ,b. Project Rw onto that new pair for μℓ* and μb. Neither parallax nor radial velocity is needed for an angular rotation. For a transverse speed in km/s use 4.74047 × proper motion in mas/yr divided by parallax in mas, when the distance estimate is reliable.

[Check Sirius](../star-lab.html#motion). The result is ℓ = 227.22816°, b = −8.88779°, μℓ* = +863.858 and μb = −1,023.610 mas/yr. The length of the two-component motion vector is conserved. A different treatment of the ICRS–FK5 frame bias can change the last digits.

<h2 id="q86">How far is the Sun from the Galactic plane, and is it moving toward or away from it?</h2>

In [Astropy’s v4.0 Galactocentric convention](https://docs.astropy.org/en/stable/coordinates/galactocentric.html), the Sun is **20.8 parsecs above** the adopted Galactic plane, about 68 light-years. Its vertical velocity is +7.78 km/s. Positive height and velocity together mean it is moving away from that plane now. The result depends on how the local midplane and velocity zero are estimated. The disk has vertical structure and waves. [Bennett & Bovy](https://arxiv.org/abs/1809.03507)

<h2 id="q87">What causes the Solar System’s oscillation above and below the Galactic plane?</h2>

The Milky Way’s gravity pulls a star above the disk back toward the region of greater mass density. A star crossing the plane still has vertical velocity and can overshoot. Near a stable plane a smooth, nearly symmetric potential gives vertical acceleration approximately −ν²z. The local curvature of the potential sets ν. The corresponding small-amplitude period is 2π/ν, with a plane crossing about twice per oscillation.

The real force changes along a Galactic orbit. Compare [two published Galactic potentials](../galactic.html#published-potentials) and their [assumptions](galactic-cadences.md#published-potential-comparison). Crossing the adopted disk plane does not imply intersecting a particular cloud or magnetic reversal.

<h2 id="q88">At what angle is the Sun currently moving relative to the Galactic plane?</h2>

Specify the velocity reference first. The elevation angle of a velocity (U,V,W) above a plane is atan2(W,√(U²+V²)). The plane’s orientation and the frame relative to which velocity is measured are separate choices.

| Reference | Components (km/s) | Angle above plane |
| --- | --- | --- |
| [Galactocentric motion](https://docs.astropy.org/en/stable/coordinates/galactocentric.html) | 12.9, 245.6, 7.78 | +1.81° |
| [Solar peculiar motion relative to a local standard of rest](https://arxiv.org/abs/0912.3693) | 11.1, 12.24, 7.25 | +23.69° |

“Solar apex” often means the direction of the Sun’s motion relative to a specified stellar population or standard of rest. For the direction of travel around the Galaxy use the first row. Neither angle is the tilt of the ecliptic.

<h2 id="q89">How often is the Solar System’s barycenter outside the visible Sun?</h2>

In the [monthly Horizons archive](../solar-motion.html), **2,061 of 3,361 samples** from January 1750 through January 2030 have the Solar System barycenter outside a sphere of radius **695,700 km** centered on the Sun. That is 61.32% of samples, using the full three-dimensional distance. This is the [IAU nominal solar radius](https://www.iau.org/common/Uploaded%20files/IAUGA2015-Resolution-B3-recommended-nominal-conversion.pdf), a fixed comparison scale.

[Count daily samples](../solar-motion.html#radius) for complete calendar years 1750–2029. The fraction at 00 TDB is 61.36%. [Extend the range](../solar-motion.html?first=-10000&last=2100#radius) to astronomical years −10000 through 2100 and the result becomes **2,855,404 of 4,419,800**, or 64.60%. Sampling at noon TDB changes the long result by less than 0.001 percentage point. Changing the adopted radius by ±330 km is a sensitivity check. Neither experiment supports extrapolation to hundreds of millions of years.

Run `python scripts/de441.py` then `python scripts/refresh-solar-counts.py` with NumPy and jplephem. The [counts by year](../data/solar-counts.json) use the norm of the [JPL DE441](https://ssd.jpl.nasa.gov/doc/de440_de441.html) Sun vector from the Solar System barycenter in proleptic Gregorian years. To cross-check individual components the script rotates the equatorial vectors into the [Horizons J2000 ecliptic](https://ssd.jpl.nasa.gov/horizons/manual.html) with obliquity 84,381.448 arcseconds. The fractions approximate time outside and do not resolve the exact limb-crossing instants.

<h2 id="q90">Can Jupiter’s pull be detected as a repeating Doppler shift in sunlight?</h2>

Yes, the Sun’s planetary reflex motion produces a Doppler signal. The viewing direction matters. A distant observer in the orbital plane sees a strong Jupiter term near **11.86 years**. From Earth the Sun–observer line turns once a year. After accounting for the observer’s motion, Jupiter’s signal in that projection appears near the **399-day synodic period**. [Kanodia & Wright on velocity corrections for sunlight](https://doi.org/10.3847/PSJ/ababa4)

[Compare the two projections](../solar-motion.html#doppler). At five-day intervals from 1980 through 2019, project the modeled barycentric solar velocity onto the fixed equatorial J2000 x axis and onto the instantaneous unit direction from Earth toward the Sun. Positive means receding. Fit a constant, sine and cosine independently at 4,332.59 days and at 1 / (1/365.25636 − 1/4332.59) days. The semi-amplitude is the length of the sine and cosine coefficient pair. [Jupiter and Earth periods](https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html) · [Astronomy Engine](https://www.npmjs.com/package/astronomy-engine/v/2.1.19)

The fixed projection gives about 12.42 m/s at the long period. The Earth line gives about 12.47 m/s at the short period. These are **model fits to the combined motion**, with periods chosen in advance. An actual spectral measurement also needs observatory motion, light time, relativistic corrections, instrumental calibration and treatment of solar rotation, convection and magnetic activity. A detector on Earth cannot read a clean 12-year velocity directly from the annual pattern.
