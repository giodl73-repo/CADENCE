# Pulse 20 — Dated planetary, lunar and seasonal archive

The optional overlap archive contains 26,682 UTC date records in 34 series for 1900–2100, generated using the pinned Astronomy Engine 2.1.19 bundle. It includes named equinoxes and solstices, Earth apsides, Moon phases and apsides, lunar ecliptic crossings, planetary conjunctions with the Sun and oppositions, inner-planet elongations, and Mercury and Venus transits.

The generator checks dates for the 2012 Venus transit, 2024 March equinox, and the 2026 Jupiter opposition, Earth perihelion and February New Moon. Find overlaps preserves the archive flag in its share link. Filtering retains visible selections and works across other catalogs and imports.

`cargo fmt --check`, all 13 Rust tests, the site build, and `git diff --check` passed. Chrome under the `/CADENCE/` prefix loaded the archive both from a shared URL and from the button. The Venus transit and inferior conjunction matched on June 6, 2012. Filtering for the ascending lunar node retained both selected Venus events until cleared.
