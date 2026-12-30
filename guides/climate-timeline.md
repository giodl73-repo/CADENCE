# Building a climate timeline

[Open the climate timeline](../climate-timeline.html). Start with the fictional lake and shelf, then load the two cave records and glacial onsets. The horizontal axis is calendar years before 1950 CE. Keep the original age labels in the citation if you converted units.

<h2 id="q280">Can I build a cited timeline from papers that give individual years, seasons and broad age ranges for different regions?</h2>

Yes. Keep one row per dated observation, even when a paper reports a broad age range. In the [editor](../climate-timeline.html#records) the cursor starts at **8,020 years BP**. At zero margin three illustrative rows intersect that year. One is labeled June through August. Another spans 8,010–8,030 BP. A third describes shoreline retreat without a numerical measurement. The overlap allows a joint occurrence. It cannot establish the season of the other two events.

Use **Save full timeline TSV** to preserve all eleven fields. Paste spreadsheet rows under the example header. A series has one proxy, region, spatial scale, unit and chronology. Give another chronology a new series name. Use NA for a descriptive event, and include a short citation with a figure, table or DOI in every source cell.

| Reported precision | How to enter it |
| --- | --- |
| Individual calendar year | Give the same age twice and choose year. |
| Season in a labeled year | Enter the equal bounds with DJF, MAM, JJA or SON, the initials of three consecutive months. Record whether December belongs to the following winter in chronology. |
| Range | Enter the smaller age first, the larger second and choose range. Record whether this is an event duration, an uncertainty interval or a sampling bracket. |

The editor expects whole calendar years. Convert ka to years before entry and check the epoch. A radiocarbon age needs an appropriate calibration and may have multiple plausible ranges. [Oxford’s calibration overview](https://c14.arch.ox.ac.uk/calibration.html)

The published example has **26 Chinese cave highs, 14 Nevada highs and six North Atlantic onset intervals**. China uses adjacent observations for the bracket. Nevada uses reported two-sigma age bounds. The onsets use published 95% limits. These intervals have different interpretations. [Cave data and dating](deep-time.md#cave-records) · [Onset chronology](deep-time.md#glacial-termination-onsets)

### Could all three have happened together?

[Inspect the closest combination](../climate-timeline.html?sample=caves&age=336385&margin=2315#records). **None of the 2,184 triples shares one calendar year.** The two tests below select the same three records from the 46 supplied. Ages increase into the past.

| Record | Younger age (yr BP) | Older age (yr BP) | Meaning of bounds |
| --- | ---: | ---: | --- |
| [Chinese cave high](https://www.ncei.noaa.gov/pub/data/paleo/speleothem/asia/china/cheng2016composite-noaa.txt) | 338,700 | 338,900 | Samples bracketing the high |
| [Devils Hole 2 high](https://doi.org/10.25921/gf1r-ht06) | 330,139 | 334,071 | Two standard deviations around the reported age |
| [Termination IV onset](https://doi.org/10.1038/s41561-023-01235-x) | 335,800 | 342,400 | Published 95% limits |

Allow any one age within each range. The Chinese and Nevada intervals are separated by **4,629 years** (338,700 minus 334,071). The onset range reaches inside that gap. Now [require the full ranges to fit](../climate-timeline.html?sample=caves&age=336269&margin=6131#records). It takes **12,261 years** (342,400 minus 330,139). The inspection band rounds its half-width up to whole years. The reported span always uses the original endpoints.

The timeline sorts the ages and slides one edge of the window through them. At each step it finds the closest other edge that still reaches every series. A tie favors the most recent window. Save the selected rows to see their original labels and citations. Shared links restore built-in examples and the cursor. Edited rows require the TSV.

These are the closest combinations after searching all the supplied events. They do not measure how surprising the gap is, whether the proxies respond at the same time or whether a particular orbital configuration caused a change. Try a different chronology or [compare a time-shifted record](deep-time.md#moving-one-series) before interpreting a match.

To compare at whole-year resolution, save the second TSV and import it in [Deep Time Overlaps](../deep-time.html#deep-research). The source field keeps the seasonal annotation and citation. Select the imported names and choose a range covering them. A joint match concerns the years supplied. Keep the full TSV for editing, including the distinction between a season and a year.

<h2 id="q249">How can I plot several paleoclimate series on a shared time axis with alternating vertical scales in MATLAB?</h2>

Use a separate axis for each series and link only the horizontal limits. [Download plot_cadence.m](../plot_cadence.m) and put the full timeline TSV in the same working directory. In MATLAB R2020b or later run

~~~matlab
ax = plot_cadence("climate-timeline.tsv", 35);
xlim(ax(1), [7970 8040])
~~~

The second argument is the largest allowed gap in years. The illustration joins the two lake samples 30 years apart and leaves the 60-year gap open. The script draws bounds explicitly for ranged measurements and uses dashed date markers for events. The browser uses diamonds for events. Older dates are on the left. A tilted line is a visual connection only. Avoid interpreting similar slopes across different units or scales.

The script uses [tiledlayout](https://www.mathworks.com/help/matlab/ref/tiledlayout.html), alternating [YAxisLocation](https://www.mathworks.com/help/matlab/ref/matlab.graphics.axis.axes-properties.html) and [linkaxes](https://www.mathworks.com/help/matlab/ref/linkaxes.html). On small screens the browser keeps axis labels on the left.

<h2 id="q206">How could ice sheets grow in earlier periods with high CO₂ if extra CO₂ can delay the next glaciation?</h2>

The CO₂ level at which ice can survive a summer depends on what else is heating that summer. Start with the **same geography and epoch** when comparing insolation and CO₂. For late Quaternary glacial inception, [Ganopolski and colleagues](https://www.nature.com/articles/nature16494) used a joint relation between these two quantities in a model. Higher greenhouse forcing can offset weaker northern summer sunlight.

The much older Ordovician is a different test. The Sun was fainter, land lay in different places and estimates of CO₂ near glaciation are uncertain. [The proxy study of the Hirnantian glacial maximum](https://pmc.ncbi.nlm.nih.gov/articles/PMC2930542/) discusses the tension between ice and high estimates. Compare the dates of the ice deposits with the dates and error bars of those estimates. A high value from somewhere in a long geological period cannot establish the concentration during an individual advance. [Review of Ordovician cooling](https://www.annualreviews.org/content/journals/10.1146/annurev-earth-040523-114630)

<h2 id="q291">How long did it take the North American ice sheets to build up during the last glacial interval?</h2>

**Tens of thousands of years** separate early growth and the last continent-scale maximum. Taking 115 ka for the beginning of the last glacial cycle and 26.5 ka for the beginning of the Last Glacial Maximum gives about 88,500 years. That subtraction is an interval between reference dates. It would overstate the build time of some individual lobes. [North American reconstruction, 115–25 ka](https://www.sciencedirect.com/science/article/pii/S0012825221003767) · [Constraints on ice growth before the maximum](https://pubmed.ncbi.nlm.nih.gov/36574665/)

Snow can survive a summer, compact into ice and flow away from an accumulation area. Local thickness changes with snowfall, melting and lateral ice transport. For scale, a net gain of 0.1 metre of ice per year sustained for 10,000 years would add one kilometre at a fixed site. This is a dimensional example. North America saw several advances and retreats. Use separate dates for a margin reaching a place and for maximum thickness there.
