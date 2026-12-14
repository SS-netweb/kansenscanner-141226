/*
 * Toestand van één scan. De voortgang wordt alleen in de browser van de
 * bezoeker bewaard, zodat een herlaadactie niets kapotmaakt. Het geplakte
 * voorbeeld bewaren we bewust niet, omdat daar persoonsgegevens in kunnen staan.
 */
const KEY = 'kansenscanner:v1';

export const blank = () => ({
  step: 'intro',
  ctx: {},
  tasks: [],
  ans: { freq: {}, tijd: {}, herh: {}, kennis: {} },
  auto: '',
  erv: '',
  vb: '',
  demo: false,
});

export function load(validSteps) {
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (d && validSteps.includes(d.step)) {
      const s = Object.assign(blank(), d);
      s.ans = Object.assign(blank().ans, d.ans);
      return s;
    }
  } catch {
    /* geen opslag beschikbaar: gewoon opnieuw beginnen */
  }
  return blank();
}

export function save(S) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...S, vb: '' }));
  } catch {
    /* opslag niet beschikbaar of vol: de scan werkt gewoon door */
  }
}

export function clear() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* niets te wissen */
  }
}
