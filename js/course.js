// Lessons are keyed by id, so they can be moved or inserted without breaking saves.
//   rules: explanation cards shown first     words/built: lexicon.js ids      quiz: sentence quiz for the group
//   talk: the conversation with the same id in talks.js
const quiz = (id, title, sentences, extra = {}) => ({ id, title: `Quiz: ${title}`, words: [], sentences, quiz: true, ...extra });
const talk = (id, title) => ({ id, title: `Talk: ${title}`, words: [], talk: true });

export const UNITS = [
  { title: 'First contact', blurb: 'Enough to be polite to something with antennae.', lessons: [
    { id: 'hello', title: 'Hello, goodbye', words: ['hello', 'goodbye', 'yes', 'no'], rules: [
      { title: 'Small marks, different words', text: 'These two sound alike. The mark on the end makes them different words, so never leave it off.', show: [['Gam-', 'Hello'], ['Gam+', 'Goodbye']] }] },
    { id: 'me-you', title: 'Me and you', words: ['m-near', 'm-far', 'me', 'you', 'my', 'your'], rules: [
      { title: 'Minus is me, plus is you', text: 'A minus points at me, my, or something near. A plus points at you, your, or something far. A word takes one of them, never two.', show: [['Bah-', 'Me'], ['Bah+', 'You']] }] },
    { id: 'manners', title: 'Manners', words: ['thanks', 'welcome', 'sorry'] },
    { id: 'people', title: 'Friend or enemy', words: ['person', 'friend', 'enemy', 'family'] },
    quiz('quiz-contact', 'first contact', ['q-hello-friend', 'q-you-friend', 'q-no-enemy', 'q-fam-welcome', 'q-yes-person', 'q-sorry-bye', 'q-thanks-friend'], { rules: [
      { title: 'Putting words together', text: 'Bollese has no words for "is", "a" or "the". Say the words that matter and leave out the rest. They can go in any order.', show: [['Bah+ Fim.', 'You are a friend.'], ['Gam- Pah- Fim.', 'Hello, my friend.']] }] }),
    talk('first-words', 'first words'),
  ] },
  { title: 'How Bollese works', blurb: 'The rules behind every word you will meet.', lessons: [
    { id: 'mood', title: 'Ending a line', words: ['p-serious', 'p-panic', 'p-confused', 'wait'], moods: true, rules: [
      { title: 'The last mark is a mood', text: 'The same words can be serious, panicked or confused. The mark at the end of the line tells you which.', show: [['Eok.', 'An enemy. Serious.'], ['Eok!', 'An enemy! Panicked.'], ['Eok?', 'An enemy? Confused.']] }] },
    { id: 'tone', title: 'Middle vowels', words: ['v-a', 'v-e', 'v-i', 'v-o', 'v-u'], rules: [
      { title: 'The middle vowel is the tone', text: 'Each word carries a tone in its middle vowel. If a word starts with a vowel, skip that one. In Eok, the O counts.', show: [['Fim', 'I is relaxed. Friend.'], ['Eok', 'O is angry. Enemy.']] }] },
    { id: 'endings', title: 'Last letters', words: ['e-h', 'e-k', 'e-m'], feels: 3, rules: [
      { title: 'The last letter is a warning', text: 'H is normal, K is mean or dangerous, M is nice or friendly. No word joins O with M, or I with K.', show: [['Fam', 'M is friendly. Family.'], ['Eok', 'K is dangerous. Enemy.']] }] },
    quiz('quiz-marks', 'marks and moods', ['q-no-enemy-panic', 'q-wait-family', 'q-you-friend-what', 'q-me-enemy-what'], { moods: true, feels: 2 }),
  ] },
  { title: 'Actions', blurb: 'What you do, when you do it, and who does it.', lessons: [
    { id: 'doing', title: 'Do and do not', words: ['help', 'dance', 'do', 'do-not'] },
    { id: 'hands', title: 'Give and take', words: ['give', 'take', 'trade', 'throw', 'gather'] },
    { id: 'time', title: 'Past, present, future', words: ['m-present', 'm-past', 'm-future'], built: ['d-help-fut', 'd-help-pres', 'd-dance-pres', 'd-gather-past', 'd-throw-past', 'd-trade-fut'], rules: [
      { title: 'Marks for time', text: 'Put a mark after an action to say when it happens. If the word already has a minus or plus, the time mark goes after it.', show: [['Hah', 'Help'], ['Hah^', 'Helping'], ['Hah<', 'Helped'], ['Hah>', 'Will help'], ['Gih+<', 'Took']] }] },
    { id: 'agents', title: 'Doers and tasks', words: ['m-agent', 'm-task'], built: ['d-trade-ag', 'd-gather-ag', 'd-dance-ag', 'd-help-ag', 'd-throw-task', 'd-gather-task'], rules: [
      { title: 'Who does it', text: 'An @ after an action turns it into the one who does it.', show: [['Dim', 'Dance'], ['Dim@', 'Dancer']] },
      { title: 'The task itself', text: 'A % before a word makes it a task. It never mixes with @ or a time mark.', show: [['Tak', 'Throw'], ['%Tak', 'Throwing task'], ['%Tak Sak', 'The task of throwing the spear']] }] },
    quiz('quiz-actions', 'actions', ['q-friend-helped', 'q-i-help', 'q-fam-dancing', 'q-dont-throw', 'q-dont-take', 'q-give-me', 'q-yes-do', 'q-trading', 'q-gatherer'], { rules: [
      { title: 'Who did what', text: 'Say who, the action, and who it is done to. The order is yours, but this one is easy to follow.', show: [['Bah- Hah> Bah+.', 'I will help you.'], ['Dah+ Tak.', 'Do not throw.']] }] }),
    talk('on-the-job', 'the heavy pipe'),
  ] },
  { title: 'What is down here', blurb: 'Name what is walking towards you, and what you are carrying.', lessons: [
    { id: 'creatures', title: 'Creatures', words: ['bug', 'centipede', 'wallworm', 'spider', 'robot'] },
    { id: 'salvage', title: 'Salvage', words: ['spear', 'scrap', 'bulk', 'many'] },
    { id: 'food', title: 'Food', words: ['food', 'full', 'hungry'] },
    quiz('quiz-below', 'what is down here', ['q-bug-hungry', 'q-puk-full', 's-robot-gather', 's-enemy-throw', 'q-many-wuk', 'q-bulk-food', 'q-spider-enemy']),
    talk('sharing-food', 'sharing food'),
  ] },
  { title: 'Finding your way', blurb: 'Where things are, and whether to go there.', lessons: [
    { id: 'moving', title: 'Moving', words: ['look', 'stay', 'go', 'follow'] },
    { id: 'places', title: 'Places', words: ['location', 'here', 'there', 'inside', 'outside'] },
    quiz('quiz-ways', 'finding your way', ['q-puk-outside', 'q-stay-inside', 'q-dont-go', 'q-look-robot', 'q-wuk-follow', 'q-loc-there']),
    talk('the-way-out', 'the way out'),
  ] },
  { title: 'Voices', blurb: 'Talking, listening, and the noises in between.', lessons: [
    { id: 'speech', title: 'Speech', words: ['say', 'speak', 'spoke', 'listen'] },
    { id: 'sounds', title: 'Sounds', words: ['quiet', 'loud', 'laughing', 'pain', 'happy-noise', 'sad-noise'], repeat: true, rules: [
      { title: 'Sounds can stretch', text: 'Repeat a sound word as often as you like. It means the same thing, only longer.', show: [['Chi', 'Laughing'], ['ChiChiChi', 'Laughing for longer']] }] },
    quiz('quiz-voices', 'voices', ['q-say-sorry', 'q-dont-speak', 'q-friend-spoke', 'q-quiet-listen', 'q-puk-loud']),
    talk('quiet-now', 'quiet now'),
  ] },
  { title: 'Opinions', blurb: 'What is good, what is bad, and who said so.', lessons: [
    { id: 'describing', title: 'Good and bad', words: ['good', 'best', 'bad', 'worst', 'dark'] },
    { id: 'feelings', title: 'Love and hate', words: ['praise', 'love', 'insult', 'swear', 'hate', 'kill'] },
    quiz('quiz-opinions', 'opinions', ['q-dark-bad', 'q-food-good', 'q-you-best', 'q-wuk-worst', 'q-love-you', 'q-hate-scrap', 'q-enemy-insult', 'q-fam-praise', 'q-dont-swear', 'q-kill-spider']),
    talk('by-the-lamp', 'by the lamp'),
  ] },
  { title: 'Jobs', blurb: 'Who does what in the megastructure.', lessons: [
    { id: 'jobs-1', title: 'Jobs', words: ['worker', 'warrior', 'scout', 'nurse'], rules: [
      { title: 'Job words are their own words', text: 'Jobs start with % too, but learn each one whole. %Bah is a worker, not a task about bugs.', show: [['Bah', 'Bug'], ['%Bah', 'Worker'], ['Nah', 'No'], ['%Nah', 'Nurse']] }] },
    { id: 'jobs-2', title: 'Higher jobs', words: ['manager', 'overseer', 'core-keeper'] },
    quiz('quiz-jobs', 'jobs', ['q-i-worker', 'q-nurse-help', 'q-scout-outside', 'q-warrior-threw', 'q-manager-here', 'q-overseer-hungry', 'q-follow-keeper', 'q-my-task']),
    talk('who-are-you', 'who are you'),
  ] },
  { title: 'The poster', blurb: 'Everything you know, on one wall.', lessons: [
    { id: 'poster', title: 'The poster', words: [], sentences: ['s-poster-1', 's-poster-2', 's-poster-3', 'q-kill-spider', 'q-dont-go', 'q-my-task'], poster: true },
    talk('the-long-talk', 'the long talk'),
  ] },
];
export const LESSONS = UNITS.flatMap((u) => u.lessons);
