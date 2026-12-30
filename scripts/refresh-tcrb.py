"""Extract T CrB relative magnitudes from the NASA TESS Sector 51 SPOC file."""
import argparse
from hashlib import sha256
import json
from pathlib import Path
from urllib.request import urlopen

from astropy.io import fits
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
PRODUCT = "tess2022112184951-s0051-0000000462607643-0223-s_lc.fits"
SOURCE = "https://mast.stsci.edu/api/v0.1/Download/file/?uri=mast:TESS/product/" + PRODUCT


def extract(path):
    # Pinned SPOC release. MAST API, STScI archive and stpubdata mirror
    # agree byte for byte. The FITS extensions have no DATASUM keywords.
    digest = sha256(path.read_bytes()).hexdigest()
    if digest != "e9cb67a0d9fc48f40c5406646104da62a966d4482c4851d7ef9af6842f7059a3":
        raise ValueError("File differs from the checked Sector 51 product")
    with fits.open(path) as hdus:
        if hdus[0].header["TICID"] != 462607643 or hdus[0].header["SECTOR"] != 51:
            raise ValueError("Expected TIC 462607643 in TESS Sector 51")
        header = hdus[1].header
        if (header["TIMESYS"], header["BJDREFI"], header["TIMEUNIT"]) != ("TDB", 2457000, "d"):
            raise ValueError("Unexpected TESS time coordinates")
        data = hdus[1].data
        time = data.TIME
        flux = data.PDCSAP_FLUX.astype(float)
        keep = (data.QUALITY == 0) & np.isfinite(time) & np.isfinite(flux) & (flux > 0)
        t, f = time[keep], flux[keep]
        if not len(f) or np.any(np.diff(t) <= 0):
            raise ValueError("Check time ordering and flags")
        center = np.median(f)
        relative = -2.5 * np.log10(f / center)
        samples = [[round(a, 7), round(b, 6)] for a, b in zip(t.tolist(), relative.tolist())]
        return {
            "target": "T CrB", "tic": 462607643, "sector": 51, "source": SOURCE,
            "sha256": digest, "input": len(data),
            "medianElectronsPerSecond": float(center),
            "columns": ["BJD_TDB minus 2457000", "TESS magnitude relative to median PDCSAP flux"],
            "samples": samples,
        }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--cache", type=Path, default=ROOT / "target/tess-star")
    parser.add_argument("--output", type=Path, default=ROOT / "web/data/tcrb.json")
    args = parser.parse_args()
    path = args.cache / PRODUCT
    if not path.exists():
        args.cache.mkdir(parents=True, exist_ok=True)
        with urlopen(SOURCE, timeout=90) as response:
            path.write_bytes(response.read())
    result = extract(path)
    args.output.write_text(json.dumps(result, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    print(result["sha256"], len(result["samples"]), "of", result["input"])
