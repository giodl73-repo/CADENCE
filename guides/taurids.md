# Taurid cadences

The Taurid Complex has annual meteor-shower activity, enhanced fireball activity in selected years, and longer changes in the orbital geometry of individual streams. In the 7:2 Jupiter mean-motion resonance, a particle completes approximately seven orbits in two Jovian years. Earth encounter timing also depends on where the particles are concentrated and whether their orbits intersect Earth's at the right time. [Taurid shower activity study](https://oup.silverchair-cdn.com/article-minimal/6529247)

## Start from observations

Compare published fireball return years, dates or solar longitudes, reported fluxes and survey coverage. For longer timescales, distinguish changes in a stream's nodes and perihelia from returns of a dense subset. Test any proposed 5-7 kyr or 2.5-3 kyr cadence against a named integration, particle selection and encounter criterion before including it in a dated timeline.

Observational evidence supports a small-particle resonant swarm. A 2025 telescopic search placed limits on the abundance of larger bodies under its survey assumptions. [Sub-100 m swarm mass constraints](https://iopscience.iop.org/article/10.3847/PSJ/adde50)

## Follow the hypothesis trail

Resonance collects hypotheses on a fragmented parent comet, historic encounters and the Younger Dryas. Trace each claimed ancient event to its primary dynamics and geological evidence. The Younger Dryas impact hypothesis remains contested, and a comprehensive 2023 review identifies unresolved problems with the markers, chronology and physical scenario. [Resonance Taurid guide collection](https://github.com/giodl73-repo/RESONANCE/tree/494401a84245ce9687e3ab28fbb10cd8d3d66720/guides/taurid), [Holliday et al. (2023)](https://www.sciencedirect.com/science/article/pii/S0012825223001915)

## Explore the crossing geometry

Open Taurids on the built site to rotate a representative inclined ellipse. The model starts with elements adapted from the experiment in Soja et al. (2011), with the semimajor axis set to 2.25 AU. The perihelion angle changes the distance of each node from the Sun. Rotating the ascending-node longitude turns the crossing line and changes the direction of the nodes while leaving their distances unchanged. The explorer uses a circular Earth orbit at 1 AU. [Soja et al. (2011), Fig. 3](https://academic.oup.com/mnras/article-pdf/414/2/1059/2986461/mnras0414-1059.pdf)

The rotation controls illustrate geometry. A dated return model requires a dynamical integration, the locations of particles along the orbit, and Earth's position at the same time. Resonance is tested through the behavior of a resonant angle over time. A semimajor axis near the nominal resonance only identifies a candidate. [Egal et al. (2022)](https://doi.org/10.1093/mnras/stac397)

## Observed return ledger

The explorer now lists selected visual, optical and telescopic observations alongside the pooled ordinary visual seasons. The reported counts have survey-specific exposure, limiting magnitude and particle-size sensitivity. Compare like instruments and account for coverage before interpreting relative rates. [Taurid observational synthesis](https://doi.org/10.1093/mnras/stac397)

## Linking a stream model to observed returns

Egal, Wiegert and Brown publish the A4 ephemeris of a candidate history for comet 2P/Encke as a roughly 293 MB text file under CC BY 4.0. A4 is one parent-comet orbit selected from the tested scenarios. The Earth encounter prediction comes from simulated particles released along that orbit and then filtered by encounter geometry and particle properties. The paper makes its underlying data available on request. [A4 ephemeris version 2](https://doi.org/10.17632/6rrwfvzbx5.2) · [Stream model and data availability](https://academic.oup.com/mnras/article/515/2/2800/6632988)

For an encounter comparison, retain particle release epoch and size, clone and force model, resonant selection, the minimum orbit intersection distance threshold, solar longitude, and the interval with simultaneous Earth and particle proximity. Compare with the observed ledger by shower branch, survey year and solar-longitude coverage. Rates also require observing exposure and a consistent detection threshold. A missing entry in a survey's coverage remains unknown. The earlier clone-convergence study offers candidate epochs for orbital similarity between bodies, a separate observable from an Earth encounter. [Clone convergence study](https://arxiv.org/abs/2108.00041) · [Observed shower activity](https://doi.org/10.1093/mnras/stac397)

### Observational baseline for 2015

CADENCE verified Table A.1 by grouping the authors' original branch labels. It contains 113 southern-branch detections out of 144 Taurid fireballs. Their observed span was 25 October–17 November 2015 and 211.138°–234.190° of solar longitude in the J2000 equinox. Five-degree bins starting at 210°, 215°, 220°, 225° and 230° contain 5, 28, 54, 19 and 7 detections. These counts describe the observed sample and can be compared with a forward model once survey exposure, detection efficiency and simulated particle records are available. The concentration of detections alone does not determine the intrinsic rate profile.

To reproduce the count check, convert the [published appendix PDF](https://www.dutch-meteor-society.nl/DMS/Taurids.pdf) with `pdftotext -layout Taurids.pdf Taurids.txt`, then run `python scripts/check-taurid-2015.py Taurids.txt`. [Source paper and DOI](https://doi.org/10.1051/0004-6361/201730787)
