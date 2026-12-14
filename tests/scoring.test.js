import { describe, it, expect } from 'vitest';
import { blank } from '../src/state.js';
import { demoState } from '../src/data/demo.js';
import { computeResult, resultText, visibleTasks, notes } from '../src/scoring.js';
import { missing, sanitize } from '../src/views.js';
import { findPII } from '../src/util.js';

const scan = (over) => {
  const S = blank();
  S.ctx = { cat: 'beauty', prod: 'l', plat: 'WooCommerce', team: 'solo', ord: 'l' };
  S.tasks = ['klantvragen', 'productteksten', 'kennis', 'blogs'];
  S.ans = {
    freq: { klantvragen: 'd', productteksten: 'w', kennis: 'w', blogs: 'a' },
    tijd: { klantvragen: '9', productteksten: '3', kennis: '3', blogs: '1' },
    herh: { klantvragen: 'a', productteksten: 'a', kennis: 'v', blogs: 'x' },
    kennis: { klantvragen: 'p', productteksten: 'd', kennis: 'h', blogs: 'h' },
  };
  S.auto = 'z';
  S.erv = 'n';
  return Object.assign(S, over);
};

describe('voorbeeldscan (fictieve woonwinkel)', () => {
  const S = demoState(blank);
  const r = computeResult(S);

  it('geeft de drie verwachte kansen in volgorde', () => {
    expect(r.opps.map((o) => [o.t.id, o.s])).toEqual([
      ['klantvragen', 83],
      ['productteksten', 75],
      ['social', 53],
    ]);
  });

  it('markeert social als "eerst kennis vastleggen"', () => {
    expect(r.opps[2].sbFirst).toBe(true);
  });

  it('adviseert de klantenservice-assistent via BUILD', () => {
    expect(r.pick.t.id).toBe('klantvragen');
    expect(r.route[0]).toBe('BUILD');
  });

  it('zet de overige taken eronder met hun score', () => {
    expect(r.rest.map((o) => [o.t.id, o.s])).toEqual([
      ['retouren', 46],
      ['cijfers', 20],
    ]);
  });

  it('herkent dat het voorbeeld bij klantvragen past', () => {
    expect(r.opps[0].vbMatch).toBe(true);
    expect(r.opps[0].conf).toBe('hoog');
  });

  it('maakt een kopieerbare tekst', () => {
    const txt = resultText(S, r);
    expect(txt).toContain('Kans 1: Klantenservice-assistent');
    expect(txt).toContain('Advies: begin met de Klantenservice-assistent');
  });
});

describe('regels', () => {
  it('verbergt inwerken voor wie alleen werkt', () => {
    expect(visibleTasks(scan()).some((t) => t.id === 'inwerken')).toBe(false);
    expect(visibleTasks(scan({ ctx: { team: 'klein' } })).some((t) => t.id === 'inwerken')).toBe(true);
  });

  it('kiest voor een beginner de veilige start binnen 15 punten', () => {
    const r = computeResult(scan());
    expect(r.opps[0].t.id).toBe('klantvragen');
    expect(r.pick.t.id).toBe('productteksten');
    expect(r.route[0]).toBe('LEARN');
  });

  it('waarschuwt voor claims bij beauty en voor zelf versturen bij klantcontact', () => {
    const S = scan();
    const r = computeResult(S);
    const tekst = notes(S, r.opps.find((o) => o.t.id === 'productteksten')).join(' ');
    expect(tekst).toContain('productclaims');
    const klant = notes(S, r.opps.find((o) => o.t.id === 'klantvragen')).join(' ');
    expect(klant).toContain('Begin toch met concepten');
  });

  it('ziet kennis in je hoofd als kans bij de Second Brain-taak', () => {
    const r = computeResult(scan());
    const sb = r.all.find((o) => o.t.id === 'kennis');
    expect(sb.s).toBeGreaterThanOrEqual(45);
    expect(sb.sbFirst).toBe(false);
  });

  it('adviseert eerlijk geen AI als niets hoog genoeg scoort', () => {
    const S = scan();
    for (const id of S.tasks) {
      S.ans.freq[id] = 'a';
      S.ans.tijd[id] = '1';
      S.ans.herh[id] = 'x';
      S.ans.kennis[id] = 'h';
    }
    S.tasks = ['klantvragen', 'productteksten', 'blogs'];
    const r = computeResult(S);
    expect(r.opps).toHaveLength(0);
    expect(r.pick).toBeNull();
  });

  it('meldt wat er nog mist op een stap', () => {
    const S = blank();
    S.step = 'taken';
    S.tasks = ['seo'];
    expect(missing(S)).toBe('Kies nog 2 taken.');
  });

  it('gooit onbekende of verouderde waarden weg', () => {
    const S = Object.assign(blank(), { step: 'bestaat-niet', ctx: { cat: '<b>x</b>', plat: 'Shopify' }, tasks: ['seo', 'nep'], erv: 'z' });
    sanitize(S);
    expect(S.step).toBe('intro');
    expect(S.ctx).toEqual({ plat: 'Shopify' });
    expect(S.tasks).toEqual(['seo']);
    expect(S.erv).toBe('');
  });
});

describe('privacycheck op het voorbeeld', () => {
  it('vindt e-mailadres, telefoonnummer, postcode en ordernummer', () => {
    expect(findPII('mail jan@voorbeeld.nl of bel 06 12345678')).toEqual(['een e-mailadres', 'een telefoonnummer']);
    expect(findPII('Dorpsstraat 1, 1234 AB Utrecht')).toContain('een postcode');
    expect(findPII('bestelnummer 100234')).toContain('een ordernummer');
  });

  it('geeft geen vals alarm op een jaartal', () => {
    expect(findPII('In 2024 en 2025 groeiden we hard.')).toEqual([]);
  });
});
