/*
 * Scoring en advies. Alles hier is puur: dezelfde antwoorden geven altijd
 * dezelfde uitkomst, zodat het te testen en uit te leggen is.
 *
 * Kansscore = 50% impact + 50% geschiktheid - risicocorrectie
 *   impact       = (45% hoe vaak + 55% hoeveel tijd) x schaal (bestellingen of producten)
 *   geschiktheid = catalogus-fit x (60% herhaalbaarheid + 40% vastgelegde kennis)
 */
import { TAKEN } from './data/catalogus.js';
import { CONTEXT, VERDIEPING, ROUTES } from './data/vragen.js';
import { cap, list } from './util.js';

export const MIN_SCORE = 45;
export const RISK = { laag: 0, midden: 0.06, hoog: 0.12 };
const SCALE = { s: 0.85, m: 1, l: 1.1, xl: 1.2 };

export const taskById = (id) => TAKEN.find((t) => t.id === id);
export const visibleTasks = (S) => TAKEN.filter((t) => !(t.id === 'inwerken' && S.ctx.team === 'solo'));
export const option = (k, v) => VERDIEPING.find((d) => d.k === k).o.find((o) => o[0] === v);
export const isAnswered = (S, t) => VERDIEPING.every((d) => S.ans[d.k][t.id]);

export function scoreTask(S, t) {
  const a = S.ans;
  const f = option('freq', a.freq[t.id]);
  const ti = option('tijd', a.tijd[t.id]);
  const h = option('herh', a.herh[t.id]);
  const k = option('kennis', a.kennis[t.id]);

  const scale = t.sc ? SCALE[S.ctx[t.sc]] || 1 : 1;
  const impact = Math.min(1, (0.45 * f[2] + 0.55 * ti[2]) * scale);
  const knowledge = t.inv ? 1.4 - k[2] : k[2];
  const fit = t.fit * (0.6 * h[2] + 0.4 * knowledge);

  let penalty = RISK[t.risk];
  if (S.auto === 'z' && t.cf) penalty += 0.08;
  if (S.auto === 'c') penalty -= 0.03;
  penalty = Math.max(0, penalty);

  const s = Math.round(100 * Math.max(0, 0.5 * impact + 0.5 * fit - penalty));
  const sbFirst = !t.inv && a.kennis[t.id] === 'h' && impact >= 0.55;

  const vb = (S.vb || '').toLowerCase();
  const vbMatch = !!vb.trim() && t.kw.some((w) => vb.includes(w));

  let c = 0;
  if (a.herh[t.id] === 'a') c += 2;
  else if (a.herh[t.id] === 'v') c += 1;
  if (t.inv) {
    if (a.kennis[t.id] !== 'p') c += 1;
  } else if (a.kennis[t.id] === 'p') c += 2;
  else if (a.kennis[t.id] === 'd') c += 1;
  if (a.freq[t.id] === 'd' || a.freq[t.id] === 'w') c += 1;
  if (vbMatch) c += 1;
  const conf = c >= 4 ? 'hoog' : c >= 2 ? 'middel' : 'laag';

  return { t, s, impact, fit, sbFirst, conf, vbMatch, ev: [f[3], ti[3], h[3], k[3]] };
}

export function advise(S, opps) {
  if (!opps.length) return null;
  const top = opps[0];
  let pick = opps.find((r) => r.t.risk !== 'hoog' && !r.sbFirst) || top;
  if (S.erv === 'n') {
    const low = opps.find((r) => r.t.risk === 'laag' && !r.sbFirst && r.s >= top.s - 15);
    if (low) pick = low;
  }
  return pick;
}

export function whyPick(S, pick, top) {
  if (pick === top) {
    if (pick.t.risk === 'laag') return 'Dit is je hoogste kansscore, met een laag risico. Een goede eerste assistent.';
    return (
      'Dit is je hoogste kansscore. ' +
      (S.auto === 'c'
        ? 'Het risico blijft beheersbaar, omdat jij elk concept controleert.'
        : 'Begin wel met concepten die jij controleert, tot je weet hoe betrouwbaar de assistent is.')
    );
  }
  if (top.sbFirst) return `Je hoogste kans, de ${top.t.a.toLowerCase()}, vraagt eerst dat je kennis vastlegt. Met deze kans kun je meteen beginnen.`;
  return 'Niet de hoogste score, maar wel de veiligste start. Zo leer je hoe AI in jouw webshop werkt, voordat je risicovoller werk uit handen geeft.';
}

export function firstStep(S, pick) {
  const pre = pick.sbFirst ? 'Leg eerst je kennis vast: schrijf de antwoorden en regels op die nu alleen in je hoofd zitten. ' : '';
  if (S.erv === 'e') return pre + 'Leg je bestaande assistent naast deze taak. Test hem met tien echte voorbeelden en noteer waar hij misgaat. Dat wordt je verbeterlijst.';
  if (S.erv === 'n') return pre + `Verzamel ${pick.t.nodig}. Daarna bouw je de assistent stap voor stap, met uitleg bij elke keuze.`;
  return pre + `Verzamel ${pick.t.nodig}. De builder maakt daarmee een eerste versie. Test die met tien echte voorbeelden voordat je hem dagelijks gebruikt.`;
}

export function notes(S, r) {
  const t = r.t;
  const n = [];
  if (t.pd) n.push('Er komen klantgegevens langs. Gebruik een AI-tool met een verwerkersovereenkomst (AVG), of haal namen, adressen en ordernummers eerst weg.');
  if (S.auto === 'z' && t.cf) n.push('Je wilt dat AI zelf verstuurt. Begin toch met concepten tot je weet hoe betrouwbaar hij is.');
  if (t.cl && (S.ctx.cat === 'beauty' || S.ctx.cat === 'voeding')) n.push('Let op productclaims, zoals gezondheids- of werkingsclaims. AI formuleert die soms te stellig.');
  if (t.rn) n.push(t.rn);
  if (r.sbFirst) n.push('De kennis zit nu in je hoofd. Zonder vastgelegde kennis gaat de assistent gokken.');
  return n.length ? n : ['Geen bijzondere risico’s gevonden.'];
}

export function unknowns(S, r) {
  const t = r.t;
  const u = [];
  if (!t.inv && S.ans.kennis[t.id] !== 'p') u.push('hoe volledig je kennis nu is vastgelegd');
  if (t.cf) u.push('hoe je klanten reageren op antwoorden die met AI zijn gemaakt');
  u.push(`welke koppelingen ${S.ctx.plat && S.ctx.plat !== 'ander' ? S.ctx.plat : 'je platform'} hiervoor biedt`);
  u.push('hoe goed je huidige teksten en documenten zijn');
  return u.slice(0, 2);
}

export function restReason(S, r) {
  const a = S.ans;
  const id = r.t.id;
  if (r.s >= MIN_SCORE) return 'Ook een kans, maar lager dan je top 3. Bewaar hem voor later.';
  if (r.impact < 0.35) return 'Kost te weinig tijd of komt te weinig voor. Hier is geen AI nodig.';
  if (a.herh[id] === 'x') return 'Het werk is elke keer anders. Dat is lastig vast te leggen voor AI.';
  if (a.kennis[id] === 'h' && !r.t.inv) return 'De kennis zit in je hoofd. Leg die eerst vast, daarna kan dit een kans worden.';
  return 'Lage score door de combinatie van risico en geschiktheid.';
}

export function computeResult(S) {
  const vis = visibleTasks(S);
  const all = S.tasks
    .map(taskById)
    .filter((t) => t && vis.includes(t) && isAnswered(S, t))
    .map((t) => scoreTask(S, t))
    .sort((a, b) => b.s - a.s);
  const opps = all.filter((r) => r.s >= MIN_SCORE).slice(0, 3);
  const rest = all.filter((r) => !opps.includes(r));
  const pick = advise(S, opps);
  const route = ROUTES[S.erv] || ROUTES.a;
  const cat = CONTEXT[0].o.find((o) => o[0] === S.ctx.cat);
  const where = !cat || S.ctx.cat === 'anders' ? 'jouw webshop' : `een webshop in ${cat[1].toLowerCase()}`;
  const plat = S.ctx.plat && S.ctx.plat !== 'ander' ? ` op ${S.ctx.plat}` : '';
  return { all, opps, rest, pick, route, where, plat };
}

/* Het resultaat als platte tekst, voor de knop Kopieer resultaat. */
export function resultText(S, res) {
  const { opps, rest, pick, route, where, plat } = res;
  const L = ['AI Kansenscanner, resultaat', `${cap(where)}${plat}`, ''];
  opps.forEach((r, i) =>
    L.push(
      `Kans ${i + 1}: ${r.t.a} (${r.t.l.toLowerCase()})`,
      `Score ${r.s} van 100, zekerheid ${r.conf}`,
      `Waarom: je gaf aan: ${r.ev.join(', ')}.`,
      `Wat AI doet: ${r.t.doet}`,
      `Wat jij doet: ${r.t.jij}`,
      `Let op: ${notes(S, r).join(' ')}`,
      `Nog onbekend: ${list(unknowns(S, r))}.`,
      '',
    ),
  );
  if (pick) L.push(`Advies: begin met de ${pick.t.a}. ${whyPick(S, pick, opps[0])}`, `Eerste stap: ${firstStep(S, pick)}`, route[1]);
  else L.push('Advies: op dit moment geen AI-assistent.');
  rest.forEach((r) => L.push(`Overig: ${r.t.l}, score ${r.s}. ${restReason(S, r)}`));
  return L.join('\n');
}
