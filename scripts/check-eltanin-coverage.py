"""Audit proposed cloud-pulse coverage on Feige's published Eltanin slice depths."""
import argparse
import math
from pathlib import Path
import re
from statistics import linear_regression, median

from pacific_paleointensity import distinct_ages, mean_rpi, read_rpi
from reversal_template import read_ratios, reversal_template


CORES = ("E45-21", "E49-53")
DECAY = math.log(2) / 1390
TIE = re.compile(r"^(?:Olduvai (?:top|bottom)|Gauss top|Kaena (?:top|bottom)|Mammoth top)"
                 r"\s+(\d+)\s+(\d\.\d{3})(?:\s+[\d.]+)?$", re.MULTILINE)
SLICE = re.compile(r"^(?!E45-21[ \t]+88[ \t])E(?:45-21|49-53)[^\n]*?[ \t](\d+(?:\.\d+)?)"
                   r"[ \t]{2,}(\d+(?:\.\d+)?)(?:[ \t]*$|[ \t]{2,}[a-zA-Z])", re.MULTILINE)
AGE_ROW = re.compile(r"^\s*\d+\s+(\d+(?:\.\d+)?)\s+(\d\.\d{3})\s*±", re.MULTILINE)


def section(text, first, last):
    start = text.index(first)
    return text[start:text.index(last, start + len(first))]


def source_tables(text):
    for i, core in enumerate(CORES):
        tie_section = section(text, f"Table 2.{i + 2}: Estimation",
                              "Table 2.3: Estimation" if i == 0 else "Table 2.4: Depths")
        sample_section = section(text, f"Table B.{i + 3}: Eltanin samples",
                                 f"Table B.{i + 4}: Eltanin samples")
        age_section = section(text, f"Table G.{i + 4}: Assigned ages",
                              "Table G.5: Assigned ages" if i == 0 else "H.1 Fluctuation Histograms")
        ties = [(float(depth), 1000 * float(age)) for depth, age in TIE.findall(tie_section)]
        slices = [(float(lo), float(hi)) for lo, hi in SLICE.findall(sample_section)
                  if float(lo) >= 100 and 0 < float(hi) - float(lo) <= 2]
        isotope_ages = [(float(depth), 1000 * float(age)) for depth, age in AGE_ROW.findall(age_section)]
        if (len(ties), len(slices), len(isotope_ages)) != ((3, 27, 28), (6, 45, 45))[i]:
            raise ValueError(f"Unexpected source table counts for {core}: "
                             f"{len(ties)}, {len(slices)}, {len(isotope_ages)}")
        yield core, ties, slices, isotope_ages


def interpolate(depth, ties):
    for (left, younger), (right, older) in zip(ties, ties[1:]):
        if left <= depth <= right:
            return younger + (depth - left) / (right - left) * (older - younger)
    raise ValueError("Out of the reversal-tie range")


def support(slices, age, bounds, mixing_cm):
    for lo, hi in slices:
        if mixing_cm > hi - lo:
            midpoint = (lo + hi) / 2
            lo, hi = midpoint - mixing_cm / 2, midpoint + mixing_cm / 2
        if bounds[0] <= lo < hi <= bounds[1]:
            yield age(lo), age(hi)


def strongest(windows, center, duration):
    fraction = 0.0
    for first, last in windows:
        start = max(first, center - duration / 2)
        end = min(last, center + duration / 2)
        if end > start:
            weight = math.exp(-DECAY * (start - first)) * math.expm1(-DECAY * (end - start))
            fraction = max(fraction, weight / math.expm1(-DECAY * (last - first)))
    return fraction


def shaped_fraction(first, last, center, duration, shape):
    if last <= center - duration / 2 or first >= center + duration / 2:
        return 0
    total = 0.0
    for (a, lower), (b, upper) in zip(shape, shape[1:]):
        left, right = center + a * duration, center + b * duration
        start, end = max(first, left), min(last, right)
        if end <= start:
            continue

        def value(time):
            amplitude = lower + (upper - lower) * (time - left) / (right - left)
            return amplitude * math.exp(-DECAY * (time - first))

        total += (end - start) * (value(start) + 4 * value((start + end) / 2) + value(end)) / 6
    return DECAY * total / -math.expm1(-DECAY * (last - first))


def figure_ratios(pdf):
    import pymupdf

    with pymupdf.open(pdf) as document:
        figure = next(page for page in document if "Figure 5.6: Intrinsic" in page.get_text())
        profiles = {core: [] for core in CORES}
        # Axis tick positions in PDF points: depths 100 and 700 cm, ratios 2 and 6.
        for path in figure.get_drawings():
            if path["type"] != "f" or len(path["items"]) != 8:
                continue
            red, green, blue = path["fill"]
            core = "E45-21" if red > .8 and green < .4 and blue < .4 else (
                "E49-53" if red < .01 and green > .59 and blue > .59 else None)
            if core is None:
                continue
            rect = path["rect"]
            x, y = (rect.x0 + rect.x1) / 2, (rect.y0 + rect.y1) / 2
            depth = 100 + (x - 127.79125) * 600 / (497.33820 - 127.79125)
            ratio = 2 + (315.85117 - y) * 4 / (315.85117 - 106.06791)
            profiles[core].append((depth, ratio))
    if [len(profiles[core]) for core in CORES] != [26, 45]:
        raise ValueError("Expected 26 and 45 circular data markers in Figure 5.6")
    return profiles


def measured_check(core, ties, slices, markers, duration, multiplier, mixing_cm, age_shift=0,
                   reversal_buffer=0, rpi=None, shape=None):
    age = lambda depth: interpolate(depth, ties) + age_shift
    support_label = f"{mixing_cm:g} cm averaging" if mixing_cm else "cut only"
    label = f"{core} | {support_label} | age shift {age_shift:+g} kyr"
    points = []
    matched = set()
    masked = 0
    reversals = [age + age_shift for _, age in ties]
    for depth, ratio in markers:
        if not ties[0][0] - .01 <= depth <= ties[-1][0] + .01:
            continue
        # The plot uses nominal depths, rounded to within 0.6 cm of the nearest slice edge.
        lo, hi = min(slices, key=lambda cut: min(abs(depth - edge) for edge in cut))
        if min(abs(depth - lo), abs(depth - hi)) > .6:
            raise ValueError(f"Unmatched figure marker at {depth:.2f} cm in {core}")
        if (lo, hi) in matched:
            raise ValueError(f"More than one figure marker matched the same slice in {core}")
        matched.add((lo, hi))
        windows = list(support([(lo, hi)], age, (ties[0][0], ties[-1][0]), mixing_cm))
        if windows:
            first, last = windows[0]
            if reversal_buffer and any(
                first <= reversal + reversal_buffer and last >= reversal - reversal_buffer
                for reversal in reversals
            ):
                masked += 1
                continue
            # Undo the decay at the cut midpoint before estimating a background level.
            level = math.log(ratio) + DECAY * age((lo + hi) / 2)
            points.append((first, last, level))

    if reversal_buffer:
        label += f" | ±{reversal_buffer:g} kyr reversal mask, {masked} samples omitted"

    controls = [(first, last, level) for first, last, level in points
                if last <= 2000 - duration / 2 or first >= 3000 + duration / 2]
    targets = [(first, last, level) for first, last, level in points
               if last > 2000 - duration / 2 and first < 3000 + duration / 2]
    if len(controls) < 4 or not targets:
        print(f"{label} | "
              f"{len(controls)} controls, {len(targets)} targets | too few samples for recovery check")
        return
    if rpi is not None:
        label += f" | ODP {rpi[0]} predictor"

        def qualified(samples):
            return [(first, last, level, math.log(value))
                    for first, last, level in samples
                    if (value := mean_rpi(rpi[1], first, last)) is not None]

        fit_controls, fit_targets = qualified(controls), qualified(targets)
        if len(fit_controls) < 4 or not fit_targets:
            print(f"{label} | {len(fit_controls)} controls, {len(fit_targets)} targets | incomplete RPI coverage")
            return
        values = [level for _, _, level, _ in fit_controls]
        predictors = [value for _, _, _, value in fit_controls]
        if len(set(predictors)) < 3:
            print(f"{label} | too few distinct controls for a leave-one-out fit")
            return
        fit = linear_regression(predictors, values)
        residuals, constant_residuals = [], []
        for i, (value, predictor) in enumerate(zip(values, predictors, strict=True)):
            other_values = values[:i] + values[i + 1:]
            other_predictors = predictors[:i] + predictors[i + 1:]
            held_out = linear_regression(other_predictors, other_values)
            residuals.append(value - held_out.intercept - held_out.slope * predictor)
            constant_residuals.append(value - median(other_values))
        fit_error = median(map(abs, residuals))
        constant_error = median(map(abs, constant_residuals))
        print(f"{label} | {len(fit_controls)} controls, {len(fit_targets)} targets | slope {fit.slope:+.2f} | "
              f"held-out median absolute log error: RPI {fit_error:.3f}, constant {constant_error:.3f}")
        if fit.slope >= 0 or fit_error >= constant_error:
            return
        supported = [(first, last, level - fit.intercept - fit.slope * prediction)
                     for first, last, level, prediction in fit_targets
                     if min(predictors) <= prediction <= max(predictors)]
        print(f"  {len(supported)} of {len(fit_targets)} matched target slices within the control RPI range")
        if not supported:
            return
        targets = supported
        threshold = max(map(abs, residuals))
    else:
        values = [level for _, _, level in controls]
        background = median(values)
        threshold = max(abs(value - median(values[:i] + values[i + 1:]))
                        for i, value in enumerate(values))
        targets = [(first, last, level - background) for first, last, level in targets]
    centers = range(2000, 3001)
    # Count only connected samples. An unrelated bright sample elsewhere in
    # the window does not count as recovering the injection.
    def pulse_fraction(first, last, center):
        if shape is not None:
            return shaped_fraction(first, last, center, duration, shape)
        return strongest([(first, last)], center, duration)

    covered = observed = recovered = newly_flagged = 0
    for center in centers:
        touched = [(residual, fraction) for first, last, residual in targets
                   if (fraction := pulse_fraction(first, last, center)) > 0]
        already = any(residual > threshold for residual, _ in touched)
        injected = any(residual + math.log1p((multiplier - 1) * fraction) > threshold
                       for residual, fraction in touched)
        covered += bool(touched)
        observed += already
        recovered += injected
        newly_flagged += injected and not already
    print(f"{label} | {len(controls)} controls, {len(targets)} targets | "
          f"threshold +{math.expm1(threshold):.1%} | "
          f"{covered}/1001 covered | {observed}/1001 already flagged | "
          f"{recovered}/1001 after injection | {newly_flagged}/1001 new")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("thesis_text", type=Path)
    parser.add_argument("--duration-kyr", type=float, default=10)
    parser.add_argument("--multiplier", type=float, default=9)
    parser.add_argument("--figure-pdf", type=Path,
                        help="also check approximate isotope ratios extracted from thesis Figure 5.6 (requires PyMuPDF)")
    parser.add_argument("--sensitivity", action="store_true",
                        help="repeat the figure test for four mixing widths and three coherent age shifts")
    parser.add_argument("--reversal-buffer-kyr", type=float, default=0,
                        help="omit figure samples overlapping a window of this half-width around a reversal tie")
    parser.add_argument("--rpi", type=Path, nargs=2, metavar=("SITE851", "SITE1021"),
                        help="compare the published Pacific paleointensity tables with the constant background")
    parser.add_argument("--reversal-template", type=Path, metavar="SIMON_XLSX",
                        help="reshape the measured MD90-0961 reversal peak to the requested duration")
    parser.add_argument("--match-integrated-excess", action="store_true",
                        help="preserve the equivalent constant pulse's integrated excess instead of its peak")
    args = parser.parse_args()
    if not math.isfinite(args.duration_kyr) or args.duration_kyr <= 0:
        parser.error("Duration must be finite and positive.")
    if not math.isfinite(args.multiplier) or args.multiplier < 1:
        parser.error("Production multiplier must be finite and at least one.")
    if args.sensitivity and args.figure_pdf is None:
        parser.error("--sensitivity requires --figure-pdf")
    if not math.isfinite(args.reversal_buffer_kyr) or args.reversal_buffer_kyr < 0:
        parser.error("Reversal buffer must be finite and nonnegative.")
    if args.reversal_buffer_kyr and args.figure_pdf is None:
        parser.error("--reversal-buffer-kyr requires --figure-pdf")
    if args.rpi and (not args.figure_pdf or args.sensitivity):
        parser.error("--rpi requires --figure-pdf and runs separately from --sensitivity")
    if args.reversal_template and not args.figure_pdf:
        parser.error("--reversal-template requires --figure-pdf")
    if args.match_integrated_excess and not args.reversal_template:
        parser.error("--match-integrated-excess requires --reversal-template")
    print(f"{args.duration_kyr:g} kyr pulse, {args.multiplier:g}x background, centers at 2–3 Ma")
    markers = figure_ratios(args.figure_pdf) if args.figure_pdf else None
    shape = None
    multiplier = args.multiplier
    if args.reversal_template:
        shape, area = reversal_template(read_ratios(args.reversal_template))
        if args.match_integrated_excess:
            multiplier = 1 + (multiplier - 1) / area
        print(f"Reversal shape mean {area:.3f} of peak excess; injected peak {multiplier:.2f}x background")
        if not args.sensitivity:
            print("The geometry-only lines below describe the reference constant pulse.")
    rpi_profiles = [(site, distinct_ages(read_rpi(path)))
                    for site, path in zip(("851", "1021"), args.rpi or ())]
    for core, ties, slices, isotope_ages in source_tables(args.thesis_text.read_text(encoding="utf-8")):
        if args.sensitivity:
            for mixing_cm in (0, 2, 5, 10):
                for shift in (-100, 0, 100):
                    measured_check(core, ties, slices, markers[core], args.duration_kyr,
                                   multiplier, mixing_cm, shift, args.reversal_buffer_kyr, shape=shape)
            continue
        al_rate = linear_regression(*zip(*isotope_ages))
        models = [
            ("reversal ties", lambda depth: interpolate(depth, ties), (ties[0][0], ties[-1][0])),
            ("Al-age comparison", lambda depth: al_rate.intercept + al_rate.slope * depth,
             (isotope_ages[0][0], max(depth for depth, _ in isotope_ages) + 1)),
        ]
        for label, age, bounds in models:
            for mixing_cm in (0, 10):
                windows = list(support(slices, age, bounds, mixing_cm))
                response = [strongest(windows, center, args.duration_kyr) for center in range(2000, 3001)]
                covered = sum(value > 0 for value in response)
                typical = median(value for value in response if value > 0)
                print(f"{core} | {label} | {'10 cm mixing' if mixing_cm else 'cut only'} | "
                      f"{len(windows)} slices | {covered}/1001 centers touch a slice | "
                      f"median strongest excess when covered: {(args.multiplier - 1) * typical:.1%}")
        if markers:
            for mixing_cm in (0, 10):
                measured_check(core, ties, slices, markers[core], args.duration_kyr, multiplier,
                               mixing_cm, reversal_buffer=args.reversal_buffer_kyr, shape=shape)
                for rpi in rpi_profiles:
                    measured_check(core, ties, slices, markers[core], args.duration_kyr, multiplier,
                                   mixing_cm, reversal_buffer=args.reversal_buffer_kyr, rpi=rpi, shape=shape)


if __name__ == "__main__":
    main()
