# Meteor rates, sunspots and reversals

[Open the five comparisons](../activity.html). Each starts with an actual observation or a stated example. Check the result again after changing one assumption.

<h2 id="q164">Where on Earth can an observer see the Perseids?</h2>

The Perseids appear to fan out from a point in the northern sky. Earth’s spin raises that radiant for some observers while the Sun is still up. Try the [map at 09:00 UT](../activity.html?quarter=36#radiant) on 12 August 2025. At 34° N, 116° W the radiant is about 39° up and the Sun about 38° down. At this longitude 21 of 96 quarter-hour samples meet a 20° radiant floor and a −18° solar limit at 34° N. Move to 66° N and the sky never gets that dark. At 34° S the radiant stays below the horizon all day. Observers near the equator can have a window too.

The map uses a nominal J2000 peak direction (48° right ascension, +58° declination), rotated to the date. It samples altitudes on a two-degree grid, computes the chosen site separately and ignores atmospheric refraction. The radiant drifts through August. Treat dates far from maximum as a test of geometry. A successful sample says nothing about actual meteor flux, local sky brightness or clouds. Use the [International Meteor Organization calendar](https://www.imo.net/files/meteor-shower/cal2024.pdf#page=12) for shower context and [check moonlight at your site](../observing-cadences.html).

<h2 id="q165">How much meteor activity remains a day or two after maximum?</h2>

In the Nippon Meteor Society’s [2003 Geminid observations](https://www.nms.gr.jp/en/rep03gem_en.html), the daily zenithal hourly rate (ZHR) reached 174.3 ± 2.8 for the night ending December 15 in Japan. The next two estimates were 53.2 and 15.5, about 31% and 9% of that maximum. The last value comes from **four meteors in one observer-hour**. Set the [minimum exposure](../activity.html?minHours=2#shower) to two hours and that comparison disappears.

Count divided by effective observing time answers what these observers saw per hour. ZHR adjusts for factors such as sky quality and radiant altitude to compare with an idealized observer. The reports give counting errors, which leave additional uncertainty in those corrections. Day zero is the highest reported daily ZHR in the selected nights, even when you switch to raw rates. It can miss the instantaneous maximum.

The [2003 Perseid report](https://www.nms.gr.jp/en/rep03per_en.html) has no corresponding daily rates one or two nights after August 13. Three nights later the ZHR was 63.5 ± 10.2 from 1.8 hours, compared with 178.2 ± 7.8 at the observed maximum. Filling the gaps with a smooth curve would imply information the record lacks.

<h2 id="q167">What do the different lines and peak heights in a solar-cycle chart represent?</h2>

Start with the axis label, series version and date the prediction was issued. In the [SILSO v2 sunspot number](https://www.sidc.be/SILSO/datafiles), monthly numbers average daily observations. A centered 13-month smoother gives the first and last months half weight and divides the weighted sum by twelve. It needs six subsequent months. In Cycle 22, the monthly high was **284.5 in June 1989**, while the [smoothed maximum](https://www.sidc.be/SILSO/cyclesminmax) was **212.5 in November 1989**.

For Cycle 25 the [original 2019 panel forecast](https://swpc-drupal.woc.noaa.gov/news/solar-cycle-25-forecast-update) centered on a smoothed 115 in July 2025, with ranges of ±10 and ±8 months. In observations through 2025 the largest smoothed value was 160.9 in October 2024. Compare that with the forecast using the same smoothing. The monthly 216.0 in August 2024 is a different statistic. A revised forecast must carry its own issue date. The [sunspot map](../activity.html#sunspots) below the meteor plots measures **area**, so its colors cannot be read as sunspot numbers.

<h2 id="q168">What determines where sunspots appear on the Sun?</h2>

Magnetic flux emerging through the photosphere can form spots. [NASA’s solar-cycle explanation](https://solarscience.msfc.nasa.gov/SunspotCycle.shtml) describes how the two activity belts start at middle latitudes and migrate toward the equator. New high-latitude spots can appear while lower-latitude activity from the previous cycle continues. Try [1984–1999](../activity.html?from=1984&to=1999#sunspots). Cycle minima give useful landmarks. They cannot assign each spot to a particular cycle or predict a spot’s longitude.

The 1,907 [NASA MSFC rotations](https://solarscience.msfc.nasa.gov/greenwch.shtml) run from Carrington 275 to 2181. The compilation joins the Royal Greenwich Observatory record through 1976 and USAF/NOAA data with an area adjustment. Each row has 50 equal steps in sine of latitude, south to north. The map shows all populated bands within ±65°, with logarithmic color for area in millionths of a solar hemisphere. The cursor averages absolute band-center latitude weighted by area. At zero area the mean has no value.

Dates approximate rotation centers using [the Carrington epoch](https://docs.sunpy.org/en/stable/generated/api/sunpy.sun.constants.first_carrington_rotation.html) JD 2398167.4 plus (rotation − 0.5) × 27.2753 days. Use rotation numbers for comparison. The refresh script checks the north–south ordering against separate monthly hemisphere totals. Cycle dates and sunspot numbers are from WDC-SILSO, Royal Observatory of Belgium, Brussels ([CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)).

<h2 id="q169">How long does the transition during one geomagnetic reversal take?</h2>

Pick a definition before timing the switch. [Haneda and colleagues, Table 2](https://doi.org/10.1186/s40645-020-00354-y) tracked the Matuyama–Brunhes change at Chiba, Japan using virtual pole latitude from below −45° to above +45°. Across four related records they found **1.1 ± 0.4 thousand years** for this directional transition. A broader interval of [field instability](https://pmc.ncbi.nlm.nih.gov/articles/PMC8549982/) can last much longer. The [time between two reversals](../pole.html#reversals) measures something else again.

In the [TB2 core](../activity.html?section=3#reversal), the boundaries sit 0.68 and 1.23 m above the Byk-E ash. The age model takes this 0.55 m from 773.37 to 772.76 ka, a duration of 610 years. The mean midpoint across records is 772.9 ± 0.4 ka locally, or ±5.4 ka with chronology uncertainty. A common age offset shifts the entire interval and cancels when subtracting the endpoints. Changes to sedimentation rate can change its duration. Compare the published duration with a hypothetical constant rate and try sampling every metre. A narrow transition can lie between consecutive samples.

<h2 id="q170">Can a paleomagnetic record recover a past pole direction as well as its polarity?</h2>

Yes, if the record preserves an oriented magnetization. Declination measures the horizontal angle east of north and inclination measures dip downward. The [virtual pole example](../activity.html#pole) assumes a centered dipole. The [paleomagnetic geometry](https://cires1.colorado.edu/people/jones.craig/Teaching/GEOL5690/PaleomagNotes.pdf) gives angular distance to the pole as atan2(2 cos I, sin I), where I is inclination. Follow the direction of declination through that angle on a sphere.

At 35° N, 140° E, an inclination of 55° and declination of 10° imply a virtual pole near 81.82° N, 136.59° W. Change declination to zero and it moves to 89.47° N, 140° E. Both classify as normal. Near a geographic pole a small displacement can swing longitude by many degrees.

A single rock can retain local field structure, chemical overprinting or later tectonic tilt. Check specimen orientation, bedding and demagnetization, then compare independently dated sites. Sparse samples can recover the initial and final polarity while missing the pole path in between.
