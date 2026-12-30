# Pulse 93 — Original eclipse and planetary dates in the calendar picker

The [selected calendars](../../../../scripts/selected-calendar.json) retain eight Julian civil dates and nine 2026 NAOJ times. The [normalizer](../../../../scripts/selected_calendar.py) generates the selected rows and browser fallbacks from these inputs. The build compares both with their source labels and credits. After deduplicating the previous Babylon selection the catalog contains 69 calendar series, 52,851 rows and 159 intervals in six archives. All eight Gregorian dates have a solar eclipse in the NASA archive. Identification and local visibility are separate questions.

All nine UTC dates agreed with Astronomy Engine. The [NAOJ calendar](https://eco.mtk.nao.ac.jp/cgi-bin/koyomi/cande/phenomena_fy_en.cgi?year=2026) places Uranus opposition on 26 November at 07:41 Japan Central Standard Time, corresponding to 25 November at 22:41 UTC. The [walkthrough](../../../../guides/source-review.md#original-dates) links the conversions and zero-day comparisons. The same-event warning now covers historical reports as well as almanacs. A coincidence of two accounts is a calendar check.

## Verification

Rust formatting and 18 tests, nine Python unit tests, a fresh build, 138 JavaScript tests, the source inventory, question coverage and both browser suites passed. The project-prefix run checked 35 file records, 40 source notices, 200 question searches and all 75 second-study additions. At 320 pixels the Qufu and Uranus comparisons returned their expected dates, warned about the shared event and exported only the relevant source credits. The [browser checks](../../../../scripts/check_sources.py) cover both original and missing metadata. Publication remains a separate decision.
