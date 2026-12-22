// Everything on *.github.io/<repo> shares one localStorage, hence the long key.
const KEY = 'bollese-learner:save';
const DAY = 864e5;
const GAPS = [0, 1, 2, 4, 8, 16, 32]; // days before a word rusts, by strength
export const VERSION = 1;

const plain = (o) => o && typeof o === 'object' && !Array.isArray(o);
export const fresh = () => ({ v: VERSION, done: {}, words: {}, days: { last: '', run: 0 }, settings: { crawl: null } });

export function parse(raw) {
  const base = fresh();
  try {
    const d = JSON.parse(raw);
    if (!plain(d)) return base;
    if (plain(d.done)) for (const [k, t] of Object.entries(d.done)) if (Number.isFinite(t)) base.done[k] = t;
    if (plain(d.words)) for (const [k, w] of Object.entries(d.words))
      if (plain(w) && Number.isFinite(w.s) && Number.isFinite(w.t)) base.words[k] = { s: Math.min(6, Math.max(0, Math.round(w.s))), t: w.t };
    if (plain(d.days) && typeof d.days.last === 'string' && Number.isFinite(d.days.run)) base.days = { last: d.days.last, run: d.days.run };
    if (plain(d.settings) && typeof d.settings.crawl === 'boolean') base.settings.crawl = d.settings.crawl;
  } catch { /* unreadable save: start clean */ }
  return base;
}

export const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayBefore = (t) => { const d = new Date(t); d.setDate(d.getDate() - 1); return dayKey(d); };

export function mark(save, id, right, now = Date.now()) {
  const w = save.words[id] || { s: 0, t: now };
  save.words[id] = { s: right ? Math.min(6, w.s + 1) : Math.max(0, w.s - 2), t: now };
}
export const rusting = (save, now = Date.now()) =>
  Object.entries(save.words).filter(([, w]) => now - w.t >= GAPS[w.s] * DAY).map(([id]) => id);
export function clockIn(save, now = Date.now()) {
  const today = dayKey(now);
  if (save.days.last === today) return;
  save.days = { run: save.days.last === dayBefore(now) ? save.days.run + 1 : 1, last: today };
}
export const run = (save, now = Date.now()) => ([dayKey(now), dayBefore(now)].includes(save.days.last) ? save.days.run : 0);

export let works = true;
export function load() { try { return parse(localStorage.getItem(KEY)); } catch { works = false; return fresh(); } }
export function write(save) { try { localStorage.setItem(KEY, JSON.stringify(save)); works = true; } catch { works = false; } }
export const isSaveKey = (k) => k === KEY || k === null;
