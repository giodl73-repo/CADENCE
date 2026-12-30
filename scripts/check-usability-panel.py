"""Run a seeded synthetic usability panel against the public CADENCE site."""
import argparse
import asyncio
from collections import Counter
import csv
import json
from pathlib import Path
import random
import re
from time import perf_counter
from urllib.parse import urljoin, urlsplit

from playwright.async_api import async_playwright, expect


SEED = 76126
SITE = "https://giodl73-repo.github.io/CADENCE/"
COHORTS = {
    "Cataclysm-curious": ["cloud", "impact", "ice"],
    "Evidence-first skeptics": ["cloud", "baseline", "bundle"],
    "Astronomy hobbyists": ["stars", "libration", "tides"],
    "Ocean and climate readers": ["tides", "mooring", "ice"],
    "Curious newcomers": ["quick", "libration", "tides", "stars"],
}
TASKS = {
    "cloud": ("deep-time.html", "Deep Time Overlaps", ["dense cloud", "cloud encounter", "deep time"]),
    "impact": ("deep-time.html", "Deep Time Overlaps", ["asteroid impact", "extinction", "deep time"]),
    "ice": ("compare.html", "Climate comparison", ["ice age", "ice-age endings", "climate comparison"]),
    "baseline": ("overlap.html", "Find overlaps", ["chance baseline", "random matches", "find overlaps"]),
    "bundle": ("overlap.html", "Find overlaps", ["replay results", "research bundle", "find overlaps"]),
    "stars": ("stars.html", "Moving Stars", ["Big Dipper", "constellation shapes", "moving stars"]),
    "libration": ("libration.html", "Lunar libration", ["moon wobble", "full moon", "lunar libration"]),
    "tides": ("tides.html", "Boston and San Francisco tides", ["tide lag", "harbor tides", "Boston"]),
    "mooring": ("ocean-cadences.html", "M6 mooring example", ["ocean currents", "mooring", "solstice and currents"]),
    "quick": ("", "Quick search", ["when did these events last line up", "quick search", "last alignment"]),
}


def schedule():
    rng = random.Random(SEED)
    sessions = []
    for cohort, tasks in COHORTS.items():
        for _ in range(20):
            task = rng.choice(tasks)
            sessions.append(dict(cohort=cohort, task=task, wording=rng.choice(TASKS[task][2]),
                                 mobile=rng.random() < 0.55, variant=rng.randrange(2),
                                 noise=rng.gauss(0, 1.15)))
    rng.shuffle(sessions)
    return [dict(session=index, **row) for index, row in enumerate(sessions, 1)]


def normalize(value):
    return " ".join(re.findall(r"[a-z0-9]+", value.casefold()))


async def exercise(page, task, variant):
    if task in {"baseline", "bundle", "quick"}:
        await expect(page.locator("#quick-result")).to_contain_text("2026-01-03")
        if task == "quick":
            await page.locator("#quick-days").fill("7" if variant else "0")
            await page.locator("#quick-overlap button").click()
            await expect(page.locator("#quick-result")).to_contain_text("No match")
            return await page.locator("#quick-result").inner_text()
        await page.locator("#quick-open").click()
        await expect(page.locator("#event-result")).to_contain_text("2026-01-03")
        if task == "baseline":
            await page.locator("#overlap-baseline").click()
            await expect(page.locator("#baseline-result")).to_contain_text("of 199")
            return await page.locator("#baseline-result").inner_text()
        async with page.expect_download() as download:
            await page.locator("#download-overlap-bundle").click()
        bundle = json.loads((await (await download.value).path()).read_text(encoding="utf-8"))
        assert bundle["after"] == "2000-01-01" and "Earth perihelion" in bundle["eventTable"]
        return "Downloaded a replay bundle containing the selected dates and start bound."

    if task == "stars":
        await page.locator("#stellar-angle").fill("20" if variant else "21")
        await page.locator("#stellar-find").click()
        await expect(page.locator("#stellar-crossings button").first).to_be_visible()
        await page.locator("#stellar-crossings button").first.click()
        return await page.locator("#stellar-status").inner_text()
    if task == "libration":
        await page.locator("#libration-full").select_option(index=3 if variant else 2)
        result = page.locator("#libration-status")
        await expect(result).to_contain_text("latitude")
        return await result.inner_text()
    if task == "tides":
        await page.locator("#tides-phase").select_option(index=1 if variant else 0)
        await expect(page.locator("#tides-peaks tr")).to_have_count(2)
        return " / ".join(await page.locator("#tides-peaks tr").all_inner_texts())
    if task == "ice":
        result = page.locator("#termination-fit")
        await expect(result).to_contain_text("0.827")
        await expect(result).to_contain_text("94%")
        return "Read the phase clustering result and the reported age-model uncertainty."
    if task == "mooring":
        await page.get_by_role("link", name="Open the worked overlap").click()
        await expect(page.locator("#event-result")).to_contain_text("2019-06-21")
        await page.locator("#event-certainty").select_option("guaranteed")
        await expect(page.locator("#event-result")).to_contain_text("2018-06-30")
        return await page.locator("#event-result").inner_text()
    result = page.locator("#deep-result")
    if task == "cloud":
        control = "#deep-cloud-mpt" if variant else "#deep-cloud"
        await page.locator(control).click()
        await expect(result).to_contain_text("No joint match" if variant else "2.7")
    else:
        await page.locator("#deep-earth").click()
        await expect(result).to_contain_text("3 catalog series support a common window")
    return await result.inner_text()


async def run_session(browser, site, session):
    task = session["task"]
    path, link, _ = TASKS[task]
    context = await browser.new_context(viewport={"width": 390, "height": 844} if session["mobile"]
                                        else {"width": 1366, "height": 900})
    page = await context.new_page()
    page.set_default_timeout(7000)
    begin = perf_counter()
    complete = first_label = overflow = False
    evidence = error = ""
    try:
        await page.goto(site, wait_until="domcontentloaded")
        if task in {"quick", "baseline", "bundle"}:
            label = await page.locator('[aria-labelledby="quick-title"]').inner_text()
        else:
            await page.get_by_role("link", name="Explorers and guides", exact=True).click()
            destination = page.locator("main").get_by_role("link", name=link, exact=True).first
            label = await destination.locator("xpath=ancestor::tr[1]").inner_text()
            await destination.click()
            assert urlsplit(page.url).path.endswith(path)
        first_label = normalize(session["wording"]) in normalize(label)
        evidence = await exercise(page, task, session["variant"])
        complete = True
        overflow = await page.evaluate("document.documentElement.scrollWidth > innerWidth + 2")
    except Exception as exc:
        error = " ".join((str(exc) or type(exc).__name__).split())[:350]
    finally:
        await context.close()
    raw_score = (8.6 if complete else 5.4) - (0 if first_label else 1.2) - (0.75 if overflow else 0) + session["noise"]
    score = max(0, min(10, round(raw_score)))
    return dict(**session, intent_label_match=first_label, task_completed=complete, page_overflow=overflow,
                browser_seconds=round(perf_counter() - begin, 2), model_rating=score, evidence=evidence, error=error)


def nps(ratings):
    counts = Counter("promoter" if score >= 9 else "detractor" if score <= 6 else "passive" for score in ratings)
    return round(100 * (counts["promoter"] - counts["detractor"]) / len(ratings), 1), counts


def summary(rows):
    ratings = [row["model_rating"] for row in rows]
    score, breakdown = nps(ratings)
    return dict(sessions=len(rows), completed=sum(row["task_completed"] for row in rows),
                intent_label_matches=sum(row["intent_label_match"] for row in rows),
                overflow=sum(row["page_overflow"] for row in rows), mobile=sum(row["mobile"] for row in rows),
                score=score, breakdown=breakdown,
                rating_sensitivity={offset: nps([max(0, min(10, rating + offset)) for rating in ratings])[0]
                                    for offset in (-1, 1)})


async def main(args):
    if args.finder_only:
        await run_finder_panel(args)
        return
    sessions = schedule()[:args.limit]
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch()
        catalog = await (await browser.new_page()).request.get(urljoin(args.site, "data/catalog.json"))
        snapshot = (await catalog.json())["snapshot"]
        semaphore = asyncio.Semaphore(4)

        async def run(session):
            async with semaphore:
                return await run_session(browser, args.site, session)

        rows = await asyncio.gather(*(run(session) for session in sessions))
        await browser.close()
    args.output.mkdir(parents=True, exist_ok=True)
    with (args.output / "synthetic-sessions.csv").open("w", encoding="utf-8", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    results = dict(site=args.site, seed=SEED, snapshot=snapshot, overall=summary(rows))
    for field in ("cohort", "task"):
        results[field] = {name: summary([row for row in rows if row[field] == name])
                          for name in sorted({row[field] for row in rows})}
    (args.output / "summary.json").write_text(json.dumps(results, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(results["overall"], indent=2))


async def run_finder_panel(args):
    """Route the unchanged panel wording through the directory finder."""
    rows = []
    anchors = {"baseline": "chance-baseline", "bundle": "overlap-replay"}
    async with async_playwright() as playwright:
        browser = await playwright.chromium.launch()
        page = await browser.new_page(viewport={"width": 390, "height": 844})
        await page.goto(urljoin(args.site, "guides/"))
        input_field = page.locator("#finder-query")
        await expect(input_field).to_be_visible()
        for session in schedule()[:args.limit]:
            task, wording = session["task"], session["wording"]
            await input_field.fill(wording)
            links = await page.locator("#finder-results > li").evaluate_all("items => items.map(item => ({"
                "title: item.firstElementChild.textContent, href: item.firstElementChild.href, "
                "related: [...item.querySelectorAll('ul a')].map(link => link.href)}))")
            expected_path = urlsplit(urljoin(args.site,
                                    "guides/ocean-cadences.html" if task == "mooring" else TASKS[task][0])).path
            def matches(href):
                target = urlsplit(href)
                return target.path == expected_path and (task not in anchors or target.fragment == anchors[task])
            rank = None
            related_rank = None
            for index, result in enumerate(links, 1):
                if rank is None and matches(result["href"]):
                    rank = index
                if related_rank is None and any(matches(href) for href in result["related"]):
                    related_rank = index
            rows.append(dict(session=session["session"], cohort=session["cohort"], task=task,
                             wording=wording, expected_rank=rank, related_rank=related_rank,
                             top_title=links[0]["title"] if links else "", top_url=links[0]["href"] if links else ""))
        await browser.close()
    summary = dict(sessions=len(rows), first=sum(row["expected_rank"] == 1 for row in rows),
                   first_or_related=sum(1 in (row["related_rank"], row["expected_rank"]) for row in rows),
                   found=sum(row["expected_rank"] is not None or row["related_rank"] is not None for row in rows),
                   not_direct_first=[row for row in rows if row["expected_rank"] != 1])
    args.output.mkdir(parents=True, exist_ok=True)
    with (args.output / "finder-sessions.csv").open("w", encoding="utf-8", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    (args.output / "finder-summary.json").write_text(json.dumps(summary, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--site", default=SITE)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--limit", type=int, choices=range(1, 101), default=100)
    parser.add_argument("--finder-only", action="store_true")
    asyncio.run(main(parser.parse_args()))
