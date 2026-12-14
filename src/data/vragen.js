/*
 * Alle vragen van de intake. Elke vraag moet het advies kunnen veranderen;
 * voeg alleen een vraag toe als de scoring of het advies er iets mee doet.
 */

/* Blokken op het introscherm: [naam, minuten, uitleg] */
export const PLAN = [
  ['Context', 1, 'Wat je verkoopt, op welk platform en met hoeveel mensen.'],
  ['Taken', 2, 'Kies 3 tot 5 taken die je de meeste tijd of energie kosten.'],
  ['Verdieping', 5, 'Vier korte vragen over die taken.'],
  ['Grenzen', 1, 'Wat AI wel en niet mag doen.'],
  ['Voorbeeld, optioneel', 2, 'Plak één echt voorbeeld om het advies concreter te maken.'],
];

/* Blok 1: context. Filtert de catalogus en schaalt de impact. */
export const CONTEXT = [
  { k: 'cat', q: 'Wat verkoop je?', o: [['mode', 'Mode en accessoires'], ['wonen', 'Wonen en interieur'], ['beauty', 'Beauty en verzorging'], ['voeding', 'Voeding en dranken'], ['elektronica', 'Elektronica'], ['sport', 'Sport en outdoor'], ['hobby', 'Hobby en creatief'], ['anders', 'Iets anders']] },
  { k: 'prod', q: 'Hoeveel producten heb je ongeveer?', o: [['s', 'Minder dan 50'], ['m', '50 tot 500'], ['l', '500 tot 2.000'], ['xl', 'Meer dan 2.000']] },
  { k: 'plat', q: 'Op welk platform draait je webshop?', o: [['Shopify', 'Shopify'], ['WooCommerce', 'WooCommerce'], ['Lightspeed', 'Lightspeed'], ['Magento', 'Magento'], ['ander', 'Anders of weet ik niet']] },
  { k: 'team', q: 'Met hoeveel mensen werk je aan de webshop?', o: [['solo', 'Alleen'], ['klein', '2 tot 5'], ['groot', '6 of meer']] },
  { k: 'ord', q: 'Hoeveel bestellingen krijg je per week?', o: [['s', 'Minder dan 25'], ['m', '25 tot 100'], ['l', '100 tot 500'], ['xl', 'Meer dan 500']] },
];

/* Blok 3: verdieping. Opties: [waarde, label, factor 0-1, bewijszin in het resultaat] */
export const VERDIEPING = [
  { k: 'freq', q: 'Hoe vaak doe je dit?', why: 'Hoe vaker een taak terugkomt, hoe meer een assistent oplevert.', o: [['d', 'Dagelijks', 1, 'dagelijks'], ['w', 'Wekelijks', 0.7, 'wekelijks'], ['m', 'Maandelijks', 0.35, 'maandelijks'], ['a', 'Af en toe', 0.15, 'af en toe']] },
  { k: 'tijd', q: 'Hoeveel tijd kost het je per week?', why: 'Je eigen schatting is genoeg. Het gaat om de orde van grootte.', o: [['1', 'Minder dan 1 uur', 0.2, 'minder dan 1 uur per week'], ['3', '1 tot 3 uur', 0.5, '1 tot 3 uur per week'], ['6', '3 tot 6 uur', 0.8, '3 tot 6 uur per week'], ['9', 'Meer dan 6 uur', 1, 'meer dan 6 uur per week']] },
  { k: 'herh', q: 'Lijkt het werk elke keer op elkaar?', why: 'Werk met een vast patroon kan AI goed overnemen. Werk dat steeds anders is, veel minder.', o: [['a', 'Bijna altijd hetzelfde', 1, 'bijna altijd hetzelfde'], ['v', 'Vaak vergelijkbaar', 0.65, 'vaak vergelijkbaar'], ['x', 'Elke keer anders', 0.25, 'elke keer anders']] },
  { k: 'kennis', q: 'Staat de kennis die je hiervoor nodig hebt al ergens?', why: 'AI werkt met wat jij vastlegt. Kennis die alleen in je hoofd zit, moet eerst op papier.', o: [['p', 'Ja, op papier of online', 1, 'kennis staat op papier'], ['d', 'Deels vastgelegd', 0.7, 'kennis deels vastgelegd'], ['h', 'Nee, zit in mijn hoofd', 0.4, 'kennis zit in je hoofd']] },
];

/* Blok 4: grenzen. Bepaalt het risico van het advies en de route. */
export const GRENZEN = [
  { k: 'auto', q: 'Mag AI zelf iets versturen, of alleen concepten voor jou maken?', why: 'Dit bepaalt hoeveel risico het advies mag nemen.', o: [['c', 'Alleen concepten, ik controleer'], ['z', 'Eenvoudige dingen mag AI zelf versturen'], ['w', 'Weet ik nog niet']] },
  { k: 'erv', q: 'Hoeveel ervaring heb je met AI?', why: 'Dit bepaalt of je de assistent samen met AI leert bouwen, laat bouwen of verbetert.', o: [['n', 'Nog nooit gebruikt'], ['a', 'Af en toe, bijvoorbeeld ChatGPT'], ['e', 'Ik gebruik al een eigen AI-assistent']] },
];

/* Route per AI-ervaring: [naam, uitleg] */
export const ROUTES = {
  n: ['LEARN', 'Route LEARN: je bouwt de assistent samen met AI, en elke keuze wordt uitgelegd.'],
  a: ['BUILD', 'Route BUILD: AI bouwt een eerste versie en jij keurt elke belangrijke stap goed.'],
  e: ['ADAPT', 'Route ADAPT: je verbetert je bestaande assistent voor deze taak.'],
};
