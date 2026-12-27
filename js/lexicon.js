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
    ['wallworm', 'Wuk', 'Wallworm'], ['spider', 'Luk', 'Spider'], ['robot', 'Rah', 'Robot'], ['friend', 'Fim', 'Friend'],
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
  ...S('Special', [['wait', 'Wah!', 'Wait!', 'Only ever said in a panic.']]),
];

// kind decides which markers can stand in for each other as wrong answers.
const M = (kind, section, note, rows) => rows.map(([id, form, en, own]) => ({ id, form, en: [en], note: own || note, section, kind, marker: true }));
export const MARKERS = [
  ...M('mark', 'Marks', 'Goes after a word.', [
    ['m-near', '-', 'Me, my or near'], ['m-far', '+', 'You, your or far'],
    ['m-present', '^', 'Happening now'], ['m-past', '<', 'Past'], ['m-future', '>', 'Future'],
    ['m-agent', '@', 'One who does it (-er)'], ['m-task', '%', 'Task', 'Goes before a word.'],
  ]),
  ...M('mood', 'Punctuation', 'Goes at the end of a line.', [['p-serious', '.', 'Seriousness'], ['p-panic', '!', 'Panic'], ['p-confused', '?', 'Confusion']]),
  ...M('vowel', 'Middle vowels', '', [['v-a', 'A', 'Statement'], ['v-e', 'E', 'Casual'], ['v-i', 'I', 'Relaxed or happy'], ['v-o', 'O', 'Angry'], ['v-u', 'U', 'Worried']]),
  ...M('ending', 'Last letters', '', [['e-h', 'H', 'Normal'], ['e-k', 'K', 'Mean or dangerous'], ['e-m', 'M', 'Nice or friendly']]),
];

// Built with the marks above. Practice only, not lexicon entries.
export const DERIVED = [
  ['d-help-fut', 'Hah>', 'Will help'], ['d-help-pres', 'Hah^', 'Helping'], ['d-dance-pres', 'Dim^', 'Dancing'],
  ['d-gather-past', 'Gah<', 'Gathered'], ['d-throw-past', 'Tak<', 'Threw'], ['d-trade-fut', 'Tah>', 'Will trade'],
  ['d-trade-ag', 'Tah@', 'Trader'], ['d-gather-ag', 'Gah@', 'Gatherer'], ['d-dance-ag', 'Dim@', 'Dancer'], ['d-help-ag', 'Hah@', 'Helper'],
  ['d-throw-task', '%Tak', 'Throwing task'], ['d-gather-task', '%Gah', 'Gathering task'],
].map(([id, form, en]) => ({ id, form, en: [en], section: 'Built words', derived: true }));

/** The words in a line, without its punctuation. "Wah!" keeps its mark: it is part of the word. */
export const words = (line) => line.split(/\s+/).map((w) => w.replace(/[.,?!]+$/, '')).filter(Boolean).map((w) => (w === 'Wah' ? 'Wah!' : w));

// Word order is free. The three poster lines are from the game, the rest are practice lines.
export const SENTENCES = [
  ['s-poster-1', 'Bah. Bim.', 'The bug is the best.'], ['s-poster-2', 'Rak. Wok.', 'Scrap is the worst.'], ['s-poster-3', 'Bah. Kak>. Rak.', 'The bug will kill scrap.'],
  ['q-hello-friend', 'Gam-, Pah- Fim.', 'Hello, my friend.'], ['q-you-friend', 'Bah+ Fim.', 'You are a friend.'], ['q-no-enemy', 'Nah. Bah+ Eok.', 'No. You are an enemy.'],
  ['q-fam-welcome', 'Pah+ Fam Wam.', 'Your family is welcome.'], ['q-yes-person', 'Yah. Bah- Pah.', 'Yes. I am a person.'], ['q-sorry-bye', 'Suh. Gam+.', 'Sorry. Goodbye.'], ['q-thanks-friend', 'Tim, Fim.', 'Thanks, friend.'],
  ['q-no-enemy-panic', 'Nah! Eok!', 'No! An enemy!'], ['q-wait-family', 'Wah! Pah- Fam!', 'Wait! My family!'], ['q-you-friend-what', 'Pah+ Fim?', 'Your friend?'], ['q-me-enemy-what', 'Bah- Eok?', 'I am an enemy?'],
  ['q-friend-helped', 'Fim Hah< Bah-.', 'A friend helped me.'], ['q-i-help', 'Bah- Hah> Bah+.', 'I will help you.'], ['q-fam-dancing', 'Pah- Fam Dim^.', 'My family is dancing.'],
  ['q-dont-throw', 'Dah+ Tak!', 'Do not throw!'], ['q-dont-take', 'Nah. Dah+ Gih+.', 'No. Do not take.'], ['q-give-me', 'Gih- Bah-.', 'Give me.'], ['q-yes-do', 'Yah. Dah-.', 'Yes. Do.'],
  ['q-trading', 'Bah- Tah^.', 'I am trading.'], ['q-gatherer', 'Bah+ Gah@?', 'You are a gatherer?'],
  ['q-bug-hungry', 'Bah Fih+.', 'The bug is hungry.'], ['q-puk-full', 'Puk Fih-.', 'The centipede is full.'], ['s-robot-gather', 'Rah Gah< Rak.', 'The robot gathered scrap.'],
  ['s-enemy-throw', 'Eok Tak< Sak!', 'The enemy threw a spear!'], ['q-many-wuk', 'Mah Wuk!', 'Many wallworms!'], ['q-bulk-food', 'Beh Fih.', 'Bulk food.'], ['q-spider-enemy', 'Luk Eok.', 'The spider is an enemy.'],
  ['q-puk-outside', 'Puk Oah+.', 'The centipede is outside.'], ['q-stay-inside', 'Sah- Oah-.', 'Stay inside.'], ['q-dont-go', 'Dah+ Sah+ Lih+!', 'Do not go there!'],
  ['q-look-robot', 'Lah. Rah Lih-.', 'Look. The robot is here.'], ['q-wuk-follow', 'Wuk Fah^ Bah-!', 'The wallworm is following me!'], ['q-loc-there', 'Lih Lih+.', 'The location is there.'],
  ['q-say-sorry', 'Seh Suh.', 'Say sorry.'], ['q-dont-speak', 'Dah+ Seh^.', 'Do not speak.'], ['q-friend-spoke', 'Pah+ Fim Seh<.', 'Your friend spoke.'], ['q-quiet-listen', 'Seh-. Leh.', 'Quiet. Listen.'], ['q-puk-loud', 'Puk Seh+.', 'The centipede is loud.'],
  ['q-dark-bad', 'Duh Lih Bok.', 'The dark location is bad.'], ['q-food-good', 'Fih Gem.', 'The food is good.'], ['q-you-best', 'Bah+ Bim.', 'You are the best.'], ['q-wuk-worst', 'Wuk Wok.', 'The wallworm is the worst.'],
  ['q-love-you', 'Bah- Lam Bah+.', 'I love you.'], ['q-hate-scrap', 'Bah- Hak Rak.', 'I hate scrap.'], ['q-enemy-insult', 'Eok Gok< Bah-.', 'The enemy insulted me.'],
  ['q-fam-praise', 'Pah- Fam Gim< Bah-.', 'My family praised me.'], ['q-dont-swear', 'Dah+ Hok.', 'Do not swear.'], ['q-kill-spider', 'Bah- Kak> Luk.', 'I will kill the spider.'],
  ['q-i-worker', 'Bah- %Bah.', 'I am a worker.'], ['q-nurse-help', '%Nah Hah> Bah+.', 'The nurse will help you.'], ['q-scout-outside', '%Sah Oah+.', 'The scout is outside.'], ['q-warrior-threw', '%Wah Tak< Sak.', 'The warrior threw a spear.'],
  ['q-manager-here', '%Mah Lih-!', 'The manager is here!'], ['q-overseer-hungry', '%Oah Fih+.', 'The overseer is hungry.'], ['q-follow-keeper', 'Fah %Cah.', 'Follow the core keeper.'], ['q-my-task', 'Pah- %Tak Sak.', 'My task of throwing the spear.'],
].map(([id, line, en]) => ({ id, line, en, form: words(line) }));

export const ALL = new Map([...LEXICON, ...MARKERS, ...DERIVED].map((w) => [w.id, w]));
