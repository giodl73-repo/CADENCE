# CADENCE

CADENCE is an interactive research atlas for recurring patterns in the sky, oceans, and Earth history. Follow a motion, compare event dates, or test whether a match depends on a particular model or timing tolerance.

## Quick start

**[Open CADENCE in your browser](https://giodl73-repo.github.io/CADENCE/)**. Try [Find overlaps](https://giodl73-repo.github.io/CADENCE/overlap.html) for a dated comparison or [Moving stars](https://giodl73-repo.github.io/CADENCE/stars.html) for an interactive view of the Big Dipper.

The homepage starts with an editable perihelion and December-solstice comparison. Try a third event to see how many eligible window ends remain. Open the current search in the full explorer to inspect the timeline and save a research bundle.

You can recreate the example directly in Find overlaps.

1. Load **planetary, lunar and seasonal dates (1900–2100)**.
2. Select **Earth perihelion (ephemeris)** and **December solstice (ephemeris)**. Search through `2026-12-31` with a tolerance of `20` calendar days.
3. Inspect the latest matching window and the dates that support it. Change the tolerance, step to an earlier match, or download the research bundle to replay the search.

In Moving Stars, pick Dubhe and Mizar and search for a 20° separation to jump to the modeled crossing. The [explorer and guide directory](guides/index.md) pairs each interactive page with its methods. Search it for an everyday phrase such as “dense cloud” or “tide lag.” For help with date ranges, tolerance and replay, use the [overlap walkthrough](guides/overlap.md).

## Choose dates from different archives

In a [local build](#run-locally), open **Data sources → Event series**. Search by year, topic or event. Pick two or more series, choose a date range and select **Open in Find overlaps**. Selections stay checked when you change filters.

- [Try a three-way comparison](http://127.0.0.1:8075/sources/?view=events&example=eclipse). The loaded dates place lunar perigee on 7 April 2024 and New Moon and the solar eclipse on 8 April. Try a zero-day span. A solar eclipse requires New Moon geometry, so these matches have a physical dependence.
- [Check the Babylon eclipse](http://127.0.0.1:8075/sources/?view=events&example=babylon) to see how the reported Julian date compares with a model after calendar conversion.
- [Combine Mars crossings with other events](http://127.0.0.1:8075/planet-groups.html#mars-star). Choose **Try an eclipse and Mercury**, then **Compare used crossings**. [Repeat the three-event search](guides/overlap.md#a-three-event-search-with-mars) at four, five and six days.
- [Compare the M6 current and solstice](http://127.0.0.1:8075/sources/?view=events&example=ocean). Switch from **Possible** to **Guaranteed** to see how a monthly mean limits a same-day claim.

The [catalog walkthrough](guides/source-review.md) covers **47 data files** and **69 calendar series** with **52,851 dated records** across six downloadable archives. It explains [two dates near midnight](guides/source-review.md#near-midnight) where the model and USNO differ by one calendar day. Check [eight historical eclipse dates and nine 2026 planetary dates](guides/source-review.md#original-dates) against their sources. Browser calculations and local imports are outside those counts.

## Compare orbital cycles with ice ages

Open [Data sources → Age series](http://127.0.0.1:8075/sources/ages.html) in a local build. The [deep-time guide](guides/deep-time.md) covers **47 age series** and **2,047 records**. The three Galactic teaching motions are additional model choices. The picker keeps geological ages separate from calendar dates.

- [Try the Last Glacial Maximum](http://127.0.0.1:8075/deep-time.html?example=ice#deep-findings). The smallest window connecting the selected ice interval, marine isotope high and December-solstice perihelion crossing is 2,950 years for a possible match or 9,500 years for the complete ranges.
- [Compare all three orbital cycles](http://127.0.0.1:8075/deep-time.html?example=cycles#deep-findings). Change the tolerance and switch between the two LR04 chronologies. The same 109 ka isotope high moves to 113.02 ka. [See the counts and assumptions](guides/deep-time.md#changing-the-chronology). Both chronologies date the same samples. [Hold the orbital series fixed](guides/deep-time.md#moving-one-series) and see how often shifted isotope records do at least as well.
- [Test two cave records](http://127.0.0.1:8075/deep-time.html?example=caves#deep-findings). Both fit the orbit separately within 5,000 years. Requiring both together takes 5,298 years using sample spacing or 4,465 years using Nevada’s dating uncertainty. [Compare all 32 choices of highs and lows](http://127.0.0.1:8075/deep-time.html?example=caves#deep-directions), then [add marine isotopes](http://127.0.0.1:8075/deep-time.html?example=archives#deep-directions). The [methods guide](guides/deep-time.md#cave-records) explains what the ages measure and how often timing shifts match the closest fit.
- [Test six glacial terminations](http://127.0.0.1:8075/deep-time.html?example=terminations#deep-onsets). Check the published ranges, central dates and 1,000 alternative age histories. Include three partial or related events, shift earlier or later, and export the results. [How many onsets match?](guides/deep-time.md#glacial-termination-onsets)
- [Compare five definitions of a bright summer](http://127.0.0.1:8075/deep-time.html?example=sunlight#deep-onsets). Look for peaks near ice-age endings and [repeat the timing search](guides/deep-time.md#testing-the-lag-search) at other dates. For glacial severity, [compare 15 choices](http://127.0.0.1:8075/compare.html#severity-trials). [Why the strongest score needs a second look](guides/ice-ages.md#testing-15-choices)
- [Rank 36 orbital and sunlight choices](http://127.0.0.1:8075/deep-time.html?example=terminations#deep-trials). For the six-event example, 0.48% of shifted histories do as well when the precession and tilt pair is fixed. Allowing all 36 choices brings the share to 7.33%. [Check the assumptions and verify the CSV](guides/deep-time.md#testing-36-choices).
- **Save or replay** keeps the selected age records, model variants and results. Only the selected local age series travel in this file. Save each chronology separately. **Download table (CSV)** preserves the high and low combinations and links to each live calculation.

## Explore 300 public questions

The atlas has **245 worked answers** in 28 question guides. The [55 open research notes](guides/open-questions.md) identify the evidence still needed. Each question links to the discussion that prompted it. Methods and sources are in the linked answer.

In a [local build](#run-locally), [search all 300](http://127.0.0.1:8075/requests/) or open [Explorers and guides](http://127.0.0.1:8075/guides/). Search by phrase or number. Try “next ice age”, “Galway tide test” or **Q119** for a date when the Sun returned to a given altitude and azimuth. **Open comparison** goes directly to the controls. Pause an animation to save its frame in the page address. Local files stay in the current tab.

### Ten explorers for questions 201–300

[73 new additions](http://127.0.0.1:8075/requests/?batch=3&outcome=New+addition) cover the 45 guide requests, all 26 tool requests and two research follow-ups. Four questions already had coverage. The remaining [23 research notes](http://127.0.0.1:8075/requests/?batch=3&outcome=Open+question) include an independent [three-filter test of a star in Gemini](guides/open-questions.md#open-300). Several questions share a comparison.

| Read the guide | Questions | Try this in the local atlas |
| --- | ---: | --- |
| [Building a climate timeline](guides/climate-timeline.md) | 4 | [Try three climate records](http://127.0.0.1:8075/climate-timeline.html?sample=caves&age=336385&margin=2315#records) · Find the closest combination of dated events, keep their sources and export to Deep Time or MATLAB. |
| [Why the crest can outrun the water](guides/tidal-motion.md) | 5 | [Open](http://127.0.0.1:8075/tidal-motion.html#galway) · Pick one Galway high tide. See how often its repeating clock misses later measured peaks by over 15 minutes. |
| [From sunset to a dark sky](guides/evening-sky.md) | 9 | [Open](http://127.0.0.1:8075/evening-sky.html#empty) · Find nights with no visible planets and change the twilight or altitude cutoff. |
| [Moonrise, eclipses and lunar coordinates](guides/lunar-paths.md) | 11 | [Open](http://127.0.0.1:8075/lunar-paths.html#eclipse) · Find the next locally visible total lunar eclipse. Compare rise times and lunar longitude crossings. |
| [Transits, occultations and close misses](guides/disk-events.md) | 8 | [Open](http://127.0.0.1:8075/disk-events.html#giants) · Watch Jupiter cross Saturn twice in a model of 7541, then inspect the limits of the prediction. |
| [Planetary returns and ancient conjunctions](guides/return-search.md) | 4 | [Open](http://127.0.0.1:8075/return-search.html#configuration) · Choose planets and moons, set a tolerance and export approximate return dates to Find overlaps. |
| [Planetary poles, torques and seasons](guides/spin-lab.md) | 8 | [Open](http://127.0.0.1:8075/spin-lab.html#seasons) · Time each season on Mars, then explore how a moonless planet could precess. |
| [Earth rotation and time scales](guides/clock-lab.md) | 14 | [Open](http://127.0.0.1:8075/clock-lab.html#rotation) · Rank 23,709 Earth rotation estimates with their errors, or step through a leap second. |
| [Variable stars and pulsar signals](guides/signal-lab.md) | 10 | [Open](http://127.0.0.1:8075/signal-lab.html#star) · Inspect a gap in T Coronae Borealis observations or recover a pulse from simulated radio data. |
| [Spiral arms and Galactic motion](guides/spiral-patterns.md) | 4 | [Open](http://127.0.0.1:8075/spiral-patterns.html#arms) · Compare a winding spiral with a rigid pattern. Try corotation and check which crossings disappear. |

[Browse the latest 100 with sources](research/usability-2026-12-28/100-public-requests-201-300.md) · [Download results and comparison paths](research/usability-2026-12-28/public-cadence-results-201-300.csv) · [Reproduce the data checks](research/usability-2026-12-28/third-study-results.md)

[Are we running out of new questions?](research/usability-2026-12-28/question-yield.md) In the ranked sample, the first 45 questions spanned 29 work areas. The next 45 added three. Ten more came from separate community searches. The [361-hit screening log](http://127.0.0.1:8075/requests/screening.html) keeps the initial assessments separate from later results.

### Ten explorers for questions 101–200

Try [Q148](guides/climate-records.md#q148) to compare the ice record with Earth’s orbit. Tap either plot to select an age, then use the slider to step through neighboring observations.

| Guide | Questions | Try this in the built atlas |
| --- | ---: | --- |
| [Precession and Earth orientation](guides/reference-frames.md) | 11 | Compare equator and orbital pole motion, then inspect the difference between two nutation series in `orientation.html`. |
| [Same sky, different dates](guides/local-observing.md) | 11 | Lock each day to sunrise or find the last matching solar position in `sky-calendar.html`. |
| [Eclipse records](guides/eclipse-records.md) | 8 | Rank a lunar eclipse or export solar eclipses for one location to an iCalendar file in `eclipse-records.html`. |
| [Tides and currents](guides/tides-and-currents.md) | 7 | Compare perigee and spring tides, then change latitude in the equilibrium model in `ocean-rhythms.html`. |
| [Sunlight, temperature and ice](guides/climate-records.md) | 8 | Compare the 41,000-year and 100,000-year rhythms across two parts of the ice record in `climate-records.html`. |
| [Planet groups and Jupiter’s moons](guides/planet-geometry.md) | 9 | [Test the 79-year Mars pattern](http://127.0.0.1:8075/planet-groups.html#mars-star) against seven stars. Export crossings to **Find overlaps**. |
| [Meteor rates, sunspots and reversals](guides/meteor-activity.md) | 6 | Animate the Perseid viewing map or inspect the latitude of sunspot belts in `activity.html`. |
| [Through the Milky Way](guides/galactic-frames.md) | 7 | View the same five stars from the Sun and the Galactic center in `galactic-frames.html`. |
| [Starlight and timing](guides/light-curves.md) | 9 | Fold real Kepler measurements at half a candidate’s period and compare alternating dips in `light-curves.html`. |
| [Historical skies and calendars](guides/historical-clocks.md) | 4 | Compare the sky 355 and 365 days after a date in 1582 in `historical-sky.html`. |

### Eight guides for questions 1–100

| Read the guide | Questions | Try this comparison in the built atlas |
| --- | ---: | --- |
| [Earth’s orbit and dates](guides/earth-time.md) | 9 | In **Solar time and the seasons**, move the aphelion–solstice limit from 24 to 23 hours. Which year qualifies last? |
| [Solar time and the local sky](guides/solar-sky.md) | 10 | Use **The local sky** to test a six-planet morning from Prague and change the twilight cutoff. |
| [Ice ages and carbon](guides/climate-questions.md) | 11 | Compare summer peaks with glacial endings, move perihelion half an orbit or check whether a regional date overlaps the Younger Dryas. |
| [Moon and eclipses](guides/moon-questions.md) | 16 | [Compare three lunar months](http://127.0.0.1:8075/lunar.html#ancient-month) on one clock or [vary Earth’s eccentricity](http://127.0.0.1:8075/lunar.html#month-orbit) to see how it changes one month. |
| [Ocean and atmosphere](guides/ocean-questions.md) | 12 | In **Oceans and ENSO**, switch indices, inspect a current spectrum or fit a pressure record. |
| [Planetary conjunctions and resonance](guides/planet-questions.md) | 10 | In **Planetary returns**, tighten the angular limit on Venus, Jupiter and Regulus. |
| [Stellar motion and the Sun](guides/star-questions.md) | 13 | In **Stars across time and space**, reconstruct Orion at a different epoch, then change the observer’s planet. |
| [Magnetism, meteors and calendars](guides/sky-history.md) | 7 | Compare reversal intervals, the nodes of three meteor parent orbits and Gregorian month lengths. |

The [first collection](research/usability-2026-12-28/coverage-plan.md) has 74 planned additions, three follow-ups on [skipped summer peaks](guides/climate-questions.md#q30), [ancient lunar months](guides/moon-questions.md#q41) and [orbital eccentricity](guides/moon-questions.md#q43), 11 earlier answers and 12 research notes. The [second collection](research/usability-2026-12-28/100-more-public-cadence-requests.md) adds 37 guide requests, 38 tool requests and a [Mars follow-up](guides/planet-geometry.md#q154) alongside four earlier answers and 20 research notes. Several requests share controls. The counts measure coverage of the selected questions.

In the built atlas, choose **76 new additions** from **Explorers and guides**. The request index filters by collection, original route, subject or current result. Copy the page address to share those filters. [Results for 101–200](research/usability-2026-12-28/public-cadence-results-101-200.csv) · [How the requests were selected](research/usability-2026-12-28/request-methods.md)

## Start with a research question

| Question | Open on the built site | What you can compare |
|---|---|---|
| When did these events last happen together? | **Find overlaps** · `overlap.html` | Select dated series, a cutoff, and a tolerance. View matches, test a circular-shift baseline, or download a research bundle that replays the selected records and saves imported TSVs. |
| Were the bodies close together in the sky? | **Sky conjunctions** · `conjunctions.html` | Search two or three bodies from a named site or coordinates. Inspect all pairwise angles, altitude and twilight at the modeled approach, then send its UTC date to Find overlaps. |
| How has a familiar star pattern changed? | **Moving stars** · `stars.html` | Compare the Big Dipper with its Hipparcos reference shape and inspect changes in all 21 star-pair angles. |
| Does an alignment persist across deep-time models? | **Deep Time Overlaps** · `deep-time.html` | Combine dated Earth-history records with 27 variants of a Galactic teaching model. Inspect supporting age ranges, phase maps and shifted comparisons. |
| When was Earth closest to the Sun, relative to the seasons? | **Earth explorer**, **Climate comparison**, **Orbital pole** · `index.html`, `compare.html`, `pole.html` | Animate Earth’s axis, orbit, and seasonal perihelion. Use the annual event archive for calendar-date comparisons, or load the linked IMCCE orbital solutions to explore paleoclimate timing. |
| How do the annual pole motion and Chandler wobble show up in observations? | **Observed polar motion** · `pole.html#observed-polar-motion` | Load the daily IERS Earth-orientation record and compare the two peaks across time windows. |

## Explore the rest of the atlas

- **Lunar motion, eclipses, and meteor showers.** Lunar nodes and apsides, standstills, libration at Full Moon, nutation, eclipse geometry, local solar-eclipse returns, Saros maps, historical eclipse reports, and dark-sky windows near meteor-shower maxima. [Lunar guide](guides/lunar.md) · [Eclipse geometry](guides/eclipse-geometry.md) · [Saros maps](guides/saros-map.md) · [Observing cadences](guides/observing-cadences.md)
- **Planetary precessions and resonances.** Solar conjunctions, oppositions and transits, changing Earth pole stars, spin-axis alignment, 3D orbital planes and perihelia, and the Laplace phase of Jupiter’s inner moons. [Planetary guide](guides/planetary.md) · [Orbital precession](guides/planet-precessions.md) · [Spin poles](guides/spin-poles.md) · [Galilean moons](guides/galilean.md)
- **Exoplanet transit clocks.** Compare TRAPPIST-1 and HD 110067 by transit midpoint or shared time in transit. Inspect 159 observed Spitzer timings, period fits, observing-window effects, and prediction and shuffle checks. [Transit comparisons](guides/exoplanet-transits.md) · [Timing periods](guides/transit-periods.md)
- **The Sun and other galaxies.** Explore Sun–barycenter motion, 2023–2025 near-Earth magnetic sector shifts, the Sun’s orbit in two published Galactic potentials, observed galaxy rotation curves, S2 precession, stellar flybys, and Local Group trajectory examples. [Solar and magnetic boundaries](guides/solar-galactic.md) · [Galactic motions](guides/galactic-cadences.md)
- **Taurids and historical timekeeping.** Compare Taurid geometry with selected survey records. Explore the Antikythera mechanism, Maya Calendar Round and Venus arithmetic, Chinese solar terms, Hebrew intercalation, and calculated Islamic month starts alongside local observance reports. [Taurids](guides/taurids.md) · [Historical inventory](guides/history.md) · [Calendar cadences](guides/calendar-cadences.md)
- **Ocean cadences.** Compare seasonal current profiles, run the M6 mooring and solstice example, or compare measured and predicted harbor tides around a lunar phase. [Ocean guide](guides/ocean-cadences.md)

## Coverage and evidence

- The optional **1900–2100** ephemeris archive contains **26,682 dated entries in 34 series**. The optional **2000 BCE–3000 CE** NASA eclipse archive contains **23,962 modeled solar and lunar eclipse dates**.
- [Climate comparison](http://127.0.0.1:8075/compare.html#inspect-climate) loads La2004 and a **5–798 ka BP** sea-level reconstruction together. Select an age to read both values. The long-cycle view covers 2 million years and accepts the full file for up to 8 million years. The orbital-pole explorer uses La2010a for orbital-plane evolution and dated glacial benchmarks. [Climate methods](guides/ice-ages.md)
- [Remove one condition at a time](http://127.0.0.1:8075/deep-time.html?example=caloric#deep-omissions) to see what each series contributes. Keep the glacial onsets fixed, then inspect the dates that qualify when you omit obliquity, climatic precession or the brightest half-year. [Method and CSV key](guides/deep-time.md#removing-one-condition)
- [Skipped summer peaks](http://127.0.0.1:8075/compare.html#skipped-peaks) counts in both directions. Five of six full glacial endings can fit near a June sunlight peak at 65° N, yet only five of 30 peaks fit a full ending. Change the 5,000-year tolerance, event list or summer measure, then compare earlier sea level. [Method and table checks](guides/ice-ages.md#counting-skipped-peaks)
- **Solar motion** includes 3,361 monthly JPL Horizons positions from January 1750 to January 2030. **Deep Time Overlaps** searches a sparse source-linked Earth-history catalog over 0–550 Ma and keeps its modeled Galactic variants explicit. [Solar motion](guides/solar-galactic.md) · [Deep-time methods](guides/deep-time.md)
- The guides distinguish observations, published fits, numerical ephemerides, teaching models, and open hypotheses. Calendar-date comparisons use UTC or the source’s modeled UT convention. Climate comparisons record their age scale and epoch. Exoplanet timings retain BJD<sub>TDB</sub>. Each result is conditional on the loaded records, measurement bounds, and comparison rule. [Catalog and contribution guide](guides/catalog-records.md)

## What remains

- **Climate replication.** The phase check propagates 1,000 joint age models and runs a 100,000-trial stochastic significance test. The profile-uncertainty path accepts sampled isotope profiles. Reproducing the published joint result requires access to those profiles or the inputs to regenerate them. [Climate replication methods](guides/ice-ages.md#reproducing-the-published-phase-statistic)
- **Historical Galactic and Taurid reconstructions.** The Galactic explorer compares two published potentials and reports sensitivity to measured solar inputs. Correlated solar uncertainties, time-dependent spiral structure and Galactic magnetic boundary crossings remain open. The Taurid baseline recovers 113 observed branch detections in 2015. The modeled particle and survey exposure records are needed for a rate comparison. [Galactic methods](guides/galactic-cadences.md#published-potential-comparison) · [Taurid methods](guides/taurids.md#linking-a-stream-model-to-observed-returns)
- **Cross-catalog research and release.** Find overlaps links identify the built dataset snapshot. Calendar bundles include selected records, archive credits and full copies of imported files. Review them before sharing. The generated `data/catalog.json` links each packaged file to clocks, methods, source notices and file hashes. The [reuse review](guides/source-review.md#reuse-review) identifies 19 files needing further checks. The [licensing status](LICENSE.md) also covers original work.

The [research roadmap](PRODUCT_PLAN.md) expands these priorities. The [wave record](context/waves/2026-12-27-orbital-atlas/WAVE.md) links to implementation and verification notes.

## Run locally

~~~sh
rustup target add wasm32-unknown-unknown
python -m pip install -r scripts/requirements.txt
python scripts/build.py
python -m http.server 8075 --bind 127.0.0.1 --directory dist
~~~

Open [CADENCE](http://127.0.0.1:8075/), [data sources](http://127.0.0.1:8075/sources/), [event series](http://127.0.0.1:8075/sources/?view=events), [age series](http://127.0.0.1:8075/sources/ages.html) or [the 76 additions in the second study](http://127.0.0.1:8075/requests/?batch=2&outcome=New+addition).

## Validate a build

The build creates a static site in `dist/`. Node.js 22 or newer runs the JavaScript checks. The [Pages workflow](.github/workflows/pages.yml) also checks the site under a project URL prefix.

~~~sh
cargo fmt --check
cargo test --locked
python scripts/test_site_catalog.py
node --test scripts/*.test.mjs
python scripts/check_sources.py
python scripts/check-mars-patterns.py
python scripts/check-question-coverage.py
python scripts/check-public-requests.py
python scripts/check-site.py
~~~

Run the build before the JavaScript tests so they can load the compiled Rust model and cross-check the calendar index against all six archives. The source check prints the unresolved providers by file. The [charter](CHARTER.md) defines the research scope and evidence standards.

The Pages workflow also runs browser checks. To repeat them locally, install `playwright==1.57.0`, run `python -m playwright install chromium`, then run `python scripts/check-site.py --browser` and `python scripts/check-public-requests.py --browser`. These exercise the explorer controls, downloads, all 300 answer and research searches by wording and number, the 300-question index and the screening log at four widths. The source checks compare the saved discussion URLs with the question banks. They work offline.
