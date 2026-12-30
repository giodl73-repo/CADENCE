# Variable stars and pulsar signals

[Open the signal lab](../signal-lab.html). Compare a brightness change, the stability of a clock and a dispersed radio signal. Download a sample TSV beside each file picker to see the expected units. Local files stay in the browser. A shared link carries the settings and loads the supplied example.

<h2 id="q209">How can I track a variable star such as T Coronae Borealis and get alerts for unusual changes?</h2>

For current observations search for **T CrB** in the [AAVSO observation tools](https://mintaka.aavso.org/data-access). Use one filter at a time and check the flags and observer notes. The [BAAVSS Alert Group](https://britastro.org/section_information_/variable-stars-section-overview/baavss-alert-group) describes how to subscribe to reports of variable-star activity. It covers many stars. A report may require independent confirmation. [AAVSO explains how it checks T CrB reports](https://aavso.org/blog/no-it-didnt-erupt-yet-how-aavso-is-vetting-t-crb-data/).

[Try a recorded light curve](../signal-lab.html#star). T Coronae Borealis is TIC 462607643. In NASA TESS Sector 51 (April–May 2022), retaining finite times, positive finite PDCSAP flux and QUALITY = 0 leaves 7,644 of 17,707 samples. A gap of **8.11945 days** separates two parts of the retained series. Filtering contributes to the gap. The blank region cannot tell us how bright the star was.

The lab computes −2.5 log₁₀(flux / median retained flux). The first day contains 720 retained measurements and sets a reference median of +0.009166 mag. Later, three readings in a row are at least 0.08 mag brighter, peaking at BJD TDB − 2457000 = 2717.2131206. [Require four readings](../signal-lab.html?repeats=4#star) and none qualify. The threshold was selected after inspecting this example. Flickering, instrumental effects and processing can all change apparent brightness. This exercise establishes neither an eruption nor a calibrated visual magnitude.

For local files use increasing time in days and one magnitude per row. Gaps exceeding the chosen duration break the run. Inspect neighbors and other instruments before acting on a candidate. The page runs on demand and sends no alerts.

The pinned [MAST FITS file](https://archive.stsci.edu/missions/tess/tid/s0051/0000/0004/6260/7643/tess2022112184951-s0051-0000000462607643-0223-s_lc.fits) was reduced by `scripts/refresh-tcrb.py` with Astropy and NumPy. Times are barycentric TDB, rounded to 10⁻⁷ day. Relative magnitudes are rounded to 10⁻⁶ mag. These digits describe storage precision. Credit [NASA TESS and the Science Processing Operations Center](https://heasarc.gsfc.nasa.gov/docs/tess/data_products.html), supported by the NASA Explorer Program, and MAST at STScI. See the [T CrB identification and sector comparison](https://www.mdpi.com/2218-1997/12/9/254).

<h2 id="q221">How do I compute Allan deviation from pulsar timing observations for comparison with clocks?</h2>

[Run the stability benchmark](../signal-lab.html#allan). Use the residual x in seconds after the timing model, with elapsed seconds as the horizontal coordinate. For spacing Δ and factor m, τ = mΔ. For every contiguous triple separated by m samples, form dᵢ = xᵢ₊₂ₘ − 2xᵢ₊ₘ + xᵢ. **Overlapping Allan deviation** is √[Σdᵢ²/(2N)] / τ where N counts contributing triples. It is dimensionless. Adjacent terms can share observations.

The test integrates the nine fractional frequency numbers in [NIST SP 1065, tables 29 and 30](https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication1065.pdf#page=117) after scaling by 10⁻¹² for a one-second sample. At τ = 1 s the result is 9.122945 × 10⁻¹¹ from eight triples. At 2 s it is 8.595287 × 10⁻¹¹ from six triples. Compare the overlapping row of the reference table. A constant frequency offset cancels in the second difference.

Real pulsar residuals often arrive irregularly. The calculator splits wherever a spacing differs from Δ by over one part per million and never bridges a break. No three consecutive readings means no estimate. Avoid inventing measurements by filling a long gap. A fitted spin and spin-down remove low-frequency content, and dispersion, clock corrections and measurement errors affect the comparison. For irregular long-term pulsar data see [Matsakis, Taylor and Eubanks on σz](https://cdsarc.u-strasbg.fr/vizier/ftp/vizier/aa/papers/7326003/2300924.pdf). That statistic uses a different fit.

<h2 id="q285">How can I recover a pulsar’s period and dispersion measure from sampled telescope voltages?</h2>

**Start by identifying what the voltages mean.** A digitizer rate alone gives no channel frequencies. For raw baseband find the tuning, bandwidth, sideband order, sample clock, bit packing, polarization and real versus complex convention. Unpack, calibrate and channelize with the receiver’s filter or an appropriate Fourier filter bank. A complex channel’s power is I² + Q². The browser exercise starts later, with synchronized, already channelized real voltages, one per frequency and time.

[Play the dispersion sweep](../signal-lab.html#pulse). The synthetic capture has eight 400–800 MHz channels, a 2 ms interval and 8,192 rows. A Gaussian pulse modulates random power with a true 500 ms period and dispersion measure 24 pc cm⁻³. DM is the free-electron column along the sightline. The [cold-plasma dispersion law](https://arxiv.org/pdf/1201.5380) gives a delay of 4.148808 × 10⁶ DM (f⁻² − fₕ⁻²) milliseconds for frequency f and highest frequency fₕ in MHz. Here the two extremes differ by **466.74 ms**.

1. Square the real voltage and divide by the channel’s mean power. Subtract one. For each trial DM, advance the delayed channels to the nearest sample and average them. Keep the same 7,803 samples on every default trial, trimming for the largest delay.
2. For each trial period, bin the fractional part of time / period into 32 phase bins. Score the fraction of total variance explained by the bin means, weighted by bin occupancy. Reject empty bins or zero variance.
3. The 41 × 41 grid recovers **500 ms and DM 24**, with a score around 0.620. Slide to DM 0. At the same period the score falls to about 0.096. Change the grid or inspect the saved scores for competing peaks.

Only the simulated example comes with known truth. For a local recording, put `seconds` followed by channel centers in MHz on the first line. Use 2–32 channels and a uniform time grid. Supply enough data for four periods after the maximum shift. Interference, intra-channel smearing, orbital acceleration, telescope clock errors and harmonics all need checks. This is incoherent dedispersion with a topocentric trial period. It omits coherent voltage corrections, barycentering and detection significance. See [NRAO’s pulsar chapter](https://www.cv.nrao.edu/~sransom/web/Ch6.html).

<h2 id="q243">How could comparing many pulsar signals reveal gravitational waves, and what sets the detectable frequencies?</h2>

Predict pulses for each star and subtract the predictions from measured arrival times. A slowly varying gravitational wave changes propagation times. Some fluctuations are specific to each star. A signal near Earth can affect many lines of sight with a characteristic angular correlation. [NANOGrav’s background analysis](https://nanograv.org/15yr/Summary/Background) tests that Hellings–Downs pattern. A common clock error, an error in the Solar System ephemeris and noise in individual pulsars have different signatures.

[Try fifteen years of observations spaced fourteen days apart](../signal-lab.html#bands). A wave fitting once takes 15 years, about 2.11 nHz. Two samples per cycle give an ideal upper scale of 413 nHz. The pulsar can spin hundreds of times each second while the residual series probes changes over years. A laser interferometer compares light paths directly, letting [ground detectors](https://ligo.org/Glossary/) respond to much faster changes in the tens to thousands of hertz.

<h2 id="q253">What frequency gaps remain between pulsar timing and ground or space interferometers?</h2>

[Compare on one logarithmic scale](../signal-lab.html#bands). The default pulsar window ends near 4.13 × 10⁻⁷ Hz. A representative [LISA design range](https://sci.esa.int/documents/35005/36499/1567258681608-LISA_YellowBook_ESA-SRE-2011-3_Feb2011.pdf#page=55) is about 10⁻⁴ to 0.1 Hz. The [LIGO–Virgo glossary](https://ligo.org/Glossary/) gives a typical ground band of roughly 20–1,000 Hz. [ESA has adopted LISA](https://www.esa.int/missions/about-us/directorates/science/lisa/lisa). Its plotted band is a plan.

The two intervening regions motivate [microhertz proposals](https://arxiv.org/abs/1908.11391) and [decihertz concepts](https://arxiv.org/abs/2104.14583). The colored spans for proposals illustrate frequency regions of interest. They do not promise coverage at every point. The pulsar limits use 1/span and 1/(2 × spacing) from a regular grid. Real fits, uneven sampling, noise and strain sensitivity matter across all bands. A gap on this chart does not exclude other experimental limits.

<h2 id="q262">Why weren’t transiting planets noticed earlier in long-running variable star observations?</h2>

A Jupiter-sized dark body crossing a Sun-sized disk blocks roughly (0.1)² = 1% of the light, about 0.011 mag. An Earth-sized example at radius ratio 0.0092 blocks only 85 parts per million. Even an observer precise enough to see one dip must watch the right star at the right time and recover a repeat. A three-hour transit every three days occupies about 4% of the time.

Historical visual series often have much coarser precision and combine irregular observations of known variables. See [AAVSO’s data guide](https://archive.aavso.org/quickstart-guide-using-aavso-data/). A targeted transit search could exploit an orbit inferred from velocities, as for [HD 209458](https://arxiv.org/abs/astro-ph/9911436). [Kepler](https://science.nasa.gov/mission/kepler/) followed about 150,000 stars in one field in its original survey. [Fold several actual Kepler-18 dips](../light-curves.html#transits) and check that different cycles contribute.

<h2 id="q270">How can we tell a Cepheid from another periodic variable before using its period to estimate distance?</h2>

[Fold the same data](../light-curves.html#fold) at P and 2P. Alternating depths, separate narrow minima or a flat interval between dips can point to an eclipsing binary. Many classical Cepheids show a steep rise and slower return. A smooth near-sinusoid can be an overtone pulsator or another variable. Shape and period overlap.

Compare the Fourier amplitude ratios and phase differences with classified stars, then check color, parallax, luminosity and changes in radial velocity. [Gaia’s Cepheid validation](https://www.aanda.org/articles/aa/pdf/2023/06/aa43990-22.pdf) uses multiple diagnostics. Distinguish classical, anomalous and Type II Cepheids and identify the pulsation mode before choosing a period–luminosity calibration. Using the distance you hope to infer to prove the classification would be circular.

<h2 id="q271">Are the seven post-Keplerian parameters in the Double Pulsar timing study a standard set?</h2>

The seven in [Kramer et al., Fig. 13, Table IV and Appendix A](https://openaccess.inaf.it/bitstream/20.500.12386/32866/1/Kramer2021-DPSR_editorial.pdf#page=28) are quantities accessible in this particular system. Different timing models and data can constrain different combinations. The following list follows the figure’s counting convention.

| Symbol | What changes | Units used here |
| --- | --- | --- |
| ω̇ | Direction of periastron advances | Degrees per year |
| γE | Combined time dilation and gravitational redshift delay amplitude | Milliseconds |
| Ṗb | Observed change of orbital period, subject to kinematic and other corrections | Seconds per second |
| r | Range coefficient of Shapiro propagation delay | Microseconds |
| s | Shape coefficient of Shapiro delay, sin i in the leading interpretation | Dimensionless |
| Ωspin,B | Precession rate of pulsar B’s spin inferred from eclipse geometry | Degrees per year |
| δθ | Angular deformation of the relativistic orbit relative to the timing eccentricity | Dimensionless |

The six constraints drawn in the figure include B’s spin precession. The seventh, δθ, is weakly constrained in that projection. The mass ratio R is separate. The timing table uses TDB units and fits a logarithmic shape zₛ with s = 1 − exp(−zₛ). Its additional qNLO scales higher-order propagation effects. Counting adjacent rows in the fit table would miss the eclipse measurement. See the [paper and supplementary material](https://arxiv.org/abs/2112.06795).

<h2 id="q284">Does a star have to vary periodically or more than once to count as variable?</h2>

No fixed period is required. [Variable-star categories](https://mintaka.aavso.org/types-of-variables-guide-for-beginners) include pulsation, irregular activity and eruptions. A one-off transient can enter a survey alert stream on a single significant difference image, as in the [ZTF alert model](https://www.ztf.caltech.edu/ztf-alert-stream.html). Establishing what happened requires follow-up. Many catalogs distinguish a transient from a repeatedly variable source.

Try a control in the [brightness checker](../signal-lab.html?baseline=1&gap=2&threshold=0.3&repeats=1#star). Supply a two-column file with the rows below. One bright outlier passes a one-reading rule and fails a two-reading rule. The exercise has no astrophysical event in it.

```text
day mag
0.0 12.00
0.5 12.00
1.0 11.50
1.5 12.01
2.0 12.00
```

For a periodic claim, test the phase coherence on later cycles. For an irregular change, compare with stable field stars and the estimated uncertainties. For a transient, examine the images, detector artifacts and independent reports.

<h2 id="q299">How do I compute a Lomb–Scargle false alarm probability after narrowing the frequency search?</h2>

Keep the LombScargle object. The two outputs from `autopower` are arrays, and the maximum power is the statistic. Pass the intended limits to both calls, in units reciprocal to the times. [Download the full example](../scripts/period-search.py) with simulated times, measurements and errors.

```python
from astropy.timeseries import LombScargle

limits = dict(minimum_frequency=0.12, maximum_frequency=0.28, samples_per_peak=8)
model = LombScargle(t, y, dy=dy, normalization="standard")
frequency, power = model.autopower(method="cython", **limits)
peak = power.max()
p = model.false_alarm_probability(peak, method="baluev", **limits)
```

With the script’s seeded data, Astropy 8.0.1 and NumPy 2.4.1, the narrow search has 87 frequencies, a 5.038-day peak and p ≈ 0.02261. The actual grid ends at 0.28072625 cycles/day. [Astropy’s implementation](https://docs.astropy.org/en/stable/_modules/astropy/timeseries/periodograms/lombscargle/core.html) passes the upper grid frequency into the analytic probability calculation. Changing the lower bound need not produce a correction for the width of a narrow band.

To test the exact searched grid, the script repeats the same search on 999 independent Gaussian noise realizations with the same times and errors. Eleven maxima exceed or equal the narrow peak, giving (11 + 1)/1000 = 0.012. The 0.02–1.0 search gives 72 exceedances, or 0.073. These are noisy estimates under a specific null model. If the band was chosen after a wider scan, repeat that whole selection procedure. Account for correlated noise when present. A [false alarm probability](https://docs.astropy.org/en/stable/timeseries/lombscargle.html) does not give the probability the chosen alias is correct.
