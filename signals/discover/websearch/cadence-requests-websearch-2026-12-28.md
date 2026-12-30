---
skill: discover-websearch
topic: cadence-requests
date: 2026-12-28
claims_checked: 4
confirmed: 4
---

# Evidence for four kinds of CADENCE requests

The question is whether people publicly asked for each capability. The evidence here establishes the request. Any scientific answer needs an independent check. [Full second sample](../../../research/usability-2026-12-28/100-more-public-cadence-requests.md)

| Claim | Why check | Finding |
| --- | --- | --- |
| Readers ask how precession changes measurements on the sky. | Position angle and coordinates use different reference directions. | Confirmed in an [equatorial coordinates question](https://astronomy.stackexchange.com/questions/60146/how-does-precession-affect-the-equatorial-coordinates) and a [double-star discussion](https://www.cloudynights.com/forums/topic/474253-effect-of-precession-on-position-angle/). |
| Observers want repeatable controls tied to solar position. | A fixed clock time and a fixed sky position lead to different searches. | Confirmed in requests for [equivalent positions](https://github.com/Stellarium/stellarium/issues/4952) and [horizon-event stepping](https://github.com/Stellarium/stellarium/issues/1088). |
| Observers ask for portable event lists. | Downloads and screen displays serve different workflows. | Confirmed for [moonrise and moonset](https://stargazerslounge.com/topic/391165-downloadable-moon-riseset-times/) and [solar eclipses](https://astronomy.stackexchange.com/questions/18055/where-can-i-find-a-solar-eclipse-calendar-compatible-with-google-calendar). |
| People ask about the role of geography in glaciation. | These questions require more than a date match. | Confirmed for [land distribution](https://earthscience.stackexchange.com/questions/2164/are-ice-ages-dependent-on-an-un-equal-distribution-of-land-masses) and [ocean gateways](https://earthscience.stackexchange.com/questions/12454/did-the-formation-of-panama-trigger-the-beginning-of-ice-ages). |

## Search trail

| Search | Direct evidence | Relevance |
| --- | --- | --- |
| `site:astronomy.stackexchange.com/questions precession polar stars Polaris Thuban alignment pole shift` | [“How does precession affect the equatorial coordinates?”](https://astronomy.stackexchange.com/questions/60146/how-does-precession-affect-the-equatorial-coordinates) | Trace a coordinate change. |
| `site:cloudynights.com/topic precession stars Polaris question how long` | [“Effect of precession on position angle?”](https://www.cloudynights.com/forums/topic/474253-effect-of-precession-on-position-angle/) | Correct a measurement between stars. |
| `site:github.com/stellarium/stellarium/issues/4952 Sun equivalent azimuth elevations` | [“same az/el as current”](https://github.com/Stellarium/stellarium/issues/4952) | Search for repeated directions. |
| `site:github.com/Stellarium/stellarium/issues/1088 sunset rising stars` | [“additional buttons would be available for sunset/sunrise”](https://github.com/Stellarium/stellarium/issues/1088) | Follow a varying event time across dates. |
| `site:stargazerslounge.com/topic question moon libration rise times orbit` | [“Downloadable moon rise/set times?”](https://stargazerslounge.com/topic/391165-downloadable-moon-riseset-times/) | Supply reusable local events. |
| `site:astronomy.stackexchange.com/questions/18055 calendar eclipse` | [“solar eclipse calendar compatible with Google Calendar”](https://astronomy.stackexchange.com/questions/18055/where-can-i-find-a-solar-eclipse-calendar-compatible-with-google-calendar) | Interoperate with a personal calendar. |
| `site:earthscience.stackexchange.com/questions/2164 ice ages land distribution continents` | [“un-equal distribution of land-masses”](https://earthscience.stackexchange.com/questions/2164/are-ice-ages-dependent-on-an-un-equal-distribution-of-land-masses) | Explain hemispheric differences. |
| `site:earthscience.stackexchange.com/questions/12454 Panama ice ages` | [“Did the formation of Panama trigger the beginning of Ice Ages?”](https://earthscience.stackexchange.com/questions/12454/did-the-formation-of-panama-trigger-the-beginning-of-ice-ages) | Test a geographic hypothesis. |

## Limits and search adjustments

Four claims confirmed. None contradicted or unconfirmed in this limited test. The frequency of each need in the wider population remains unknown.

1. Narrow broad searches to named observables and then to post identifiers for verification.
2. Include support forums and issue trackers alongside the question sites to capture concrete requests for tools.
3. Exclude reposts, generic feeds and unverifiable snippets. Indexed X searches did not produce a suitable original request for this sample. A direct permalink would allow another check.
