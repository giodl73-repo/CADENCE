# Comparing cadences with ice ages

The Last Glacial Maximum marks a period of extensive global ice, about 26.5 to 19 or 20 ka in Clark and colleagues' synthesis. The explorer uses the wider 26.5 to 19 ka range. This interval differs from an individual regional warming, a glacial termination and a marine isotope stage boundary. Choose one event definition before looking for alignments. [Clark et al. (2009)](https://pubs.usgs.gov/publication/70036965)

## A first reproducible comparison

1. Use IMCCE La2004 for orbital elements and compute a declared insolation metric, such as northern summer-solstice daily insolation at 65 degrees north. Record the season, latitude, solar constant, solution and units.
2. Select a reconstruction and its chronology. LR04 benthic oxygen isotopes reflect ice volume and deep ocean temperature. Its orbitally tuned age model can introduce agreement with the forcing under study. Independently dated records provide a useful check.
3. Preserve the age origin. BP convention uses 1950 CE, while Greenland b2k uses 2000 CE. Subtract 50 years from b2k ages to express them relative to 1950.
4. Define the tested event set, metric, allowed lag and age uncertainty. Compare orbital phases at all eligible events against controls that preserve event spacing or record autocorrelation. Adjust for searching across many cadences, offsets and definitions.
5. Treat single overlays as exploratory. Check results across chronologies and proxy types, report sensitivity to dating uncertainty, and ask whether a physical mechanism explains a consistent lag.

## Records to start with

- [LR04 benthic oxygen isotope stack](https://www.lorraine-lisiecki.com/stack.html)
- [Spratt and Lisiecki late Pleistocene sea-level stack](https://escholarship.org/uc/item/51f657tj)
- [Rasmussen et al. Greenland event stratigraphy](https://pure.royalholloway.ac.uk/ws/portalfiles/portal/38435557/1_s2.0_S0277379114003485_main.pdf)
- [PAGES interglacial synthesis over 800,000 years](https://agupubs.onlinelibrary.wiley.com/doi/full/10.1002/2015RG000482)
- [Hays, Imbrie and Shackleton on orbital pacing](https://www2.atmos.umd.edu/~nigam/AOSC617/Hays.Imbrie.Shackelton.Orbital.theory.ice.age.Science.1976.pdf)
- [Huybers and Wunsch on testing obliquity pacing of terminations](https://www.nature.com/articles/nature03401)
- [Lisiecki on phase and the late-Pleistocene 100 kyr signal](https://escholarship.org/content/qt7s0527m3/qt7s0527m3.pdf)

## Interactive comparison

Open Climate comparison on the built site. The sea-level reconstruction loads with its 95% interval. Download the nominal past La2004 ASC file from the linked IMCCE directory and open it locally to add the orbital curve. Choose a latitude and a seasonal marker. The June solstice at 65 degrees north is the starting view.

CADENCE reads the first 800 one-kyr rows of the nominal solution and converts J2000 ages to ka BP (1950) by subtracting 0.05 kyr. The J2000 row falls outside the plot. The Rust model calculates daily mean top-of-atmosphere irradiance at a fixed apparent solar longitude, using 1,361 W/m2 at 1 AU. The Earth-orbit perihelion longitude from La2004 is heliocentric, so the apparent solar longitude of perihelion differs by 180 degrees.

The sea-level plot uses the long stack from the CC BY 3.0 PANGAEA version 2 dataset, from 5 to 798 ka BP. The study scaled the reconstruction to 0 m at 5 ka. The shaded limits express vertical reconstruction uncertainty rather than age uncertainty. The comparison supports visual exploration. A lag test needs chronology and uncertainty for the individual proxy records. [La2004 data and documentation](https://ssp.imcce.fr/insola/earth/online/earth/La2004/index.html), [PANGAEA dataset](https://doi.org/10.1594/PANGAEA.979830), [Sea-level paper](https://doi.org/10.5194/cp-12-1079-2016)

## Orbital inclination at radiometrically anchored glacial benchmarks

The Orbital pole explorer pairs La2010a with two published age windows. At Tahiti, U-Th-dated corals bracket meltwater pulse 1A at 14.31 to 14.65 ka BP in the 2012 reconstruction. Local sea level rose by an estimated 12 to 22 m. La2010a inclination relative to the invariant plane spans 2.228 to 2.240 degrees across that age window. Later reef work argues that the Tahiti timing and magnitude merit revision. [Deschamps et al. (2012)](https://doi.org/10.1038/nature10902), [Blanchon et al. (2023)](https://pubmed.ncbi.nlm.nih.gov/38094270/)

Drysdale and colleagues dated the onset of Termination II to 141 +/- 2.5 ka BP by aligning a North Atlantic marine record to a U-Th-dated Corchia Cave speleothem chronology. La2010a inclination spans 2.366 to 2.469 degrees across the published window. This age depends on the proxy alignment as well as radiometric measurements. [Drysdale et al. (2009)](https://doi.org/10.1126/science.1170371)

The two windows constrain a sea-level pulse and the onset of a glacial termination, respectively. To test a shared orbital phase across glacial cycles, select the same event definition across terminations, propagate chronology uncertainty, and compare orbital inclination with other forcing metrics.

## Like-for-like termination onsets

Climate comparison includes the nine onset estimates in Hobart et al. (2023), Table 1. The default view uses six full glacial-to-interglacial terminations. A checkbox includes the three starred events. The age model uses North Atlantic ice-rafted debris tie points to radiometrically dated speleothem records, and the reported limits incorporate age-model and proxy-stack uncertainty. [Hobart et al. (2023)](https://doi.org/10.1038/s41561-023-01235-x)

At the six central onset ages, the nominal La2004 perihelion position falls approximately 32 to 128 degrees before the June solstice. The published onset interval for Termination II alone spans about 184 degrees of perihelion longitude. The comparison uses geometric longitude; it does not weight by eccentricity or reproduce the study's statistical orbital-phase analysis. A formal replication should use the joint chronology ensemble and the study's phase definition.

## Phase sensitivity and longer orbital beats

The same six full onset ages can be compared against La2004 geometric perihelion longitude, obliquity phase and 65-degree north June-solstice insolation, and against La2010a inclination in Orbital pole. The phase score is the normalized length of the vector sum of unit phase arrows. The 101 age-window scenarios move every event through the same relative position in its published range. They illustrate sensitivity to a common age assignment and provide no probability or significance estimate. Geometric perihelion longitude and the published climatic precession phase are different measures.

With the full La2004 file, the long-beat panel displays up to 8 million years of original orbital values or half the local rolling range. The latter highlights amplitude change and is a descriptive diagnostic, not an isolated frequency estimate.

## Reproducing the published phase statistic

The independent phase-check script uses the nine Table 1 onset ages, La2004 eccentricity-weighted climatic precession and obliquity, and a phase that advances by half a turn between successive extrema. The separately plotted geometric perihelion angle still answers the seasonal alignment question.

The [Climate comparison page](../compare.html#termination-fit) shows the nominal scores and the published uncertainty comparison. Loading La2004 recomputes the scores for the full or expanded set of onsets and shows the effect of moving all onsets through their reported age windows.

| Events | CADENCE obliquity R | Published R | CADENCE precession R | Published R |
|---|---:|---:|---:|---:|
| All nine | 0.653 | 0.65 | 0.760 | 0.76 |
| Six full terminations | 0.615 | 0.61 | 0.827 | 0.83 |

Download the [Hobart et al. chronology](https://doi.org/10.5281/zenodo.8135129) and the [La2004 insolation file](https://vo.imcce.fr/insola/earth/online/earth/earth.html). From the repository root run:

```console
python scripts/check-termination-phases.py path/to/zenodo-directory path/to/INSOLN.LA2004.BTL.ASC
```

The age-only check maps the nominal onsets to fixed U1308 depths using the pointwise median age model. It evaluates those depths jointly in each of the 1,000 published age-depth draws. The central 95% ranges for all nine are 0.542–0.697 in obliquity and 0.500–0.844 in precession. These ranges reflect chronology uncertainty at fixed depths. The paper also varies onset identification across 100 sampled isotope profiles and uses a stochastic null for significance. Its reported confidence intervals and significance estimates require those additional steps. See the [published methods](https://doi.org/10.1038/s41561-023-01235-x).

### Stochastic phase baseline and isotope profiles

For the nine-event test, `--null-trials 100000` uses NumPy to simulate the published biased random walk. Each 1-kyr increment has mean 1 and standard deviation 2. A glacial termination occurs at volume 90 and a 10-kyr reset precedes the next accumulation. CADENCE initializes volume uniformly from 0 to 90 and draws start ages uniformly from 2–4 Ma to avoid choosing a single orbital phase. Those initialization choices are documented here because the paper does not specify a random seed or exact starting epoch. The null contains nine sequential events per trial.

```console
python scripts/check-termination-phases.py path/to/zenodo-directory path/to/INSOLN.LA2004.BTL.ASC --null-trials 100000
```

| Cadence | CADENCE null 95th percentile | Published threshold | Nominal Monte Carlo p | Fixed-depth age draws above threshold |
|---|---:|---:|---:|---:|
| Obliquity | 0.572 | 0.56 | 0.0173 | 92.8% |
| Climatic precession | 0.570 | 0.57 | 0.0028 | 90.3% |

The paper reports 94% and 69% using both chronology and isotope-profile uncertainty. The larger precession exceedance fraction in the fixed-depth run shows why the profile ensemble matters. The [archive](https://doi.org/10.5281/zenodo.8135129) supplies the mean and marginal isotope uncertainty, the composite depths, and joint age draws. Its three files do not include the 100 correlated isotope profile realizations. If those profiles become available, pass them via `--profiles sampled-01.txt sampled-02.txt ...`. Supply whitespace-separated age in ka BP and δ¹⁸O in per mil on the ascending median-age 0.1-kyr grid. The script finds downward crossings of −0.02‰ per century from a centered 1-kyr slope, chooses the crossing closest to the nominal onset within ±5 kyr, and reports a missing crossing as an input error. This selection rule makes the independent workflow explicit. [Published timing and stochastic methods](https://doi.org/10.1038/s41561-023-01235-x)

## Testing glacial severity

The [glacial severity panel](../compare.html#glacial-severity) tests whether colder northern summers accompany deeper sea-level lows. For each full Hobart et al. termination, it selects the lowest central Spratt–Lisiecki long-stack sample from the 30 kyr before onset. It ranks the resulting six lows against the negative of mean daily June-solstice insolation at 65° N over the 5, 10 or 20 kyr ending at each low. Means use 1-kyr spacing and trapezoidal endpoint weights. A positive Spearman ρ means colder June-solstice days accompany deeper lows. The tilt-only control makes the orbit circular. The distance-only control holds tilt at 23.44° while allowing eccentricity and perihelion to vary.

| Window before low | Combined ρ | Tilt only ρ | Distance only ρ |
|---|---:|---:|---:|
| 5 kyr | +0.37 | +0.26 | +0.54 |
| 10 kyr | −0.54 | +0.26 | −0.31 |
| 20 kyr | −0.54 | +0.09 | −0.60 |

The selected lows are at 24, 138, 270, 342, 433 and 636 ka BP. For combined sunlight at 5 kyr, leaving out one event at a time moves ρ from −0.10 to +0.90. The sign reversal across averaging windows and the spread across omissions make the simple severity relationship unstable in this sample. The analysis uses reconstructed central ages and heights, which can carry shared proxy and chronology assumptions. The sea-level bands describe vertical uncertainty and do not account for age uncertainty. The correlations are descriptive. A follow-up can compare independently dated lows and integrate summer energy across the season to test the role of melt-season duration. [Sea-level stack](https://doi.org/10.1594/PANGAEA.979830) · [Termination ages](https://doi.org/10.1038/s41561-023-01235-x)

### Testing summer duration

The severity panel also integrates daily top-of-atmosphere energy from the March equinox to the September equinox using 720 equal solar-longitude steps. The Rust model weights each step by the actual time spent there under Kepler's area law. It calculates either total energy or the excess above a daily mean of 275 W/m², a fixed diagnostic threshold for this comparison. These energy measures describe incoming sunlight at 65° N. They do not simulate temperature, snow, or melt.

| Combined forcing | 5 kyr ρ | 10 kyr ρ | 20 kyr ρ |
|---|---:|---:|---:|
| June-solstice daily flux | +0.37 | −0.54 | −0.54 |
| March-to-September total energy | +0.26 | +0.26 | +0.26 |
| Summer energy above 275 W/m² | +0.49 | −0.43 | −0.43 |

The half-year total gives a weak positive match at all three windows, but in every window the leave-one-out range includes zero. At fixed eccentricity and tilt, moving perihelion has no effect on this total in the adopted Keplerian model. Higher flux when Earth is closer to the Sun cancels against less time spent there per degree of orbital motion. The thresholded measure retains sensitivity to perihelion timing and changes sign across windows. In this six-event sample, adding duration does not establish a stable severity ranking. [Background on integrated summer insolation](https://phuybers.sites.fas.harvard.edu/Doc/Huybers_Science2006.pdf)
