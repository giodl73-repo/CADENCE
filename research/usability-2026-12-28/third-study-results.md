# What changed after questions 201–300

**77 of 100 questions have worked answers.** We implemented 73 additions, including all 71 proposed guide and tool requests. Four questions already had coverage. The other 23 have [open research notes](../../guides/open-questions.md) with a specific next check. Across all three collections the atlas now has 245 worked answers and 55 open questions.

[Browse the 100 questions and sources](100-public-requests-201-300.md) · [Download results with comparison paths](public-cadence-results-201-300.csv) · [Review the original screening](question-yield.md)

| Initial route | Requests | New answers | Existing answers | Open |
| --- | ---: | ---: | ---: | ---: |
| Guide | 45 | 45 | 0 | 0 |
| Tool | 26 | 26 | 0 | 0 |
| Use now | 4 | 0 | 4 | 0 |
| Research | 25 | 2 | 0 | 23 |
| **Total** | **100** | **73** | **4** | **23** |

These counts refer to questions. Ten new explorers contain 32 comparisons, some shared by several questions. The results CSV has 51 direct comparison links. The other entries lead to explanations, methods or research notes. The original [request rows](public-cadence-requests-201-300.csv) and [screening log](public-cadence-screening-201-300.csv) retain the decisions at intake. This study measures editorial coverage of selected public discussions. It gives no estimate of user satisfaction or general demand.

## Three comparisons to repeat

1. **How close are the ice records?** Load caves and glacial onsets in the [climate timeline](../../guides/climate-timeline.md#q280). The 26 Chinese cave highs, 14 Nevada highs and six North Atlantic onsets give 2,184 triples. None shares a single calendar year. Allowing one age per interval gives a nearest span of **4,629 years**. Enclosing all three dating ranges takes **12,261 years**. Both select the same rows near Termination IV. Save the rows to inspect the citations. The age brackets mean different things and the closest match is selected after searching every combination.
2. **What happens if we add the Moon?** Start the [planetary return search](../../guides/return-search.md#q259) on 1 January 2026 with Earth and Venus, relative directions, 2° per body and no distance condition. Days 100–3,653 at six-hour steps give two qualifying runs. Adding the Moon removes both. The closest match then misses the threshold by more than 3°. The largest preset includes eight planets, Earth's Moon and the four Galilean moons. A tolerance search cannot establish an exact recurrence of the entire Solar System.
3. **Does a simple clock survive a long test?** In the [Galway comparison](../../guides/tidal-motion.md#q229), anchor the M2 period at the first sampled high on 1 January 2009 at 07:48 UTC. Only 1,103 of 9,770 subsequent measured highs land within 15 minutes of the nearest projected peak. Median absolute error is 56.9 minutes. Compare 56 different January anchors using the same observations from February onward. This tests the one-period rule for a particular port and selection of peaks. It cannot be used for navigation.

## What the follow-ups establish

The Galway test and the [7541 Jupiter–Saturn geometry](../../guides/disk-events.md#q216) moved from research to worked answers. In a geocentric DE441 calculation, a daily search and a six-hour check both find ten minima below 5° in 7500–7599. Of these, two meet the globe-overlap test. The February passage is partial and the June model hides Saturn’s globe. The calculation uses system barycenters and radius bounds. It omits rings and makes no forecast of local visibility. The century was chosen because of a reported pair, so it cannot establish an unbiased recurrence rate.

The [Gemini signal](../../guides/open-questions.md#open-300) remains open. Three ZTF filters independently show power near 0.78047 day. The longer-period model slightly improves held-out residuals in only one filter. The result cannot distinguish a pulsating star from a binary with similar eclipses. Check contamination and independent observations before assigning a class.

## Other ways to explore

| Guide | What to vary | What to check |
| --- | --- | --- |
| [Evening sky](../../guides/evening-sky.md) | Latitude, darkness, planet altitude | A night with no qualifying planet differs from a date without a complete dusk-to-dawn interval. |
| [Moon and eclipses](../../guides/lunar-paths.md) | Observer, altitude threshold, longitude frame | See which parts of totality are above the cutoff and how site and geocenter crossing times differ. |
| [Spin and seasons](../../guides/spin-lab.md) | Tilt, rotation, flattening and eccentricity | A circular orbit gives equal seasons. At zero tilt the pole traces no cone. |
| [Earth rotation](../../guides/clock-lab.md) | Date range, ranking direction and time scale | Formal errors overlap for many daily estimates. Step through 23:59:60 on 31 December 2016. |
| [Stellar signals](../../guides/signal-lab.md) | Gap cutoff, time spacing, trial period and dispersion | The TESS light curve is observed. The bundled radio pulse is simulated with a 500 ms period and dispersion measure 24 pc cm⁻³. |
| [Galactic patterns](../../guides/spiral-patterns.md) | Orbital and pattern rates | Match the two rates and the rigid pattern stops overtaking the star. These times are relative to a chosen starting geometry. |

## Reproduce the checks

Use the [local setup](../../README.md#run-locally). The site builds from the saved files. No source refresh is required. Run from the repository root.

~~~text
cargo fmt --check
cargo test --locked
python scripts/test_site_catalog.py
python scripts/build.py
node --test scripts/*.test.mjs
python scripts/check_sources.py
python scripts/check-question-coverage.py
python scripts/check-public-requests.py --browser
python scripts/check-site.py --browser
~~~

The [timeline tests](../../scripts/timeline-tides.test.mjs) compare the search with all 2,184 triples and 250 seeded examples of two to twelve series. [Browser tests](../../scripts/check_third_tools.py) exercise the 32 panels, chart rendering, file imports, rejected inputs, downloads, animation replay and transfer into the two overlap tools. The [MATLAB plotting function](../../web/plot_cadence.m) is downloadable. We tested the TSV data path and download. MATLAB execution was unavailable.

### Optional source refresh

These commands can contact external archives and replace generated files under `web/data`. Use a separate working copy to compare versions. Raw downloads remain outside the website. The research environment used Python 3.14, NumPy 2.4.1, SciPy 1.17.1, Astropy 8.0.1, Skyfield 1.55, pyerfa 2.0.1.5 and jplephem 2.24. Individual scripts use subsets of these dependencies.

| File or test | Commands from the repository root |
| --- | --- |
| [Galway highs](../../scripts/galway-highs.py) | `python scripts/galway-highs.py` |
| [Earth rotation](../../scripts/refresh-rotation.py) | `python scripts/refresh-rotation.py` downloads the latest C04. Supply a local C04 text file as the first argument to replay an older version. The bundled snapshot ends on 29 November 2026. |
| [T CrB](../../scripts/refresh-tcrb.py) | `python scripts/refresh-tcrb.py` reads the sector 51 FITS light curve. |
| [Halley star passes](../../scripts/halley-encounters.py) | `python scripts/halley-encounters.py` retrieves Horizons and Hipparcos rows. Use `--cached` after the first run. |
| [Persian Gulf](../../scripts/refresh-gulf.py) | `python scripts/de441.py --part gulf`, then `python scripts/refresh-gulf.py` |
| [Jupiter and Saturn](../../scripts/giant-disks.py) | `python scripts/de441.py --part giants`, then `python scripts/giant-disks.py`. Repeat the latter with `--step-hours 6` for the finer check. |
| Independent calculations | Run `python scripts/seasonal-harbors.py`, `python scripts/libration.py`, `python scripts/great-conjunction.py`, `python scripts/period-search.py` and `python scripts/gemini-period.py` separately. |

The [source catalog](../../guides/source-review.md#reuse-review) covers 47 packaged files including the six new ones. Nineteen retain unresolved reuse questions, including IERS C04 and the selected Hipparcos data. Review [provider credits](../../scripts/source-notices.json) and [distribution status](../../LICENSE.md) before sharing the package. A refreshed archive may change the results. Retain the catalog hashes, dates, time scales and processing choices when citing a run.
