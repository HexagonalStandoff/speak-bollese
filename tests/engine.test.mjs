import test from 'node:test';
import assert from 'node:assert/strict';
import { LEXICON, MARKERS, SENTENCES, ALL, words } from '../js/lexicon.js';
import { LESSONS, UNITS } from '../js/course.js';
import { buildLesson, buildReview, check, label, shape } from '../js/engine.js';
import { TALKS } from '../js/talks.js';
import * as store from '../js/store.js';

test('lexicon is complete and unambiguous', () => {
  assert.equal(LEXICON.length, 74); assert.equal(MARKERS.length, 18);
  assert.equal(new Set(LEXICON.map((w) => w.form)).size, 74);
  assert.equal(new Set(LEXICON.map(label)).size, 74);
});
test('every word is taught exactly once', () => {
  const taught = LESSONS.flatMap((l) => l.words);
  assert.equal(new Set(taught).size, taught.length);
  assert.deepEqual([...taught].sort(), [...LEXICON, ...MARKERS].map((w) => w.id).sort());
});
const SUFFIX = { '^': 'm-present', '<': 'm-past', '>': 'm-future', '@': 'm-agent' };
/** Which forms can the learner read, given the lessons done so far? */
function reader(lessons) {
  const ids = new Set(lessons.flatMap((x) => x.words)), forms = new Set([...ids].map((id) => ALL.get(id).form));
  return (f) => {
    const sound = f.match(/^(Chi|Ghi|Mhi|Whi)\1+$/)?.[1], tense = f.match(/^(\w+[-+]?)([\^<>@])$/);
    return forms.has(f) || forms.has(sound) || (tense && ids.has(SUFFIX[tense[2]]) && forms.has(tense[1])) || (f[0] === '%' && ids.has('m-task') && forms.has(f.slice(1)));
  };
}
test('sentences only use words already taught, and never repeat', () => {
  LESSONS.forEach((l, i) => { const ok = reader(LESSONS.slice(0, i + 1)); (l.sentences || []).forEach((s) => SENTENCES.find((x) => x.id === s).form.forEach((f) => assert.ok(ok(f), `${l.id}: ${f}`))); });
  assert.equal(new Set(SENTENCES.map((s) => [...s.form].sort().join())).size, SENTENCES.length);
  assert.equal(new Set(SENTENCES.map((s) => s.en)).size, SENTENCES.length);
});
test('each group quiz covers every word of its group', () => {
  UNITS.forEach((u) => {
    const q = u.lessons.find((l) => l.quiz); if (!q) return assert.equal(u.title, 'The poster');
    const used = q.sentences.flatMap((s) => SENTENCES.find((x) => x.id === s).form), has = (f) => used.includes(f) || used.some((g) => g.replace(/[\^<>@]$/, '') === f);
    u.lessons.flatMap((l) => l.words).map((w) => ALL.get(w)).filter((w) => !w.marker && w.section !== 'Sounds').forEach((w) => assert.ok(has(w.form), `${q.id}: ${w.form}`));
  });
});
test('conversations only use words already taught', () => {
  assert.deepEqual(LESSONS.filter((l) => l.talk).map((l) => l.id).sort(), Object.keys(TALKS).sort());
  LESSONS.forEach((l, i) => {
    if (!l.talk) return; const ok = reader(LESSONS.slice(0, i));
    TALKS[l.id].turns.forEach((t) => { assert.ok(t.goal && (t.mode !== 'pick' || t.no.length === 2)); [t.says, ...t.ok, ...(t.no || [])].flatMap(words).forEach((f) => assert.ok(ok(f), `${l.id}: ${f}`)); });
  });
});
test('words obey the spelling rules', () => LEXICON.forEach((w) => { const t = shape(w); if (t) assert.ok(!['OM', 'IK'].includes(t.vowel + t.end), w.form); }));
function valid(s) {
  if (s.type === 'talk') {
    const t = TALKS[s.talk].turns[s.turn];
    t.ok.forEach((o) => { assert.ok(check(s, o)); assert.ok(check(s, words(o).reverse())); assert.ok(check(s, o.toLowerCase().replace(/[.,!?]/g, ''))); });
    if (s.options) { assert.equal(new Set(s.options).size, 3); assert.equal(s.options.filter((o) => check(s, o)).length, 1); }
    if (s.tiles) { assert.equal(new Set(s.tiles).size, s.tiles.length); assert.ok(s.tiles.length > words(t.ok[0]).length); words(t.ok[0]).forEach((f) => assert.ok(s.tiles.includes(f))); }
    return;
  }
  if (['intro', 'poster', 'rule', 'setup', 'end'].includes(s.type)) return;
  if (s.type === 'feel' || s.type === 'mood') { assert.equal(s.options.length, s.type === 'feel' ? 4 : 3); return assert.equal(s.options.filter((o) => check(s, o)).length, 1); }
  if (s.type === 'lever') {
    assert.ok(s.options.length >= 2, s.word);
    assert.equal(new Set(s.options).size, s.options.length);
    assert.equal(s.options.filter((o) => check(s, o)).length, 1);
    if (['say', 'speak'].includes(s.word)) assert.ok(!(s.options.includes('Seh') && s.options.includes('Seh^')));
  }
  if (['meaning', 'word'].includes(s.type)) {
    const n = s.options.length; assert.ok(n === 4 || (n === 3 && ALL.get(s.word).marker));
    assert.equal(s.options.filter((o) => check(s, o)).length, 1);
    assert.equal(new Set(s.options.map((o) => label(ALL.get(o)))).size, n);
    assert.equal(new Set(s.options.map((o) => ALL.get(o).form)).size, n);
    assert.ok(!(s.options.includes('say') && s.options.includes('speak')));
  }
  if (s.type === 'type') { const f = ALL.get(s.word).form; assert.ok(check(s, f.toLowerCase())); assert.ok(!check(s, f + '+') ); }
  if (s.type === 'build') { const x = SENTENCES.find((q) => q.id === s.sentence); assert.ok(check(s, x.form)); x.form.forEach((f) => assert.ok(s.tiles.includes(f))); assert.equal(new Set(s.tiles).size, s.tiles.length); }
  if (s.type === 'read') { assert.equal(new Set(s.options).size, 3); assert.equal(s.options.filter((o) => check(s, o)).length, 1); }
}
test('200 random builds of every lesson and review are fair', () => {
  for (let n = 0; n < 200; n++) {
    LESSONS.forEach((l) => buildLesson(l.id).forEach(valid));
    const ids = [...ALL.keys()]; buildReview(ids, ids, Math.random, LESSONS.map((l) => l.id)).forEach(valid); buildReview(['hello'], ['hello']).forEach(valid);
  }
});
test('markers are strict, repetition works', () => {
  const t = { type: 'type', word: 'nurse' };
  assert.ok(check(t, ' %nah ')); assert.ok(!check(t, 'nah'));
  assert.ok(check({ type: 'type', word: 'hello' }, 'Gam\u2212'));
  assert.ok(check({ type: 'repeat' }, 'ChiChiChiChi')); assert.ok(!check({ type: 'repeat' }, 'ChiChi'));
});
test('saves survive junk, decay and streaks', () => {
  for (const j of [null, '', 'x', '[]', '{"words":{"a":3},"done":[1],"days":null}']) assert.deepEqual(store.parse(j), store.fresh());
  const s = store.fresh(), t = new Date(2026, 11, 22, 23, 0).getTime();
  store.mark(s, 'hello', true, t);
  assert.deepEqual(store.rusting(s, t + 1), []); assert.deepEqual(store.rusting(s, t + 864e5), ['hello']);
  store.clockIn(s, t); store.clockIn(s, t + 2 * 36e5); assert.equal(s.days.run, 2);
  assert.equal(store.run(s, t + 5 * 864e5), 0);
  assert.deepEqual(store.parse(JSON.stringify(s)), s);
});
