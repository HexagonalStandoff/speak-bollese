// Conversations. The Bolle says a line, the learner answers in Bollese.
//   pick:  choose the reply that makes sense   build: assemble it from tiles   type: write it
// ok = accepted replies (first one is shown as the answer), no = wrong replies for pick turns.
// Practice lines written for this site from the lexicon and the poster's word order, not game canon.
export const TALKS = {
  'first-words': [
    { mode: 'pick', scene: 'A hooded thing on the beam turns its eyes to you.', says: 'Gam-.', en: 'Hello.', ok: ['Gam-.'], means: 'Hello.', no: ['Gam+.', 'Suh.'] },
    { mode: 'build', scene: 'It shuffles over to make room.', says: 'Wam.', en: 'Welcome.', goal: 'Thank it.', ok: ['Tim.'], means: 'Thanks.' },
    { mode: 'pick', scene: 'You sit down on its foot.', says: 'Nah. Nah.', en: 'No. No.', ok: ['Suh.'], means: 'Sorry.', no: ['Gam-.', 'Yah.'] },
    { mode: 'pick', scene: 'You move, and it has its foot back.', says: 'Tim.', en: 'Thanks.', ok: ['Wam.'], means: 'Welcome.', no: ['Suh.', 'Nah.'] },
    { mode: 'type', scene: 'It gets up to leave.', says: 'Gam+.', en: 'Goodbye.', goal: 'Say goodbye back.', ok: ['Gam+.'], means: 'Goodbye.' },
  ],
  'who-are-you': [
    { mode: 'pick', scene: 'You meet another one by the vents.', says: 'Gam-. Bah-. Bah.', en: 'Hello. I am a bug.', ok: ['Gam-. Bah-. Rah.'], means: 'Hello. I am a robot.', no: ['Gam+. Puk.', 'Suh. Fam.'] },
    { mode: 'build', says: 'Bah-. %Sah.', en: 'I am a scout.', goal: 'Say you are a worker.', ok: ['Bah-. %Bah.'], means: 'I am a worker.' },
    { mode: 'pick', scene: 'Something with too many legs slides out of the wall.', says: 'Puk. Eok.', en: 'The centipede is an enemy.', ok: ['Yah. Eok.'], means: 'Yes. An enemy.', no: ['Wam. Puk.', 'Gam-. Fam.'] },
    { mode: 'type', scene: 'It hides behind you until the legs are gone.', says: 'Bah+. Fim.', en: 'You are a friend.', goal: 'Tell it that it is a friend too.', ok: ['Bah+. Fim.'], means: 'You are a friend.' },
  ],
  'sharing-food': [
    { mode: 'pick', scene: 'It stares at the sack you are carrying.', says: 'Bah-. Fih+.', en: 'I am hungry.', ok: ['Fih. Lih-.'], means: 'The food is here.', no: ['Sak. Lih+.', 'Gam+. Puk.'] },
    { mode: 'build', scene: 'It offers you half.', says: 'Bah+. Fih+.', en: 'You are hungry.', goal: 'Say no, you are full.', ok: ['Nah. Bah-. Fih-.', 'Nah. Fih-.'], means: 'No. I am full.' },
    { mode: 'pick', scene: 'Legs scrape past the other side of the door.', says: 'Puk. Oah+.', en: 'The centipede is outside.', ok: ['Bah-. Oah-.'], means: 'I am inside.', no: ['Wam. Eok.', 'Tim. Puk.'] },
    { mode: 'type', scene: 'It pats its empty back. You can see a spear on the far ledge.', says: 'Pah-. Sak.', en: 'My spear.', goal: 'Tell it the spear is there.', ok: ['Sak. Lih+.', 'Pah+. Sak. Lih+.'], means: 'The spear is there.' },
  ],
  'on-the-job': [
    { mode: 'pick', scene: 'It is already halfway down the ladder.', says: 'Fah. Bah-.', en: 'Follow me.', ok: ['Yah. Bah-. Fah. Bah+.'], means: 'Yes. I follow you.', no: ['Gam-. Bah-. Fih-.', 'Rak. Fam.'] },
    { mode: 'build', scene: 'It pulls at a beam that will not move.', says: 'Hah. Bah-.', en: 'Help me.', goal: 'Say yes, you help it.', ok: ['Yah. Bah-. Hah. Bah+.', 'Bah-. Hah. Bah+.'], means: 'Yes. I help you.' },
    { mode: 'pick', scene: 'A wallworm leans out over the path ahead.', says: 'Wuk. Lih+.', en: 'The wallworm is there.', ok: ['Dah+. Sah+. Lih+.'], means: 'Do not go there.', no: ['Dim. Wuk.', 'Wam. Fam.'] },
    { mode: 'type', scene: 'The work is done and you still have a full sack.', says: 'Bah-. Fih+.', en: 'I am hungry.', goal: 'Tell it to take food.', ok: ['Gih+. Fih.'], means: 'Take food.' },
  ],
  'by-the-lamp': [
    { mode: 'pick', scene: 'You eat under the last working lamp.', says: 'Fih. Gem.', en: 'The food is good.', ok: ['Yah. Bah-. Lam. Fih.'], means: 'Yes. I love food.', no: ['Gam+. Sak.', 'Suh. Bah-. Wuk.'] },
    { mode: 'build', scene: 'The lamp flickers out.', says: 'Lih. Duh.', en: 'The location is dark.', goal: 'Agree, and say the location is bad.', ok: ['Yah. Lih. Bok.', 'Lih. Bok.'], means: 'Yes. The location is bad.' },
    { mode: 'pick', scene: 'It steps on something sharp.', says: 'GhiGhi.', en: 'A long noise of pain.', ok: ['Bah-. Hah. Bah+.'], means: 'I help you.', no: ['ChiChi. Gem.', 'Gam-. Fih.'] },
    { mode: 'build', scene: 'It freezes and points up at the pipes.', says: 'Seh-. Leh.', en: 'Quiet. Listen.', goal: 'Say the centipede is loud.', ok: ['Puk. Seh+.'], means: 'The centipede is loud.' },
    { mode: 'type', scene: 'The noise moves off. It lets out a breath.', says: 'Bah+. Gem.', en: 'You are good.', goal: 'Tell it that it is the best.', ok: ['Bah+. Bim.'], means: 'You are the best.' },
  ],
  'the-long-talk': [
    { mode: 'pick', scene: 'It is sitting alone when you find it.', says: 'Eok. Kak<. Fim.', en: 'The enemy killed a friend.', ok: ['Suh. Eok. Wok.'], means: 'Sorry. The enemy is worst.', no: ['ChiChi. Gem.', 'Tim. Bah-. Dim^.'] },
    { mode: 'build', scene: 'It looks over its shoulder.', says: 'Puk. Fah^. Bah-.', en: 'The centipede is following me.', goal: 'Say you will kill the centipede.', ok: ['Bah-. Kak>. Puk.'], means: 'I will kill the centipede.' },
    { mode: 'build', scene: 'It edges away from you.', says: 'Bah+. Kak@.', en: 'You are a killer.', goal: 'Say no, you are a gatherer.', ok: ['Nah. Bah-. Gah@.', 'Bah-. Gah@.'], means: 'No. I am a gatherer.' },
    { mode: 'pick', scene: 'It opens its cloak to show you a full sack.', says: 'Bah-. Gah<. Fih.', en: 'I gathered food.', ok: ['Gem. Bah-. Fih+.'], means: 'Good. I am hungry.', no: ['Gam-. Wuk.', 'Suh. Sak. Duh.'] },
    { mode: 'type', scene: 'You eat together. Then it is time to go.', says: 'Gam+. Fim.', en: 'Goodbye, friend.', goal: 'Say goodbye, friend.', ok: ['Gam+. Fim.'], means: 'Goodbye, friend.' },
  ],
};
export const words = (line) => line.split('.').map((w) => w.trim()).filter(Boolean);
