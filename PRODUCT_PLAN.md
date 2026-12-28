# Product plan

CADENCE combines source-linked records, interactive comparisons, and reproducible checks. Use the [README](README.md) to find the current views and the [wave record](context/waves/2026-12-27-orbital-atlas/WAVE.md) for implementation history. Each new cadence follows the [catalog record guide](guides/catalog-records.md).

## 1. Make the climate comparisons reproducible end to end

- Extend coverage from the current sea-level reconstruction and selected glacial benchmarks to additional independently dated ice-core, isotope, and sea-level records. Record normalization, coverage, age scale, and whether the chronology was orbitally tuned.
- The glacial phase check reproduces the nominal Hobart et al. statistics and propagates 1,000 joint age models at fixed depths. Extend it to sampled isotope profiles and the published stochastic null, then propagate age ensembles through timing overlaps and lead–lag estimates. [Climate replication methods](guides/ice-ages.md#reproducing-the-published-phase-statistic)
- Extend comparisons of terrestrial climate and insolation across more long eccentricity and obliquity cycles. The existing orbit-only long-beat view already reads up to 8 million years of La2004 input.

## 2. Replace selected teaching scenarios with source-constrained histories

- The Galactic explorer compares midplane, radial and azimuth events in two published potentials at a fixed solar phase point. Extend the comparison to measured position and velocity uncertainties and time-dependent spiral structure. [Galactic methods](guides/galactic-cadences.md#published-potential-comparison)
- Link a published Taurid integration and particle selection to the observed return ledger. Reconcile survey exposures before comparing encounter counts or assigning ancient dates. [Taurid research guide](guides/taurids.md)
- The 2024 OMNI pilot provides dated, persistent near-Earth sector polarity shifts. Extend coverage and validate against independently identified heliospheric current-sheet crossings. Galactic reversal surfaces separately require constraints on location and velocity. [Magnetic boundaries guide](guides/solar-galactic.md)
- Extend planetary and lunar orientation work where longer integrations, additional precession terms, or published covariance information justify the requested time range. Document the model's range and reference frame alongside each event series.

## 3. Make complex comparisons easier to share and audit

- Build a searchable inventory of event series with time scale, coverage, provenance, measurement and model type, and license or reuse terms.
- Find overlaps links carry the build snapshot from the dataset manifest. Extend snapshot support to other comparisons and provide reusable research inputs for local imports. Keep explicit clock conversions for comparisons spanning calendar dates, geological ages, and barycentric times.
- Expand research checks for record coverage, alternative definitions, model sensitivity, and chance coincidences. Preserve negative results and show assumptions behind reference statistics.

## 4. Prepare a reproducible first public release

- The [charter](CHARTER.md) covers exoplanets and other galaxies. Resolve the [software and content licensing status](LICENSE.md) and the remaining dataset-by-dataset reuse terms in the manifest.
- Establish the repository remote, initial reviewed history, versioned release and approved Pages publication. Update portfolio registration as appropriate. [Repository context](CONTEXT.md)
- The Pages workflow runs the Rust and JavaScript checks, verifies artifact hashes under the project URL prefix, and opens a shared query in Chromium. Extend the browser smoke coverage as new flagship paths stabilize.
