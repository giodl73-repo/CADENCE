export const galacticEventLabels = {
  plane: "Galactic midplane crossing",
  inner: "Inner Galactic radial turn",
  outer: "Outer Galactic radial turn",
};

export function galacticPhases(ageMyr, model) {
  const wrap = cycles => ((cycles % 1) + 1) % 1;
  return [
    wrap((ageMyr - 12) / model.radial),
    wrap((ageMyr - model.phase) / model.vertical),
    wrap(ageMyr / 230),
  ];
}

export function galacticEventAges(type, model) {
  const period = type === "plane" ? model.vertical / 2 : model.radial;
  const first = type === "plane" ? model.phase + model.vertical / 4 : 12 + (type === "inner" ? model.radial / 2 : 0);
  const ages = [];
  for (let age = first + period * Math.ceil(-first / period); age <= 550; age += period) ages.push(age);
  return ages;
}
