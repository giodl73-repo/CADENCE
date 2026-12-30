# Deep-time overlaps

[Deep Time Overlaps](../deep-time.html) asks when a set of ages can fit in one window. Start with [the last glacial maximum](../deep-time.html?example=ice#deep-findings) or [build your own selection](../sources/ages.html). The [calendar finder](../overlap.html) handles civil dates separately.

## A first comparison

1. Open [the age picker](../sources/ages.html?example=ice#comparison). The example selects an interval of near-maximum ice extent, a high in a marine isotope record and a modeled passage of perihelion across the December solstice.
2. Choose **Open in Deep Time Overlaps**. The chart runs from **older on the left** to **younger on the right**. The gold line marks the inspected end of a matching window. **Zoom to match** changes the display only. When several bands qualify, **Older band** and **Newer band** move the inspection through them. Expand **Selected source records** to see the original ages, dating methods and available credits.
3. Choose **Use smallest span**. Then subtract 0.000001 Myr from the span and check the result. Switch the rule to **Guaranteed** and try the new minimum.
4. Try [other combinations](../sources/ages.html). Search for an age such as 2.7 Ma. The filter checks whether a particular source range contains the age. It leaves your selections and search bounds intact.

**Ma** means millions of years ago. **ka** means thousands of years ago. **Myr** measures elapsed time. For a 3,000-year tolerance, enter `0.003` Myr. The calculation uses whole years, so 0.019001 and 0.019002 Ma remain distinct. This is the arithmetic resolution. The underlying chronologies can be uncertain by thousands of years or more.

### Why the minimum changes

| Input | Bounds used in this example | What the bounds describe |
|---|---|---|
| [Last Glacial Maximum](https://pubs.usgs.gov/publication/70036965) | 26.5 to 19 ka | An outer range for near-maximum ice extent. The synthesis places the younger end around 19–20 ka. |
| [LR04 isotope stack](https://doi.pangaea.de/10.1594/PANGAEA.701576) | 19 to 17 ka BP | Samples on either side of a local high of 5.02‰ at 18 ka BP. |
| [La2004 orbit](https://ssp.imcce.fr/insola/earth/online/earth/La2004/index.html) | 22.95 to 21.95 ka BP | Adjacent samples bracket perihelion at the December solstice. The orbit uses the time conversion below. |

With **Possible**, each series can contribute any age in its range. The nearest endpoints of the perihelion and isotope brackets are 21.95 and 19 ka. The ice interval includes 19 ka. That gives a minimum of **2,950 years**. At 2,949 years there is no match.

With **Guaranteed**, the full bounds of one contributing record in each series must fit. The oldest bound is 26.5 ka and the youngest is 17 ka, so the minimum is **9,500 years**. This rule describes the supplied intervals. An episode’s duration, a sampled bracket and a dating uncertainty have different scientific meanings. For the ice interval, requiring its entire duration answers a stronger question than asking about any one time during maximum extent.

The search considers all series together. Pairwise coincidences can involve different dates. A reported end age has a supporting record at that end. The smallest span is found by narrowing the range of possible whole-year widths until one width separates a match from no match. If one series is absent inside the search bounds, increasing the tolerance cannot recover that event. Possible matching can use the part of a range inside the bounds. Guaranteed matching requires the complete range. The evidence panel preserves original bounds when the search clips a record.

## Orbital features

The [orbital and isotope file](../data/orbital-ages.json) contains 1,805 selected features across 24 series. Its two-million-year input comes from [Climate records](../climate-records.html) and its [source files](../sources/?q=climate-records.json). Regenerate it offline with `python scripts/refresh-orbital-ages.py` after refreshing the climate file. The build checks the new file against the parent.

- **Time origin.** [IMCCE](https://ssp.imcce.fr/insola/earth/online/earth/online/help.html) uses J2000.0. [LR04 at NOAA](https://www.ncei.noaa.gov/access/paleo-search/study/5847) places zero BP at 1950 CE. For these geological brackets subtract 50 years from a positive age before J2000. For example, 22 kyr before J2000 becomes 21.95 ka BP. The comparison retains the published ages of broad historical and geological episodes as reported. Check the original clock before interpreting a close match.
- **Season crossings.** Use Earth’s heliocentric longitude of perihelion from the moving equinox. Add 180° for the Sun’s apparent longitude at perihelion. The March equinox, June solstice, September equinox and December solstice therefore correspond to Earth perihelion longitudes of 180°, 270°, 0° and 90°. Follow the shorter arc between neighboring one-kyr samples. An exact sample on the younger endpoint counts once. Drop brackets outside 0–2 Ma BP. Two steps, 1,126–1,127 and 1,681–1,682 kyr before J2000, change by at least 90°. We omit those steps because the orientation is poorly resolved near a circular orbit. This selection cannot establish the exact time of a passage. [La2004 solution](https://www.aanda.org/articles/aa/pdf/2004/46/aa1335.pdf)
- **Orbital extrema.** Find highs and lows of obliquity, eccentricity and [climatic precession](climate-records.md#q141), using e sin ϖ with the Earth convention. Compare the sampled value with its neighbors on either side. The sign and magnitude of the climatic precession parameter also depend on the orbit’s shape. A maximum can occur at a different time from a season crossing.
- **Isotope features.** Compare each LR04 value with all samples within 10 kyr on either side. Require a full neighborhood and a unique high or low. Adjacent equal values form one plateau. A tie at a separate peak disqualifies both. Use the samples immediately outside the chosen feature as its bounds, as for the orbital extrema. These brackets describe sample spacing. They have no assigned statistical confidence level. Benthic δ¹⁸O reflects both deep-water temperature and ice volume. [LR04 authors’ archive](https://www.lorraine-lisiecki.com/stack.html) · [Chronology and data definitions](climate-records.md#q148)

### How many matches recur?

[Try three orbital conditions and an isotope high](../deep-time.html?example=cycles#deep-findings). Over the last 800 ka this example selects local highs of climatic precession and eccentricity, local lows of obliquity, and LR04 highs. All three orbital conditions come from the same solution. The [LR04 age model](https://www.ncei.noaa.gov/access/paleo-search/study/5847) also uses orbital tuning. Treat this as a test of timing and selection effects. An independent test needs another chronology.

| Maximum span | LR04 highs with a possible four-way match |
|---|---|
| 2,500 years | 0 of 19 |
| 5,000 years | 1 of 19 |
| 10,000 years | 1 of 19 |
| [15,000 years](../deep-time.html?example=cycles&width=0.015#deep-findings) | 4 of 19 |
| [20,000 years](../deep-time.html?example=cycles&width=0.02#deep-findings) | 6 of 19 |

At 5,000 years the LR04 high is at 109 ka BP. Its 108–110 ka bracket can reach the other records in a 4,950-year window. The full bounds require 8,950 years. A local isotope high need not mark the peak of a glacial cycle. The chosen extrema, the 10 kyr neighborhood, the time span and the allowable lag all affect the result.

The table in the explorer counts each eligible record once per column if it participates in at least one complete window. A broad interval can match several records in another series. With Galactic models any single variant can qualify a record, provided all conditions fit within that variant. Select a column heading to test that span. Change the period or rule to inspect different assumptions.

## Removing one condition

When you select three or more series, open **What changes if I remove one condition?** Choose the series whose records you want to count. The comparison keeps that target and removes one other condition per row. For each row it reports the target records that have at least one joint match and the shortest span anywhere in that search. Expand the additional records to see names and ages. **Try without** runs that smaller search. The original settings are available through **Link to this test** or a saved comparison bundle.

For example, [keep the six full glacial onsets](../deep-time.html?example=caloric&hold=terminationFull#deep-omissions) and allow 5 kyr. The first row uses three conditions from the same La2004 orbit. All three pass for the TII and TIV onset ranges.

| Condition left out | Onsets matched | Additional onsets | Smallest possible span |
| --- | ---: | --- | ---: |
| None | 2 of 6 | — | 1,850 yr |
| Brightest half-year high | 2 of 6 | — | 1,850 yr |
| Climatic precession low | 3 of 6 | TIII | 1,750 yr |
| Obliquity high | 4 of 6 | TI, TIII | 850 yr |

The same check can help explain a negative result. [Use Nevada cave features as the target](../deep-time.html?example=archives&hold=dh2Low#deep-omissions) alongside three orbital conditions, a marine record and a Chinese cave record. The six series need 5,400 years. Leaving out the Chinese cave series reduces the minimum to 4,950 years and admits one Nevada record. Report the original negative result together with this sensitivity test. The change gives no grounds to reject a measurement.

The comparison holds the target's eligible rows, dates, span and range rule fixed. Removing a requirement can only keep or increase this set of matched records. Several records may share a window, and several partner windows can count toward one record. The minimum span may come from a different record. A criterion can narrow the timing without changing the count. The results measure dependence on the selection. They do not assign causes or measure independent evidence.

For Galactic comparisons, a target must have fixed input records. Within a match all remaining modeled conditions use one common variant. A fixed record counts at most once across the 27 variants. Replays retain the saved scenario inputs. To inspect the CSV, use the series order in the saved search, starting at one. The blank omission is the complete search. Added record numbers use the target's original order **after** the age filter, starting at one and separated by vertical bars. A blank minimum indicates that no span inside the age filter can work. Save the [input bundle](#save-and-replay) alongside the CSV, especially for local series.

## Summer sunlight

To count both matched and skipped peaks, [compare summer peaks with glacial onsets](../compare.html#skipped-peaks). The [caloric summer check](ice-ages.md#two-ways-to-calculate-a-caloric-summer) compares the brightest half-year with a historical calculation.

[Compare the six full terminations with peaks in June sunlight](../deep-time.html?example=sunlight#deep-onsets). Try **Compare the onsets with** to change the measure while keeping the dates, matching rule and span. [Climate comparison](../compare.html#summer-measures) gives all six values at any selected sea-level age. At 21 ka BP the estimates at 65° N are as follows.

| Quantity | What counts | At 21 ka BP | Highs / lows in 2 Myr |
|---|---|---:|---:|
| [June solstice](../deep-time.html?example=sunlight&metric=juneFlux#deep-onsets) | Mean sunlight over the solstice day | 469.4 W/m² | 94 / 94 |
| [March to September](../deep-time.html?example=sunlight&metric=summerTotal#deep-onsets) | Full energy from equinox to equinox | 5,765.9 MJ/m² | 49 / 48 |
| [Excess energy](../deep-time.html?example=sunlight&metric=summerExcess#deep-onsets) | Only the part above 275 W/m² from equinox to equinox | 1,508.2 MJ/m² | 89 / 89 |
| [Full energy on bright days](../deep-time.html?example=sunlight&metric=brightEnergy#deep-onsets) | Full energy wherever daily flux exceeds 275 W/m² over the year | 4,896.4 MJ/m² | 78 / 78 |
| [Duration](../deep-time.html?example=sunlight&metric=brightDays#deep-onsets) | Time above 275 W/m², including parts of a day | 142.6 days | 97 / 96 |
| [Caloric summer](../deep-time.html?example=sunlight&metric=caloricSummer#deep-onsets) | Energy over the brightest half of the year | 5.702 GJ/m² | 87 / 87 |

**Does a third condition help?** Start with [climatic precession low, tilt high and six glacial onsets](../deep-time.html?example=terminations#deep-onsets). Then [require a peak in caloric summer energy too](../deep-time.html?example=caloric#deep-onsets). Within 5 kyr, the same two published ranges fit in both searches, TII and TIV. Their fixed-depth age histories fit 495 and 958 times out of 1,000 respectively. The shortest possible joint span stays at 1,850 years. The added condition uses the same orbit and leaves these particular matches unchanged. Try removing tilt, changing the span or including partial events. The caloric measure is available for custom searches and remains outside the original [36 timing choices](#testing-36-choices).

For a day with 300 W/m², the two energy thresholds count 25 and 300 W/m² respectively before multiplication by elapsed time. The full-energy measure is a continuous version of the daily sum in [Huybers (2006)](https://doi.org/10.1126/science.1125249). The [paper, equation on page 3](https://phuybers.sites.fas.harvard.edu/Doc/Huybers_Science2006.pdf#page=3) uses a day-by-day calculation. The threshold is a diagnostic choice. Actual melting also depends on surface reflectivity, air temperature, snowfall and heat transfer.

The [Rust model](../model.rs) uses [La2004](https://ssp.imcce.fr/insola/earth/online/earth/La2004/index.html), 1,361 W/m² at 1 AU, a 365.2422-day year and Kepler's area law. The equinox-to-equinox calculation uses 720 equally spaced solar longitudes with midpoint weights. The full-year calculation uses 720 half-degree steps. Where daily mean flux crosses 275 W/m², it locates the crossing by bisection and integrates the qualifying fraction with Simpson's rule. The catalog uses neighboring 1 kyr samples as brackets for each peak or trough. The graph readout interpolates the orbital elements to the selected age. Both use top-of-atmosphere sunlight.

### Does the definition change the result?

Use 0–650 ka BP and a maximum span of 5,000 years. Each row compares one kind of sunlight high with the six full glacial onsets. Each [scan](#testing-the-lag-search) uses the same 6,000 estimates from 1,000 histories and the same 485,293 usable rotations.

| High | Published ranges that fit | Central dates that fit | Fits at zero lag | Best offset of the onset | Fits there | Rotations doing as well after all 21 offsets |
|---|---:|---:|---:|---|---:|---:|
| June solstice | 5 | 3 | 3,597 | 5 kyr earlier | 5,967 | 13.03% |
| March to September | 3 | 3 | 2,872 | 8 kyr earlier | 3,900 | 14.15% |
| Excess energy | 5 | 4 | 3,319 | 5 kyr earlier | 5,981 | 2.98% |
| Full energy on bright days | 3 | 3 | 2,833 | 3 kyr earlier | 4,630 | 23.00% |
| Duration | 6 | 3 | 3,173 | 5 kyr later | 5,985 | 8.50% |

The direction reverses for duration. Nearer the Sun, Earth receives more flux but moves faster and spends less time at each orbital longitude. A high count can also reflect frequent peaks and a wide matching tolerance. For instance, 5,967 fits for June sunlight look nearly perfect, yet about 13% of alternative timings reach that many after searching the offsets. Each row accounts for the 21 offsets for that measure only. These are related calculations from one orbit. [Sea-level severity](ice-ages.md#testing-15-choices) asks a separate question about how much ice accumulated.

## Glacial termination onsets

[Try the six full onsets](../deep-time.html?example=terminations#deep-onsets) or [include all nine](../deep-time.html?example=terminations&onsets=all#deep-onsets). These dates describe the start of rapid ice loss. They come from a rate-of-change threshold in a North Atlantic oxygen-isotope stack. [Hobart et al. (2023), Table 1](https://doi.org/10.1038/s41561-023-01235-x)

### Would the same events still match on another chronology?

Start with 0–650 ka BP and a maximum span of 5,000 years. Look for a low in climatic precession and a high in axial tilt together with each onset. These are sampled extrema in La2004. The low uses Earth's heliocentric longitude of perihelion. This orientation favors a brighter northern summer. [Definitions of the orbital features](#orbital-features)

| Treatment of the dates | Result for the six full terminations |
|---|---|
| Allow any age in each published 95% range and each orbital bracket | Two fit, TII and TIV. |
| Use the published central onset ages and keep the orbital brackets | Only TIV fits. |
| Require a span that contains every age in all three ranges | None fits. The shortest span is 10,450 years. |
| Use 1,000 alternative chronologies at fixed depths and allow the orbital brackets | TII fits in 495 histories and TIV in 958. The other four fit in zero. |

**How can 979 of 1,000 histories have a match?** Each history supplies six ages. In 21 histories neither event fits, in 505 one fits, and in 474 both fit. No history fits more than two of the six. Including the three starred events adds a third possible match, TVIIa* in 384 histories. The six full terminations also appear in the nine-event set. Use one set at a time.

The latest joint window here ends at 125.95 ka BP. That is a feasible end of a three-event window, distinct from the central TII age of 133 ka BP. The [phase check](ice-ages.md#reproducing-the-published-phase-statistic) asks whether ages cluster at *any* phase. This search requires two specific orbital extrema to be nearby.

### Earlier or later?

Expand **What if glacial changes begin earlier or later?** and move the slider. It tests 21 offsets in 1,000-year steps. A negative value means the onset comes earlier in time than the other conditions. A positive value means it follows them. To test a 5,000-year delay, CADENCE looks for the other conditions at the onset's age **plus** 5,000 years BP. Older dates have larger BP values.

The same estimate must stay in the age filter at every offset to enter the scan. The zero shown in the scan can therefore differ from the full unshifted count near the filter edges. For the six full events here, all 6,000 estimates qualify. With no shift, 1,453 fit. The largest count is 3,829 when onsets precede the selected conditions by 5,000 years. Only 44 fit when the onsets follow by 5,000 years. The estimates come from six events sharing one chronology in each history. They do not supply 6,000 independent observations. Choosing the best of 21 offsets rewards chance alignments. These counts alone cannot establish a physical response time.

### Testing the lag search

The [timing check](../deep-time.html?example=terminations#deep-lags) asks how often a different placement of the same onset histories would produce at least as many fits. **Zero lag only** compares every rotation at zero lag with the observed zero-lag count. **Best of 21 offsets** lets every rotation search for its best offset and compares that maximum with the original maximum. The two rows use different targets.

1. Keep only the estimates that stay in the search throughout the ±10 kyr scan. Hold all other records fixed. The check runs inside the 0–654 ka coverage of the [North Atlantic isotope table](https://zenodo.org/records/14796413).
2. Treat the selected interval as a circle of whole years, endpoints included. Shift all eligible estimates together by each possible number of years. Include the original placement. The spacing is preserved around the circle.
3. For each onset, take the spread from the youngest to oldest eligible estimate and extend it by 10 kyr at both ends. Discard any rotation that splits such a spread at the join. This keeps the same estimates available for every offset.
4. Count each fitted estimate once, even if several windows can contain it. At each retained rotation, evaluate all 21 offsets together. Ties count as doing at least as well.

For the **six full events** with a 5,000-year span, 485,293 of 650,001 rotations qualify. At zero lag, 89,654 (18.47%) reach the observed 1,453 fits. With the full offset search, 2,321 (0.48%) reach 3,829. Changing the settings gives these results for the precession low and tilt high.

| Span and rule | Six full events, best offset | Rotations doing as well | All nine, best offset | Rotations doing as well |
|---|---|---:|---|---:|
| 2,500 years, possible | 6 kyr earlier | 1.04% | 7 kyr earlier | 9.98% |
| 5,000 years, possible | 5 kyr earlier | 0.48% | 5 kyr earlier | 1.01% |
| 10,000 years, possible | 5 kyr earlier | 1.04% | 5 kyr earlier | 1.25% |
| 5,000 years, complete orbital brackets | 7 kyr earlier | 1.49% | 6 kyr earlier | 8.21% |

The nine-event set has 391,932 usable rotations because three more age spreads must stay together. These fractions describe this circular timing experiment. Nearby rotations share dates. Uneven record coverage and shared chronology assumptions can affect the results. The calculation repeats the offset search while holding the event set, bounds, span, rule and choice of orbital features fixed. It cannot correct for all the other choices a reader might try. Use a fresh record to test any hypothesis chosen after looking at these results.

### Testing 36 choices

[Rank 36 conditions for six full onsets](../deep-time.html?example=terminations#deep-trials) or [include all nine](../deep-time.html?example=terminations&onsets=all#deep-trials). Use **Zero lag only** for a search at the recorded times or **Best of 21 offsets** for a search allowing earlier or later onsets. Select a row to open the timing chart at that offset. The individual counts beneath the slider show which events supply the fits. If several offsets tie, the link opens the one closest to zero, preferring the earlier onset when equally distant.

The fixed comparison list consists of all 26 nonempty combinations of climatic precession, obliquity and eccentricity, each high, low or omitted. It adds the individual highs and lows of the five [sunlight measures](#summer-sunlight). This gives 36 choices and, in the offset search, 756 combinations of conditions and timing. It excludes proxy directions, additional latitudes, alternatives for the peak definition and other age models.

| Onsets and timing | Fits with low precession and high tilt | Rotations doing as well for this choice | Rotations finding as rare a rank among any of 36 |
|---|---:|---:|---:|
| Six, zero lag | 1,453 / 6,000 | 18.47% | 96.30% |
| Six, best offset (5 kyr earlier) | 3,829 / 6,000 | 0.48% | 7.33% |
| Nine, best offset (5 kyr earlier) | 4,656 / 9,000 | 1.01% | 17.64% |

With the six full onsets, TI, TII, TIV and TVII contribute 1,000, 922, 960 and 947 fits at that offset. TIII and TV contribute none. The share of usable rotations reaching at least as rare a rank among all choices rises from 7.33% to 17.06% when the span narrows to 2,500 years. It reaches 10.28% for a 10,000-year span.

**The highest rank changes.** At the original 5,000-year span the six-event search ranks a low in full energy on bright days first. The onsets would be 10 kyr later, at the very edge of the scan. Of 485,293 rotations, 14,614 (3.01%) reach this rank across all choices. Including the three starred onsets changes the fraction for that same measure to 96.56%. Low precession with high tilt then comes first. The subsets overlap, and an edge maximum leaves offsets outside the scan unexplored.

**How the ranking works.** Use the same [eligible timing rotations](#testing-the-lag-search) for every choice. Each rotation gets the number of fits at zero lag or the maximum across its own 21 offsets. For each choice, count how many usable rotations tie or exceed each score. A smaller count means a rarer score for that choice. Now take each rotation’s smallest count across the 36 choices. The final column counts how often that minimum is at least as rare as the selected result. This puts conditions with different peak frequencies on a common rank scale.

This comparison borrows the idea of a single-step minimum-rank adjustment from [Ge, Dudoit and Speed, section 3.1](https://genomics.princeton.edu/storeylab/papers/Ge_etal_Test_2003.pdf#page=14). The numbers are descriptive fractions under a circular timing model. They do not establish a formal error rate for glacial history. The onset set, interval, maximum span and matching rule stay fixed within one table. Choosing among those settings after seeing their results adds further selection.

**Reproduce the table.** The 36-choice calculation runs in a browser worker when you open it. Download its CSV for all 36 conditions, both timing modes, tied offsets, counts, settings, snapshot and links. Live rankings require the other series in the current catalog. A single-comparison replay bundle stores only its selected inputs. To independently verify an exported CSV with the corresponding repository data and NumPy, run the following check. It marks all eligible window starts, counts matches by circular correlation and derives tied ranks by sorting.

```console
python scripts/check-glacial-choices.py path/to/cadence-glacial-choices.csv
```

### How to reproduce the 1,000 histories

The [published study](https://doi.org/10.1038/s41561-023-01235-x) uses a benthic δ¹⁸O decline threshold of −0.02‰ per century. It links North Atlantic ice-rafted debris to abrupt Asian monsoon changes dated in caves. The stack also uses an initial LR04 alignment. Treat comparisons with those records as potentially dependent. CADENCE uses the convention that BP refers to 1950 CE.

1. Start with the [nine central ages and reported limits](../termination-ages.js) from Table 1 and the [Hobart archive, version 3](https://zenodo.org/records/14796413). The archive and article carry [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). CADENCE converts units and derives alternative dates by interpolation.
2. For each of 337 U1308 depths, take the median of 1,000 ages. Interpolate the depth corresponding to each central onset on that median curve.
3. Read each original column as a complete age history. At the same fixed depths, interpolate all ages within that column. Round to whole years only for interval matching. The joint order and spacing within each history matter.
4. For every onset, replace its published range with this point and apply the same search against the other series. A point outside the age filter is excluded. The point still has to meet the selected rule for all other records. The panel needs one onset series and at least one other dated series. It is unavailable with Galactic model variants.

Use **Download 1,000 histories (CSV)** for the unshifted dates, fit flags and eligible counts by original model column. Use **Download the 21 offsets (CSV)** for the offset counts, the two rotation comparisons and the series identifiers. Save a [research bundle](#save-and-replay) to replay the search and its entire lag scan. To regenerate the two series locally, download the four original text files from version 3 to one directory and run the following command. Omitting the directory fetches those files and checks their hashes.

```console
python scripts/glacial_ages.py --directory path/to/zenodo-directory
```

The two isotope tables in version 3 agree in their 6,541 values and uncertainties. The untuned table has 6,428 finite ages and 113 missing ages. The largest absolute change at the same sample is about 10.78 kyr. Only the age-sample matrix and its depth column supply the 1,000 histories. This calculation keeps onset identification fixed. The paper also varies 100 isotope profiles. Those paired profiles are absent from the archive, so the history counts describe only one part of dating uncertainty. [Phase replication and its limits](ice-ages.md#reproducing-the-published-phase-statistic)

## Cave records

Can one window contain three orbital features and two regional climate signals? [Try the two caves](../deep-time.html?example=caves#deep-findings). Start with a **5,000-year limit** between 26 and 582 ka BP. The search uses a high of climatic precession, a low of obliquity and a high of eccentricity, as in the marine example. It adds a high in Chinese cave δ¹⁸O and a low in Nevada δ¹⁸O. These directions are choices for a timing experiment. The isotope signals have different regional controls and neither identifies a global ice maximum.

| Series required in one window | Minimum possible span | Fits within 5,000 years? |
|---|---:|---|
| The three orbital conditions | 2,000 years | Yes |
| Orbit and Chinese cave high | 2,450 years | Yes |
| Orbit and Nevada low | 4,848 years | Yes |
| Orbit and both caves | 5,298 years | No |
| Orbit and both caves using [Nevada 2σ ages](../deep-time.html?example=caves&dh2=bounds#deep-findings) | 4,465 years | Yes |

The orbit alone has just **one band of matching end ages** at this tolerance. Separate cave matches can use different parts of it. The Chinese high has a sample bracket at 115.4–115.6 ka BP. The nearest edge of the Nevada low’s sample bracket is 110.102 ka BP. The gap is 5,298 years. Choose **Use smallest span** and **Zoom to match** to inspect both edges.

Switch to the Nevada sample’s reported age of 109,998 ± 937 years BP. The older bound becomes 110,935 years BP, narrowing the gap to 4,465 years. Under **Guaranteed**, widening the age bounds makes the test harder. The required span increases from 7,056 to 7,889 years. The switch changes the interval around each Nevada measurement. It keeps the chosen samples fixed.

### Add a marine record

The [six-series comparison](../deep-time.html?example=archives#deep-findings) adds the same LR04 highs used earlier. Within this common age range only 12 LR04 highs are eligible. The China and Nevada examples contribute 23 highs and 14 lows respectively. Exactly one feature in each archive fits with the orbit on its own. Requiring every archive in one window gives the following result.

| Marine ages and Nevada bounds | Minimum possible | Minimum guaranteed |
|---|---:|---:|
| [Tuned and sample spacing](../deep-time.html?example=archives#deep-findings) | 5,400 yr | 8,950 yr |
| [Tuned and reported 2σ](../deep-time.html?example=archives&dh2=bounds#deep-findings) | 5,400 yr | 8,950 yr |
| [Sedimentation and sample spacing](../deep-time.html?example=archives&chronology=untuned#deep-findings) | 5,298 yr | 7,056 yr |
| [Sedimentation and reported 2σ](../deep-time.html?example=archives&chronology=untuned&dh2=bounds#deep-findings) | 4,465 yr | 7,889 yr |

Under tuned marine ages the older edge of the LR04 bracket is 110 ka. This forces a 5,400-year gap from the China bracket even when the Nevada age is flexible. Under sedimentation ages the marine bracket moves to 111.98–114.05 ka. The two caves now set the minimum. Only one of these four choices produces a possible six-way match within 5,000 years. No choice fits the complete bounds. The chronology and bounds were explored together, so the most favorable result needs testing on other evidence.

### Which measurements enter the cave comparison?

The records come from different deposits with their own radiometric age controls. They offer a comparison outside the LR04 stack. Sample ages between controls still depend on age models. A shared climatic response could also correlate these series. Treat the number of archives as a description of the inputs.

- **China.** [Cheng et al. (2016)](https://doi.org/10.1038/nature18591) combine uranium–thorium dated stalagmites from four caves. We use the [archived carbonate δ¹⁸O composite](https://www.ncei.noaa.gov/pub/data/paleo/speleothem/asia/china/cheng2016composite-noaa.txt) in ‰ VPDB. It preserves the authors’ 1.6‰ adjustment of Dongge and Hulu and the D8 replacement between 217.2 and 225.3 ka. Their separate detrended series incorporates insolation and is excluded. Convert the age column from calendar ka BP to years. The 8,353 rows span −17 to 641,300 years BP. At each of 6,111 distinct ages take the arithmetic mean before selecting extrema. This yields 26 highs and 26 lows. Replacing the mean with the median keeps all highs, shifts the low at 128.0 to 128.1 ka and adds one low at 331.3 ka. [NOAA study 20450](https://www.ncei.noaa.gov/access/paleo-search/study/20450) · [Dataset DOI](https://doi.org/10.25921/xv05-8s73)
- **Nevada.** [Wendt et al. (2025)](https://doi.org/10.1038/s41467-025-64963-1) extend [Moseley et al. (2016)](https://doi.org/10.1126/science.aad4132) with a U-series age model for Devils Hole 2. Use the [archived δ¹⁸O in ‰ VPDB](https://www.ncei.noaa.gov/pub/data/paleo/speleothem/northamerica/usa/nevada/wendt2025/wendt2025-dh2-isot.txt) from 26 to 582 ka, following the study’s spectral interval. This avoids the youngest section with poor age control and the long hiatus around 580–665 ka. The archive uses calendar years before 1950. Within the interval, exclude 38 missing oxygen values. Retain 2,738 measurements from core D and 81 from core P, which fills gaps in D. They span 27,041–580,749 years BP. P contributes to peak selection. Its high at 234,166 years BP lacks a reported age error and is omitted from both paired sets. All 14 retained highs and 14 lows come from D. [NOAA study 43945](https://www.ncei.noaa.gov/access/paleo-search/study/43945) · [Dataset DOI](https://doi.org/10.25921/gf1r-ht06)

For each series, take unique extrema over a complete ±10,000-year neighborhood on its own sample grid, before applying the explorer’s search bounds. Skip edges without full coverage. Bracket each extreme with the two adjacent distinct measured ages. No interpolation or smoothing is added. Input gaps within the selected records are at most 1,300 years in China and 1,126 in Nevada. Narrow sample brackets can exaggerate the appearance of precise dating. The Nevada switch uses only the center’s reported age error. It does not propagate uncertainties through peak selection or draw a joint chronology. Ages in the user interface are divided by one million to express Ma BP.

**Regional interpretation.** The China series reflects Asian monsoon variation. Nevada δ¹⁸O is sensitive to regional temperature and moisture transport. The age difference between the original deep Devils Hole record and shallower Devils Hole 2 has competing explanations, including [uranium transport in intermittently exposed calcite](https://doi.org/10.1002/rcm.9926). The results here refer to the published D/P chronology only. A local high or low is a feature of the measured ratio. It carries no automatic interpretation as an ice-age onset or termination.

## Choosing highs and lows

[Open the 32 choices](../deep-time.html?example=caves#deep-directions). Select one high or low for each of five series. With sample brackets, one of the 32 choices fits within 5,000 years. The shortest span is **1,000 years**, ending at 311.95 ka BP. It combines low climatic precession, low tilt, high eccentricity, low Chinese δ¹⁸O and high Nevada δ¹⁸O. That combination came from searching across alternatives.

At the shortest span, move the high and low series for one archive by the same number of years. Repeat the search over all choices after each move. With the Nevada data shifted, **97,410 of 545,755** usable shifts (17.8%) allow a fit just as tight. With China shifted instead, **65,616 of 533,981** (12.3%) do. These descriptive fractions depend on the archive moved. The test keeps all other dates, including all orbital relationships, fixed.

The number of matching combinations depends on the tolerance. The same [two-cave inputs](../deep-time.html?example=caves#deep-directions) allow 1 of 32 choices at 2,500 years, 1 at 5,000, 17 at 10,000 and all 32 at 15,000. Using [Nevada 2σ](../deep-time.html?example=caves&dh2=bounds#deep-directions) gives 2 at 5,000 years. Adding the [tuned marine stack](../deep-time.html?example=archives#deep-directions) gives **zero of 64** at 5,000. A third archive can remove an apparent match.

To reproduce the search, choose exactly one high or low from each variable of interest. The [age picker](../sources/ages.html?example=caves#comparison) offers precession, tilt, eccentricity, LR04, China and Nevada. Choose one version per archive. The live **Compare all** table lists each combination by its minimum span and gives the most recent qualifying end at that span. **Open** keeps your current tolerance. **Use smallest span** inspects the tightest result for that row. The CSV preserves the results, settings, selected row, snapshot, whole-search rotation counts and relative links. The rotation columns are for the entire search and repeat on each row. Saved JSON comparisons contain only the active selections. Replaying one keeps the live alternatives closed.

For each offset we only need to know if *some* combination fits. Taking the union of highs and lows within each variable and then requiring a record from every variable gives exactly that answer. Both directions of a shifted archive move together. As in the [single-series test](#moving-one-series), exclude an offset that cuts any contributing input range at the circular boundary. Testing the shortest span across choices accounts for the high/low search under this particular timing comparison. Other choices such as archive, age range, dating convention, neighborhood, lag and model remain outside the test. The sample grids, common drivers and dating errors make a causal interpretation particularly risky.

To refresh the cave data, run `python scripts/cave_ages.py`, then `python scripts/build.py`. The first command verifies the two original file hashes before generating the six series. Use `--china` and `--nevada` with paths to unmodified downloads for an offline refresh. The normal site build uses the packaged features and checks the paired measurements. Run `node --test scripts/deep-time-directions.test.mjs` to compare the timing calculation with direct enumeration.

## Changing the chronology

Try [the same four-way search with sedimentation ages](../deep-time.html?example=cycles&chronology=untuned#deep-findings). Under **Would a different chronology change the match?** switch back to orbitally tuned ages. The controls, selected isotope features, isotope values and orbital solution stay fixed.

[Lisiecki (2010)](https://doi.org/10.1038/ngeo828) published an [untuned conversion table](https://www.lorraine-lisiecki.com/LR04_constsed_Lisiecki2010.txt) based on sedimentation between age controls with a compaction correction. We match it to the [LR04 stack](https://doi.org/10.1029/2004PA001071) by the original sample age. Across the 1,251 rows through 2 Ma, the [PANGAEA isotope values](https://doi.pangaea.de/10.1594/PANGAEA.701576) exceed the conversion table’s values by a constant 0.64‰. The [author’s page](https://www.lorraine-lisiecki.com/stack.html) notes a 0.64 correction. CADENCE retains the PANGAEA values. Only ages change.

We identify the 48 highs and 50 lows once on the original age scale and map the same samples, including both neighbors and any plateau, through the alternate chronology. This tests dating sensitivity without changing peak membership. Recomputing the 10 kyr neighborhood on the new age scale could choose different features. A search boundary can also include or exclude records when their ages shift.

| Possible span | [0–800 ka, tuned](../deep-time.html?example=cycles#deep-findings) | [0–800 ka, untuned](../deep-time.html?example=cycles&chronology=untuned#deep-findings) | [800–2,000 ka, tuned](../deep-time.html?example=cycles&younger=0.8&older=2#deep-findings) | [800–2,000 ka, untuned](../deep-time.html?example=cycles&chronology=untuned&younger=0.8&older=2#deep-findings) |
|---|---|---|---|---|
| 2,500 years | 0/19 | 1/19 | 0/29 | 0/29 |
| 5,000 years | 1/19 | 1/19 | 0/29 | 2/29 |
| 10,000 years | 1/19 | 2/19 | 6/29 | 6/29 |
| 15,000 years | 4/19 | 4/19 | 9/29 | 9/29 |
| 20,000 years | 6/19 | 4/19 | 11/29 | 11/29 |

At 5,000 years the same younger peak fits on both scales. Its nominal age moves from 109 to 113.02 ka. Its sample bracket moves from 108–110 to 111.98–114.05 ka. This changes the minimum possible four-way span from 4,950 to 2,000 years and the guaranteed span from 8,950 to 6,000 years. Equal counts can conceal different ages. The older comparison uses a different density of samples. Both intervals were explored with the same data, so this is a sensitivity check, with no independent replication or forecast implied.

To reproduce the conversion, run `python scripts/lr04_untuned.py` after regenerating the orbital file. The script checks the SHA-256 of the author’s table and verifies all original sample ages and isotope offsets. To work offline, pass `--table` and the path to the unmodified table. The site build uses the [98 converted features](../data/lr04-untuned.json) without a network request.

## Moving one series

A match can be easy to find even when the relative timing has been changed. In the [four-way example](../deep-time.html?example=cycles#deep-offsets), keep all three orbital series fixed. Shift all the eligible LR04 highs together around the 0–800 ka timeline. This preserves the orbital relationships and the spacing of the isotope events around the circle. The menu lets you choose a different moving series. Comparisons containing Galactic teaching variants use the separate multi-series check below.

The original data give one participating high at a 5,000-year span under either chronology. How often do shifted records do at least as well?

| Chronology | Admissible offsets with at least one high | Fraction |
|---|---|---|
| [Original ages](../deep-time.html?example=cycles#deep-offsets) | 179,018 of 751,001 | 23.8% |
| [Sedimentation ages](../deep-time.html?example=cycles&chronology=untuned#deep-offsets) | 182,877 of 751,941 | 24.3% |

We count every whole-year offset from 0 through 800,000, including the actual placement. Exclude an offset if **any** moving interval would split at the circular boundary. A difference in interval lengths changes how many offsets remain. The gold row marks the unshifted count. If the original count is zero, the displayed fraction instead measures how often at least one record could fit.

For reproducibility, give time a positive direction toward the present. First compute all possible window ends shared by the fixed series. For each continuous band of ends from *a* to *b*, a moving record of duration *d* and maximum span *w* can start anywhere from *a − w − d* to *b* under Possible. Under Guaranteed, *d* must be no larger than *w* and the start must lie between *a − w* and *b − d*. Restrict each interval to complete placements on the timeline. Convert start intervals to offsets and merge within each record before counting. The browser sums offset ranges. The independent test in `scripts/deep-time-offsets.test.mjs` enumerates all 800,001 placements for both chronologies and four widths.

These fractions describe how often the chosen timing rule succeeds in this particular circular comparison. Adjacent offsets are dependent. The end points wrap together, the proxy samples have unequal resolution and the test does not account for trying many choices of peak definition or window. An individual match is weak evidence for a causal claim.

## Save and replay

**Link to this comparison** keeps the selected series, settings and catalog snapshot. The link uses the installed data and flags an older snapshot. **Download comparison JSON** keeps the full selected age series, original source labels, available credits, model variant ages, per-variant matching windows, record counts, the selected moving series, its offset distribution and any multi-series shift result you ran. The snapshot and SHA-256 values refer to complete files. The live alternate-chronology preview uses a different input file. Switch chronologies and save a second bundle to keep that comparison too. The zoom level, phase-map slider and the separate cloud-dilution experiment are outside this saved comparison.

Open a saved file in **Save or replay this comparison**. The browser recomputes the answer from the stored inputs, flags changed results and uses the saved Galactic ages even if a model changes. Try another tolerance or rule. Run the shifts again to compare a saved baseline at the original settings. **Return to live records** restores your earlier selection. The file is editable. Check sources and hashes against a trusted snapshot before citing it.

For your own measurements, expand **Teaching-model settings and custom records**. Import a tab-separated file with this header and one record per line. This illustrative pair differs by one year.

```text
event	younger_ma	older_ma	source
Sample A	0.019901	0.019901	Illustrative input
Sample B	0.019902	0.019902	Illustrative input
```

Clear the selection, choose the two new series and use 0.01–0.035 Ma as the age bounds. Repeated names group rows into one series. A later import of the same name replaces that local series. The bundle includes every row of each selected local series, even outside the window. Unselected imports stay out. A shared URL cannot carry local measurements. Check sensitive content and [source terms](source-review.md#reuse-review) before sharing.

## Other examples

- The Earth-history preset compares Chicxulub impact tektites, the studied K–Pg boundary horizon and the Deccan pulses using a 0.020 Myr tolerance. Treat it as an arithmetic check with published ranges. The Ar–Ar and U–Pb records have distinct calibrations and the narrow age overlap warrants source-specific geochronological interpretation. The Deccan spans describe modeled pulse durations. For the guaranteed setting the whole pulse interval has to fit. The support count measures overlap in the supplied ranges. [Renne et al. 2013](https://research.amnh.org/users/debel/extinction/RenneSmitEtal-Sci13-TimeScalesAtKT-text.pdf#page=2) · [Schoene et al. 2019](https://timslab.princeton.edu/sites/g/files/toruqf2276/files/schoene-2019-science.pdf#page=2)
- The Galactic preset compares a midplane crossing, an inner radial turn and a dated extinction horizon. The 27 equally enumerated parameter combinations use the same two oscillations as the Galactic Orbit Explorer. Model counts express sensitivity to these parameter choices. Historical reconstructions require a Galactic potential and a defensible distribution of present solar phase-space coordinates. [Galactic model conventions](galactic-cadences.md) · [Bailer-Jones 2013](https://arxiv.org/abs/1303.6121)
- [Try the angular triple](../conjunctions.html?sky-first=Moon&sky-second=Mercury&sky-third=Venus&sky-start=2020-05-22&sky-end=2020-05-25&sky-limit=6&sky-lat=37.77&sky-lon=-122.42&sky-alt=5). The search compares three simultaneous topocentric angular separations. At the modeled closest approach on May 24, 2020 UTC, the widest pair is about 4.42°. The 6° limit accepts it and the 4° limit rejects it. Its date can be transferred to the calendar-based overlap finder. [Angular search method](conjunctions.md)

## Baseline and source coverage

The phase map displays selected Earth-history ages in a periodic grid. Radial phase zero is the outer turning point and 0.5 is the inner turn. Vertical phase zero is maximum height, and 0.25 and 0.75 are midplane crossings. Color encodes phase around the 230 Myr guiding orbit from the illustrative zero. The age slider moves along the chosen record’s full source range. Show all 27 variants to see the spread in phase coordinates. Gaps at the edges of the plot mark phase wrapping.

The shifted baseline rotates all records of a series by one time offset over the query age span and keeps the first selected series fixed. It applies each series shift consistently across variants and skips shifts that would split an age range at the seam. The statistic is the number of model variants with at least one joint match in the entire age span. With only Earth-history records there is one scenario. Interpret the counts with the sparse coverage, source relationships and number of combinations tried.

The archive includes selected extinction, impact, glaciation, volcanic and boundary records. Numerical ages in the ICS chart serve as reference markers, with stated bounds where supplied. Source labels distinguish an event-age estimate from an episode’s duration. Each entry links to its original source in the comparison. [International Chronostratigraphic Chart 2024/12](https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf) · [End-Permian age model](https://pmc.ncbi.nlm.nih.gov/articles/PMC3948271/) · [Antarctic ice-sheet review](https://cp.copernicus.org/articles/17/269/2021/cp-17-269-2021.html)

The cloud encounter presets compare modeled encounter ages, iron-60 deposition spans and climate markers. Their zero-width setting asks whether the supplied ages can coincide. The comparison does not determine ordering or attribution. [Cloud study assumptions and results](solar-galactic.md#testing-cloud-encounters-against-ice-age-records)
