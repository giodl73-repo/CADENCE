"""Extract NASA GSFC solar types, lunar durations and TD clocks for 2001–2100."""
from collections import Counter
from datetime import datetime, timedelta
import json
from pathlib import Path
import re
from statistics import mean, median
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()
BASE = "https://eclipse.gsfc.nasa.gov/{0}Ecat5/{0}E2001-2100.html"


def records(code):
    with urlopen(BASE.format(code), timeout=45) as response:
        text = re.sub("<[^>]*>", "", response.read().decode(errors="replace"))
    result = []
    for line in text.splitlines():
        if not re.match(r"^\s*\d{5}\s+\d{4} ", line):
            continue
        r = line.split()
        date = datetime(int(r[1]), MONTHS.index(r[2]) + 1, int(r[3]), *map(int, r[4].split(":")))
        delta_t = int(r[5])
        row = dict(td=date.isoformat(), deltaT=delta_t, kind=r[8][0],
                   ut=(date - timedelta(seconds=delta_t)).isoformat(),
                   lunation=int(r[6]), saros=int(r[7]))
        if code == "L":
            if len(r) != 18:
                raise ValueError(line)
            row["minutes"] = [None if val == "-" else float(val) for val in r[13:16]]
            if row["minutes"][0] is None or (row["kind"] == "T") != (row["minutes"][2] is not None):
                raise ValueError(line)
        result.append(row)
    return result


def main():
    data = {"lunar": records("L"), "solar": records("S")}
    counts = {"lunar": dict(N=86, T=85, P=57), "solar": dict(P=77, A=72, T=68, H=7)}
    # Cross-check independently transformed dates against the existing long catalog.
    archive = (ROOT / "web/data/eclipses-five-millennia.tsv").read_text(encoding="utf8").splitlines()[1:]
    for key, events in data.items():
        dates = [r.split("\t")[1] for r in archive if r.lower().startswith(key)
                 and "2001-01-01" <= r.split("\t")[1] <= "2100-12-31"]
        if [r["ut"][:10] for r in events] != dates or Counter(r["kind"] for r in events) != counts[key]:
            raise ValueError(f"Check {key} dates, taxonomy or counts")
    for i in range(3):
        ranked = sorted([(r["minutes"][i], r["td"][:10]) for r in data["lunar"] if r["minutes"][i]], reverse=True)
        durations = [d for d, _ in ranked]
        print(i, len(ranked), ranked[:2], ranked[-1], mean(durations), median(durations),
              next(j for j, (_, date) in enumerate(ranked, 1) if date == "2018-07-27"))
    (ROOT / "web/data/eclipse-records.json").write_text(
        json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
