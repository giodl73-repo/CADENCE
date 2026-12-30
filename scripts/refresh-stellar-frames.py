"""Load selected XHIP entries and long-term mean-equator matrices. Requires pyerfa."""

import json
from pathlib import Path
import time
from urllib.request import urlopen

import erfa

ROOT = Path(__file__).resolve().parents[1]
NAMES = {
    24436: "Rigel", 25336: "Bellatrix", 25930: "Mintaka", 26311: "Alnilam",
    26727: "Alnitak", 27366: "Saiph", 27989: "Betelgeuse", 32349: "Sirius",
    49669: "Regulus", 71683: "Alpha Centauri A", 91262: "Vega", 11767: "Polaris",
}
FIELDS = "HIP,RAJ2000,DEJ2000,Plx,pmRA,pmDE,RV,e_Plx,e_pmRA,e_pmDE,e_RV"
SOURCE = ("https://vizier.cfa.harvard.edu/viz-bin/asu-tsv?-source=V/137D/XHIP&HIP="
          + ",".join(map(str, NAMES)) + "&-out=" + FIELDS)


def xhip():
    for attempt in range(5):
        try:
            with urlopen(SOURCE, timeout=45) as response:
                text = response.read().decode("utf8", errors="replace")
            if "#Name: V/137D/XHIP" not in text or "Epoch=J1991.25" not in text:
                raise ValueError("Missing catalog metadata")
            stars = {}
            for line in text.splitlines():
                fields = line.split("\t")
                if not fields[0].strip().isdigit():
                    continue
                hip = int(fields[0])
                if hip not in NAMES or len(fields) != 11:
                    raise ValueError("Check the catalog format")
                stars[NAMES[hip]] = [hip, *map(float, fields[1:])]
            if len(stars) == len(NAMES):
                return stars
            raise ValueError(f"Expected {len(NAMES)} XHIP records, found {len(stars)}")
        except (OSError, ValueError):
            if attempt == 4:
                raise
            time.sleep(1 + attempt)


def main():
    stars = xhip()
    matrices = {year: erfa.ltpb(year).round(14).tolist() for year in range(-10000, 10001, 25)}
    result = {
        "source": SOURCE, "credit": "Anderson & Francis (2012), V/137D/XHIP",
        "fields": FIELDS.split(","), "epoch": 1991.25, "stars": stars,
        "model": "ERFA ltpb, Vondrak et al., Julian epoch, ICRS to mean equator and equinox",
        "rotations": matrices,
    }
    (ROOT / "web/data/stellar-frames.json").write_text(
        json.dumps(result, separators=(",", ":")) + "\n", encoding="utf-8")
    print(len(stars), "stars and", len(matrices), "mean-of-date matrices")


if __name__ == "__main__":
    main()
