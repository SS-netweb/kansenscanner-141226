/*
 * Activiteitencatalogus van de AI Kansenscanner.
 *
 * De expertise zit hier: per webshoptaak ligt vast welke assistent past,
 * hoe groot het risico is en welke kennis nodig is. De gebruiker levert
 * alleen zijn eigen situatie. Pas deze lijst aan vanuit je eigen ervaring.
 *
 * Velden:
 *  id    unieke sleutel, zonder streepjes
 *  d     domein (zie DOMEINEN)
 *  l     naam van de taak zoals de gebruiker hem ziet
 *  h     korte uitleg onder de taak
 *  a     naam van de AI-assistent die bij deze taak past
 *  doet  wat de assistent doet
 *  jij   wat de ondernemer zelf blijft doen
 *  nodig kennis die de assistent nodig heeft (wordt in een zin gebruikt)
 *  risk  'laag' | 'midden' | 'hoog'
 *  fit   0 tot 1: hoe geschikt dit soort taak is voor AI
 *  sc    schaal: 'ord' (bestellingen) of 'prod' (producten), anders geen
 *  pd    1 = er komen persoonsgegevens langs
 *  cf    1 = klant ziet het resultaat (klantcontact of openbaar)
 *  cl    1 = productclaims mogelijk (extra waarschuwing bij beauty en voeding)
 *  inv   1 = kennis in je hoofd is hier juist de kans (Second Brain)
 *  rn    extra risicotekst
 *  kw    trefwoorden om een geplakt voorbeeld aan deze taak te koppelen
 */

export const DOMEINEN = [
  ['klant', 'Klant'],
  ['product', 'Product'],
  ['marketing', 'Marketing'],
  ['operatie', 'Operatie en kennis'],
];

export const TAKEN = [
  { id: 'klantvragen', d: 'klant', l: 'Klantvragen beantwoorden', h: 'Mail, chat of berichten over bestellingen, maten en levertijden', a: 'Klantenservice-assistent', doet: 'Schrijft conceptantwoorden op basis van je FAQ en je verzend- en retourbeleid.', jij: 'Je controleert en verstuurt. Uitzonderingen blijven bij jou.', nodig: 'je FAQ, je verzend- en retourbeleid en je levertijden', risk: 'midden', pd: 1, cf: 1, fit: 0.95, sc: 'ord', kw: ['bestel', 'levering', 'bezorg', 'wanneer', 'track', 'pakket', 'verzend', 'maat'] },
  { id: 'retouren', d: 'klant', l: 'Retouren en klachten afhandelen', h: 'Retourverzoeken, beschadigde producten, ontevreden klanten', a: 'Retour- en klachtenassistent', doet: 'Herkent het soort verzoek, zoekt de regel in je beleid en stelt een antwoord voor.', jij: 'Je beslist over vergoedingen en uitzonderingen.', nodig: 'je retourbeleid, je garantievoorwaarden en een paar goede voorbeeldantwoorden', risk: 'hoog', pd: 1, cf: 1, fit: 0.75, sc: 'ord', rn: 'Het gaat om geld en emoties. Beslissingen over vergoedingen blijven bij jou.', kw: ['retour', 'terugsturen', 'kapot', 'beschadig', 'ruil', 'klacht', 'geld terug'] },
  { id: 'reviews', d: 'klant', l: 'Reviews beantwoorden', h: 'Reacties op reviews op Google of reviewsites', a: 'Review-assistent', doet: 'Stelt persoonlijke reacties voor in jouw toon.', jij: 'Je keurt elke reactie goed, zeker bij negatieve reviews.', nodig: 'een beschrijving van je toon en een paar voorbeeldreacties', risk: 'midden', cf: 1, fit: 0.85, sc: 'ord', rn: 'Reacties zijn openbaar. Lees elke reactie na voordat je hem plaatst.', kw: ['review', 'sterren', 'beoordeling'] },
  { id: 'productteksten', d: 'product', l: 'Productteksten schrijven', h: 'Beschrijvingen voor nieuwe of bestaande producten', a: 'Productteksten-schrijver', doet: 'Schrijft productbeschrijvingen uit specificaties, in jouw schrijfstijl.', jij: 'Je controleert feiten zoals maten, materialen en claims.', nodig: 'je productspecificaties, een beschrijving van je toon en drie goede voorbeeldteksten', risk: 'laag', fit: 0.95, sc: 'prod', cl: 1, kw: ['materiaal', 'afmeting', 'beschrijving', 'geschikt voor', 'kleur'] },
  { id: 'seo', d: 'product', l: 'SEO-titels en metabeschrijvingen', h: 'Titels en korte omschrijvingen voor zoekmachines', a: 'SEO-assistent', doet: 'Maakt titels en metabeschrijvingen per product of categorie.', jij: 'Je kiest de belangrijkste zoekwoorden en checkt het resultaat.', nodig: 'je productinfo en een lijst met belangrijke zoekwoorden', risk: 'laag', fit: 0.9, sc: 'prod', kw: ['seo', 'google', 'zoekwoord', 'meta'] },
  { id: 'vertalen', d: 'product', l: 'Productinfo vertalen', h: 'Teksten voor andere landen of talen', a: 'Vertaalassistent', doet: 'Vertaalt productinfo en houdt je vaste termen en maten aan.', jij: 'Je laat een moedertaalspreker steekproeven doen.', nodig: 'een woordenlijst met je vaste termen', risk: 'laag', fit: 0.9, sc: 'prod', kw: ['vertal', 'engels', 'duits', 'frans'] },
  { id: 'ordenen', d: 'product', l: 'Categorieën en kenmerken invullen', h: 'Producten indelen, filters en tags bijhouden', a: 'Productdata-assistent', doet: 'Stelt categorieën, tags en kenmerken voor op basis van je productinfo.', jij: 'Je bewaakt de structuur van je winkel.', nodig: 'je categoriestructuur en de regels die je hanteert', risk: 'laag', fit: 0.8, sc: 'prod', kw: ['categorie', 'filter', 'tag', 'kenmerk'] },
  { id: 'social', d: 'marketing', l: 'Social media-posts maken', h: 'Ideeën, captions en planning', a: 'Content-assistent', doet: 'Bedenkt postideeën en schrijft captions in jouw stijl.', jij: 'Je kiest, past aan en plaatst.', nodig: 'je merkverhaal, een beschrijving van je toon en een paar goede posts', risk: 'laag', fit: 0.85, cl: 1, kw: ['post', 'instagram', 'caption', 'social'] },
  { id: 'nieuwsbrief', d: 'marketing', l: 'Nieuwsbrieven schrijven', h: 'Acties, nieuwe producten en verhalen', a: 'Nieuwsbrief-assistent', doet: 'Maakt een opzet en eerste teksten voor je nieuwsbrief.', jij: 'Je bepaalt het aanbod en verstuurt.', nodig: 'je acties, je toon en twee eerdere nieuwsbrieven', risk: 'laag', fit: 0.85, cl: 1, kw: ['nieuwsbrief', 'mailing', 'actie', 'korting'] },
  { id: 'ads', d: 'marketing', l: 'Advertentieteksten maken', h: 'Teksten voor online advertenties', a: 'Advertentietekst-assistent', doet: 'Schrijft varianten van advertentieteksten om te testen.', jij: 'Je beheert budget, doelgroep en resultaten.', nodig: 'je doelgroep, je belangrijkste verkoopargumenten en eerdere advertenties', risk: 'midden', fit: 0.8, cl: 1, rn: 'Advertenties kosten geld. Test nieuwe varianten eerst met een klein budget.', kw: ['advertentie', 'campagne', 'ads', 'doelgroep'] },
  { id: 'blogs', d: 'marketing', l: 'Blogs en koopgidsen schrijven', h: 'Tips, inspiratie en uitleg', a: 'Blog- en gidsenschrijver', doet: 'Maakt opzetten en eerste versies op basis van jouw kennis.', jij: 'Je voegt je eigen ervaring toe en controleert de feiten.', nodig: 'je vakkennis en de vragen die klanten vaak stellen', risk: 'laag', fit: 0.75, cl: 1, kw: ['blog', 'gids', 'tips', 'inspiratie'] },
  { id: 'leveranciers', d: 'operatie', l: 'Mails met leveranciers', h: 'Bestellen, levertijden en afspraken', a: 'Inkoopmail-assistent', doet: 'Schrijft mails, vat antwoorden samen en zet afspraken op een rij.', jij: 'Je onderhandelt en neemt de beslissingen.', nodig: 'je leverancierslijst, lopende afspraken en een paar voorbeeldmails', risk: 'midden', fit: 0.7, rn: 'Prijzen en afspraken blijven jouw verantwoordelijkheid. Controleer wat AI samenvat.', kw: ['leverancier', 'inkoop', 'offerte', 'levertijd'] },
  { id: 'cijfers', d: 'operatie', l: 'Verkoop- en voorraadcijfers bekijken', h: 'Wat loopt goed en wat moet je bijbestellen?', a: 'Cijferanalist', doet: 'Vat exports uit je webshop samen en wijst op opvallende trends.', jij: 'Je controleert de cijfers en beslist over inkoop.', nodig: 'exports uit je platform en je eigen inkoopregels', risk: 'midden', fit: 0.65, rn: 'AI kan zich verrekenen. Controleer cijfers altijd in je eigen platform.', kw: ['voorraad', 'omzet', 'verkoop', 'cijfers'] },
  { id: 'inwerken', d: 'operatie', l: 'Medewerkers inwerken', h: 'Uitleggen hoe dingen bij jullie werken', a: 'Inwerkassistent', doet: 'Beantwoordt vragen van medewerkers op basis van je werkinstructies.', jij: 'Je houdt de instructies actueel.', nodig: 'je werkinstructies en procedures', risk: 'laag', fit: 0.85, kw: ['instructie', 'medewerker', 'procedure', 'inwerk'] },
  { id: 'kennis', d: 'operatie', l: 'Vragen die alleen jij kunt beantwoorden', h: 'Kennis die in je hoofd zit: hoe, waarom en wanneer', a: 'Second Brain-assistent', doet: 'Helpt je kennis vastleggen en maakt die doorzoekbaar, voor jezelf en voor wie met je meewerkt.', jij: 'Je vertelt, controleert en vult aan.', nodig: 'jouw ervaring, die je samen met de assistent vastlegt', risk: 'laag', fit: 0.8, inv: 1, kw: ['hoe doen we', 'waarom doen we', 'altijd zo'] },
];
