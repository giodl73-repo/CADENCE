# CADENCE synthetic usability and NPS rehearsal

This is a browser-based simulation with **zero human respondents**. Each pass uses the same 100 seeded synthetic visitor profiles. The browser outcomes describe what happened on the public CADENCE site. The recommendation scores come from an illustrative scoring model and cannot estimate human sentiment.

## How it ran

- Five equally sized cohorts represent cataclysm-curious readers, evidence-first skeptics, astronomy hobbyists, ocean and climate readers, and curious newcomers. The seed `76126` varies each session’s goal, vocabulary, task variant, device and rating noise within the cohorts. Across each pass, 57 sessions use a 390 px mobile viewport and 43 use desktop.
- Each session opens the live site in a fresh Chromium context. Tests perform one task by following known links or controls, then record the visible result or failure. Tasks include comparing a proposed cloud encounter, checking an impact overlap, running a shifted timing baseline, downloading a research bundle, and comparing tides and lunar libration. Completion measures the scripted journey. It does not measure unaided discovery or comprehension.
- Separately, the script checks whether the sampled phrase literally appears in the relevant homepage section or directory row, ignoring case and punctuation. This is a vocabulary audit. Semantic matches and human inference can yield different results. Overflow is flagged when the destination page exceeds the viewport by more than two pixels after a completed task.
- The synthetic 0–10 ratings start at 8.6 for completion or 5.4 for failure, subtract 1.2 for a phrase miss and 0.75 for destination overflow, and add seeded normal noise with standard deviation 1.15. The result is rounded and clipped to 0–10. The NPS formula subtracts the percentage scoring 0–6 from the percentage scoring 9–10. Scores of 7–8 are passive. [Bain’s NPS definition](https://www.netpromotersystem.com/about/measuring-your-net-promoter-score/)

## What the first pass found

The initial release completed **78 of 100** scripted tasks. All **22 failures** came from two startup paths. Fifteen of 17 cloud-preset sessions clicked before the Deep Time controls were ready, leaving the initial impact result in place. All seven timing-baseline sessions briefly saw the default overlap result before saved settings finished loading, then applied the baseline to the wrong events. Independent live checks reproduced both behaviors.

Six completed mobile sessions had horizontal page overflow. Inspection isolated a long Deep Time dropdown option and an unbroken source URL in the ocean overlap result. The directory also used terms such as “Moving Stars” and “Deep Time” without naming some familiar entry points, including the Big Dipper and cloud encounters.

The initial synthetic NPS was **−12** with 22 promoters, 44 passives and 34 detractors. Moving each simulated rating down or up one point changed that score to **−47** or **+22**, respectively. This range is a sensitivity check on the scoring assumptions.

## Same sessions after the fixes

CADENCE now waits for Deep Time preset handlers and for shared overlap settings to finish loading. Long dropdown labels and citations fit the tested mobile viewport. The guide directory names the Big Dipper, impacts, cloud encounters and extinctions. The second pass used the same profiles, task variants, words, viewports and rating noise against deployed commit `40af61a`.

| Measure | Before | After |
| --- | ---: | ---: |
| Scripted tasks completed | 78 of 100 | 100 of 100 |
| Literal wording match in the scoped page or directory label | 52 of 100 | 61 of 100 |
| Destination overflow flags on completed visits | 6 | 0 |
| Synthetic NPS | −12 | +18 |
| Synthetic NPS after lowering or raising all ratings one point | −47 to +22 | −26 to +63 |

| Cohort | Completed before | Completed after | Wording matches after |
| --- | ---: | ---: | ---: |
| Cataclysm-curious | 12 of 20 | 20 of 20 | 10 of 20 |
| Evidence-first skeptics | 6 of 20 | 20 of 20 | 5 of 20 |
| Astronomy hobbyists | 20 of 20 | 20 of 20 | 19 of 20 |
| Ocean and climate readers | 20 of 20 | 20 of 20 | 11 of 20 |
| Curious newcomers | 20 of 20 | 20 of 20 | 16 of 20 |

The clearest remaining issue is vocabulary. The skeptical cohort’s tested phrases include “chance baseline,” “random matches,” and “replay results.” Even after the fixes, the relevant homepage section or guide row often lacks those words. Cloud-related wording shows the same gap for “dense cloud.” The automated task routes already know where those controls are, so the completion scores cannot resolve unaided discovery.

## Finder follow-up

Release `a06364a` added a [plain-language finder](https://giodl73-repo.github.io/CADENCE/guides/#cadence-finder) and short evidence cues for the cloud comparison and shifted baseline. Entering the same 100 phrases on the live directory ranked the intended destination first for **96**. The four generic “find overlaps” searches ranked the general tool first and included the relevant baseline or replay link within that result. The [routing audit](finder/finder-summary.json) and [query log](finder/finder-sessions.csv) report this separately from the literal wording and simulated rating metrics above. The known study phrases informed the aliases, so the next test should use fresh wording and measure unaided discovery.

Use the [human follow-up protocol](participant-protocol.md) to collect new search phrases, assess whether people interpret the evidence correctly, and record actual recommendation scores alongside their reasons.

## Reproduce

~~~sh
python -m pip install playwright==1.57.0
python -m playwright install chromium
python scripts/check-usability-panel.py --output research/usability-2026-12-28/repeat
python scripts/check-usability-panel.py --finder-only --output research/usability-2026-12-28/finder-repeat
~~~

The script prints the aggregate and generates a CSV with all 100 outcomes plus a JSON summary with the data-catalog fingerprint. The website version matters when comparing runs. The baseline was the public harbor-tides release at `c63ab4a`.

- [Baseline session log](before/synthetic-sessions.csv) and [baseline summary](before/summary.json)
- [Retest session log](after/synthetic-sessions.csv) and [retest summary](after/summary.json)
- [Protocol for a separate human follow-up](participant-protocol.md)
- [Public questions and a worked advanced-reader tide check](public-cadence-questions.md)
- [100 public cadence questions for advanced-reader testing](100-public-cadence-questions.md) · [CSV](public-cadence-question-bank.csv)
- [What the first 100 questions now cover](coverage-plan.md) · [Results CSV](public-cadence-results.csv)
- [Requests 101–200](100-more-public-cadence-requests.md) · [CSV](public-cadence-requests-101-200.csv) · [Sources and local request browser](request-methods.md)
- [Questions 201–300 and results](100-public-requests-201-300.md) · [Question CSV](public-cadence-requests-201-300.csv) · [Follow-up measurements](third-study-results.md) · [Results CSV](public-cadence-results-201-300.csv) · [Search yield and methods](question-yield.md) · [All 361 ranked hits](public-cadence-screening-201-300.csv)
