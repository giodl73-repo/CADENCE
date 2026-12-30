# Pulse 85 — A second set of 100 public requests

The [second collection](../../../../research/usability-2026-12-28/100-more-public-cadence-requests.md) keeps IDs 101–200 separate from the implemented first plan. Its [method](../../../../research/usability-2026-12-28/request-methods.md) records the eight sources, direct checks and duplicate review. The proposed routes are four available comparisons, 37 guide additions, 38 tool additions and 21 further studies. Routing reflects the current checkout and is independent of the upstream issue’s status.

Run `python scripts/check-public-requests.py --browser` after building. The validator checks all 200 canonical thread identifiers, normalized prompts, route labels and related guide files. The local browser opens on the new collection and filters both collections by phrase, subject, route or number. The index and research CSV are separate from the public question directory.

Four existing routes were checked in the built atlas. They lead to [orbital-plane motion](../../../../guides/precessions.md), [the March equinox](../../../../guides/planetary.md#pole-stars-and-astrological-ages), [lunar apsides](../../../../guides/lunar.md#related-lunar-clocks) and [the precession parameter](../../../../guides/climate-questions.md#q18). The equinox example restores an offset of 4,500 years from J2000. Changing the sample sector origin from 24° to 60° leaves the constellation label unchanged.

## Synthetic reader regression check

The original panel script uses a fixed seed and four simultaneous sessions. The older vocabulary check initially ranked 91 of 100 intended tools first and another four as related actions. Changes to “full moon” and “extinction” restored 96 first destinations and four related actions. Those four “find overlaps” cases keep both replay and chance checks visible.

With the original local HTTP/1.0 fixture, 89 of 100 end-to-end sessions initially completed. Ten timed out on comparison loading. After overlapping independent requests the same fixture completed 97 and an HTTP/1.1 fixture with a larger connection queue completed all 100. Neither retest detected page overflow. All 13 distinct sessions that failed in either HTTP/1.0 pass completed individually under HTTP/1.0 with the original timeouts. Server protocol, queueing and background load varied. These runs measure scripted behavior on the local machine, and cannot establish a change in human satisfaction or isolate a speedup attributable to one edit.
