# Pulse 10

Added the first cross-cadence overlap finder. It searches sourced dated records for the latest window containing every selected event type. The starter set covers selected 2026 lunar, solar and Earth-relative planetary events. User-supplied date series extend the search through TSV. The planetary guide documents mean synodic periods, lunar months, pole stars and conventions for astrological ages.

Native tests, the WASM build, and script checks with the built module passed. The interaction check covered the default three-event query, same-day matching, importing signed-year dates, rejecting invalid dates and rendering all seven planetary mean returns.
