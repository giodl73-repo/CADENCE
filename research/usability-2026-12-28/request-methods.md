# Collecting requests 101–200

[Browse the second set](100-more-public-cadence-requests.md) · [Request CSV](public-cadence-requests-101-200.csv) · [First set](100-public-cadence-questions.md) · [Example searches and evidence](../../signals/discover/websearch/cadence-requests-websearch-2026-12-28.md)

## What qualifies

“New” means absent from the first collection. Older posts qualify. A person must have asked a specific question, requested a feature or described a reproducible discrepancy involving an observable cadence. Each row represents one public thread and one main intent. A discussion of an unverified physical claim can support a request to test it. It cannot establish the claim.

The sample was assembled on December 28, 2026, Pacific time. The 100 requests span ten subjects, with ten examples in each. This is deliberate coverage sampling. The totals measure our sample and proposed work, and cannot estimate prevalence, popularity, satisfaction or the number of unique people. The synthetic usability sessions are a separate test.

| Source | Count | Example |
| --- | ---: | --- |
| Astronomy Stack Exchange | 54 | [Mars and Deneb Algedi](https://astronomy.stackexchange.com/questions/62102/why-does-mars-return-to-conjunction-with-fixed-stars-alternating-sequences-of-re) |
| Earth Science Stack Exchange | 19 | [A winter signal in Arctic bottom pressure](https://earthscience.stackexchange.com/questions/5432/weekly-atmospheric-or-oceanic-oscillation-within-arctic-region) |
| History of Science and Mathematics Stack Exchange | 4 | [The four-year Olympic interval](https://hsm.stackexchange.com/questions/2782/why-did-greek-olympic-games-take-place-every-fourth-year) |
| Physics Stack Exchange | 3 | [Seasonal changes in precession](https://physics.stackexchange.com/questions/355833/does-earths-precession-rate-change-with-the-seasons) |
| Reddit | 8 | [Moonrise direction over four days](https://www.reddit.com/r/askastronomy/comments/185g204) |
| GitHub issues | 7 | [Sunrise or sunset stepping](https://github.com/Stellarium/stellarium/issues/1088) |
| Cloudy Nights | 4 | [Eclipsing binary observing windows](https://www.cloudynights.com/forums/topic/954829-how-to-find-eclipsing-binary-minima-within-any-given-time-frame/) |
| Stargazers Lounge | 1 | [Downloadable rise and set times](https://stargazerslounge.com/topic/391165-downloadable-moon-riseset-times/) |

## Selection and verification

1. Use [Stack Exchange advanced search](https://api.stackexchange.com/docs/advanced-search) with named motions, objects and phenomena. Across 42 searches, the discovery pool contained 1,831 distinct site and question ID pairs after removing first-sample links and posts marked as duplicate. Many candidates were unrelated. Select by the request in the question body.
2. Check the chosen 80 posts again through the [question ID endpoint](https://api.stackexchange.com/docs/questions-by-ids). All 80 IDs and canonical URLs matched. [Request 136](https://earthscience.stackexchange.com/questions/24195/how-do-i-calculate-the-madden-julian-oscillation-mjo-phase-from-rmm1-rmm2) was closed for clarification on the source site. Its explicit request for a numbered MJO phase from two components is useful for testing an interface. Its proposed formula is not a reference implementation.
3. Inspect the 13 non-Stack-Exchange discussion threads on Reddit, Cloudy Nights and Stargazers Lounge and the seven original GitHub issues. Preserve the post URL without personal profiles or copied discussions. No direct X post met the verification and uniqueness criteria in this pass.
4. Compare source IDs across both files. Ignore title slugs, answer permalinks, comment suffixes and URL case for GitHub repositories. Normalize punctuation, accents and case in prompts. Review similar wording for a shared intent before accepting the final 100. For example, [request 138](https://earthscience.stackexchange.com/questions/5432/weekly-atmospheric-or-oceanic-oscillation-within-arctic-region) is about a weekly Arctic pressure signal. [Question 58](https://earthscience.stackexchange.com/questions/25140/how-to-remove-the-enso-signal-on-ocean-bottom-pressure-data) is about removing ENSO from a pressure series. [Request 129](https://www.reddit.com/r/askastronomy/comments/e7qbj6) asks about long local gaps. [Question 47](https://www.reddit.com/r/askastronomy/comments/10plcs1/) asks about recurring visibility.
5. Assign one primary route per request. The route and next step are editorial judgments from the CADENCE checkout. An upstream feature may have shipped since the original post. This inventory makes no claim about current support in another project.

## Follow the results

The [results ledger](public-cadence-results-101-200.csv) preserves the original route for each ID. All 37 guide and 38 tool requests now have worked answers. A [Mars follow-up](../../guides/planet-geometry.md#q154) answers one original research question. Four original **Use now** entries point to existing results, and 20 entries have [research notes](../../guides/open-questions.md). A comparison path names the interactive section linked to that answer. Several answers share a section. Some explanations stand on their own.

The atlas checks for a source discussion and a distinct answer or research heading for every request. Tool entries also need a live form or slider section linking back to the corresponding answer. These checks establish traceability. Scientific conclusions require the evidence and limits in each guide.

## Where to start

For a reader interested in conjunctions, try the [equivalent solar positions request](https://github.com/Stellarium/stellarium/issues/4952). It calls for two angles at one site, with a tolerance and an exclusion around the original timestamp. A useful test would return the last qualifying interval as well as the closest point in it. [Sunrise and sunset extrema](https://github.com/skyfielders/python-skyfield/issues/980) and [daily moonrise exports](https://stargazerslounge.com/topic/391165-downloadable-moon-riseset-times/) can share the local date, horizon and offset handling.

For a longer investigation, the [proposed Mars–star recurrence](https://astronomy.stackexchange.com/questions/62102/why-does-mars-return-to-conjunction-with-fixed-stars-alternating-sequences-of-re) gives a specific interval to test outside the dates used to propose it. The [worked test](../../guides/planet-geometry.md#q154) propagates the star, preserves the short gaps and compares six other directions. Change the interval rule to see which repeats survive.

## Reproduce the inventory

From the repository root, after the [local build](../../README.md#run-locally), run the following commands.

~~~sh
python scripts/check-question-coverage.py
python scripts/check-public-requests.py --browser-file
~~~

The [local atlas](../../README.md#run-locally) includes the index at `requests/`. Choose **101–200** and **76 new additions** to review this study’s additions. Choose **All 300** to compare all three samples, including the [latest requests](100-public-requests-201-300.md). The URL saves the filters and each card links to the original discussion. The optional `--browser-file` command also writes `target/requests/index.html` for browsing the cards and written answers as files. Use the HTTP version for interactive tools and saved filters.

With the [Playwright dependencies](../../README.md#validate-a-build) installed, run `python scripts/check-public-requests.py --browser` to test all link destinations against the two CSV files and exercise the filters in Chromium at four viewport widths. This local check does not contact the external sites.

Use `python scripts/check-public-requests.py --write` after building to regenerate the second Markdown index and results CSV from the original requests and checked destinations. The offline validator checks source IDs, normalized prompts, numbering, route labels, local guide paths and generated text. Future changes to external posts and semantic overlap require human review.
