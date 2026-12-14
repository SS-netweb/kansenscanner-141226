/*
 * Schermen van de scan. Elke functie krijgt de toestand S en geeft HTML terug.
 * Tekst uit de catalogus en vragen is eigen inhoud; alles wat van de bezoeker
 * komt, gaat door esc().
 */
import { TAKEN, DOMEINEN } from './data/catalogus.js';
import { PLAN, CONTEXT, VERDIEPING, GRENZEN } from './data/vragen.js';
import { CONFIG } from './config.js';
import { esc, cap, list, isHttps } from './util.js';
import { MIN_SCORE, taskById, visibleTasks, computeResult, whyPick, firstStep, notes, unknowns, restReason } from './scoring.js';

export const STEPS = ['intro', 'context', 'taken', 'freq', 'tijd', 'herh', 'kennis', 'grenzen', 'voorbeeld', 'result'];
export const PHASE = { intro: -1, context: 0, taken: 1, freq: 2, tijd: 2, herh: 2, kennis: 2, grenzen: 3, voorbeeld: 3, result: 4 };
const PHASE_NAMES = ['Context', 'Taken', 'Verdieping', 'Grenzen', 'Jouw kansen'];
const MINUTES = { intro: 9, context: 9, taken: 8, freq: 6, tijd: 5, herh: 4, kennis: 3, grenzen: 2, voorbeeld: 1, result: 0 };

const chips = (name, options, value) =>
  `<div class="chips">${options
    .map(([v, l]) => `<label class="chip"><input type="radio" name="${name}" value="${esc(v)}"${value === v ? ' checked' : ''}><span>${esc(l)}</span></label>`)
    .join('')}</div>`;

const fieldset = (q, why, inner) => `<fieldset class="q"><legend>${q}</legend>${why ? `<p class="why">${why}</p>` : ''}${inner}</fieldset>`;

const head = (S, title, lead, sub = '') => {
  const m = MINUTES[S.step];
  return `<div class="meta"><span>${PHASE_NAMES[PHASE[S.step]]}${sub}</span><span>${m ? `Nog ongeveer ${m} min` : 'Klaar'}</span></div><h2 tabindex="-1" id="h">${title}</h2><p class="lead">${lead}</p>`;
};

const nav = (label = 'Volgende') =>
  `<div class="nav"><button class="btn ghost" type="button" data-act="back">Terug</button><p class="hint" id="hint" aria-live="polite"></p><button class="btn" type="button" data-act="next" id="next">${label}</button></div>`;

const depth = (k) => (S) => {
  const D = VERDIEPING.find((x) => x.k === k);
  const i = VERDIEPING.indexOf(D);
  const rows = S.tasks
    .map(taskById)
    .filter(Boolean)
    .map((t) => `<fieldset class="row"><legend>${t.l}</legend>${chips(`d-${k}-${t.id}`, D.o, S.ans[k][t.id])}</fieldset>`)
    .join('');
  return head(S, D.q, D.why, ` · vraag ${i + 1} van 4`) + `<div class="rows">${rows}</div>` + nav();
};

const intro = () =>
  `<div class="meta"><span>Zo werkt het</span><span>Ongeveer 9 minuten</span></div>
  <h2 tabindex="-1" id="h">Vijf korte blokken, alleen klikvragen</h2>
  <p class="lead">De scanner kent de taken van een webshop al. Jij geeft alleen aan hoe het bij jou zit.</p>
  <div class="plan">${PLAN.map(
    ([t, m, d]) => `<div class="pr"><div class="pt"><b>${t}</b><span>± ${m} min</span></div><div class="pb"><i style="width:${(m / 5) * 100}%"></i></div><p>${d}</p></div>`,
  ).join('')}</div>
  <div class="nav"><button class="btn ghost" type="button" data-act="demo">Bekijk een voorbeeld</button><button class="btn" type="button" data-act="start">Start de scan</button></div>`;

const context = (S) =>
  head(S, 'Over je webshop', 'Hiermee bepaalt de scanner welke taken bij jouw webshop passen.') +
  CONTEXT.map((c) => fieldset(c.q, '', chips('ctx-' + c.k, c.o, S.ctx[c.k]))).join('') +
  nav();

const taken = (S) => {
  const vis = visibleTasks(S);
  const groups = DOMEINEN.map(
    ([d, n]) =>
      `<fieldset class="q"><legend>${n}</legend><div class="tasks">${vis
        .filter((t) => t.d === d)
        .map((t) => `<label class="task"><input type="checkbox" name="task" value="${t.id}"${S.tasks.includes(t.id) ? ' checked' : ''}><b>${t.l}</b><small>${t.h}</small></label>`)
        .join('')}</div></fieldset>`,
  ).join('');
  const solo = S.ctx.team === 'solo' ? '<p class="hint">Medewerkers inwerken staat er niet bij, omdat je alleen werkt.</p>' : '';
  return (
    head(S, 'Welke taken kosten je de meeste tijd of energie?', 'Kies er 3 tot 5. Twijfel je? Kies wat je het liefst uit handen zou geven.') +
    `<p class="cnt" id="cnt" aria-live="polite"></p>` +
    groups +
    solo +
    nav()
  );
};

const grenzen = (S) =>
  head(S, 'Wat mag AI wel en niet?', 'Nog twee vragen, dan ben je bijna klaar.') +
  GRENZEN.map((g) => fieldset(g.q, g.why, chips(g.k, g.o, S[g.k]))).join('') +
  nav();

const voorbeeld = (S) =>
  head(S, 'Heb je een voorbeeld?', 'Dit is optioneel. Plak één klantmail, productbeschrijving of ander stuk werk. Het advies wordt daar concreter van.') +
  `<label class="ql" for="vb">Jouw voorbeeld</label>
  <textarea id="vb" name="vb" placeholder="Bijvoorbeeld: Hoi, wanneer wordt mijn bestelling bezorgd?">${esc(S.vb)}</textarea>
  <div class="warn" id="warn" role="status" hidden></div>
  <p class="hint" style="margin-top:8px">Haal namen, adressen en ordernummers eerst weg. Je tekst blijft in je browser en wordt nergens opgeslagen. De scanner kijkt alleen bij welke taak het voorbeeld past.</p>` +
  nav('Bekijk mijn kansen');

const opportunityCard = (S, r, i) => {
  const t = r.t;
  return `<article class="opp">
    <div class="top"><span class="rk">Kans ${i + 1}</span><span class="badge">Zekerheid: ${r.conf}</span></div>
    <h3>${t.a}</h3>
    <p class="for">Voor: ${t.l.toLowerCase()}</p>
    <div class="score"><span>${r.s >= 60 ? 'Sterke kans' : 'Kans'}</span><span><strong>${r.s}</strong> van 100</span></div>
    <div class="bar"><i style="width:${r.s}%"></i></div>
    <p class="evi"><b>Waarom:</b> je gaf aan: ${r.ev.join(', ')}.${r.vbMatch ? ' Je voorbeeld past bij deze taak.' : ''}</p>
    ${r.sbFirst ? '<span class="tag">Eerst kennis vastleggen</span>' : ''}
    <dl class="facts">
      <dt>Wat AI doet</dt><dd>${t.doet}</dd>
      <dt>Wat jij doet</dt><dd>${t.jij}</dd>
      <dt>Nodig</dt><dd>${cap(t.nodig)}.</dd>
      <dt>Let op</dt><dd>${esc(notes(S, r).join(' '))}</dd>
      <dt>Nog onbekend</dt><dd>${esc(cap(list(unknowns(S, r))))}.</dd>
    </dl>
  </article>`;
};

const method = `<details><summary>Zo is gescoord</summary><ul>
  <li>Impact: hoe vaak de taak voorkomt (45%) en hoeveel tijd hij kost (55%), aangepast aan je aantal bestellingen of producten.</li>
  <li>Geschiktheid: hoe herhaalbaar het werk is (60%) en of de kennis al vastligt (40%), maal hoe geschikt dit soort taak volgens de catalogus is voor AI.</li>
  <li>Kansscore: het gemiddelde van impact en geschiktheid, min een correctie voor risico. Hoog risico kost 12 punten, midden 6. Mag AI zelf versturen bij klantcontact, dan kost dat 8 punten extra. Kies je alleen concepten, dan krijg je 3 punten terug.</li>
  <li>Een taak telt als kans vanaf ${MIN_SCORE} punten. Je ziet maximaal de beste drie.</li>
  <li>Zekerheid stijgt als het werk herhaalbaar is, de kennis vastligt, de taak vaak voorkomt en je voorbeeld erbij past.</li>
</ul></details>`;

const cta = () => {
  const c = CONFIG.cta;
  if (!c || !isHttps(c.link)) return '';
  return `<section class="cta"><h3>${esc(c.titel)}</h3><p>${esc(c.tekst)}</p><a class="btn" href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.knop)}</a></section>`;
};

const result = (S) => {
  const res = computeResult(S);
  const { all, opps, rest, pick, route, where, plat } = res;
  const n = opps.length;
  const title = n >= 3 ? 'Jouw 3 AI-kansen' : n ? 'Jouw AI-kansen' : 'Geen AI nodig, voor nu';
  let lead = `Voor ${esc(where)}${esc(plat)}, op basis van de ${all.length} taken die je koos.`;
  if (n && n < 3) lead += ` We vonden ${n === 1 ? 'één kans' : n + ' kansen'} die de moeite waard ${n === 1 ? 'is' : 'zijn'}. Ook dat is een uitkomst: niet elke taak heeft AI nodig.`;

  const advice = pick
    ? `<section class="advice"><span class="route">${route[0]}</span><h3>Begin hier: ${pick.t.a}</h3><p>${esc(whyPick(S, pick, opps[0]))}</p><p><b>Eerste stap:</b> ${esc(firstStep(S, pick))}</p><p>${route[1]}</p></section>`
    : `<section class="advice"><h3>Op dit moment raden we geen AI-assistent aan</h3><p>Je taken zijn te wisselend, kosten te weinig tijd, of de kennis zit nog in je hoofd. Leg eerst vast hoe je werkt en doe de scan over een paar maanden opnieuw.</p></section>`;

  const others = rest.length
    ? `<section class="others"><h3>Je andere taken</h3>${rest
        .map((r) => `<div class="cr"><div class="ct"><span>${r.t.l}</span><span>${r.s}</span></div><div class="bar mut"><i style="width:${r.s}%"></i></div><p>${restReason(S, r)}</p></div>`)
        .join('')}</section>`
    : '';

  const demoNote = S.demo ? '<p class="hint demo">Voorbeeldresultaat met verzonnen antwoorden van een fictieve woonwinkel.</p>' : '';

  return (
    head(S, title, lead) +
    demoNote +
    opps.map((r, i) => opportunityCard(S, r, i)).join('') +
    advice +
    cta() +
    others +
    method +
    `<div class="nav"><button class="btn ghost" type="button" data-act="edit">Antwoorden aanpassen</button><button class="btn ghost" type="button" data-act="reset">Nieuwe scan</button><button class="btn" type="button" data-act="copy">Kopieer resultaat</button></div>
    <textarea id="cf" readonly hidden aria-label="Resultaat als tekst"></textarea>`
  );
};

export const VIEWS = { intro, context, taken, freq: depth('freq'), tijd: depth('tijd'), herh: depth('herh'), kennis: depth('kennis'), grenzen, voorbeeld, result };

/* Wat ontbreekt er nog op deze stap? Lege tekst betekent: klaar. */
export function missing(S) {
  const s = S.step;
  if (s === 'context') {
    const m = CONTEXT.filter((c) => !S.ctx[c.k]).length;
    return m ? `Nog ${m} ${m === 1 ? 'vraag' : 'vragen'} te gaan.` : '';
  }
  if (s === 'taken') {
    const n = S.tasks.length;
    return n < 3 ? `Kies nog ${3 - n} ${3 - n === 1 ? 'taak' : 'taken'}.` : '';
  }
  if (VERDIEPING.some((d) => d.k === s)) {
    const m = S.tasks.filter((id) => !S.ans[s][id]).length;
    return m ? `Nog ${m} ${m === 1 ? 'taak' : 'taken'} zonder antwoord.` : '';
  }
  if (s === 'grenzen') {
    const m = (S.auto ? 0 : 1) + (S.erv ? 0 : 1);
    return m ? `Nog ${m} ${m === 1 ? 'vraag' : 'vragen'} te gaan.` : '';
  }
  return '';
}

/* Houdt alleen waarden die echt in de vragen voorkomen (bijv. na een oude opgeslagen scan). */
export function sanitize(S) {
  const ok = (opts, v) => opts.some((o) => o[0] === v);
  for (const c of CONTEXT) if (S.ctx[c.k] && !ok(c.o, S.ctx[c.k])) delete S.ctx[c.k];
  S.tasks = (Array.isArray(S.tasks) ? S.tasks : []).filter((id) => TAKEN.some((t) => t.id === id)).slice(0, 5);
  for (const d of VERDIEPING) {
    const a = S.ans[d.k] && typeof S.ans[d.k] === 'object' ? S.ans[d.k] : {};
    S.ans[d.k] = Object.fromEntries(Object.entries(a).filter(([id, v]) => S.tasks.includes(id) && ok(d.o, v)));
  }
  for (const g of GRENZEN) if (S[g.k] && !ok(g.o, S[g.k])) S[g.k] = '';
  if (!STEPS.includes(S.step)) S.step = 'intro';
  return S;
}
