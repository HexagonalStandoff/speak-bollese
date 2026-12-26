// Pure lesson logic. No DOM in here, so node can test it.
import { LEXICON, DERIVED, MARKERS, SENTENCES, ALL } from './lexicon.js';
import { LESSONS } from './course.js';
import { TALKS, words as split } from './talks.js';

export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const stem = (form) => form.replace(/[-+^<>@%]/g, '');
export const label = (w) => w.en.join(' / ');
// Case and stray spaces do not matter. Markers always do.
export const clean = (s) => s.normalize('NFKC').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\s.]+/g, '').toLowerCase();

// Never offered against each other: the English is too close to tell apart fairly.
const CLOSE = [['say', 'speak'], ['many', 'bulk']];
const tooClose = (a, b) => CLOSE.some((c) => c.includes(a) && c.includes(b));

function poolFor(w) { return w.marker ? MARKERS : w.derived ? DERIVED : LEXICON; }

export function options(w, known, rnd, n = 4) {
  const ok = (o) => o.id !== w.id && o.form !== w.form && label(o) !== label(w) && !tooClose(o.id, w.id);
  const pool = poolFor(w).filter(ok);
  const twins = shuffle(pool.filter((o) => stem(o.form) === stem(w.form)), rnd).slice(0, 2);
  const seen = shuffle(pool.filter((o) => known.has(o.id)), rnd);
  const picked = [];
  for (const o of [...twins, ...seen, ...shuffle(pool, rnd)]) {
    if (picked.length === n - 1) break;
    if (!picked.some((p) => p.id === o.id || tooClose(p.id, o.id))) picked.push(o);
  }
  return shuffle([w, ...picked], rnd);
}

export const make = {
  intro: (w) => ({ type: 'intro', word: w.id }),
  meaning: (w, known, rnd) => ({ type: 'meaning', word: w.id, options: options(w, known, rnd).map((o) => o.id) }),
  word: (w, known, rnd) => ({ type: 'word', word: w.id, options: options(w, known, rnd).map((o) => o.id) }),
  type: (w) => ({ type: 'type', word: w.id }),
  // Options are spellings, not ids: a built word is tested against every marker its stem can take.
  lever(w, rnd) {
    const st = stem(w.form);
    const twins = w.derived ? ['^', '<', '>', '@'].map((m) => st + m)
      : LEXICON.filter((o) => stem(o.form) === st && (o.id === w.id || !tooClose(o.id, w.id))).map((o) => o.form);
    return { type: 'lever', word: w.id, options: shuffle(twins, rnd) };
  },
  pairs: (ws, rnd) => ({ type: 'pairs', words: shuffle(ws, rnd).slice(0, 4).map((w) => w.id) }),
  build(s, rnd) {
    const others = [...new Set(SENTENCES.flatMap((x) => x.form))].filter((f) => !s.form.includes(f));
    return { type: 'build', sentence: s.id, tiles: shuffle([...s.form, ...shuffle(others, rnd).slice(0, 3)], rnd) };
  },
  read(s, rnd) {
    const same = SENTENCES.filter((x) => x.id !== s.id && x.form.length === s.form.length);
    const rest = SENTENCES.filter((x) => x.id !== s.id && x.form.length !== s.form.length);
    return { type: 'read', sentence: s.id, options: shuffle([s, ...[...shuffle(same, rnd), ...shuffle(rest, rnd)].slice(0, 2)], rnd).map((x) => x.id) };
  },
  talk(id, turn, rnd) {
    const t = TALKS[id][turn], step = { type: 'talk', talk: id, turn, mode: t.mode };
    if (t.mode === 'pick') step.options = shuffle([t.ok[0], ...t.no], rnd);
    if (t.mode === 'build') {
      const need = split(t.ok[0]);
      const spare = [...new Set(TALKS[id].slice(0, turn + 1).flatMap((x) => [x.says, ...x.ok, ...(x.no || [])]).flatMap(split))].filter((f) => !need.includes(f));
      step.tiles = shuffle([...need, ...shuffle(spare, rnd).slice(0, 4)], rnd);
    }
    return step;
  },
  repeat: () => ({ type: 'repeat', word: 'laughing' }),
};

export function check(step, answer) {
  switch (step.type) {
    case 'meaning': case 'word': return answer === step.word;
    case 'lever': return answer === ALL.get(step.word).form;
    case 'read': return answer === step.sentence;
    case 'type': return clean(answer) === clean(ALL.get(step.word).form);
    case 'repeat': return /^(chi){3,}$/.test(clean(answer));
    case 'build': return answer.join(' ') === SENTENCES.find((s) => s.id === step.sentence).form.join(' ');
    case 'talk': {
      const said = clean(Array.isArray(answer) ? answer.join('.') : answer);
      return TALKS[step.talk][step.turn].ok.some((o) => clean(o) === said);
    }
    default: return true;
  }
}

const hasTwin = (w) => w.derived || !w.marker && LEXICON.some((o) => o.id !== w.id && stem(o.form) === stem(w.form) && !tooClose(o.id, w.id));

export function buildLesson(id, rnd = Math.random) {
  const L = LESSONS.find((l) => l.id === id);
  if (L.talk) return TALKS[id].map((_, i) => make.talk(id, i, rnd));
  const at = LESSONS.indexOf(L);
  const known = new Set(LESSONS.slice(0, at + 1).flatMap((l) => [...l.words, ...(l.built || [])]));
  const words = L.words.map((w) => ALL.get(w));
  const built = shuffle((L.built || []).map((w) => ALL.get(w)), rnd);
  const lines = (L.sentences || []).map((s) => SENTENCES.find((x) => x.id === s));
  const steps = [];
  if (L.poster) steps.push({ type: 'poster' });
  // Two words at a time: see it, then use it straight away.
  for (let i = 0; i < words.length; i += 2) {
    const duo = words.slice(i, i + 2);
    duo.forEach((w) => steps.push(make.intro(w)));
    shuffle(duo, rnd).forEach((w) => steps.push(make.meaning(w, known, rnd)));
  }
  const drill = built.length ? built : words;
  if (drill.length >= 3) steps.push(make.pairs(drill, rnd));
  if (built.length) shuffle(built, rnd).slice(0, 4).forEach((w, i) => steps.push(i % 2 ? make.lever(w, rnd) : make.meaning(w, known, rnd)));
  shuffle(words, rnd).forEach((w) => steps.push(hasTwin(w) ? make.lever(w, rnd) : make.word(w, known, rnd)));
  if (L.repeat) steps.push(make.repeat());
  if (!L.poster) shuffle(drill, rnd).slice(0, 4).forEach((w) => steps.push(make.type(w)));
  lines.forEach((s, i) => { if (L.poster && i < 3) steps.push(make.read(s, rnd)); });
  shuffle(lines, rnd).forEach((s) => steps.push(make.build(s, rnd)));
  return steps;
}

export function buildReview(ids, knownIds, rnd = Math.random, talks = []) {
  const known = new Set(knownIds);
  const ws = shuffle(ids.filter((i) => ALL.has(i)).map((i) => ALL.get(i)), rnd).slice(0, 12);
  const steps = [];
  const plain = ws.filter((w) => !w.marker);
  if (plain.length >= 4) steps.push(make.pairs(plain, rnd));
  ws.forEach((w, i) => steps.push(hasTwin(w) && i % 2 ? make.lever(w, rnd) : [make.word, make.type, make.meaning][w.marker ? 0 : i % 3](w, known, rnd)));
  // Finish on two lines from conversations already had.
  const turns = talks.filter((t) => TALKS[t]).flatMap((t) => TALKS[t].map((_, i) => [t, i]));
  shuffle(turns, rnd).slice(0, 2).forEach(([t, i]) => steps.push(make.talk(t, i, rnd)));
  return steps;
}
