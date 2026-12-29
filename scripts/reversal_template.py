"""Read the Indian Ocean reversal record and derive a normalized pulse shape."""
from statistics import median
import warnings


def read_ratios(path):
    from openpyxl import load_workbook

    with warnings.catch_warnings():
        warnings.filterwarnings("ignore", message="Unknown extension is not supported")
        workbook = load_workbook(path, read_only=True, data_only=True)
        try:
            sheet = workbook["Table S5"]
            if "MD90-0961" not in sheet["A1"].value or "Authigenic 10Be /9Be" not in sheet["M2"].value:
                raise ValueError("Expected Simon et al. Table S5, MD90-0961")
            rows = [(row[1], row[12]) for row in sheet.iter_rows(min_row=3, values_only=True)
                    if isinstance(row[1], (int, float)) and isinstance(row[12], (int, float))]
        finally:
            workbook.close()
    if len(rows) < 100 or any(second[0] <= first[0] for first, second in zip(rows, rows[1:])):
        raise ValueError("Missing or nonmonotonic beryllium series")
    return rows


def reversal_background(rows):
    return median(value for age, value in rows if 20 <= abs(age - 772) <= 40)


def reversal_template(rows):
    baseline = reversal_background(rows)
    points = [((age - 772) / 30, max(0, ratio - baseline))
              for age, ratio in rows if abs(age - 772) < 15]
    peak = max(value for _, value in points)
    shape = [(-.5, 0), *((time, value / peak) for time, value in points), (.5, 0)]
    area = sum((b - a) * (lower + upper) / 2
               for (a, lower), (b, upper) in zip(shape, shape[1:]))
    return shape, area
