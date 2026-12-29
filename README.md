# CADENCE

CADENCE is an interactive research atlas for recurring patterns in the sky, oceans, and Earth history. Follow a motion, compare event dates, or test whether a match depends on a particular model or timing tolerance.

## Quick start

**[Open CADENCE in your browser](https://giodl73-repo.github.io/CADENCE/)**. Try [Find overlaps](https://giodl73-repo.github.io/CADENCE/overlap.html) for a dated comparison or [Moving stars](https://giodl73-repo.github.io/CADENCE/stars.html) for an interactive view of the Big Dipper.

The homepage starts with an editable perihelion and December-solstice comparison. Try a third event to see how many eligible window ends remain. Open the current search in the full explorer to inspect the timeline and save a research bundle.

To recreate the example directly in Find overlaps:

1. Load **planetary, lunar and seasonal dates (1900–2100)**.
2. Select **Earth perihelion (ephemeris)** and **December solstice (ephemeris)**. Search through `2026-12-31` with a tolerance of `20` calendar days.
3. Inspect the latest matching window and the dates that support it. Change the tolerance, step to an earlier match, or download the research bundle to replay the search.

In Moving Stars, pick Dubhe and Mizar and search for a 20° separation to jump to the modeled crossing. The [explorer and guide directory](guides/index.md) pairs each interactive page with its methods. Search it for an everyday phrase such as “dense cloud” or “tide lag.” For help with date ranges, tolerance and replay, use the [overlap walkthrough](guides/overlap.md).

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
- **Climate comparison** includes a **5–798 ka BP** sea-level reconstruction. Loading La2004 adds orbital and insolation comparisons and a long-beat view of up to 8 million years of orbital values. La2010a adds orbital-plane evolution and comparisons with selected dated glacial benchmarks. [Climate methods](guides/ice-ages.md)
- **Solar motion** includes 3,361 monthly JPL Horizons positions from January 1750 to January 2030. **Deep Time Overlaps** searches a sparse source-linked Earth-history catalog over 0–550 Ma and keeps its modeled Galactic variants explicit. [Solar motion](guides/solar-galactic.md) · [Deep-time methods](guides/deep-time.md)
- The guides distinguish observations, published fits, numerical ephemerides, teaching models, and open hypotheses. Calendar-date comparisons use UTC or the source’s modeled UT convention. Climate comparisons record their age scale and epoch. Exoplanet timings retain BJD<sub>TDB</sub>. Each result is conditional on the loaded records, measurement bounds, and comparison rule. [Catalog and contribution guide](guides/catalog-records.md)

## What remains

- **Climate replication.** The phase check propagates 1,000 joint age models and runs a 100,000-trial stochastic significance test. The profile-uncertainty path accepts sampled isotope profiles. Reproducing the published joint result requires access to those profiles or the inputs to regenerate them. [Climate replication methods](guides/ice-ages.md#reproducing-the-published-phase-statistic)
- **Historical Galactic and Taurid reconstructions.** The Galactic explorer compares two published potentials and reports sensitivity to measured solar inputs. Correlated solar uncertainties, time-dependent spiral structure and Galactic magnetic boundary crossings remain open. The Taurid baseline recovers 113 observed branch detections in 2015. The modeled particle and survey exposure records are needed for a rate comparison. [Galactic methods](guides/galactic-cadences.md#published-potential-comparison) · [Taurid methods](guides/taurids.md#linking-a-stream-model-to-observed-returns)
- **Cross-catalog research and release.** Find overlaps links identify the built dataset snapshot, and downloaded bundles embed the records used in a comparison. The generated `data/catalog.json` lists bundled data, guide links, clocks, reuse status and hashes. Publication, portfolio registration, and license decisions are tracked in the [project context](CONTEXT.md) and [licensing status](LICENSE.md).

The [research roadmap](PRODUCT_PLAN.md) expands these priorities. The [wave record](context/waves/2026-12-27-orbital-atlas/WAVE.md) links to implementation and verification notes.

## Run locally

~~~sh
rustup target add wasm32-unknown-unknown
python -m pip install -r scripts/requirements.txt
python scripts/build.py
python -m http.server 8000 --directory dist
~~~

Open <http://localhost:8000/>.

## Validate a build

The build creates a static site in `dist/`. Node.js 22 or newer runs the JavaScript checks. The [Pages workflow](.github/workflows/pages.yml) also checks the site under a project URL prefix.

~~~sh
cargo fmt --check
cargo test --locked
node --test scripts/*.test.mjs
python scripts/check-site.py
~~~

Run the build before the JavaScript tests so they can load the compiled Rust model. The [charter](CHARTER.md) defines the research scope and evidence standards.

The Pages workflow also runs the project-prefix browser check. To repeat it locally, install `playwright==1.57.0`, run `python -m playwright install chromium`, then run `python scripts/check-site.py --browser`.
