# Solar motion and Galactic magnetic boundaries

| Topic | What to track | Evidence and CADENCE coverage |
|---|---|---|
| Solar barycentric motion | Sun-center position relative to the Solar System barycenter | The trajectory view animates monthly JPL Horizons vectors from January 1750 through January 2030. |
| Solar Galactic orbit | Position relative to the Milky Way center and height above the adopted Galactic midplane | The circular teaching view uses 230 million years per turn. Historical trajectories depend on the Galactic potential and solar initial conditions. |
| Heliospheric current sheet | The solar-wind boundary between opposite magnetic sectors | A pilot calendar of persistent near-Earth polarity changes is available for 2024. |
| Galactic magnetic reversals | Direction of the interstellar field and candidate reversal surfaces | Global models are available. A local surface and its motion must be constrained before assigning a crossing date. |

The Solar System barycenter, Solar System invariant plane, Galactic midplane and heliospheric current sheet name different reference objects. CADENCE's La2010a explorer follows the Earth-Moon barycenter's orbit relative to the invariant plane. It does not compute the Sun's trajectory.

Sources include [NASA's barycenter explanation](https://spaceplace.nasa.gov/barycenter/en/), [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/manual.html), [ESA Gaia on Galactic orbits](https://www.cosmos.esa.int/web/gaia/dr3-where-do-the-stars-go-or-come-from), and [NASA's heliospheric current sheet](https://www.nasa.gov/image-article/heliospheric-current-sheet/).

The [Solar motion explorer](../solar-motion.html) shows J2000 ecliptic X and Y in the orbital trace and the full three-dimensional Sun–barycenter distance in kilometers. The monthly ephemeris uses TDB. The viewer reports the latest SILSO minimum and maximum months through the selected month, and the nominal magnetic cycle is described separately. The underlying vectors and Horizons query are maintained by `scripts/refresh-solar-motion.py`. [SILSO extrema](https://www.sidc.be/SILSO/cyclesmm) · [NASA Galactic orbit estimate](https://science.nasa.gov/solar-system/solar-system-facts/)

## Stephanie Buchanan / Sky Story

Buchanan documents an exploratory fit of a corrugated Galactic surface, changes to the geometry, and a conditional near-2040 timing calculation. A global fit can suggest where to look. A dated heliosphere encounter also needs measurements that locate a local reversal and constrain its velocity relative to the Sun. The source search found the research logs and channel, with no verified public repository for her own fitting code. [Initial model](https://stephanieskystory.com/research-log/galactic-current-sheet-crossings), [Geometry revision](https://stephanieskystory.com/research-log/galactic-current-sheet), [Timing assumptions](https://stephanieskystory.com/research-log/gcs-crossing-timing), [Sky Story channel](https://www.youtube.com/channel/UCpV0CT29xy6J1SNDo5ibdpA)

The public code for the underlying Unger-Farrar model is available from the model authors. It provides multiple coherent Galactic field models and a tagged release for comparisons. Use those models to characterize variation between global field fits. [UF23 paper](https://doi.org/10.3847/1538-4357/ad4a54), [UF23 C++ v1.1](https://github.com/MichaelUnger/GalacticMagneticFieldUF23/tree/v1.1)

Resonance already has a Galactic Current Sheet module and a case study of the timing claim. Start there for the observation contract and existing replication work. [Resonance module](https://github.com/giodl73-repo/RESONANCE/blob/26214b6784158845434b5269f6e5db1580770da8/research/galactic-current-sheet/MODULE.md)

## Near-Earth magnetic sector shifts in 2024

CADENCE derived 38 dated candidate sector shifts from hourly NASA OMNI GSE magnetic field measurements. It projects each valid pair of horizontal components onto the 45° Parker-spiral axis as (Bx − By)/√2. A positive projection points toward the Sun. A UTC day needs at least 18 valid paired hours and a daily mean projection magnitude of at least 0.5 nT. A shift requires two consecutive days in each opposing direction and is recorded as an inclusive range across the last old-sector day and the first new-sector day. Gaps and weak projections interrupt the sequence. Of 366 days, 364 had sufficient paired-hour coverage. At thresholds of 0.25, 0.5 and 1.0 nT, the method finds 47, 38 and 31 shifts respectively.

The date range describes a transition between daily sector assignments. It can be searched alongside other UTC calendars, with the date-range matching rules in Find overlaps. Identifying a physical heliospheric current-sheet crossing requires corroboration beyond this daily threshold, such as suprathermal electron direction and finer time resolution. The Galactic reversal problem uses different observations and reference geometry. [Example overlap with the January 2024 new moon](../overlap.html?event=OMNI+IMF+sector+shift+away+from+Sun&event=New+Moon&before=2024-01-12&days=7) · [Derived event TSV](../data/omni-sector-shifts.tsv)

Download the [annual 2024 OMNI2 file](https://spdf.gsfc.nasa.gov/pub/data/omni/low_res_omni/omni2_2024.dat) and run `python scripts/refresh-omni-sectors.py path/to/omni2_2024.dat`. The input used for this edition has SHA-256 `41f3b5891ce3f1220719d5c1ea808f3014f28a1704557d3363eefb5ee7c249b1`. Credit NASA SPDF's OMNIWeb service, Joseph H. King and Natalia E. Papitashvili. [Hourly dataset and reuse terms](https://doi.org/10.48322/1shr-ht18) · [Column definitions](https://omniweb.gsfc.nasa.gov/html/ow_data.html) · [OMNI polarity method](https://omniweb.gsfc.nasa.gov/html/polarity/polarity.html)
