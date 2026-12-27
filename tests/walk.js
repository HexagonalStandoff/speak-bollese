// Browser check: import('/tests/walk.js').then(m => m.walk()) plays every lesson through the real UI.
import { ALL, SENTENCES, words } from '../js/lexicon.js';
import { LESSONS } from '../js/course.js';
import { TALKS } from '../js/talks.js';
import { check, label } from '../js/engine.js';
const tick = (n = 0) => new Promise((r) => setTimeout(r, n));
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
export async function walk(ids = LESSONS.map((l) => l.id), wrongEvery = 7) {
  const kinds = {}, trouble = new Set(); let n = 0;
  for (const id of ids) {
    location.hash = `#/lesson/${id}`; await tick(30);
    for (let g = 0; g < 160 && $('.panel'); g++) {
      const title = $('.panel h1').textContent, big = $('.panel .big')?.textContent, act = $('.verdict .btn');
      const q = title.match(/"(.+)"/)?.[1], wrong = ++n % wrongEvery === 0;
      const kind = title.replace(/".+"/, '_'); kinds[kind] = (kinds[kind] || 0) + 1;
      if (/\[object|undefined|NaN/.test($('.panel').textContent)) trouble.add(`raw text: ${id} ${title}`);
      if (document.documentElement.scrollWidth > innerWidth) trouble.add(`wide: ${id} ${kind}`);
      $$('.panel button, .verdict button, .lesson-bar a').forEach((b) => { const r = b.getBoundingClientRect(); if (r.height < 44 || r.width < 36) trouble.add(`small: ${kind} ${b.className} ${r.width | 0}x${r.height | 0}`); if (b.scrollWidth > b.clientWidth + 1) trouble.add(`clipped: ${b.textContent}`); });
      const at = $('.panel').dataset.step, talk = at && TALKS[at.split(':')[0]].turns[at.split(':')[1]];
      if (talk) {
        if ($('#answer')) { $('#answer').value = wrong ? 'zzz' : talk.ok[0]; $('#answer').dispatchEvent(new Event('input')); }
        else if ($('.bank')) (wrong ? [$$('.bank .tile').find((t) => !words(talk.ok[0]).includes(t.dataset.v)).dataset.v] : words(talk.ok[0])).forEach((f) => $$('.bank .tile').find((t) => t.dataset.v === f).click());
        else $$('.opt').find((o) => (o.dataset.v === talk.ok[0]) !== wrong).click();
      } else if ($('#answer')) {
        const w = [...ALL.values()].find((x) => label(x) === q); $('#answer').value = wrong ? 'zzz' : w ? w.form.toLowerCase() : 'chichichi'; $('#answer').dispatchEvent(new Event('input'));
      } else if ($('.pairs')) {
        for (const b of $$('.pairs [data-side="0"]')) { if (wrong) { b.click(); $(`.pairs [data-side="1"]:enabled:not([data-id="${b.dataset.id}"])`)?.click(); if (b.getAttribute('aria-pressed') === 'true') b.click(); } b.click(); $(`.pairs [data-side="1"][data-id="${b.dataset.id}"]`).click(); }
      } else if ($('.bank')) {
        const s = SENTENCES.find((x) => x.en === q); (wrong ? s.form.slice(1) : n % 2 ? [...s.form].reverse() : s.form).forEach((f) => $$('.bank .tile').find((t) => t.dataset.v === f).click());
      } else if ($('.opts')) {
        const good = (v) => {
          if (title === 'How is this line said?') return ALL.get(v).form === big.at(-1);
          if (title === 'Which word fits?') { const m = $('.rule').textContent.match(/vowel is (.+)\. The last letter is (.+)\./), f = ALL.get(v).form.replace(/[^a-z]/gi, '').toUpperCase(), k = (c, kind) => label([...ALL.values()].find((x) => x.kind === kind && x.form === c)).toLowerCase(); return k(f.at(-2), 'vowel') === m[1] && k(f.at(-1), 'ending') === m[2]; } const w = ALL.get(v), s = SENTENCES.find((x) => x.id === v); return s ? s.line === big : w ? (big ? w.form === big : label(w) === q) : check({ type: 'lever', word: [...ALL.values()].find((x) => label(x) === q).id }, v); };
        $$('.opt').find((o) => good(o.dataset.v) !== wrong).click();
      }
      if (act.disabled) { trouble.add(`stuck: ${id} ${title}`); break; }
      act.click(); await tick();
      if ($('.panel') && $('.say strong')) {
        const said = $('.say strong').textContent; if (!$('.pairs') && (said === 'Correct.') === wrong) trouble.add(`judged badly: ${id} ${title} ${said}`);
        act.click(); await tick();
      }
    }
    if (!$('.finish .quote')) trouble.add(`never finished: ${id}`);
  }
  return { lessons: ids.length, steps: n, kinds, trouble: [...trouble] };
}
