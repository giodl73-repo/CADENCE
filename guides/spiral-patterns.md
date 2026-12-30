# Spiral arms and Galactic motion

[Compare two rotating disks](../spiral-patterns.html#arms) or [track a sequence of rising nodes](../spiral-patterns.html#nodes). Both exercises use angles that increase in the direction of orbital motion and time that increases forward. The clocks are in millions of years (Myr).

<h2 id="q232">Does the Sun pass through different spiral arms or travel along with one arm?</h2>

**It depends on how the arms move.** Suppose a star follows a circular orbit of radius R with speed v. Its angular rate is Ω = v/R. A rigid spiral has its own rate Ωp. If the two differ, either the star overtakes the arms or they overtake it. With m equally spaced arms, the center-to-center interval is 2π / (m |Ω − Ωp|), using radians per unit time. At exact corotation the separation stays fixed.

[Run a four-arm example](../spiral-patterns.html#arms). The inputs R = 8.15 kpc and v = 236 km/s follow an estimate of the local circular orbit from [Reid and colleagues](https://arxiv.org/abs/1910.03357). This gives Ω ≈ 28.96 km/s/kpc and an orbital period of 212.16 Myr. One km/s/kpc is about 0.0010227 radians per Myr. Choose a rigid pattern at 20 km/s/kpc and the interval is **171.48 Myr**. Choose [40 km/s/kpc](../spiral-patterns.html?pattern=40#arms) and it becomes 139.09 Myr with the opposite sign of relative motion.

Time zero puts the first arm 15° ahead by choice. That sets center crossings 142.90 Myr before and 28.58 Myr after the reference instant in the first example. Rotate the starting pattern to move both times. These relative labels have no historical epoch. The CSV preserves the assumed phase and speeds. [Corotation](../spiral-patterns.html?radius=8&speed=240&pattern=30#arms) has no series of discrete crossings, even when the star starts on an arm.

The Sun has motion relative to a circular orbit. Arms have width, can change shape and may have different speeds, as in [the Gaia open-cluster study](https://www.aanda.org/articles/aa/pdf/2021/08/aa39751-20.pdf). To compare past events, first constrain the Sun’s path, the arms’ positions, their evolution and their uncertainties independently of the dates of interest. [Other Galactic orbit assumptions](../galactic.html) give different periods.

<h2 id="q234">How do the vertical oscillation and orbital frequencies determine the direction of nodal precession in a galaxy?</h2>

[Watch four upward crossings](../spiral-patterns.html#nodes). Let φ = Ωt and z = A sin(νt) with A positive. A crossing from below occurs at tₙ = 2πn/ν. The next one advances by 360° Ω/ν in orbital azimuth. Subtract a complete turn to follow the branch that changes continuously through zero as the frequencies approach equality. The node shift per crossing is **360°(Ω/ν − 1)**. Its signed rate is Ω − ν.

With Ω = 30 and ν = 40 km/s/kpc, the star travels 270° in 153.59 Myr between upward crossings. The node therefore regresses by 90°. [Set ν = Ω](../spiral-patterns.html?nu=30#nodes) and the crossing repeats at the same azimuth. [Set ν = 24](../spiral-patterns.html?nu=24#nodes) and it advances by 90°. The teal hand represents a continuous phase difference. Its direction agrees with the star at every upward crossing.

A sequence of positions alone measures angles modulo 360°. At ν = 80 and Ω = 30, the continuous branch gives −225° while the same endpoint can look like +135°. State the convention, include only upward crossings and use the frequencies to resolve the ambiguity. This [near-circular approximation](https://galaxiesbook.org/chapters/II-03.-Orbits-in-Disks_3-Close-to-circular-orbits%3A-the-epicycle-approximation.html) describes a single orbit. A [collective disk warp](https://iopscience.iop.org/article/10.3847/1538-4357/ae3bd3) also involves self-gravity and coupling between radii.

<h2 id="q252">Would corotation between stars and a spiral pattern leave a dark ring in a galaxy?</h2>

Corotation means that the average rate of passage through a steady pattern vanishes at a particular radius. A dark ring would require an actual deficit in light. Old stars can still populate that radius, gas can form stars in place and dust can absorb light. Different tracers can therefore give different answers.

[Try exact corotation](../spiral-patterns.html?radius=8&speed=240&pattern=30#arms). The dotted ring lies at R = v/Ωp = 8 kpc. Change the initial phase. A star can stay in an arm or stay between arms with the same zero crossing frequency. The ring is a geometric guide. The drawing makes no prediction of brightness.

There are published arguments for a [neutral hydrogen gap](https://arxiv.org/abs/0907.4822) and models for a [minimum of stellar density](https://arxiv.org/abs/1308.0627). Test an independently estimated corotation radius against radial profiles in H I, molecular gas, young clusters and older stellar light. Match the resolution, account for dust and incompleteness and allow multiple pattern speeds.

<h2 id="q261">Why don’t spiral arms wind up as the inner galaxy revolves faster than the outer parts?</h2>

In a material arm each star keeps its place in the pattern. With a flat circular-speed curve, a star at 4 kpc makes two turns while a star at 8 kpc makes one. A once open arm rapidly winds tighter. [Advance the two disks by 200 Myr](../spiral-patterns.html?diskMyr=200#arms) and compare their shapes.

The Rust model starts each arm at angle φ₀ − ln(r/R)/tan(pitch), with equal offsets for the other arms. It adds (v/r)t to material and Ωp t to the rigid pattern, after converting units. In the latter case the spiral keeps its shape while stars can pass through it. The gold star has the same orbit in both diagrams.

A disk can sustain a wave, respond to a bar or companion, or repeatedly form short-lived arms that shear and disperse. [Dobbs and Baba review these mechanisms](https://ned.ipac.caltech.edu/level5/March15/Dobbs/Dobbs_contents.html). The two pictures isolate the winding argument. Neither simulates self-gravity, gas shocks or the birth and destruction of arms.
