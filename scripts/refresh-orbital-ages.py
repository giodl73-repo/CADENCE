"""Generate deep-time age brackets offline after refreshing climate-records.json."""
from orbital_ages import DATA, formatted, orbital_ages

if __name__ == "__main__":
    results = orbital_ages()
    (DATA / "orbital-ages.json").write_text(formatted(results), encoding="utf-8", newline="\n")
    print(f'Wrote {sum(len(group["entries"]) for group in results.values())} brackets in {len(results)} series')
