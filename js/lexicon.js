// The only place Bollese words live. To add words: add a row here, then list its id in course.js.
// id must never change once published: saved progress is keyed on it.
// Markers are part of the word. "Nah" and "%Nah" are different words.
const S = (title, rows) => rows.map(([id, form, en, note]) => ({ id, form, en: [].concat(en), note, section: title }));

export const LEXICON = [
  ...S('Greetings and social', [
    ['hello', 'Gam-', 'Hello'], ['goodbye', 'Gam+', 'Goodbye'], ['yes', 'Yah', 'Yes'], ['no', 'Nah', 'No'],
    ['thanks', 'Tim', 'Thanks'], ['welcome', 'Wam', 'Welcome'], ['sorry', 'Suh', 'Sorry'],
  ]),
  ...S('Pronouns and possessives', [
    ['me', 'Bah-', ['Me', 'I'], 'Refers to oneself as a bug.'], ['you', 'Bah+', 'You', 'Refers to someone as a bug.'],
    ['my', 'Pah-', 'My'], ['your', 'Pah+', 'Your'],
  ]),
  ...S('People and creatures', [
    ['person', 'Pah', ['Person', 'People']], ['bug', 'Bah', 'Bug', 'The bug species.'], ['centipede', 'Puk', 'Centipede'],
    ['wallworm', 'Wuk', 'Wallworm'], ['robot', 'Rah', 'Robot'], ['friend', 'Fim', 'Friend'],
    ['enemy', 'Eok', 'Enemy'], ['family', 'Fam', 'Family'],
  ]),
  ...S('Occupations and roles', [
    ['worker', '%Bah', 'Worker'], ['warrior', '%Wah', 'Warrior'], ['scout', '%Sah', 'Scout'], ['nurse', '%Nah', 'Nurse'],
    ['manager', '%Mah', 'Manager'], ['overseer', '%Oah', 'Overseer'], ['core-keeper', '%Cah', 'Core Keeper'],
  ]),
  ...S('Objects and materials', [['spear', 'Sak', 'Spear'], ['scrap', 'Rak', 'Scrap']]),
  ...S('Food', [['food', 'Fih', 'Food']]),
  ...S('Places', [['location', 'Lih', 'Location']]),
  ...S('Actions and movement', [
    ['look', 'Lah', 'Look'], ['stay', 'Sah-', 'Stay'], ['go', 'Sah+', 'Go'], ['give', 'Gih-', 'Give'], ['take', 'Gih+', 'Take'],
    ['help', 'Hah', 'Help'], ['follow', 'Fah', 'Follow'], ['trade', 'Tah', 'Trade'], ['dance', 'Dim', 'Dance'],
    ['throw', 'Tak', 'Throw'], ['gather', 'Gah', 'Gather'], ['do', 'Dah-', 'Do'], ['do-not', 'Dah+', 'Do not'],
  ]),
  ...S('Communication', [
    ['say', 'Seh', 'Say'], ['speak', 'Seh^', 'Speak', 'Seh with the present marker.'],
    ['spoke', 'Seh<', 'Spoke', 'Seh with the past marker.'], ['listen', 'Leh', 'Listen'],
  ]),
  ...S('Social actions', [
    ['praise', 'Gim', 'Praise'], ['love', 'Lam', 'Love'], ['insult', 'Gok', 'Insult'],
    ['swear', 'Hok', 'Swear'], ['hate', 'Hak', 'Hate'], ['kill', 'Kak', 'Kill'],
  ]),
  ...S('Describing words', [
    ['good', 'Gem', 'Good'], ['best', 'Bim', 'Best'], ['bad', 'Bok', 'Bad'], ['worst', 'Wok', 'Worst'],
    ['dark', 'Duh', 'Dark'], ['quiet', 'Seh-', 'Quiet'], ['loud', 'Seh+', 'Loud'],
  ]),
  ...S('States', [['full', 'Fih-', 'Full'], ['hungry', 'Fih+', 'Hungry']]),
  ...S('Directions', [['here', 'Lih-', 'Here'], ['there', 'Lih+', 'There'], ['outside', 'Oah+', 'Outside'], ['inside', 'Oah-', 'Inside']]),
  ...S('Amounts', [['bulk', 'Beh', 'Bulk'], ['many', 'Mah', 'Many']]),
  ...S('Sounds', [
    ['laughing', 'Chi', 'Laughing', 'Repeat it for longer laughter: ChiChi, ChiChiChi.'], ['pain', 'Ghi', 'Pain', 'Can be repeated.'],
    ['happy-noise', 'Mhi', 'Happy noise', 'Can be repeated.'], ['sad-noise', 'Whi', 'Sad noise', 'Can be repeated.'],
  ]),
];

export const MARKERS = [
  { id: 'm-present', form: '^', en: ['Present action'], note: 'Goes after a word.' },
  { id: 'm-past', form: '<', en: ['Past'], note: 'Goes after a word.' },
  { id: 'm-future', form: '>', en: ['Future'], note: 'Goes after a word.' },
  { id: 'm-agent', form: '@', en: ['One who does it (-er)'], note: 'Goes after a word.' },
  { id: 'm-task', form: '%', en: ['Task or job'], note: 'Goes before a word.' },
].map((m) => ({ ...m, section: 'Markers', marker: true }));

// Built from the lexicon's own marker rules, not listed in it. Practice only.
export const DERIVED = [
  ['d-kill-fut', 'Kak>', 'Will kill'], ['d-gather-past', 'Gah<', 'Gathered'], ['d-throw-past', 'Tak<', 'Threw'],
  ['d-dance-pres', 'Dim^', 'Dancing'], ['d-follow-pres', 'Fah^', 'Following'], ['d-help-fut', 'Hah>', 'Will help'],
  ['d-kill-ag', 'Kak@', 'Killer'], ['d-trade-ag', 'Tah@', 'Trader'], ['d-gather-ag', 'Gah@', 'Gatherer'], ['d-dance-ag', 'Dim@', 'Dancer'],
].map(([id, form, en]) => ({ id, form, en: [en], section: 'Built words', derived: true }));

// Word order follows the in-game poster: thing + description, or doer + action + target.
// The three poster lines are canon. The rest are practice lines on the same two patterns.
export const SENTENCES = [
  { id: 's-poster-1', form: ['Bah', 'Bim'], en: 'The bug is best.', poster: true },
  { id: 's-poster-2', form: ['Rak', 'Wok'], en: 'Scrap is worst.', poster: true },
  { id: 's-poster-3', form: ['Bah', 'Kak>', 'Rak'], en: 'The bug will kill scrap.', poster: true },
  { id: 's-food-good', form: ['Fih', 'Gem'], en: 'The food is good.' },
  { id: 's-enemy-bad', form: ['Eok', 'Bok'], en: 'The enemy is bad.' },
  { id: 's-loc-dark', form: ['Lih', 'Duh'], en: 'The location is dark.' },
  { id: 's-robot-loud', form: ['Rah', 'Seh+'], en: 'The robot is loud.' },
  { id: 's-robot-gather', form: ['Rah', 'Gah<', 'Rak'], en: 'The robot gathered scrap.' },
  { id: 's-friend-help', form: ['Fim', 'Hah>', 'Rah'], en: 'The friend will help the robot.' },
  { id: 's-enemy-throw', form: ['Eok', 'Tak<', 'Sak'], en: 'The enemy threw a spear.' },
  { id: 's-puk-follow', form: ['Puk', 'Fah^', 'Bah'], en: 'The centipede is following the bug.' },
];

export const ALL = new Map([...LEXICON, ...MARKERS, ...DERIVED].map((w) => [w.id, w]));
