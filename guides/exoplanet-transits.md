# Exoplanet transit cadences

The [transit explorer](../exoplanet-transits.html) compares two or more planets in one system. The input time, plotted time and shared query use the published barycentric dynamical clock, BJD_TDB.

- The TRAPPIST-1 numbers use Ducrot et al. Table 4. Periods are in days, epochs have 2,450,000 days added back to their published offset, and first-to-fourth contact durations are converted from minutes to days. [Ducrot et al. 2020](https://www.aanda.org/articles/aa/pdf/2020/08/aa37392-19.pdf#page=8)
- The HD 110067 numbers use Luque et al. Table 1. Epochs have 2,457,000 days added back to their published TESS offset. The fits for e and g use priors derived from the proposed resonance chain. [Luque et al. 2023](https://www.nature.com/articles/s41586-023-06692-3#Tab1)

Each modeled midpoint is the source epoch plus an integer multiple of the published period. The midpoint search finds windows with one transit center per selected planet, bounded by the first and last center. The contact search uses the intersection of each planet’s modeled first-to-last contact interval, assuming a fixed duration centered on each midpoint. It requires positive time in common. The plot clips windows and transits to the chosen time span. Zooming changes the view of the selected match while keeping the original search span.

The transit searches are nominal linear models. Timing variations, duration changes and measurement uncertainty affect real transits and can accumulate over the span of the fit. Results retain BJD_TDB so they can be compared with the source ephemerides. Converting to observation times at a particular site requires an additional time-scale and light-travel correction.

The ratio table compares adjacent periods with small-integer ratios. Ratios measure the relationship between orbit lengths in time. Transits depend on the epoch of each planet as well, and proving dynamical resonance requires the corresponding resonant angles or an orbital model. [Study of the HD 110067 resonant chain](https://iopscience.iop.org/article/10.3847/2041-8213/ad50d2) · [TRAPPIST-1 dynamical model](https://arxiv.org/abs/2010.01074)

## Observed timings

The TRAPPIST-1 observation layer uses the 159 distinct Spitzer midpoint measurements tabulated in Ducrot et al. tables A.4 and A.5, at 3.6 and 4.5 μm. The residual is the measured midpoint minus the linear ephemeris at the published epoch number. The bars are reported 1σ timing errors on the measurement. They exclude ephemeris uncertainty and transit timing variation as separate model terms. The adopted reference midpoint for planet f is 2457671.3737299 BJD_TDB, checked against the NASA Exoplanet Archive’s Ducrot entry. The refresh command is `python scripts/refresh-trappist-timings.py`. [CDS timing archive](https://doi.org/10.26093/cds/vizier.36400112) · [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/overview/TRAPPIST-1)

The observed midpoint search uses the reported centers present in the selected span. Each selected planet must contribute a recorded center in the same joint window. For a nominal model match, the archive check looks up the corresponding published epochs and states which were recorded. A gap in coverage leaves the nominal match unverified. Midpoint records by themselves do not provide observed first- and last-contact intervals.
