---
skill: discover-websearch
topic: dataset-reuse
date: 2026-12-29
claims_checked: 5
confirmed: 4
---

# Evidence behind the source catalog

This review samples high-impact decisions in the [source notices](../../../scripts/source-notices.json). It records provider statements and uncertainties. See the [file-level review](../../../guides/source-review.md) for scope and outstanding decisions.

## Questions checked

| Claim | Prompt for the check | Consequence |
|---|---|---|
| 1. PANGAEA assigns different attribution versions to the sea-level and M6 records. | Both ship in the same atlas. | A shared blanket label could give the wrong version. |
| 2. The LR04 uncertainties have two labels, with independent support for standard error. | The appendix and the climate chart disagree in wording. | Rescaling could change the plotted uncertainty. |
| 3. The SSD and eclipse services give different credit instructions. | Both are associated with NASA. | A generic agency credit can omit the original producer. |
| 4. SILSO publishes a noncommercial term. | Both publication formats carry cycle dates. | Converting a month into a date range could hide the provider notice. |
| 5. Public CDS metadata explicitly permit redistributing the extracted TRAPPIST-1 timings. | The table and article have distinct identifiers. | Public access alone leaves the scope of reuse open. |

## Searches and findings

### 1. Repository versions

- `site:doi.pangaea.de 979830 Spratt Lisiecki 2025 version 2 License Creative Commons` located the [2025 sea-level record](https://doi.pangaea.de/10.1594/PANGAEA.979830). It calls this release “version 2” and names “Creative Commons Attribution 3.0 Unported”. Keep that edition and DOI with the table.
- `site:doi.pangaea.de PANGAEA.964717 Darelius M6 Current velocity Creative Commons license` located the [M6 mooring record](https://doi.pangaea.de/10.1594/PANGAEA.964717). It names “Creative Commons Attribution 4.0 International”. The [license](https://creativecommons.org/licenses/by/4.0/) says “indicate if changes were made”. Both the selected velocity samples and the derived months need a transformation note.
- The [LR04 appendix](https://doi.pangaea.de/10.1594/PANGAEA.701576) also specifies “CC-BY-3.0”. That field belongs to the isotope input only.

Verdict **CONFIRMED**.

### 2. What does the third LR04 number measure?

- `site:lorraine-lisiecki.com LR04 stack 'standard error' error 0.06 δ18O stack 2005` found the [paper, paragraph 49](https://lorraine-lisiecki.com/LisieckiRaymo2005.pdf#page=15). Its “average standard error of only 0.06‰” supports the interpretation of the [author table](https://www.lorraine-lisiecki.com/LR04stack.txt).
- `site:ncei.noaa.gov global stack LR04 Lisiecki Raymo standard error oxygen stack data 57 2005` led to the [NOAA variable definitions](https://www.ncei.noaa.gov/access/paleo-search/study/5847), which give “one standard error”. The [PANGAEA label](https://doi.pangaea.de/10.1594/PANGAEA.701576) reads “δ18O, standard deviation”.
- The [local numeric check](../../../scripts/refresh-climate-records.py) matched the age, isotope value and uncertainty in all 2,115 rows between the two downloads. The chart keeps 1,251 rows. The [guide](../../../guides/climate-records.md#q148) explains the discrepancy and retains the original numbers.

Verdict **CONFIRMED**. The discrepancy is in the descriptions.

### 3. NASA-affiliated services

- `site:ssd.jpl.nasa.gov use rights credit publications JPL data Horizons terms permission public domain solar system ephemerides` found the [Solar System Dynamics FAQ](https://ssd.jpl.nasa.gov/faq.html). It states “The data provided on this site are considered public domain.” The following text asks for a citation and rules out implied endorsement.
- `site:eclipse.gsfc.nasa.gov credit eclipse predictions disclaimer reproduction “Please credit”` led to the [eclipse copying notice](https://eclipse.gsfc.nasa.gov/SEpubs/copyright.html). Its “Please credit with” line names Fred Espenak and NASA/Goddard. It separately addresses credited third-party material.
- [NAIF](https://naif.jpl.nasa.gov/naif/rules.html) supplies separate rules for kernel use. CADENCE documents which values were extracted for the pole model.

Verdict **CONFIRMED**.

### 4. Sunspot data

- `site:sidc.be SILSO creative commons license data use sunspot CC BY-NC attribution` found the [WDC-SILSO citation guidance](https://sidc.be/SILSO/citations). The words “Licence: CC BY-NC” link to [version 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Attribution includes the Royal Observatory of Belgium.
- `site:www.sidc.be sunspot numbers attribution data redistribution SILSO data licence commercial` surfaced the [daily series documentation](https://www.sidc.be/SILSO/infosndtot), which says “SILSO data is under CC BY-NC4.0 license”. CADENCE uses the [cycle month table](https://www.sidc.be/SILSO/cyclesmm).
- The two files that include those cycle dates are `cadence-history.tsv` and `butterfly.json`. In the former, only the SILSO extrema receive the SILSO label. A selected leap day has a different source.

Verdict **CONFIRMED**.

### 5. CDS table rights

- `site:cdsarc.cds.unistra.fr J/A+A/640/A112 license VizieR terms usage data Ducrot 2020` supplied a route to general usage rules. The [timing table DOI](https://doi.org/10.26093/cds/vizier.36400112) has [DataCite metadata](https://api.datacite.org/dois/10.26093/cds/vizier.36400112) saying “Refer to CDS usage”. The recorded rights URI returned HTTP 404 in this check.
- `site:vizier.cds.unistra.fr "distribution" data copyrights VizieR catalogue licence "CDS" usage` returned [catalog interfaces](https://vizier.cds.unistra.fr/cgi-bin/VizieR-2?-kw.cat=36460071) with “Rules of usage of VizieR data”. That menu item supplies no explicit grant for these particular extracted timings.
- Keep the [article DOI](https://doi.org/10.1051/0004-6361/201937392) and the catalog DOI separate. Both can be cited without inferring that the article’s terms extend to a table.

Verdict **UNCONFIRMED**.

## Decisions

| Claim | Evidence | Verdict |
|---|---|---|
| 1 | [Sea level](https://doi.pangaea.de/10.1594/PANGAEA.979830) and [M6](https://doi.pangaea.de/10.1594/PANGAEA.964717) show different versions. | CONFIRMED |
| 2 | [NOAA](https://www.ncei.noaa.gov/access/paleo-search/study/5847) and the [paper](https://lorraine-lisiecki.com/LisieckiRaymo2005.pdf#page=15) agree about uncertainty. | CONFIRMED |
| 3 | [SSD](https://ssd.jpl.nasa.gov/faq.html) and [Goddard](https://eclipse.gsfc.nasa.gov/SEpubs/copyright.html) each describe credit. | CONFIRMED |
| 4 | [SILSO](https://sidc.be/SILSO/citations) gives a noncommercial license. | CONFIRMED |
| 5 | [DataCite](https://api.datacite.org/dois/10.26093/cds/vizier.36400112) directs readers elsewhere. | UNCONFIRMED |

Four confirmed, zero contradicted and one unconfirmed. These five checks do not establish release clearance.

## Unresolved claim and better searches

The two searches in §5 did not establish permission to repackage 159 published Spitzer timing estimates. Seek a current catalog-specific record or an answer from CDS and the publisher before treating that question as resolved.

1. Search for the exact catalog identifier and the table filename alongside any replacement CDS policy URL. A useful refinement is `"J/A+A/640/A112" "licence" "table"`.
2. Compare provider metadata with publisher supplements and author-hosted records. The LR04 check shows why both matter.
3. Preserve disagreements and rerun the numeric comparison for later editions. If the values change, review the refresh script and old figures before switching sources.
