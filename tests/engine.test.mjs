import test from 'node:test';
import assert from 'node:assert/strict';
import { LEXICON, MARKERS, SENTENCES, ALL } from '../js/lexicon.js';
import { LESSONS } from '../js/course.js';
import { buildLesson, buildReview, check, label } from '../js/engine.js';
import * as store from '../js/store.js';

test('lexicon is complete and unambiguous', () => {
  assert.equal(LEXICON.length, 72); assert.equal(MARKERS.length, 5);
  assert.equal(new Set(LEXICON.map((w) => w.form)).size, 72);
  assert.equal(new Set(LEXICON.map(label)).size, 72);
});
test('every word is taught exactly once', () => {
  const taught = LESSONS.flatMap((l) => l.words);
  assert.equal(new Set(taught).size, taught.length);
  assert.deepEqual([...taught].sort(), [...LEXICON, ...MARKERS].map((w) => w.id).sort());
});
test('sentences only use words already taught', () => {
  LESSONS.forEach((l, i) => {
    const forms = new Set(LESSONS.slice(0, i + 1).flatMap((x) => [...x.words, ...(x.built || [])]).map((id) => ALL.get(id).form));
    (l.sentences || []).forEach((s) => SENTENCES.find((x) => x.id === s).form.forEach((f) => assert.ok(forms.has(f), `${l.id}: ${f}`)));
  });
});
function valid(s) {
  if (s.type === 'intro' || s.type === 'poster') return;
  if (s.type === 'lever') {
    assert.ok(s.options.length >= 2, s.word);
    assert.equal(new Set(s.options).size, s.options.length);
    assert.equal(s.options.filter((o) => check(s, o)).length, 1);
    if (['say', 'speak'].includes(s.word)) assert.ok(!(s.options.includes('Seh') && s.options.includes('Seh^')));
  }
  if (['meaning', 'word'].includes(s.type)) {
    assert.equal(s.options.length, 4);
    assert.equal(s.options.filter((o) => check(s, o)).length, 1);
    assert.equal(new Set(s.options.map((o) => label(ALL.get(o)))).size, 4);
    assert.equal(new Set(s.options.map((o) => ALL.get(o).form)).size, 4);
    assert.ok(!(s.options.includes('say') && s.options.includes('speak')));
  }
  if (s.type === 'type') { const f = ALL.get(s.word).form; assert.ok(check(s, f.toLowerCase())); assert.ok(!check(s, f + '+') ); }
  if (s.type === 'build') { const x = SENTENCES.find((q) => q.id === s.sentence); assert.ok(check(s, x.form)); x.form.forEach((f) => assert.ok(s.tiles.includes(f))); assert.equal(new Set(s.tiles).size, s.tiles.length); }
  if (s.type === 'read') { assert.equal(new Set(s.options).size, 3); assert.equal(s.options.filter((o) => check(s, o)).length, 1); }
}
test('200 random builds of every lesson and review are fair', () => {
  for (let n = 0; n < 200; n++) {
    LESSONS.forEach((l) => buildLesson(l.id).forEach(valid));
    const ids = [...ALL.keys()]; buildReview(ids, ids).forEach(valid); buildReview(['hello'], ['hello']).forEach(valid);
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
