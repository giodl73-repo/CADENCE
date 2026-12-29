const ics = "https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf";
const deccan = "https://timslab.princeton.edu/sites/g/files/toruqf2276/files/schoene-2019-science.pdf#page=2";
const climate = "https://cp.copernicus.org/articles/17/269/2021/cp-17-269-2021.html";
const impact = "https://research.amnh.org/users/debel/extinction/RenneSmitEtal-Sci13-TimeScalesAtKT-text.pdf#page=2";
const permian = "https://pmc.ncbi.nlm.nih.gov/articles/PMC3948271/";
const localCloud = "https://doi.org/10.3847/1538-4357/adb033";
const lynxCloud = "https://doi.org/10.1038/s41550-024-02279-8";

// Ages are ordered from younger to older, in Ma.
export const geology = {
  chicxulub: { label: "Chicxulub impact age", entries: [["Haiti tektites, combined Ar–Ar age ±0.049 Ma including systematic terms", 65.989, 66.087, impact]] },
  kpg: { label: "K–Pg boundary age", entries: [["Denver Basin, U–Pb estimate ±0.050 Ma, internal 95% credible interval", 65.966, 66.066, deccan]] },
  deccan: { label: "Deccan high-volume pulses", entries: [
    ["Mahabaleshwar pulse, estimated duration", 65.5, 65.6, deccan],
    ["Ambenali pulse, estimated duration", 65.8, 65.9, deccan],
    ["Poladpur pulse, estimated duration", 66.0, 66.1, deccan],
    ["Early seven formations, estimated duration", 66.15, 66.3, deccan],
  ] },
  extinction: { label: "End-Permian extinction onset", entries: [["Meishan Bed 25, U–Pb bracket for onset, ±0.037 Ma", 251.904, 251.978, permian]] },
  ice: { label: "Antarctic ice-sheet interval", entries: [["Dynamic ice sheet, western Ross Sea, approximate duration", 32.8, 34.0, climate]] },
  lynx: { label: "Proposed dense-cloud encounter", entries: [
    ["Possible Local Lynx cloud encounter, approximate epoch from a trajectory model", 2, 3, lynxCloud],
  ] },
  lynxWide: { label: "Lynx trajectory sensitivity range", entries: [
    ["Wider position-crossing ages inferred from the model distance and radial velocity", 1.57, 4.2, lynxCloud],
  ] },
  iron60: { label: "Marine iron-60 deposition intervals", entries: [
    ["Younger interstellar iron-60 influx, deposit age span", 1.5, 3.2, "https://doi.org/10.1038/nature17196"],
    ["Older interstellar iron-60 influx, deposit age span", 6.5, 8.7, "https://doi.org/10.1038/nature17196"],
  ] },
  northernIce: { label: "Northern Hemisphere glaciation intensification", entries: [
    ["Significant Northern Hemisphere glaciation, approximate literature marker", 2.7, 2.7, "https://doi.org/10.1038/nature03332"],
  ] },
  mpt: { label: "Mid-Pleistocene Transition", entries: [
    ["Change in glacial-cycle behavior, synthesis interval", 0.7, 1.25, "https://doi.org/10.1016/j.quascirev.2006.07.008"],
  ] },
  localCloud: { label: "Local Interstellar Cloud entry scenarios", entries: [
    ["LIC entry, modeled at neutral hydrogen density 0.2 per cm³", 0.064, 0.064, localCloud],
    ["LIC entry, modeled at neutral hydrogen density 0.1 per cm³", 0.124, 0.124, localCloud],
  ] },
  boundaries: { label: "Selected ICS boundary ages", entries: [
    ["Eocene–Oligocene, chart age", 33.9, 33.9, ics],
    ["Cretaceous–Paleogene, chart age", 66, 66, ics],
    ["Triassic–Jurassic, chart age ±0.2 Ma", 201.2, 201.6, ics],
    ["Base Hirnantian, chart age ±0.9 Ma", 444.3, 446.1, ics],
  ] },
};
