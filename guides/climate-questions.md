# Ice ages, carbon and dated changes

Try [Ice ages and dating](../climate-lab.html) for a controlled change in sunlight or a comparison of age ranges. For the last 798,000 years, [compare insolation and sea level](../compare.html) and read the [guide to the data and statistical tests](ice-ages.md).

<h2 id="q28">What distinguishes a long ice age from a warm interglacial within it?</h2>

An **ice age** in the broad geological sense lasts through many advances and retreats of large, persistent ice sheets. The Quaternary began about 2.6 million years ago. Within this ice age, a **glacial** is an interval of expanded ice and an **interglacial** is a relatively warm interval with less ice. The Holocene began about 11,700 years ago. Greenland and Antarctic ice sheets remain.

So “the end of the last ice age” in everyday use usually means the transition out of the last glacial. Its ice maximum occurred earlier, about 26,500 to 19,000–20,000 years ago. The often quoted 100,000 years describes a rough spacing of late Pleistocene cycles. It is a poor stopwatch for the duration of individual glacials, and still less for an entire geological ice age. [USGS time scale](https://doi.org/10.3133/fs20103059) · [Clark et al. on the maximum](https://pubs.usgs.gov/publication/70036965) · [PAGES synthesis of interglacials](https://doi.org/10.1002/2015RG000482)

<h2 id="q18">What equations describe the orbital quantities used in Milankovitch analysis?</h2>

Start with three changing elements, eccentricity e, obliquity ε and heliocentric perihelion longitude ϖ relative to the moving equinox. Climatic precession is often represented by e sin ϖ. Using the Sun’s longitude at perihelion instead reverses its sign. The slow gravitational evolution comes from an orbital solution such as [La2004](https://ssp.imcce.fr/insola/earth/online/earth/La2004/index.html). Repeating a single 21,000-year sine loses the changing amplitude and phase.

For latitude φ and **apparent solar longitude** λ, measured from the March equinox, the Rust model uses these steps in radians. The orbit has semimajor axis 1 AU.

1. Solar longitude at perihelion L = ϖ + π. Distance in AU is r = (1 − e²) / (1 + e cos(λ − L)).
2. Solar declination δ = asin(sin ε sin λ). Sunset hour angle H = acos(clamp(−tan φ tan δ, −1, 1)). The limits give continuous daylight or darkness.
3. Daily mean incoming flux Q = 1361 / (π r²) × (H sin φ sin δ + cos φ cos δ sin H), in W/m² at the top of the atmosphere.

[Try one variable at a time](../climate-lab.html#sunlight). At 65° N in the initial orbit the June-solstice value is 478.0 W/m². Moving perihelion 180° yields 510.1 W/m². Holding tilt fixed and setting e to zero gives 493.6 W/m² in both orientations. These inputs interact, so an attribution needs a reference orbit, latitude, season and averaging rule. [Berger formulation and conventions](https://climlab.readthedocs.io/en/latest/api/climlab.solar.insolation.html) · [La2004 file and units](ice-ages.md#interactive-comparison)

<h2 id="q25">How does a change in axial tilt affect climate and the contrast between seasons?</h2>

A larger tilt tips the summer hemisphere farther toward the Sun and the winter hemisphere farther away. At 65° N in the example orbit, raising tilt from 22.1° to 24.5° raises the June daily mean from **456.6 to 495.8 W/m²** and lowers the December value from 7.7 to 0.6. Repeat at −65° to see which season brightens. At the equator the solstice Sun moves farther from the zenith as tilt increases.

This redistributes sunlight by latitude and season. At fixed orbit, Earth intercepts the same total sunlight. Surface warming depends on absorption, cloud, heat transport and how long snow survives. [NASA on orbital variations](https://science.nasa.gov/science-research/earth-science/milankovitch-orbital-cycles-and-their-role-in-earths-climate/)

<h2 id="q24">How do eccentricity and axial precession affect when glaciation starts and ends?</h2>

If northern summer is near aphelion, the Sun is farther away and the peak daily input is weaker. Larger eccentricity amplifies that difference. Opposite phasing intensifies summer sunlight. Axial precession and rotation of the orbit together set this seasonal phase. Counting all three as independent signals would count part of the same motion twice.

There is a useful counterweight. Earth travels faster near perihelion, so each degree there takes less time. In an ideal Kepler orbit the r² time weighting cancels the inverse-square brightness in an integral between fixed solar longitudes. The two phase settings above both give **5,836.3 MJ/m²** from March equinox to September equinox. Melt can still respond differently because a threshold, albedo and timing matter. Try the [energy above a threshold](../compare.html#glacial-severity).

Persistent summer snow can grow into ice and brighten the surface. Ice volume, bedrock response, ocean circulation and greenhouse gases affect later retreats. The [termination comparison](ice-ages.md#like-for-like-termination-onsets) measures clustering at dated onsets. It cannot determine a unique mechanism from six full deglaciations.

<h2 id="q30">Why do some peaks in Northern Hemisphere summer sunlight coincide with ice-age endings while others are skipped?</h2>

A bright summer can help melt ice. How much ice is present, how much of it lies at low elevations and how warm the background climate is all affect whether melting continues. Once ice retreats, darker land absorbs more sunlight and the ice surface can sink into warmer air. A similar summer can produce a different response at another stage of a glaciation. [Ice-sheet simulations with different CO₂ levels](https://cp.copernicus.org/articles/21/1061/2025/cp-21-1061-2025.html) illustrate how the threshold can change. [Tzedakis and colleagues](https://www.whoi.edu/cms/files/tzedakis17nat_288684.pdf#page=3) tested a statistical rule using peak summer energy and time since the previous interglacial began.

**Try counting from both directions.** In [Skipped peaks](../compare.html#skipped-peaks), leave the June solstice at 65° N, the six full onsets and the 5,000-year span selected. Over 650,000 years, **five of six** dated onsets can fall near a peak, but only **five of 30** peaks can fall near one of those onsets. The other 25 have no match in this list. Switching to central dates gives three matches. Requiring both complete age ranges to fit gives zero and excludes one peak at the edge of the study.

**Inspect the brightest peak.** The model gives 551.8 W/m² around 220,000 years ago. Change to [nine events including partials](../compare.html?peak=solstice&events=all&at=219950#skipped-peaks). The brightest peak now matches TIIIa* and the second brightest, around 578,000 years ago, matches TVIIa*. Both belong to the additional events in [Hobart et al., Table 1](https://doi.org/10.1038/s41561-023-01235-x). Eight of 30 peaks now have a match. An apparent skip can reflect what we count as an ending.

**Look at the ice already present.** With the original six events, [plot sea level 20,000 years before each peak](../compare.html?axis=sea&lead=20#skipped-peaks). Median reconstructed sea level is about −93 m for the five matches and −36 m for the other 25 peaks. Lower sea level generally means more water stored as land ice. These are small groups drawn from the same climate history. Earlier ice volume is a plausible part of the explanation, and this comparison alone cannot establish why any one ice sheet retreated. See the [calculations and dating limits](ice-ages.md#counting-skipped-peaks).

<h2 id="q19">Do the current orbital cycles point toward a new glaciation?</h2>

**No imminent new continental glaciation follows from the orbital phase.** The conditions for persistent ice growth depend on atmospheric CO₂ and the ice and ocean state. Published estimates differ even for an imagined world without human emissions.

| Approach | What the authors found under their assumptions |
| --- | --- |
| [Barker et al. orbital sequence, 2025](https://www.ucl.ac.uk/news/2025/mar/earths-natural-climate-changes-may-be-predictable) | Extrapolating a pattern of past transitions suggests natural inception on the order of 10,000 years ahead. The extrapolation omits the human change to CO₂. |
| [Ganopolski et al., 2016](https://doi.org/10.1038/nature16494) | A natural interglacial lasting roughly 50,000 more years. Cumulative releases of 1,000–1,500 Gt of carbon postpone inception by at least 100,000 years in that study. |
| [CLIMBER-X simulations, 2025](https://doi.org/10.1038/s43247-025-02867-0) | Baseline near 50,000 years. The 500 PgC scenario gives little extra delay, while 1,000 PgC adds roughly another 50,000 years. The geological carbon balance and ocean circulation matter. |

A petagram of carbon is a gigatonne of carbon. The scenarios specify cumulative carbon, not an annual rate or a mass of CO₂. The estimates concern the beginning of ice growth, long before maximum ice extent. They are conditional scenarios and should not be averaged into a forecast date.

<h2 id="q16">What physical mechanism could connect orbital variations with the CO₂ changes seen in ice cores?</h2>

The seasons can change the ocean’s exchange of carbon with the atmosphere. A change in high-latitude sunlight affects snow and sea ice, surface temperature and water density. These affect where deep water forms, how rapidly carbon-rich water returns to the surface, and how much CO₂ escapes there. Colder water can hold more dissolved CO₂. Dust-borne iron and other nutrients can change plankton growth and the export of organic material to depth.

Consider a water parcel rising in the Southern Ocean. Organisms can use part of the carbon released by decay at depth. If that water sinks again before the remaining excess CO₂ escapes, some carbon stays in the ocean. Warming, mixing, winds and sea ice can change the balance. Once atmospheric CO₂ changes, its greenhouse effect acts across seasons and regions. No single orbit-to-CO₂ conversion follows from an ice-core correlation. [Isotope budget of glacial ocean carbon](https://pmc.ncbi.nlm.nih.gov/articles/PMC11393407/) · [Glacial ocean simulation](https://cp.copernicus.org/articles/12/2271/2016/)

<h2 id="q27">During a glacial transition, how can we distinguish ocean uptake of CO₂ from biosphere uptake?</h2>

First separate **where carbon resides** from **how it got there**. A biological pump can move carbon into deep ocean water, so “biological” and “oceanic” overlap. Compare the Last Glacial Maximum (LGM) with the preindustrial Holocene as two states. This comparison alone cannot give a time-varying split during every stage of ice growth.

- **Atmosphere.** Ice-core air records roughly 190 versus 280 ppm. At 2.12 GtC per ppm, 90 ppm represents about 191 GtC less in glacial air.
- **Land.** A [multi-proxy reconstruction](https://cp.copernicus.org/articles/15/849/2019/cp-15-849-2019.html) estimates around 850 GtC less on glacial land, with an approximate one-standard-deviation range of 450–1,250 GtC. Both air and land had less in that reconstruction. Closing the budget also requires the ocean, sediments and exchange with rocks.
- **Ocean mechanisms.** One [2016 model experiment](https://cp.copernicus.org/articles/12/2271/2016/) partitions its assumed 95 ppm difference into 55 ppm from the biological pump, 28 from circulation and 12 from solubility. A [2024 isotope analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC11393407/) instead emphasizes carbon retained during incomplete air–sea equilibration and finds similar regenerated inventories. The definitions and partitions differ. The 95 ppm experiment is separate from the rounded 90 ppm observation above.

Test candidate budgets against atmospheric and benthic δ¹³C, deep-water oxygen and nutrient proxies, radiocarbon ventilation ages and independent land reconstructions. Photosynthesis discriminates against ¹³C, decay consumes oxygen, and ventilation affects radiocarbon. Different combinations can give similar CO₂. Sediment carbonate compensation and weathering matter over long intervals.

<h2 id="q22">Do any extinction dates coincide with the Younger Dryas?</h2>

**Some estimates fall within the interval. Neither example here coincides with its abrupt end.** [Compare the dates](../climate-lab.html#dates). We use Greenland Stadial 1 (GS-1) as a dated Greenland reference for the Younger Dryas. It is not a synchronous local climate boundary everywhere.

The [GICC05 chronology](https://doi.org/10.1029/2005JD006079) gives an onset at 12,896 years before 2000 and an end at 11,703, with maximum layer-counting errors of 138 and 99 years. Subtract 50 to express the ages as **12,846 and 11,653 years BP**, where present means 1950. The layer counts are related and their errors are not independent normal distributions.

- [Rancho La Brea](https://doi.org/10.1126/science.abo3594) in California has a modeled local disappearance interval of 13,070–12,890 calibrated years BP across the studied extinct taxa. The authors place it before the Younger Dryas. The youngest bound is 44 years older than the central Greenland onset. Expanding the Greenland boundary by its full counting error allows some overlap. This conservative comparison does not redetermine the study’s chronology.
- [Patagonia](https://pmc.ncbi.nlm.nih.gov/articles/PMC4928889/) has a combined extinction estimate of 12,280 ± 110 years BP. Its reported band falls inside GS-1 and **418–836 years before the end** when the Greenland end error is included. The estimate is regional and the quoted band is not an event duration.

For an interval [young, old] and boundary B ± E, the displayed signed gap runs from young − B − E to old − B + E. Positive means earlier. A range containing zero permits overlap. This is a sensitivity test, not a probability of simultaneity. Local disappearance, last recovered specimen and global extinction are different claims. Temporal overlap alone cannot identify a cause.

<h2 id="q23">Did the Southern Hemisphere also cool during the Younger Dryas?</h2>

Southern records differ by place and timescale. An [Antarctic ice-core comparison](https://cp.copernicus.org/articles/7/671/2011/) finds strong warming over much of Antarctica while Greenland was cold. The Antarctic Cold Reversal largely preceded this. [New Zealand’s glacier record](https://doi.org/10.1038/nature09313) also shows retreat during the Younger Dryas. Reducing northward Atlantic heat transport can leave more heat in the south, a response known as the bipolar seesaw.

Within the longer trend, northern New Zealand [kauri rings and isotopes](https://doi.org/10.1029/2020GL090299) record a downturn around 12,500–12,380 calibrated years BP. That row in the comparison describes a duration. Tree growth also responds to moisture. Neither a tree series nor a single glacier is a hemispheric thermometer.

<h2 id="q29">Why can high obliquity favor a Martian ice age when low obliquity favors ice growth on Earth?</h2>

Both planets get stronger polar summer sunlight at higher tilt. The difference lies in **which ice is being tracked**. On Earth the question is often whether snow survives summer on high northern land to build large ice sheets. Cooler summers can help. On Mars, extra summer sunlight at the poles can release water vapor by sublimation. Atmospheric transport and deposition can then build dusty, ice-rich layers at lower latitudes.

[Head et al.](https://doi.org/10.1038/nature02114) interpret deposits reaching roughly 30° latitude as evidence for a recent Martian ice age around 2.1 to 0.4 million years ago. Ice can retreat at one reservoir while growing elsewhere. [NASA Mars observations](https://science.nasa.gov/mission/mars-reconnaissance-orbiter/science-highlights/) · [Martian orbit solutions](https://ssp.imcce.fr/insola/earth/online/mars/mars.html). The Earth sunlight calculator uses Earth’s solar constant and year length.
