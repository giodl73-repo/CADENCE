# Licensing status

Distribution terms await confirmation by the rights holder. The TRACKER mixed-repository defaults under consideration are MIT for original software and CC BY-NC 4.0 for substantial original content. Cited source material and future imported datasets carry their own terms.

The [dataset manifest](scripts/datasets.json) connects each packaged file to [provider notices](scripts/source-notices.json). Build the site to see the sources, clocks and hashes in `dist/data/catalog.json`. Run `python scripts/check_sources.py` to list the outstanding providers by file. The [review guide](guides/source-review.md#reuse-review) describes the 29 December 2026 check and separate work needed for inline data. Documentation of terms does not give blanket permission to redistribute the package.

The bundled [Astronomy Engine 2.1.19](web/vendor/astronomy-engine-2.1.19.js) retains Don Cross’s MIT notice. Other software used to generate scientific outputs is identified in the source notices. These third-party notices do not determine the license for CADENCE’s original work.

The [Galway comparison](guides/tidal-motion.md#q229) uses the Marine Institute, Ireland, [Irish National Tide Gauge Network](https://erddap.marine.ie/erddap/tabledap/IrishNationalTideGaugeNetwork.html) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). CADENCE filtered the Galway Port samples by quality and derived high-water times with three local windows. Keep the credit, changes and [license information](https://erddap.marine.ie/erddap/tabledap/IrishNationalTideGaugeNetwork.das) with the results.

The cycle dates in `cadence-history.tsv` and `butterfly.json` include [WDC-SILSO, Royal Observatory of Belgium, Brussels](https://sidc.be/SILSO/citations) data under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). CADENCE converts selected monthly extrema to intervals and cycle markers. Keep the noncommercial restriction with the relevant inputs.

The [Spratt and Lisiecki sea-level stack, version 2](https://doi.pangaea.de/10.1594/PANGAEA.979830) and [Lisiecki and Raymo’s LR04 appendix](https://doi.pangaea.de/10.1594/PANGAEA.701576) each specify [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). CADENCE retains the sea-level table and converts the first 1,251 LR04 rows to JSON. The climate file includes other inputs with separate terms.

The [M6 velocity example](guides/ocean-questions.md#q57) uses a subset of [Darelius et al. (2024), PANGAEA.964717](https://doi.org/10.1594/PANGAEA.964717), distributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). CADENCE selected a continuous pair of horizontal velocity components and converted the samples to JSON. The analysis uses those values to estimate a spectrum.
