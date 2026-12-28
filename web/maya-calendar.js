export const roundDays = 18980;
export const baseCorrelation = 584283;
export const mayaSource = "https://maya.nmai.si.edu/calendar/calendar-system";
export const dayNames = [
  "Imix", "Ik’", "Ak’b’al", "K’an", "Chikchan", "Kimi", "Manik’", "Lamat", "Muluk", "Ok",
  "Chuwen", "Eb’", "B’en", "Ix", "Men", "Kib’", "Kab’an", "Etz’nab’", "Kawak", "Ajaw",
];
export const monthNames = [
  "Pop", "Wo", "Sip", "Sotz’", "Sek", "Xul", "Yaxk’in", "Mol", "Ch’en", "Yax",
  "Sak", "Keh", "Mak", "K’ank’in", "Muwan", "Pax", "K’ayab", "Kumk’u", "Wayeb",
];
const millisecondsPerDay = 86400000;

export const dayToIso = day => new Date(day * millisecondsPerDay).toISOString().split("T")[0];

export function roundPattern(model, { number, name, month, day, correlation }) {
  if (![number, name, month, day, correlation].every(Number.isInteger) ||
      !dayNames[name] || !monthNames[month] || day < 0 || day >= (month === 18 ? 5 : 20) ||
      correlation < 580000 || correlation > 590000) {
    throw new Error("Enter a valid Calendar Round date and a correlation from 580000 to 590000.");
  }
  const offset = model.maya_round_offset(number, name, month * 20 + day);
  if (offset < 0) throw new Error("Those Tzolk’in and Haab positions do not pair in the Calendar Round.");
  const anchor = correlation + 1872000 - 2440588;
  return {
    origin: anchor + offset,
    label: `Maya Calendar Round · ${number} ${dayNames[name]} ${day} ${monthNames[month]} · JDN ${correlation}`,
  };
}
