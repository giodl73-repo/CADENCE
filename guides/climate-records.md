# Sunlight, temperature and the ice record

[Read the climate records](../climate-records.html). Start with the question you want to answer. Oxygen isotopes in seafloor sediment track ice volume and deep-water temperature together. Ice-core gases constrain local conditions. A global temperature reconstruction combines many measurements and a model. Keep the clock, spatial coverage and reference interval with every comparison.

<h2 id="q141">What does the signed precession parameter in a Milankovitch plot measure?</h2>

The familiar signed precession parameter is **e sin ϖ**. Here e is orbital eccentricity and ϖ is Earth’s heliocentric perihelion longitude measured from the moving equinox. It is dimensionless. For e = 0.02 it ranges from −0.02 to +0.02 as the ellipse turns. With zero eccentricity it vanishes at every angle.

[Choose climatic precession](../climate-records.html?field=precession#timeline) and compare the same ages with [June 65° N sunlight](../climate-records.html?field=june#timeline). At ϖ = 90° Earth is at perihelion near the December solstice, with the Sun at 270°. Positive values under this convention tend to put northern summer farther from the Sun. Using the Sun’s geocentric perihelion longitude flips the sign. Obliquity also changes the received sunlight. [Orbit and climate example](climate-questions.md#q18) · [La2004 solution](https://www.aanda.org/articles/aa/pdf/2004/46/aa1335.pdf)

<h2 id="q142">At which latitude does the annual sunlight curve change from two maxima to one?</h2>

For a **circular orbit** and 23.44° tilt, the transition falls between **14.3° and 14.4°** from the equator in either hemisphere. The two equinoctial peaks at the equator draw together toward the summer solstice as latitude increases. The Sun’s noon height and the length of daylight both contribute to the daily average.

[Compare eccentric and circular orbits](../climate-records.html#sunlight). At e = 0.0167 and ϖ = 102.9°, two local maxima survive from 9.2° S to 14.5° N on this grid. The adjacent one-peak latitudes are 9.3° S and 14.6° N. At 10° N the two maxima are at solar longitudes 27.75° and 149°. Changing perihelion shifts these boundaries. A small numerical maximum need not indicate a distinct rainy or warm season.

**Method.** Sample latitudes −40° through +40° every 0.1°. For each, compute daily mean incoming solar radiation on a horizontal surface above the atmosphere at 0.25° steps in solar longitude. Use the [Rust daily insolation function](../model.rs) with 1,361 W/m² at 1 AU. Count a sample higher than the previous and at least as high as the next, wrapping across 360°. The scan counts weak peaks without a prominence cutoff. Solar longitude advances unevenly in time, but a monotone change of time coordinate preserves the extrema. [Insolation definitions](orbits.md)

<h2 id="q143">Why does the distribution of continents between hemispheres matter for ice-sheet growth?</h2>

An ice sheet needs **a place for snow to survive successive summers**. A cold winter supplies snow only if moisture is available. Summer sunlight, air and ocean heat, clouds, albedo and elevation affect how much survives. A simple annual surface budget is snowfall plus refreezing minus meltwater runoff and sublimation. Flow and discharge also change total mass.

Consider two patches receiving 0.6 m of water equivalent as snow. One loses 0.4 m and retains 0.2 m. The other loses 0.8 m, drawing down earlier snow or ice by 0.2 m. Repeated over cold, elevated land the first budget can build grounded ice. Floating sea ice can thicken and change albedo, but it already displaces seawater. The sea-level implications differ.

Moving continents changes altitude, snow supply, ocean pathways and heat transport along with the available land area. Swapping hemispheres would not simply reverse the ice record. [NASA’s account of summer insolation](https://science.nasa.gov/earth/earth-observatory/milutin-milankovitch/) · [Compare sunlight and climate response](../climate-lab.html)

<h2 id="q145">How much did temperature fluctuate within the last glacial interval?</h2>

The answer depends on **which part of the glacial interval, where, and compared with what**. A 12°F temperature difference is about 6.7°C. A 12°C difference is about 21.6°F.

**Global surface temperature.** [Inspect the last 24,000 years](../climate-records.html#temperature). For the 200-year bin centered 20,900 years before 1950, the median change is about **−7.08°C** relative to the 1750–1950 reference bin. The 2.5th–97.5th percentiles run from −8.19 to −6.14°C. The coldest median in this reconstruction is −7.41°C at 17,900 years BP. A reference ending in 1950 is different from today’s climate.

For each of the 500 members of the [Last Glacial Maximum Reanalysis](https://www.nature.com/articles/s41586-021-03984-4), subtract that same member’s youngest bin before calculating percentiles. The zero spread in the reference bin follows from that subtraction. The band describes this ensemble, excluding structural errors shared by its members. The reanalysis covers only the end of the last glaciation. [Osman et al. archive](https://doi.org/10.25921/njxd-hg08)

**North Greenland.** [Inspect 12–115 ka before 2000](../climate-records.html?record=greenland&younger=12&older=115#temperature). Century means at NGRIP span about −54.47 to −32.92°C in that selection. The chart subtracts the average of ten century means from 10 to 11 ka before 2000, −31.126°C. The difference between the warmest and coldest bins spans many events.

[Kindler et al.](https://cp.copernicus.org/articles/10/887/2014/) estimated **5 to 16.5°C** warming at the onset of individual Dansgaard–Oeschger events, with roughly ±3°C uncertainty on those changes. They used nitrogen isotopes and a firn and heat-diffusion model. That uncertainty applies to jumps at this site. The [source table](https://www.ncei.noaa.gov/pub/data/paleo/icecore/greenland/summit/ngrip/ngrip2014temp.txt) supplies no comparable uncertainty for each plotted bin. We group samples by the GICC05 age column in half-open 100-year bins, taking arithmetic means and reporting counts.

Global BP ages use 1950. For the temperature plot alone, add 50 years to those ages to put both choices on a before-2000 axis. A bin centered on 20,900 BP thus appears at 20.95 ka. This bookkeeping does not remove dating uncertainty.

<h2 id="q146">How does recent warming compare with the warming at the end of the last glaciation?</h2>

**Recent instrumental warming is rapid.** A straight line fitted to [GISTEMP v4](https://data.giss.nasa.gov/gistemp/data_v4.html) annual global land–ocean anomalies in 1976–2025 gives about **2.06°C per century**. The 1926–2025 fit gives 1.18°C per century. These are slopes in common units. Neither estimates an unresolved 50-year peak in a record of 200-year averages.

[Compare equal averaging windows](../climate-records.html#rates). The slower comparison uses two consecutive means of width W years. Subtract the older mean from the younger, then multiply by 100/W to convert the separation between their centers into a rate per century. The table below ends the deglacial comparison at 11,600 years BP. Each Common Era pair ends in 2000 CE.

| W (years) | Deglacial median, °C per century | 2.5–97.5% | Common Era median, °C per century | 2.5–97.5% |
| ---: | ---: | --- | ---: | --- |
| 200 | +0.178 | −0.135 to +0.516 | +0.083 | +0.038 to +0.206 |
| 400 | +0.117 | −0.013 to +0.239 | +0.004 | −0.013 to +0.036 |
| 800 | +0.070 | +0.028 to +0.114 | −0.021 | −0.036 to +0.005 |

For W = 200, compare 12,000–11,800 and 11,800–11,600 BP with 1601–1800 and 1801–2000 CE. The Common Era windows include centuries before industrial warming and omit the 21st century. A wider window can even change the sign. Use the endpoint control to see how much the chosen slice of deglaciation matters.

Compute each change within a single ensemble member, then summarize. The global deglacial data have 500 members. For the [PAGES2k reconstruction](https://doi.org/10.1038/s41561-019-0400-0) use 1,000 members each of BHM, CPS, DA, M08, OIE, PAI and PCR from the [NOAA archive](https://www.ncei.noaa.gov/pub/data/paleo/pages2k/neukom2019temp/). Adjacent points reuse data and the methods share proxies. Equal averaging intervals help compare time scales but cannot equalize spatial coverage, proxy smoothing or dating error.

The end of the last glaciation involved orbital forcing and feedbacks including greenhouse gases and changing ice cover. Recent warming has different forcing. The rate comparisons alone cannot identify a cause. See the [IPCC assessment of observed and reconstructed change](https://www.ipcc.ch/report/ar6/wg1/chapter/chapter-2/) and [attribution evidence](https://www.ipcc.ch/report/ar6/wg1/chapter/chapter-3/).

<h2 id="q147">Why are glacial intervals and mass extinctions classified differently?</h2>

A glacial interval is defined by the climate and ice sheets. A mass extinction is defined by widespread biological losses across many lineages in a geologically short interval. A large ice sheet or major regional loss of habitat does not automatically establish a global extinction pulse.

At the end of the Pleistocene, North America lost many large mammals. Comparing [regional megafaunal losses](https://pmc.ncbi.nlm.nih.gov/articles/PMC11895754/) with a global marine fossil record requires attention to body size, geographic coverage, last appearances and dating limits. The last known fossil of a species can predate its actual extinction. Even evidence from the same few thousand years need not establish the order of two events.

The [Late Ordovician mass extinction](https://pmc.ncbi.nlm.nih.gov/articles/PMC10799725/) illustrates how glaciation, changing shelf habitat and later environmental changes can accompany a mass extinction. The biological evidence establishes the classification. To test overlap, use independent age intervals for both the loss and the proposed forcing.

<h2 id="q148">Can I follow the changing climate rhythms of the last two million years on one timeline?</h2>

[Inspect the older 800 kyr](../climate-records.html?near=1200&far=2000#timeline), then [the latest 800 kyr](../climate-records.html?near=0&far=800#timeline). Keep the same proxy and fit. The strongest of these particular trial periods shifts from about 41 kyr to 100 kyr.

Tap either plot to mark the nearest sampled age on both curves. For instance, [start at 1,997.5 ka BP](../climate-records.html?age=1997.5#timeline) and use the arrow keys on the slider. Each step moves one sample, so the time increment changes as the stack’s resolution changes. The page address saves the age in thousands of years before 1950.

| Age window, ka BP | LR04 samples | 41 kyr fit | 100 kyr fit |
| --- | ---: | ---: | ---: |
| 2,000–1,200 | 351 | 42.67% | 0.21% |
| 800–0 | 701 | 18.39% | 36.81% |

These percentages measure how much residual variation a **single fixed-frequency sinusoid** accounts for after removing a line. Fit each period separately at the original irregular sample times. Weight each value by half the distance between its neighbors, with a half-interval at each endpoint. Fit the intercept and trend in both models. The reported fraction is one minus the ratio of weighted residual sums of squares, with and without sine and cosine. Require two cycles in the sample span. The table omits the intervening 400 kyr from this contrast. Slide the limits through that interval instead of assuming a sudden switch.

**What the records mean.** [LR04](https://www.lorraine-lisiecki.com/stack.html), by Lisiecki and Raymo (2005), stacks 57 benthic oxygen-isotope records. Heavier values generally combine greater ice volume with colder deep water. Standard error on the stack describes neither calendar uncertainty nor degrees Celsius. The [published age model](https://www.lorraine-lisiecki.com/LisieckiRaymo2005.pdf) includes tuning to an ice model driven by insolation and constraints on sedimentation rates. **Orbital agreement is therefore partly built into the timing.** Independently dated records are needed for an independent phase test.

**Why the uncertainty label differs.** CADENCE selects the first 1,251 samples of [Lisiecki and Raymo’s Appendix 1](https://doi.pangaea.de/10.1594/PANGAEA.701576) under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) and converts them to JSON. PANGAEA labels the third column standard deviation. The [authors’ download](https://www.lorraine-lisiecki.com/LR04stack.txt) and [NOAA’s metadata](https://www.ncei.noaa.gov/access/paleo-search/study/5847) identify it as one standard error. All three numbers in every one of the 2,115 source rows matched across the PANGAEA and author tables. We follow the authors’ label, with no rescaling. To repeat the check, save the authors’ download as `lr04.txt` alongside the archive in the refresh cache.

We read the original [La2004 past solution](https://ssp.imcce.fr/insola/earth/online/earth/La2004/index.html) at one-kyr steps. Ages are measured back from J2000. Treat the stack ages as ka before 1950 and add 0.05 kyr to locate each sample in La2004. Interpolate the scalar quantities after computing tilt, eccentricity, e sin ϖ and daily June-solstice flux. This avoids interpolation across a longitude wrap.

A fitted period gives no probability of chance agreement, causal attribution or timing of the next ice age. Phase drift, overlapping periods, serial correlation and the choice of windows all affect the fit. Check the [termination study](ice-ages.md) for a different event-based test.

<h2 id="q150">Why does atmospheric carbon dioxide oscillate within the long-term Keeling curve?</h2>

The long rise and the seasonal cycle coexist. Northern land plants take up CO₂ during the growing season. Respiration and decay continue when uptake weakens. Transport mixes the signals from different regions, and the Northern Hemisphere’s large land area makes the seasonal pattern especially visible there. [NOAA’s carbon cycle explanation](https://gml.noaa.gov/education/info_activities/pdfs/GMD_SOSx_StudentActivity.pdf#page=30) · [NOAA monthly trends](https://gml.noaa.gov/ccgg/trends/)

[Inspect 2025](../climate-records.html?first=2025&last=2025#carbon). The Mauna Loa monthly mean was 430.51 ppm in May and 424.37 ppm in September. The corresponding seasonally adjusted values were 427.22 and 427.81 ppm. The monthly value fell 6.14 ppm while the adjusted curve rose 0.59 ppm. Subtract adjusted from monthly to recover the seasonal component used here. These are dry-air mole fractions, so ordinary thermal expansion does not explain this pattern.

[NOAA GML’s file](https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_mm_mlo.txt) credits early Scripps observations and documents the Maunakea substitution during the 2022–23 Mauna Loa interruption. The derived series ends in December 2025. Later source revisions may change past values.

### Reproducing these records

Install NumPy and netCDF4 and run `python scripts/refresh-climate-records.py`. The source files are cached in `target/climate-records`. Use a fresh directory with `--cache` to compare a later release. [The derived data](../data/climate-records.json) retain seven URLs and SHA-256 digests. See [the input catalog](../data/catalog.json) for coverage and credits. Ensemble percentiles measure spread under the specified reconstructions. No age uncertainty was resampled for this display.
