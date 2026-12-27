import { LEXICON, MARKERS, SENTENCES, ALL } from './lexicon.js';
import { UNITS, LESSONS } from './course.js';
import { buildLesson, buildReview, check, label, shape } from './engine.js';
import { TALKS } from './talks.js';
import * as store from './store.js';
import { setCrawl, clearCrawl, crawls } from './centipede.js';

const app = document.getElementById('app'), foot = document.getElementById('foot');
let save = store.load();
let onKey = null, guard = null; // set by the running lesson

function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style') for (const [p, x] of Object.entries(v)) el.style.setProperty(p, x);
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(Infinity).filter((x) => x != null && x !== false));
  return el;
}
function bolle(cls, title) {
  const t = document.createElement('template');
  t.innerHTML = `<svg class="bolle ${cls}" viewBox="-20 -10 770 1020" ${title ? 'role="img"' : 'aria-hidden="true"'}><use href="#bolle"/></svg>`;
  const s = t.content.firstChild; if (title) s.setAttribute('aria-label', title);
  return s;
}
const frag = (...kids) => { const f = new DocumentFragment(); f.append(...kids); return f; };
const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const word = (form, cls = '') => h('span', { class: `bol ${cls}`, translate: 'no' }, form);
/** Markers are easy to miss by ear, so they get names for screen readers. */
const NAMES = { '-': ' minus', '+': ' plus', '^': ' present mark', '<': ' past mark', '>': ' future mark', '@': ' agent mark', '%': 'percent ' };
const SOLO = { '.': 'full stop', '!': 'exclamation mark', '?': 'question mark' };
const spoken = (f) => SOLO[f] || f.replace(/[-+^<>@%]/g, (m) => NAMES[m]);

function hatch({ open = false, eyes = false, turn = 0, extra } = {}) {
  return h('span', { class: `hatch${open ? ' open' : ''}`, 'aria-hidden': 'true', style: { '--turn': `${turn}deg` } },
    h('span', { class: 'bore' }, eyes && h('span', { class: 'peek' }, h('i'), h('i')), extra),
    h('span', { class: 'door' }, h('span', { class: 'wheel' })));
}

function ask(text, yes, no) {
  const d = document.getElementById('ask');
  document.getElementById('ask-text').textContent = text;
  const y = document.getElementById('ask-yes'), n = document.getElementById('ask-no');
  y.textContent = yes; n.textContent = no;
  return new Promise((ok) => {
    y.onclick = () => d.close('yes'); n.onclick = () => d.close('no');
    d.oncancel = () => { d.returnValue = 'no'; };
    d.onclose = () => ok(d.returnValue === 'yes');
    d.returnValue = 'no'; d.showModal(); n.focus();
  });
}

/* ---------- lessons map ---------- */
const unlocked = (id) => { const i = LESSONS.findIndex((l) => l.id === id); return i === 0 || !!save.done[id] || !!save.done[LESSONS[i - 1]?.id]; };
const nextLesson = () => LESSONS.find((l) => !save.done[l.id]);
const complete = () => LESSONS.every((l) => save.done[l.id]);
const learned = () => LEXICON.filter((w) => save.words[w.id]).length;
const rusty = () => store.rusting(save).filter((id) => ALL.has(id));

function home() {
  const next = nextLesson(), started = Object.keys(save.done).length > 0, rust = rusty(), days = store.run(save);
  const hero = h('section', { class: 'hero' },
    h('div', { class: 'scene', 'aria-hidden': 'true' }, h('div', { class: 'stage' }, h('img', { src: 'assets/scene.webp', alt: '', width: 1920, height: 1080 }), bolle('perched'))),
    h('div', { class: 'hero-text' },
      h('h1', {}, started ? 'Welcome back below' : 'Learn to speak Bollese'),
      h('p', {}, started
        ? `You know ${learned()} of ${LEXICON.length} words.${days > 1 ? ` ${days} days running.` : ''}`
        : 'The language of the Bolle, from Deep Void Megastructure Showcase. Open one hatch at a time and learn a few words behind each.'),
      h('div', { class: 'row' },
        next ? h('a', { class: 'btn', href: `#/lesson/${next.id}` }, started ? `Continue: ${next.title}` : 'Open the first hatch')
          : h('a', { class: 'btn', href: '#/review' }, 'Practise your words'),
        !next && h('a', { class: 'btn iron', href: '#/lexicon' }, 'Read the lexicon'))));

  const upkeep = started && h('section', { class: 'upkeep plate' },
    h('div', {}, h('h2', {}, rust.length ? `${count(rust.length, 'word')} rusting` : 'Nothing is rusting'),
      h('p', {}, rust.length ? 'Words rust when you leave them alone. Practise to clean them up.' : 'Every word you know is in good condition. Come back tomorrow, or practise anyway.')),
    h('a', { class: rust.length ? 'btn' : 'btn iron', href: '#/review' }, 'Practise'));

  const shaft = h('div', { class: 'shaft' }, h('div', { class: 'gear g1', 'aria-hidden': 'true' }), h('div', { class: 'gear g2', 'aria-hidden': 'true' }),
    UNITS.map((u) => h('section', { class: 'unit' },
      h('div', { class: 'unit-head' }, h('h2', {}, u.title), h('p', {}, u.blurb)),
      h('ol', { class: 'hatches' }, u.lessons.map((l) => {
        const done = !!save.done[l.id], can = unlocked(l.id), cur = l === next;
        const body = [cur && h('span', { class: 'lamp', 'aria-hidden': 'true' }), hatch({ open: done, eyes: done }),
          h('span', { class: 'tag' }, h('b', {}, l.title), h('span', {}, done ? 'Open. Go again' : cur ? 'Start here' : can ? 'Unlocked' : 'Locked'))];
        return h('li', { class: done ? 'done' : cur ? 'cur' : 'shut' },
          can ? h('a', { class: 'node', href: `#/lesson/${l.id}` }, body) : h('div', { class: 'node' }, body));
      })))),
    h('section', { class: 'unit sealed' },
      h('div', { class: 'unit-head' }, h('h2', {}, 'Rusted shut'), h('p', {}, 'Bollese is still growing. New words will open more hatches down here.')),
      h('div', { class: 'web-wrap' }, hatch(), web())));
  app.replaceChildren(hero, h('div', { class: 'wall' }, notice(), upkeep || '', shaft));
}
const notice = () => (store.works ? '' : h('p', { class: 'note' }, 'This browser is blocking storage, so your progress will be lost when you close the page.'));

function web() {
  const c = [70, 60], n = 9, spokes = [];
  for (let i = 0; i < n; i++) { const a = .02 + i * .19, r = 300 + (i * 53) % 90; spokes.push([Math.cos(a), Math.sin(a), r]); }
  let d = spokes.map(([x, y, r]) => `M${c}L${c[0] + x * r} ${c[1] + y * r}`).join('');
  for (let k = 1; k < 8; k++) for (let i = 1; i < n; i++) {
    if ((i * 7 + k * 3) % 8 === 0) continue;
    const p = (j) => { const [x, y, r] = spokes[j]; const q = r * k / 8.6; return [c[0] + x * q, c[1] + y * q]; };
    const a = p(i - 1), b = p(i), m = [(a[0] + b[0]) / 2 * .955 + c[0] * .045, (a[1] + b[1]) / 2 * .955 + c[1] * .045];
    d += `M${a}Q${m} ${b}`;
  }
  const t = document.createElement('template');
  t.innerHTML = `<svg class="web" viewBox="0 0 460 460" aria-hidden="true"><path d="${d}"/></svg>`;
  return t.content.firstChild;
}

/* ---------- lexicon ---------- */
function lexicon() {
  if (!complete()) {
    const open = LESSONS.filter((l) => save.done[l.id]).length, next = nextLesson();
    return stop('The lexicon is locked', `It opens when every hatch does. You have opened ${open} of ${LESSONS.length}.`, h('a', { class: 'btn', href: unlocked(next.id) ? `#/lesson/${next.id}` : '#/' }, open ? `Continue: ${next.title}` : 'Open the first hatch'));
  }
  const rust = new Set(rusty());
  const row = (w) => h('li', { class: 'entry' }, word(w.form), h('div', {}, h('span', { class: 'en' }, label(w)), w.note && h('span', { class: 'sub' }, w.note)),
    save.words[w.id] && h('span', { class: `cond${rust.has(w.id) ? ' rust' : ''}` }, rust.has(w.id) ? 'Rusting' : 'Learned'));
  const list = h('div', { class: 'lex plate' }), tally = h('p', { class: 'sub', 'aria-live': 'polite' });
  const all = [...LEXICON, ...MARKERS], heads = [...new Set(all.map((w) => w.section))];
  const input = h('input', { id: 'find', type: 'search', autocomplete: 'off', autocapitalize: 'none', spellcheck: 'false', oninput: draw });
  function draw() {
    const q = input.value.trim().toLowerCase();
    const hit = all.filter((w) => !q || w.form.toLowerCase().includes(q) || w.en.some((e) => e.toLowerCase().includes(q)));
    tally.textContent = q ? count(hit.length, 'match', 'matches') : `${LEXICON.length} words, plus marks, vowels and endings`;
    list.replaceChildren(...(hit.length ? heads.map((s) => { const ws = hit.filter((w) => w.section === s); return ws.length ? h('section', {}, h('h2', {}, s), h('ul', {}, ws.map(row))) : ''; })
      : [h('div', { class: 'empty' }, h('p', {}, `No word matches "${input.value.trim()}".`), h('p', { class: 'sub' }, 'Search in English or Bollese. Markers count, so "nah" finds both Nah and %Nah.'), h('button', { class: 'btn iron', onclick: () => { input.value = ''; draw(); input.focus(); } }, 'Show every word'))]));
  }
  draw();
  const ex = (f, e) => h('li', {}, word(f), h('span', {}, e));
  app.replaceChildren(h('div', { class: 'wall page' }, notice(),
    h('div', { class: 'lex-top' }, h('div', {}, h('h1', {}, 'Lexicon'), h('p', {}, 'Every known Bollese word. The marks are part of the spelling: Nah means no, %Nah is a nurse.')),
      h('div', { class: 'field' }, h('label', { for: 'find' }, 'Find a word'), input, tally)),
    list,
    h('section', { class: 'rules plate' }, h('h2', {}, 'How words are built'),
      h('div', { class: 'rule-grid' },
        h('div', {}, h('h3', {}, 'Time goes last'), h('ul', {}, ex('Kak^', 'killing'), ex('Kak<', 'killed'), ex('Kak>', 'will kill'), ex('Sah+>', 'will go'))),
        h('div', {}, h('h3', {}, 'Doers and tasks'), h('ul', {}, ex('Kak@', 'killer'), ex('%Tak', 'throwing task'), ex('%Tak Sak', 'the task of throwing the spear'))),
        h('div', {}, h('h3', {}, 'Tone is in the word'), h('ul', {}, ex('Fim', 'relaxed and friendly'), ex('Gok', 'angry and mean'))),
        h('div', {}, h('h3', {}, 'Order is free'), h('ul', {}, ex('Bah+ Fim.', 'you are a friend'), ex('Fim Bah+.', 'you are a friend')))))));
}

/* ---------- lessons ---------- */
function run(steps, { title, after }) {
  const total = steps.length, queue = [...steps], seen = new Set(), missed = new Set();
  let done = 0, slips = 0;
  const bar = h('div', { class: 'gauge', role: 'progressbar', 'aria-label': 'Lesson progress', 'aria-valuemin': 0, 'aria-valuemax': total }, h('i'));
  const door = hatch(), panel = h('div', { class: 'panel plate' }), say = h('div', { class: 'say', 'aria-live': 'polite' }), act = h('button', { class: 'btn' });
  app.replaceChildren(h('div', { class: 'wall lesson' },
    h('div', { class: 'lesson-bar' }, h('a', { class: 'btn iron small', href: '#/' }, 'Leave'), bar),
    h('div', { class: 'lesson-body' }, h('div', { class: 'side', 'aria-hidden': 'true' }, door, h('p', {}, title)),
      h('div', { class: 'work' }, panel, h('div', { class: 'verdict' }, say, act)))));
  guard = () => (done > 1 ? ask('Leave now? What you did in this lesson will not be saved.', 'Leave', 'Keep going') : Promise.resolve(true));

  function next() {
    const p = done / total;
    bar.firstChild.style.transform = `scaleX(${p})`; bar.setAttribute('aria-valuenow', done);
    door.style.setProperty('--turn', `${p * 540}deg`);
    if (!queue.length) { guard = null; onKey = null; return after({ seen: [...seen], missed, slips }); }
    const step = queue.shift(); let answer = null, settled = false;
    say.replaceChildren(); say.parentNode.className = 'verdict';
    const w = step.word && ALL.get(step.word), line = step.sentence && SENTENCES.find((s) => s.id === step.sentence);
    const chat = step.talk && TALKS[step.talk], turn = step.type === 'talk' && chat.turns[step.turn];
    const noun = w && ({ mark: 'mark', mood: 'mark', vowel: 'middle vowel', ending: 'last letter' }[w.kind] || 'word');
    const passive = ['intro', 'poster', 'rule', 'setup', 'end'].includes(step.type);
    const set = (a) => { answer = a; act.disabled = a == null || a === '' || (Array.isArray(a) && !a.length); };
    act.textContent = step.type === 'setup' ? 'Start talking' : passive ? 'Continue' : 'Check'; act.disabled = !passive;

    const settle = (right, text, sub) => {
      settled = true; done += right ? 1 : 0;
      if (w) { seen.add(w.id); if (!right) missed.add(w.id); }
      if (!right) { slips++; if (turn) queue.unshift({ ...step, again: true }); else queue.push(step); }
      say.replaceChildren(h('strong', {}, right ? 'Correct.' : 'Not quite.'), ' ', text || '', sub ? h('span', { class: 'sub' }, sub) : '');
      say.parentNode.className = `verdict ${right ? 'right' : 'wrong'}`;
      act.textContent = 'Continue'; act.disabled = false;
      panel.querySelectorAll('button, input').forEach((b) => { b.disabled = true; });
      act.focus();
    };
    const submit = () => {
      if (act.disabled) return;
      if (passive) { if (w) seen.add(w.id); done++; return next(); }
      if (settled) return next();
      const right = check(step, answer);
      panel.querySelectorAll('.opt').forEach((o) => { if (check(step, o.dataset.v)) o.classList.add('is-right'); else if (o.dataset.v === answer) o.classList.add('is-wrong'); });
      const later = right ? '' : 'It will come up again before the end.';
      if (step.type === 'mood') settle(right, `That mark means ${label(w).toLowerCase()}.`, later);
      else if (step.type === 'feel') settle(right, frag(word(ALL.get(step.options.find((o) => check(step, o))).form), ` has ${step.vowel} in the middle and ${step.end} at the end.`), later);
      else if (w && step.type !== 'repeat') settle(right, frag(word(w.form), ` is "${label(w)}".`), later);
      else if (turn) settle(right, frag(word(turn.ok[0]), ` ${turn.means}`), right ? '' : 'Try that line again.');
      else if (line) settle(right, frag(word(line.line), ` ${line.en}`), later);
      else settle(right, right ? 'As long as you like.' : 'Repeat Chi at least three times, like ChiChiChi.');
    };
    act.onclick = submit;

    const head = (t) => h('h1', { tabindex: -1 }, t);
    const opts = (list, show, cls = '') => {
      const box = h('div', { class: `opts ${cls}`, role: 'group' }, list.map((v, i) => {
        const b = h('button', { class: 'opt', 'aria-pressed': 'false', onclick: () => { box.querySelectorAll('.opt').forEach((o) => o.setAttribute('aria-pressed', o === b)); set(v); } }, h('kbd', { 'aria-hidden': 'true' }, i + 1), show(v));
        b.dataset.v = v; return b;
      }));
      return box;
    };
    const big = (f) => h('p', { class: 'big' }, h('span', { class: 'bol', translate: 'no', role: 'text', 'aria-label': spoken(f) }, f));
    const bubbles = (t) => [h('li', {}, word(t.says), h('span', { class: 'sub' }, t.en)), h('li', { class: 'you' }, word(t.ok[0]), h('span', { class: 'sub' }, `You: ${t.means}`))];
    const writer = (markers) => {
        const input = h('input', { id: 'answer', type: 'text', autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', oninput: () => set(input.value.trim()) });
        const put = (m) => { const a = input.selectionStart ?? input.value.length, b = input.selectionEnd ?? a; input.setRangeText(m, a, b, 'end'); set(input.value.trim()); input.focus(); };
        return [h('div', { class: 'field' }, h('label', { for: 'answer' }, 'Your answer'), input),
          markers && h('div', { class: 'keys', role: 'group', 'aria-label': 'Marker keys' }, ['-', '+', '^', '<', '>', '@', '%'].map((m) => h('button', { class: 'key bol', type: 'button', 'aria-label': spoken(m).trim(), onclick: () => put(m) }, m)))];
    };
    const builder = () => {
        const tray = h('div', { class: 'tray', 'aria-label': 'Your line', role: 'group' }), bank = h('div', { class: 'bank', role: 'group', 'aria-label': 'Words to use' });
        const sync = () => set([...tray.children].map((b) => b.dataset.v));
        step.tiles.forEach((f) => { const b = h('button', { class: 'tile', onclick: () => { (b.parentNode === bank ? tray : bank).append(b); sync(); b.focus(); } }, word(f)); b.dataset.v = f; bank.append(b); });
        return [tray, bank];
    };
    let view;
    switch (step.type) {
      case 'intro': view = [head(`New ${noun}`), big(w.form), h('p', { class: 'means' }, label(w)), w.note && h('p', { class: 'sub' }, w.note)]; break;
      case 'meaning': view = [head(noun === 'word' ? 'What does this mean?' : `What does this ${noun} mean?`), big(w.form), opts(step.options, (v) => label(ALL.get(v)))]; break;
      case 'word': view = [head(noun !== 'word' ? `Which ${noun} means "${label(w)}"?` : `How do you say "${label(w)}"?`), opts(step.options, (v) => word(ALL.get(v).form), 'words')]; break;
      case 'lever': view = [head(`Which one is "${label(w)}"?`), h('p', { class: 'sub' }, 'Same sound. The mark decides.'), opts(step.options, (v) => word(v), 'words')]; break;
      case 'read': view = [head('What does this line say?'), big(line.line), opts(step.options, (v) => SENTENCES.find((s) => s.id === v).en, 'long')]; break;
      case 'type': case 'repeat':
        view = [head(step.type === 'type' ? `Write "${label(w)}" in Bollese` : 'Laugh for longer'), step.type === 'repeat' && h('p', { class: 'sub' }, 'Chi is laughing and ChiChi is extended laughter. Write one longer than that.'),
          ...writer(step.type === 'type')];
        break;
      case 'build':
        view = [head(`Say: "${line.en}"`), h('p', { class: 'sub' }, 'Any order works.'), ...builder()];
        break;
      case 'pairs': {
        let pick = null, left = step.words.length;
        const cell = (id, side) => { const b = h('button', { class: 'opt', 'aria-pressed': 'false', onclick: () => tap(b) }, side ? label(ALL.get(id)) : word(ALL.get(id).form)); b.dataset.id = id; b.dataset.side = side; return b; };
        const tap = (b) => {
          if (settled) return;
          if (!pick || pick.dataset.side === b.dataset.side) { pick?.setAttribute('aria-pressed', 'false'); pick = pick === b ? null : b; pick?.setAttribute('aria-pressed', 'true'); return; }
          const a = pick; pick = null; a.setAttribute('aria-pressed', 'false');
          if (a.dataset.id === b.dataset.id) {
            [a, b].forEach((x) => { x.disabled = true; x.classList.add('is-right'); }); seen.add(a.dataset.id); left--;
            say.textContent = ''; if (!left) settle(true, 'All matched.');
          } else {
            slips++; const form = a.dataset.side === '0' ? a : b; missed.add(form.dataset.id); seen.add(form.dataset.id);
            [a, b].forEach((x) => { x.classList.remove('jolt'); void x.offsetWidth; x.classList.add('jolt'); });
            say.textContent = 'Those two do not match.';
          }
        };
        const flip = [...step.words].sort((a, b) => label(ALL.get(a)).localeCompare(label(ALL.get(b))));
        view = [head('Match each word to its meaning'), h('div', { class: 'pairs' }, h('div', {}, step.words.map((i) => cell(i, 0))), h('div', {}, flip.map((i) => cell(i, 1))))];
        break;
      }
      case 'rule': view = [head(step.title), h('p', { class: 'means rule' }, step.text), h('ul', { class: 'show' }, step.show.map(([f, e]) => h('li', {}, word(f), h('span', {}, e))))]; break;
      case 'mood': view = [head('How is this line said?'), big(step.line), opts(step.options, (v) => label(ALL.get(v)))]; break;
      case 'feel': {
        const mean = (f, kind) => label([...ALL.values()].find((m) => m.kind === kind && m.form === f)).toLowerCase();
        view = [head('Which word fits?'), h('p', { class: 'means rule' }, `The middle vowel is ${mean(step.vowel, 'vowel')}. The last letter is ${mean(step.end, 'ending')}.`), opts(step.options, (v) => word(ALL.get(v).form), 'words')];
        break;
      }
      case 'setup': view = [h('div', { class: 'meet' }, bolle('speaker'), h('div', {}, head(title.replace('Talk: ', '')), h('p', { class: 'means rule' }, chat.setup), h('p', { class: 'sub' }, 'It speaks first. You are told what to say, and you say it in Bollese.')))]; break;
      case 'end': view = [head('What you both said'), h('ol', { class: 'script' }, chat.turns.map((t) => bubbles(t)))]; break;
      case 'talk': {
        const meaning = h('span', { class: 'sub', hidden: !step.again }, turn.en);
        const hint = !step.again && h('button', { class: 'link', onclick: () => { meaning.hidden = false; hint.remove(); panel.querySelector('h1').focus(); } }, 'What did it say?');
        view = [h('div', { class: 'talk' },
          step.turn > 0 && h('ol', { class: 'script', 'aria-label': 'Just said' }, bubbles(chat.turns[step.turn - 1])),
          turn.scene && h('p', { class: 'sub' }, turn.scene),
          h('div', { class: 'speaks' }, bolle('speaker'), h('div', {}, h('p', { class: 'bol', translate: 'no', 'aria-label': `The Bolle says: ${spoken(turn.says)}`, role: 'text' }, turn.says), meaning, hint))),
          head(turn.goal),
          ...(step.mode === 'pick' ? [opts(step.options, (v) => word(v), 'long replies')] : step.mode === 'build' ? builder() : writer(true))];
        break;
      }
      case 'poster': view = [head('The poster'), h('div', { class: 'poster', role: 'img', 'aria-label': 'A hooded Bolle in front of a white light. Text: Bah. Bim. Rak. Wok. Bah. Kak future mark. Rak.' }, h('div', { class: 'moon' }), bolle('big-bolle'), h('p', { class: 'bol' }, 'BAH. BIM.', h('br'), 'RAK. WOK.', h('br'), 'BAH. KAK>. RAK.')), h('p', { class: 'sub' }, 'You already know every word on it. By the end of this lesson you will have read all three lines.')];
    }
    panel.replaceChildren(...view.filter(Boolean)); panel.dataset.step = turn ? `${step.talk}:${step.turn}` : '';
    panel.classList.remove('drop'); void panel.offsetWidth; panel.classList.add('drop');
    const field = panel.querySelector('#answer');
    if (field && matchMedia('(pointer: fine)').matches) field.focus(); else panel.querySelector('h1').focus({ preventScroll: true });
    scrollTo(0, 0);

    onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.getElementById('ask').open) return;
      if (e.key === 'Enter' && !e.target.closest('a') && !(e.target.matches('.opt, .tile, .key') && act.disabled)) { e.preventDefault(); if (!e.repeat) submit(); return; }
      if (!settled && /^[1-9]$/.test(e.key) && !e.target.matches('input')) panel.querySelectorAll('.opts .opt')[e.key - 1]?.click();
    };
  }
  next();
}

function finish(L, { seen, missed, slips }) {
  save = store.load(); const before = learned();
  seen.forEach((id) => store.mark(save, id, !missed.has(id)));
  if (L) save.done[L.id] = Date.now();
  store.clockIn(save); store.write(save);
  const added = learned() - before, next = nextLesson(), perfect = !slips;
  const door = hatch({ turn: 540, extra: bolle('inside') });
  app.replaceChildren(h('div', { class: 'wall finish' }, door,
    h('div', { class: 'finish-text' },
      h('h1', { tabindex: -1 }, L ? 'The hatch is open' : 'Rust cleared'),
      h('p', { class: 'quote' }, word(perfect ? 'Bim.' : 'Gem.'), h('span', {}, perfect ? 'Best. You made no mistakes.' : `Good. ${count(slips, 'mistake')}, all put right.`)),
      L && !next && h('p', {}, 'Every hatch is open. The lexicon is unlocked.'),
      h('p', {}, added ? `${count(added, 'new word')}. You know ${learned()} of ${LEXICON.length}.` : `You know ${learned()} of ${LEXICON.length} words.`), notice(),
      h('div', { class: 'row' }, L && next && unlocked(next.id) && h('a', { class: 'btn', href: `#/lesson/${next.id}` }, `Next: ${next.title}`), L && !next && h('a', { class: 'btn', href: '#/lexicon' }, 'Read the lexicon'), h('a', { class: L ? 'btn iron' : 'btn', href: '#/' }, 'Back to the hatches')))));
  app.querySelector('h1').focus({ preventScroll: true }); scrollTo(0, 0);
  setTimeout(() => door.classList.add('open'), 350);
}

function lesson(id) {
  const L = LESSONS.find((l) => l.id === id);
  if (!L || !unlocked(id)) return stop(L ? 'That hatch is still locked' : 'No hatch by that name', L ? 'Open the ones above it first.' : 'It may have been moved.');
  // Words added to a lesson after this player finished it are introduced before the group's quiz.
  const late = L.quiz ? UNITS.find((u) => u.lessons.includes(L)).lessons.flatMap((l) => l.words).filter((w) => !save.words[w]) : [];
  run([...late.map((w) => ({ type: 'intro', word: w })), ...buildLesson(id)], { title: L.title, after: (r) => finish(L, r) });
}
function review() {
  const known = Object.keys(save.words).filter((id) => ALL.has(id));
  if (!known.length) return stop('Nothing to practise yet', 'Open your first hatch and the words you learn will turn up here.');
  const rust = rusty(), ids = rust.length ? rust : known.sort((a, b) => save.words[a].s - save.words[b].s).slice(0, 12);
  run(buildReview(ids, known, Math.random, Object.keys(save.done)), { title: 'Practice', after: (r) => finish(null, r) });
}
const stop = (t, p, go) => app.replaceChildren(h('div', { class: 'wall finish' }, hatch(), h('div', { class: 'finish-text' }, h('h1', { tabindex: -1 }, t), h('p', {}, p), go || h('a', { class: 'btn', href: '#/' }, 'Back to the hatches'))));

/* ---------- shell ---------- */
function footer() {
  foot.replaceChildren(h('p', {}, 'Progress is saved in this browser only.'),
    h('div', { class: 'row' },
      h('button', { class: 'link', 'aria-pressed': String(crawls(save.settings.crawl)), onclick: () => { save = store.load(); save.settings.crawl = !crawls(save.settings.crawl); store.write(save); setCrawl(save.settings.crawl); footer(); foot.querySelector('button').focus(); } }, `Centipedes: ${crawls(save.settings.crawl) ? 'on' : 'off'}`),
      h('button', { class: 'link', onclick: async () => { if (await ask('Erase every word and hatch you have opened? This cannot be undone.', 'Erase progress', 'Keep it')) { const s = save.settings; save = store.fresh(); save.settings = s; store.write(save); route(); } } }, 'Erase progress')));
}
let here = location.hash;
function route() {
  here = location.hash; onKey = null; guard = null; save = store.load(); clearCrawl();
  const [, page, id] = (here || '#/').split('/');
  const busy = page === 'lesson' || page === 'review';
  document.body.classList.toggle('busy', busy);
  document.querySelectorAll('[data-nav]').forEach((a) => a.toggleAttribute('aria-current', a.dataset.nav === (page || 'home')));
  document.title = page === 'lexicon' ? 'Lexicon | Speak Bollese' : 'Speak Bollese';
  if (page === 'lesson') lesson(id); else if (page === 'review') review(); else if (page === 'lexicon') lexicon(); else home();
  footer(); if (!busy) scrollTo(0, 0);
}
let asking = false;
addEventListener('hashchange', async () => {
  if (location.hash === here || asking || location.hash === '#app') return;
  if (guard) {
    const to = location.hash; history.replaceState(null, '', here || '#/'); asking = true;
    const go = await guard(); asking = false;
    if (!go) return; history.replaceState(null, '', to);
  }
  route();
});
document.querySelector('.skip').addEventListener('click', (e) => { e.preventDefault(); app.focus(); });
addEventListener('keydown', (e) => onKey?.(e));
addEventListener('storage', (e) => { if (store.isSaveKey(e.key) && !guard) { save = store.load(); if (!document.body.classList.contains('busy')) route(); } });
route(); setCrawl(save.settings.crawl);
