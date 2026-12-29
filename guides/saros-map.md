# Saros returns on Earth’s surface

The [Saros map](../saros-map.html) compares solar eclipse members in families 136, 139, and 145 from 1900 through 2199. The separation between their two points of greatest eclipse is computed on a sphere from the catalog coordinates. The signed longitude change uses the shortest wrap across the 180° meridian. Dates and points of greatest eclipse come from the NASA family catalog. The approximate UT times are computed from the catalog’s dynamical time and ΔT. [Family 136](https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros136.html) · [Family 139](https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros139.html) · [Family 145](https://eclipse.gsfc.nasa.gov/SEsaros/SEsaros145.html)

A Saros is about 6,585.3 days. Earth’s extra rotation during the fractional day shifts the geometry of the next shadow westward. Three Saros cycles approximate an integer number of rotations and can bring the shadow back to a similar longitude. Latitude and local coverage can still change. [NASA Saros periodicity](https://eclipse.gsfc.nasa.gov/SEsaros/SEperiodicity.html)

Where present, a map line traces NASA tabulated samples of the central shadow path. The linked path tables give the northern and southern limits of the central path. The path tables and family coordinates can use slightly different ΔT assumptions. To check a site, CADENCE runs Astronomy Engine 2.1.19’s local shadow search at sea level and requires its peak to match the family member within 12 hours. The local results use that engine’s independent ephemeris and time model. [NASA example path table](https://eclipse.gsfc.nasa.gov/SEpath/SEpath2001/SE2024Apr08Tpath.html) · [Astronomy Engine](https://www.npmjs.com/package/astronomy-engine/v/2.1.19)

The coordinates, selected central paths and Natural Earth land outlines can be refreshed with `python scripts/refresh-saros-map.py`. Land polygons come from a pinned Natural Earth release data snapshot and use a simple longitude–latitude projection. [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/)

## Testing the one- and three-Saros rules

An audit of the bundled NASA catalog through 2024 checks the timing and the change in longitude of the point of greatest eclipse for each available pair. The test uses modeled catalog positions for past eclipses.

| Family | One Saros (6 pairs each) | Three Saros cycles (4 pairs each) |
|---|---|---|
| 136 | 110.7°–115.1° west | 18.6°–27.1° east |
| 139 | 120.8°–130.6° west | 9.4°–27.0° west |
| 145 | 49.8°–112.0° west | 31.9°–116.8° east |

All 18 single returns fell between 6,585.295 and 6,585.360 days. The time cadence is tight while geographic shifts vary. Family 145's largest three-Saros shift starts with a high-latitude hybrid eclipse in 1909. Point longitude can be especially sensitive to the geometry at high latitude. Use the map's great-circle separation and local eclipse circumstances to decide how close a return was.

Run `node scripts/check-saros-history.mjs` to repeat the catalog check.
