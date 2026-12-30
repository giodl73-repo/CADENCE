# Pulse 103 — Compare ancient lunar months on two day scales

[Question 41](../../../../guides/moon-questions.md#q41) now has a [worked comparison](../../../../guides/lunar.md#ancient-months). Three illuminated disks share one elapsed time. Reset, run, go to a return, vary the evidence inputs and share that state. For Joffre at 2.46 Ga the same estimated phase month lasts 22.2 modern days or 31.5 local days. The Elatina counts give 27.9 modern days or 30.5 local days. The [Rust calculation](../../../../src/lib.rs) uses an assumed year length and scales the sidereal period to the inferred Earth–Moon distance. The two examples use different geological observables.

The optional [AstroGeo22 viewer](../../../../guides/lunar.md#the-astrogeo22-model) takes the [authors’ file](https://www.astrogeo.eu/wp-content/uploads/2022/11/AstroGeo22.txt) locally. No raw model table is included. At 4.000 Ga it gives a modeled 11.21 h day, 12.42 modern days or 26.59 local days per estimated lunation and about 2,992 years per turn of lunisolar precession. At 635 Ma the model conversion gives 26.14 modern days, below the tidal estimate. The guide keeps the discrepancy, published age conventions, changing units, model range and approximate conversion visible.

## Verification

- [Tests](../../../../scripts/ancient-month.test.mjs) cover input bounds, the two clocks, invalid and shared settings, phase geometry, reversed source bounds and file rejection.
- [Independent file check](../../../../scripts/check-astrogeo.mjs) verified all seven fields for 4,430 samples in both LF and CRLF. The normalized SHA-256 is `a16c34c90617d9535a3502358183b67853bf6307eb73d4076846c9d1a2c4918c`.
- Chromium under the Pages prefix checked all three Moon images on one row from 320 to 1,200 pixels, animation, links, reset, missing WASM and bad file handling. Supplied the verified file locally and exercised all seven quantities, both rate scales and replacement by an invalid file. A failed import leaves the last verified chart active.
- This follow-up raised local coverage to 166 of 200 at this step. Both original question collections keep their original classifications.
