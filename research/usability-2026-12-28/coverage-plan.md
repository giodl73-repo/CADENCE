# Coverage of the 100 public CADENCE questions

**All 74 planned additions are implemented in the local build.** Three follow-ups on [skipped peaks, Q30](../../guides/climate-questions.md#q30), [ancient lunar months, Q41](../../guides/moon-questions.md#q41) and [orbital eccentricity, Q43](../../guides/moon-questions.md#q43) bring the total to 88 answers, counting the 11 already covered at the start. The [12 remaining questions](../../guides/open-questions.md) have research notes that explain the evidence or decisions still needed.

[Review the 100 results](public-cadence-results.csv) · [Browse the guides](../../guides/index.md#questions) · [See requests 101–200](100-more-public-cadence-requests.md)

The [original assessment](public-cadence-coverage.csv) keeps its historical classifications. Each question was assigned to one package or a separate research need. The table below records that initial scope.

| Addition | Questions | Scope |
| --- | ---: | --- |
| Precision ephemerides and time scales | 8 | Compare Earth and Earth–Moon barycenter apsides, publish solver time scales and validity windows, and add orbital geometry explanations. Report ancient 24-hour matches only when timing precision supports them. |
| Solar time and local sky visibility | 10 | Offer local day lengths, solstice clock times where supported, analemmas, altitude and brightness. Show geometric visibility for a named site without inferring weather. |
| Ice-age comparisons and guides | 8 | Add published glaciation scenarios, orbital equations and worked comparisons with dated markers or regional proxies. Carry dating uncertainty through the comparison. |
| Lunar and eclipse event search | 12 | Add eclipse catalog queries and a worked search across eclipses, perigees and equinoxes. Record search ranges, tolerances, visibility geometry and relevant time assumptions. |
| Ocean and atmospheric cadences | 11 | Add sourced climate indices and worked examples for station response, forecast skill and spectral analysis. Keep measured series and modeled estimates labeled. |
| Planetary conjunctions and resonances | 9 | Add named bodies, observer settings and event tolerances. Add worked examples for resonance and timing data. |
| Stellar motion and reference frames | 10 | Show proper motion, coordinate transforms, uncertainty and effects of viewpoint. Declare the supported propagation interval and frame assumptions. |
| Solar activity, meteors and calendars | 6 | Add concise sourced guides for geomagnetic reversals, meteor parent bodies, Earth encounters and historical calendar rules. |

## What readers can do now

| Package | New IDs | Guide and reproducible check |
| --- | --- | --- |
| Orbits and time | 2–4, 6, 8–10, 15 | [Earth’s orbit](../../guides/earth-time.md) compares two centers, labels TDB and tests ancient aphelia against modeled December solstices. Compare 23, 24 and 25 hours. |
| Local sky | 7, 11–14, 44, 64, 66, 71, 77 | [Solar time and the sky](../../guides/solar-sky.md) compares clock errors and daylight, planet visibility, and moonrise with sunset. Change the Prague twilight limit. |
| Climate | 16, 18, 19, 22, 23, 27–29 | [Ice ages and carbon](../../guides/climate-questions.md) compares insolation scenarios and local dates with Greenland boundaries. Toggle counting errors. |
| Moon | 31, 32, 35–40, 42, 45–47 | [Lunar windows](../../guides/moon-questions.md) tests limb lighting, folded declination turns, 423 modeled umbral windows and eclipse path sensitivity. Question 39 now has a calculated range and a disclosed grazing discrepancy. |
| Oceans | 50–59, 61 | [Oceans and atmosphere](../../guides/ocean-questions.md) compares ONI and RONI classifications, measured M6 current spectra and a pressure exercise with synthetic or local input. |
| Planets | 63, 65, 67, 69, 70, 72–74, 78 | [Planetary returns](../../guides/planet-questions.md) tests angular thresholds over two millennia and compares conjunction definitions. |
| Stars | 79–83, 85, 88–91 | [Stellar motion](../../guides/star-questions.md) compares moving stars in fixed and evolving frames, uncertainty and solar motion. Switch observing planets. |
| Magnetism, meteors and calendars | 62, 94–96, 98, 99 | [Sky history](../../guides/sky-history.md) compares reversal gaps, shower parent orbits and calendar conventions. Test 2000 and 2100. |

Questions 46 and 65 share the first-to-last inclusive time rule. The [eclipse, perigee and equinox search](../../guides/eclipse-geometry.md#find-the-latest-eclipse-perigee-and-equinox-overlap) changes between 27 and 28 hours for the worked 2015 case. The [great conjunction and solstice search](../../guides/conjunctions.md#jupitersaturn-conjunctions-near-solstices) changes between eight and nine hours for 2020.

## Verification

Build the site first, then run the following commands from the repository root with the browser dependencies in the [README](../../README.md#validate-a-build).

~~~sh
python scripts/check-question-coverage.py
python scripts/check-site.py --browser
~~~

The first check reconciles the original prompts, links, classifications, headings and generated results. Use its `--write` switch only to update the separate results file. The browser check enters each full prompt, verifies its first destination and exercises interactive examples under the project prefix. These checks measure traceability and software behavior. Scientific confidence depends on the sources, clocks, model limits and comparisons stated in each guide.
