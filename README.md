# AI Kansenscanner, MVP 1.0

![AI Kansenscanner Hero Screenshot](./screenshot-hero.png)

Een korte intake voor webshopeigenaren. In ongeveer negen minuten krijg je drie onderbouwde AI-kansen en één advies, met een route LEARN, BUILD of ADAPT. Gemaakt voor ADAPT BY AI.

De scanner draait volledig in de browser. Er is geen server, geen database en er worden geen gegevens verstuurd.

## Lokaal starten

Je hebt Node.js 22.12 of nieuwer nodig. Check dat met `node -v`. Heb je het nog niet, installeer het via nodejs.org of met `brew install node`.

```bash
cd ~/kansenscanner-141226
npm install
npm run dev
```

Open daarna het adres dat in de terminal verschijnt, meestal http://localhost:5173.

| Commando | Wat het doet |
| --- | --- |
| `npm run dev` | Start de lokale versie. Wijzigingen zie je direct. |
| `npm test` | Draait de tests van de scoring (15 tests). |
| `npm run build` | Maakt de lanceerversie in de map `dist`. |
| `npm run preview` | Bekijkt de lanceerversie lokaal. |

## Projectstructuur

```
kansenscanner-141226/
├── index.html            De pagina: kop, kaart en voettekst met privacytekst
├── vercel.json           Instellingen en beveiligingsheaders voor Vercel
├── public/               Favicon, deelafbeelding (og-image.png), robots.txt
├── src/
│   ├── main.js           Opstarten, klikken, navigatie, kopiëren
│   ├── views.js          De schermen van de scan
│   ├── scoring.js        Scoring en advies (pure functies)
│   ├── state.js          Voortgang bewaren in de browser
│   ├── config.js         Versie en optionele knop onder het resultaat
│   ├── util.js           Hulpjes, waaronder de privacycheck
│   ├── data/
│   │   ├── catalogus.js  De 15 webshoptaken: hier zit de expertise
│   │   ├── vragen.js     Alle vragen van de intake
│   │   └── demo.js       Verzonnen antwoorden voor "Bekijk een voorbeeld"
│   └── styles/main.css   Opmaak, licht en donker
└── tests/scoring.test.js
```

## Aanpassen

- **Taken, assistenten en risico's:** `src/data/catalogus.js`. Bovenaan staat wat elk veld betekent.
- **Vragen en antwoordopties:** `src/data/vragen.js`.
- **Knop onder het resultaat** (bijvoorbeeld naar je agenda): vul `cta.link` in `src/config.js` in. Zonder link blijft de knop verborgen.
- **Scoring:** `src/scoring.js`. Draai daarna `npm test`. De tests verwachten de huidige scores van de voorbeeldscan (83, 75, 53). Pas je de wegingen bewust aan, werk dan ook de tests bij.

## Lanceren op Vercel

**Let op:** het gratis Hobby-plan van Vercel is alleen voor persoonlijk, niet-commercieel gebruik. Gebruik je de scanner voor je bedrijf (bijvoorbeeld om klanten te werven), dan heb je het Pro-plan nodig. De map `dist` is een gewone statische site, dus je kunt hem ook bij een andere host zetten.

### Route A: via GitHub (aanbevolen)

1. Zet het project in git:
   ```bash
   git init
   git add .
   git commit -m "AI Kansenscanner MVP 1.0"
   ```
2. Maak een repository op GitHub en push. Met de GitHub CLI:
   ```bash
   gh repo create kansenscanner --private --source=. --push
   ```
3. Ga naar vercel.com, kies **Add New → Project** en importeer de repository. Vercel herkent Vite via `vercel.json`. Klik **Deploy**.
4. Elke `git push` zet daarna automatisch een nieuwe versie live.

### Route B: direct vanaf je Mac

```bash
npx vercel          # eerste keer: inloggen en project koppelen (proefversie)
npx vercel --prod   # live zetten
```

## Checklist na de lancering

- [ ] Vervang in `index.html` de `og:image` door de volledige url, bijvoorbeeld `https://jouwdomein.nl/og-image.png`. LinkedIn heeft een volledige url nodig.
- [ ] Koppel je eigen domein in Vercel onder **Settings → Domains**.
- [ ] Vul eventueel de knop onder het resultaat in (`src/config.js`).
- [ ] Laat drie webshopeigenaren de scan doen en kijk waar ze twijfelen of afhaken.
- [ ] Loop de catalogus na vanuit je eigen e-commerce-ervaring.

## Privacy en beveiliging

- Antwoorden blijven in de browser. De voortgang staat in `localStorage` zodat herladen niets kapotmaakt; **Nieuwe scan** wist die.
- Een geplakt voorbeeld wordt nooit bewaard. Staat er een e-mailadres, telefoonnummer, postcode of ordernummer in, dan waarschuwt de scanner.
- De lettertypen staan in het project zelf (via Fontsource). De pagina doet dus geen verzoeken naar Google of andere partijen.
- `vercel.json` zet een strikte Content-Security-Policy en andere beveiligingsheaders.

## Bekende grenzen van deze MVP

- Het geplakte voorbeeld wordt niet door AI gelezen. De scanner koppelt het alleen via trefwoorden aan een taak.
- De wegingen en de catalogus zijn eerste aannames en moeten nog getoetst worden in gesprekken met echte webshopeigenaren.
- Er zijn geen statistieken, dus je ziet niet hoeveel mensen de scan doen. Wil je dat later toevoegen, pas dan ook de privacytekst in `index.html` en de Content-Security-Policy in `vercel.json` aan.
