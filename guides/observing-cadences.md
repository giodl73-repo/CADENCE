# Local eclipses and dark-sky meteor cadences

The [observing cadence explorer](../observing-cadences.html) uses the same latitude and longitude for its eclipse and meteor calculations. Each site is a point at sea level. Displays use UTC.

## Solar eclipses at one site

The local search uses Astronomy Engine’s solar eclipse calculations. It lists the local maximum, eclipse type, fraction of the Sun’s disk obscured, and the Sun’s modeled altitude at that maximum. The recurrence gap is the elapsed time from the previous listed local maximum. A listed peak can fall below the horizon when another portion of the eclipse is visible. The model uses an ideal horizon. The eclipse-date link loads the local results alongside a separate global catalog. Local and global peaks can differ in time or calendar date. [Astronomy Engine local eclipse documentation](https://www.npmjs.com/package/astronomy-engine/v/2.1.19) · [NASA global solar eclipse catalog](https://eclipse.gsfc.nasa.gov/SEcat5/SEcatalog.html)

## Nominal shower maxima and darkness

The nominal dates use the fixed solar longitudes and reference radiants in the IMO’s 2026 Working List of Visual Meteor Showers. The crossing is computed in the J2000 ecliptic. Taking the same longitude in different years tracks a seasonal reference position. Actual maxima and rates depend on the meteoroid stream. Radiants are treated as fixed at their tabulated J2000 positions for the window and rotated to the date for altitude calculations. [IMO Table 5](https://www.imo.net/files/meteor-shower/cal2026.pdf#page=25)

Sampling runs every 15 minutes from 24 hours before to 24 hours after the nominal maximum. A sample qualifies when the Sun is at or below −18°, the Moon is at or below the geometric horizon, and the radiant meets the chosen altitude threshold. The displayed windows run from the first through last qualifying sample in each run. The illumination percentage is the modeled fraction of the lunar disk illuminated at the nominal maximum. The screen measures geometric conditions, with no sky-brightness or stream-rate calculation. The date comparison sends the nominal UTC date to Find overlaps.
