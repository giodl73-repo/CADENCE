# Pulse 88 — Climate comparisons, meteor rates and magnetic observations

Implemented the [climate record comparisons](../../../../guides/climate-records.md) for requests 141–143, 145–148 and 150, and [meteor, solar and magnetic measurements](../../../../guides/meteor-activity.md) for 164–165 and 167–170. The original classification stays in the source ledger.

The climate refresh stores source identifiers and digests. It preserves LR04 sample ages, separates Greenland ice and global temperature estimates, and compares matched window lengths. The fixed-frequency fits are descriptive. The stack’s age model already uses orbital information. The meteor profile keeps a missing night distinct from a low rate. The butterfly plot retains 1,907 rotations, with a hemisphere check against independent monthly totals from the same archive. The reversal comparison separates the directional switch from the dating uncertainty of the event.

Ran both data refreshes against the source cache. Both Node suites and both browser flows at 390 px passed, including the exposure filter, sunspot endpoints, ice-age window change, download sizes and rock-direction example. The static build succeeded. Keep source reuse review open before release.
