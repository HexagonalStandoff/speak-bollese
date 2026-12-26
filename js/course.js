// talk: true means the lesson is the conversation with the same id in talks.js.
// Lessons are keyed by id, so new ones can be inserted anywhere without breaking saves.
export const UNITS = [
  { title: 'First contact', blurb: 'Enough to be polite to something with antennae.', lessons: [
    { id: 'hello', title: 'Hello, goodbye', words: ['hello', 'goodbye', 'yes', 'no'] },
    { id: 'manners', title: 'Manners', words: ['thanks', 'welcome', 'sorry'] },
    { id: 'me-you', title: 'Me and you', words: ['me', 'you', 'my', 'your'] },
    { id: 'first-words', title: 'Talk: first words', words: [], talk: true },
  ] },
  { title: 'Who is down here', blurb: 'Name what is walking towards you.', lessons: [
    { id: 'creatures', title: 'Creatures', words: ['bug', 'centipede', 'wallworm', 'robot'] },
    { id: 'people', title: 'Friend or enemy', words: ['person', 'friend', 'enemy', 'family'] },
    { id: 'jobs-1', title: 'Jobs', words: ['worker', 'warrior', 'scout', 'nurse'] },
    { id: 'jobs-2', title: 'Higher jobs', words: ['manager', 'overseer', 'core-keeper'] },
    { id: 'who-are-you', title: 'Talk: who are you', words: [], talk: true },
  ] },
  { title: 'Supplies and places', blurb: 'What you carry, and where you left it.', lessons: [
    { id: 'salvage', title: 'Salvage', words: ['spear', 'scrap', 'bulk', 'many'] },
    { id: 'food', title: 'Food', words: ['food', 'full', 'hungry'] },
    { id: 'places', title: 'Finding your way', words: ['location', 'here', 'there', 'inside', 'outside'] },
    { id: 'sharing-food', title: 'Talk: sharing food', words: [], talk: true },
  ] },
  { title: 'Work', blurb: 'Verbs for moving, carrying and pitching in.', lessons: [
    { id: 'moving', title: 'Moving', words: ['look', 'stay', 'go', 'follow'] },
    { id: 'hands', title: 'Give and take', words: ['give', 'take', 'trade', 'throw', 'gather'] },
    { id: 'doing', title: 'Do and do not', words: ['help', 'dance', 'do', 'do-not'] },
    { id: 'on-the-job', title: 'Talk: on the job', words: [], talk: true },
  ] },
  { title: 'Voices', blurb: 'Talk, opinions, and the noises in between.', lessons: [
    { id: 'speech', title: 'Speech', words: ['say', 'speak', 'spoke', 'listen'] },
    { id: 'describing', title: 'Good and bad', words: ['good', 'best', 'bad', 'worst', 'dark'], sentences: ['s-food-good', 's-enemy-bad', 's-loc-dark'] },
    { id: 'sounds', title: 'Sounds', words: ['quiet', 'loud', 'laughing', 'pain', 'happy-noise', 'sad-noise'], sentences: ['s-robot-loud'], repeat: true },
    { id: 'feelings', title: 'Love and hate', words: ['praise', 'love', 'insult', 'swear', 'hate', 'kill'] },
    { id: 'by-the-lamp', title: 'Talk: by the lamp', words: [], talk: true },
  ] },
  { title: 'Markers', blurb: 'One small mark changes when it happens, or who does it.', lessons: [
    { id: 'time', title: 'Past, present, future', words: ['m-present', 'm-past', 'm-future'], built: ['d-kill-fut', 'd-gather-past', 'd-dance-pres', 'd-help-fut', 'd-throw-past', 'd-follow-pres'] },
    { id: 'agents', title: 'Doers and jobs', words: ['m-agent', 'm-task'], built: ['d-kill-ag', 'd-trade-ag', 'd-gather-ag', 'd-dance-ag'] },
    { id: 'poster', title: 'The poster', words: [], sentences: ['s-poster-1', 's-poster-2', 's-poster-3', 's-robot-gather', 's-friend-help', 's-enemy-throw', 's-puk-follow'], poster: true },
    { id: 'the-long-talk', title: 'Talk: the long talk', words: [], talk: true },
  ] },
];
export const LESSONS = UNITS.flatMap((u) => u.lessons);
