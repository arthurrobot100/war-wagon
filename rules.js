// Every number and difficulty setting lives here. Change the game by changing this file.

export const VERSION = 31;   // go up by one whenever the game changes, here and in index.html

export const SEATS = {
  front:  { name: 'Front crossbow',   short: 'Front',  colour: '#f2952e' },
  back:   { name: 'Back crossbow',    short: 'Back',   colour: '#4a9be0' },
  inside: { name: 'Inside the wagon', short: 'Inside', colour: '#b08cf0' },
};
export const PARTS = ['Back', 'Middle', 'Front'];
export const LOOT = ['silver', 'herbs', 'moonstones'];

export const WAGON = { speed: 120, health: 100 };   // health is for each part; if any part reaches 0, the run is over

/* The seven nights. "every" is the seconds between enemies; "mix" is how likely each kind is: w wolf, d dire wolf, a armored wolf, b bat.
   "pack" is how many wolves come in a rush. "wisps" and "archers" are the seconds between new ones, and how many can be out at once. */
export const NIGHTS = {
  seconds: 120, rest: 6,
  lastPush: 0.75,         // enemies come this much quicker in the last third of a night
  packWarn: 8,            // seconds of warning before a pack
  list: [
    { name: 'The forest edge',   fresh: 'Wolves hunt from both ends, and wisps throw fire',   every: 2.6, mix: { w: .84, b: .16 }, pack: 6, wisps: [4.2, 3] },
    { name: 'Bat hollow',        fresh: 'Bone archers shoot at the roof, and the runes wake up', every: 2.9, mix: { w: .66, b: .28, d: .06 }, pack: 6, wisps: [4.5, 3], archers: [14, 2] },
    { name: 'The parting ways',  fresh: 'The road forks. Runes find the safe way',            every: 2.8, mix: { w: .62, b: .26, d: .12 }, pack: 6, wisps: [4.2, 4], archers: [14, 2] },
    { name: 'The burning wood',  fresh: 'Wisps swarm, and bats steal loot',                   every: 1.75, mix: { w: .58, b: .24, d: .18 }, pack: 10, wisps: [2.4, 8], archers: [11, 3] },
    { name: 'The storm road',    fresh: 'Armored wolves shrug off basic bolts',               every: 1.45, mix: { w: .42, b: .22, d: .15, a: .21 }, pack: 14, wisps: [3.8, 5], archers: [9, 4] },
    { name: 'The frozen pass',   fresh: 'Packs attack both ends at once',                     every: 1.25, mix: { w: .42, b: .20, d: .15, a: .23 }, pack: 17, wisps: [3.2, 7], archers: [8, 4] },
    { name: 'The castle gate',   fresh: 'The vampire lord is waiting',                        every: 1.3, mix: { w: .42, b: .20, d: .15, a: .23 }, pack: 14, wisps: [4, 5], archers: [8, 4] },
  ],
  packsAt: [36, 70, 102], // seconds into the night
  packGap: 26,            // how closely a pack runs together: tight enough for a Fire bolt to catch several
  tougher: [1, 1.05, 1.15, 1.45, 2, 2.5, 2.85],   // enemies have this many times the health on each night (not the vampire lord)
  faster: 2.2,            // and run this much quicker with each night
  drops: [.9, .68, .5, .38, .3, .25, .22],     // and carry less loot, so what you have matters
};
/* Some enemies come in a bubble. Only the matching bolt gets through it, and that breaks it. Bubbles wear off in the end, so nobody is stuck forever. */
export const BUBBLES = { chance: [0, 0, .1, .18, .2, .22, .22], lasts: 26 };
/* Harder roads, for a crew that has already won. Each one keeps the rules of the roads before it. */
export const ROADS = [
  { name: 'The Old Road',      rule: 'The road as it is', tougher: 1 },
  { name: 'The Red Moon Road', rule: 'Every bat burns, and some wolves do too', tougher: 1.1 },
  { name: 'The Howling Road',  rule: 'Bigger packs attack both ends from the first night', tougher: 1.12 },
  { name: 'The Witch Road',    rule: 'Bubbles start on night two, and there are many more of them', tougher: 1.15 },
];
export const HOWLING = 1.35;  // from the Howling Road on, packs are this much bigger
export const WITCHING = 1.6;  // on the Witch Road, there are this many times the bubbles
export const EMBERS = .3;     // from the Red Moon Road on, this many wolves are burning
/* Hoarding draws wolves. Carry more than this of anything and a pack picks up the scent. There is time to spend:
   everything spent is one wolf fewer, and getting back down to the limit loses the pack altogether. */
export const SCENT = { night: 2, limit: [16, 12, 6], warn: 25, least: 2, most: 3, firstAt: 10, clearOfPacks: 6, again: 32, lostAgain: 12 };   // limit: silver, herbs, moonstones. The pack is never bigger than "most" plus one for each night

/* Shown at camp before each night: what is new, for the shooters and for the keeper. */
export const NEWS = {
  2: ['Bone archers hang back behind the wolves and shoot at you. Their eyes glow as they draw: any hit spoils the shot. You can shoot the arrow down, too. Rune stones drift by now: right-click only the one the inside calls, because a wrong one starts the recipe over.', `The shooters will get hurt, so keep a dwarf healing. The runes are awake: open Runes and call out the next rune in the recipe. The shooters hook it for you, and four in a row charge a spell. More than ${SCENT.limit[0]} silver, ${SCENT.limit[1]} herbs or ${SCENT.limit[2]} moonstones draws a pack.`],
  3: ['The road forks partway through the night. The rough road has more enemies and more loot. Some enemies now come in a bubble, and only the matching bolt breaks it: Sharp or Frost. If you are out, call for more.', 'When a fork is coming, open Runes, spend 1 moonstone and solve the puzzle in time to take the safe road. The forge can make Frost bolts now, and some enemies can only be hurt by one kind, so watch what each shooter is low on.'],
  4: ['Wisps come in swarms. Shoot them, or shoot their fireballs down. Bats can steal loot now: shoot the thief to get it back. Fire bolts blow up a whole crowd, and Fire bubbles need them.', 'Expect a lot of fires. A Frost potion puts them all out at once. The forge can make Fire bolts now, but they cost double.'],
  5: ['Armored wolves barely feel basic bolts, and packs bring them along. Sharp bolts hit hardest, Frost bolts nearly stop them, and Fire bolts burst. Keys 1 to 4 switch.', 'Armored wolves barely feel basic bolts, so ask the roof which kind they need, and keep the forge busy.'],
  6: ['Packs hit both ends at once now. Neither of you can lean on the other, so save your best bolts for them.', 'Packs hit both ends at once now. Have a Storm charged for the packs, and hold your repair until the worst moment.'],
  7: ['The vampire lord is waiting. Save your best bolts for him, and watch for the bats he calls.', 'The last night. Save spells and potions for the vampire lord: Storm hits him three times as hard, and Ward stops his claws.'],
};
export const UNLOCK = { spells: 2, forks: 3, ammo: 3, fireBolts: 4, steal: 4, fire: 4, armor: 5, bothEnds: 6, boss: 7 };   // the night each thing begins

export const ENEMIES = {
  w: { name: 'wolves',          health: 3,  speed: 76, bite: 6,  every: 1.3, drops: .60, big: 1 },
  d: { name: 'a dire wolf',     health: 10, speed: 50, bite: 12, every: 1.8, drops: 1, count: 2, big: 1.55, shakes: 6 },
  a: { name: 'armored wolves', health: 5,  speed: 62, bite: 8,  every: 1.4, drops: .9, big: 1.12, basicTimes: .4 },
  b: { name: 'bats',            health: 1,  speed: 165, bite: 7, hover: [.3, 1.2], dive: 300, drops: .35, fly: 1 },
  i: { name: 'fire',            health: 2,  speed: 120, drops: .5, fly: 1 },
  s: { name: 'bone archers',    health: 3,  speed: 66, drops: .8, big: 1 },
  f: { name: 'fire',            health: .2, speed: 0, drops: 0, fly: 1, shot: 1 },      // a wisp's fireball
  r: { name: 'bone archers',    health: .2, speed: 0, drops: 0, fly: 1, shot: 1 },      // an archer's arrow
  v: { name: 'the vampire lord', health: 640, bite: 15, every: 3.1, fly: 1, comesAt: 36 },
};
/* A wisp hangs back and throws fire at its own end of the wagon or the middle, with equal chances. */
export const WISPS = { stays: [265, 340], first: 1.2, every: [4, 6], flight: 2.1, damage: 4, lights: .8 };
/* An archer stops well short, draws for a moment, and shoots the dwarf at its own end. Any hit while it draws spoils the shot. */
export const ARCHERS = { stays: [285, 335], waits: 2.6, draws: 1.5, spoiled: 1.6, flight: 1.25, hurts: 12, tires: .35 };
export const WOLVES = { startsAt: 440, bitesAt: 140 };

/* Rocks can be seen coming. Only the hook clears them. They favor whichever side has fewer enemies, so the quiet shooter has a job. */
export const ROCKS = { firstAfter: 12, minGap: 8, maxGap: 14, damage: 10, middleChance: .4, quietSide: .8, ahead: 112, behind: 84, hitsAt: 138, lantern: .12, lanternLater: .4 };

/* Any bite can start a fire. These are chances for each bite; a part below half health catches twice as easily. */
export const SPARKS = { w: .015, d: .015, a: .025, b: .03, flaming: .45, flamingBats: .35, damaged: 2 };   // flamingBats: how many bats carry a flame
export const FIRE = { starts: 5, grows: .5, most: 10, hurts: .42, tap: .6 };   // a fire's size goes from 0 to 10; each point hurts this much a second

export const REPAIR = {
  heals: 2.2,             // each tap
  tapsPerSecond: 6,       // faster tapping than this does nothing extra
  rescueBelow: 18,        // when a part is nearly gone...
  rescueTimes: 1.5,       // ...each tap mends this much more
};

export const BOW = {
  reload: .55, boltSpeed: 460, gravity: 150,
  lowest: -1.35, highest: 2.75,          // radians: from the road below, up and over the wagon's roof
  kinds: ['Basic', 'Sharp', 'Frost', 'Fire'],
  damage: [1, 5, 3, 6], heavy: .5, string: .75,      // each Heavy heads adds this much; each Oiled string multiplies the reload
  chill: 4, frosted: .2, wintry: .5, splash: 88,                  // frost lasts this many seconds; a Frost bolt leaves this much speed, a Winter quiver this much; fire bolts burst this wide
};
/* Endless bolts tire the dwarf who shoots them. A rest brings his strength back, and so does the healer. Bolts from the forge never tire him. */
export const STAMINA = { shot: .1, rest: .7, refill: .8, tiresAt: .5, weakest: .25 };
export const strength = e => e >= STAMINA.tiresAt ? 1 : STAMINA.weakest + (1 - STAMINA.weakest) * Math.max(0, e) / STAMINA.tiresAt;
export const HOOK = { reload: .4, speed: 950, reach: 34 };   // only grabs loot, never uses a bolt
/* A supply crate rolls the whole length of the road twice a night, past the front shooter first and then the back. Each has a rope of his own to pull, so it only opens if they both do their half. */
export const CRATE = { at: [16, 50], jitter: 3, startsAt: 420, speed: 60, pulls: 4, silver: 3, herbs: 1, moonstones: 1 };   // pulls: for each shooter. Inside: the silver, and then either the herbs or the moonstone
/* Each shooter has a water pump for a quiet moment. It works on his own end first, then on the middle. */
export const PUMP = { water: 2.1 };                 // how much fire it puts out each second
export const DROPS = { silver: .56, herbs: .35, stays: 7 };   // the rest are moonstones

export const DWARVES = {
  stations: ['Forge', 'Healer', 'Repairs'], slots: 4,
  start: [                // skill at the forge, healing, repairs, and where each one begins
    { trade: 0, stars: [2, 1, 1], at: 0 }, { trade: 1, stars: [1, 2, 1], at: 1 },
    { trade: 2, stars: [1, 1, 2], at: 2 },
  ],
  work: [0, 1, 1.6, 2.4], // how much a dwarf with skill 1, 2 or 3 gets done
  walk: 2,                // seconds to change jobs
  learn: [0, 150, 330],   // seconds at a job to go from 1 to 2, and from 2 to 3. Moving away keeps what was learned
};
/* Each station charges one ability, faster with more and better dwarves. A full charge waits until it is used. */
export const ABILITY = { work: [28, 38, 46], heals: 30, braces: 30, bracedFor: 5 };
export const FORGE = { gives: 10, most: 40, costs: [0, 3, 3, 6] };   // silver for each batch of Sharp, Frost or Fire
export const SHOOTER = { health: 100, bite: 9, direBite: 18, rock: 5, downFor: 9, backWith: 45 };

export const BREW = {
  gems: 22, herbs: 2, mend: 20,             // to every part, and it washes every bubble off
  burst: 2, bursts: 5,                      // herbs for one burst gem, which clears its whole row, and how many the board can hold
  haste: { lasts: 9, reload: .6, pierce: 2, damage: 1.25 },   // each bolt passes through this many more enemies. Only this potion can do it
  frost: { lasts: 8, slow: .55 },        // also puts out every fire
};

export const FORK = { warnAt: 20, choiceAt: 66, lasts: 30, safe: 1.45, rough: .7, roughLoot: 1 };
export const SPELLS = {
  names: ['Ward', 'Storm', 'Swift hands'],
  about: ['For the air: a dome that kills bats and stops fireballs and arrows for 20 seconds', 'For the ground: lightning strikes every wolf and archer, bubbles and all', 'Dwarf abilities charge three times as fast for 15 seconds'],
  holds: 2,               // charges at once. She picks the spell when she casts
  ward: 20, storm: 9,    // the ward stops only what flies, and the storm hits only what runs, except that the vampire lord feels both
  swift: 15, swiftTimes: 3,
  again: .25,             // Ward and Swift hands cannot be cast again until only this much of them is left, so a stray tap wastes nothing
};

/* Charging a spell takes all three players. The recipe, new and random every time, shows only inside. The rune stones drift by
   only outside. She calls the next one, and a shooter hooks it. Bolts pass through them, and a wrong rune starts the recipe over. */
export const RUNES = {
  names: ['red sun', 'blue moon', 'gold star', 'green leaf'], length: 4,
  every: [8, 11], from: 385, to: 112, speed: 34, low: 100, high: 185,      // seconds between stones at each end, and the way they drift
  wanted: .35,            // how often a stone is the very one she needs
  fill: 2,                // moonstones to fill in the next one from inside
  practice: 5,            // in practice, a pretend shooter brings one this often
};

export const REST = {
  seconds: 75,            // then anyone who has not chosen gets a random pick
  mends: 6,               // every part, just for stopping
  reroll: 2,              // silver for three new artifacts to choose from
  holdOff: 1.2,           // the cards ignore taps this long, so a last repair tap picks nothing
  setOff: 3,              // once everyone is ready
};

export const PRACTICE = { lootEvery: 3.5, rockEvery: 9, rockDamage: 15, fireEvery: 26, warnAt: 12, choiceAt: 80, length: 110 };
export const STORY = { secondsEach: 8 };

export const NET = {
  updatesPerSecond: 15,   // how often the host sends the wagon to everyone
  quietAfter: 4,          // seconds of silence before a player shows as reconnecting
  giveUpAfter: 60,        // seconds before their seat is free again
  joinTimeout: 14,        // seconds before "no wagon with that code"
  // Used to find each other, and to carry the game when a direct link is not possible.
  relays: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'],
  stun: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'],
};
