# Solar motion and Galactic magnetic boundaries

[Count how often the barycenter lies outside the visible Sun](../solar-motion.html#radius), compare [two projections of the Sun’s velocity](../solar-motion.html#doppler) or read the [reference-frame guide](star-questions.md#q88).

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

### Testing the near-Earth catalog against SBCross

The extended OMNI edition spans 2023–2025. The method and event names are the same as in the 2024 pilot. The generator reads the three annual files together so the persistence check can span a year boundary.

| Year | Days with sufficient paired hours | Candidate shifts assigned by end date |
|---|---:|---:|
| 2023 | 360 | 32 |
| 2024 | 364 | 38 |
| 2025 | 362 | 32 |

The 0.25, 0.5 and 1.0 nT thresholds yield 117, 102 and 87 shifts across the three years. Generate the edition with `python scripts/refresh-omni-sectors.py omni2_2023.dat omni2_2024.dat omni2_2025.dat`. The [annual OMNI archive](https://spdf.gsfc.nasa.gov/pub/data/omni/low_res_omni/) supplies the inputs.

| OMNI input | SHA-256 |
|---|---|
| `omni2_2023.dat` | `df74e09c22b126841835c0add8c46933b93118c33a1978f7e977f9488cf7d743` |
| `omni2_2024.dat` | `41f3b5891ce3f1220719d5c1ea808f3014f28a1704557d3363eefb5ee7c249b1` |
| `omni2_2025.dat` | `0c1cbad73ad812883a4c1ab49fbe30dda842d65efb89f5c0ea9f3447f9f52a5b` |

CADENCE compared these ranges with the archived SBCross catalog using one-to-one matching by polarity and overlapping UTC dates. The strict check pairs **83 of 102 candidates** with 83 of 106 SBCross events. The electron-supported subset pairs **73 of 94 reference events**, including 4 of 10 detected using only Wind electron pitch-angle data. The other electron-supported records also use OMNI magnetic data, so the overall benchmark shares inputs. Padding the CADENCE ranges by one day adds one match overall. The unmatched events reflect differences in selection and timing that remain to be investigated.

Run `python scripts/check-sector-crossings.py event_summary_v3_19082026.csv` with the [archived catalog](https://doi.org/10.5281/zenodo.22078280). The reference CSV SHA-256 is `958b59be7f751b86a11a156744fc2af4e5e88cdc452f5bdeb059d1224a77bc42`. [SBCross catalog and reliability flags](https://arxiv.org/html/2610.28139v1)

## The Local Interstellar Cloud and nearby cloud crossings

The warm, partially ionized gas around the heliosphere varies across sight lines. Hubble absorption spectra show differences in temperature and turbulent velocity within the Local Interstellar Cloud (LIC). One analysis estimates a temperature variation scale smaller than about 5,100 AU. In situ neutral-helium measurements are consistent with a local mixture of the LIC and the neighboring G Cloud. Stellar absorption columns constrain the material along each sight line and leave uncertainty in the three-dimensional locations of individual cloud boundaries. [Hubble study](https://doi.org/10.3847/1538-3881/ac816b) · [LIC–G Cloud mixing study](https://arxiv.org/abs/2209.09927)

| Assumed neutral hydrogen density in the Vannier et al. reconstruction | Modeled LIC entry | Modeled G Cloud entry |
|---|---:|---:|
| 0.2 cm⁻³ | 64,000 years ago | Around present |
| 0.1 cm⁻³ | 124,000 years ago | About 1,000 years ago |

These are two reconstructed trajectories from Table 6. Their LIC entry dates are conditional on the inferred cloud depths and adopted boundary model. They do not constitute confidence limits. Both scenarios put LIC exit about 6,000 years in the future. The authors also model nearby Blue and Aur cloud encounters and explicitly identify uncertainty in their boundaries. [Trajectory study, Table 6](https://doi.org/10.3847/1538-4357/adb033) · [Hubble spectra in MAST](https://doi.org/10.17909/4jca-7e52)

An ice-age comparison should preserve each cloud model as a separate scenario. For each, record the entry and exit ages relative to the study epoch, the neutral-density assumption, the cloud-boundary geometry, and the predicted heliosphere response. Match those intervals to independently dated records and test whether a result survives both cloud reconstructions. The proposed dense cloud encounter 2–3 million years ago is a separate event hypothesis. [Dense-cloud encounter study](https://doi.org/10.1038/s41550-024-02279-8)

### Testing cloud encounters against ice-age records

The [cloud, iron-60 and glaciation comparison](../deep-time.html?event=lynx&event=iron60&event=northernIce&younger=0.5&older=3.5&width=0) puts three different observables on the same Ma scale. The proposed Lynx encounter spans a broad **2–3 Ma epoch** in the trajectory reconstruction. That epoch is neither a measured exposure duration nor a statistical confidence interval. The marine **1.5–3.2 Ma** iron-60 range is a deposit age span. The **~2.7 Ma** glaciation age is a rounded marker for intensification in the Northern Hemisphere. The overlap contains the marker, but the cloud age window allows an encounter before or after it. [Trajectory study](https://doi.org/10.1038/s41550-024-02279-8) · [Marine iron-60 measurements](https://doi.org/10.1038/nature17196) · [North Pacific glaciation record](https://doi.org/10.1038/nature03332)

The [cloud and Mid-Pleistocene Transition comparison](../deep-time.html?event=lynx&event=mpt&younger=0.5&older=3.5&width=0) finds no direct overlap. The youngest edge of the encounter window is about **750,000 years older** than the oldest bound of the **1.25–0.70 Ma** shift toward longer glacial cycles. A mechanism invoking that encounter as a delayed influence would need to explain a lag of at least that magnitude under these adopted ages. [Mid-Pleistocene synthesis](https://doi.org/10.1016/j.quascirev.2006.07.008)

Iron-60 documents stellar material reaching Earth. The cloud scenario uses that deposit as a consistency check. Its overlap with the proposed encounter should not be counted as independent confirmation of the encounter. The separate **6.5–8.7 Ma** iron-60 interval is searchable for future comparisons. [Marine iron-60 measurements](https://doi.org/10.1038/nature17196)

The next causal check needs an ordered chain from the encounter to atmospheric changes, then sustained summer cooling and ice-sheet growth. A published mesospheric simulation estimates both reduced sunlight and reduced outgoing heat from enhanced noctilucent clouds. It leaves the net climate response unresolved. The 5.3 Myr LR04 benthic isotope stack can provide climate context, while its orbitally tuned age model limits its value as an independent test of orbital timing. A stronger comparison would use separately dated marine records at several sites and test whether an inferred atmospheric or climate change consistently follows the modeled exposure. [Atmospheric simulation](https://doi.org/10.1029/2024GL110174) · [NOAA LR04 archive](https://www.ncei.noaa.gov/access/paleo-search/study/5847)

#### Testing the predicted exposure

Koll et al. (2026) compared marine cosmogenic beryllium-10 and aluminium-26 profiles and found no clear evidence for the proposed strong cosmic-ray enhancement at 2–3 Ma. The encounter hypothesis and the prediction of a strong enhancement are different tests. A separate 2026 model estimates that a compression to 0.2 AU would need to persist for about 10,000 years to be detectable in its sediment or ice scenarios, versus about 500,000 years in its iron–manganese crust scenarios. Those thresholds are conditional on the modeled archive and exposure. A null result in an archive with coarse time resolution can leave shorter scenarios open. [Cosmogenic null result](https://doi.org/10.1038/s41550-026-02834-5) · [Authors' reply](https://doi.org/10.1038/s41550-026-02835-4) · [Duration and detectability model](https://doi.org/10.1029/2026GL123133)

The original Lynx paper also gives a wider **1.57–4.2 Ma** range for crossing the clouds' position under its distance and radial-velocity assumptions. Select that alternative instead of the headline **2–3 Ma** epoch to check sensitivity. Even with the wider range, the youngest edge precedes the adopted oldest Mid-Pleistocene Transition bound by **320,000 years**. A time window for possible crossing says when it might have happened. The exposure duration sets how much of the signal an archive could retain. [Original trajectory model](https://doi.org/10.1038/s41550-024-02279-8)

#### How archive averaging changes the signal

The [archive-averaging explorer](../deep-time.html#cloud-detectability) makes one part of detectability explicit. It models a constant production pulse and contiguous samples of equal duration. For a sample, the excess is the pulse excess multiplied by the fraction of the sample that overlaps the pulse. The largest sample can retain the whole pulse or share it with a neighbor, depending on alignment. For a pulse shorter than one sample, the strongest sample therefore retains between half and all of the pulse's time-integrated excess, averaged across the full sample width.

A 10-kyr episode at 9× background produces only **13.3–26.7%** apparent excess in the strongest 300-kyr sample, or **8–16%** in a 500-kyr sample. At 3× background and 10 kyr, the 300-kyr sample retains an excess of **3.33–6.67%**. The simulator uses illustrative sample widths. In the published model the 9× and 3× production rates come from different compression scenarios, and the exposure can vary during the crossing. The tool does not set a detection threshold or model archive noise. [Nica et al., 2026, model and discussion](https://doi.org/10.1029/2026GL123133)

| Record | What to compare around 2–3 Ma |
|---|---|
| Pacific ferromanganese crust VA13/2-237KD | Measure the time integrated in each cut with its depth–age model and align the two drill-hole profiles before testing a pulse. [Beryllium-10 profile and supplement](https://doi.org/10.1038/s41467-024-55662-4) |
| Indian Ocean cores E45-21 and E49-53 | Compare the beryllium-10 and aluminium-26 ratios in the reported null test. Keep sample integration, sampling gaps and the chronology distinct. [Cosmogenic profiles, Figure 1](https://doi.org/10.1038/s41550-026-02834-5) |
| North Pacific ODP Site 1021 | Compare the beryllium-10/beryllium-9 record against magnetic measurements on the same samples, as a weakening geomagnetic field can also raise cosmogenic production. [Valet et al. sediment and paleointensity study](https://doi.org/10.1016/j.quascirev.2025.109367) |

Testing the published null record-by-record requires the age and integration width of every measured sample, its analytical uncertainty, and an estimate of local background variability. These are separate from the modeled encounter window. The same injected pulse should be carried through each archive's sampling and compared with the response expected from geomagnetic variability.

#### Testing the published Pacific crust slices

The [crust test](../deep-time.html#cloud-detectability) now uses the measured slice boundaries from drill holes (a) and (b) in VA13/2-237KD. CADENCE fits log concentration against slice midpoint depth with a 1,390 kyr half-life. It uses the published fit segments at 2–8 and 8–28 mm for hole (a), and 2–8 and 8–23 mm for hole (b). It extrapolates the upper slope to zero age at the surface and joins the age segments at 8 mm. This simplified reconstruction yields 2.250 and 1.991 mm/Myr for the two upper segments. The relevant 1 mm slices then average about **444 and 502 kyr** respectively. These are ages estimated by CADENCE from the supplement. The paper's methods describe time resolution below 400 kyr, so treat the estimated slice widths as sensitive to the age fit, especially where the fit uses the same nuclide a pulse would perturb. [Koll et al. 2025 and Supplementary Table 1](https://doi.org/10.1038/s41467-024-55662-4)

The scenario shifts a constant production pulse through 1,001 center ages between 2 and 3 Ma. Within each published slice, it weights the modeled pulse and background by radioactive decay, allowing younger material to contribute more than older material. It reports the range of the strongest sample in each drill hole.

| Injected pulse | Hole (a) predicted excess | Hole (b) predicted excess |
|---|---:|---:|
| 10 kyr at 9× background | 9.05–20.02% | 8.02–17.96% |
| 10 kyr at 3× background | 2.26–5.00% | 2.00–4.49% |
| 100 kyr at 9× background | 89.61–195.74% | 79.20–175.66% |

Reported concentration error in the relevant 10 kyr samples is about **1.0–1.1%**. These two holes sample the same crust, and the errors omit environmental variation, uptake changes and chronology uncertainty. The comparison shows the scale of a trace that could remain after averaging. It is not a recovery rate or a statistical exclusion from the measured profiles.

To refresh, download the [open supplement](https://pmc-oa-opendata.s3.amazonaws.com/PMC11811166.1/41467_2024_55662_MOESM1_ESM.pdf), convert it with `pdftotext -layout -enc UTF-8`, then run `python scripts/refresh-cloud-crust.py path/to/supplement.txt`. CADENCE adapts the source table's slice geometry and concentration errors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The concentration series itself is not redistributed.

#### Injecting pulses into the measured crust

The recovery check starts with the measured beryllium-10 concentrations in Supplementary Table 1. It adds the expected, decay-weighted signal to each slice for trial encounter centers spaced 1 kyr apart from 2 to 3 Ma. For each proposed duration, CADENCE fits a log-linear concentration trend using only 2–8 mm slices that cannot overlap any of the trial pulses. Its threshold is the largest absolute log residual when predicting each control from the other controls. A trial is flagged when a slice touched by the injection exceeds that threshold after the injection. The baseline and depth–age calibration are held fixed through each scan.

| Injected production scenario | Hole A trial centers flagged | Hole B trial centers flagged |
|---|---:|---:|
| 10 kyr at 3× background | 0 / 1,001 | 0 / 1,001 |
| 10 kyr at 9× background | 550 / 1,001 | 0 / 1,001 |
| 100 kyr at 3× background | 1,001 / 1,001 | Too few controls |
| 100 kyr at 9× background | 1,001 / 1,001 | Too few controls |

For the 10 kyr test, each hole has three off-window control slices and three target slices. The empirical excess thresholds are **9.3%** in A and **33.0%** in B. The highest measured residuals before injection are **−4.6%** and **−4.3%**, respectively. For the 100 kyr test, hole B has only two off-window controls. Leaving one out would leave too few points for a line fit. The two holes come from the same crust. The flagged fractions are conditional-grid results and do not estimate detection probabilities, event probabilities, or confidence limits. The age fit uses the same isotope, so it could change if an actual pulse were present. Independent age constraints and a separate sediment archive would make the comparison stronger. [Measured source and Supplementary Table 1](https://doi.org/10.1038/s41467-024-55662-4)

From the repository root, run:

```console
python scripts/refresh-cloud-crust.py path/to/supplement.txt --check-recovery
```

#### Indian Ocean sediment coverage

Feige's thesis gives the slice depths in Tables B.3–B.4 and magnetic reversal depth–age ties in Tables 2.2–2.3. CADENCE interpolates between reversal ties for each core without extending the age model beyond its anchors. This clock is independent of the beryllium-10 concentrations used to look for the pulse. A sensitivity comparison uses a linear age–depth fit to the separate aluminium-26 ages in Tables G.4–G.5. The aluminium-26 clock is itself sensitive to cosmogenic production. [Thesis and full text](https://doi.org/10.25365/thesis.35089)

The audit tests 1,001 possible centers for a **10 kyr** exposure from 2 to 3 Ma. It asks whether a pulse touches a prepared slice. A second geometry test replaces each narrow cut with a centered, uniform 10 cm averaging interval as a simplified sensitivity check for sediment mixing. Wallner et al. used a 10 cm mixing depth in their chronology. Actual bioturbation can redistribute material differently. At the anchors, the script omits any averaging interval that would need an unsupported age extrapolation. [Published sediment age models and mixing assumption](https://pmc.ncbi.nlm.nih.gov/articles/PMC4892339/)

| Core and clock | Physical cuts touched | With 10 cm averaging |
|---|---:|---:|
| E45-21, magnetic reversals | 225 / 1,001 | 551 / 1,001 |
| E45-21, aluminium-26 age fit | 229 / 1,001 | 557 / 1,001 |
| E49-53, magnetic reversals | 429 / 1,001 | 1,001 / 1,001 |
| E49-53, aluminium-26 age fit | 422 / 1,001 | 1,001 / 1,001 |

E49-53 covers the full 2–3 Ma range. With its reversal chronology and physical cuts, a 10 kyr pulse misses more than half the tested ages. Adding an averaging interval brings neighboring pulses into the sample, but dilutes them. At 9× background, the median strongest excess across covered E49-53 dates drops from **800%** with physical cuts to **202%** with 10 cm averaging. A 100 kyr pulse touches a physical E49-53 slice at all 1,001 centers under either chronology. E45-21's analyzed section ends near 2.58 Ma, leaving the older part of the search window out of reach.

These are geometry counts for prepared slices. They do not establish that each slice has a valid beryllium measurement, nor do they estimate recovery against natural fluctuations. That requires matched sample-level isotope ratios, uncertainties, and geomagnetic background controls. The published figures and grouped ratios do not supply a complete matched table for this check.

Download the thesis through its repository, run `pdftotext -layout -enc UTF-8 Feige.pdf Feige.txt`, then run `python scripts/check-eltanin-coverage.py Feige.txt`. Add `--duration-kyr 100 --multiplier 3` for the longer example. The PDF used in the check has SHA-256 `4a0de639abedd9700225c576cd08117f31084d8fe28fc3a660b0b37967aa3315`. CADENCE retains the script and aggregate results. The thesis tables stay in the source.

#### Injecting pulses into the Eltanin isotope profiles

Feige's Figure 5.6 preserves the plotted beryllium-10/beryllium-9 markers as PDF vectors. CADENCE calibrates the axes from labeled ticks and extracts the 26 red and 45 teal circular markers. It leaves the separate red-square batch out and matches the plotted depths to Appendix B slice boundaries. Two points from E49-53 lie outside the magnetic-reversal ties and are excluded. In E45-21, the oldest plotted circle is outside the last magnetic tie and does not agree with a listed cut depth. It is excluded rather than joined to the nearest cut. Marker positions provide approximate ratios, not the laboratory tables. The source reports systematic uncertainties related to chemical measurements for part of this figure. [Feige thesis, Figure 5.6](https://doi.org/10.25365/thesis.35089)

The recovery check uses magnetic-reversal ages, decay correction at the slice midpoint, and a median log-ratio background from samples outside the trial pulse window. Its flagging threshold is the largest absolute leave-one-out residual among the controls. A new flag requires the injection to lift a sample touched by the pulse over that threshold where it had not already been flagged. For E49-53, no trial centers were already flagged in the following checks.

| Injected E49-53 pulse | New flags, physical cuts | New flags, 10 cm mixing |
|---|---:|---:|
| 10 kyr at 3× background | 404 / 1,001 | 996 / 1,001 |
| 10 kyr at 9× background | 425 / 1,001 | 1,001 / 1,001 |
| 100 kyr at 3× background | 1,001 / 1,001 | 1,001 / 1,001 |

The 10 kyr results depend strongly on how material enters the slices. The longer pulse stands out more consistently in this core under both assumptions. These fractions measure sensitivity to trial placement. They do not measure event probability, false-positive rate, or confidence of exclusion. The model holds ages fixed and does not jointly estimate geomagnetic production, sediment transport, and batch errors. The age brackets of controls also change with pulse duration. [Published cosmogenic null comparison](https://doi.org/10.1038/s41550-026-02834-5)

Install PyMuPDF, then run:

```console
python scripts/check-eltanin-coverage.py Feige.txt --figure-pdf Feige.pdf --duration-kyr 10 --multiplier 3
```

The script reads the local thesis PDF and never writes or bundles its figure or digitized measurement arrays.

#### Sensitivity to sediment mixing and age offsets

The study now repeats the Eltanin injection over physical cuts and uniform averaging windows of 2, 5 and 10 cm. It shifts every magnetic-reversal tie by −100, 0 or +100 kyr together, then reselects background controls around the fixed 2–3 Ma search interval. These offsets are scenario inputs, not confidence limits or independent age draws. They preserve sedimentation rates between ties and do not test age-model stretching.

| E49-53 sample support | 10 kyr, 3× pulse, newly flagged centers across age shifts |
|---|---:|
| Physical cuts | 400–412 / 1,001 |
| 2 cm averaging | 482–503 / 1,001 |
| 5 cm averaging | 722–774 / 1,001 |
| 10 cm averaging | 989–1,001 / 1,001 |

In the short-pulse test, changing the width of the assumed mixing layer changes the result more than shifting the entire age model by 100 kyr. The 100 kyr, 3× pulse clears the threshold at all 1,001 trial dates after injection under all 12 combinations. Some dates also clear the threshold before injection. In the +100 kyr and 10 cm combination, **590 dates already flag**, leaving **411 new flags**. The distinction matters because moving the control window can change how unusual the observed concentrations look. A flag reflects the threshold in this pilot, with no estimate of false-positive rate or causal attribution.

Repeat both scenarios from the repository root:

```console
python scripts/check-eltanin-coverage.py Feige.txt --figure-pdf Feige.pdf --sensitivity --multiplier 3
python scripts/check-eltanin-coverage.py Feige.txt --figure-pdf Feige.pdf --sensitivity --multiplier 3 --duration-kyr 100
```

The sensitivity test describes exactly which results depend on the assumed support. It does not identify the true mixing width of E49-53. An archive model constrained by independent tracers, and a geomagnetic production control, are needed to convert these results into limits on the cloud exposure. [Feige thesis and archive observations](https://doi.org/10.25365/thesis.35089) · [Published cosmogenic null result](https://doi.org/10.1038/s41550-026-02834-5)

#### What changes when reversal neighborhoods are excluded?

A drop in geomagnetic field strength can raise atmospheric beryllium-10 production independently of conditions outside the heliosphere. Relative paleointensity records from ODP Sites 851 and 1021 show lows at reversals, but differ during stable polarity intervals. Those differences include site-specific sediment effects, so a reversal mask is an exploratory sensitivity check rather than a continuous correction for geomagnetic production. [Published paleointensity records](https://doi.org/10.3389/feart.2020.00148)

The Eltanin script can now omit any sample whose time support overlaps a window of ±25 or ±50 kyr around one of the magnetic-reversal ties used for that core. The mask follows the shifted ages when an age-offset scenario is used. The check refits its background after masking and requires at least four off-window controls. The widths are trial assumptions. This test does not remove all geomagnetic variation.

| E49-53 at original ages | 10 kyr at 3×, new flags | 100 kyr at 3×, new flags |
|---|---:|---:|
| Physical cuts, no mask | 404 / 1,001 | 1,001 / 1,001 |
| Physical cuts, ±25 kyr | 385 / 1,001 | 1,001 / 1,001 |
| 10 cm averaging, ±25 kyr | Too few background controls | Too few background controls |
| Either sample model, ±50 kyr | Too few background controls | Too few background controls |

Under the narrower mask, a 100 kyr pulse still clears the threshold at every trial date with physical cuts. With short pulses, 402 of 1,001 planned centers still intersect a retained physical cut, and 385 clear the threshold after injection. Masking and wider averaging leave too few unaffected samples to validate a background here. Those runs give no recovery count. Separating an extrasolar signal from ordinary geomagnetic variability requires a dated paleointensity proxy and allowance for differences in sediment transport and accumulation between sites.

```console
python scripts/check-eltanin-coverage.py Feige.txt --figure-pdf Feige.pdf --duration-kyr 10 --multiplier 3 --reversal-buffer-kyr 25
```

##### Independent Pacific paleointensity context

CADENCE also checked the published relative paleointensity (RPI) tables for ODP Sites 851 and 1021 rather than assuming a constant geomagnetic response throughout a reversal buffer. For each Eltanin tie, the comparison divides the median RPI within 10 or 25 kyr of the tie age by its median in the flanks 25–100 kyr away. Only rows containing a complete dated RPI measurement are used. This is an age-window comparison across sites. It does not realign their chronologies or convert RPI into an atmospheric production rate.

| Gauss–Matuyama boundary at 2.581 Ma | ±10 kyr median / flank median | ±25 kyr median / flank median |
|---|---:|---:|
| ODP 851 | 0.37 | 0.91 |
| ODP 1021 | 0.86 | 1.21 |

Both records have a lower median in the narrow window. Extending the window washes out most of the contrast at Site 851 and reverses its sign at Site 1021. This makes a fixed-duration reversal mask useful as a sensitivity test but shows why it cannot substitute for a site-aware geomagnetic production model. The authors also identify paleoenvironmental effects in the Site 1021 RPI proxy. [Valet et al., 2020](https://doi.org/10.3389/feart.2020.00148)

For the source audit, download the published [Site 851 profile](https://doi.org/10.3389/feart.2020.00148.s001) and [Site 1021 profile](https://doi.org/10.3389/feart.2020.00148.s002). The supplementary file numbering differs from the descriptions in the article. The profile files can be identified by their depth scale against the third file's 851/1021 age ties. Convert each PDF with `pdftotext -layout -enc UTF-8`, then run `python scripts/check-pacific-paleointensity.py site851.txt site1021.txt`.

##### Can the Pacific magnetic records predict the beryllium background?

A direct control test averages each Pacific relative paleointensity (RPI) series over the Eltanin sample's age support. The code averages linear segments, collapses duplicate dates by the median, and skips samples requiring interpolation across a gap longer than 25 kyr or extrapolation beyond the record. Outside the full injection window, it compares a constant median background with a fit of log decay-corrected beryllium ratio against log mean RPI. Both backgrounds are scored on the same held-out controls, one slice at a time. The fit is used for an injection check only if its slope is negative and its held-out median absolute error improves on the constant. Target cases outside the control RPI range are then dropped. This directional screen reflects the expectation that weaker geomagnetic shielding permits greater production. It is an exploratory check and does not calibrate a global production model.

| E49-53, 10 kyr trial, physical cuts | Controls | Log slope | Held-out error, RPI fit | Held-out error, constant |
|---|---:|---:|---:|---:|
| ODP 851 | 7 | −0.15 | 0.105 | 0.089 |
| ODP 1021 | 10 | +0.04 | 0.068 | 0.056 |

Neither proxy improved on a constant background for the physical cuts in the primary E49-53 check. With 10 cm averaging, Site 851 had only two matched controls and Site 1021 again increased prediction error, from 0.087 to 0.103. In the 100 kyr trial the Site 1021 physical-cut fit had lower error but its slope was positive, so it was not used as a shielding correction. The shorter E45-21 profile did show improvement with Site 1021 for the 10 kyr physical-cut case, from 0.046 to 0.028 with six controls. Nine of its 19 matched target slices fell outside the control intensity range. These mixed outcomes do not support applying either record as a universal correction.

To repeat, use the locally downloaded Feige thesis and the Pacific text tables identified above:

```console
python scripts/check-eltanin-coverage.py Feige.txt --figure-pdf Feige.pdf --duration-kyr 10 --multiplier 3 --rpi site851.txt site1021.txt
```

The next stronger test would use co-located magnetic and beryllium observations with a calibrated production relationship, plus uncertainty in the transfer from atmospheric production to sediment. [Published two-site paleointensity profiles](https://doi.org/10.3389/feart.2020.00148) · [Co-located magnetic and beryllium measurements at Site 1021](https://doi.org/10.1016/j.quascirev.2025.109367)

##### A same-core benchmark at the last reversal

Site 1021 is the priority for the 2–3 Ma question. The 2025 paper reports magnetic and beryllium measurements from the same samples, but CADENCE could not verify access to that paper's paired sample table. The public HAL entry is bibliographic, and the 2020 magnetic-only supplement cannot supply the missing isotope measurements. [Site 1021 paired-measurement study](https://doi.org/10.1016/j.quascirev.2025.109367) · [HAL record](https://hal.science/hal-05042214)

A younger positive control is available in Indian Ocean core **MD90-0961**. Valet et al. measured both proxies from the same discrete samples through the Matuyama–Brunhes reversal. They report that the main beryllium peak, local paleointensity minimum and polarity switch align. They also identify an earlier magnetic precursor with no corresponding beryllium peak. CADENCE used Simon et al.'s open supplementary Table S5 for the decay-corrected isotope series on its published age model. [Same-sample study](https://doi.org/10.1016/j.epsl.2014.03.053) · [Open isotope archive](https://pmc.ncbi.nlm.nih.gov/articles/PMC5256419/)

The measured isotope peak at **770.7 ka** is **2.90×** a reference median formed from ages 20–40 kyr to either side of the study marker at 772 ka. To isolate averaging, CADENCE integrates the linearly interpolated published ratios over artificial contiguous windows and takes the strongest mean among centers within 10 kyr of 772 ka. This comparison measures attenuation in an observed signal under idealized averaging. It does not re-create the sediment transport of another site.

| Artificial sample width | Peak relative to reference | Measured peak excess retained |
|---|---:|---:|
| 10 kyr | 2.64× | 86% |
| 30 kyr | 2.10× | 58% |
| 50 kyr | 1.76× | 40% |

This is evidence that archive averaging can hide much of a real cosmogenic peak. The known reversal is a check on the method and cannot establish an interstellar exposure at 2–3 Ma. A sample-matched RPI analysis remains pending the magnetic values or verified raw paired table.

Download the [published Simon et al. workbook](https://pmc-oa-opendata.s3.amazonaws.com/PMC5256419.1/JGRB-121-7716-s003.xlsx), install `openpyxl` and run `python scripts/check-reversal-positive-control.py path/to/workbook.xlsx`. The edition checked has SHA-256 `85dda93baa614a33ef6d30969abb2b6404f404d2c1dc0ec9475a2762d41cc1c9`.

##### Does pulse shape change the Eltanin result?

CADENCE used the measured MD90-0961 peak to make a second injection shape. It takes the 30 kyr of ratios centered on 772 ka, clips values below the same flank median used in the reversal benchmark, and sets the two endpoints to zero. It normalizes the highest excess to one and scales this piecewise linear curve to the trial exposure duration. The curve's mean excess is 56.8% of its peak excess. This is a shape taken from a younger geomagnetic event. It represents an empirical alternative to an abrupt constant pulse and does not model the source physics of a cloud crossing.

The Eltanin recovery check then compares three cases using the same fixed ages and controls. The first holds production at 3× background. The second uses the reversal shape with a 3× peak. The third rescales the reversal shape to the constant pulse's total time-integrated excess, which requires a 4.52× peak. The numerical calculation integrates the modeled exposure across each sample with beryllium-10 decay weighting.

| E49-53, 10 kyr trial | Physical cuts, new flags | Idealized 10 cm averaging, new flags |
|---|---:|---:|
| Constant 3× pulse | 404 / 1,001 | 996 / 1,001 |
| Reversal shape, same peak | 333 / 1,001 | 841 / 1,001 |
| Reversal shape, same integrated excess | 361 / 1,001 | 997 / 1,001 |

At equal peak production, the measured shape reduces short-pulse recovery in both sample models. At equal integrated excess, recovery with 10 cm averaging is nearly identical, while physical cuts still miss more dates with the shaped pulse. The 100 kyr trial produces a new flag at all 1,001 centers in both sample models under all three pulse cases. These counts use the original age model and previously defined background. They quantify sensitivity to the chosen shape and do not estimate how likely Earth was to experience the exposure.

```console
python scripts/check-eltanin-coverage.py Feige.txt --figure-pdf Feige.pdf --multiplier 3 --reversal-template Simon.xlsx
```

Append `--match-integrated-excess` for the equal-total comparison or `--duration-kyr 100` for the longer trial. The script reads the original [open isotope workbook](https://pmc-oa-opendata.s3.amazonaws.com/PMC5256419.1/JGRB-121-7716-s003.xlsx) and does not publish the derived waveform arrays.
