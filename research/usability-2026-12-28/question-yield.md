# Are we running out of CADENCE questions?

**The questions kept coming. New areas of work became less common after about 45 questions in the ranked sample.** The first 45 covered 29 areas. The next 45 added three. Ten questions selected separately from other communities added two more. These 34 areas describe the work people asked for in this collection. Some already have coverage in the atlas.

[Read the 100 questions](100-public-requests-201-300.md) · [Question CSV](public-cadence-requests-201-300.csv) · [Screening log](public-cadence-screening-201-300.csv) · [Verification searches](../../signals/discover/websearch/cadence-third-sample-websearch-2026-12-29.md)

In a [local build](../../README.md#run-locally), open [the chart and searchable log](http://127.0.0.1:8075/requests/screening.html), [the third collection](http://127.0.0.1:8075/requests/?batch=3) or [all 300 questions](http://127.0.0.1:8075/requests/).

## How much useful work is left?

| At the time each collection was assembled | Already usable | Potential additions | Research first |
| --- | ---: | ---: | ---: |
| [1–100](public-cadence-coverage.csv) | 11 | 74 | 15 |
| [101–200](public-cadence-requests-101-200.csv) | 4 | 75 | 21 |
| [201–300](public-cadence-requests-201-300.csv) | 4 | 71 | 25 |

The new 71 consist of **45 guide ideas and 26 tool ideas**. The number of possible additions held up even as the subjects started repeating.

| Questions in screening order | Guide | Tool | Total possible additions | Areas first seen among possible additions |
| --- | ---: | ---: | ---: | ---: |
| 201–245 | 19 | 11 | 30 | 24 |
| 246–290 | 23 | 12 | 35 | 5 |
| 291–300, separate community sample | 3 | 3 | 6 | 1 |

The last column looks only at guides and tools. It counts an area the first time an addition is proposed, even if an earlier research question touched on that area. The broader [accumulation table](100-public-requests-201-300.md#how-far-did-we-get) includes all four routes.

Some additions can share the same calculation. For example, [Q242](100-public-requests-201-300.md#r242) asks for overlapping transit and eclipse intervals. [Q298](100-public-requests-201-300.md#r298) asks whether a whole night can pass with no visible planet. One operation intersects intervals. The other checks whether any interval qualifies at all. Both require clear boundaries and an explicit observer.

One especially useful climate request is [Q280](100-public-requests-201-300.md#r280). The [person asking](https://earthscience.stackexchange.com/questions/24326/create-my-own-timeline-by-collating-data-from-different-research) has events dated to seasons, individual years and ranges in different papers. Preserve that precision and the source for each event before matching them to a cadence. [Hit 165](https://earthscience.stackexchange.com/questions/27391/is-anyone-aware-of-a-downloadable-paleoclimate-data-set-that-has-both-temperatur) illustrates the related problem of comparing measurements with different age columns.

The first two collections were assembled for breadth. This round recorded a ranked sequence and a separate community sample. The table compares editorial assessments of the requests we kept. It cannot establish a time trend in demand. At screening, the first two collections had [168 worked answers and 32 research notes](../../guides/index.md#questions). The [subsequent work](third-study-results.md) covered the 71 proposed additions and two more research questions. Four already had answers, leaving 23 open in the third collection. These outcomes leave the original screening counts unchanged.

## The search in numbers

We saved **361 ranked hits from 358 distinct threads**. A hit is one appearance in a query. A single thread can appear more than once. The following decisions are mutually exclusive.

| Decision in the [log](public-cadence-screening-201-300.csv) | Hits | What happened |
| --- | ---: | --- |
| Selected | 90 | First 90 eligible questions, in screening order. |
| Lead | 103 | Later candidates with a short description, pending full review. |
| Prior link | 47 | Already present among Q1–200. This takes priority even on another appearance. |
| Repeated hit | 2 | A repeat within the ranked search that was absent from Q1–200. |
| Site duplicate | 9 | The source site marked the question as a duplicate. |
| Same intent | 30 | A different post asks for substantially the same calculation or explanation. |
| Outside scope | 78 | No usable cadence or event comparison in the request. |
| Unclear | 2 | The observable could not be identified reliably from the question text. |

**The search did not meet our stopping rule.** Before screening, we chose a practical warning sign of two consecutive, non-overlapping blocks of 20 with at most two new candidates each. The number of candidates in each complete block, from the first through the eighteenth, was **12, 10, 11, 12, 10, 8, 11, 14, 11, 7, 7, 13, 8, 8, 12, 15, 14, 10**. Hit 361 repeated an earlier intent. Even the weakest sliding window of 20 contained four candidates. This is an exploratory rule for this search, with no statistical significance attached.

| Screening stage | Hits | Candidates | Per 100 hits |
| --- | ---: | ---: | ---: |
| Through the 90th selection | 1–162 | 90 | 55.6 |
| Rest of rank nine and the next two ranks | 163–212 | 20 | 40.0 |
| Additional check through rank twenty | 213–361 | 83 | 55.7 |

The first cutoff was the 90th eligible question. We planned to finish that rank and check two more. After finding 20 further leads in those 50 hits, we extended the review to the remainder of the retrieved results. That last stage was exploratory. The 103 leads had a scope and overlap review but did not receive individual guide checks or routes. They could shrink considerably on a second pass. They remain outside the 300-question count.

## Which searches found new ground?

The ten [familiar searches](request-methods.md) produced 95 candidates in 200 hits. Ten related searches produced 98 in 161. Some related searches returned fewer than 20 results. Comparing the same ranks in each pair gives **71 of 161** for familiar terms and **98 of 161** for related terms. Eight pairs favored the related query. The [pair table](100-public-requests-201-300.md#comparing-the-same-number-of-ranks-per-query) includes the two reversals.

Some topics showed more repetition than others. The Galactic plane query returned two candidates in 20 hits. Occultations yielded 19 in 20. That makes them useful places to compare in a future search. The words, site, earlier selection choices and search ranking all affect these rates. In particular, the solar rotation search returned a lot of spacecraft questions.

## What does a new area mean?

An area groups closely related work, such as twilight, horizon crossings or calendar history. We assigned one primary area per accepted question while reading the posts. The labels are editorial. A question can be distinct and still reuse an area, a tool or a data source. [Q214](100-public-requests-201-300.md#r214) compares a 72-minute rule with a solar angle. [Q275](100-public-requests-201-300.md#r275) asks about stars a person can see with both twilight and moonlight. Both need a twilight calculation.

Three ways of counting show how much this choice matters.

- Grouping by area alone, 29 of 32 had appeared by the halfway point. Only stellar occultations, solar forecasts and occultation visibility first appeared later.
- Separating routes within each area, 39 of 54 combinations had appeared by halfway. The second half still added 15 combinations.
- If the same 90 records arrived in a uniformly shuffled order, the expected halfway count would be about 25 areas. For an area represented by `m` of the 90 questions, its probability of appearing in the first `k` draws is `1 − C(90 − m, k) / C(90, k)`. Sum over areas. This checks sensitivity to ordering within this sample. It does not estimate how many questions remain on the internet.

The [accumulation table](100-public-requests-201-300.md#how-far-did-we-get) shows the sequence before the ten supplementary posts. The latter introduced sky navigation and period searches. The first 90 are concentrated in the subjects we searched. A new community or branch of astronomy may open up entirely different questions.

## Repeating the screen

1. On December 29, 2026, Pacific time, request the [Stack Exchange advanced search](https://api.stackexchange.com/docs/advanced-search) for each unique `site` and `query` in the [log](public-cadence-screening-201-300.csv). Use the first page, `pagesize=20`, `order=desc`, `sort=relevance`, `filter=withbody` and the query text as `q`. The sites were Astronomy, Earth Science, Space Exploration and History of Science and Mathematics. Results and rankings can change. The log preserves the observed order.
2. Read rank one for each pair in numerical order, familiar term first, then rank two and so on. Skip exhausted queries. Use the question body to identify a measurement, a timed phenomenon, a comparison, a method or a historical timekeeping question. Keep one intent per thread. Answers and comments do not supply a missing request.
3. Compare post IDs across collections, ignoring title slugs, answer and comment suffixes. Compare normalized wording and review the underlying request. Changing a date, star or town alone is usually a repeat. For example, hit 71 repeats Q71 and hit 104 repeats hit 25. By contrast, [Q216](100-public-requests-201-300.md#r216) requires two occultations in one year. A Jupiter–Saturn longitude crossing near the solstice in [Q65](../../guides/planet-questions.md#q65) would not test it.
4. Check the 358 distinct Stack Exchange posts through the [question ID endpoint](https://api.stackexchange.com/docs/questions-by-ids). IDs, URLs, titles, question bodies and closure flags matched across all 361 hits at collection. The log records source closures. [Q283](https://astronomy.stackexchange.com/questions/26352/ancient-greeks-know-about-leap-day) and [Q287](https://astronomy.stackexchange.com/questions/1126/how-can-the-earths-rotation-speed-up) were closed for site scope but contained specific, readable requests. The repository keeps paraphrases and permalinks, without copies of discussions or user profiles.
5. Add ten separately verified public discussions outside Stack Exchange. C01–C05 are on Reddit, C06–C07 on GitHub, C08 on Cloudy Nights, C09 on OpenAstronomy and C10 on the AAVSO forum. Follow each [source link](public-cadence-requests-201-300.csv) for the original. Searches of X did not turn up a qualifying thread. The ten were intentionally selected for variety. They have no ranked denominator.

Use `python scripts/check-public-requests.py --browser` after a [local build](../../README.md#validate-a-build) to check the three collections, source IDs, guide links, ranked order, decision references and filters. Running with `--write` regenerates the Markdown table from the CSV files and refreshes the second study’s derived outputs. The checks run locally. They cannot detect later changes at the original sites or decide whether two questions are equivalent.

For a fourth round, review the [103 remaining leads](http://127.0.0.1:8075/requests/screening.html?decision=Lead#matches) against all 300 questions first. Record how many survive. Use a fresh ranked search for any following yield estimate so that previously screened hits do not inflate it.
