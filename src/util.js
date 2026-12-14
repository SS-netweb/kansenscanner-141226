export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');

/* ['a','b','c'] wordt 'a, b en c' */
export const list = (a) => (a.length > 1 ? a.slice(0, -1).join(', ') + ' en ' + a[a.length - 1] : a[0] || '');

const PII = [
  [/[\w.+-]+@[\w-]+\.[\w.]+/, 'een e-mailadres'],
  [/(\+31|\b0)[\s-]?\d([\s-]?\d){7,}/, 'een telefoonnummer'],
  [/\b[1-9]\d{3}\s?[A-Z]{2}\b/, 'een postcode'],
  [/\b(order|bestel)\w*\s?(nr|nummer)?[\s.:#-]*\d{4,}/i, 'een ordernummer'],
];

/* Geeft terug welke soorten persoonsgegevens mogelijk in een tekst staan. */
export const findPII = (text) => PII.filter(([re]) => re.test(text || '')).map(([, name]) => name);

export const isHttps = (url) => {
  try {
    return new URL(url).protocol === 'https:';
  } catch {
    return false;
  }
};
