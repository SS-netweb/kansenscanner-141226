import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-600.css';
import './styles/main.css';

import { CONFIG } from './config.js';
import { blank, load, save, clear } from './state.js';
import { demoState } from './data/demo.js';
import { visibleTasks, computeResult, resultText } from './scoring.js';
import { STEPS, PHASE, VIEWS, missing, sanitize } from './views.js';
import { findPII, list } from './util.js';

const $ = (s) => document.querySelector(s);
const app = $('#app');
let S = sanitize(load(STEPS));

function updateNav() {
  const next = $('#next');
  if (!next) return;
  const m = missing(S);
  next.disabled = !!m;
  const hint = $('#hint');
  if (hint) hint.textContent = m;
}

function limitTasks() {
  const n = S.tasks.length;
  app.querySelectorAll('input[name=task]').forEach((b) => {
    b.disabled = !b.checked && n >= 5;
  });
  const c = $('#cnt');
  if (c) c.textContent = n >= 5 ? '5 gekozen, dat is het maximum.' : `${n} gekozen, kies er 3 tot 5.`;
}

function checkPII() {
  const w = $('#warn');
  if (!w) return;
  const found = findPII(S.vb);
  w.hidden = !found.length;
  w.textContent = found.length ? `Je voorbeeld bevat mogelijk ${list(found)}. Haal persoonsgegevens weg voordat je het met een AI-tool deelt.` : '';
}

function markSteps() {
  const p = PHASE[S.step];
  [...$('#steps').children].forEach((li, i) => {
    li.className = i === p ? 'on' : i < p ? 'done' : '';
    if (i === p) li.setAttribute('aria-current', 'step');
    else li.removeAttribute('aria-current');
  });
}

function render(move) {
  app.innerHTML = VIEWS[S.step](S);
  markSteps();
  if (S.step === 'taken') limitTasks();
  if (S.step === 'voorbeeld') checkPII();
  updateNav();
  save(S);
  if (move) {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    app.scrollIntoView?.({ block: 'start', behavior: still ? 'auto' : 'smooth' });
    $('#h')?.focus({ preventScroll: true });
  }
}

function go(step) {
  if (!step) return;
  S.step = step;
  if (step === 'taken') S.tasks = S.tasks.filter((id) => visibleTasks(S).some((t) => t.id === id));
  render(true);
}

async function copyResult(button) {
  const text = resultText(S, computeResult(S));
  try {
    await navigator.clipboard.writeText(text);
    button.textContent = 'Gekopieerd';
  } catch {
    const area = $('#cf');
    area.hidden = false;
    area.value = text;
    area.focus();
    area.select();
    button.textContent = 'Selecteer en kopieer de tekst hieronder';
  }
}

app.addEventListener('change', (e) => {
  const t = e.target;
  const n = t.name || '';
  if (n.startsWith('ctx-')) S.ctx[n.slice(4)] = t.value;
  else if (n === 'task') {
    S.tasks = [...app.querySelectorAll('input[name=task]:checked')].map((x) => x.value);
    limitTasks();
  } else if (n.startsWith('d-')) {
    const [, k, id] = n.split('-');
    S.ans[k][id] = t.value;
  } else if (n === 'auto' || n === 'erv') S[n] = t.value;
  else return;
  S.demo = false;
  updateNav();
  save(S);
});

app.addEventListener('input', (e) => {
  if (e.target.id === 'vb') {
    S.vb = e.target.value;
    checkPII();
  }
});

app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  const i = STEPS.indexOf(S.step);
  if (act === 'start') go('context');
  else if (act === 'demo') {
    S = demoState(blank);
    render(true);
  } else if (act === 'back') go(STEPS[i - 1]);
  else if (act === 'next') {
    if (!missing(S)) go(STEPS[i + 1]);
  } else if (act === 'edit') {
    S.demo = false;
    go('context');
  } else if (act === 'reset') {
    clear();
    S = blank();
    go('intro');
  } else if (act === 'copy') copyResult(b);
});

$('#versie').textContent = CONFIG.versie;
render(false);
