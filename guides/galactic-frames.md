# Motion through the Milky Way

[Ride with the Sun](../galactic-frames.html?span=near&center=sun&highlight=Vega#orbits) or [watch the disk turn](../galactic-frames.html#orbits). Turn the camera until the disk is edge-on. Switch frames at the same instant and check the distances in the table.

<h2 id="q171">How was the Galactic plane defined when dust obscures much of the disk?</h2>

Dust absorbs visible light. Astronomers could still map neutral hydrogen through its radio emission at 21 cm and use radio observations toward the Galactic center. The [history of the IAU coordinate system](https://arxiv.org/abs/1610.08125) describes the adoption of a fixed pole and longitude convention in 1958. Today we can rotate sky directions with a [standard matrix on ICRS axes](https://gea.esac.esa.int/archive/documentation/GEDR3/Data_processing/chap_cu3ast/sec_cu3ast_intro/ssec_cu3ast_intro_tansforms.html). Galactic latitude zero defines a great circle in our sky.

A physical disk has thickness and can warp. Fit a midplane to particular tracers and the observer may sit above or below it. [Reid and colleagues](https://arxiv.org/abs/1910.03357) used young high-mass star-forming regions. Their orientation agreed with the conventional plane within about 0.1°, with the Sun 5.5 ± 5.8 pc toward Galactic north. The [Astropy v4.0 frame](https://docs.astropy.org/en/stable/coordinates/galactocentric.html) used for our orbits adopts a different [solar height estimate](https://arxiv.org/abs/1809.03507) of 20.8 pc. Name the tracer and convention when comparing crossings.

<h2 id="q172">How does the angle between the ecliptic and Galactic plane evolve?</h2>

Yes, perturbations change Earth’s mean orbital plane. At J2000 the [ecliptic and Galactic coordinate plane](../galactic-frames.html?epoch=2000#directions) meet at about **60.189°**. The sampled acute angle runs from 60.182° to 60.872° between Julian epochs −10000 and +10000. That interval samples part of a longer evolution. Fitting the endpoints alone would give a misleading constant drift.

For each 25-year step rotate the [ERFA mean ecliptic pole](https://github.com/liberfa/erfa/blob/master/src/ltecm.c) into the fixed Galactic grid. Take the arccosine of the absolute dot product of the unit normals. This measure treats flipped normals as the same plane. It differs from Earth’s axial tilt, which compares its spin pole to its own orbit. [Inspect the frame calculation](reference-frames.md).

<h2 id="q173">Which of Earth’s poles points more nearly along the Sun’s motion around the Galaxy?</h2>

The **north pole** is closer to the Sun’s present direction of Galactic travel at every one of the 801 sampled epochs. At J2000 it is 42.72° from that direction and the south pole is 137.28° away. The velocity component along the north axis is about +181 km/s.

The [pole comparison](../galactic-frames.html#directions) projects the Astropy Galactocentric velocity (12.9, 245.6, 7.78) km/s onto the [mean spin axis of date](https://github.com/liberfa/erfa/blob/master/src/ltpb.c). It holds the velocity fixed over this short interval relative to a Galactic revolution. Directions differ if you instead measure the Sun’s motion relative to nearby stars or gas. To study atmospheric exposure you would need the flow relative to Earth and its interaction with the [heliosphere](https://science.nasa.gov/learn/heat/resource/components-of-the-heliosphere/). A projection of the Sun’s Galactic velocity cannot supply that flux. Earth and the other planets share the Solar System’s bulk motion as they orbit the Sun.

<h2 id="q174">Can a 3D animation show the Sun moving with nearby stars while it orbits the Galaxy?</h2>

Start [nearby, following the Sun](../galactic-frames.html?span=near&center=sun&highlight=Sirius#orbits). The table should show Sirius about 2.64 pc away at the catalog epoch. Move forward some thousands of years. Change the center while paused. The same cluster occupies a tiny part of the Galactic view. Switch to the longer interval for the orbital arcs. The X, Y and Z axes translate with the chosen origin and keep their orientation. The small tilted ring in the Sun view is an enlarged **fixed J2000** reference, so it cannot predict planetary orientations millions of years ago.

The initial state combines the adopted Sun with four [XHIP entries](https://arxiv.org/abs/1108.4971) at J1991.25. Parallax sets the distance, proper motion sets the transverse velocity, and the radial velocity supplies the third component. A single Astropy transformation places them in the same right-handed frame. The drawing is an orthographic projection. Distances come from three-dimensional coordinates before projection. The short grid uses 1,000-year steps and the long grid 500,000-year steps.

Rebuild [the trajectories](../data/neighborhood.json) with `python scripts/refresh-neighborhood.py` in the [Galactic orbit environment](galactic-cadences.md). The calculation integrates all five test bodies forward and backward in [Bovy’s MWPotential2014](https://doi.org/10.1088/0067-0049/216/2/29). It checks the initial velocities, the overlap between both grids and the independently sampled solar path in the same potential. The two solar paths agree within 0.032 pc at shared million-year samples.

These examples use single catalog solutions even for multiple systems. Component motion, measurement errors and changes in the Galactic potential matter, especially over the long interval. Avoid reading encounter dates or former star patterns from these illustrative tracks. The [star lab](../star-lab.html) measures smaller angular shifts over shorter intervals.

<h2 id="q175">Is the Sun orbiting with or against the general rotation of the Milky Way?</h2>

The Sun moves **prograde** with the disk. In our [right-handed axes](https://docs.astropy.org/en/stable/coordinates/galactocentric.html), the Sun lies near negative X, positive Y points roughly along local Galactic rotation and positive Z toward Galactic north. Its specific angular momentum along Z is x times velocity in y minus y times velocity in x, about **−1,995 kpc km/s**. A disk star on a local circular orbit has the same sign. From the positive Z side looking toward the center the direction is clockwise. Reversing the axis convention can flip the reported sign. Compare both bodies in one frame.

<h2 id="q176">Does it make sense to count how many turns the Milky Way has completed?</h2>

A single count needs a radius, a speed and a time interval. In the [ring experiment](../galactic-frames.html#turns), use 230 km/s for one billion years. A circular path of radius 5 kpc takes about 134 million years, producing 7.49 turns. At 20 kpc the same speed gives 534 million years and 1.87 turns. Circumference grows with radius.

The speed is a round illustration near a [measured solar-radius circular speed](https://doi.org/10.3847/1538-4357/aaf648). Real rotation curves vary. Stars move between radii, form at different times and respond to a changing mass distribution. Even the [last turn of the Sun](../galactic.html) depends on the chosen potential. A spiral pattern can also turn at a different rate from individual stars. Extrapolating one period over the age of the Milky Way cannot count revolutions of the whole disk.

<h2 id="q179">Does the Milky Way itself orbit a larger central object?</h2>

The Milky Way belongs to the Local Group. It moves under the gravity of Andromeda, satellite galaxies and matter farther away. A group center of mass is a useful reference point even when no object sits there. The central black hole inside the Milky Way is one part of its mass distribution. The Solar System’s orbit responds to the broader mass distribution too.

[Local Group mass studies](https://doi.org/10.3847/2041-8213/ac5c42) combine relative motion and distance. [Simulations including Andromeda and massive companions](https://www.nature.com/articles/s41550-025-02563-1) find a range of future trajectories. They supply no established closed orbit about a single larger object and no reliable repeating Local Group clock. The animation above fixes the Galactic center and makes no prediction for the motion of the Milky Way as a whole.
