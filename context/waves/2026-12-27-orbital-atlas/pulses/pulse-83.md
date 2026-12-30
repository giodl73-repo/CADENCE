# Pulse 83 — Ocean records, stellar frames and solar motion

[Ocean and atmosphere questions](../../../../guides/ocean-questions.md) cover twelve prompts. Oceans and ENSO reads 912 overlapping seasons for each CPC index from 1950 through 2025. The forecast example compares persistence with a zero anomaly over the same 45 years. The pressure exercise labels synthetic values and accepts a local monthly series without saving it in the URL. The current spectrum uses 10,068 two-hourly M6 velocity pairs at nominal 506 m. The test checks the Welch estimate against SciPy and an independent circular-current power calculation. The two harbor examples add low waters and lag to upper lunar transit.

[Stellar motion and the Sun](../../../../guides/star-questions.md) covers thirteen prompts. The star comparison uses twelve XHIP catalog entries, three-dimensional propagation and ERFA mean-frame rotations every 25 Julian years. Frame rotation preserves star-pair separation within numerical precision. The parallax tool tests zero observer baseline. The coordinate example checks the tangent basis in both frames and propagates a supplied covariance.

The daily DE441 Sun calculation covers complete astronomical years −10000 through 2100. With a nominal 695,700 km radius, 2,855,404 of 4,419,800 midnight TDB samples lie outside. Repeat the count with the noon samples or adjusted radii. The refresh script checks the common epochs against the monthly Horizons vectors after rotating the reference plane. The Doppler demonstration compares a fixed direction and a rotating sightline.

Six ocean tests and five stellar and solar tests passed. The browser check exercised changes of unit and viewpoint, replayed the time selections and kept local pressure input out of links.
