const seasonalSearch = "../overlap.html?modeled=1&after=2000-01-01&before=2026-12-31&days=20&event=Earth+perihelion+%28ephemeris%29&event=December+solstice+%28ephemeris%29";
const overlapActions = [
  { title: "Run a chance baseline", url: seasonalSearch + "#chance-baseline", guide: "overlap.html#compare-ranges-and-save-a-result",
    detail: "Compare a seasonal overlap with 199 shifted date series.", aliases: "random matches; chance overlap; shifted dates; skeptical check; timing shifts" },
  { title: "Save or replay a research bundle", url: seasonalSearch + "#overlap-replay", guide: "overlap.html#compare-ranges-and-save-a-result",
    detail: "Keep the records, selections and settings used in a search.", aliases: "replay results; download research bundle; reproduce a comparison; save results" },
];
const shortcuts = [
  { title: "Quick search", url: "../#quick-title", guide: "overlap.html",
    detail: "When did these events last line up?", aliases: "last alignment; last match; when did these events last line up" },
  { title: "Find overlaps", url: seasonalSearch + "#event-result-title", guide: "overlap.html", related: overlapActions,
    detail: "Compare dates and change the maximum time span.", aliases: "compare events; conjunction dates; timing window" },
  ...overlapActions,
  { title: "Dense cloud and ice-age comparison", url: "../deep-time.html?event=lynx&event=iron60&event=northernIce&younger=0.5&older=3.5&width=0#deep-result",
    guide: "solar-galactic.html#testing-cloud-encounters-against-ice-age-records",
    detail: "Compare a proposed interstellar cloud encounter with iron-60 and glaciation records.", aliases: "cloud encounter; interstellar gas; local cloud; dense cloud; cosmic dust" },
  { title: "Asteroid impact and extinction", url: "../deep-time.html?event=chicxulub&event=kpg&event=deccan&younger=65&older=67&width=0.02#deep-result",
    guide: "deep-time.html", detail: "Compare the Chicxulub impact, K–Pg boundary and Deccan volcanism.",
    aliases: "cataclysm; mass extinction; dinosaur extinction; asteroid impact; K Pg; Chicxulub" },
  { title: "Free core nutation", url: "precessions.html#cadences-to-add-from-earth-orientation-and-lunar-geometry",
    detail: "Read the methods note on motion of the celestial pole.", aliases: "celestial pole offsets" },
];

const aliases = {
  "compare.html": "ice age; ice-age endings; glacial termination; deglaciation; milankovitch and ice ages",
  "libration.html": "moon wobble; lunar rocking; face of the moon; full moon tilt",
  "ocean-cadences.html": "solstice and currents; ocean currents; westward flow; mooring; seasonal current reversal",
  "stars.html": "big dipper; stellar proper motion; changing constellations; constellation shapes",
  "tides.html": "tide lag; tidal lag; harbor tides; spring tide; neap tide; Boston tides; San Francisco tides; tide gauge",
  "axis.html": "north star; polaris; vega; zodiac ages",
  "pole.html#length-of-day": "rotation speed; tidal slowing; length of day; day length",
  "pole.html#observed-polar-motion": "chandler wobble; rotation pole; wobbling earth; polar motion",
  "solar-motion.html": "solar barycenter; sun wobble; galactic current sheet; heliosphere",
};

const stopWords = new Set(["a", "an", "and", "are", "did", "do", "for", "how", "i", "in", "is", "of", "the", "to", "when", "where", "why", "with"]);
const normalize = value => value.normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const words = text => normalize(text).split(" ").filter(word => word && !stopWords.has(word));

export function findCadences(entries, query) {
  const terms = [...new Set(words(query))];
  if (!terms.length) return [];
  const phrase = terms.join(" ");
  return entries.map(entry => {
    const title = words(entry.title);
    const aliases = (entry.aliases ?? "").split(";").map(words);
    const details = words(entry.detail ?? "");
    const allWords = new Set([...title, ...aliases.flat(), ...details]);
    const match = word => allWords.has(word) || (word.length > 3 &&
      [...allWords].some(candidate => candidate === `${word}s` || word === `${candidate}s`));
    if (!terms.every(match)) return null;
    const exact = [title, ...aliases].some(line => line.join(" ") === phrase);
    const score = (exact ? 50 : 0) + terms.reduce((sum, term) => sum +
      (title.includes(term) ? 5 : aliases.some(line => line.includes(term)) ? 3 : 1), 0);
    return { entry, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score).map(({ entry }) => entry);
}

const finder = globalThis.document?.getElementById("cadence-finder");
if (finder) {
  const form = document.getElementById("finder-form");
  const input = document.getElementById("finder-query");
  const list = document.getElementById("finder-results");
  const status = document.getElementById("finder-status");
  const topicEntries = [...document.querySelectorAll("main table tbody tr")].flatMap(row => {
    const [topic, tools, guides] = row.cells;
    return [...tools.querySelectorAll("a")].filter(link => link.textContent !== "Find overlaps").map((link, index) => {
      const url = link.getAttribute("href");
      const key = url.replace(/^\.\.\//, "");
      const sourceLinks = guides.querySelectorAll("a");
      return { title: link.textContent, url, detail: topic.textContent,
        aliases: aliases[key] ?? aliases[key.split("#")[0]],
        guide: (sourceLinks[index] ?? sourceLinks[0])?.getAttribute("href") };
    });
  });
  const entries = [...shortcuts, ...topicEntries];

  function render() {
    const query = input.value.trim();
    list.replaceChildren();
    status.textContent = "";
    if (!query) return;
    const matches = findCadences(entries, query);
    if (!matches.length) {
      status.textContent = "No matches. Try a shorter phrase or browse the topics below.";
      return;
    }
    status.textContent = matches.length === 1 ? "1 match" : `${matches.length} matches`;
    for (const match of matches) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = match.url;
      link.textContent = match.title;
      item.append(link, ` · ${match.detail}`);
      if (match.guide && match.guide !== match.url) {
        const guide = document.createElement("a");
        guide.href = match.guide;
        guide.textContent = "Guide";
        guide.setAttribute("aria-label", `Guide for ${match.title}`);
        item.append(" · ", guide);
      }
      if (match.related) {
        const actions = document.createElement("ul");
        for (const shortcut of match.related) {
          const action = document.createElement("li");
          const directLink = document.createElement("a");
          directLink.href = shortcut.url;
          directLink.textContent = shortcut.title;
          action.append(directLink);
          actions.append(action);
        }
        item.append(actions);
      }
      list.append(item);
    }
  }

  const url = new URL(location.href);
  input.value = (url.searchParams.get("q") ?? "").slice(0, input.maxLength);
  form.addEventListener("submit", event => {
    event.preventDefault();
    const current = new URL(location.href);
    const query = input.value.trim();
    if (query) current.searchParams.set("q", query);
    else current.searchParams.delete("q");
    history.replaceState(null, "", current);
    render();
  });
  input.addEventListener("input", render);
  finder.hidden = false;
  render();
}
