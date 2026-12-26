// Every number and difficulty setting lives here. Change the game by changing this file.

export const VERSION = 3;   // go up by one whenever the game changes, here and in index.html

export const SEATS = {
  front:  { name: 'Front crossbow',   short: 'Front',  colour: '#f2952e' },
  back:   { name: 'Back crossbow',    short: 'Back',   colour: '#4a9be0' },
  inside: { name: 'Inside the wagon', short: 'Inside', colour: '#b08cf0' },
};
export const PARTS = ['Back', 'Middle', 'Front'];
export const LOOT = ['silver', 'herbs', 'moonstones'];

export const WAGON = {
  speed: 120,             // how fast the road goes by
  health: 100,            // each of the three parts; if any part reaches 0, the run is over
};

export const NIGHTS = {
  count: 7,               // reach the end of the last one to win
  seconds: 120,           // length of each night
  rest: 6,                // quiet seconds at the start of each night
};

export const WOLVES = {
  every: 5.2,             // seconds between wolves on night 1
  fasterEachNight: 0.82,  // night 2 is 0.82 of that, night 3 is 0.82 again...
  lastPush: 0.7,          // and quicker still in the last third of a night
  pairChance: 0.12,       // for each night after the second, chance that two come together
  direChance: 0.07,       // for each night after the first, chance of a dire wolf
  wolf: { health: 3, speed: 72, bite: 5,  biteEvery: 1.3, drops: 0.65 },
  dire: { health: 9, speed: 48, bite: 10, biteEvery: 1.8, drops: 1, shakesMiddle: 5 },
  startsAt: 440,          // how far away they appear
  bitesAt: 140,           // how close they get
};

export const ROCKS = { firstAfter: 16, minGap: 15, maxGap: 25, damage: 12, middleChance: 0.6 };

export const REPAIR = {
  heals: 3,               // each tap
  tapsPerSecond: 6,       // faster tapping than this does nothing extra
  rescueBelow: 20,        // when a part is nearly gone...
  rescueTimes: 1.5,       // ...each tap mends this much more
};

export const BOW = {
  reload: 0.55,           // seconds between bolts
  boltSpeed: 460,
  gravity: 150,
  lowest: -1.35, highest: 1.25,   // how far down and up a crossbow can aim (radians)
  basic: 1,               // damage; basic bolts never run out
  sharp: 3,               // damage of a sharp bolt from the forge
};

export const HOOK = { reload: 0.4, speed: 950, reach: 34 };   // the grappling hook: only grabs loot, never uses a bolt

export const DROPS = { silver: 0.5, herbs: 0.4, stays: 7 };   // the rest are moonstones; seconds before loot fades

export const DWARVES = {
  stations: ['Forge', 'Healer', 'Repairs'], slots: 4,
  start: [                // stars for forge, healer, repairs, and where each one begins
    { trade: 0, stars: [3, 1, 1], at: 0 }, { trade: 1, stars: [1, 3, 1], at: 1 },
    { trade: 2, stars: [1, 1, 3], at: 2 }, { trade: 3, stars: [1, 1, 1], at: 2 },
  ],
  work: [0, 1, 1.5, 2],   // how much a dwarf with 0, 1, 2 or 3 stars gets done
  walk: 1.5,              // seconds to change jobs
  learn: 50,              // seconds at a job to earn the next star there
};
export const FORGE = { silver: 1, work: 14, gives: 3, most: 40 };   // one silver becomes this many sharp bolts for EACH crossbow
export const REPAIRS = { heals: 0.32 };     // health per second for each bit of work, on the worst part
export const HEALER = { heals: 1.1 };       // health per second for each bit of work, for both shooters

export const SHOOTER = { health: 100, bite: 8, direBite: 16, rock: 5, downFor: 8, backWith: 45 };   // bitten too often, a shooter is knocked down for a while

export const BREW = {
  gems: 18,               // gems to match before a potion is ready
  herbs: 2,               // herbs each potion uses
  mend: 15,               // mends every part this much
  haste: { lasts: 12, reload: 0.5 },
  frost: { lasts: 10, slow: 0.45 },
};

export const FORK = {
  fromNight: 3,           // the first night with a fork
  warnAt: 30, choiceAt: 75,   // seconds into the night: runes wake up, and the road splits
  lasts: 40,
  safe: 1.6, rough: 0.6,  // time between wolves is multiplied by this
  roughLoot: 1,           // extra loot from each wolf on the rough road
};

export const PRACTICE = { lootEvery: 3.5, rockEvery: 8, rockDamage: 15, warnAt: 12, choiceAt: 85, length: 110 };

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
