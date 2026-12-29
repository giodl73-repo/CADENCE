# Product plan

CADENCE combines source-linked records, interactive comparisons, and reproducible checks. Use the [README](README.md) to find the current views and the [wave record](context/waves/2026-12-27-orbital-atlas/WAVE.md) for implementation history. Each new cadence follows the [catalog record guide](guides/catalog-records.md).

## 1. Make the climate comparisons reproducible end to end

- Extend coverage from the current sea-level reconstruction and selected glacial benchmarks to additional independently dated ice-core, isotope, and sea-level records. Record normalization, coverage, age scale, and whether the chronology was orbitally tuned.
- The glacial phase check reproduces the nominal Hobart et al. statistics, propagates 1,000 joint age models at fixed depths, and tests a 100,000-trial stochastic null. Obtain the paired isotope profile draws for the full joint check, then extend age ensembles to timing overlaps and lead–lag estimates. [Climate replication methods](guides/ice-ages.md#reproducing-the-published-phase-statistic)
- Extend comparisons of terrestrial climate and insolation across more long eccentricity and obliquity cycles. The existing orbit-only long-beat view already reads up to 8 million years of La2004 input.

## 2. Replace selected teaching scenarios with source-constrained histories

- The Galactic explorer compares midplane, radial and azimuth events in two published potentials with one-input-at-a-time solar state sensitivity. Extend to joint solar uncertainties and time-dependent spiral structure. [Galactic methods](guides/galactic-cadences.md#published-potential-comparison)
- The Taurid guide links the published A4 integration and verifies the 2015 branch counts and longitude bins. Obtain particle records and reconcile survey exposures before estimating encounter rates or assigning ancient dates. [Taurid research guide](guides/taurids.md)
- The 2023–2025 OMNI catalog has been cross-checked against the archived SBCross series, including the Wind electron subset. Review unmatched events before expanding the catalog further. Galactic reversal surfaces separately require constraints on location and velocity. [Magnetic boundaries guide](guides/solar-galactic.md)
- Deep Time Overlaps compares proposed cloud encounters with marine iron-60 deposition and climate markers. The Eltanin recovery check varies mixing widths, age offsets, and exposure shape. Neither Pacific magnetic proxy passed the background test in E49-53. Obtain the paired 2–3 Ma Site 1021 data and constrain sediment mixing and chronology before attempting attribution. [Pulse-shape comparison](guides/solar-galactic.md#does-pulse-shape-change-the-eltanin-result)
- Extend planetary and lunar orientation work where longer integrations, additional precession terms, or published covariance information justify the requested time range. Document the model's range and reference frame alongside each event series.

## 3. Make complex comparisons easier to share and audit

- Build a searchable inventory of event series with time scale, coverage, provenance, measurement and model type, and license or reuse terms.
- Find overlaps links carry the build snapshot and downloadable research bundles replay the selected event records and retain local imports. Extend replay support to other comparisons and keep explicit clock conversions for calendar dates, geological ages, and barycentric times.
- Expand research checks for record coverage, alternative definitions, model sensitivity, and chance coincidences. Preserve negative results and show assumptions behind reference statistics.

## 4. Prepare a reproducible first public release

- The [charter](CHARTER.md) covers exoplanets and other galaxies. Resolve the [software and content licensing status](LICENSE.md) and the remaining dataset-by-dataset reuse terms in the manifest.
- Establish the repository remote, initial reviewed history, versioned release and approved Pages publication. Update portfolio registration as appropriate. [Repository context](CONTEXT.md)
- The Pages workflow runs the Rust and JavaScript checks, verifies artifact hashes under the project URL prefix, and opens a shared query in Chromium. Extend the browser smoke coverage as new flagship paths stabilize.
