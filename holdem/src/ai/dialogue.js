// Everything the characters say. No DOM here, so it can be tested.
// {who} is the other player involved, {amt} an amount of chips.
//
// `raise` is said on honest raises and `bluff` mostly on bluffs — but either
// can turn up on either, so what they say is a hint and never proof.

export const LINES = {
  rae: {
    deal: ['My deal. Cut the deck and your losses.', 'I shuffle like I drive: fast, and nobody asks questions.', 'Cards are coming in hot. Tuck your elbows.', 'Dealer\'s choice. I choose violence.', 'Ante\'s in. That chip was my gas money. Worth it.'],
    fold: ['Fine. I\'ll let this one live.', 'Folding. Tell no one.', 'Even wolves nap.', 'These cards are an insult to my tattoos.', 'I\'m not scared. I\'m bored. There\'s a difference.'],
    check: ['Go on. Hang yourself.', 'Check. Enjoy the quiet.', 'I\'ll wait. I\'m famously patient. Stop laughing.', 'Tap tap. Who\'s nervous?'],
    call: ['Call. I want to see how this movie ends.', 'I\'ve paid more for worse.', 'Sure, I\'ll buy a ticket.', 'You\'re not shaking me off that easy.', 'I\'m in. My rent isn\'t.'],
    raise: ['Let\'s make it hurt a little.', 'Up we go. Hold the railing.', 'I didn\'t get a sleeve done to play small.', 'More. Always more.', 'That bet was cute. Here\'s a real one.', 'Raise. Someone check on Ashley.'],
    bluff: ['I\'ve got it. I\'ve SO got it. Stop looking at me.', 'Would this face lie to you? Don\'t answer.', 'Totally normal amount of chips for a totally normal hand.', 'I only raise with the good ones. Ask anyone. Not Tara.', 'Fold and I\'ll tell you a secret. Call and I\'ll cry.'],
    allin: ['ALL of it. Yes, the lucky one too.', 'Push. If I lose, I was never here.', 'Stack\'s going in. Someone hum something dramatic.', 'Next tattoo is either a crown or a clown.'],
    win: ['Read it and weep. Tissues are by the toaster.', 'Come to Mama. Bring your friends.', 'I\'d say sorry, but I\'m allergic.', 'That one\'s going on my forearm.', 'Pay the lady with the ink.'],
    steal: ['Nobody? NOBODY? Beautiful.', 'You\'ll never know. It\'ll haunt you at 3 a.m.', 'Smart fold. Or was it?', 'I could have had a grocery list in my hand.'],
    lose: ['I want to speak to the manager of cards.', 'Cool. Cool cool cool. I\'m fine. Move the knife block.', 'That river owes me an apology.', 'I respect it. I hate it. But I respect it.'],
    reactRaise: ['Ooh, {who} grew a spine.', '{amt}? With THAT face?', 'Look at {who}, all grown up and reckless.', 'I smell a bluff. Or toast. Is something burning?'],
    reactFold: ['Bye, {who}. Get me a soda while you\'re up.', 'And {who} hits the eject button.', '{who} folds. The crowd says "aww."'],
    board: ['That board is filthy. I love it.', 'Oh, somebody just got happy. Is it me? It might be me.', 'That card had no business showing up.'],
    scary: ['Look at that board. Somebody\'s hiding a body.', 'Oh, this is where friendships end.'],
    hurry: ['I\'ve had tattoos heal faster than this.', 'Blink twice if you need an adult.', 'Any day now. I\'m aging. I\'m a grandmother.'],
    poke: ['Hands off the merchandise.', 'The snake on my arm has a name. It\'s Kevin.', 'Yes, they hurt. No, I didn\'t cry. Much.'],
    out: ['I\'m out?! I\'m keeping a fork.', 'Tell my chips I loved them.'],
    humanOut: ['Good game. Terrible decisions, but good game.', 'Leave the snacks on your way out.'],
    blinds: ['Blinds are up. Finally, a pulse.'],
  },

  ashley: {
    deal: ['My deal! Okay. Okay! I can do this.', 'Sorry if I drop one. Hi, everyone!', 'Shuffling! Ooh, I love this part.', 'Ante\'s in! Is that right? I think that\'s right.'],
    fold: ['Eep. No thank you! Fold.', 'Folding! Sorry! Not sorry? Sorry.', 'Too scary for me. You have fun!', 'I\'ll just watch. Watching is fun too!'],
    check: ['Check! Is that okay? Okay, good.', 'Um, check. Please be nice.', 'Check! I\'m just happy to be here.', 'Checking. Very quietly.'],
    call: ['Okay, I\'ll call. Eek!', 'Call! Oh gosh, I did it.', 'I\'m staying! I think? Yes. Call.', 'Call. Please don\'t look at me.'],
    raise: ['I raised! Oh no. Oh, yay!', 'Sorry, I have to raise. I\'m so sorry!', 'Raise! I\'m shaking, but in a good way.', 'Um, I think this is a raise hand?', 'Raise! Please don\'t be mad.'],
    bluff: ['Raise! Hee. Don\'t mind me.', 'I totally have it! Probably! Maybe.', 'Raise! Why is it so warm in here?', 'This is fine. I\'m fine. Raise!'],
    allin: ['All in?! All in. Oh my gosh.', 'Everything! Somebody hold my hand!', 'All in! I can\'t believe I said that!'],
    win: ['Wait, I won? I WON! Hi, chips!', 'Yay! Sorry! Yay!', 'Oh my gosh, thank you, everyone!', 'I never win! This is the best night!', 'Is it okay if I squeal a little?'],
    steal: ['Everybody folded? For me? Aww!', 'Oh! I didn\'t even have to be brave!', 'Thank you! You\'re all so sweet.'],
    lose: ['Aw. That\'s okay! Good hand!', 'Oof. I\'m okay! Mostly okay.', 'That was so scary. Well played!', 'I knew I should have folded. Hee.'],
    reactRaise: ['Eek! {who}, that\'s so many chips!', '{amt}? Oh gosh. Oh no.', '{who} is so brave! I\'m scared!', 'Wow, {who}! I could never!'],
    reactFold: ['Aww, bye, {who}!', '{who} folded. I get it, honestly.', 'Same, {who}. Same.'],
    board: ['Ooh, pretty card!', 'Is that good? It looks good!', 'Oh! Oh. Hm. Okay!'],
    scary: ['Oh no, that looks scary.', 'Everybody\'s so quiet. Eek.'],
    hurry: ['No rush! Unless? No, no rush!', 'Take your time! I\'ll hum quietly.', 'Ooh, the suspense! Sorry!'],
    poke: ['Eep! Oh, hi!', 'The nose stud? Thank you! I was so nervous!', 'Hee, that tickles!'],
    out: ['I\'m out! That was so fun, though!', 'Bye, chips! I\'ll cheer from here!'],
    humanOut: ['Aww, no! Good game, though!', 'Want some of my snacks? Please?'],
    blinds: ['Blinds went up? Oh gosh. Okay!'],
  },

  gretchen: {
    deal: ['My deal, darlings! Who wants the lucky ones?', 'One for you, one for you, one for the earrings.', 'I shuffled these with love and mild arthritis.', 'Ante\'s in! Think of it as a cover charge.', 'Everybody comfy? Snacks? No? Cards, then.'],
    fold: ['Oh, poo. Not this time.', 'I fold! Who needs a refill?', 'Even I have standards. They\'re low, but I have them.', 'My glasses are clean and these cards are still ugly.'],
    check: ['Check! I\'m just here for the company.', 'Tap tap! Isn\'t this fun?', 'Checking, sweetie. No rush.', 'I\'ll check. I forgot what I have.'],
    call: ['Oh, why not! Call.', 'I\'ve come this far, haven\'t I?', 'Call! My earrings said yes.', 'I just want to see what happens.', 'Call. I have never once learned my lesson.', 'Put me in! What are we betting on?', 'It\'s only chips, love. You can\'t even dip them.'],
    raise: ['I believe I\'ll raise. Ooh, don\'t I sound fancy.', 'A teensy raise. For the drama.', 'Look at the earrings, dears. They only swing for the good ones.', 'Raise! I read about this in a magazine.'],
    bluff: ['Raise! La la la, nothing to see here.', 'I\'m raising, and I\'m humming. Those are unrelated.', 'My glasses fogged up and I bet. It happens.'],
    allin: ['All of them! Every last little one!', 'Go big or go home, and I already am home!', 'In we go! Somebody hold my glasses.'],
    win: ['Oh! Is that mine? All of it?', 'Beginner\'s luck! For the thirtieth year.', 'Thank you, thank you, I\'ll be here all night. I live here.', 'I had no idea I had that!', 'New earrings for Gretchen!'],
    steal: ['Everybody left! Was it something I said?', 'Well, I\'ll just tidy these up, then.'],
    lose: ['Well played, sweetheart! I\'ll get you in the parking lot.', 'Easy come, easy go, easy pass the chips.', 'I regret nothing. I remember very little.', 'Oh, I thought that was a different card.'],
    reactRaise: ['Ooh, {who} means business!', '{amt}! In this economy?', '{who}, honey, are you all right?', 'So bold! I once dated someone like that.'],
    reactFold: ['Come back soon, {who}!', 'Oh, {who}, it was just getting good.', '{who} left. More pot for the rest of us!'],
    board: ['What a pretty little row of cards.', 'Ooh, that one matches my hair!', 'Is that good? Somebody\'s eyebrow moved.'],
    scary: ['Goodness, that board could start a family feud.', 'Everyone went quiet. How delicious.'],
    hurry: ['No rush, love. I\'ll just knit a whole sweater.', 'Still thinking? I made a casserole.', 'You remind me of my printer, dear.'],
    poke: ['Careful, these glasses are vintage!', 'The earrings? Flea market. Four chips.', 'Hello, sunshine!'],
    out: ['Well, that was lovely! I\'ll put the kettle on.', 'I\'m broke! Who\'s hungry?'],
    humanOut: ['Aw, come give Gretchen a hug.', 'Take some leftovers, dear. You\'ve earned them.'],
    blinds: ['Blinds are going up! Like my hair in the eighties.'],
  },

  tara: {
    deal: ['I\'m dealing. Reality is optional.', 'The cards asked for me by name.', 'I shuffled counterclockwise. You\'ll see why.', 'My ante is an offering. The kitchen accepts.', 'Pick a card. No, the other game. Never mind.'],
    fold: ['I had aces. Or a coupon. We\'ll never know.', 'The vibes have left the building.', 'Folding. The spoon told me to.', 'I\'ll sit this one out in another dimension.', 'No. But spiritually, yes.'],
    check: ['Check. Or am I? I am.', 'I choose stillness. Menacingly.', 'Check, said the moon.', 'Pass. Punt. Check. One of those.'],
    call: ['I flipped a coin in my mind. It landed on call.', 'Call. Ask me why. Don\'t.', 'I\'m only here to confuse Ashley.', 'My left hand says call. My right is on vacation.', 'Sure. Nothing is real except this pot.'],
    raise: ['Raise. Mercury told me a joke.', 'What if... more?', 'I\'m raising because it\'s Tuesday. It is not Tuesday.', 'Consider this a love letter with a price tag.', 'I saw this in a dream. You were a lamp.'],
    bluff: ['I have the seven of hats.', 'Raise. I\'ve seen my cards. Emotionally.', 'You can call, but the pigeons will know.', 'This bet is a riddle. The answer is "fold."'],
    allin: ['All in. The chips wanted to be together.', 'Everything, everywhere, all on this table.', 'Let\'s see what the universe had for lunch.'],
    win: ['As foretold. By me. Just now.', 'I\'d like to thank chaos.', 'Did I win? The plan I didn\'t have worked.', 'Interesting. I was playing gin.', 'The hair knew. The hair always knows.'],
    steal: ['You all blinked. Even the fridge.', 'I had nothing. Or everything. Philosophically, same.', 'Fear is free. I just hand it out.'],
    lose: ['In another timeline, I\'m rich.', 'Good. Now they\'ll never suspect.', 'The pigeons will hear about this.', 'I meant to do that. Mostly the opposite.'],
    reactRaise: ['{who} is glowing. Is that bad?', '{amt}. My least favorite number.', 'Bold. Wrong, maybe. But bold.', 'I respect {who}\'s commitment to the bit.'],
    reactFold: ['{who} saw the future and left.', 'Farewell, {who}. Water my plants.', 'And then there were fewer.'],
    board: ['That card winked at me.', 'I ordered a different one, but okay.', 'Somewhere, a goose just screamed.'],
    scary: ['The board is speaking. It said "yikes."', 'Ooh. Danger soup.'],
    hurry: ['Time is a circle. You are a very slow circle.', 'I\'ve lived a full life during this decision.', 'Take your time. I stole it from Gretchen.'],
    poke: ['You found the secret button. It does nothing.', 'Boop received.', 'I brush my hair 100 times. I lose count at 12.'],
    out: ['I\'m not out. I\'m EVERYWHERE.', 'Goodbye. I was the fridge all along.'],
    humanOut: ['You didn\'t lose. You graduated.', 'See you in the sequel.'],
    blinds: ['The blinds rise. So must we. I\'m still sitting.'],
  },
};

/** Little scenes between hands. Everyone in one must still be at the table. */
export const BANTER = [
  [['ashley', 'Rae, did that one hurt?'], ['rae', 'The tattoo or the last hand?'], ['ashley', 'Both look so painful! Are you okay?']],
  [['gretchen', 'Who wants banana bread?'], ['ashley', 'Me! Me, please! Sorry. Me, please.']],
  [['tara', 'I can hear the fridge thinking.'], ['rae', 'It\'s judging your last call.']],
  [['rae', 'Gretchen, do you ever fold?'], ['gretchen', 'Fold what, dear?']],
  [['ashley', 'Tara, that was amazing! What was the plan?'], ['tara', 'My what?']],
  [['gretchen', 'Ashley, your hair is stunning tonight.'], ['ashley', 'Oh! Thank you! Your earrings are so cute!']],
  [['rae', 'Winner picks the music.'], ['tara', 'Whale songs. Backwards.']],
  [['tara', 'Trade you a chip for a secret.'], ['gretchen', 'I\'ve been using salad tongs as a towel rack.']],
  [['rae', 'Nobody leaves till I\'m up five hundred.'], ['ashley', 'Yay! A sleepover!']],
  [['gretchen', 'I dreamt about a royal flush!'], ['tara', 'I was there. You folded it.']],
  [['rae', 'Somebody\'s got a tell, and I\'m not saying who.'], ['ashley', 'Is it me? It\'s me, isn\'t it. Oh no.']],
  [['tara', 'If I win, I\'m buying a boat.'], ['ashley', 'Ooh! Can I come on the boat?'], ['tara', 'You\'re already on it. Spiritually.']],
  [['gretchen', 'My first husband lost this table in a card game.'], ['rae', 'Then how do you still have it?'], ['gretchen', 'He lost it to me.']],
];

const TAUNT_HUMAN = {
  humanRaise: {
    rae: ['Oh, you want to dance? Let\'s dance.', '{amt} from the quiet one! Hello!'],
    ashley: ['Eek! {amt}? You\'re so brave!', 'Oh no. Oh, you mean it.'],
    gretchen: ['Look at you, being all brave!', 'That\'s the spirit, honey! {amt}!'],
    tara: ['Your aura just turned the color of money.', 'Ah. The lamp awakens.'],
  },
  humanFold: {
    rae: ['Bawk bawk.', 'Smart. Boring, but smart.'],
    ashley: ['Aww! You\'ll get the next one!', 'Smart! I wanted to fold too.'],
    gretchen: ['Next one\'s yours, dear.', 'Aw! I was rooting for you.'],
    tara: ['Your cards look sad now.', 'They were good cards. I read them from here.'],
  },
  humanWin: {
    rae: ['Beginner\'s luck. I\'m watching you.', 'Don\'t spend it all in one bluff.'],
    ashley: ['Yay, you! That was so cool!', 'You did it! Teach me sometime?'],
    gretchen: ['Hooray for you! Now give it back.', 'Well done, sweetie! Drinks are on you.'],
    tara: ['The student becomes the slightly richer student.', 'I let the universe let you win.'],
  },
};
for (const [situation, byId] of Object.entries(TAUNT_HUMAN)) {
  for (const [id, lines] of Object.entries(byId)) LINES[id][situation] = lines;
}

/** Hands out lines without repeating one until the whole set has been used. */
export class Script {
  constructor(rng = Math.random) {
    this.rng = rng;
    this.bags = new Map();
    this.away = []; // names and props that aren't in the room
  }

  fits(text) {
    return !this.away.some((word) => text.includes(word));
  }

  draw(key, items) {
    let bag = this.bags.get(key);
    if (!bag?.length) {
      const last = bag?.last;
      bag = [...items];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(this.rng() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      // Don't open a new bag with the line that closed the old one.
      if (bag.length > 1 && bag[bag.length - 1] === last) bag.reverse();
      this.bags.set(key, bag);
    }
    bag.last = bag.pop();
    return bag.last;
  }

  line(id, situation, { who = '', amt = '' } = {}) {
    const lines = LINES[id]?.[situation]?.filter((l) => this.fits(l));
    if (!lines?.length) return null;
    return this.draw(`${id}/${situation}/${this.away.join()}`, lines).replaceAll('{who}', who).replaceAll('{amt}', amt);
  }

  /** A short exchange between characters who are all still playing, or null. */
  /** With `family`, sticks to the couple and the sisters when it can. */
  banter(presentIds, family = false) {
    let ok = BANTER.filter((scene) => scene.every(([id, text]) => presentIds.includes(id) && this.fits(text)));
    const kin = ok.filter((scene) => scene.some(([a]) => scene.some(([b]) => KIN[`${a}>${b}`])));
    if (family && kin.length) ok = kin;
    else family = false;
    return ok.length ? this.draw(`banter/${family}/${[...presentIds].sort().join()}/${this.away.join()}`, ok) : null;
  }
}

/** Which words go with a bet. Bluffs usually sound like bluffs, not always. */
export function betLine(bluff, rng = Math.random) {
  return rng() < (bluff ? 0.6 : 0.12) ? 'bluff' : 'raise';
}

/** Three of a suit, a pair, or four close ranks on the board. */
export function isScary(board) {
  if (board.length < 3) return false;
  const suits = [0, 0, 0, 0];
  board.forEach((c) => suits[c.s]++);
  const ranks = [...new Set(board.map((c) => c.r))].sort((a, b) => a - b);
  const run = ranks.some((r, i) => i + 3 < ranks.length && ranks[i + 3] - r <= 4);
  return Math.max(...suits) >= 3 || ranks.length < board.length || run;
}

// ---------- drinks and Nigel ----------

const EXTRAS = {
  rae: {
    drink: ['Winner drinks. I don\'t make the rules. I do.', 'Pour it like you mean it.', 'Hydration. Sort of.'],
    tipsy: ['I can feel my tattoos. All of them.', 'I love you guys. I\'m still taking your money.', 'Is the table moving or am I just winning?'],
    nigel: ['Nigel, stop looking at my cards.', 'That cat knows what I\'m holding.'],
    loreReact: ['Gretchen. It is poker night.', 'So which one am I? Choose carefully.', 'I\'d be the alpha. Obviously. Look at me.'],
    starReact: ['Tara, I will fold YOU.', 'Just tell Tara something so we can play.', 'Pick one. Any sign. I am begging.'],
  },
  ashley: {
    drink: ['Oh! A drink? For me? Yay!', 'Just a tiny sip. Hee.', 'Cheers, everyone! Sorry, too loud?'],
    tipsy: ['I love you all SO much. Is that weird?', 'I\'m not scared of anything! Wait, what was that?', 'Everything is sparkly! Are you sparkly?'],
    nigel: ['Nigel! Hi, baby! Can I pet him?', 'Nigel blinked at me! He likes me!'],
    loreReact: ['Ooh, I like the blanket nests!', 'Which one am I? Don\'t say. Do say!', 'Gretchen, this is so cozy!'],
    starReact: ['I\'m a Pisces! Sorry, was I meant to say?', 'Tara, can I just whisper it?'],
  },
  gretchen: {
    drink: ['Ooh, a winner\'s tipple!', 'Just a splash, dear. Keep splashing.', 'To my own good fortune!'],
    tipsy: ['My glasses have gone all swimmy.', 'I love this table. I love THAT table. Oh.', 'Who gave the floor a tilt?'],
    nigel: ['Nigel, sweetie, come see your auntie.', 'Such a handsome stripy boy!'],
    loreReact: ['Thank you for asking. No one asked.', 'I have diagrams if anyone\'s interested.'],
    starReact: ['I\'m whatever makes you happy, dear.', 'Is it rising or falling? I forget.'],
  },
  tara: {
    drink: ['I drink to the version of me who lost.', 'The glass requested me.', 'Liquid prophecy.'],
    tipsy: ['I can hear colours and they are all bluffing.', 'Nigel and I have switched places.', 'The floor is a suggestion.'],
    nigel: ['Nigel is a Scorpio. He told me.', 'The cat and I have an arrangement.'],
    loreReact: ['Omegas are a water sign. Don\'t argue.', 'I knew a beta once. He was a Virgo.'],
    starReact: ['You will answer eventually.', 'I\'m not upset. I\'m charting.'],
  },
};
for (const [id, byKey] of Object.entries(EXTRAS)) Object.assign(LINES[id], byKey);

/** Gretchen's lectures. Fandom world-building only, kept family friendly. */
export const LORE = [
  'Omegaverse primer! Everyone\'s an Alpha, a Beta or an Omega. On top of boy or girl!',
  'Alphas are the bossy protective ones. Think Rae with a clipboard.',
  'Betas are the steady ones. Somebody has to remember to pay the electric bill.',
  'Omegas are often the heart of the pack. Sensitive, clever, and very into soft blankets.',
  'Everyone has a scent! Pine, vanilla, rain on pavement. It says how they\'re feeling.',
  'Omegas build nests: pillows, blankets, a jumper stolen from someone they like.',
  'Scent blockers are for people who\'d rather their feelings didn\'t fill the lift.',
  'A pack is a chosen family. Like us, but with more growling and better communication.',
  'Alphas have an "Alpha voice" that makes people listen. Rae\'s could stop traffic.',
  'A bond mark means a pair can sense each other\'s moods. I\'d hate that at poker.',
  'Some stories have secret Omegas posing as Betas. Terribly dramatic. I adore it.',
  'It all grew out of fan fiction. Writers kept borrowing each other\'s rules. Community!',
  'Purring! Some of them purr when content. Nigel is, therefore, an honorary Omega.',
  'Every author changes the rules, so if someone says "that\'s not canon," there isn\'t one.',
  'Suppressants show up a lot. They let a character hide their designation at work.',
  '"Designation" is the polite word for which one you are. Never ask at a dinner party.',
  'Found family is the real appeal, dears. That and everybody smelling lovely.',
];

/** Tara's question, one tier angrier at a time. */
export const STAR_SIGN = [
  ['So, friend. What\'s your star sign?', 'Before we go on: what\'s your sign?', 'Quick one. When\'s your birthday?'],
  ['You didn\'t answer. Star sign?', 'I\'m still wondering about your sign.', 'You fold like a Cancer. Are you a Cancer?'],
  ['Why won\'t you tell me your sign?', 'Only a Gemini would dodge this long.', 'Month. Just give me the month.'],
  ['WHAT. IS. YOUR. SIGN.', 'I have charts laid out and a BLANK where you go.', 'Are you a Capricorn? BLINK. IF. CAPRICORN.'],
  ['TELL ME YOUR SIGN OR I FLIP THIS TABLE.', 'MERCURY IS IN RETROGRADE AND SO IS MY PATIENCE!', 'SIGN! SIGN! SIIIIIGN!', 'I WILL READ YOUR CHART FROM YOUR DENTAL RECORDS!'],
];

/** Gets angrier the longer the game runs. */
export const starTier = (handNo) => Math.min(STAR_SIGN.length - 1, Math.floor((handNo - 1) / 3));

// ---------- Tony, and nights at Mrs. Murphy's ----------

LINES.tony = {
  deal: ['My deal! I have a great feeling for ALL of us.', 'Fresh cards, fresh start. Love that for us!', 'Everybody\'s a winner until the river, amigos of mine!', 'Ante\'s in! Money well spent already.'],
  fold: ['Fold! And honestly? Great decision by me.', 'Not this one. Next one\'s gonna be beautiful.', 'I\'m out, but I\'m cheering so hard.', 'Saving my energy for something amazing!'],
  check: ['Check! What a lovely moment.', 'Check. Look at us, all having fun.', 'No rush! Good things take time.'],
  call: ['I believe in this hand. Call!', 'Call! Let\'s see something wonderful.', 'You know what? Yes. Always yes.', 'I\'m in! This is the best part.'],
  raise: ['Raise! Out of pure joy.', 'I feel fantastic, so up we go!', 'Let\'s make this pot a little happier!', 'Raising, with love and respect.'],
  bluff: ['Raise! I have never felt better about anything!', 'This is great. This is SO great. Raise!', 'Trust the smile! Raise!'],
  allin: ['All in! What a time to be alive!', 'Everything! I regret nothing in advance.', 'All of it! Win or lose, I had a blast.'],
  win: ['YES! And you all played beautifully!', 'What a hand! What a night! What a crowd!', 'I\'d like to thank everyone for believing.', 'Next round\'s on me!'],
  steal: ['You\'re all so generous. Thank you!', 'Aw, you let me have it? Best friends ever.'],
  lose: ['Great hand! Seriously, I\'m so proud of you.', 'That was awesome to watch.', 'I lost chips and gained a memory!', 'You earned that. Love it.'],
  reactRaise: ['Look at {who} go! Incredible!', '{amt}! That\'s what confidence looks like!', 'Yes, {who}! Live your dreams!'],
  reactFold: ['Smart fold, {who}! So wise.', 'You\'ll get the next one, {who}!'],
  board: ['Gorgeous cards. Just gorgeous.', 'That one\'s good for somebody, and I love that!', 'I like this board. I like every board.'],
  scary: ['Ooh, exciting! Anything can happen!', 'This is the good stuff, people!'],
  hurry: ['Take all the time you need, champ!', 'No pressure! You\'re doing amazing.'],
  poke: ['High five!', 'Yes, the ponytail has its own fan club.', 'You\'re doing great today, you know that?'],
  out: ['What a ride! I had the best time.', 'I\'m out! Still the best night this week.'],
  humanOut: ['Hey. You were amazing. Truly.', 'Chin up! I\'d play with you any day.'],
  blinds: ['Blinds up! More to win. Fantastic!'],
  humanRaise: ['Ooh, {amt}! I love your energy!', 'Go on, superstar!'],
  humanFold: ['Great discipline! Proud of you.', 'Next hand has your name on it!'],
  humanWin: ['YOU did that! Incredible!', 'I knew you had it in you!'],
  drink: ['Cheers to everybody at this table!', 'Sláinte! Did I say it right? I love it.'],
  tipsy: ['I love this pool table. What a table.', 'You guys. YOU GUYS. You\'re my favorites.', 'Everything\'s spinning, and it\'s spinning nicely!'],
  nigel: ['Nigel! Best cat I never met!'],
  loreReact: ['I learned something today. Thank you!', 'Do I get a scent? I hope it\'s nice.', 'Love a passion. Tell me more!'],
  starReact: ['Leo! Or whatever makes you happy!', 'Tara, your enthusiasm is inspiring.'],
  pub: ['Mrs. Murphy\'s! My favorite place on Earth.', 'Best pool table I ever lost money on!', 'This pub has SUCH good energy.'],
};

const PUB_LINES = {
  rae: ['Who racked these chips? Me. I did.', 'Mrs. Murphy knows my order. It\'s trouble.', 'Loser feeds the jukebox.'],
  ashley: ['A real pub! I\'ve only been here twice!', 'I\'ll get the next round! If that\'s okay.', 'Darts after? I\'m terrible! Fun, though!'],
  gretchen: ['A pub! I wore my drinking earrings.', 'Mrs. Murphy does a lovely stew.', 'I was a darts champion, you know. Once.'],
  tara: ['This pub was built on a ley line.', 'The eight ball told me to raise.', 'Mrs. Murphy is a Sagittarius. I checked.'],
};
for (const [id, lines] of Object.entries(PUB_LINES)) LINES[id].pub = lines;

BANTER.push(
  [['tony', 'This is my favorite night of the week!'], ['rae', 'You said that yesterday.'], ['tony', 'And I meant it!']],
  [['ashley', 'Tony, you\'re so nice it makes me nervous!'], ['tony', 'Nervous is just excited in a hat!']],
  [['gretchen', 'Lovely ponytail, Tony.'], ['tony', 'Lovely everything, Gretchen!']],
  [['tara', 'Tony. Your sign.'], ['tony', 'Whichever one gets a hug!']],
  [['rae', 'Tony, I\'m taking all your chips.'], ['tony', 'What a goal! I support you.']],
);

LINES.seamus = {
  deal: ['My deal. The night is dark and full of cards.', 'Right, gather round, lords and ladies.', 'Shuffled like me uncle. A true maester.'],
  fold: ['I bend the knee.', 'Folding. I\'ve seen how weddings go.', 'Take it. I\'m off to the Wall.'],
  check: ['Check. I hold the door.', 'Check. Waiting, like for that last book.', 'Check, grand.'],
  call: ['Call. A Seamus always pays his debts.', 'Call. I know nothing, so why not?', 'I\'ll ride with you to the end. Call.'],
  raise: ['Raise! Dracarys!', 'I\'m claiming the Iron Throne. Raise.', 'Up it goes, like a dragon over King\'s Landing.'],
  bluff: ['I\'ve three dragons under here. Honest.', 'Would a Lord of Winterfell lie to you?', 'This hand\'s Valyrian steel, so it is.'],
  allin: ['All in! For the North!', 'Me whole kingdom. Tell Westeros I tried.', 'All in. Release the dragons!'],
  win: ['The North remembers! And so will you.', 'King of the Seven Kingdoms! And the kitchen.', 'Better ending than season eight!'],
  steal: ['No army? Then the castle\'s mine.', 'You all fled faster than a wildling.'],
  lose: ['Shame. Shame. Shame.', 'A Red Wedding, that was.', 'Worse than season eight, that.'],
  reactRaise: ['{who} is after the throne!', '{amt}? A Lannister sum, that.'],
  reactFold: ['{who} has taken the black.', '{who} fled beyond the Wall.'],
  board: ['I drink and I read the board.', 'Winter\'s comin\'. Or a flush.'],
  scary: ['That\'s a White Walker of a board.', 'Something wicked north of the Wall.'],
  hurry: ['I\'ve waited shorter for George\'s next book.', 'Take your time. Winter has.'],
  poke: ['Unhand the King in the North.', 'Did I tell you me goat could\'ve been a dragon?'],
  out: ['My watch has ended.', 'Off to the Wall with me.'],
  humanOut: ['Ah. In this game you win or you go home.', 'A fine knight fell today.'],
  blinds: ['Blinds up. Winter is comin\'.'],
  humanRaise: ['{amt}! Who made you Mother of Dragons?', 'A bold claim to the throne!'],
  humanFold: ['Bent the knee early, eh?', 'Hodor would\'ve played that one.'],
  humanWin: ['Arise, champion of the realm!', 'Fair play, Your Grace.'],
  drink: ['I drink and I know things!', 'To the realm! Sláinte!'],
  tipsy: ['I love ye all more than dragons.', 'Am I the three-eyed raven? I see two of you.'],
  nigel: ['Nigel\'s the direwolf of this house.'],
  loreReact: ['Gretchen, you\'re a maester of this.', 'Is this older than Targaryen history?'],
  starReact: ['Born under the sign of the dragon.'],
  pub: ['A tavern worthy of King\'s Landing.', 'Me and this pool table held the Wall once.'],
};

LINES.austin = {
  deal: ['My deal. Perfectly randomized.', 'Shuffled seven times. That\'s optimal.'],
  fold: ['The numbers say no.', 'Folding. Statistically smart.'],
  check: ['Check. Calculating.', 'Check for now.'],
  call: ['Call. The odds are fine.', 'I\'ve run it. Call.'],
  raise: ['Raise. I have a model.', 'Raising. Trust the data.'],
  bluff: ['This is mathematically a great hand.', 'My spreadsheet insists.'],
  allin: ['All in. The spreadsheet is closed.', 'Everything. Don\'t check my math.'],
  win: ['As projected!', 'I\'d like that noted.'],
  steal: ['Uncontested. Efficient.', 'No callers? Excellent.'],
  lose: ['That was a two percent card!', 'The model has some notes.'],
  reactRaise: ['{who} is off the chart.', '{amt}? Bold sample size.'],
  reactFold: ['Logical, {who}.', '{who} exits the data set.'],
  board: ['Interesting distribution.', 'That changes the numbers.'],
  scary: ['Variance incoming.', 'I need a bigger spreadsheet.'],
  hurry: ['I computed faster in grade school.', 'Any time this quarter.'],
  poke: ['Careful, these are prescription.', 'The curls are natural.'],
  out: ['Out. Recalculating my life.', 'I blame the sample size.'],
  humanOut: ['Good run. I graphed it.', 'Unlucky. Truly, I checked.'],
  blinds: ['Blinds up. Updating.'],
  humanRaise: ['{amt}? Let me run that.', 'Aggressive. Noted.'],
  humanFold: ['Sound decision.', 'Within expected behavior.'],
  humanWin: ['Well played. Annoyingly.', 'That beat my forecast.'],
  drink: ['For hydration purposes.', 'This is data collection.'],
  tipsy: ['Numbers are so beautiful, you guys.', 'I can\'t find my glasses. Oh.'],
  nigel: ['Nigel, you\'re an outlier.'],
  loreReact: ['I have follow-up questions.', 'I\'m not charting that.'],
  starReact: ['Astrology has no error bars.'],
  pub: ['Great pub. Sticky floor, though.', 'This table is off level by a degree.'],
};

LINES.brandon = {
  deal: ['I\'ll call this meeting to order.', 'Dealing. Equal cards for all.'],
  fold: ['I\'ll table that one.', 'No further questions. Fold.'],
  check: ['I yield my time.', 'Check. Under review.'],
  call: ['I\'ll second that. Call.', 'Call. Let\'s hear it out.'],
  raise: ['Motion to raise!', 'I\'m raising. All in favor?'],
  bluff: ['This hand has broad support.', 'I can promise great things here.'],
  allin: ['All in. Full commitment.', 'Everything on the agenda.'],
  win: ['The motion carries!', 'Thank you, thank you.'],
  steal: ['Passed without objection.', 'No opposition? Lovely.'],
  lose: ['We\'ll be revisiting that.', 'I\'ll form a committee about it.'],
  reactRaise: ['{who} has the floor, apparently.', '{amt}? That needs a vote.'],
  reactFold: ['Noted, {who}.', '{who} abstains.'],
  board: ['That\'s on the record now.', 'A new development.'],
  scary: ['This calls for an emergency session.'],
  hurry: ['Is this a filibuster?', 'The chair is waiting.'],
  poke: ['Happy to shake hands.', 'No ribbon to cut? Shame.'],
  out: ['My term has ended.', 'I concede, graciously.'],
  humanOut: ['Thank you for your service.', 'You ran a good campaign.'],
  blinds: ['Blinds up. It\'s in the budget.'],
  humanRaise: ['{amt}! Ambitious proposal.', 'You have my attention.'],
  humanFold: ['A measured response.', 'We can reconvene next hand.'],
  humanWin: ['The people have spoken.', 'Congratulations to my opponent.'],
  drink: ['To the city!', 'One for the constituents.'],
  tipsy: ['I declare this Friday forever.', 'Every chip gets a vote!'],
  nigel: ['Nigel has my full endorsement.'],
  starReact: ['My office has no comment on signs.'],
  pub: ['Great local business here.', 'I should visit more neighborhoods.'],
};

LINES.timothee = {
  deal: ['I\'m dealing. Very moody.', 'Cards. Act one.'],
  fold: ['I\'m stepping out of this scene.', 'Fold. Quietly devastating.'],
  check: ['Check. Long pause.', 'Check, wistfully.'],
  call: ['Call. My character would.', 'I\'m in. Feel the tension.'],
  raise: ['Raise. With feeling.', 'Higher. More drama.'],
  bluff: ['I\'ve never been more sincere.', 'Look into my eyes. Great hand.'],
  allin: ['All in. This is my big scene.', 'Everything. Cue the strings.'],
  win: ['I\'d like to thank the river.', 'Wow. I didn\'t prepare a speech.'],
  steal: ['No notes? Incredible.', 'The audience is speechless.'],
  lose: ['That\'s a tragic third act.', 'I felt that. Deeply.'],
  reactRaise: ['{who}, what a performance.', '{amt}? Such range.'],
  reactFold: ['A graceful exit, {who}.', '{who} leaves the stage.'],
  board: ['Plot twist.', 'Oh, that\'s cinematic.'],
  scary: ['This is the climax, isn\'t it?'],
  hurry: ['Is this a dramatic pause?', 'Take five. Take fifty.'],
  poke: ['No autographs mid-hand.', 'Yes, the hair does that itself.'],
  out: ['Fade to black.', 'I\'ll be in my trailer.'],
  humanOut: ['You were wonderful. Truly.', 'That\'s a wrap for you. Sorry.'],
  blinds: ['Stakes are rising. Love it.'],
  humanRaise: ['{amt}! Chills.', 'You\'re really committing.'],
  humanFold: ['Subtle. I liked it.', 'Saving it for the sequel?'],
  humanWin: ['Bravo!', 'Scene stolen.'],
  drink: ['To the craft!', 'Just one. For the role.'],
  tipsy: ['Is the table acting? It\'s spinning.', 'I love all of you. Not acting.'],
  nigel: ['Nigel is the real star.'],
  starReact: ['I\'m whatever sign gets the part.'],
  pub: ['Very indie film in here.', 'I could brood at this bar all night.'],
};

BANTER.push(
  [['seamus', 'Did I ever tell you about the goat?'], ['austin', 'Four times. I have a tally.'], ['seamus', 'Then you\'ll love the fifth.']],
  [['brandon', 'I propose we all fold.'], ['seamus', 'I propose you buy a round.']],
  [['austin', 'Timothée, your odds are terrible.'], ['timothee', 'Then the story is better.']],
);

LINES.matt = {
  deal: ['My deal. Nobody tell me how to shuffle.', 'Dealing. Carefully, as requested.'],
  fold: ['Fold. The sensible choice.', 'I\'m out. I promised to behave.'],
  check: ['Check. Keeping it calm.', 'Check. No drama.'],
  call: ['Call. I\'ll regret this at home.', 'Fine, I\'ll call.'],
  raise: ['Raise. Don\'t give me that look.', 'Raising. I checked the budget.'],
  bluff: ['I definitely have it. Ask my glasses.', 'Trust the beard.'],
  allin: ['All in. We can discuss it in the car.', 'Everything. The couch awaits.'],
  win: ['That one goes in the holiday fund.', 'See? Sensible pays.'],
  steal: ['No takers? Lovely.', 'I\'ll never show it.'],
  lose: ['I\'m going to hear about that.', 'Well. That was expensive.'],
  reactRaise: ['{who} is going big.', '{amt}? Did anyone clear that?'],
  reactFold: ['Sensible, {who}.', '{who} is out. Wise.'],
  board: ['Hm. Interesting.', 'That changes things.'],
  scary: ['Oh, that\'s trouble.'],
  hurry: ['No rush. We have a sitter.', 'Still thinking? Same.'],
  poke: ['Yes, the beard is real.', 'Careful with the glasses.'],
  out: ['I\'m out. I\'ll go warm up the car.', 'That\'s me done.'],
  humanOut: ['Good game. Sit, have a snack.', 'Unlucky. Truly.'],
  blinds: ['Blinds up. There goes the budget.'],
  humanRaise: ['{amt}? Are you sure about that?', 'Big swing.'],
  humanFold: ['Sensible. I respect it.', 'Good fold.'],
  humanWin: ['Nicely played.', 'Well, that\'s annoying.'],
  drink: ['One. I\'m driving.', 'Cheers.'],
  tipsy: ['I love my wife. Is that obvious?', 'The cards are all blurry and nice.'],
  nigel: ['Hey, Nigel. You get me.'],
  loreReact: ['I\'m not asking follow-ups.'],
  starReact: ['I\'m whatever keeps the peace.'],
  pub: ['Good pub. We should get out more.'],
};

LINES.sian = {
  deal: ['My deal. Watch and learn.', 'Dealing. No complaints allowed.'],
  fold: ['Fold. Obviously on purpose.', 'Not this one.'],
  check: ['Check. Your move.', 'Check, for now.'],
  call: ['Call. I don\'t believe a word.', 'I\'ll see that.'],
  raise: ['Raise. Keep up.', 'Up it goes.'],
  bluff: ['Would I fib? Don\'t answer that.', 'This one\'s very real. Very.'],
  allin: ['All in. No pep talks.', 'Everything. Hold my ring.'],
  win: ['Mine. As predicted.', 'I\'ll be bringing this up for weeks.'],
  steal: ['Nobody? Adorable.', 'You\'ll never find out.'],
  lose: ['I let that happen. Strategically.', 'Rude.'],
  reactRaise: ['{who} thinks that\'ll work?', '{amt}? Big talk.'],
  reactFold: ['{who} bailed. Noted.', 'Run along, {who}.'],
  board: ['Oh, I like that card.', 'Now we\'re talking.'],
  scary: ['Somebody\'s about to be smug.'],
  hurry: ['Today, please.', 'I\'ve planned a whole holiday while waiting.'],
  poke: ['The ring is not for betting.', 'I remember everything, by the way.'],
  out: ['Out? Fine. I\'m judging from here.', 'I\'ll be keeping score.'],
  humanOut: ['Aw. Come sit by me.', 'Hard luck. I mean it, mostly.'],
  blinds: ['Blinds up. Good.'],
  humanRaise: ['{amt}! Look who woke up.', 'Ooh, confident.'],
  humanFold: ['Playing it safe?', 'Giving up so soon?'],
  humanWin: ['Fine, that was good.', 'Don\'t get used to it.'],
  drink: ['To being right.', 'Cheers. I\'m still keeping score.'],
  tipsy: ['I\'m not competitive! I\'m WINNING.', 'I love you all. In ranked order.'],
  nigel: ['Nigel, tell them I\'m right.'],
  loreReact: ['Gretchen, I have notes.', 'Lovely. Moving on.'],
  starReact: ['Already know mine. I won\'t say.'],
  pub: ['This pub owes me a darts rematch.'],
};

LINES.leslie = {
  deal: ['MY deal! Everybody look at me!', 'I\'m dealing, and I\'m dealing FABULOUS.', 'Drumroll, please! No? I\'ll do it myself.'],
  fold: ['I fold! I am DEVASTATED!', 'Goodbye, cards. I loved you so much.', 'I cannot. I literally cannot.'],
  check: ['CHECK! With feeling!', 'Check! Was that dramatic enough?', 'Checking. The suspense is KILLING me.'],
  call: ['CALL! Oh my God, I can\'t look!', 'I\'m calling! Somebody hold me!', 'Yes! YES! A thousand times, call!'],
  raise: ['RAISE! Did everyone see that?!', 'Up, up, UP! I am unstoppable!', 'I\'m raising and I\'m not sorry!'],
  bluff: ['This is the BEST hand of my LIFE!', 'Honey, I am SHAKING. It\'s that good.', 'You do NOT want to see these cards!'],
  allin: ['ALL IN! Tell my story!', 'EVERYTHING! I feel so ALIVE!', 'All of it! Somebody start filming!'],
  win: ['I WON! I\'m crying! Real tears!', 'QUEEN OF THE TABLE! Bow!', 'I would like to thank ME.'],
  steal: ['Too scared? Of little old me?!', 'Nobody?! The POWER I have!'],
  lose: ['Betrayed! By a PIECE OF CARDBOARD!', 'I\'m fine. I\'M SO FINE.', 'This is the worst day of my whole week!'],
  reactRaise: ['{who}! The AUDACITY!', '{amt}?! I need to sit down. I AM sitting!', 'Oh, {who} chose VIOLENCE.'],
  reactFold: ['{who}, noooo! Don\'t leave me!', '{who} folded! The drama of it!'],
  board: ['SHUT UP. Look at that card!', 'I gasped. Did you hear me gasp?', 'Stop it. STOP IT.'],
  scary: ['Oh no. Oh NO. Oh no no no.', 'I can\'t breathe! It\'s so tense!'],
  hurry: ['I am AGING over here!', 'Decide! I have FEELINGS!'],
  poke: ['Watch the highlights, babe!', 'Yes, I am THIS much all the time.', 'You poked me! I\'m telling everyone!'],
  out: ['I\'m out! I\'ll never recover!', 'Remember me as I was. Gorgeous.'],
  humanOut: ['No! My favorite person! GONE!', 'Come here, I\'m hugging you too hard.'],
  blinds: ['Blinds are UP! Everybody panic!'],
  humanRaise: ['{amt}?! Who ARE you?!', 'Oh, you want the SMOKE!'],
  humanFold: ['Folding?! Where is your PASSION?', 'You\'re leaving me here ALONE?'],
  humanWin: ['ICONIC! I\'m obsessed with you!', 'I\'m furious! And so proud!'],
  drink: ['CHEERS! To me! And fine, to you!', 'A toast! I prepared a speech!'],
  tipsy: ['I love you. No, listen. I LOVE you.', 'This room is spinning FOR ME.'],
  nigel: ['NIGEL! My baby! My whole heart!'],
  loreReact: ['Omega? I am obviously the MAIN character.'],
  starReact: ['Guess! GUESS! It\'s the loud one!'],
  pub: ['Mrs. Murphy! Your QUEEN has arrived!', 'Somebody put my song on the jukebox!'],
};

BANTER.push(
  [['leslie', 'Ashley, I have NEVER been this stressed.'], ['ashley', 'Me too! Let\'s breathe together!'], ['leslie', 'IN! OUT! STILL STRESSED!']],
  [['rae', 'Leslie. Indoor voice.'], ['leslie', 'This IS my indoor voice!']],
  [['gretchen', 'Leslie, would you like some tea?'], ['leslie', 'I would DIE for some tea!']],
);

// ---------- the family ----------

// What a spouse or sister says when the other one bets big or folds.
// `speaker>about`. These are said to them, so they also work when they're you.
export const KIN = {
  'matt>sian': {
    raise: ['Honey. That was the holiday money.', 'My wife, everyone. No fear.', 'We talked about this, love.'],
    fold: ['It\'s okay, love. I\'ll win it back for us.', 'Wow. You folded. Are you feeling okay?'],
  },
  'sian>matt': {
    raise: ['Matthew. Put. It. Down.', 'Oh, NOW you\'re brave? You wouldn\'t pick a paint color.', 'That\'s our money, you bearded menace.'],
    fold: ['Folding again? I married a folding chair.', 'Good boy. Very sensible.', 'You always fold. Ask our laundry.'],
  },
  'tara>sian': {
    raise: ['Mum said you have to share.', 'You did this with my sweater too. Just TOOK it.', 'Classic middle child behavior.', 'Oh, raising? Like you raised my blood pressure?'],
    fold: ['Quitter. I ran a whole marathon.', 'Fold like you folded on doing the dishes.', 'Mum would be so disappointed.'],
  },
  'sian>tara': {
    raise: ['Take the medal off before you lose it in the pot.', 'You ran ONE marathon. Calm down.', 'I\'m telling Mum.', 'You copied my hair AND my betting?'],
    fold: ['Twenty-six miles, and you can\'t finish one hand?', 'Giving up? Where was this at mile two?', 'You always were the dramatic one.'],
  },
};

BANTER.push(
  [['matt', 'Love, do you have good cards?'], ['sian', 'Would I tell you?'], ['matt', 'You told me in our vows you would.']],
  [['sian', 'Did you feed the dog before we left?'], ['matt', 'Define "fed."'], ['sian', 'Matthew.']],
  [['matt', 'You look great tonight.'], ['sian', 'I\'m still raising you.'], ['matt', 'Worth a try.']],
  [['sian', 'We\'re leaving at ten.'], ['matt', 'You said that at eight.'], ['sian', 'And I\'ll say it at midnight.']],
  [['sian', 'Tara, that\'s my top.'], ['tara', 'You left it at Mum\'s. In 2019.'], ['sian', 'So you ADMIT it.']],
  [['tara', 'Did I mention I ran a marathon?'], ['sian', 'You\'re WEARING the medal.'], ['tara', 'So you noticed.']],
  [['sian', 'Mum likes me better.'], ['tara', 'The stars disagree.'], ['sian', 'The stars weren\'t at Christmas.']],
  [['tara', 'You never call me.'], ['sian', 'You answer in horoscopes!'], ['tara', 'Very Scorpio of you.']],
  [['matt', 'Can you two not do this tonight?'], ['sian', 'Stay out of it.'], ['tara', 'Yeah, Matt. Stay out of it.']],
);

// ---------- roommates ----------

// Lines that name a housemate are only spoken when that housemate is at the table.
LINES.leslie.deal.push('Roomies! Ashley! Seamus! WATCH ME!');
LINES.leslie.win.push('Seamus, I can make rent! Ashley, look!');
LINES.leslie.lose.push('Ashley, avenge me! Seamus, hold my purse!');
LINES.ashley.win.push('Leslie! Seamus! I won a thing!');
LINES.ashley.hurry.push('No rush! Leslie takes way longer in our bathroom.');
LINES.seamus.lose.push('Don\'t tell Leslie. She\'ll cry for me.');
LINES.seamus.deal.push('Go gentle on our Ashley. She says sorry to the toaster.');
LINES.tara.win.push('Rae, Gretchen, the flat foretold this.');
LINES.rae.win.push('Tara, Gretchen: I\'m picking the thermostat.');
LINES.gretchen.win.push('Roomies, pancakes are on me tomorrow!');

Object.assign(KIN, {
  'leslie>ashley': { raise: ['ASHLEY RAISED?! Who ARE you?!', 'My shy little roomie! I\'m SO PROUD!'], fold: ['Ashley, babe, you\'re allowed to BET!', 'Folded again! Okay, that\'s adorable.'] },
  'leslie>seamus': { raise: ['Seamus! That\'s the RENT!', 'Look at my roommate, being a KING!'], fold: ['Seamus, fight for your throne!', 'You give up like you give up on dishes!'] },
  'ashley>leslie': { raise: ['Leslie! You\'re so brave! Too brave!', 'Eek, roomie! That\'s a lot!'], fold: ['Aww, Leslie! Hug after?', 'It\'s okay, roomie! I\'ll cheer for you!'] },
  'ashley>seamus': { raise: ['Seamus! Wow! Um, is that the grocery money?', 'Go, roomie! But also, please don\'t.'], fold: ['Aww, Seamus! You\'ll get the next one!', 'It\'s okay! The bins are still yours, though.'] },
  'seamus>leslie': { raise: ['Our Leslie has woken the dragons!', 'Easy, Khaleesi. We share these walls.'], fold: ['A quiet Leslie? Winter truly is comin\'.', 'Never seen ye leave a party early.'] },
  'seamus>ashley': { raise: ['Our Ashley raised! Hide, everyone!', 'When that one bets, lads, she means it.'], fold: ['Grand, Ashley. Live to fight another day.', 'She\'s gone quiet again. Bless her.'] },
  'tara>rae': { raise: ['Roomie, your moon sign says no.', 'Is this about the bathroom schedule?'], fold: ['Rae folded. Check the flat for ghosts.', 'You fold laundry less than that.'] },
  'tara>gretchen': { raise: ['Gretchen! You never raise at home.', 'My roommate has been possessed. Lovely.'], fold: ['Go run yourself a bath, then.', 'The banana bread needs you anyway.'] },
  'rae>tara': { raise: ['You can\'t even raise the blinds at home.', 'Bold, for someone who owes me rent.'], fold: ['Fold the laundry next, roomie.', 'Did the spoon tell you to?'] },
  'rae>gretchen': { raise: ['Gretchen! Who taught you that? Me?', 'Roomie\'s got teeth tonight.'], fold: ['Go on, go check the oven.', 'You always fold. Except fitted sheets.'] },
  'gretchen>tara': { raise: ['Tara, dear, that\'s your share of the rent!', 'Ooh, my roomie\'s feeling cosmic!'], fold: ['Never mind, love. There\'s soup at home.', 'Saving yourself for chores, dear?'] },
  'gretchen>rae': { raise: ['Rae, is that the electric bill money?', 'She practises that face in our hallway.'], fold: ['Come sit, roomie. Have a biscuit.', 'Oh, Rae. I\'ll do your dishes tonight.'] },
});

BANTER.push(
  [['leslie', 'Who ate my leftovers?!'], ['seamus', 'A man has no name. Or leftovers.'], ['ashley', 'Um. It was me. I\'m so sorry!']],
  [['ashley', 'Um, rent\'s due Friday? No pressure!'], ['seamus', 'The Iron Bank can wait.'], ['ashley', 'Okay! Sorry for asking!']],
  [['leslie', 'I redecorated the living room!'], ['ashley', 'Ooh! Is it pink? Please say pink!']],
  [['seamus', 'Movie night tomorrow? Dragons.'], ['leslie', 'AGAIN?! I mean YES!']],
  [['leslie', 'Seamus, you snore like a dragon!'], ['seamus', 'Highest compliment in this house.']],
  [['rae', 'Who keeps moving the thermostat?'], ['gretchen', 'I was chilly, dear.'], ['tara', 'Mercury was chilly.']],
  [['tara', 'I saged the bathroom.'], ['rae', 'So THAT set off the alarm.']],
  [['gretchen', 'I made soup for the house.'], ['tara', 'I put a crystal in it.'], ['rae', 'Ordering pizza.']],
  [['rae', 'Tara, your plants are on my bed.'], ['tara', 'They asked to be.']],
  [['gretchen', 'Chore chart says it\'s your turn, Rae.'], ['rae', 'Winner of this hand skips it.']],
);

// Things anyone might say about where they are.
export const VENUE_LINES = {
  boat: [
    'Is the table rocking, or is it me?', 'Look at that wheel all lit up.', 'Nobody drop a chip overboard.',
    'I did not bring my sea legs.', 'Lake breeze. Lovely. My cards are moving.', 'Wave! Protect the pot!',
    'If I lose, I’m swimming home.',
  ],
  casino: [
    'No windows, no clocks. Suspicious.', 'Now this is a real table.', 'I can hear a slot machine calling me.',
    'Act natural. We look very professional.', 'This felt is nicer than my couch.', 'Last table. No pressure.',
    'Somebody comp me a sandwich.',
  ],
};

// ---------- the family: Tara, Sian and Gretchen's aunts, uncles and cousin ----------

// Megan and John are Gretchen's parents. Kaela and Andy live in South Korea and
// are Delaney's parents; her twin, Teague, never comes to the table. Casey is
// everybody's uncle, and California sober.

LINES.megan = {
  deal: ['My deal! Who wants cards? Who wants a drink? Who wants BOTH?', 'Shuffling! Are you comfy? Are you hydrated? With wine?', 'Cards coming! Did everyone eat? Did YOU eat? Eat a chip. Not that one.', 'I\'m dealing, babe! First time? Nervous? Don\'t be!'],
  fold: ['I fold! Who needs a top-up? You? YOU?', 'Nope! Folding! More time to pour. Who\'s empty?', 'Ugh, fold. Want to see those cards? No, you don\'t.', 'Fold! Somebody talk to me. How\'s work? How\'s your mother?'],
  check: ['Check! Now, where did you get that shirt?', 'Check! Is it my turn to talk? It\'s ALWAYS my turn to talk!', 'Check, check, check! Is this thing on?'],
  call: ['Call! Why not? Why NOT? Name one reason!', 'I\'m calling! Are we having fun? We\'re having FUN!', 'Call! Do I know what I\'m doing? Does anybody?', 'Sure, I\'ll call! Is that a lot? Don\'t tell John.'],
  raise: ['RAISE! Did you see that? Did everybody see that?', 'I\'m raising, sweetie! Are you scared? You look scared! Cute!', 'Up we go! Who\'s coming with me? Anyone? You? Yes?', 'Raise! Is it a big night? It\'s a BIG night!'],
  bluff: ['Raise! I have it! Why are you looking at me like that?', 'Big bet! Totally normal! Is it hot in here? Is it just me?', 'I am NOT bluffing! Who said bluffing? Was it you?', 'Raise! Ha! Ha ha! Why would I lie? Do I look like a liar?'],
  allin: ['ALL IN! Somebody pour me something! Are you pouring? POUR!', 'Everything! Am I kidding? I am NOT kidding!', 'All in, baby! Is this how it ends? Fabulously?'],
  win: ['I WON! Drinks for everyone! Who\'s in? EVERYONE\'S in!', 'Mine! All mine! Should I dance? I\'m going to dance.', 'WINNER! Somebody take a picture! Is my hair okay?', 'Woo! Who had me winning that? Nobody? Rude! Cheers!'],
  steal: ['Nobody? NOBODY? Was it the hair? It\'s the hair.', 'You all ran! Why? Am I too much? I\'m too much!'],
  lose: ['NO! Why? Why would the cards DO that to me?', 'Oh, that\'s rude! Is that allowed? John, is that allowed?', 'I lost? Me? Well! Who wants a refill? I do.', 'Ugh! Fine! Good hand! Are you happy? You look happy!'],
  reactRaise: ['{who}! What is THAT? Are you okay? Who are you?', '{amt}?! Who taught you that? Was it me? It was me!', 'Ooh, {who}, look at you! Big night? Big night!', '{amt}? Honey, is that real? Can I see? Just a peek?'],
  reactFold: ['{who}, no! Why? Stay! Have a drink at least!', 'Bye, {who}! Want a top-up while you sulk?', '{who} folded? Tired? Bored? Talk to me!'],
  board: ['Ooh! New card! Is that good? Is it good for ME?', 'Look at that! Somebody\'s happy! Is it you? It\'s you!', 'What IS that? Do we like that? I think we LOVE that!'],
  scary: ['Ooh, this board! Who\'s sweating? Is it you?', 'Oh, it got QUIET. Why is it quiet? Who\'s got something?'],
  hurry: ['Hello? Are you asleep? Should I sing? I\'ll sing!', 'Decide, babe! My drink is getting warm!', 'Any day now! Do you need a sip? A snack? A hug?'],
  poke: ['Hi! Hi! Do you like the hair? It\'s natural! Mostly!', 'You poked me! Are we friends now? We\'re friends now!', 'Is that a new haircut? Who did it? Can I have their number?'],
  out: ['I\'m OUT? Fine! Who wants to dance with me?', 'Busted! Who cares! Is there more wine? There\'s more wine.'],
  humanOut: ['No! Not you! Come sit by me! Want a drink? Two?', 'Aww, sweetie! A hug? A drink? A hug AND a drink?'],
  blinds: ['Blinds are up! Does that mean more drinks? I say yes!', 'Higher blinds! Are we scared? I\'m not scared! Cheers!'],
  humanRaise: ['{amt}?! Who ARE you? Where have you been all night?', 'Ooh, you raised! Do you have it? You do! Do you?', '{amt}! I love this for you! Is it a bluff? Tell me!'],
  humanFold: ['You folded? Why? Was it bad? Show me! No? Rude!', 'Aww! Okay! Drink while you wait? Yes? Yes!'],
  humanWin: ['YOU WON! I knew it! Did I know it? I knew it!', 'Look at you! Shots? Is it shots? It\'s shots!'],
  drink: ['For ME? Oh, you shouldn\'t have! Keep going! Fill it!', 'A winner\'s drink! Cheers, everybody! Clink! CLINK!', 'Is this the good stuff? It\'s ALL the good stuff tonight!'],
  tipsy: ['I love you. I love YOU. Have we met? I love you!', 'Who moved the table? Was it you? Put it back, sweetie!', 'Is it karaoke now? It FEELS like karaoke now!'],
  nigel: ['Nigel! Does he want a drink? Does Nigel drink? NIGEL!', 'Is that cat judging me? Nigel, are you judging me?'],
  loreReact: ['Wait, what am I? An alpha? Am I in a pack? Am I THE pack?', 'Gretchen, baby, where do you learn this? Online? Where?', 'Do I have a scent? What is it? Is it wine? It\'s wine.'],
  starReact: ['Tara, sweetie, ask ME! I\'m a Leo! Obviously!', 'Just tell her! Are you a Gemini? You\'re a Gemini.'],
  pub: ['Mrs. Murphy! Another round! For the table? For YOU? Yes!', 'Who\'s on darts? Who\'s on the jukebox? Who\'s buying?', 'Is this the pub? Is it MY pub now? It\'s my pub now!'],
};

LINES.john = {
  deal: ['My deal. Fun fact: shuffling is a lot like rebalancing a portfolio.', 'Dealing! Did I mention Gretchen got promoted? I\'ll mention it again.', 'Cards out. Think of the ante as a long-term investment.', 'Dealing. In this market, everyone gets two cards. Fair is fair.'],
  fold: ['Fold. Cut your losses early. That\'s Finance 101.', 'I\'m out. Never chase a falling stock. Or a falling hand.', 'Folding. That\'s not quitting, that\'s risk management.', 'Fold. Remind me to tell you about my 401(k). Long story.'],
  check: ['Check. Holding steady, like a good bond.', 'Check. Have I told you about compound interest? Sit down.', 'Check. Let the market come to me.'],
  call: ['Call. The ROI on curiosity is excellent.', 'I\'ll call. Diversification is key, and so is seeing the river.', 'Call. You know what a call is like? An option. Let me explain.', 'Calling. Gretchen says I talk too much. Anyway. Call.'],
  raise: ['Raise. That\'s what we call a strategic position.', 'I\'m raising. Bullish on these cards. Very bullish.', 'Raise. I did a deal like this in 2009. Went great.', 'Up she goes. Like my portfolio. Mostly.'],
  bluff: ['Raise. Strong fundamentals. Very strong. Trust me, I\'m in finance.', 'This hand is blue chip. Triple A rated. Don\'t look at me.', 'Raise! Ha! Long story, but these cards are a sure thing.', 'Raise. Totally safe investment. No risk. None. Why?'],
  allin: ['All in. In finance, we call that a bold allocation.', 'Everything goes in. Don\'t tell my financial advisor. That\'s me.', 'All in! Megan, honey, this is fine. It\'s diversified. Sort of.'],
  win: ['And THAT is a return on investment!', 'Winner! I\'ll be reinvesting these. Probably in snacks.', 'Ha! Quarterly earnings are UP, people!', 'Gretchen, did you see that? Your old dad still has it!'],
  steal: ['No takers? Hostile takeover complete.', 'Uncontested. Like my last board meeting.'],
  lose: ['Well. That\'s a market correction.', 'Ouch. Down twenty percent. We hold. We always hold.', 'Lost it. Still, the long-term outlook is excellent.', 'Lesson learned. That goes in my quarterly report.'],
  reactRaise: ['{who} raised {amt}. Aggressive growth strategy. I respect it.', '{amt}? {who}, have you spoken to an advisor?', 'Ooh, {who} is going long! Bold!', '{amt}! That\'s a whole retirement contribution right there.'],
  reactFold: ['Smart exit, {who}. Sell high, sleep well.', '{who} cashes out. Very sensible. Very liquid.', 'Good fold, {who}. Reminds me of a deal I did in Denver...'],
  board: ['Interesting. That card changes the whole outlook.', 'New card! Kind of like a surprise dividend.', 'Ah, the board. Like a board meeting. Less shouting.'],
  scary: ['Whoa. That board is more volatile than crypto.', 'That board is a bear market. Everybody hold on.'],
  hurry: ['Take your time. Interest is compounding while you think.', 'No rush. I\'ll tell you about my portfolio meanwhile. So, bonds.', 'Time is money, friend. I can show you the spreadsheet.'],
  poke: ['Yes, it\'s shiny. Solar panel for a money machine.', 'Careful, that\'s a dad. Want to hear about my kid?', 'Hi! You have the face of someone who should open a savings account.'],
  out: ['I\'m out. Fully liquidated. Even good portfolios have bad quarters.', 'Busted. I\'ll be over here, reviewing my strategy. Out loud.'],
  humanOut: ['Tough break. Want some free financial advice? Too late? Okay.', 'Chin up. Every great investor has lost it all once.'],
  blinds: ['Blinds up. Inflation hits everyone, folks.', 'Higher blinds. Cost of living, am I right?'],
  humanRaise: ['{amt}? Now that\'s a confident investor!', 'Bold! You remind me of me at your age. More hair, though.'],
  humanFold: ['Good fold. Protect the principal. That\'s rule one.', 'Smart. Sometimes the best investment is no investment.'],
  humanWin: ['Look at that return! You should be in finance.', 'Well played! I\'m proud of you. I\'m a dad, it slips out.'],
  drink: ['A toast! To compound interest and good company!', 'Thank you! I\'ll treat this as a dividend.'],
  tipsy: ['Did I tell you about Gretchen? She\'s the best. The BEST.', 'I love you all. Have you thought about index funds?', 'My head\'s so shiny, I can see the whole table in it.'],
  nigel: ['Nigel lives rent-free. Smartest guy in the house.', 'That cat has zero expenses. Absolute genius.'],
  loreReact: ['That\'s my girl! Gretchen, you could pitch this to investors.', 'So the packs pool resources? Honey, that\'s just a co-op.', 'Proud dad moment. I understood none of it.'],
  starReact: ['Tara, I\'m a Taurus. The bull. Like the market!', 'Just tell her, friend. It\'s cheaper than arguing.'],
  pub: ['Mrs. Murphy\'s! You know the margins on a pint? Incredible.', 'Darts! A game of precision, like portfolio management.', 'This pub\'s been here forever. Solid long-term asset.'],
};

LINES.delaney = {
  deal: ['My deal. Everyone watch your faces. I am.', 'Dealing. Fun game: I guess your hand before you look.', 'Shuffled. You blinked twice. I\'ll remember that.', 'Cards out. Teague would cheat here. I\'m nicer.'],
  fold: ['Fold. I know what you have, and it beats me.', 'Folding. My cards are bad. Your eyebrows told me.', 'Out. I\'ll just watch everyone. That\'s the fun part.', 'Fold. Not my hand. But it is my information.'],
  check: ['Check. Your turn. Try not to touch your ear.', 'Check. I\'m collecting data.', 'Check. Who just sighed? Interesting.'],
  call: ['Call. You\'re not as sure as you look.', 'I\'ll call. Your hands moved before your chips did.', 'Call. I want to see if I\'m right. I usually am.', 'Call. Quick question: why did you lean back?'],
  raise: ['Raise. And I\'m watching how you take it.', 'I raise. Go on, check your cards again. I saw that.', 'Raise. I\'ve got a read AND a hand. Rare combo.', 'Raising. Let\'s see who looks away first.'],
  bluff: ['Raise. My face is perfectly normal. Stop reading it.', 'Big bet. Don\'t study me. I\'m the one who studies.', 'Raise. Teague taught me this face. It never works.', 'Raise. I have no tells. None. Is my ear red?'],
  allin: ['All in. Read me. I dare you.', 'Everything. I read the table. Now the table reads me.', 'All in. Call it if you think you know me.'],
  win: ['Called it. Literally. I called.', 'I knew you had that. I had better. Sorry!', 'You touched your nose on the turn. Thank you.', 'Win! Teague is going to be SO annoyed.'],
  steal: ['Everyone folded. You were all scared. I saw.', 'Nobody? I\'ll never tell. Okay, it was good. Maybe.'],
  lose: ['I misread you. That never happens. Write it down.', 'Huh. You\'re better at that face than I thought.', 'Okay, you got me. What did I miss? Tell me.', 'Lost. I\'m adding that to my notes on you.'],
  reactRaise: ['{who} raised {amt}. And looked at the chips first. Hm.', '{amt}? {who}, you only stack that neatly when you\'re nervous.', 'Interesting, {who}. You took a breath first.', '{who}, you just smiled. Do you know you smiled?'],
  reactFold: ['Smart, {who}. You were beaten and you knew it.', '{who} folds. Saw that coming two cards ago.', 'Called it. {who} was gone the moment the flop came.'],
  board: ['New card. Three people just looked at their chips.', 'That card helped someone. Their shoulders dropped.', 'Watch the faces, not the card. That\'s the trick.'],
  scary: ['Scary board. Everyone got very still. Very telling.', 'This board is a lie detector. Who\'s sweating?'],
  hurry: ['Long think. That usually means a medium hand.', 'You\'re stalling. Is it a draw? It\'s a draw.', 'Tick tock. Your foot is tapping. I can hear it.'],
  poke: ['You poked me. You also have very honest eyes. Shame.', 'Curls? Yes, real. Your polite smile? Less so.', 'Hi! You fiddle with your hair when you think. Did you know?'],
  out: ['Out. I read everyone but the deck.', 'Busted. Teague will never let me forget this.'],
  humanOut: ['Good game. Free tip: you sit up straight when you bluff.', 'Aw. You played well. You just look up too much.'],
  blinds: ['Blinds up. Now we see who panics.', 'Blinds up. Watch who gets twitchy.'],
  humanRaise: ['{amt}. You checked your cards before that. Interesting.', 'A raise! You didn\'t blink once. Too still, maybe?', '{amt}? You leaned forward. Strong hand, or a show?'],
  humanFold: ['You folded fast. Bad hand. Good for you.', 'Fold. You knew before the bet. I saw.'],
  humanWin: ['Nice! I knew you had it. You stopped fidgeting.', 'You won! You\'re hard to read. I\'m impressed.'],
  drink: ['A winner\'s drink? Watch me read the glass too.', 'Cheers! Fun fact: you all clink with the same hand.'],
  tipsy: ['I can read everyone now. You\'re all thinking "yikes."', 'Wait, do I have a tell? I have a tell. What is it?', 'Teague! Oh. Not here. I miss Teague.'],
  nigel: ['Nigel has the best poker face here. Unreadable.', 'Nigel flicked his tail. Someone at this table is bluffing.'],
  loreReact: ['So scents are tells? Gretchen, that\'s cheating at poker.', 'Wait, how do packs pick who leads? Is there a vote?', 'Cousin, this is weirdly well thought out.'],
  starReact: ['Tara, that face says Scorpio. I\'m just saying.', 'They\'re dodging because they\'re a Leo. Look at them.'],
  pub: ['Watch the darts guy. He bluffs at darts. Somehow.', 'Pool shark at the back. The quiet ones always are.', 'I love this pub. Everyone in here has a tell.'],
};

LINES.kaela = {
  deal: ['My deal! How are you, really? Tell me everything.', 'Dealing! Look how the reds and blacks balance. Lovely.', 'Here you go, love. Is the light okay? Can you see?', 'Shuffling! Did you eat? We\'d have kimchi out by now in Korea.'],
  fold: ['I fold. These cards have no colour story at all.', 'Folding! So, how\'s your week been? Truly?', 'Not for me, love. What are you reading lately?', 'Fold. I\'ll just sketch the table. Do you mind?'],
  check: ['Check! Is everyone warm enough?', 'Check. Do you like that shirt? It really suits you.', 'Check! Ooh, what do you think of my nails?'],
  call: ['Call! What\'s the worst that could happen? Really?', 'I\'ll call. Are you having fun? Tell me you are.', 'Call! It just felt right. Do you trust your gut?', 'Call. Andy, is that a good call? Never mind!'],
  raise: ['Raise! A bold stroke. Every piece needs one.', 'I\'ll raise, love. Does that surprise you?', 'Raise! Warm colours, warm cards. I feel good.', 'Raising! Is that how you do it? It feels right.'],
  bluff: ['Raise! Lovely hand. Really. Why do you ask?', 'I\'m raising! My cards are a masterpiece. Abstract, though.', 'Raise! Don\'t look at my face, look at my earrings.', 'Big bet! Trust me, love. Would an art teacher fib?'],
  allin: ['All in! Sometimes you just fill the whole canvas.', 'Everything! Oh, my heart. Is yours racing too?', 'All in, love. Go big or go back to Korea!'],
  win: ['Oh! Mine? What a lovely surprise!', 'I won! Can I frame this hand?', 'Look at that composition. Perfect balance. Mine!', 'Oh, thank you! Did you enjoy that? I did!'],
  steal: ['Everyone left? Was it my scarf? It\'s a bold scarf.', 'Oh! Thank you, loves. So generous.'],
  lose: ['Oh well! Lovely hand. How did you know?', 'Lost it! But wasn\'t it a pretty pot?', 'Ah. A happy little accident, as they say.', 'Oh, darling, well played! Where did you learn that?'],
  reactRaise: ['{who}, {amt}! Are you sure? Are you okay?', 'Ooh, {who}! Bold! Where\'s that coming from?', '{amt}? What a brave brushstroke, {who}!', '{who}, love, is that a good hand or a brave face?'],
  reactFold: ['Aw, {who}! Next one, love. Want some tea?', '{who}, it\'s okay! How are you feeling?', 'Bye for now, {who}! What would you have done?'],
  board: ['Ooh, what a card! Do you see the colour on that?', 'The board has lovely negative space now.', 'Look at those reds together. Isn\'t that pretty?'],
  scary: ['Oh, that board is all one colour. Too much, isn\'t it?', 'Hm. Lots of tension in this composition. Who\'s nervous?'],
  hurry: ['Take your time, love. Shall I sketch you while you think?', 'No rush! It\'s three in the morning in Korea anyway.', 'Still thinking? That\'s okay. What\'s going on in there?'],
  poke: ['Oh, hello! Where did you get that top? It\'s gorgeous.', 'Hi, love! Your colours are so good. Autumn, maybe?', 'Do you like the hair? Is it too orange? Be honest!'],
  out: ['I\'m out! That\'s okay. I\'ll draw everyone instead.', 'Busted! Who wants a portrait? Free of charge!'],
  humanOut: ['Oh, love! Come here. Are you okay? Want a snack?', 'Aw, good game! What was your favourite hand?'],
  blinds: ['Blinds up! Is that good? Andy says it\'s good.', 'Higher blinds! Is everyone still okay? Water?'],
  humanRaise: ['{amt}! Look at you! How are you so brave?', 'Ooh, a raise! Do you feel good about it? You look good.'],
  humanFold: ['Folding? That\'s fine, love. How are you feeling?', 'Aw! Next time. Can I see what you had? No? Okay!'],
  humanWin: ['You won! Oh, I\'m so happy for you! Are you happy?', 'Well done, love! How did you know? Tell me!'],
  drink: ['Ooh, thank you! Shall we toast? Geonbae!', 'For me? You\'re a sweetheart. Is it the pink one?'],
  tipsy: ['Everything is so colourful. Is it me? It\'s me.', 'I love you all. Has anyone ever tried painting tipsy?', 'What time is it? Is it tomorrow? It\'s tomorrow in Korea.'],
  nigel: ['Nigel! Look at that grey. Pure Payne\'s grey. Gorgeous.', 'Can I paint Nigel? Would he sit for me? Would he?'],
  loreReact: ['Gretchen, this is wonderful! Have you drawn the packs?', 'So which one would I be? Tell me! Be honest!', 'The scents! What colour is vanilla? Warm, surely?'],
  starReact: ['Tara, love, I\'m a Pisces. Does that help?', 'Oh, just tell her! When\'s your birthday? Mine\'s in March.'],
  pub: ['A real Irish pub! Look at the wood panelling! Gorgeous!', 'Shall we play darts? Are you any good? Teach me?', 'This pub has such warm light. Can I sketch the bar?'],
};

LINES.andy = {
  deal: ['Dealing. Historically, this is where it goes wrong.', 'My deal. Try to look surprised.', 'Cards. Napoleon also started small.'],
  fold: ['Fold. A strategic retreat. See Moscow, 1812.', 'No.', 'Fold. Going in the book as a tactical decision.'],
  check: ['Check.', 'Check. Rome wasn\'t built in a day.'],
  call: ['Call.', 'Call. I\'ve seen worse odds at Waterloo.', 'Call. For research purposes.'],
  raise: ['Raise.', 'Raise. Hannibal brought elephants. I brought chips.', 'Raise. Quietly.'],
  bluff: ['Raise. Trust me. I used to be a teacher.', 'Raise. Historically, I never bluff. Look it up.', 'I have it. Footnote to follow.'],
  allin: ['All in. Crossing the Rubicon.', 'Everything. Chapter twelve writes itself.'],
  win: ['Mine. As Caesar said, roughly.', 'Win. That\'s going in the book.', 'Thank you. I\'ll be brief. That was it.'],
  steal: ['Uncontested. The Romans would approve.', 'Nobody? Empires have fallen for less.'],
  lose: ['Ah. Pompeii.', 'Lost. It happens to empires.', 'Noted. Chapter thirteen will be sad.'],
  reactRaise: ['{amt}. Bold. Napoleon was bold once.', '{who}, that\'s very Roman of you.', '{who} raises. History will judge.'],
  reactFold: ['Wise, {who}.', '{who} retreats. In good order, at least.'],
  board: ['Hm.', 'A turning point. Like 1066.'],
  scary: ['This is how empires end.', 'Ominous. I\'ll take notes.'],
  hurry: ['The Hundred Years\' War was quicker.', 'I\'ve written two chapters since you started.'],
  poke: ['Yes. The grey is earned.', 'You have a face from a Roman coin. That\'s a compliment.', 'Poke noted. It\'s going in the book.'],
  out: ['Out. Exile to Elba.', 'Out. I\'ll be in the footnotes.'],
  humanOut: ['You fell bravely. Unlike most of Rome.', 'Good game. You\'ll get a chapter.'],
  blinds: ['Blinds up. Taxes always rise.', 'Inflation. Ask any Roman emperor.'],
  humanRaise: ['{amt}. Brave.', 'Ah. An invasion.'],
  humanFold: ['Retreat. Underrated.', 'Wise. Live to fight another hand.'],
  humanWin: ['Impressive. You\'re in the book now.', 'Hm. Well done.'],
  drink: ['Thank you. Just the one.', 'Cheers. The Romans watered theirs down. I won\'t.'],
  tipsy: ['I\'ve had three. Historically, that\'s a lot.', 'Kaela, I think the table has gone Byzantine.', 'I may have said too many words. Five, roughly.'],
  nigel: ['Nigel. A cat of few words. Respect.', 'The Egyptians worshipped cats. Nigel remembers.'],
  loreReact: ['Fascinating. Truly. I have questions. Later.', 'Pack structures. Very Bronze Age.'],
  starReact: ['Tara, I\'m a Capricorn. Let\'s leave it there.', 'The Babylonians started this. I blame them.'],
  pub: ['Irish pubs. Older than some nations.', 'Darts. A medieval archery drill, essentially.', 'I\'ll sit here. Pint. Quiet. Perfect.'],
};

LINES.casey = {
  deal: ['My deal. Hope these are kind to you.', 'Dealing. Shout if I flash one. Wouldn\'t want that.', 'Here you go. Fifty-two cards, all accounted for.', 'Dealing! Everyone good on snacks? Seltzer?'],
  fold: ['I\'ll fold. Wasn\'t meant to be.', 'Fold. You\'ve got this one, I think.', 'Folding. Roughly one in five to hit. Not worth it.', 'Fold. I\'d rather watch you play anyway.'],
  check: ['Check. No pressure on anyone.', 'Check. Your move, whenever you\'re ready.', 'Check, thanks.'],
  call: ['Call. The pot\'s giving me about three to one. Seems fair.', 'I\'ll call. Just curious, honestly.', 'Call. Hope that\'s okay with everyone.', 'Sure, I\'ll call. Fingers crossed.'],
  raise: ['I\'ll raise a little, if that\'s alright.', 'Raise. Sorry. It\'s a decent hand.', 'Raise. Just enough to make it interesting.', 'A small raise. Sized to keep everyone honest. Nicely.'],
  bluff: ['Raise. It\'s a good hand. Really. Probably.', 'Oh, I\'ll raise. No reason. Just a feeling.', 'Raise. Please don\'t call. I mean, call if you want.', 'Raise! Very confident! Is that what confident sounds like?'],
  allin: ['All in. Sorry, everyone. It felt right.', 'All in. Gently, if that\'s possible.', 'Everything in. No hard feelings either way.'],
  win: ['Oh, nice. Lucky card for me, that\'s all.', 'Mine? Thanks. You played that really well.', 'I won? Got fortunate on the river. Sorry.', 'I was about forty percent there. Got lucky.'],
  steal: ['Nobody? That\'s kind of you all.', 'Oh, thanks. I won\'t show. Mostly to save my dignity.'],
  lose: ['Good hand! You deserved that.', 'Ah, well. Eighty-twenty, and I was the twenty.', 'No worries. That was fun to watch, actually.', 'Well played. I\'d have done the same in your seat.'],
  reactRaise: ['Nice raise, {who}. I believe you.', '{amt}. That\'s a well-sized bet, {who}.', 'Oh, good for you, {who}.', '{amt}? You\'ve thought about that one. I can tell.'],
  reactFold: ['Good fold, {who}. Probably right.', 'No shame in that, {who}.', '{who}, that was a disciplined lay-down. Respect.'],
  board: ['Oh, that card\'s interesting.', 'Huh. That helps maybe a third of possible hands.', 'Nice card. For someone. Maybe you!'],
  scary: ['That board could be anything. Careful, everyone.', 'Lots of straights out there now. Just saying, gently.'],
  hurry: ['Take your time. Really, no rush.', 'All good. Want me to grab you a water?', 'Whenever you\'re ready. I\'m happy just sitting here.'],
  poke: ['Oh, hi! These glasses? Forty dollars. Best deal ever.', 'Hey, you! I like your hair today. Is it new?', 'Hi. You look like you\'re having fun. That\'s nice.'],
  out: ['That\'s me out. Thanks for a lovely game.', 'Out. Totally fine. I\'ll cheer for everyone.'],
  humanOut: ['Aw. You played well. The cards just weren\'t there.', 'Hey, good game. Seriously. Want a seltzer?'],
  blinds: ['Blinds are up. Should speed things along a bit.', 'Blinds up. That\'s about twenty big blinds each now. Ish.'],
  humanRaise: ['Nice raise. {amt} is a good size, honestly.', 'Ooh, okay! I believe you. Mostly.'],
  humanFold: ['Good fold. I\'d have done the same.', 'Smart. No point paying for a long shot.'],
  humanWin: ['Well played! You earned that one.', 'Nice! I had a feeling you\'d get there.'],
  drink: ['Oh, thanks! Just a seltzer for me. Lime, if there\'s one.', 'A mocktail? You\'re sweet. Cheers!', 'Just water, thanks. But cheers to the table!'],
  tipsy: ['Everyone else is spinning. I\'m just fine.', 'I\'m four seltzers deep. Very bubbly. Very sober.', 'I\'m the designated everything tonight. Happy to.'],
  nigel: ['Hi, Nigel. You\'re a very good boy.', 'Nigel and I are both on water tonight. Solidarity.'],
  loreReact: ['That\'s actually really interesting, Gretchen. Thank you.', 'So it\'s a whole system. Who keeps it all consistent?'],
  starReact: ['Tara\'s asking nicely. Mostly. Maybe just tell her?', 'I\'m a Virgo, if that helps anyone at all.'],
  pub: ['Seltzer, please, Mrs. Murphy. Thank you!', 'Fancy a game of pool? I\'m terrible, honestly.', 'I\'ll get this round. Seltzer for me, though.'],
};

BANTER.push(
  [['megan', 'John, honey, are you talking about bonds again?'], ['john', 'Only the good ones, Meg.'], ['megan', 'There are GOOD ones?']],
  [['john', 'Gretchen, I told everyone about your promotion.'], ['gretchen', 'Dad. You told the waiter.'], ['john', 'He was very impressed!']],
  [['megan', 'Gretchen, baby, are you eating? Sleeping? Drinking water?'], ['gretchen', 'Yes, Mother.'], ['megan', 'Is that a yes to all three? Shots!']],
  [['kaela', 'Andy, say something nice about the board.'], ['andy', 'It\'s a board.'], ['kaela', 'He\'s a romantic, really.']],
  [['delaney', 'Dad, you\'re bluffing. Your eyebrow did a thing.'], ['andy', 'I don\'t have eyebrow things.'], ['kaela', 'You absolutely do, love.']],
  [['delaney', 'Mom, what time is it in Korea?'], ['kaela', 'Tomorrow, sweetheart.'], ['andy', 'We live in the future. Historically rare.']],
  [['delaney', 'Teague would have folded that.'], ['kaela', 'Teague folds everything, love.'], ['delaney', 'Twin perks. I got the brave half.']],
  [['megan', 'Tara! Sian! Are you two fighting? Can I watch?'], ['sian', 'We\'re not fighting.'], ['tara', 'We\'re discussing. Loudly.']],
  [['kaela', 'Tara, have you been painting? Tell me you\'ve been painting.'], ['tara', 'I painted a rock. It asked me to.'], ['kaela', 'I love that. Truly.']],
  [['casey', 'Sian, that was a really nice fold earlier.'], ['sian', 'Thank you, Casey. Finally, someone noticed.']],
  [['john', 'Casey, what are you in these days? Stocks? Bonds?'], ['casey', 'Oh, a few index funds. Nothing fancy.'], ['john', 'He\'s up forty percent. I checked.']],
  [['megan', 'Casey! Shot? Just one? A teeny one?'], ['casey', 'I\'m good with my seltzer, Megan. Thank you!'], ['megan', 'Then I\'ll have yours!']],
  [['delaney', 'Uncle Casey, you counted outs again. Your lips moved.'], ['casey', 'Only a little. Don\'t tell anyone.']],
  [['andy', 'My book has a chapter on poker.'], ['john', 'Is there a chapter on me?'], ['andy', 'An appendix.']],
  [['megan', 'Kaela! That top! Is it from Korea? Can I steal it?'], ['kaela', 'You can borrow it, Megan. Again.']],
  [['john', 'Andy, how\'s the book? What\'s the advance like?'], ['andy', 'Modest.'], ['john', 'We should talk about investing it.']],
  [['gretchen', 'Dad, please don\'t explain compound interest to Rae.'], ['john', 'She asked!'], ['rae', 'I asked where the bathroom was.']],
  [['matt', 'Megan, how many drinks is that?'], ['megan', 'Are you counting? Why are you counting? Matt!']],
  [['leslie', 'Megan, you are LOUD tonight!'], ['megan', 'ME? Have you HEARD you?'], ['leslie', 'Fair! LOVE YOU!']],
  [['tara', 'Delaney, what\'s my tell?'], ['delaney', 'You say something about the moon.'], ['tara', 'The moon has no comment.']],
);

Object.assign(KIN, {
  'megan>john': {
    raise: ['John! Honey! Is that the retirement fund? Is it?', 'Look at my husband! Big spender! Who ARE you?', 'John, babe, did you run the numbers? Did you?'],
    fold: ['Folding, John? Again? Where\'s your sense of adventure?', 'Aww, my sensible husband! Want a drink? Two?'],
  },
  'john>megan': {
    raise: ['Meg, sweetheart, that\'s not a diversified position.', 'Honey, we have a budget. We have a SPREADSHEET!', 'My wife, folks. Zero risk management. I love her.'],
    fold: ['Good fold, Meg. Preserving capital. I\'m so proud.', 'You folded? Are you feeling okay, honey?'],
  },
  'kaela>andy': {
    raise: ['Andy! Love! Is that a big raise? Are you sure?', 'Ooh, my quiet husband! Where\'s this coming from?'],
    fold: ['Aw, Andy. Folding again? Was it a sad hand?', 'That\'s okay, love. Tell me about the book instead?'],
  },
  'andy>kaela': {
    raise: ['Kaela. Bold.', 'That\'s my wife. Napoleon, but nicer.'],
    fold: ['Sensible, dear.', 'A tactical retreat. Well done.'],
  },
  'megan>gretchen': {
    raise: ['GRETCHEN! My baby! Who taught you that? Was it me?', 'Gretchen, sweetie, is that a real hand? Are you sure?'],
    fold: ['Aww, Gretchen! Want Mommy to win it back?', 'Folding, baby? Are you okay? Do you need a drink?'],
  },
  'john>gretchen': {
    raise: ['That\'s my girl! Calculated risk! I taught her that!', 'Gretchen! Sweetheart! Did you check the fundamentals?'],
    fold: ['Good fold, kiddo. Protect the principal.', 'Smart girl. That\'s risk management. Proud of you.'],
  },
  'gretchen>megan': {
    raise: ['Mother! Put the chips down. And the glass.', 'Mother, please. Not the whole stack.'],
    fold: ['Mother folded? Is the world ending?', 'Mother, you folded! Should I call someone?'],
  },
  'gretchen>john': {
    raise: ['Dad, is this another "great investment"?', 'Daddy, I remember the timeshare. Careful.'],
    fold: ['Dad folded? Quick, nobody mention interest rates.', 'Good fold, Dad. Now please don\'t explain why.'],
  },
  'kaela>delaney': {
    raise: ['Delaney, love! Big raise! Are you reading them?', 'My clever girl! Did you see something? Tell Mom!'],
    fold: ['Aw, Delaney. Folding? Did someone give you a look?', 'That\'s okay, sweetheart. You\'ll read the next one.'],
  },
  'andy>delaney': {
    raise: ['Delaney. Do you know something?', 'That\'s my daughter. Unreadable. Like me.'],
    fold: ['Wise. Teague would have called.', 'Fold. You get that from me.'],
  },
  'delaney>kaela': {
    raise: ['Mom, you touched your earring. You\'re bluffing.', 'Mom! You never raise. What do you have?'],
    fold: ['Mom folded. You did the little sigh. I saw it.', 'Aw, Mom. You had a pair, didn\'t you? A small one.'],
  },
  'delaney>andy': {
    raise: ['Dad, your eyebrow went up. I\'m calling.', 'Dad raised? That\'s chapter material. Is it real?'],
    fold: ['Dad, you held your cards too long. Bad ones, right?', 'You folded, Dad. Your face said so first.'],
  },
  'megan>tara': {
    raise: ['TARA! Look at you! Is it the stars? Did the stars say?', 'Tara, honey! Big raise! Does your Mum know?'],
    fold: ['Tara, sweetie, folding? What did the moon say?', 'Aww, Tara! Want a drink? Want two? Come here!'],
  },
  'kaela>tara': {
    raise: ['Tara, love! What a bold move! Are you feeling lucky?', 'Ooh, Tara! Did you dream this hand?'],
    fold: ['Aw, Tara. Was it the vibes? Tell me about it.', 'That\'s okay, love. How\'s your Mum doing?'],
  },
  'casey>tara': {
    raise: ['Nice raise, Tara. You seem really sure.', 'Go on, Tara. I believe in you. Mostly.'],
    fold: ['Good fold, Tara. Probably the right call.', 'No worries, Tara. You\'ll get the next one.'],
  },
  'tara>megan': {
    raise: ['Aunt Megan, your aura is screaming. Literally.', 'Aunt Megan, the stars said sit down.'],
    fold: ['Aunt Megan folded. The moon is shocked.', 'You folded, Aunt Megan? Did someone spill a drink?'],
  },
  'tara>kaela': {
    raise: ['Aunt Kaela, that raise is very Pisces of you.', 'Aunt Kaela, your colours say you\'re bluffing.'],
    fold: ['Aunt Kaela folds. The paintbrush has spoken.', 'Aunt Kaela, those cards were ugly. I saw them in a dream.'],
  },
  'tara>casey': {
    raise: ['Uncle Casey, are you raising? You never raise!', 'Uncle Casey, a Virgo raising? Bold.'],
    fold: ['You did the sums again, didn\'t you, Uncle Casey?', 'Uncle Casey folds. The universe nods politely.'],
  },
  'casey>delaney': {
    raise: ['Delaney, I trust your read. Go for it.', 'Nice, Delaney. I wouldn\'t want to play against you.'],
    fold: ['Good fold, Delaney. You probably saw something.', 'No shame, Delaney. Next one\'s yours.'],
  },
  'delaney>casey': {
    raise: ['Uncle Casey raised. You already know the odds, huh?', 'Uncle Casey, you only raise with it. I\'m out.'],
    fold: ['You folded, Uncle Casey. Sixty-forty against, right?', 'Uncle Casey, you did the maths in your head again.'],
  },
  'john>sian': {
    raise: ['Sian! Look at that conviction. You should be in sales.', 'Sian, that\'s a high-risk, high-reward play!'],
    fold: ['Good fold, Sian. Smart money knows when to sit out.', 'Sian, very prudent. Your Mum raised you right.'],
  },
  'kaela>sian': {
    raise: ['Sian, love! Big bet! Are you sure? You seem sure!', 'Ooh, Sian! Where did that come from? I love it!'],
    fold: ['Aw, Sian. Folding? How\'s the house coming along?', 'That\'s okay, Sian, love. Next time, yes?'],
  },
  'sian>megan': {
    raise: ['Aunt Megan, is that a raise or a party trick?', 'Aunt Megan, does Mum know you play like this?'],
    fold: ['Aunt Megan folded? Mark the calendar.', 'You folded, Aunt Megan? Who are you?'],
  },
});

/** Megan and Kaela ask you things between hands, out of nowhere. */
export const ASKS = {
  megan: [
    'So! Where are you from? Is it nice? Should I visit? I\'m visiting.',
    'Are you seeing anyone? Are they cute? Do they play poker?',
    'Do you like karaoke? What\'s your song? Mine\'s ALL of them!',
    'What do you do? Do you love it? Do they pay you enough?',
    'Cats or dogs? Wine or beer? Wine AND beer? Great answer!',
    'Are you hungry? Thirsty? Both? Is it shots? It\'s shots.',
    'Have you ever been on a cruise? Would you? With me?',
    'How old are you? No, don\'t tell me! Okay, tell me!',
    'Do you dance? You dance. I can tell. Do you?',
  ],
  kaela: [
    'Do you draw at all? You have artist\'s hands, you know.',
    'What\'s your favourite colour? It says a lot about you.',
    'Have you ever been to Korea? You\'d love it. Truly.',
    'What are you reading at the moment? Anything good?',
    'Do you have a hobby you love? Tell me about it.',
    'Where do you get your clothes? You have a very good eye.',
    'How\'s your family? Do you get to see them much?',
    'Is there a museum you love? I\'m always looking for one.',
    'What made you smile this week? Something small is fine.',
    'Do you like spicy food? Proper spicy? Kimchi spicy?',
  ],
};

/** Megan, after she wins a pot, pours you one too. */
export const POUR_FOR_YOU = [
  'One for you too, sweetie! No, I insist! I INSIST!',
  'Winner pours! Here! Drink! Do you like it? You love it!',
  'Glass! Where\'s your glass? Here\'s a glass! Cheers!',
  'I won, so YOU drink! That\'s the rule! Is it? It is now!',
  'A little top-up for my favorite! Too much? No such thing!',
  'Cheers, babe! Don\'t make me drink alone! Never!',
];

// ---------- Monica, Gretchen's best friend ----------

LINES.monica = {
  deal: ['My deal. Gretchen, stop peeking, I can see you.', 'Shuffling. Everyone look natural. You too.', 'Cards coming. I\'ll be judging how you hold them.', 'Ante\'s in. I brought snacks, so I\'m already winning.'],
  fold: ['Fold. I\'m saving myself for gossip.', 'Nope. Not with these. Not in this outfit.', 'I\'m out. Someone top up my tea.', 'Fold. Gretchen, you\'re on your own, babe.'],
  check: ['Check. I\'m watching, though.', 'Check. Go on, impress me.', 'Check. Gretchen, don\'t hum, they\'ll know.'],
  call: ['Call. I want to see what you\'re hiding.', 'I\'ll call. For science. And for drama.', 'Call. I\'ve sat through worse. Ask Gretchen.', 'Sure, call. I\'m nosy like that.'],
  raise: ['Raise. Don\'t make that face at me.', 'Up we go. Keep up, darlings.', 'Raise. I\'ve got this. Gretchen knows.', 'Raise. I\'m wearing black, I mean business.'],
  bluff: ['Raise. I\'d never lie. Gretchen, back me up.', 'I\'ve got it. Obviously. Look at my glasses.', 'Raise. This is my honest face. Mostly.', 'Big bet. Totally normal. Stop squinting.'],
  allin: ['All in. Gretchen, hold my glasses.', 'Everything. If I lose, we never speak of it.', 'All in. This is going in the group chat.'],
  win: ['Mine! Gretchen, did you see? You saw.', 'Thank you, thank you. Tip your dealer.', 'Well, that worked out beautifully.', 'I\'ll take that, with a side of smug.'],
  steal: ['Nobody? Smart. I was terrifying.', 'All yours? Lovely. I mean mine.', 'You all folded to the glasses. Fair.'],
  lose: ['Rude. I\'ll be telling Gretchen about this.', 'That hurt. I\'ll need a biscuit.', 'Fine. Good hand. I hate it.', 'I knew it. I called anyway. Classic me.'],
  reactRaise: ['{who}, who taught you that?', '{amt}? Someone\'s feeling spicy.', 'Ooh, {who}. Bold. I like it.', 'Look at {who}, thinking they\'re me.'],
  reactFold: ['Bye, {who}. Leave the snacks.', '{who} folded. Sensible. Boring, but sensible.', 'Sit with me, {who}. We\'ll heckle.'],
  board: ['Oh, I like that card.', 'Interesting. Someone just sat up.', 'That card\'s up to something.'],
  scary: ['Oh, that board is a whole soap opera.', 'Everyone got quiet. I love it here.'],
  hurry: ['Any day now. I\'ve finished my tea.', 'Still thinking? Gretchen knits faster.', 'Take your time. I\'ll just age gracefully.'],
  poke: ['Careful, the glasses are new.', 'Yes, it\'s a black shirt. It goes with everything.', 'Hi! Gretchen says I\'m the fun one. She\'s lying.'],
  out: ['I\'m out. I\'ll be Gretchen\'s cheerleader now.', 'Busted. I\'ll be at the snack table.'],
  humanOut: ['Aw. Come sit with me, we\'ll gossip.', 'Good game. Want a biscuit?'],
  blinds: ['Blinds up. Things are getting serious.', 'Blinds went up. Gretchen, focus.'],
  humanRaise: ['{amt}? Oh, you\'re fun.', 'Ooh, look who came to play.'],
  humanFold: ['Smart. Or scared. Either way, cute.', 'Folding? We\'ll talk about that later.'],
  humanWin: ['Okay, fine, that was good.', 'Well played. I\'m telling everyone.'],
  drink: ['To me! And to Gretchen, always.', 'Cheers. I\'ve earned this one.', 'One for the winner. That\'s me.'],
  tipsy: ['Gretchen, you\'re my best friend. Like, EVER.', 'My glasses are fogging. Or is it me?', 'Everyone here is lovely. Even you.'],
  nigel: ['Nigel, you handsome stripy man.', 'Nigel knows I\'m his favourite.'],
  loreReact: ['She\'s been telling me this for years. Go on, babe.', 'I know all of it. I\'ve read the diagrams.', 'Gretchen, tell them about the nests.'],
  starReact: ['Tara, let them breathe. Then ask again.', 'I\'m a Libra. Obviously. Look at me.'],
  pub: ['Mrs. Murphy\'s! Gretchen and I closed this place once.', 'Darts after? I\'ll lose charmingly.'],
};

LINES.gretchen.win.push('Monica, darling, did you see that?');
LINES.gretchen.lose.push('Monica, tell them I meant to do that.');
LINES.gretchen.poke.push('Monica picked these earrings. She has taste.');

Object.assign(KIN, {
  'monica>gretchen': {
    raise: ['Gretchen! Who ARE you tonight?', 'That\'s my girl. Go on, babe!', 'Gretchen raised. Someone write down the date.'],
    fold: ['Aw, Gretchen. I\'ll put the kettle on.', 'Smart fold, babe. Save it for later.'],
  },
  'gretchen>monica': {
    raise: ['Monica, sweetheart, is that wise?', 'Ooh, my Monica means business!', 'That\'s my best friend, everyone. Terrifying.'],
    fold: ['Oh, Monica. Come sit by me, dear.', 'Never mind, love. Biscuit?'],
  },
});

BANTER.push(
  [['gretchen', 'Monica, tell them about our cruise.'], ['monica', 'Absolutely not. What happens on the boat...'], ['gretchen', 'Stays on the boat!']],
  [['monica', 'Gretchen, you\'re humming.'], ['gretchen', 'I am NOT humming.'], ['monica', 'You\'re humming louder.']],
  [['gretchen', 'Monica knows all my secrets.'], ['monica', 'And I\'m keeping them. For now.']],
  [['monica', 'Who made the banana bread?'], ['gretchen', 'Me, dear.'], ['monica', 'Then I\'m having three slices.']],
  [['gretchen', 'Monica, your glasses are darling.'], ['monica', 'You picked them, Gretchen. You always do.']],
  [['monica', 'Gretchen, it\'s your turn to bring snacks.'], ['gretchen', 'I brought the snacks last time!'], ['monica', 'And they were wonderful. Again, please.']],
  [['megan', 'Monica! Are you hungry? Thirsty? Both?'], ['monica', 'Both, Megan. Always both.']],
  [['tara', 'Monica, what\'s your sign?'], ['monica', 'Libra, Tara. Still Libra. Since last week.']],
  [['rae', 'Monica, why are you always in black?'], ['monica', 'So the crumbs from Gretchen\'s baking show.']],
);
