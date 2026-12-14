/* Verzonnen antwoorden van een fictieve woonwinkel, voor de knop "Bekijk een voorbeeld". */
export function demoState(blank) {
  const S = blank();
  S.demo = true;
  S.step = 'result';
  S.ctx = { cat: 'wonen', prod: 'm', plat: 'Shopify', team: 'klein', ord: 'm' };
  S.tasks = ['klantvragen', 'retouren', 'productteksten', 'social', 'cijfers'];
  S.ans = {
    freq: { klantvragen: 'd', retouren: 'w', productteksten: 'w', social: 'w', cijfers: 'm' },
    tijd: { klantvragen: '6', retouren: '3', productteksten: '6', social: '3', cijfers: '1' },
    herh: { klantvragen: 'a', retouren: 'v', productteksten: 'v', social: 'v', cijfers: 'x' },
    kennis: { klantvragen: 'd', retouren: 'd', productteksten: 'p', social: 'h', cijfers: 'h' },
  };
  S.auto = 'c';
  S.erv = 'a';
  S.vb = 'Hoi, ik heb vorige week een eettafel besteld maar nog niets gehoord over de levering. Wanneer wordt hij bezorgd?';
  return S;
}
