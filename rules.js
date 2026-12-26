// Every number and difficulty setting lives here. Change the game by changing this file.

export const VERSION = 17;   // go up by one whenever the game changes, here and in index.html

export const SEATS = {
  front:  { name: 'Front crossbow',   short: 'Front',  colour: '#f2952e' },
  back:   { name: 'Back crossbow',    short: 'Back',   colour: '#4a9be0' },
  inside: { name: 'Inside the wagon', short: 'Inside', colour: '#b08cf0' },
};
export const PARTS = ['Back', 'Middle', 'Front'];
export const LOOT = ['silver', 'herbs', 'moonstones'];

export const WAGON = { speed: 120, health: 100 };   // health is for each part; if any part reaches 0, the run is over

/* The seven nights. "every" is the seconds between enemies; "mix" is how likely each kind is.
   w wolf, d dire wolf, a armored wolf, b bat, i wisp (starts fires). "pack" is how many wolves come in a rush. */
export const NIGHTS = {
  seconds: 120, rest: 6,
  lastPush: 0.75,         // enemies come this much quicker in the last third of a night
  packWarn: 8,            // seconds of warning before a pack
  list: [
    { name: 'The forest edge',   fresh: 'Wolves hunt from both ends',                         every: 2.6, mix: { w: .86, b: .14 }, pack: 3 },
    { name: 'Bat hollow',        fresh: 'Bats swarm the middle, and the runes wake up', every: 2.1, mix: { w: .66, b: .28, d: .06 }, pack: 5 },
    { name: 'The parting ways',  fresh: 'The road forks. Runes find the safe way',            every: 1.85, mix: { w: .62, b: .26, d: .12 }, pack: 6 },
    { name: 'The burning wood',  fresh: 'Wisps start fires, and bats steal loot',             every: 1.65, mix: { w: .48, b: .22, d: .10, i: .20 }, pack: 7 },
    { name: 'The storm road',    fresh: 'Armored wolves shrug off basic bolts. The forge can make new kinds', every: 1.45, mix: { w: .36, b: .20, d: .12, i: .14, a: .18 }, pack: 8 },
    { name: 'The frozen pass',   fresh: 'Packs attack both ends at once',                     every: 1.3, mix: { w: .36, b: .18, d: .14, i: .12, a: .20 }, pack: 10 },
    { name: 'The castle gate',   fresh: 'The vampire lord is waiting',                        every: 1.2, mix: { w: .36, b: .18, d: .14, i: .12, a: .20 }, pack: 10 },
  ],
  packsAt: [36, 70, 102], // seconds into the night
  packGap: 26,            // how closely a pack runs together: tight enough for a Fire bolt to catch several
  tougher: [1, 1, 1, 1, 1.2, 1.35, 1.5],   // enemies have this many times the health on each night (not the vampire lord)
  faster: 2.2,            // and run this much quicker with each night
  drops: [.95, .8, .7, .6, .52, .47, .44],     // and carry less loot, so what you have matters
};
/* Hoarding draws wolves. Carry more than this of anything and a pack picks up the scent. There is time to spend:
   everything spent is one wolf fewer, and getting back down to the limit loses the pack altogether. */
export const SCENT = { night: 2, limit: [10, 10, 5], warn: 25, least: 3, most: 12, firstAt: 10, clearOfPacks: 6, again: 22, lostAgain: 10 };   // limit: silver, herbs, moonstones

/* Shown at camp before each night: what is new, for the shooters and for the keeper. */
export const NEWS = {
  2: ['Bats come in swarms and dive at the middle of the wagon. Either crossbow can hit them. Dire wolves are big, slow and carry extra loot.', `The runes are awake. Spend 1 moonstone and solve one to charge a spell: Ward, Storm or Swift hands. Don't hoard: more than ${SCENT.limit[0]} silver, ${SCENT.limit[1]} herbs or ${SCENT.limit[2]} moonstones draws a pack.`],
  3: ['The road forks partway through the night. The rough road has more enemies and more loot, and the safe one is quieter.', 'When a fork is coming, open Runes, spend 1 moonstone and solve the puzzle in time to take the safe road.'],
  4: ['Wisps are little flames that set the wagon on fire, so shoot them first. Bats can steal loot now: shoot the thief to get it back.', 'Expect a lot more fires. Tap to put them out, or brew a Frost potion to put them all out at once.'],
  5: ['Armored wolves barely feel basic bolts, and packs bring them along. Use Sharp bolts, Frost bolts to slow them, or Fire bolts that burst. Keys 1 to 4 switch.', 'The forge can make Frost and Fire bolts now. Pick which kind at the top of the Dwarves bench, and ask the roof what they need.'],
  6: ['Packs hit both ends at once now. Neither of you can lean on the other, so save your best bolts for them.', 'Packs hit both ends at once now. Have a Storm charged and a potion ready when the warning comes.'],
  7: ['The vampire lord is waiting. Save your best bolts for him, and watch for the bats he calls.', 'The last night. Save spells and potions for the vampire lord: Storm hits him three times as hard.'],
};
export const UNLOCK = { spells: 2, forks: 3, steal: 4, fire: 4, ammo: 5, bothEnds: 6, boss: 7 };   // the night each thing begins

export const ENEMIES = {
  w: { name: 'wolves',          health: 3,  speed: 76, bite: 6,  every: 1.3, drops: .60, big: 1 },
  d: { name: 'a dire wolf',     health: 10, speed: 50, bite: 12, every: 1.8, drops: 1, count: 2, big: 1.55, shakes: 6 },
  a: { name: 'armored wolves', health: 5,  speed: 62, bite: 8,  every: 1.4, drops: .9, big: 1.12, basicTimes: .25 },
  b: { name: 'bats',            health: 1,  speed: 165, bite: 7, hover: [.3, 1.2], dive: 300, drops: .35, fly: 1 },
  i: { name: 'fire',            health: 2,  speed: 78, drops: .25, fly: 1 },
  v: { name: 'the vampire lord', health: 520, bite: 15, every: 3.1, fly: 1, comesAt: 36 },
};
export const WOLVES = { startsAt: 440, bitesAt: 140 };

/* Rocks can be seen coming. Only the hook clears them. They favor whichever side has fewer enemies, so the quiet shooter has a job. */
export const ROCKS = { firstAfter: 12, minGap: 8, maxGap: 14, damage: 10, middleChance: .4, quietSide: .8, ahead: 112, behind: 84, hitsAt: 138, lantern: .12, lanternLater: .4 };

/* Any bite can start a fire. These are chances for each bite; a part below half health catches twice as easily. */
export const SPARKS = { w: .015, d: .015, a: .025, b: .03, flaming: .45, flamingBats: .35, damaged: 2 };   // flamingBats: how many bats carry a flame
export const FIRE = { starts: 5, grows: .5, most: 10, hurts: .42, tap: .5, crew: .2 };   // a fire's size goes from 0 to 10; each point hurts this much a second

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
  damage: [1, 3, 2, 2],
  chill: 4, splash: 70,                  // frost slows for this many seconds; fire bolts burst this wide
};
export const HOOK = { reload: .4, speed: 950, reach: 34 };   // only grabs loot, never uses a bolt
export const DROPS = { silver: .54, herbs: .32, stays: 7 };   // the rest are moonstones

export const DWARVES = {
  stations: ['Forge', 'Healer', 'Repairs'], slots: 4,
  start: [                // skill at the forge, healing, repairs, and where each one begins
    { trade: 0, stars: [2, 1, 1], at: 0 }, { trade: 1, stars: [1, 2, 1], at: 1 },
    { trade: 2, stars: [1, 1, 2], at: 2 }, { trade: 3, stars: [1, 1, 1], at: 2 },
  ],
  work: [0, 1, 1.6, 2.4], // how much a dwarf with skill 1, 2 or 3 gets done
  walk: 2,                // seconds to change jobs
  learn: [0, 150, 330],   // seconds at a job to go from 1 to 2, and from 2 to 3. Moving away keeps what was learned
};
export const FORGE = { work: 10, gives: 3, most: 40, costs: [null, [1, 0, 0], [1, 1, 0], [2, 0, 0]] };   // cost of each batch: silver, herbs, moonstones
export const REPAIRS = { heals: .22 };
export const HEALER = { heals: .9 };
export const SHOOTER = { health: 100, bite: 9, direBite: 18, rock: 5, downFor: 9, backWith: 45 };

export const BREW = {
  gems: 22, herbs: 2, mend: 10,
  haste: { lasts: 9, reload: .6 },
  frost: { lasts: 8, slow: .55 },        // also puts out every fire
};

export const FORK = { warnAt: 20, choiceAt: 66, lasts: 30, safe: 1.45, rough: .7, roughLoot: 1 };
export const SPELLS = {
  names: ['Ward', 'Storm', 'Swift hands'],
  about: ['Nothing can hurt the wagon for 8 seconds', 'Lightning strikes every enemy', 'Dwarves work three times as fast for 15 seconds'],
  ward: 8, storm: 6, swift: 15, swiftTimes: 3,
};

export const REST = {
  seconds: 75,            // then anyone who has not chosen gets a random pick
  mends: 6,               // every part, just for stopping
  jobs: [
    { name: 'Mend the wagon', about: '+10 to every part', mend: 10 },
    { name: 'Forage',         about: '+2 silver and +2 herbs', loot: [2, 2, 0] },
    { name: 'Dig for moonstones', about: '+1 moonstone', loot: [0, 0, 1] },
    { name: 'Train the dwarves', about: 'Every dwarf gets better at the job they are in', train: 45 },
  ],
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
