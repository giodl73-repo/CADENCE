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
  { title: "Browse event series", url: "../sources/?view=events", guide: "source-review.html#calendar-series",
    detail: "Choose archived events by year and compare their dates.", aliases: "series browser; event inventory; archive dates" },
  { title: "Data sources", url: "../sources/", guide: "source-review.html",
    detail: "Find the data, credits, methods and file hashes.", aliases: "data catalog; source credits; reuse terms; dataset manifest; file hash" },
  { title: "Test glacial onsets across 1,000 age histories", url: "../deep-time.html?example=terminations#deep-onsets",
    guide: "deep-time.html#glacial-termination-onsets", detail: "Match six or nine ice-age endings with orbital conditions. Test earlier and later dates.",
    aliases: "glacial onset dates; glacial lag; Hobart; U1308; termination dates; age models; age histories; ice age lag" },
  { title: "Remove one condition at a time", url: "../deep-time.html?example=caloric#deep-omissions",
    guide: "deep-time.html#removing-one-condition", detail: "See which glacial onsets still fit when one orbital condition is left out.",
    aliases: "omit one condition; leave one out; which condition matters; caloric summer precession tilt ice" },
  { title: "Rank 36 orbital and sunlight choices", url: "../deep-time.html?example=terminations#deep-trials",
    guide: "deep-time.html#testing-36-choices", detail: "Check how often an equally rare timing appears when every search can choose its best conditions.",
    aliases: "36 choices; compare orbital conditions; glacial rankings; ice age trial factor; test many hypotheses" },
  { title: "Compare sunlight and sea level", url: "../compare.html#inspect-climate",
    guide: "ice-ages.html#interactive-comparison", detail: "Read the sunlight and sea level at the same age between 5 and 798 ka BP.",
    aliases: "solar flux and sea level; insolation and sea level; past sunlight; ice age sunlight" },
  { title: "Summer sunlight and ice loss", url: "../deep-time.html?example=sunlight#deep-onsets",
    guide: "deep-time.html#summer-sunlight", detail: "Compare five kinds of sunlight peaks at 65° N with the start of rapid ice loss.",
    aliases: "summer insolation; bright days; Huybers; summer energy; summer duration; 275 W/m²" },
  { title: "How deep were the sea-level lows?", url: "../compare.html#severity-trials",
    guide: "ice-ages.html#testing-15-choices", detail: "Compare 15 ways to relate summer sunlight to six glacial lows.",
    aliases: "glacial severity; most severe ice age; ice sheet size; deeper sea level lows" },
  { title: "Compare cave isotopes and orbital cycles", url: "../deep-time.html?example=caves#deep-findings",
    guide: "deep-time.html#cave-records", detail: "Test Chinese cave and Nevada isotope records together. Change the dating uncertainty.",
    aliases: "Devils Hole; Devils Hole 2; Nevada cave; Chinese caves; speleothem; uranium thorium; cave oxygen isotopes; Asian monsoon" },
  { title: "Compare every high and low", url: "../deep-time.html?example=archives#deep-directions",
    guide: "deep-time.html#choosing-highs-and-lows", detail: "Try 64 combinations of orbital cycles, marine isotopes and two cave records.",
    aliases: "highs and lows; multiple comparisons; timing shifts; isotope combinations; look elsewhere effect" },
  { title: "Dense cloud and ice-age comparison", url: "../deep-time.html?event=lynx&event=iron60&event=northernIce&younger=0.5&older=3.5&width=0#deep-result",
    guide: "solar-galactic.html#testing-cloud-encounters-against-ice-age-records",
    detail: "Compare a proposed interstellar cloud encounter with iron-60 and glaciation records.", aliases: "cloud encounter; interstellar gas; local cloud; dense cloud; cosmic dust" },
  { title: "Asteroid impact and extinction", url: "../deep-time.html?event=chicxulub&event=kpg&event=deccan&younger=65&older=67&width=0.02#deep-result",
    guide: "deep-time.html", detail: "Compare the Chicxulub impact, K–Pg boundary and Deccan volcanism.",
    aliases: "cataclysm; extinction; mass extinction; dinosaur extinction; asteroid impact; K Pg; Chicxulub",
    related: [{ title: "Extinction dates near the Younger Dryas", url: "climate-questions.html#q22" }] },
  { title: "Free core nutation", url: "precessions.html#cadences-to-add-from-earth-orientation-and-lunar-geometry",
    detail: "Read the methods note on motion of the celestial pole.", aliases: "celestial pole offsets" },
];

const aliases = {
  "orientation.html": "equator and ecliptic; equinox drift; precession nutation; changing celestial pole; star tracks",
  "sky-calendar.html": "same sky; midnight sun; moonrise calendar; solar position; galactic center visibility",
  "eclipse-records.html": "eclipse catalog; eclipse calendar; lunar duration; eclipse frequency",
  "ocean-rhythms.html": "tide timing; equilibrium ocean; MJO; RMM; current rose; wind rose",
  "climate-records.html": "climate timeline; ice age data; mid Pleistocene transition; LR04; NGRIP; Keeling curve",
  "planet-groups.html": "planet lineup; five planets; Jupiter moon shadows; Pollux; Venus Pleiades",
  "activity.html": "meteor map; showers after peak; butterfly diagram; magnetic reversal; paleomagnetism",
  "galactic-frames.html": "3D star orbits; galactic motion; sun through the milky way; rotating galaxy",
  "light-curves.html": "binary minima; variable star predictions; light curves; Kepler data; pulsar clocks",
  "historical-sky.html": "Julian Gregorian calendar; ancient alignments; zodiac on other planets",
  "compare.html": "ice age; ice-age endings; glacial termination; deglaciation; milankovitch and ice ages",
  "climate-lab.html": "Younger Dryas dates; Patagonia; Younger Dryas extinction; glacial onset; carbon cycle; CO2; ice ages; solstice sunlight; tilt and eccentricity",
  "libration.html": "moon wobble; lunar rocking; face of the moon; full moon; full moon tilt",
  "lunar-windows.html": "libration and sunlight; Mare Orientale; standstill drift; lunar month; umbra; shadow season; Saros 42 118; eclipse paths",
  "ocean-cadences.html": "solstice and currents; ocean currents; westward flow; mooring; seasonal current reversal",
  "ocean-lab.html": "ENSO; ONI; RONI; El Nino La Nina; Modoki; atmospheric tides; annual forecasts; ocean bottom pressure; mooring ADCP; kinetic energy spectra; frequency bands",
  "stars.html": "big dipper; stellar proper motion; changing constellations; constellation shapes",
  "star-lab.html": "Sirius; Orion; ancient stars; parallax; Hipparcos; Gaia pmra; proper motion errors; astrometry; galactic coordinates",
  "tides.html": "tide lag; tidal lag; harbor tides; spring tide; neap tide; Boston tides; San Francisco tides; tide gauge",
  "axis.html": "north star; polaris; vega; zodiac ages",
  "solar-time.html": "solar day; sidereal day; sundial; equation of time; perihelion; aphelion; Earth Moon barycentre; shortest day",
  "planet-returns.html": "great conjunction; Venus retrograde; peak brightness; Mars opposition; Mercury synodic; Regulus conjunction",
  "night-sky.html": "which planets can I see; Full Moon rising; sunrise sunset; vertical alignment; naked eye; planet parade; Prague; observing",
  "pole.html#length-of-day": "rotation speed; tidal slowing; length of day; day length",
  "pole.html#observed-polar-motion": "chandler wobble; rotation pole; wobbling earth; polar motion",
  "solar-motion.html": "solar barycenter; sun wobble; galactic current sheet; heliosphere; radial velocity; Jupiter Doppler; outside the Sun",
};

const questionAliases = {
  q1: "when is Earth closest to the Sun; Earth closest to Sun on solstice; perihelion on equinox; seasons and distance",
  q2: "earth moon barycentre; barycenter perihelion date",
  q3: "farthest from the Sun on the winter solstice; aphelion December",
  q7: "shortest day; winter daylight",
  q19: "next ice age; future glaciation",
  q24: "Milankovitch cycles and ice ages; climatic precession and ice ages",
  q30: "skipped peaks; caloric summer; why do some insolation peaks skip a termination; brightest half year",
  q39: "how long is an eclipse season; excluding penumbral",
  q41: "ancient lunar month; Elatina tidal rhythmites; Joffre day length; ancient Moon; ancient lunar days",
  q43: "synodic month length; eccentricity of Earth and lunar month; paired lunar orbits; lunation duration",
  q46: "eclipse equinox supermoon; eclipse perigee and equinox",
  q57: "current spectrum; FFT; spectral analysis",
  q59: "ENSO year; ONI RONI",
  q62: "magnetic pole flips; geomagnetic reversals",
  q65: "great conjunction on solstice; Jupiter Saturn solstice",
  q84: "why do we see the same stars; changing constellations",
  q89: "Sun barycentre; barycenter outside Sun",
  q96: "Phaethon orbit; Geminids; meteor shower nodes",
  q101: "moving equator versus moving orbit; lunisolar planetary precession",
  q102: "Earth nodal precession; orbital plane wobble",
  q104: "precession rate during the year; solar torque",
  q105: "precess right ascension declination; RA Dec track",
  q106: "2000A vs 2000B; nutation model error",
  q108: "IERS Earth orientation parameters; EOP polar motion Python; GCRS",
  q109: "planetary precession rates; do other planets precess",
  q111: "vernal equinox 6500; Sagittarius 6500",
  q112: "tropical zodiac versus constellations; astrological signs",
  q113: "zodiac from Mars; Mercury zodiac; Sun in Cetus; constellations from other planets",
  q114: "two sidereal times; repeat LST",
  q116: "gnomon shadow; shortest shadow",
  q117: "equilux; 12 hour day",
  q118: "polar day; 24 hour Sun",
  q119: "repeat Sun position; same solar altitude and azimuth; when was the Sun here last",
  q120: "sunset lock; step through sunrises",
  q123: "moonrise bearing; moonrise azimuth change",
  q124: "moonrise CSV; moonset table",
  q125: "solar vs lunar eclipse counts",
  q126: "hybrid eclipse",
  q127: "six month eclipses; eclipse semester",
  q128: "longest lunar eclipse 2018",
  q131: "king tide; perigean spring tide",
  q132: "one tide per day; diurnal tide",
  q134: "solid earth tides; ground moves tides",
  q135: "equilibrium tide amplitude; tides by latitude",
  q136: "MJO phase calculator; RMM1 RMM2",
  q139: "monthly current rose; current directions",
  q141: "e sin omega; climatic precession sign; precession index",
  q142: "two annual sunlight peaks; double insolation maximum",
  q145: "Greenland ice core; NGRIP; glacial temperatures",
  q146: "warming rate comparison; deglaciation rate; PAGES2k",
  q148: "41 vs 100 kyr; 100000 year ice age cycle; LR04; mid Pleistocene transition",
  q150: "CO2 seasonal cycle; Mauna Loa; Keeling curve",
  q151: "five planet alignment; planets within 25 degrees",
  q152: "Venus and Pleiades 756; ancient conjunction",
  q153: "Mars Pollux triple conjunction",
  q154: "Deneb Algedi; Delta Capricorni; Mars 79 year cycle; 79 year test; HIP 107556; 8 7 7 8 7",
  q156: "Mercury 3 2 resonance radar",
  q158: "Galilean moon events; Io shadow transits; Jupiter moon occultations",
  q159: "nu6; nu 6 Jupiter resonance",
  q164: "Perseid visibility map; Perseids from southern hemisphere",
  q165: "Geminids after peak; meteor rates; ZHR",
  q167: "smoothed sunspot numbers; solar cycle forecast",
  q168: "sunspot butterfly diagram; Carrington rotations",
  q169: "Chiba; how long does a pole flip take; geomagnetic reversal duration",
  q170: "VGP; virtual geomagnetic pole",
  q172: "angle ecliptic galactic plane; Milky Way tilt",
  q173: "which pole leads; direction of Sun travel",
  q174: "3D Milky Way animation; Sun moving with stars; galactic center orbit animation",
  q176: "galactic year; how many galaxy rotations",
  q181: "Algol eclipse planner; binary star minima",
  q182: "Mira variables; LPV maxima; AAVSO predictions",
  q183: "phase folding; fold light curve",
  q184: "half period alias; periodogram disagreement",
  q185: "O C diagram; timing residuals; changing binary period",
  q186: "pulsar Doppler; barycentric timing",
  q187: "Kepler 18; odd even transits",
  q188: "transit odds; transit probability calculator",
  q189: "mass from light curve; transit timing variations; TTV",
  q195: "archaeoastronomy; Sirius alignment; ancient buildings",
  q196: "Bogota Milky Way; Stellarium 1582; Gregorian reform jump",
  q197: "Julian date JSON; year zero; Julian day converter; JD converter",
  q198: "eclipse ICS; eclipse iCalendar; eclipse download",
  q199: "sunrise sunset extrema; earliest and latest sunset",
  q200: "NASA eclipse time discrepancy; lunar phase minutes",
  q201: "pole tide; equatorial bulge polar motion",
  q202: "end astronomical twilight effects",
  q203: "supermoon lunar eclipse",
  q204: "Pluto Triton star occultation rates",
  q205: "tidal turbine output 15 minutes",
  q206: "deep time CO2 glaciation high carbon dioxide",
  q207: "first Venus transit observation; Horrocks and Crabtree",
  q208: "rotation axis xyz; pole vector export; planetary spin direction",
  q209: "T CrB light curve; recurrent nova alerts; TESS star tracker",
  q210: "one pulsar noise limit; gravitational wave background",
  q211: "Shang oracle bones leap month",
  q212: "eclipse delta T uncertainty; shadow shift 600 years",
  q213: "precession calendar seasons December summer",
  q214: "72 minute twilight; dawn dusk solar depression",
  q215: "Moon clocks relativity; lunar eclipse time dilation",
  q216: "7541; Jupiter hides Saturn; double occultation",
  q217: "tidal wave speed; Kelvin waves; tide crest versus current",
  q218: "Moon Mars Jupiter Saturn grouping",
  q219: "373173 BCE; double transit",
  q220: "Venus retrograde solar day",
  q221: "Allan variance calculator; pulsar stability; overlapping Allan deviation",
  q222: "negative leap second; skipped days",
  q223: "binary sun hypothesis; Earth precession companion star",
  q224: "northernmost moonrise; Moon due north",
  q225: "noon Sun latitude tropics",
  q226: "twilight eclipse shadow",
  q227: "Minnesota totality",
  q228: "Halley star occultations; comet coma; Halley 1986",
  q229: "Galway tide test; Irish tide clock; high tide prediction",
  q230: "past air pressure; paleoatmosphere",
  q231: "transit energy loss",
  q232: "Sun spiral arm crossings; Milky Way arms",
  q233: "length of day record; shortest rotation day; IERS LOD",
  q234: "galactic nodes; vertical period and nodal precession",
  q235: "Moon above horizon all daylight",
  q236: "Mars twilight",
  q237: "lunar eclipse totality brightness",
  q238: "transit lists; eclipse tables",
  q239: "aircraft tides",
  q240: "harbor seasons; seasonal tide table correction",
  q241: "stromatolite layers",
  q242: "Mercury transit eclipse; simultaneous solar eclipse transit",
  q243: "pulsar timing array; gravitational waves; Hellings Downs",
  q244: "ten day weeks; Republican calendar",
  q245: "leap second seasonal drift",
  q246: "Mercury precession spreadsheet; Newtonian perihelion",
  q247: "civil dusk horizon",
  q248: "Aldebaran occultations; planet hiding star",
  q249: "MATLAB climate plots; paleo series export",
  q250: "great conjunction 2020 timing",
  q251: "predicting sunspot cycle; dynamo",
  q252: "corotation ring gap",
  q253: "gravitational wave frequency bands; PTA LISA LIGO",
  q254: "year zero; BCE numbering",
  q255: "atomic clock calendar drift",
  q256: "sunrise azimuth",
  q257: "Holocene Pleistocene variance",
  q258: "Venus transit parallax AU",
  q259: "repeat planetary configuration; planets and moons returns; when will planets line up again",
  q260: "Skyfield lunar libration L B C",
  q261: "spiral winding problem; galaxy shear animation",
  q262: "Kepler detect transits",
  q263: "TT UTC converter; J2000 seconds; leap second table",
  q264: "night sky brightness; Paranal twilight",
  q265: "ancient occultation visibility",
  q266: "lunar tide heating; tidal dissipation",
  q267: "Eemian Greenland ice melt",
  q268: "multiple new moons; conjunction roots",
  q269: "Fourier spiral pattern speed",
  q270: "Cepheid classification",
  q271: "double pulsar parameters; seven PK",
  q272: "February month length",
  q273: "UT1 UTC measurement; VLBI baseline",
  q274: "Meeus seasonal dates; mean equinox",
  q275: "limiting magnitude twilight; moonlight visibility",
  q276: "last total lunar eclipse",
  q277: "lunar occultation map lines",
  q278: "earthquake tides",
  q279: "paleosol fertility",
  q280: "paleoclimate timeline; dated papers; climate timeline BP",
  q281: "Persian Gulf conjunction; Jupiter Mercury 2 BCE; Venus 4 BCE",
  q282: "Lomonosov Venus atmosphere",
  q283: "Antikythera leap days; ancient Greek calendar",
  q284: "irregular variable stars",
  q285: "pulsar dispersion measure; dedispersion; voltage folding; DM search",
  q286: "January 1 new year",
  q287: "Earth speeding up; faster rotation",
  q288: "moonless precession; locked planet torque",
  q289: "lunar eclipse from space",
  q290: "planet behind Sun; solar occultation",
  q291: "Laurentide ice sheet growth",
  q292: "Moon tides discovery; Pliny",
  q293: "Polaris forever; north star changes",
  q294: "celestial navigation year",
  q295: "Mars season lengths; Martian sols; solar longitude Ls",
  q296: "sidereal setting times",
  q297: "Moon longitude crossing calendar",
  q298: "night without planets; empty sky",
  q299: "Lomb Scargle false alarm; Astropy FAP",
  q300: "Gemini variable; 0.78 days; ATO J099 ZTF",
};
const stopWords = new Set(["a", "an", "and", "are", "at", "can", "did", "do", "does", "for", "how", "i", "in", "is", "of", "on", "the", "to", "was", "we", "what", "when", "where", "which", "why", "with"]);
const normalize = value => value.normalize("NFKD").toLowerCase().replace(/\p{M}+/gu, "")
  .replace(/[’']s\b/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const words = text => normalize(text).split(" ").filter(word => word && !stopWords.has(word));

export function findCadences(entries, query) {
  const number = query.trim().match(/^(?:#|q|question\s+|request\s+)?([1-9]\d{0,2})$/i)?.[1];
  if (number && entries.some(e => e.number === number)) return entries.filter(e => e.number === number);
  const queryWords = words(query);
  const terms = [...new Set(queryWords)];
  if (!terms.length) return [];
  const phrase = queryWords.join(" ");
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
        related: key === "libration.html" ? [
          { title: "Full Moon rising near sunset", url: "solar-sky.html#q44" },
          { title: "Libration and sunlight at the lunar limb", url: "moon-questions.html#q45" },
        ] : undefined,
        aliases: aliases[key] ?? aliases[key.split("#")[0]],
        guide: (sourceLinks[index] ?? sourceLinks[0])?.getAttribute("href") };
    });
  });
  const questions = [...document.querySelectorAll("#questions details a")].map(link => ({
    title: link.textContent, url: link.getAttribute("href"),
    number: link.hash.slice(2),
    detail: link.closest("details").querySelector("summary").firstChild.textContent.trim(),
    comparison: link.dataset.comparison,
    aliases: questionAliases[link.hash.slice(1)],
  }));
  const research = [...document.querySelectorAll("#research-questions li a")].map(link => ({
    title: link.textContent, url: link.getAttribute("href"),
    number: link.hash.slice(6),
    aliases: questionAliases["q" + link.hash.slice(6)],
    detail: "Open question · what we can compare and what evidence is missing",
  }));
  const entries = [...shortcuts, ...topicEntries, ...questions, ...research];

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
      if (match.comparison) {
        const tool = document.createElement("a");
        tool.href = match.comparison;
        tool.textContent = "Open comparison";
        tool.setAttribute("aria-label", `Open comparison for question ${match.number}`);
        item.append(" · ", tool);
      }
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
