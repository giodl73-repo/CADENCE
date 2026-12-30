"""Read just the DE441 segments used in the apsides and planet–star checks.

Optional research dependencies: jplephem 2.24 and NumPy. The site build is
offline. A local, complete DE441 file can be used in place of HTTP ranges.
"""
from contextlib import contextmanager, ExitStack
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import Request, urlopen
import argparse

import numpy as np
from jplephem.calendar import compute_julian_date
from jplephem.daf import DAF
from jplephem.excerpter import RemoteFile, write_excerpt
from jplephem.spk import SPK

ROOT = Path(__file__).resolve().parents[1]
CACHE = ROOT / "target" / "de441"
SOURCE = "https://ssd.jpl.nasa.gov/ftp/eph/planets/bsp/de441.bsp"
SPLIT = 2440432.5  # JPL divides the file into two sets of segments here.
RANGES = {
    "giants": (compute_julian_date(7499), compute_julian_date(7601), {3, 5, 6, 399, 10}),
    "gulf": (compute_julian_date(-5), compute_julian_date(1), {1, 2, 3, 5, 399, 10}),
    "ancient": (compute_julian_date(-10002), compute_julian_date(-10), {3, 399, 10}),
    "historical": (compute_julian_date(-10), SPLIT, {2, 3, 5, 399, 10}),
    "modern": (SPLIT, compute_julian_date(2102), {2, 3, 5, 399, 10}),
    "mars-early": (compute_julian_date(998), SPLIT, {3, 4, 10, 399}),
    "mars-late": (SPLIT, compute_julian_date(3002), {3, 4, 10, 399}),
}


class JplRanges(RemoteFile):
    """Verify the server honors the requested range, including for large reads."""

    def read(self, size):
        # The SPK comment is read as a succession of 1 KiB records. Fetch the
        # small, fixed DE441 header together to avoid dozens of HTTP requests.
        if self.offset + size <= 65536:
            if not hasattr(self, "header"):
                initial = self.offset
                self.seek(0)
                self.header = self.read_range(65536)
                self.seek(initial)
            start = self.offset
            self.offset += size
            return self.header[start:self.offset]
        return self.read_range(size)

    def read_range(self, size):
        output = bytearray()
        while len(output) < size:
            count = min(8 * 1024 ** 2, size - len(output))
            end = self.offset + count - 1
            span = f"{self.offset}-{end}"
            req = Request(self.url, headers={"Range": f"bytes={span}"})
            for attempt in range(3):
                try:
                    with urlopen(req, timeout=90) as response:
                        if not response.headers.get("Content-Range", "").startswith(f"bytes {span}/"):
                            raise OSError(f"Server did not return DE441 bytes {span}")
                        chunk = response.read()
                    if len(chunk) != count:
                        raise OSError(f"Incomplete DE441 block {span}")
                    break
                except OSError:
                    if attempt == 2:
                        raise
            output.extend(chunk)
            self.offset += count
        return bytes(output)


def extract(source, path, start, end, targets):
    candidates = [record for record, segment in zip(source.daf.summaries(), source.segments, strict=True)
                  if segment.target in targets and segment.start_jd <= start and segment.end_jd >= end]
    if len(candidates) != len(targets):
        raise ValueError("Expected the original JPL DE441 segment layout")
    with path.with_suffix(".part").open("w+b") as output:
        write_excerpt(source, output, start, end, candidates)
    path.with_suffix(".part").replace(path)


@contextmanager
def interval(start, end, targets, local=None):
    """Keep each excerpt inside a single set of original DE441 segments."""
    with TemporaryDirectory() as directory, ExitStack() as stack:
        stream = stack.enter_context(local.open("rb") if local else JplRanges(SOURCE))
        original = SPK(DAF(stream))
        files = {}
        for name, lower, upper in (("early", start, min(end, SPLIT)), ("late", max(start, SPLIT), end)):
            if upper > lower:
                path = Path(directory) / (name + ".bsp")
                extract(original, path, lower, upper, targets)
                files[name] = stack.enter_context(SPK.open(path))
        yield files


def kernel(name):
    return SPK.open(CACHE / f"{name}.bsp")


def vectors(files, center, target, jd, *, velocity=False):
    """Evaluate a vectorized set of TDB Julian dates across the file boundaries."""
    dates = np.atleast_1d(jd)
    result = np.empty((2, 3, dates.size) if velocity else (3, dates.size))
    filled = np.zeros(dates.size, dtype=bool)
    for file in files.values():
        bounds = file.segments[0]
        mask = (dates >= bounds.start_jd) & (dates < bounds.end_jd)
        if not mask.any():
            continue
        segment = file[center, target]
        compute = segment.compute_and_differentiate if velocity else segment.compute
        result[..., mask] = compute(dates[mask])
        filled |= mask
    if not filled.all():
        raise ValueError("Date outside the selected ephemeris excerpts")
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file", type=Path, help="Local copy of ssd.jpl.nasa.gov de441.bsp")
    parser.add_argument("--part", choices=RANGES, action="append")
    args = parser.parse_args()
    CACHE.mkdir(parents=True, exist_ok=True)
    with args.file.open("rb") if args.file else JplRanges(SOURCE) as stream:
        original = SPK(DAF(stream))
        for part in args.part or ["modern", "historical", "ancient"]:
            path = CACHE / f"{part}.bsp"
            if not path.exists():
                extract(original, path, *RANGES[part])
                print(f"Cached {path.name} ({path.stat().st_size:,} bytes)", flush=True)
