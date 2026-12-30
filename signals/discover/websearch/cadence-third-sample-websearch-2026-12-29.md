---
skill: discover-websearch
topic: cadence-third-sample
date: 2026-12-29
claims_checked: 4
confirmed: 4
---

# Public evidence for questions 201–300

These checks concern what people requested. A public question establishes interest in a test. Its claims about dates, frequency and mechanisms still need separate evidence. The [question index](../../../research/usability-2026-12-28/100-public-requests-201-300.md) links every paraphrase to its thread. The [screening method](../../../research/usability-2026-12-28/question-yield.md) separates ranked retrieval from additional community searches.

## Four checks

| Claim to check | Why it matters for CADENCE | Finding |
| --- | --- | --- |
| Researchers ask to combine climate records while retaining different scales. | A chart with a common time axis and a timeline built from literature require different inputs. | Confirmed by requests for [events from papers](https://earthscience.stackexchange.com/questions/24326/create-my-own-timeline-by-collating-data-from-different-research) and [stacked plots](https://earthscience.stackexchange.com/questions/19533/matlab-how-to-plot-multiple-timeseries-paleoclimate-with-a-common-x-axis-and). |
| Readers ask for very specific event combinations. | A single closest approach cannot test all the timing conditions. | Confirmed by a [transit during an eclipse](https://astronomy.stackexchange.com/questions/58494/what-was-the-last-simultaneous-total-solar-eclipse-and-mercury-transit) and [two occultations in a year](https://astronomy.stackexchange.com/questions/60003/what-is-the-frequency-of-two-occultations-of-saturn-by-jupiter-precisely). |
| Observers need help evaluating a candidate period. | Interpretation and reproducible software settings are separate tasks. | Confirmed by [a disputed stellar period](https://forums.aavso.org/t/low-amplitude-0-78-d-variable-in-gemini-ato-j099-9957-19-9982-type-advice-before-vsx-submission/5782) and [a restricted frequency search](https://community.openastronomy.org/t/lomb-scargle-and-false-alarm-probability/874). |
| Observers ask for negative searches as well as exact crossings. | A night with no visible planets requires checking the full interval. | Confirmed by the [empty night question](https://www.cloudynights.com/forums/topic/223296-nights-with-no-planets-how-often-do-they-occur/) and [lunar longitude request](https://github.com/skyfielders/python-skyfield/issues/383). |

## Verification searches

| ID | Query | Short extract from the post | Relevance |
| --- | --- | --- | --- |
| Q280 | `site:earthscience.stackexchange.com/questions/24326 timeline paleo papers ages seasons records citation` | [“year ranges, specific years, and seasons within a year”](https://earthscience.stackexchange.com/questions/24326/create-my-own-timeline-by-collating-data-from-different-research) | Dates arrive at several resolutions. |
| Q249 | `site:earthscience.stackexchange.com/questions/19533 paleoclimate common x axis different temperature age series` | [“a common x axis and multiple stacked y axes”](https://earthscience.stackexchange.com/questions/19533/matlab-how-to-plot-multiple-timeseries-paleoclimate-with-a-common-x-axis-and) | Keep the units separate. |
| Q242 | `site:astronomy.stackexchange.com/questions/58494 "simultaneous" Mercury transit total solar eclipse last date` | [“the last simultaneous total solar eclipse and transit of Mercury”](https://astronomy.stackexchange.com/questions/58494/what-was-the-last-simultaneous-total-solar-eclipse-and-mercury-transit) | Search for overlapping durations. |
| Q216 | `site:astronomy.stackexchange.com/questions/60003 Saturn occultations Jupiter twice 7541` | [“two occultations on a single year”](https://astronomy.stackexchange.com/questions/60003/what-is-the-frequency-of-two-occultations-of-saturn-by-jupiter-precisely) | Test the interval between events. |
| Q300 | `site:forums.aavso.org/t "0.78" variable close binary Gemini 5782 period` | [“a close binary with twice the period”](https://forums.aavso.org/t/low-amplitude-0-78-d-variable-in-gemini-ato-j099-9957-19-9982-type-advice-before-vsx-submission/5782) | Compare two interpretations using independent bands. |
| Q299 | `site:community.openastronomy.org/t Lomb Scargle false alarm probability "restrict" frequency range peak` | [“if I restrict the frequency range”](https://community.openastronomy.org/t/lomb-scargle-and-false-alarm-probability/874) | Reproduce the search settings and the calculation. |
| Q298 | `site:cloudynights.com/forums/topic/223296 nights no planets dusk how often` | [“impossible to view any planets from twilight to twilight”](https://www.cloudynights.com/forums/topic/223296-nights-with-no-planets-how-often-do-they-occur/) | Search for the absence of a visibility window. |
| Q297 | `site:github.com/skyfielders/python-skyfield/issues/383 ecliptic longitude moon crossing` | [“moon crossing a specific longitude”](https://github.com/skyfielders/python-skyfield/issues/383) | Resolve the instant and angular convention. |

Four claims confirmed, none contradicted or unconfirmed. No ungrounded claims about these four types of request. Their prevalence in the wider population is unknown.

## Search adjustments

1. Search using observations and named tools, then check particular post IDs. Use the original question even when a search engine highlights a reply.
2. Compare specialist communities with general Q&A sites. The extra ten were selected for coverage and have no ranked denominator.
3. Three targeted X searches on precession, tides and conjunctions produced no usable direct results. Exclude unattributed reposts. A public permalink with a readable original question could be reviewed in a later collection.


## Community discovery trail

These search strings led to the ten supplementary posts. The index sometimes returned neighboring communities, including r/AskPhysics for the Mars question. The link identifies the actual discussion. Search results can change. These selections were made by reading the original requests. We did not track a denominator for this part of the search.

| Screen ID | Original discussion | Discovery search |
| --- | --- | --- |
| C01 | [Q291](https://www.reddit.com/r/askscience/comments/11jm4sd) | `site:reddit.com/r/askscience ice ages orbital variations "why" not ice age earth Antarctica glacial cycles question ice cores` |
| C02 | [Q292](https://www.reddit.com/r/askscience/comments/l1ryov) | `site:reddit.com/r/askscience what causes tides timing repeat moon tides delay springs neap tides geography ocean question` |
| C03 | [Q293](https://www.reddit.com/r/askscience/comments/cob1vi) | `site:reddit.com/r/askscience "precession" "Polaris" southern pole how long when closest why star changing question` |
| C04 | [Q294](https://www.reddit.com/r/askscience/comments/cjgdjn) | `site:reddit.com/r/askscience "precession" "Polaris" southern pole how long when closest why star changing question` |
| C05 | [Q295](https://www.reddit.com/r/AskPhysics/comments/10aqk05) | `site:reddit.com/r/askastronomy planets precession seasons Mars orbital eccentricity perihelion solstice drift questions different periods` |
| C06 | [Q296](https://github.com/Stellarium/stellarium/issues/554) | `site:github.com/Stellarium/stellarium/issues ephemeris observing dates search events conjunction closest approach` |
| C07 | [Q297](https://github.com/skyfielders/python-skyfield/issues/383) | `site:github.com/skyfielders/python-skyfield/issues time of events conjunction lunar occultations phases search observing` |
| C08 | [Q298](https://www.cloudynights.com/forums/topic/223296-nights-with-no-planets-how-often-do-they-occur/) | `site:cloudynights.com/forums/topic "how often" Saturn rings edge on how long disappear question` |
| C09 | [Q299](https://community.openastronomy.org/t/lomb-scargle-and-false-alarm-probability/874) | `site:community.openastronomy.org Lomb Scargle false alarm aliases time series period search question` |
| C10 | [Q300](https://forums.aavso.org/t/low-amplitude-0-78-d-variable-in-gemini-ato-j099-9957-19-9982-type-advice-before-vsx-submission/5782) | `site:forums.aavso.org period analysis uneven sampling how to period alias question observation seasonal variables` |
