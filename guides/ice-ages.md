# Comparing cadences with ice ages

Start with [Ice ages and dating](../climate-lab.html) for a controlled orbital experiment and [climate questions](climate-questions.md) for the carbon cycle, scenarios for future glaciation and Younger Dryas age ranges.

The Last Glacial Maximum marks a period of extensive global ice, about 26.5 to 19 or 20 ka in Clark and colleagues' synthesis. The explorer uses the wider 26.5 to 19 ka range. This interval differs from an individual regional warming, a glacial termination and a marine isotope stage boundary. Choose one event definition before looking for alignments. [Clark et al. (2009)](https://pubs.usgs.gov/publication/70036965)

[Compare the maximum ice interval with perihelion and an isotope high](../deep-time.html?example=ice#deep-findings) or [combine precession, tilt, eccentricity and the marine stack](../deep-time.html?example=cycles#deep-findings). The [age-model comparison](deep-time.md#changing-the-chronology) holds the selected peaks fixed and recalculates the result on an untuned sedimentation chronology.

### Do other archives agree?

[Test two cave records against the orbit](../deep-time.html?example=caves#deep-findings). Between 26 and 582 ka, the three orbital conditions share one band of possible window end ages at a 5,000-year tolerance. A Chinese cave isotope high fits the orbit and a Nevada low fits it separately. Fitting both together requires **5,298 years** with neighboring sample ages. Using the reported Nevada dating bounds reduces that to **4,465 years**. These are regional isotope signals with radiometric age controls. They do not directly measure global ice volume.

[Compare all 32 ways to choose highs and lows](../deep-time.html?example=caves#deep-directions). One choice fits inside 5,000 years with sample brackets. Adding [the tuned marine record](../deep-time.html?example=archives#deep-directions) leaves zero of 64 choices within that limit. Read the [input definitions and timing checks](deep-time.md#cave-records) before interpreting a coincidence. The direct [glacial onset analysis](#like-for-like-termination-onsets) asks a different question.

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

Open [Climate comparison](../compare.html#inspect-climate). The orbital and sea-level records load together. Tap either plot or move the slider. At 21 ka BP the June-solstice daily mean at 65° N is 469.4 W/m². The sea-level stack gives −118.6 m with a 95% interval from −134.5 to −91.3 m. Change the latitude or season to recalculate sunlight at the same age. The orbit is interpolated to the age of the sea-level sample. The code follows the shorter arc across a wrap in longitude.

CADENCE reads the first 800 one-kyr rows of the nominal solution and converts J2000 ages to ka BP (1950) by subtracting 0.05 kyr. The J2000 row falls outside the plot. The Rust model calculates daily mean top-of-atmosphere irradiance at a fixed apparent solar longitude, using 1,361 W/m2 at 1 AU. The Earth-orbit perihelion longitude from La2004 is heliocentric, so the apparent solar longitude of perihelion differs by 180 degrees.

The sea-level plot uses the long stack from the CC BY 3.0 PANGAEA version 2 dataset, from 5 to 798 ka BP. The study scaled the reconstruction to 0 m at 5 ka. The shaded limits express vertical reconstruction uncertainty rather than age uncertainty. The comparison supports visual exploration. A lag test needs chronology and uncertainty for the individual proxy records. [La2004 data and documentation](https://ssp.imcce.fr/insola/earth/online/earth/La2004/index.html), [PANGAEA dataset](https://doi.org/10.1594/PANGAEA.979830), [Sea-level paper](https://doi.org/10.5194/cp-12-1079-2016)

## Orbital inclination at radiometrically anchored glacial benchmarks

The Orbital pole explorer pairs La2010a with two published age windows. At Tahiti, U-Th-dated corals bracket meltwater pulse 1A at 14.31 to 14.65 ka BP in the 2012 reconstruction. Local sea level rose by an estimated 12 to 22 m. La2010a inclination relative to the invariant plane spans 2.228 to 2.240 degrees across that age window. Later reef work argues that the Tahiti timing and magnitude merit revision. [Deschamps et al. (2012)](https://doi.org/10.1038/nature10902), [Blanchon et al. (2023)](https://pubmed.ncbi.nlm.nih.gov/38094270/)

Drysdale and colleagues dated the onset of Termination II to 141 +/- 2.5 ka BP by aligning a North Atlantic marine record to a U-Th-dated Corchia Cave speleothem chronology. La2010a inclination spans 2.366 to 2.469 degrees across the published window. This age depends on the proxy alignment as well as radiometric measurements. [Drysdale et al. (2009)](https://doi.org/10.1126/science.1170371)

The two windows constrain a sea-level pulse and the onset of a glacial termination, respectively. To test a shared orbital phase across glacial cycles, select the same event definition across terminations, propagate chronology uncertainty, and compare orbital inclination with other forcing metrics.

## Like-for-like termination onsets

Climate comparison includes the nine onset estimates in Hobart et al. (2023), Table 1. The default view uses six full glacial-to-interglacial terminations. A checkbox includes the three starred events. The age model uses North Atlantic ice-rafted debris tie points to radiometrically dated speleothem records, and the reported limits incorporate age-model and proxy-stack uncertainty. [Hobart et al. (2023)](https://doi.org/10.1038/s41561-023-01235-x)

[Test these dates against two orbital conditions](../deep-time.html?example=terminations#deep-onsets). With a maximum span of 5,000 years, a low in climatic precession and a high in tilt fit two published onset ranges and one central onset age. The [1,000-history test](deep-time.md#glacial-termination-onsets) varies the dates together and lets you explore a lead or delay.

At the six central onset ages, the nominal La2004 perihelion position falls approximately 32 to 128 degrees before the June solstice. The published onset interval for Termination II alone spans about 184 degrees of perihelion longitude. The comparison uses geometric longitude; it does not weight by eccentricity or reproduce the study's statistical orbital-phase analysis. A formal replication should use the joint chronology ensemble and the study's phase definition.

## Phase sensitivity and longer orbital beats

The same six full onset ages can be compared against La2004 geometric perihelion longitude, obliquity phase and 65-degree north June-solstice insolation, and against La2010a inclination in Orbital pole. The phase score is the normalized length of the vector sum of unit phase arrows. The 101 age-window scenarios move every event through the same relative position in its published range. They illustrate sensitivity to a common age assignment and provide no probability or significance estimate. Geometric perihelion longitude and the published climatic precession phase are different measures.

[Long Milankovitch beats](../compare.html#beats-title) starts with 2 million years. To see 8 million years, open **Orbital input**, download the [nominal past La2004 file](https://ssp.imcce.fr/insola/earth/online/earth/La2004/INSOLN.LA2004.BTL.ASC) and select it on your device. The browser reads up to 8,001 rows. Choose original values or half the rolling range. This second view shows local changes in amplitude and mixes multiple frequencies. The long-cycle axis uses thousands of years before J2000.

## Reproducing the published phase statistic

The independent phase-check script uses the nine Table 1 onset ages, La2004 eccentricity-weighted climatic precession and obliquity, and a phase that advances by half a turn between successive extrema. The separately plotted geometric perihelion angle still answers the seasonal alignment question.

The [Climate comparison page](../compare.html#termination-fit) shows the nominal scores and the published uncertainty comparison. The [individual events](../compare.html#termination-title) update with the selected six or nine onsets and show the effect of moving all onsets through their reported age windows.

| Events | CADENCE obliquity R | Published R | CADENCE precession R | Published R |
|---|---:|---:|---:|---:|
| All nine | 0.653 | 0.65 | 0.760 | 0.76 |
| Six full terminations | 0.615 | 0.61 | 0.827 | 0.83 |

Download the [Hobart et al. chronology](https://zenodo.org/records/14796413) and the [La2004 insolation file](https://ssp.imcce.fr/insola/earth/online/earth/La2004/index.html). Run the phase check from the repository root.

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

## Counting skipped peaks

[Open the experiment](../compare.html#skipped-peaks) · [Why might a peak be skipped?](climate-questions.md#q30)

Start with two different questions. Of the onsets we have, how many can fit near a summer maximum? Of the summer maxima we have, how many can fit near an onset? A broad window can put two peaks near one onset or two onsets near one peak. Count each item once on its own side. “No match” refers to this event list and rule. Ice can still melt during other intervals.

The table gives CADENCE calculations at 65° N over 0–650 ka BP with a maximum span of 5 kyr, all peak strengths, and the [Hobart et al. onset limits](https://doi.org/10.1038/s41561-023-01235-x). The default checks the nearest neighbor on each side.

| Choice | Onsets near peaks | Peaks near onsets |
| --- | ---: | ---: |
| June solstice, possible within reported ranges | 5 of 6 | 5 of 30 |
| Same sunlight, central dates only | 3 of 6 | 3 of 30 |
| Same sunlight, entire ranges must fit | 0 of 6 | 0 of 29 |
| June solstice, include three additional onsets, possible | 8 of 9 | 8 of 30 |
| Days above 275 W/m², possible | 6 of 6 | 6 of 30 |
| Brightest half-year, possible, four neighbors per side | 4 of 6 | 4 of 25 |
| 2017 table calculation, possible, four neighbors per side | 3 of 6 | 3 of 25 |

1. Read the [La2004 past solution](https://ssp.imcce.fr/insola/earth/online/earth/La2004/index.html). Sample *i* represents 1,000 × *i* − 50 years BP on the 1950 scale. Use a strict local maximum among one or four samples on each side. Give it the dates of the immediately adjacent samples as a bracket. That 2 kyr width describes sampling resolution. It is not a confidence interval. For the top half or quarter, round the number of retained peaks up and include all ties at the cutoff.
2. For a possible match, keep the intersection of each bracket with the study range. The shortest gap between it and the published onset interval must fit the allowed span. For central dates, use the peak sample and published point age. For complete ranges, both brackets must fall entirely in the study and their combined extent must fit. The last June peak at 649.95 ka BP loses eligibility because its older neighbor lies beyond 650 ka. The CSV keeps the clipped bracket for an edge peak. Its sample date can lie just outside the filter in the possible mode.
3. Separately replace each published onset range with a point from the [1,000 chronologies](https://zenodo.org/records/14796413), keeping the same draw across all selected onset depths. Count the histories with any match for each peak. For example, the 10.95 ka BP June maximum can match TI within the reported limits, while only 119 histories fit at fixed depth. These histories omit variation in picking the onset from the isotope profile. Read the [chronology method](deep-time.md#glacial-termination-onsets) before interpreting that difference.
4. Take the nearest whole-kyr [Spratt and Lisiecki sea-level sample](https://doi.org/10.1594/PANGAEA.979830) 10, 20 or 30 kyr before the peak sample. The reconstruction uses 5 ka as its zero. Compare medians across the matched and unmatched peaks. At 20 kyr the default groups give −93.03 m and −36.11 m. At 10 kyr the sample for TII could fall after melting started. The warning compares the sample age with the oldest published limit of each matched onset. This is a retrospective comparison. Sea level also depends on ocean temperature, and dating, proxy and shared orbital assumptions limit independence. The calculation does not propagate the sea-level uncertainty bands. [Reconstruction methods](https://doi.org/10.5194/cp-12-1079-2016)

### Two ways to calculate a caloric summer

A caloric summer measures the energy received during the brightest half of the year. At 65° N for these Earth orbits the bright days form one continuous season. March to September can be longer or shorter than half a year. The [five other sunlight measures](deep-time.md#summer-sunlight) answer different questions.

**Brightest half-year.** Take two dates half a year apart in elapsed time. Slide both later while the last day receives more energy than the first. The optimal endpoints have equal daily mean sunlight. The Rust model solves that equality around the March equinox, then integrates to the opposite mean anomaly using 720 Simpson intervals in solar longitude. Longer residence at larger distance cancels the inverse-square dependence inside the integral. It uses a 365.2422-day year and 1,361 W/m² at 1 AU. A separate test solves Kepler's equation at 32,768 equal time steps, sorts the daily fluxes and sums the brightest half.

**Historical table check.** [Tzedakis et al. (2017), Methods](https://www.whoi.edu/cms/files/tzedakis17nat_288684.pdf#page=8) used 1,368 W/m². The [authors’ analysis archive](https://github.com/mcrucifix/logistic_insol/tree/9a82cb9854b7aa242a0a14859b21cb74e8e7224f) identifies the older calculation. Its [historical sector indexing](https://github.com/mcrucifix/palinsol/blob/f76199243f07253b936427534acae54234359940/R/Insol.R#L91-L104) gives a different integral. Use 360 one-degree samples from 1° through 360°, weighted by the time spent at each longitude. Sort by daily sunlight to find how many whole sectors fit in half a year. Sum that many sectors starting at 1° in the original longitude order. The [2021 correction](https://github.com/mcrucifix/palinsol/commit/886e1903755eb46ffd3e6405470879a77419a54a) changed the indexing. The table setting exists to reproduce the older numbers. Choose **Brightest half-year** for the physical half-year integral.

**Reproduce the comparison.** After building the site, download the original [caloric CSV](https://raw.githubusercontent.com/mcrucifix/logistic_insol/9a82cb9854b7aa242a0a14859b21cb74e8e7224f/Data/caloric_peaks.csv) and [solstice CSV](https://raw.githubusercontent.com/mcrucifix/logistic_insol/9a82cb9854b7aa242a0a14859b21cb74e8e7224f/Data/solstice_peaks.csv) to the same directory without changing their bytes. The checker verifies both hashes. Give it the directory and optionally the [nominal La2004 file](https://ssp.imcce.fr/insola/earth/online/earth/La2004/INSOLN.LA2004.BTL.ASC) for the full 2.6 Myr check. The two paper CSVs stay outside the site.

~~~text
node scripts/check-caloric-peaks.mjs PATH_TO_TABLES
node scripts/check-caloric-peaks.mjs PATH_TO_TABLES PATH_TO_ORBIT/INSOLN.LA2004.BTL.ASC
~~~

The packaged series recovers 87 caloric and 94 solstice indices. For the full file the diagnostic recovers all 110 caloric and 122 solstice indices, within 10⁻⁹ GJ/m² and 10⁻⁹ W/m² respectively. **CADENCE infers two settings by comparing the tables.** A year of 365.25636 days reproduces the caloric values. Requiring a maximum over four neighbors per side reproduces both sets of peak indices. With one through six neighbors per side, the historical caloric calculation yields 190, 121, 113, 110, 110 and 110 peaks. These settings were fitted to the target and do not independently validate it.

With the same four-neighbor rule, the continuous calculation also gives 110 peaks, but only 61 occupy the same thousand-year samples. The index comparison uses the numerical ka labels in the authors’ tables against the J2000 grid. It cannot resolve the 50-year epoch difference. A different sample index may represent a small shift of the same broad maximum. This checks peak selection and values only. The paper modeled entries into interglacials, while the onsets used here mark North Atlantic isotope declines. The paper's classifications and fitted probabilities are outside this comparison. The two caloric calculations also stay separate from the original 15 severity choices and 36 timing choices.

## Testing glacial severity

The [glacial severity panel](../compare.html#glacial-severity) tests whether colder northern summers accompany deeper sea-level lows. For each full Hobart et al. termination, it selects the lowest central Spratt–Lisiecki long-stack sample from the 30 kyr before onset. It ranks the resulting six lows against the negative of mean daily June-solstice insolation at 65° N over the 5, 10 or 20 kyr ending at each low. Means use 1-kyr spacing and trapezoidal endpoint weights. A positive Spearman ρ means colder June-solstice days accompany deeper lows. The tilt-only control makes the orbit circular. The distance-only control holds tilt at 23.44° while allowing eccentricity and perihelion to vary.

| Window before low | Combined ρ | Tilt only ρ | Distance only ρ |
|---|---:|---:|---:|
| 5 kyr | +0.37 | +0.26 | +0.54 |
| 10 kyr | −0.54 | +0.26 | −0.31 |
| 20 kyr | −0.54 | +0.09 | −0.60 |

The selected lows are at 24, 138, 270, 342, 433 and 636 ka BP. For combined sunlight at 5 kyr, leaving out one event at a time moves ρ from −0.10 to +0.90. The sign reversal across averaging windows and the spread across omissions make the simple severity relationship unstable in this sample. The analysis uses reconstructed central ages and heights, which can carry shared proxy and chronology assumptions. The sea-level bands describe vertical uncertainty and do not account for age uncertainty. The correlations are descriptive. A follow-up can compare independently dated lows and integrate summer energy across the season to test the role of melt-season duration. [Sea-level stack](https://doi.org/10.1594/PANGAEA.979830) · [Termination ages](https://doi.org/10.1038/s41561-023-01235-x)

### Testing summer duration

The [five sunlight measures](deep-time.md#summer-sunlight) use one orbit and latitude. For a day averaging 300 W/m², the excess calculation uses 25 W/m². The full-energy calculation uses all 300 W/m² because the day qualifies. The duration counts the time over that threshold. All five describe incoming sunlight at 65° N. They do not simulate temperature, snow, or melt.

| Combined forcing | 5 kyr ρ | 10 kyr ρ | 20 kyr ρ |
|---|---:|---:|---:|
| June-solstice daily flux | +0.37 | −0.54 | −0.54 |
| March-to-September total energy | +0.26 | +0.26 | +0.26 |
| Energy in excess of 275 W/m² | +0.49 | −0.43 | −0.43 |
| Full energy on days above 275 W/m² | +0.20 | +0.26 | +0.09 |
| Duration above 275 W/m² | −0.20 | +0.31 | +0.77 |

The half-year total gives a weak positive match at all three windows, but in every window the leave-one-out range includes zero. At fixed eccentricity and tilt, moving perihelion has no effect on this total in the adopted Keplerian model. Higher flux when Earth is closer to the Sun cancels against less time spent there per degree of orbital motion. The excess energy and duration measures both change sign across windows. In this six-event sample, adding duration does not establish a stable severity ranking. [Background on integrated summer insolation](https://phuybers.sites.fas.harvard.edu/Doc/Huybers_Science2006.pdf)

### Testing 15 choices

Open the [grid of 15 scores](../compare.html#severity-trials) and select **0.77**. The strongest absolute correlation pairs deeper sea-level lows with fewer bright days over the preceding 20,000 years. Omitting one low at a time yields 0.60 to 0.90. Reducing that window to 5,000 years gives −0.20. Which comparison would you have chosen before seeing the table?

Keep the dates and sunlight fixed and assign the six sea-level depths to those dates in every possible order. For each of the 720 assignments including the original, the same rearrangement applies to all five sunlight measures and all three averaging windows. Both signs count. The calculations compare unrounded magnitudes and include ties.

- **Choose duration and 20 kyr in advance.** 74 of 720 assignments (10.3%) reach a correlation at least as strong.
- **Choose the strongest of all 15.** 438 of 720 assignments (60.8%) reach that magnitude somewhere in the grid.

The second count addresses the choice of measure and averaging window. The tilt-only and distance-only controls stay outside the search. Permuting depths assumes the values can be exchanged across time. It cannot preserve a trend, serial dependence or changing ice-sheet dynamics. The check also fixes the six lows and their dates despite reconstruction and age uncertainty. It illustrates how much choice can matter in a small sample.

**Download the 15 comparisons (CSV)** saves one row per measure, averaging window and following termination. It includes the selected sea-level estimate and interval, mean sunlight, units, correlation, range from dropping one low and both assignment counts. The orbit column identifies packaged or local input. Keep the original ASC file separately when using a local orbit.
