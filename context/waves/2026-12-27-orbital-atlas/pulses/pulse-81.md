# Pulse 81 — Solar time, local visibility and planetary returns

The guide directory indexes question headings at build time, so the finder and the source-linked answers use the same wording. Three guides cover [Earth timing](../../../../guides/earth-time.md), [solar time and the sky](../../../../guides/solar-sky.md) and [planetary returns](../../../../guides/planet-questions.md).

The JPL DE441 search screens 12,027 annual geometric December solstices and checks candidate Earth aphelia at six- and three-hour cadence. Both yield the same 230 candidates inside 48 hours. The latest inside 24 hours is astronomical year −9414. A Horizons vector query brackets its aphelion at JD −1716976.795279 TDB. Live Horizons requests for 11,000 BCE and 16,000 CE exceeded the web service limits. The direct-kernel option succeeded at both ends and for Venus in year −6500.

One- and three-hour samples agree on 145 ten-degree Regulus windows from 2 BCE through 2015 CE, including 144 from 16 CE onward. The historical great conjunction check uses DE441 and a separate Horizons observer-table comparison in 205 BCE. The browser engine placed the ancient longitude crossing on the other side of the solstice, so the browser search stays in its modern date range.

The Rust tests cover the solar-clock projection and isolating each effect. The JavaScript tests check the DE441 outputs, a polar site, daylight at an offset, Prague observing windows, paired moonrise times, angular wrap, the 2018 Mars comparison and encounter counts. Chromium on a 390-pixel viewport tested the finder, all three new views, changing filters and URL reloads through /CADENCE/. The site check verified 19 catalog records at this stage.
