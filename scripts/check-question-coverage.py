"""Reconcile the original public questions with guide text and the built directory.

Run after scripts/build.py. The optional --write refreshes the results table
without changing either historical input. This is a traceability check, not a
scientific review or a measure of human satisfaction.
"""
import argparse
from collections import Counter
import csv
from io import StringIO
import re

from question_routes import (destinations, rows as read_rows, ROOT, STUDY,
                             FOLLOW_UPS, SECOND_FOLLOW_UPS, THIRD_FOLLOW_UPS)

RESULT = STUDY / "public-cadence-results.csv"
STATUS = {
    "Planned addition": "Implemented",
    "Covered today": "Existing coverage",
    "Separate research or source": "Open research",
}


def check_readme(targets):
    """Catch stale totals in the README when a research note becomes an answer."""
    text = (ROOT / "README.md").read_text(encoding="utf-8")
    counts = Counter("guides/" + path.split("#")[0].replace(".html", ".md")
                     for _, prefix, path, _ in targets.values() if prefix == "q")
    table = re.findall(r"^\| \[[^\]]+\]\((guides/[^)]+\.md)\) \| (\d+) \|", text, re.MULTILINE)
    if len(table) != len(counts) or {guide: int(n) for guide, n in table} != counts:
        raise ValueError("Check the per-guide question counts in README.md")
    worked = sum(counts.values())
    if f"{worked} worked answers" not in text or f"{len(targets) - worked} open research notes" not in text:
        raise ValueError("Check the answer and research totals in README.md")
    for batch, total in [(2, 75 + len(SECOND_FOLLOW_UPS)), (3, 71 + len(THIRD_FOLLOW_UPS))]:
        shortcuts = re.findall(rf"\[([^\]]+)\]\([^)]+/requests/\?batch={batch}&outcome=New\+addition\)", text)
        if not shortcuts or any(re.findall(r"\d+", label) != [str(total)] for label in shortcuts):
            raise ValueError(f"Check study {batch} addition links in README.md")


def reconcile():
    original = read_rows("public-cadence-question-bank.csv")
    plan = read_rows("public-cadence-coverage.csv")
    expected = {str(i) for i in range(1, 101)}
    if len(original) != 100 or len({row["url"] for row in original}) != 100:
        raise ValueError("Expected 100 distinct original threads")
    all_targets = destinations()
    check_readme(all_targets)
    targets = {k: v for k, v in all_targets.items() if int(k) <= 100}
    if set(targets) != expected or {r["id"] for r in original} != expected:
        raise ValueError("Expected one question and one destination per ID, 1 through 100")
    original_counts = Counter(STATUS[row["classification"]] for row in plan)
    if original_counts != {"Implemented": 74, "Existing coverage": 11, "Open research": 15}:
        raise ValueError(f"Check scope against the original plan: {original_counts}")
    rows = []
    for item, row in zip(original, plan, strict=True):
        number = row["id"]
        if any(item[k] != row[k] for k in ("id", "topic", "question")) or item["url"] != row["source_url"]:
            raise ValueError(f"The plan disagrees with the original question {number}")
        question, prefix, destination, panel = targets[number]
        status = STATUS[row["classification"]]
        if number in FOLLOW_UPS:
            if status != "Open research" or not panel:
                raise ValueError(f"Expected original research question and a working comparison for {number}")
            status = "Implemented"
        if question != item["question"] or (prefix == "open-") != (status == "Open research"):
            raise ValueError(f"Check wording and classification for question {number}")
        rows.append({
            "id": number, "question": question, "status": status,
            "original_classification": row["classification"], "package": row["package"],
            "site_path": "guides/" + destination, "source_url": item["url"],
            "original_evidence_or_limit": row["evidence_or_limit"],
        })
    totals = Counter(r["status"] for r in rows)
    if totals != {"Implemented": 74 + len(FOLLOW_UPS), "Existing coverage": 11, "Open research": 15 - len(FOLLOW_UPS)}:
        raise ValueError(f"Check follow-up question coverage: {totals}")
    return rows


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="regenerate the separate results file")
    args = parser.parse_args()
    rows = reconcile()
    stream = StringIO()
    writer = csv.DictWriter(stream, fieldnames=rows[0], lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    if args.write:
        RESULT.write_text(stream.getvalue(), encoding="utf-8", newline="\n")
    elif not RESULT.is_file() or RESULT.read_text(encoding="utf-8") != stream.getvalue():
        raise ValueError("Results file is out of date. Inspect the changes and rerun with --write.")
    print(f"Checked 100 distinct threads, 74 planned additions, {len(FOLLOW_UPS)} follow-ups, "
          f"11 existing answers and {15 - len(FOLLOW_UPS)} research notes.")


if __name__ == "__main__":
    main()
