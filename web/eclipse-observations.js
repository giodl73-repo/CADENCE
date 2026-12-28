export const reports = [
  {
    id: "qufu", place: "Qufu, Lu", year: "709 BCE", julian: "July 17", date: "-000708-07-09",
    record: "The Spring and Autumn Annals report totality. Modern analysis supports this identification and discusses an alternative date proposed in earlier research.",
    source: "https://doi.org/10.3847/2041-8213/ae0461",
  },
  {
    id: "changan", place: "Chang’an", year: "181 BCE", julian: "March 4", date: "-000180-03-01",
    record: "A Chinese chronicle records totality. Where the shadow passed constrains Earth's past rotation.",
    source: "https://www.nationalacademies.org/read/10123/chapter/7",
  },
  {
    id: "babylon", place: "Babylon", year: "136 BCE", julian: "April 15", date: "-000135-04-12",
    record: "A Babylonian astronomical diary records totality and gives eclipse-phase timings.",
    source: "https://web.astronomicalheritage.org/images/astronomicalheritage.org/thematic-study/ch07.pdf#page=2",
  },
  {
    id: "english-annals", place: "English annal", year: "664 CE", julian: "May 1", date: "0664-05-04",
    record: "The Anglo-Saxon Chronicle records the solar eclipse. The entry does not supply a precise observing station.",
    source: "https://eclipse.gsfc.nasa.gov/SENL/SENL200105A.pdf#page=2",
  },
  {
    id: "novgorod", place: "Novgorod", year: "1124 CE", julian: "August 11", date: "1124-08-18",
    record: "A Novgorod chronicle describes the darkened Sun and the appearance of stars.",
    source: "https://astronomy.org.gg/more/articles/eclipse-quotations",
  },
  {
    id: "reichersberg", place: "Reichersberg", year: "1133 CE", julian: "August 2", date: "1133-08-09",
    record: "A Reichersberg account describes the eclipse around midday. A modern study compares reports from medieval Europe and the Middle East.",
    source: "https://doi.org/10.1177/00218286231209030",
  },
  {
    id: "novgorod-1185", place: "Novgorod", year: "1185 CE", julian: "May 1", date: "1185-05-08",
    record: "The Novgorod chronicle describes strong darkening and the appearance of stars. This account and the 1124 account are separate observations.",
    source: "https://eclipse.gsfc.nasa.gov/SENL/SENL200105A.pdf#page=2",
  },
  {
    id: "london", place: "London and Greenwich", year: "1715 CE", julian: "April 22 (Old Style civil)", date: "1715-05-03",
    record: "Halley collected timed reports. Greenwich documentation distinguishes the Old Style civil date from the astronomical date used in some records.",
    source: "https://www.royalobservatorygreenwich.org/articles.php?article=1368",
  },
];

export function reportName(report) {
  return report.id === "babylon" ? "Babylon solar eclipse report (136 BCE)"
    : `${report.place} solar eclipse report (${report.year})`;
}
