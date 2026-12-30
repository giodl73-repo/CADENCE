# Why the crest can outrun the water

[Play the tide](../tidal-motion.html#channel) or [compare observed harbor ranges](../tides.html). The first is a controlled experiment. The second uses station records.

<h2 id="q217">Why do tidal crests on a map move in different directions and sometimes faster than Earth turns?</h2>

A crest connects places at the same stage of an oscillation. When opposing waves put many places almost in step, the time of high water can change very little over a long distance. Dividing distance by that tiny delay gives a huge speed. Near an amphidromic point the range can instead shrink to zero and the phase becomes indeterminate.

1. [Turn off the westbound and solar waves](../tidal-motion.html?west=0&solar=0&across=0#channel). At 100 m depth a single wave travels at √(gH) = 31.32 m/s. At its 1 m crest the water moves east at 0.313 m/s.
2. [Balance the two shores](../tidal-motion.html?along=0&across=55&elapsed=0#channel). At the left edge, 330 km north, the combined phase moves east at about **8,813 km/h**. The water there moves east at **0.00387 m/s**. Earth's surface moves at about 1,183 km/h in an inertial frame at 45°. That speed puts no upper bound on a phase pattern observed in the rotating frame.
3. Press Play, then move from 0 h to 177.25 h. The local lunar and solar signals nearly oppose each other at the left edge. Their relative phase advances 360° in 354.37 h. Farther east their relative phase differs. Toggle the sign of latitude to switch the favored shores.

**Reproduce the map.** Use the [linear Kelvin wave solution](https://geo.libretexts.org/Bookshelves/Oceanography/Coastal_Dynamics_%28Bosboom_and_Stive%29/03%3A_Ocean_waves/3.08%3A_Propagation_of_the_tide/3.8.3%3A_Kelvin_waves) with c = √(9.81H), f = 2Ω sin(latitude), Ω = 7.292115 × 10⁻⁵ rad/s. From the south bank measure y north and x east. North of the equator the eastbound amplitude decays as exp(−|f|y/c). The westbound one decays from the north bank. Exchange shores south of the equator. For each of [NOAA’s M2 and S2 speeds](https://tidesandcurrents.noaa.gov/harcon.html?id=8443970), 28.984104 and 30 degrees/hour, convert to rad/s and set k = ω/c. Add the complex fields E exp(i(kx − ωt)) and W exp(i(−kx − ωt)). Height is the real part. Multiply the real difference by c/H for eastward water velocity.

For summed phase φ, normal speed is |∂φ/∂t| / |∇φ|. The heading follows −(∂φ/∂t)∇φ. The calculation suppresses phase speeds below 1 μm amplitude or 10⁻¹³ rad/m phase gradient. The combined contour traces oscillation phase. A changing envelope can shift the time of an actual maximum. Energy transport, a particular parcel, and the sweep of this contour are different measurements. A real coast needs bathymetry, forcing and dissipation.

<h2 id="q239">Could the daily pattern of air traffic measurably affect tides?</h2>

Even a deliberately concentrated mass gives a very small direct gravitational signal. Put 10,000 hypothetical aircraft of 200 tonnes each directly overhead at 10 km. This puts all 2 × 10⁹ kg at the minimum assumed distance at once. Gm/r² ≈ 1.33 × 10⁻⁹ m/s², about 0.12% of the near-side lunar differential scale 2GMₘRₑ/d³ ≈ 1.1 × 10⁻⁶ m/s². The attraction of a distributed fleet varies with route, altitude and direction. Subtracting the changed ground load is also necessary for a real daily mass budget.

Acceleration alone does not predict local water level. Even the static potential scale Gm/(rg) for this pile is only **1.4 μm**. [NOAA’s individual water-level measurement accuracy](https://tidesandcurrents.noaa.gov/publications/CO-OPS_Measurement_Spec.pdf#page=1) for several sensors is ±20 mm. A local noise spectrum requires actual measurements. In the [two-port check](#q240), monthly hourly fit residuals are 56–207 mm RMS. To test a periodic signal, use a real flight mass map, an ocean response model, instrumental spectra, meteorology and independent quiet days. This bound covers direct gravity under the stated height assumption only. [NASA’s guide to tidal gravity](https://science.nasa.gov/moon/tides/) explains why differences across a body matter.

<h2 id="q240">Why can seasonal corrections to tide tables differ even between nearby ports?</h2>

Separate a shift of the **whole water surface** from a change in the **size of an oscillation**. Wind, pressure, river flow, water density and currents affect seasonal levels. Stratification and tidal conversion can alter a constituent as well. See [NOAA’s seasonal analysis](https://www.tidesandcurrents.noaa.gov/publications/Tech_rpt_53.pdf#page=53) and [Gulf of Maine M2 studies](https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2022GL101671).

I compared [Boston](https://tidesandcurrents.noaa.gov/stationhome.html?id=8443970) with [Portland, Maine](https://tidesandcurrents.noaa.gov/stationhome.html?id=8418150) using verified hourly heights relative to NAVD88 in UTC, January and July of 2021 through 2024. Values are mean July minus January over four pairs, in mm. Parentheses give the smallest and largest annual differences.

| Station | Mean level | M2 amplitude | S2 amplitude |
| --- | --- | --- | --- |
| Boston | −12.6 (−112.9 to +34.3) | −4.0 (−18.9 to +28.2) | −39.0 (−44.4 to −34.4) |
| Portland | +9.2 (−81.6 to +67.8) | −4.9 (−17.6 to +25.7) | −39.6 (−43.1 to −32.3) |

The 2024 January level strongly affects the averages. Even the sign of the paired level change varies by year at both ports. Four winters and summers cannot establish a climatological correction. Fit each 744-hour series separately with a constant and sine/cosine pairs for M2, S2, N2, K1 and O1. Take coefficient lengths for amplitudes and the raw monthly average for mean level. Weather and unresolved constituents such as K2 near S2 leak into a short fit. A longer, nodally corrected analysis is needed to attribute changes.

Run `python scripts/seasonal-harbors.py` with NumPy from the repository root. It queries the [CO-OPS data service](https://api.tidesandcurrents.noaa.gov/api/prod/), checks for missing hours, and prints the fit residuals. Retrieval on 2026-12-29 used all 11,904 observations. No raw gauge data are bundled with this comparison.

<h2 id="q266">How much does dissipation of lunar and solar tides heat Earth?</h2>

[Satellite tide analysis summarized by NASA](https://science.nasa.gov/earth/earth-observatory/dissipation-of-tidal-energy-654/) puts roughly 1 TW, or 25–30% of tidal dissipation, in the deep ocean. Inverting those rounded figures gives a total ocean scale of **3.3–4 TW**. Over 4π × (6.371 × 10⁶ m)² this is about **0.0065–0.0078 W/m²**. For scale, [Davies and Davies](https://se.copernicus.org/articles/1/5/2010/se-1-5-2010.html) estimate heat flowing out of Earth's interior at 47 ± 2 TW, about 0.092 W/m².

Dissipation converts mechanical energy into mixing and ultimately heat, with large regional differences. This budget includes the ocean tides together. It cannot apportion a local temperature change between Moon and Sun. A closed volume would change by PΔt/(mass × specific heat). The ocean exchanges heat with air, ice and neighboring water, so a temperature forecast also needs transport, loss rates, volume and elapsed time.

<h2 id="q229">Can one observed high tide anchor predictions within 15 minutes for 15 years in western Ireland?</h2>

**A single repeating M2 clock failed this test at Galway Port.** [Start at the sampled high of 1 January 2009, 07:48 UTC](../tidal-motion.html#galway). Advance by 360° divided by 28.9841042° per hour, about 12 h 25 min. Compare with later observed high waters for fifteen calendar years. This is a retrospective test of the shortcut. Operational forecasts use local information and many constituents.

Of **9,770 later highs**, 1,103 (11.29%) were within 15 minutes. The median absolute error was 56.9 minutes and the 95th percentile 121.6 minutes. The largest miss was 210.5 minutes on 31 March 2011 at 04:42 UTC. Positive signed errors mean the gauge peak came later. Annual median signed error changed from +53.4 minutes in 2009 to +63.6 in 2023. The intervening years move both ways. Check missed individual peaks before attributing a trend to anything physical.

[Use February as a common test start](../tidal-motion.html?holdout=February#galway) and save all 56 January reference choices. Their success rates range from 2.19% to 31.67% at the same 15-minute tolerance. The best was identified after seeing the test set. Changing the peak check from three hours to 2½ or 3½ hours on each side keeps the original anchor’s success rate close to 11.3%.

The [Marine Institute’s Irish National Tide Gauge Network](https://erddap.marine.ie/erddap/tabledap/IrishNationalTideGaugeNetwork.html) provides the Galway Port heights relative to Ordnance Datum Malin. The data are [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The refresh script `scripts/galway-highs.py` uses NumPy and saves annual downloads locally. It retains 1,329,468 readings with quality flag 1 from January 2009 through 2 January 2024, with 879 breaks longer than seven minutes.

Peak selection is independent of the clock. Require data on both sides without those breaks, the largest sampled height in the window and a fall of at least 0.3 m toward each end. Use the first tied maximum. Sampling switches from six to five minutes. Match each retained high to the nearest M2 cycle and exclude cycles with multiple matches. Missing windows do not count as successes or failures. The default comparison had no ambiguous matches. [NOAA explains the constituent frequencies](https://tidesandcurrents.noaa.gov/publications/Understanding_Tides_by_Steacy_finalFINAL11_30.pdf#page=51). A single high cannot fix the amplitudes and phases of the other constituents or predict meteorological effects. Test another harbor independently.
