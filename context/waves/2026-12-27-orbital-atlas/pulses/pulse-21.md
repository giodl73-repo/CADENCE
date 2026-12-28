# Pulse 21 — Overlap timeline

Each selected cadence receives a lane. Exact dates use individual marks and uncertain dates use bands. Gold marks each distinct supported end day for a matching window. The outline shows the latest span reported by the existing finder. Matching end days use the intersection of the selected series' eligible date intervals, with at least one supporting record at the end. For guaranteed matches, each contributing range fits in the comparison window.

Readers can zoom from 45 days to all loaded dates, page earlier and later, inspect a date with a mouse or keyboard, and use that day as a new search cutoff. The timeline reports the number of matching end days in view. Several end dates can share records.

Four interval tests cover exact matches, inclusive clipping, date-range guarantees and merged end-day bands. All 13 Rust tests and the site build passed. Chrome under the `/CADENCE/` prefix showed 10 matches for December solstice and perihelion over ten years. Paging, resetting the view, inspecting a date, and using it as a cutoff worked. Two overlapping imported ranges yielded two possible same-day end dates and zero guaranteed matches. The chart fit the tested 390 px mobile viewport.
