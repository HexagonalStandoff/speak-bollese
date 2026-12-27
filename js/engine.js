// Pure lesson logic. No DOM in here, so node can test it.
import { LEXICON, DERIVED, MARKERS, SENTENCES, ALL, words as split } from './lexicon.js';
import { LESSONS } from './course.js';
import { TALKS } from './talks.js';

export function shuffle(list, rnd = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const stem = (form) => form.replace(/[-+^<>@%!]/g, '');
export const label = (w) => w.en.join(' / ');
// Case, spaces and punctuation do not matter. Marks on the word always do.
export const clean = (s) => s.normalize('NFKC').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/[\s.,!?]+/g, '').toLowerCase();

// Never offered against each other: the English is too close to tell apart fairly.
const CLOSE = [['say', 'speak'], ['many', 'bulk']];
const tooClose = (a, b) => CLOSE.some((c) => c.includes(a) && c.includes(b));

/** Word order is free, so lines match whenever they hold the same words. */
const bag = (list) => list.map(clean).filter(Boolean).sort().join(' ');
const sameLine = (answer, line) => bag(Array.isArray(answer) ? answer : answer.split(/[\s.,!?]+/)) === bag(split(line)) || (typeof answer === 'string' && clean(answer) === clean(line));

/** Tone of a word from its middle vowel and last letter, or null for sound words. */
export function shape(w) {
  const l = stem(w.form).toUpperCase();
  return /[AEIOU][HKM]$/.test(l) ? { vowel: l.at(-2), end: l.at(-1) } : null;
}

function poolFor(w) { return w.marker ? MARKERS.filter((m) => m.kind === w.kind) : w.derived ? DERIVED : LEXICON; }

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
    const twins = w.derived ? (w.form[0] === '%' ? [st, `${st}^`, `${st}@`, w.form] : ['^', '<', '>', '@'].map((m) => st + m))
      : LEXICON.filter((o) => stem(o.form) === st && (o.id === w.id || !tooClose(o.id, w.id))).map((o) => o.form);
    return { type: 'lever', word: w.id, options: shuffle(twins, rnd) };
  },
  pairs: (ws, rnd) => ({ type: 'pairs', words: shuffle(ws, rnd).slice(0, 4).map((w) => w.id) }),
  build(s, pool, rnd) {
    const others = [...new Set(pool.flatMap((x) => x.form))].filter((f) => !s.form.includes(f));
    return { type: 'build', sentence: s.id, tiles: shuffle([...s.form, ...shuffle(others, rnd).slice(0, 3)], rnd) };
  },
  read(s, pool, rnd) {
    const same = pool.filter((x) => x.id !== s.id && x.form.length === s.form.length);
    const rest = pool.filter((x) => x.id !== s.id && x.form.length !== s.form.length);
    return { type: 'read', sentence: s.id, options: shuffle([s, ...[...shuffle(same, rnd), ...shuffle(rest, rnd)].slice(0, 2)], rnd).map((x) => x.id) };
  },
  mood(s, rnd) {
    const mark = shuffle(['.', '!', '?'], rnd)[0];
    return { type: 'mood', line: s.form.join(' ').replace(/!/g, '') + mark, word: MARKERS.find((m) => m.form === mark).id, options: ['p-serious', 'p-panic', 'p-confused'] };
  },
  // Which word has this tone? Exactly one option fits.
  feel(rnd) {
    const pool = LEXICON.filter((w) => shape(w) && w.id !== 'wait'), w = shuffle(pool, rnd)[0], t = shape(w);
    const off = shuffle(pool.filter((o) => shape(o).vowel !== t.vowel && shape(o).end !== t.end), rnd);
    const near = shuffle(pool.filter((o) => (shape(o).vowel !== t.vowel) !== (shape(o).end !== t.end)), rnd);
    const picked = [];
    for (const o of [...near.slice(0, 2), ...off, ...near]) if (picked.length < 3 && !picked.some((p) => p.form === o.form)) picked.push(o);
    return { type: 'feel', vowel: t.vowel, end: t.end, options: shuffle([w, ...picked], rnd).map((o) => o.id) };
  },
  talk(id, turn, rnd) {
    const all = TALKS[id].turns, t = all[turn], step = { type: 'talk', talk: id, turn, mode: t.mode };
    if (t.mode === 'pick') step.options = shuffle([t.ok[0], ...t.no], rnd);
    if (t.mode === 'build') {
      const need = split(t.ok[0]);
      const spare = [...new Set(all.slice(0, turn + 1).flatMap((x) => [x.says, ...x.ok, ...(x.no || [])]).flatMap(split))].filter((f) => !need.includes(f));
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
    case 'mood': return answer === step.word;
    case 'feel': { const t = shape(ALL.get(answer)); return t.vowel === step.vowel && t.end === step.end; }
    case 'build': return sameLine(answer, SENTENCES.find((s) => s.id === step.sentence).line);
    case 'talk': {
      const t = TALKS[step.talk].turns[step.turn];
      return t.ok.some((o) => sameLine(answer, o)) || (!!t.laugh && /^(chi){2,}$/.test(clean(answer)));
    }
    default: return true;
  }
}

const hasTwin = (w) => w.derived || !w.marker && LEXICON.some((o) => o.id !== w.id && stem(o.form) === stem(w.form) && !tooClose(o.id, w.id));

/** Every sentence the learner can read by the end of this lesson. */
const linesUpTo = (at) => [...new Set(LESSONS.slice(0, at + 1).flatMap((l) => l.sentences || []))].map((id) => SENTENCES.find((s) => s.id === id));

export function buildLesson(id, rnd = Math.random) {
  const L = LESSONS.find((l) => l.id === id), at = LESSONS.indexOf(L);
  if (L.talk) return [{ type: 'setup', talk: id }, ...TALKS[id].turns.map((_, i) => make.talk(id, i, rnd)), { type: 'end', talk: id }];
  const known = new Set(LESSONS.slice(0, at + 1).flatMap((l) => [...l.words, ...(l.built || [])]));
  const words = L.words.map((w) => ALL.get(w));
  const built = shuffle((L.built || []).map((w) => ALL.get(w)), rnd);
  const lines = shuffle((L.sentences || []).map((s) => SENTENCES.find((x) => x.id === s)), rnd), pool = linesUpTo(at);
  const steps = (L.rules || []).map((rule) => ({ type: 'rule', ...rule }));
  if (L.poster) steps.push({ type: 'poster' });
  // Two words at a time: see it, then use it straight away.
  for (let i = 0; i < words.length; i += 2) {
    const duo = words.slice(i, i + 2);
    duo.forEach((w) => steps.push(make.intro(w)));
    shuffle(duo, rnd).forEach((w) => steps.push(make.meaning(w, known, rnd)));
  }
  const drill = built.length ? built : words;
  if (drill.length >= 3) steps.push(make.pairs(drill, rnd));
  if (built.length) built.slice(0, 4).forEach((w, i) => steps.push(i % 2 ? make.lever(w, rnd) : make.meaning(w, known, rnd)));
  shuffle(words, rnd).forEach((w) => steps.push(hasTwin(w) ? make.lever(w, rnd) : make.word(w, known, rnd)));
  if (L.repeat) steps.push(make.repeat());
  shuffle(drill.filter((w) => !w.marker), rnd).slice(0, 4).forEach((w) => steps.push(make.type(w)));
  // Quizzes go back and forth between reading a line and building one. The poster is read first, then built.
  if (L.poster) lines.filter((s) => s.id.startsWith('s-poster')).forEach((s) => steps.push(make.read(s, pool, rnd)));
  lines.forEach((s, i) => steps.push(!L.poster && i % 2 ? make.read(s, pool, rnd) : make.build(s, pool, rnd)));
  if (L.moods) for (let i = 0; i < 3; i++) steps.push(make.mood(SENTENCES.find((s) => s.id === ['q-you-friend', 'q-no-enemy', 'q-hello-friend'][i]), rnd));
  for (let i = 0; i < (L.feels || 0); i++) steps.push(make.feel(rnd));
  return steps;
}

export function buildReview(ids, knownIds, rnd = Math.random, done = []) {
  const known = new Set(knownIds);
  const ws = shuffle(ids.filter((i) => ALL.has(i)).map((i) => ALL.get(i)), rnd).slice(0, 12);
  const steps = [];
  const plain = ws.filter((w) => !w.marker);
  if (plain.length >= 4) steps.push(make.pairs(plain, rnd));
  ws.forEach((w, i) => steps.push(hasTwin(w) && i % 2 ? make.lever(w, rnd) : [make.word, make.type, make.meaning][w.marker ? 0 : i % 3](w, known, rnd)));
  // Finish on two lines from quizzes already passed.
  const pool = [...new Set(LESSONS.filter((l) => l.quiz && done.includes(l.id)).flatMap((l) => l.sentences))].map((id) => SENTENCES.find((s) => s.id === id));
  shuffle(pool, rnd).slice(0, 2).forEach((s, i) => steps.push(i ? make.read(s, pool, rnd) : make.build(s, pool, rnd)));
  return steps;
}
