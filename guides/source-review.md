# Find the data behind a comparison

Use [Data sources](../sources/) to locate a file, inspect its clock and open the tool that uses it. Use [Event series](../sources/?view=events) to build a calendar comparison. The catalog covers 47 packaged files. Six calendar archives contain 69 named series and 52,851 rows. Five further files contain 47 age series and 2,047 records.

## Geological ages

[Age series](../sources/ages.html) searches the actual intervals in millions of years ago. For example, marine iron-60 has records at 2.7 and 6.5 Ma with a gap at 5 Ma. The age you enter filters the list and leaves the comparison window alone. Open the [ice-age selection](../sources/ages.html?example=ice#comparison) to try the two age rules. Choose a source age on a card to see its original reference.

The [methods guide](deep-time.md) distinguishes dating brackets, episode durations and the spacing between samples. The counts include 21 published records, 819 orbital and marine features, 986 [sunlight extrema](deep-time.md#summer-sunlight), 98 alternate ages for the same marine features, 52 Chinese cave features, 28 Nevada features with two sets of bounds each and 15 [glacial onset rows](deep-time.md#glacial-termination-onsets) across two sets. The nine-event set includes all six full terminations. The three Galactic teaching motions are generated separately. [Deep Time bundles](deep-time.md#save-and-replay) preserve selected local age records, model ages, comparisons and available source credits. Calendar bundles use a different file format.

## Calendar series

1. Choose **Event series** and enter a year. Try [136 BCE](../sources/?view=events&year=136+BCE) or [1986](../sources/?view=events&year=1986). A series appears only if at least one date or interval intersects the year. Halley’s six selected returns include 1910 and 1986. Filtering for 1950 leaves that series out.
2. Select events. Change the topic, search term or year to find another series. Your picks stay checked. The year filter helps find series. **On or after** and **On or before** set the actual search window.
3. Set the maximum number of calendar days between the first and last event. Zero means the same day. A **possible** match can use part of a date range. A **guaranteed** match requires each whole range to fit. The guarantee depends on the supplied bounds.
4. Choose **Open in Find overlaps**. Inspect the supporting records, try **Previous matching window** and vary the tolerance. **Link to this view** on the catalog page preserves filters, selected series and search settings.

Years use the proleptic Gregorian calendar in the comparison. Year 0000 denotes 1 BCE. The year of 136 BCE is −135, entered as `-000135` in a full ISO date. The year filter accepts either convention. Keep the source clock in mind, particularly near midnight. Modeled Universal Time, modern UTC days and months without a specified time zone have different precision.

### Four checks to try

| Start with | What the packaged rows show | How to interpret the match |
|---|---|---|
| [Perihelion and December solstice](../sources/?view=events&example=season) | 21 December 2025 to 3 January 2026 spans 13 days. | These are two [modeled seasonal events](planetary.md#modeled-event-archive) on opposite sides of New Year. |
| [Solar eclipse, New Moon and perigee](../sources/?view=events&example=eclipse) | Perigee on 7 April 2024 and the other two on 8 April fit a three-day limit through 1 January 2025. | A solar eclipse already requires New Moon geometry. The [phase and node guide](eclipse-geometry.md) explains the dependence. |
| [Westward flow at M6 and June solstice](../sources/?view=events&example=ocean) | 21 June 2018 lies inside the [June mean](ocean-cadences.md#m6-westward-flow-and-the-june-solstice). Change **Possible** to **Guaranteed** and the zero-day match disappears. | A monthly mean cannot establish the current on solstice day. |
| [Babylon report and calculated eclipse](../sources/?view=events&example=babylon) | The [published diary date](https://web.astronomicalheritage.net/show-theme?idtheme=12) and the [NASA catalog](https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html) agree on `-000135-04-12` after calendar conversion. | Two sources describe one eclipse. Check the [historical calendar conversion](history.md) before interpreting a discrepancy. |

The shared-year count describes all selected archives before date limits. Two series can have rows in the same year months apart. A close pair can also straddle New Year. Similar names can represent the same event computed by different methods. Compare the source and clock before treating the records as independent evidence. Missing years, site selection and limited temporal coverage can change which match appears last.

For a boundary case, [compare the March 2018 M6 mean with the full Moon on 31 March](../sources/?view=events&event=M6+strong+westward+month&event=Full+Moon+%28ephemeris%29&after=2018-03-31&before=2018-03-31&days=0#comparison). The search covers only the last day of the month. The evidence still covers 1–31 March. The possible match disappears when you require the entire range to fit. The catalog also flags years or spans already ruled out by the coverage limits.

The index reads the six downloadable TSV archives. A few fallback lists repeat those same dates if an archive fails to load. Local imports and dates generated in other explorers can also appear in Find overlaps. To compare climate ages, use [Climate records](../climate-records.html) or [Deep Time Overlaps](../deep-time.html). A geological age, a Julian date at the Solar System barycenter and a UTC calendar label each need their own conversion and uncertainty model.

## Original dates

[Open the calendar conversions](../sources/?view=events#source-clocks). Select a source name for its publication or a converted date to run a zero-day comparison.

- **Eight historical eclipses.** The [report list](../observations.html) starts with Qufu in 709 BCE and ends with London and Greenwich in 1715. The published Julian civil dates become proleptic Gregorian dates, including the [Old Style civil date at Greenwich](https://www.royalobservatorygreenwich.org/articles.php?article=1368). All eight days have a solar eclipse in [NASA’s catalog](https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html). A matching global date leaves local visibility, dating and site identification open to investigation.
- **Nine planetary events.** The [2026 NAOJ calendar](https://eco.mtk.nao.ac.jp/cgi-bin/koyomi/cande/phenomena_fy_en.cgi?year=2026) lists conjunctions and oppositions in [Japan Central Standard Time](https://eco.mtk.nao.ac.jp/koyomi/faq/time.html.en). Subtract nine hours. Uranus at 07:41 on 26 November becomes 22:41 UTC on 25 November. All nine selected UTC dates agree with the modeled day in the [planetary archive](planetary.md#modeled-event-archive). This comparison tests day labels only. [Credit and reuse at NAOJ](https://eco.mtk.nao.ac.jp/koyomi/site/index.html.en)

The original inputs live in `scripts/selected-calendar.json`. Running `python scripts/selected_calendar.py` offline updates the selected archive rows and browser starter lists together. The build checks that both still follow those inputs. Keep the original label, conversion and citation together when adding an event.

## Near midnight

Two calendars can describe the same occurrence on adjacent dates. Open the [archive checks](../sources/?view=events#calendar-checks) and select either of the two date pairs. Try a zero-day span in Find overlaps. A one-day span then catches the pair.

| Event | USNO at UTC offset zero | Astronomy Engine 2.1.19 in the modeled archive |
|---|---|---|
| [2008 perihelion](https://aa.usno.navy.mil/api/seasons?year=2008) | 2 January at 23:51 | 3 January at about 00:01 |
| [2014 aphelion](https://aa.usno.navy.mil/api/seasons?year=2014) | 4 July at 00:13 | 3 July at about 23:58 |

The main comparison uses dates, so ten or fifteen minutes can change the answer. In 2001–2026, 1,441 of 1,443 USNO [Moon phase](https://aa.usno.navy.mil/data/MoonPhases), [season and apsis](https://aa.usno.navy.mil/data/Earth_Seasons) dates land on the same calendar day as the browser model. The two rows above account for the differences. Keep both versions. Reducing the error to an exact number of seconds would overstate the precision of the inputs.

The [modeled dates](planetary.md#modeled-event-archive) use the pinned [Astronomy Engine release](https://github.com/cosinekitty/astronomy/releases/tag/v2.1.19). Run its Earth apsis search from the preceding December and follow successive apsides to reproduce the model times. The [DE441 comparison](../solar-time.html?year=2008#season-events) also distinguishes the center of Earth from the Earth–Moon barycenter. Its dynamical time labels use a different clock.

The build matches identical dates by phenomenon within the common coverage. It combines the two named equinoxes and two named solstices into their respective USNO categories. Among remaining dates it pairs adjacent days only when each has a unique neighbor in the other list. Unpaired dates remain in the catalog. A separate check found all 452 eclipse dates in the 2001–2100 NASA extract in the longer NASA archive. That last comparison checks extraction consistency within one source. It offers no independent test of eclipse predictions.

## Check one file

In [Data sources](../sources/), search for a provider, quantity, filename or license. Expand **Credits, methods and file hash**. Record the source citation, version, measurement or model, clock and transformations. The SHA-256 hash describes the exact packaged file. The [catalog JSON](../data/catalog.json) includes all files and links, individual event sources, occupied years and a snapshot identifier for the catalog and overlap inputs.

For example, search for [LR04](../sources/?q=LR04). The [PANGAEA appendix](https://doi.pangaea.de/10.1594/PANGAEA.701576) specifies [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The [uncertainty note](climate-records.md#q148) documents a metadata discrepancy. Six other sources also contribute to `climate-records.json`. Each needs its own review.

The build converts Windows CRLF line endings to LF in packaged JavaScript, JSON and TSV files before hashing. Verify the downloaded bytes or the corresponding file in `dist/data`. A working copy can use different line endings. The build leaves the source files unchanged.

## Research bundles

A [saved overlap](overlap.md#compare-ranges-and-save-a-result) includes the full selected series, even records outside your search dates. The event table keeps its row-level source labels. Its optional `credits` section carries the archive filenames, original file hashes, transformations, event definitions and provider notices available for those rows. Each pair in `datasets[].rows` gives the first and last data row, inclusive, starting at 1 after the header. File hashes apply to whole original archives.

The [Mars comparison](overlap.md#a-three-event-search-with-mars) derives calendar events from a selected subset of the 10,122 rows in the nine Mars variants. The snapshot includes the selection code. The browser checks the full crossing file before deriving the dates. Saved bundles preserve the JPL and XHIP notices, the original file hash and the particular rows used. This selectable series is separate from the 69 fixed calendar series.

Imports can have the same name as archived events. They keep their own labels. Dates generated in the browser and starter dates may also have only a row label. A bundle can include **complete copies of imported files**, including rows outside the selection. Inspect those copies for sensitive information and check source terms before sharing.

Reopening a bundle uses its embedded records and credits. Older bundles can lack credits. A file supplied by another person can be edited, so check its claims against a trusted copy of the catalog. On a live search, browsers with Web Crypto compare downloaded archive bytes with the catalog hash and reject a mismatch.

## Reuse review

Review date **29 December 2026**. These labels describe the documentation located for this build. The rights holder still needs to settle the distribution terms for original software and prose. Check separate provider conditions before redistribution.

- [Source terms located](../sources/?status=documented) covers 23 files. These include provider-specific instructions, attribution licenses and public-domain statements. Review every contributor in a mixed file.
- [Calculated output](../sources/?status=method) covers five files generated with external scientific software. The listed software license describes that software. Keep the version and method when citing results.
- [Review needed](../sources/?status=review) covers 19 files with at least one unresolved input. Other inputs in the same file can have explicit terms.
- [Includes CC BY-NC](../sources/?status=nc) cuts across those labels. The two files using [WDC-SILSO cycle months](https://www.sidc.be/SILSO/cyclesmm) carry [SILSO’s citation and noncommercial terms](https://sidc.be/SILSO/citations). Check the [license](https://creativecommons.org/licenses/by-nc/4.0/) for your use.

### Six files behind the latest comparisons

The [Galway high tides](tidal-motion.md#q229) are derived from the Marine Institute’s [Irish National Tide Gauge Network](https://erddap.marine.ie/erddap/tabledap/IrishNationalTideGaugeNetwork.html) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). We filtered quality flags, split the series at gaps and selected sampled peaks using three window sizes. Preserve those changes and the credit with the data. The [T Coronae Borealis series](signal-lab.md) retains the [TESS mission and archive credits](https://archive.stsci.edu/publishing/data-use) for selected quality-zero observations from sector 51.

Two [JPL DE441](https://ssd.jpl.nasa.gov/ftp/eph/planets/bsp/) comparisons cover [ancient Gulf approaches](return-search.md#q281) and [Jupiter and Saturn](disk-events.md#q216). Keep the reference frame, target codes and time scale with them. The [Halley star passes](../sources/?q=halley-passes.json) also use Hipparcos. Those passes and the [Earth rotation series](../sources/?q=earth-rotation.json) have outstanding checks below.

### Rechecked archives

The federal dataset records for [NGRIP](https://catalog.data.gov/dataset/noaa-wds-paleoclimatology-north-grip-ice-core-last-glacial-d15n-and-temperature-reconstruc), [LGMR](https://catalog.data.gov/dataset/noaa-wds-paleoclimatology-globally-resolved-surface-temperatures-since-the-last-glacial-ma) and [PAGES2k](https://catalog.data.gov/dataset/noaa-wds-paleoclimatology-pages2k-common-era-surface-temperature-reconstructions) list CC0 in the [dataset license field](https://resources.data.gov/glossary/license-metadata-field/). The records also list additional constraints. Read the linked NOAA source metadata, retain authors, publication, selected subset, data DOI and access date, and check contributor-specific material. The data notices link all three studies. The climate file still contains other inputs under review.

The 110,737-byte [SPARC mass-model archive](https://astroweb.case.edu/SPARC/Rotmod_LTG.zip) and [Zenodo copy](https://doi.org/10.5281/zenodo.16284118) had identical SHA-256 hashes on 29 December 2026. We checked 73 NGC 2403, 43 NGC 3198 and 12 DDO 154 rows. The [deposit metadata](https://api.datacite.org/dois/10.5281/zenodo.16284118) list CC BY 4.0. File equality cannot establish who may grant reuse of the individual observations.

The [China dataset record](https://catalog.data.gov/dataset/noaa-wds-paleoclimatology-china-640000-year-speleothem-oxygen-isotope-data) lists CC0 and the exact `cheng2016composite-noaa.txt` used in the [cave comparison](deep-time.md#cave-records). Preserve the original composite adjustments and [NOAA citation](https://www.ncei.noaa.gov/access/paleo-search/study/20450). The [Nevada metadata](https://www.ncei.noaa.gov/pub/data/metadata/published/paleo/json/noaa-cave-43945.json) have empty dataset-license fields. The publication and the separate archive need their own checks. The two raw-file hashes travel with the derived cave file.

### A column check in Nevada

The [1997 DH-11 template](https://www.ncei.noaa.gov/pub/data/paleo/speleothem/northamerica/usa/nevada/devilshole1997-noaa.txt) labels the two isotope columns in the opposite order to the [original text table](https://www.ncei.noaa.gov/pub/data/paleo/speleothem/northamerica/usa/nevada/devilshole1997.txt). For example, at 0.64 mm the original labels 13.85 as δ¹⁸O and −1.8 as δ¹³C. Resolve that conflict against [Landwehr et al. (1997)](https://doi.org/10.3133/ofr97792) before importing that core. The atlas uses [Devils Hole 2](https://www.ncei.noaa.gov/access/paleo-search/study/43945), a different record. The older oxygen measurements also use VSMOW and the newer ones VPDB.

### Outstanding file checks

| Files | Next evidence to obtain |
|---|---|
| [Stellar frames, neighborhood, Pleiades, Regulus and Mars crossings](../sources/?q=XHIP) | Check the [XHIP compilation](https://vizier.cfa.harvard.edu/viz-bin/VizieR?-source=V/137D/XHIP) for selected columns, derived tracks and crossing times. |
| [Eclipsing binary minima](../sources/?q=binary-minima.json) | Confirm the [Mt. Suhora](https://www.as.up.krakow.pl/ephem/) elements, catalog ranges and separate Algol inputs. |
| [TRAPPIST-1 timing extracts](../sources/?q=trappist-timings.json) | Obtain the applicable CDS terms for the [timing tables](https://doi.org/10.26093/cds/vizier.36400112). The [metadata](https://api.datacite.org/dois/10.26093/cds/vizier.36400112) refer to CDS usage. |
| [Galaxy rotation](../sources/?q=galaxy-rotation.json) | Check the original observing programs behind the selected [SPARC curves](https://astroweb.case.edu/SPARC/). |
| [Sunspot latitudes](../sources/?q=butterfly.json) | Resolve restrictions on older observing programs in the [Greenwich composite](https://solarscience.msfc.nasa.gov/greenwch.shtml). |
| [RMM phase checks](../sources/?q=rmm-checks.json) | Identify the product-specific grant at the [Bureau](https://www.bom.gov.au/copyright) or [IRI archive](https://iridl.ldeo.columbia.edu/SOURCES/.BoM/.MJO/.RMM/). |
| [Climate records](../sources/?q=climate-records.json) | Check the La2004 extract, GISTEMP and early Scripps contributions to the CO₂ series. The card lists each archive. |
| [Historical dates](../sources/?q=cadence-history.tsv) | Resolve the [Halley table](https://www.rocketstem.org/wp-content/uploads/2020/03/Ice-And-Stone-2020-Week-11.pdf#page=9) and all [eight eclipse report identifications](../sources/?view=events#source-clocks) independently. |
| [Modern sky history](../sources/?q=sky-history.tsv) | Check the [USNO service notice](https://aa.usno.navy.mil/faq/lawyers) for compiled extracts from its [API](https://aa.usno.navy.mil/data/api). |
| [Earth history](../sources/?q=earth-history.json) | Check terms for the selected published ages and chart markers. The Antarctic synthesis and the local cloud-entry study have their own attribution notices. |
| [Orbital ages](../sources/?q=orbital-ages.json) | Resolve use of [La2004](https://ssp.imcce.fr/insola/earth/online/earth/La2004/index.html) features derived from the packaged orbital solution. |
| [Alternative LR04 ages](../sources/?q=lr04-untuned.json) | Confirm reuse of the [2010 conversion table](https://www.lorraine-lisiecki.com/LR04_constsed_Lisiecki2010.txt) alongside the separately credited [stack](https://doi.pangaea.de/10.1594/PANGAEA.701576). |
| [Cave isotope features](../sources/?q=cave-ages.json) | Confirm reuse terms for the derived Nevada extrema and 2σ bounds from [Wendt et al. (2025)](https://doi.org/10.25921/gf1r-ht06). |
| [Halley star passes](../sources/?q=halley-passes.json) | Confirm reuse of selected identifiers, magnitudes and computed encounters using the [ESA Hipparcos catalogue](https://www.cosmos.esa.int/web/hipparcos/catalogues) via VizieR, CDS, Strasbourg. |
| [Earth rotation](../sources/?q=earth-rotation.json) | Confirm attribution and reuse terms for the daily columns from the [IERS Earth Orientation Centre C04 series](https://datacenter.iers.org/versionMetadata.php?filename=latestVersionMeta%2F254_EOP_C04_20u24.62-NOW254.txt). |

### Beyond the data directory

The 47-file count excludes tables embedded in code. Before release, check the [leap-second table](clock-lab.md), [meteor profiles and magnetic samples](meteor-activity.md#q165), [variable-star almanac values](light-curves.md#q182), historical eclipse descriptions, stellar constants, calendar conventions and exoplanet model inputs. Preserve the original notice in the bundled [Astronomy Engine library](../vendor/astronomy-engine-2.1.19.js).

When adding a file, follow the [catalog record guide](catalog-records.md). Keep the original citation, conversions, limits, provider statement and date checked together. Document any unresolved use explicitly.
