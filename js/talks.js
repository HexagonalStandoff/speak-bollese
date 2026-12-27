// Conversations, played in order. Each turn the Bolle speaks, then goal says in English what to answer.
//   pick:  choose the line that says it   build: assemble it from tiles   type: write it
// ok = accepted answers in any word order (first one is shown), no = wrong lines for pick turns.
export const TALKS = {
  'first-words': { setup: 'A Bolle is sitting on a beam over the fog. You walk up to it.', turns: [
    { mode: 'pick', says: 'Gam-.', en: 'Hello.', goal: 'Say hello.', ok: ['Gam-.'], means: 'Hello.', no: ['Gam+.', 'Suh.'] },
    { mode: 'build', scene: 'It leans back and looks you over.', says: 'Bah+ Eok?', en: 'You are an enemy?', goal: 'Say no, you are a friend.', ok: ['Nah. Bah- Fim.'], means: 'No. I am a friend.' },
    { mode: 'pick', scene: 'It shuffles along to make room for you.', says: 'Suh. Wam, Fim.', en: 'Sorry. Welcome, friend.', goal: 'Say thanks.', ok: ['Tim.'], means: 'Thanks.', no: ['Wam.', 'Nah.'] },
    { mode: 'build', scene: 'Three small Bolle peer out from behind it.', says: 'Pah- Fam.', en: 'My family.', goal: 'Say hello to its family.', ok: ['Gam-, Pah+ Fam.', 'Gam- Fam.'], means: 'Hello, your family.' },
    { mode: 'type', scene: 'The small ones start to yawn.', says: 'Gam+, Fim.', en: 'Goodbye, friend.', goal: 'Say goodbye, friend.', ok: ['Gam+, Fim.'], means: 'Goodbye, friend.' },
  ] },
  'on-the-job': { setup: 'A Bolle is stuck under a heavy pipe. It waves at you.', turns: [
    { mode: 'build', says: 'Hah Bah-!', en: 'Help me!', goal: 'Say yes, you will help.', ok: ['Yah. Bah- Hah>.', 'Yah. Bah- Hah> Bah+.', 'Bah- Hah>.', 'Bah- Hah> Bah+.', 'Yah. Hah>.', 'Yah. Hah> Bah+.'], means: 'Yes. I will help.' },
    { mode: 'pick', scene: 'You lift the pipe and it wriggles free.', says: 'Tim! Bah+ Hah@.', en: 'Thanks! You are a helper.', goal: 'Say welcome, friend.', ok: ['Wam, Fim.'], means: 'Welcome, friend.', no: ['Suh, Fim.', 'Wam, Eok.'] },
    { mode: 'build', scene: 'It picks its sack up off the floor.', says: 'Bah- Gah@.', en: 'I am a gatherer.', goal: 'Say you are a trader.', ok: ['Bah- Tah@.'], means: 'I am a trader.' },
    { mode: 'type', scene: 'It opens the sack and holds it out.', says: 'Tah?', en: 'Trade?', goal: 'Say yes, trade.', ok: ['Yah. Tah.'], means: 'Yes. Trade.' },
    { mode: 'build', scene: 'You swap. It hops from one foot to the other.', says: 'Bah- Dim^!', en: 'I am dancing!', goal: 'Say you will dance.', ok: ['Bah- Dim>.', 'Yah. Bah- Dim>.'], means: 'I will dance.' },
  ] },
  'sharing-food': { setup: 'You sit down to rest. A Bolle watches you open your sack.', turns: [
    { mode: 'build', says: 'Bah- Fih+.', en: 'I am hungry.', goal: 'Tell it to take food.', ok: ['Gih+ Fih.'], means: 'Take food.' },
    { mode: 'pick', scene: 'It eats half, then holds the rest out to you.', says: 'Bah+ Fih+?', en: 'You are hungry?', goal: 'Say no, you are a robot.', ok: ['Nah. Bah- Rah.'], means: 'No. I am a robot.', no: ['Yah. Bah- Rah.', 'Nah. Bah- Puk.'] },
    { mode: 'build', scene: 'Something scratches inside the wall.', says: 'Puk! Mah Puk!', en: 'Centipede! Many centipedes!', goal: 'Tell it to take the spear.', ok: ['Gih+ Sak.', 'Gih+ Sak!'], means: 'Take the spear.' },
    { mode: 'type', scene: 'The spear flies. The scratching stops.', says: 'Bah- Tak< Sak.', en: 'I threw the spear.', goal: 'Say thanks, friend.', ok: ['Tim, Fim.', 'Tim, Pah- Fim.'], means: 'Thanks, friend.' },
  ] },
  'the-way-out': { setup: 'You are lost. A Bolle climbs out of a pipe in front of you.', turns: [
    { mode: 'build', says: 'Gam-, Rah.', en: 'Hello, robot.', goal: 'Say help me.', ok: ['Hah Bah-.'], means: 'Help me.' },
    { mode: 'build', scene: 'It points down the tunnel.', says: 'Yah. Fah Bah-.', en: 'Yes. Follow me.', goal: 'Say you will follow.', ok: ['Bah- Fah>.', 'Yah. Bah- Fah>.', 'Bah- Fah> Bah+.', 'Yah. Bah- Fah> Bah+.'], means: 'I will follow.' },
    { mode: 'pick', scene: 'The tunnel splits. You start down the left side.', says: 'Wah! Dah+ Sah+ Lih+!', en: 'Wait! Do not go there!', goal: 'You see why. Say look, a wallworm is there.', ok: ['Lah! Wuk Lih+!'], means: 'Look! A wallworm is there!', no: ['Lah! Wuk Lih-!', 'Lah! Luk Lih+!'] },
    { mode: 'type', scene: 'You creep past it. Grey light shows up ahead.', says: 'Lah. Oah+.', en: 'Look. Outside.', goal: 'Say thanks, goodbye.', ok: ['Tim. Gam+.', 'Tim. Gam+, Fim.', 'Tim, Fim. Gam+.'], means: 'Thanks. Goodbye.' },
  ] },
  'quiet-now': { setup: 'You and a Bolle are hiding under a walkway. Something moves overhead.', turns: [
    { mode: 'build', says: 'Seh-. Leh.', en: 'Quiet. Listen.', goal: 'Say a centipede is there.', ok: ['Puk Lih+.', 'Puk Lih+!'], means: 'A centipede is there.' },
    { mode: 'pick', scene: 'It claps a hand over your mouth.', says: 'Dah+ Seh^!', en: 'Do not speak!', goal: 'Say sorry.', ok: ['Suh.'], means: 'Sorry.', no: ['Seh+.', 'Nah.'] },
    { mode: 'build', scene: 'The noise fades. It stands up and hits its head.', says: 'GhiGhi!', en: 'A long noise of pain.', goal: 'Say you will help it.', ok: ['Bah- Hah> Bah+.', 'Bah- Hah>.'], means: 'I will help you.' },
    { mode: 'type', scene: 'It rubs its hood and starts to shake.', says: 'Nah. ChiChi!', en: 'No. A long laugh.', goal: 'Laugh with it. Make it a long one.', ok: ['ChiChi!'], laugh: true, means: 'A long laugh.' },
  ] },
  'by-the-lamp': { setup: 'The work is over. You and a Bolle sit under the last working lamp.', turns: [
    { mode: 'build', says: 'Fih Gem.', en: 'The food is good.', goal: 'Say yes, the food is the best.', ok: ['Yah. Fih Bim.', 'Fih Bim.'], means: 'Yes. The food is the best.' },
    { mode: 'pick', scene: 'The lamp flickers.', says: 'Lih Duh.', en: 'The location is dark.', goal: 'Say yes, the location is bad.', ok: ['Yah. Lih Bok.'], means: 'Yes. The location is bad.', no: ['Yah. Lih Gem.', 'Nah. Lih Duh.'] },
    { mode: 'build', scene: 'It stares at the floor.', says: 'Eok Gok< Bah-.', en: 'An enemy insulted me.', goal: 'Say the enemy is the worst.', ok: ['Eok Wok.'], means: 'The enemy is the worst.' },
    { mode: 'type', scene: 'It looks up again.', says: 'Chi! Yah. Eok Wok.', en: 'It laughs. Yes. The enemy is the worst.', goal: 'Tell it: you are the best.', ok: ['Bah+ Bim.'], means: 'You are the best.' },
  ] },
  'who-are-you': { setup: 'You reach a door. A Bolle with a spear steps in front of it.', turns: [
    { mode: 'build', says: 'Wah! Bah- %Wah.', en: 'Wait! I am a warrior.', goal: 'Say you are a worker.', ok: ['Bah- %Bah.'], means: 'I am a worker.' },
    { mode: 'pick', scene: 'It tilts its head.', says: 'Bah+ %Bah?', en: 'You are a worker?', goal: 'Say yes, and that you are a friend.', ok: ['Yah. Bah- Fim.'], means: 'Yes. I am a friend.', no: ['Yah. Bah- Eok.', 'Nah. Bah- Fim.'] },
    { mode: 'type', scene: 'It lowers the spear and moves aside.', says: 'Sah+ Oah-.', en: 'Go inside.', goal: 'Say thanks, warrior.', ok: ['Tim, %Wah.'], means: 'Thanks, warrior.' },
    { mode: 'build', scene: 'Inside, another Bolle looks up from a desk made of scrap.', says: 'Gam-. Bah- %Mah.', en: 'Hello. I am the manager.', goal: 'Say hello, manager.', ok: ['Gam-, %Mah.'], means: 'Hello, manager.' },
    { mode: 'build', scene: 'It pushes an empty sack across the desk.', says: 'Pah+ %Gah Rak.', en: 'Your task of gathering scrap.', goal: 'Say yes, you will gather scrap.', ok: ['Yah. Bah- Gah> Rak.', 'Bah- Gah> Rak.', 'Yah. Gah> Rak.'], means: 'Yes. I will gather scrap.' },
  ] },
  'the-long-talk': { setup: 'You find a Bolle sitting alone. It is holding a broken spear.', turns: [
    { mode: 'build', says: 'Puk Kak< Pah- Fim.', en: 'A centipede killed my friend.', goal: 'Say sorry, friend.', ok: ['Suh, Fim.'], means: 'Sorry, friend.' },
    { mode: 'build', scene: 'Its hands close around the spear.', says: 'Bah- Hak Puk!', en: 'I hate the centipede!', goal: 'Say you will help it.', ok: ['Bah- Hah> Bah+.', 'Bah- Hah>.'], means: 'I will help you.' },
    { mode: 'type', scene: 'It pulls a second spear out from under its cloak.', says: 'Gih+ Sak.', en: 'Take the spear.', goal: 'Say you will kill the centipede.', ok: ['Bah- Kak> Puk.'], means: 'I will kill the centipede.' },
    { mode: 'build', scene: 'It takes a long time. Then the wall is quiet.', says: 'Tim. Bah+ Bim.', en: 'Thanks. You are the best.', goal: 'Say it is your friend.', ok: ['Bah+ Pah- Fim.'], means: 'You are my friend.' },
    { mode: 'type', scene: 'It gets up and pulls its hood straight.', says: 'Gam+, Pah- Fim.', en: 'Goodbye, my friend.', goal: 'Say goodbye, my friend.', ok: ['Gam+, Pah- Fim.'], means: 'Goodbye, my friend.' },
  ] },
};
