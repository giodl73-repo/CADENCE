# Lunar nodal regression and standstills

The lunar orbit is inclined about 5.1 degrees to the ecliptic, the plane of Earth's orbit around the Sun. The Moon crosses that plane at an ascending node when it moves north and a descending node when it moves south. The nodes move westward around the ecliptic, completing a circuit in roughly 18.6 years. [NASA lunar orbit reference](https://eclipse.gsfc.nasa.gov/SEhelp/moonorbit.html)

Relative to Earth's equator, the Moon's orbital inclination varies between about 18.3 and 28.6 degrees. At a major lunar standstill, the effects of Earth's axial tilt and the lunar orbital inclination add, giving the widest north-south sweep during a month. About 9.3 years later, they oppose each other and the monthly range is narrowest, at a minor standstill. [NASA lunar inclination cycle](https://ntrs.nasa.gov/api/citations/20140003573/downloads/20140003573.pdf#page=100)

The animation fixes the two inclinations at 23.44 and 5.145 degrees and starts at a major standstill. The nodes are shown from above the ecliptic. The chart shows the maximum magnitude of monthly geocentric declination, or angular distance north or south of Earth's celestial equator. To compare the model with observations, use a lunar ephemeris for the dates and account for observer latitude and parallax when converting declination to local rise and set directions.

## Related lunar clocks

- The draconic month is the time from one ascending-node passage to the next. A full or new Moon near a node makes an eclipse possible.
- The anomalistic month runs from perigee to perigee. The lunar apsides also rotate, with a mean period of about 8.85 years. [Lunar apsidal and nodal periods](https://agupubs.onlinelibrary.wiley.com/doi/10.1029/2006JC003671)
- The 18.6-year lunar nodal cycle also supplies a prominent term in Earth's nutation, the smaller changes in Earth's spin-axis direction superimposed on axial precession.

## Eclipses and Earth's nodal nutation

The explorer now shows the prograde lunar apsis alongside the retrograde node. Its Earth-orientation view uses the leading lunar-node term in nutation, about 17.2 arcseconds in longitude and 9.2 arcseconds in obliquity. These are coordinate amplitudes evaluated at the schematic node phase. [USNO nutation series](https://aa.usno.navy.mil/downloads/Circular_163.pdf)

Eclipse seasons recur about 173 days apart. The Saros is a near match between 223 synodic months, 242 draconic months and 239 anomalistic months. Those periods track lunar phase, node passage and return to perigee, respectively. Four selected Saros 139 members show how the longitude of greatest eclipse changes with each recurrence. A three-Saros return to roughly the same longitude is called an Exeligmos. [NASA periodicity](https://eclipse.gsfc.nasa.gov/SEsaros/SEperiodicity.html), [Saros 139 catalog](https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros139.html)

## Lunar libration

Open [Lunar libration](../libration.html), then choose two dates in **Jump to Full Moon**. The Moon keeps roughly the same face toward us, but the perspective rocks east–west and north–south. The east–west component is tied mainly to orbital speed and the anomalistic month, about 27.55 days. The north–south component is tied mainly to the Moon's tilt relative to its orbit and the draconic month, about 27.12 days. [NASA longitude guide](https://science.nasa.gov/svs/moon-essentials-libration-in-longitude/) · [NASA latitude guide](https://science.nasa.gov/svs/moon-essentials-libration-in-latitude/)

CADENCE evaluates geocentric libration longitude and latitude with Astronomy Engine 2.1.19. It samples the 60-day plot daily about the selected instant, and uses the modeled instant of opposition in ecliptic longitude for Full Moon selections. The day slider alone samples 00:00 UTC. A local view also depends on the observer’s position. [Astronomy Engine reference](https://github.com/cosinekitty/astronomy/blob/master/source/js/README.md#Libration)

For example, the Full Moons of January 3 and March 3, 2026 have modeled libration latitudes of **−5.55°** and **+0.53°**. The longitude and apparent size also change, so the Full Moon label alone leaves room for different views of its surface.
